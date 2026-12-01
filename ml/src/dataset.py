"""PyTorch Dataset, class-weight calculation, and DataLoader builders."""

from __future__ import annotations

from collections import Counter
from typing import Callable, Sequence

import torch
from torch.utils.data import DataLoader, Dataset

from .preprocessing import DEFAULT_IMAGE_SIZE, get_eval_transforms, get_train_transforms, load_rgb_image
from .split_data import SampleRecord


class TrashNetDataset(Dataset):
    """Dataset backed by validated TrashNet SampleRecord entries."""

    def __init__(
        self,
        records: Sequence[SampleRecord],
        transform: Callable | None = None,
    ) -> None:
        self.records = list(records)
        self.transform = transform

    def __len__(self) -> int:
        return len(self.records)

    def __getitem__(self, index: int) -> tuple[torch.Tensor, int]:
        record = self.records[index]
        image = load_rgb_image(record.path)
        if self.transform is not None:
            tensor = self.transform(image)
        else:
            tensor = get_eval_transforms()(image)
        return tensor, record.label_idx


def compute_class_weights(
    records: Sequence[SampleRecord],
    num_classes: int,
    strategy: str = "inverse_freq",
) -> torch.Tensor:
    """
    Compute class weights strictly from the training split to handle imbalance.

    Supported strategies:
      - 'inverse_freq': N / (K * count_c)
      - 'sqrt_inverse': sqrt(N / (K * count_c)), normalized to mean 1.0
      - 'none': uniform weights of 1.0
    """
    if strategy == "none":
        return torch.ones(num_classes, dtype=torch.float32)

    counts = Counter(rec.label_idx for rec in records)
    total = len(records)
    raw_weights: list[float] = []

    for class_idx in range(num_classes):
        count = counts.get(class_idx, 0)
        if count <= 0:
            raise ValueError(f"Training split has 0 samples for class index {class_idx}")
        inv = total / (num_classes * float(count))
        if strategy == "inverse_freq":
            raw_weights.append(inv)
        elif strategy == "sqrt_inverse":
            raw_weights.append(inv**0.5)
        else:
            raise ValueError(f"Unsupported class weight strategy: {strategy}")

    weights = torch.tensor(raw_weights, dtype=torch.float32)
    return weights / weights.mean()


def create_dataloaders(
    train_records: Sequence[SampleRecord],
    val_records: Sequence[SampleRecord],
    test_records: Sequence[SampleRecord],
    image_size: int = DEFAULT_IMAGE_SIZE,
    batch_size: int = 32,
    num_workers: int = 2,
    seed: int = 42,
) -> dict[str, DataLoader]:
    """Create reproducible train, validation, and test PyTorch DataLoaders."""
    pin_memory = torch.cuda.is_available()
    generator = torch.Generator()
    generator.manual_seed(seed)

    train_dataset = TrashNetDataset(
        records=train_records,
        transform=get_train_transforms(image_size=image_size),
    )
    eval_transform = get_eval_transforms(image_size=image_size)
    val_dataset = TrashNetDataset(records=val_records, transform=eval_transform)
    test_dataset = TrashNetDataset(records=test_records, transform=eval_transform)

    return {
        "train": DataLoader(
            train_dataset,
            batch_size=batch_size,
            shuffle=True,
            num_workers=num_workers,
            pin_memory=pin_memory,
            generator=generator,
        ),
        "val": DataLoader(
            val_dataset,
            batch_size=batch_size,
            shuffle=False,
            num_workers=num_workers,
            pin_memory=pin_memory,
        ),
        "test": DataLoader(
            test_dataset,
            batch_size=batch_size,
            shuffle=False,
            num_workers=num_workers,
            pin_memory=pin_memory,
        ),
    }
