"""Dataset auditing, SHA-256 duplicate detection, and leakage-free stratified splitting."""

from __future__ import annotations

import hashlib
import json
import logging
from collections import Counter, defaultdict
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Sequence

from sklearn.model_selection import StratifiedShuffleSplit

from .preprocessing import CLASS_NAMES, validate_image_file

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class SampleRecord:
    """Single validated image sample with class label and content hash."""

    path: str
    relative_path: str
    label: str
    label_idx: int
    sha256: str


@dataclass(frozen=True)
class ExclusionRecord:
    """Logged record explaining why a file was excluded from splits."""

    path: str
    relative_path: str
    folder: str
    reason: str
    sha256: str | None = None


def compute_sha256(file_path: str | Path, chunk_size: int = 65536) -> str:
    """Compute SHA-256 hex digest for exact duplicate detection."""
    digest = hashlib.sha256()
    with open(file_path, "rb") as handle:
        while chunk := handle.read(chunk_size):
            digest.update(chunk)
    return digest.hexdigest()


def scan_and_validate_dataset(
    dataset_dir: str | Path,
    class_names: Sequence[str] = CLASS_NAMES,
) -> tuple[list[SampleRecord], list[ExclusionRecord], dict[str, int]]:
    """Scan TrashNet class directories, validate images, and log any exclusions."""
    root = Path(dataset_dir).resolve()
    if not root.is_dir():
        raise FileNotFoundError(f"Dataset directory does not exist: {root}")

    expected_classes = list(class_names)
    class_to_idx = {name: idx for idx, name in enumerate(expected_classes)}

    valid_records: list[SampleRecord] = []
    exclusions: list[ExclusionRecord] = []
    raw_counts: dict[str, int] = {}

    for entry in sorted(root.iterdir()):
        if entry.name.startswith("."):
            continue
        if not entry.is_dir():
            exclusions.append(
                ExclusionRecord(
                    path=str(entry),
                    relative_path=entry.name,
                    folder="(root)",
                    reason="non_directory_root_entry",
                )
            )
            logger.info("Excluded root entry %s: non_directory_root_entry", entry.name)
            continue
        if entry.name not in class_to_idx:
            exclusions.append(
                ExclusionRecord(
                    path=str(entry),
                    relative_path=entry.name,
                    folder=entry.name,
                    reason="unexpected_class_directory",
                )
            )
            logger.warning("Excluded directory %s: unexpected_class_directory", entry.name)

    for class_name in expected_classes:
        class_dir = root / class_name
        if not class_dir.is_dir():
            raise FileNotFoundError(
                f"Expected class directory '{class_name}' not found under {root}"
            )

        files = sorted(p for p in class_dir.rglob("*") if p.is_file())
        raw_counts[class_name] = len(files)

        for file_path in files:
            rel_path = file_path.relative_to(root).as_posix()
            is_valid, reason = validate_image_file(file_path)
            if not is_valid:
                exclusions.append(
                    ExclusionRecord(
                        path=str(file_path),
                        relative_path=rel_path,
                        folder=class_name,
                        reason=reason or "validation_failed",
                    )
                )
                logger.warning("Excluded %s (%s)", rel_path, reason)
                continue

            file_hash = compute_sha256(file_path)
            valid_records.append(
                SampleRecord(
                    path=str(file_path),
                    relative_path=rel_path,
                    label=class_name,
                    label_idx=class_to_idx[class_name],
                    sha256=file_hash,
                )
            )

    return valid_records, exclusions, raw_counts


def deduplicate_samples(
    records: Sequence[SampleRecord],
    exclusions: list[ExclusionRecord],
) -> tuple[list[SampleRecord], dict[str, object]]:
    """
    Deduplicate exact SHA-256 matches so no duplicate leaks across splits.

    Cross-class hash collisions are logged and excluded completely to avoid
    ambiguous supervision. Same-class duplicates keep one canonical sorted path
    while logging every excluded copy.
    """
    by_hash: dict[str, list[SampleRecord]] = defaultdict(list)
    for rec in records:
        by_hash[rec.sha256].append(rec)

    deduplicated: list[SampleRecord] = []
    same_class_dup_groups = 0
    cross_class_conflicts = 0

    for file_hash in sorted(by_hash.keys()):
        group = sorted(by_hash[file_hash], key=lambda item: item.relative_path)
        unique_labels = {item.label for item in group}

        if len(unique_labels) > 1:
            cross_class_conflicts += 1
            for item in group:
                exclusions.append(
                    ExclusionRecord(
                        path=item.path,
                        relative_path=item.relative_path,
                        folder=item.label,
                        reason=f"cross_class_duplicate_conflict:{sorted(unique_labels)}",
                        sha256=file_hash,
                    )
                )
                logger.warning(
                    "Excluded cross-class duplicate %s (hash=%s, labels=%s)",
                    item.relative_path,
                    file_hash[:12],
                    sorted(unique_labels),
                )
            continue

        canonical = group[0]
        deduplicated.append(canonical)
        if len(group) > 1:
            same_class_dup_groups += 1
            for duplicate in group[1:]:
                exclusions.append(
                    ExclusionRecord(
                        path=duplicate.path,
                        relative_path=duplicate.relative_path,
                        folder=duplicate.label,
                        reason=f"exact_duplicate_of:{canonical.relative_path}",
                        sha256=file_hash,
                    )
                )
                logger.info(
                    "Excluded exact duplicate %s -> kept %s",
                    duplicate.relative_path,
                    canonical.relative_path,
                )

    deduplicated.sort(key=lambda item: item.relative_path)
    summary = {
        "input_valid_count": len(records),
        "unique_kept_count": len(deduplicated),
        "same_class_duplicate_groups": same_class_dup_groups,
        "cross_class_conflict_groups": cross_class_conflicts,
    }
    return deduplicated, summary


def create_stratified_splits(
    dataset_dir: str | Path,
    train_ratio: float = 0.70,
    val_ratio: float = 0.15,
    test_ratio: float = 0.15,
    seed: int = 42,
    class_names: Sequence[str] = CLASS_NAMES,
    deduplicate_exact: bool = True,
) -> dict[str, object]:
    """
    Audit TrashNet, handle exact duplicates, and build deterministic 70/15/15 splits.

    Returns a dictionary containing split record lists, exclusion logs, and audit stats.
    """
    total_ratio = train_ratio + val_ratio + test_ratio
    if abs(total_ratio - 1.0) > 1e-6:
        raise ValueError(f"Split ratios must sum to 1.0, got {total_ratio:.6f}")

    valid_records, exclusions, raw_counts = scan_and_validate_dataset(
        dataset_dir=dataset_dir,
        class_names=class_names,
    )

    if deduplicate_exact:
        split_pool, dup_summary = deduplicate_samples(valid_records, exclusions)
        train_records, val_records, test_records = _stratified_three_way_split(
            split_pool,
            train_ratio=train_ratio,
            val_ratio=val_ratio,
            test_ratio=test_ratio,
            seed=seed,
        )
    else:
        split_pool, dup_summary = _group_safe_three_way_split_prep(
            valid_records, exclusions
        )
        train_records, val_records, test_records = _grouped_stratified_split(
            valid_records,
            exclusions=exclusions,
            train_ratio=train_ratio,
            val_ratio=val_ratio,
            test_ratio=test_ratio,
            seed=seed,
        )

    _assert_zero_leakage(train_records, val_records, test_records)

    audit = {
        "dataset_dir": str(Path(dataset_dir).resolve()),
        "seed": seed,
        "ratios": {"train": train_ratio, "val": val_ratio, "test": test_ratio},
        "deduplicate_exact": deduplicate_exact,
        "raw_file_counts_by_class": raw_counts,
        "raw_total_files": sum(raw_counts.values()),
        "duplicate_summary": dup_summary,
        "excluded_count": len(exclusions),
        "exclusions": [asdict(item) for item in exclusions],
        "split_counts": {
            "train": len(train_records),
            "val": len(val_records),
            "test": len(test_records),
        },
        "split_class_distribution": {
            "train": dict(sorted(Counter(r.label for r in train_records).items())),
            "val": dict(sorted(Counter(r.label for r in val_records).items())),
            "test": dict(sorted(Counter(r.label for r in test_records).items())),
        },
    }

    return {
        "train": train_records,
        "val": val_records,
        "test": test_records,
        "class_names": list(class_names),
        "audit": audit,
    }


def _stratified_three_way_split(
    records: Sequence[SampleRecord],
    train_ratio: float,
    val_ratio: float,
    test_ratio: float,
    seed: int,
) -> tuple[list[SampleRecord], list[SampleRecord], list[SampleRecord]]:
    labels = [rec.label_idx for rec in records]
    holdout_ratio = val_ratio + test_ratio

    splitter_1 = StratifiedShuffleSplit(
        n_splits=1, test_size=holdout_ratio, random_state=seed
    )
    train_idx, temp_idx = next(splitter_1.split(records, labels))

    train_records = [records[i] for i in train_idx]
    temp_records = [records[i] for i in temp_idx]
    temp_labels = [rec.label_idx for rec in temp_records]

    relative_test_ratio = test_ratio / holdout_ratio
    splitter_2 = StratifiedShuffleSplit(
        n_splits=1, test_size=relative_test_ratio, random_state=seed
    )
    val_sub_idx, test_sub_idx = next(splitter_2.split(temp_records, temp_labels))

    val_records = [temp_records[i] for i in val_sub_idx]
    test_records = [temp_records[i] for i in test_sub_idx]
    return train_records, val_records, test_records


def _group_safe_three_way_split_prep(
    records: Sequence[SampleRecord],
    exclusions: list[ExclusionRecord],
) -> tuple[list[SampleRecord], dict[str, object]]:
    by_hash: dict[str, list[SampleRecord]] = defaultdict(list)
    for rec in records:
        by_hash[rec.sha256].append(rec)

    same_class_groups = sum(
        1
        for group in by_hash.values()
        if len(group) > 1 and len({r.label for r in group}) == 1
    )
    cross_class_groups = sum(
        1
        for group in by_hash.values()
        if len({r.label for r in group}) > 1
    )
    return list(records), {
        "input_valid_count": len(records),
        "unique_kept_count": len(records),
        "same_class_duplicate_groups": same_class_groups,
        "cross_class_conflict_groups": cross_class_groups,
    }


def _grouped_stratified_split(
    records: Sequence[SampleRecord],
    exclusions: list[ExclusionRecord],
    train_ratio: float,
    val_ratio: float,
    test_ratio: float,
    seed: int,
) -> tuple[list[SampleRecord], list[SampleRecord], list[SampleRecord]]:
    """Split by unique SHA-256 group so duplicates stay together in one split."""
    by_hash: dict[str, list[SampleRecord]] = defaultdict(list)
    for rec in records:
        by_hash[rec.sha256].append(rec)

    representatives: list[SampleRecord] = []
    for file_hash in sorted(by_hash.keys()):
        group = sorted(by_hash[file_hash], key=lambda item: item.relative_path)
        labels = {item.label for item in group}
        if len(labels) > 1:
            for item in group:
                exclusions.append(
                    ExclusionRecord(
                        path=item.path,
                        relative_path=item.relative_path,
                        folder=item.label,
                        reason=f"cross_class_duplicate_conflict:{sorted(labels)}",
                        sha256=file_hash,
                    )
                )
            continue
        representatives.append(group[0])

    rep_train, rep_val, rep_test = _stratified_three_way_split(
        representatives,
        train_ratio=train_ratio,
        val_ratio=val_ratio,
        test_ratio=test_ratio,
        seed=seed,
    )
    expand = lambda reps: [
        rec for rep in reps for rec in sorted(by_hash[rep.sha256], key=lambda x: x.relative_path)
    ]
    return expand(rep_train), expand(rep_val), expand(rep_test)


def _assert_zero_leakage(
    train_records: Sequence[SampleRecord],
    val_records: Sequence[SampleRecord],
    test_records: Sequence[SampleRecord],
) -> None:
    """Verify zero overlapping file paths or SHA-256 hashes across splits."""
    sets = {
        "train": ({r.path for r in train_records}, {r.sha256 for r in train_records}),
        "val": ({r.path for r in val_records}, {r.sha256 for r in val_records}),
        "test": ({r.path for r in test_records}, {r.sha256 for r in test_records}),
    }
    pairs = [("train", "val"), ("train", "test"), ("val", "test")]
    for left, right in pairs:
        path_overlap = sets[left][0] & sets[right][0]
        hash_overlap = sets[left][1] & sets[right][1]
        if path_overlap or hash_overlap:
            raise AssertionError(
                f"Data leakage detected between {left} and {right}: "
                f"{len(path_overlap)} overlapping paths, {len(hash_overlap)} overlapping hashes."
            )


def save_split_manifest(split_result: dict[str, object], output_path: str | Path) -> Path:
    """Persist split assignments and dataset audit log to JSON."""
    target = Path(output_path)
    target.parent.mkdir(parents=True, exist_ok=True)
    serializable = {
        "class_names": split_result["class_names"],
        "audit": split_result["audit"],
        "splits": {
            split_name: [asdict(rec) for rec in split_result[split_name]]
            for split_name in ("train", "val", "test")
        },
    }
    target.write_text(json.dumps(serializable, indent=2), encoding="utf-8")
    return target
