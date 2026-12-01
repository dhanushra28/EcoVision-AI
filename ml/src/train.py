"""Two-stage MobileNetV3-Large transfer learning, checkpointing, and artifact export."""

from __future__ import annotations

import argparse
import contextlib
import json
import logging
import random
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

import numpy as np
import torch
import torch.nn as nn
from sklearn.metrics import f1_score
from torch.optim import AdamW
from torch.optim.lr_scheduler import ReduceLROnPlateau

from .dataset import compute_class_weights, create_dataloaders
from .evaluate import evaluate_model, plot_confusion_matrix, save_evaluation_metrics
from .model import (
    ModelConfig,
    build_mobilenet_v3_large,
    count_parameters,
    freeze_backbone,
    get_device,
    load_checkpoint,
    save_checkpoint,
    unfreeze_backbone,
)
from .preprocessing import CLASS_NAMES, DEFAULT_IMAGE_SIZE, DISPLAY_NAMES
from .split_data import create_stratified_splits, save_split_manifest

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class TrainingConfig:
    """Configurable hyperparameters for reproducible MobileNetV3 training."""

    seed: int = 42
    image_size: int = DEFAULT_IMAGE_SIZE
    batch_size: int = 32
    num_workers: int = 2
    stage1_epochs: int = 8
    stage2_epochs: int = 12
    stage1_lr: float = 1e-3
    stage2_backbone_lr: float = 5e-5
    stage2_head_lr: float = 2e-4
    weight_decay: float = 1e-4
    dropout: float = 0.2
    unfreeze_last_n_blocks: int | None = 6
    class_weight_strategy: str = "inverse_freq"
    early_stopping_patience: int = 5
    lr_scheduler_patience: int = 2
    lr_scheduler_factor: float = 0.5
    train_ratio: float = 0.70
    val_ratio: float = 0.15
    test_ratio: float = 0.15
    deduplicate_exact: bool = True
    prefer_gpu: bool = True


def set_seed(seed: int) -> None:
    """Fix random seeds across Python, NumPy, and PyTorch."""
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)
    torch.backends.cudnn.deterministic = True
    torch.backends.cudnn.benchmark = False


def _create_grad_scaler(device: torch.device) -> Any:
    """Create a CUDA GradScaler when running on GPU, or None on CPU."""
    if device.type != "cuda":
        return None
    if hasattr(torch.amp, "GradScaler"):
        return torch.amp.GradScaler("cuda")
    return torch.cuda.amp.GradScaler()


def _run_epoch(
    model: nn.Module,
    dataloader: torch.utils.data.DataLoader,
    criterion: nn.Module,
    device: torch.device,
    optimizer: torch.optim.Optimizer | None = None,
    scaler: Any = None,
) -> dict[str, float]:
    """Run a single training or validation epoch and return loss, accuracy, and Macro-F1."""
    is_train = optimizer is not None
    model.train(mode=is_train)

    total_loss = 0.0
    total_samples = 0
    all_targets: list[np.ndarray] = []
    all_preds: list[np.ndarray] = []
    use_amp = device.type == "cuda"

    for inputs, targets in dataloader:
        inputs = inputs.to(device, non_blocking=True)
        targets = targets.to(device, non_blocking=True)

        if is_train:
            optimizer.zero_grad(set_to_none=True)

        amp_ctx = (
            torch.amp.autocast(device_type="cuda")
            if use_amp
            else contextlib.nullcontext()
        )
        with torch.set_grad_enabled(is_train):
            with amp_ctx:
                logits = model(inputs)
                loss = criterion(logits, targets)

            if is_train:
                if scaler is not None and use_amp:
                    scaler.scale(loss).backward()
                    scaler.step(optimizer)
                    scaler.update()
                else:
                    loss.backward()
                    optimizer.step()

        batch_size = targets.size(0)
        total_loss += float(loss.item()) * batch_size
        total_samples += batch_size

        preds = torch.argmax(logits.detach(), dim=1)
        all_targets.append(targets.detach().cpu().numpy())
        all_preds.append(preds.cpu().numpy())

    y_true = np.concatenate(all_targets)
    y_pred = np.concatenate(all_preds)
    avg_loss = total_loss / max(1, total_samples)
    acc = float((y_true == y_pred).mean())
    macro_f1 = float(f1_score(y_true, y_pred, average="macro", zero_division=0))

    return {"loss": avg_loss, "acc": acc, "macro_f1": macro_f1}


def train_model(
    model: nn.Module,
    dataloaders: dict[str, torch.utils.data.DataLoader],
    class_weights: torch.Tensor,
    model_config: ModelConfig,
    train_config: TrainingConfig,
    checkpoint_path: str | Path,
    class_names: list[str] | tuple[str, ...] = CLASS_NAMES,
) -> dict[str, Any]:
    """
    Execute Stage 1 (frozen backbone) and optional Stage 2 (backbone fine-tuning).

    Selects and saves the best validation checkpoint based on validation Macro-F1
    (with validation loss as tiebreaker).
    """
    device = get_device(prefer_gpu=train_config.prefer_gpu)
    model = model.to(device)
    criterion = nn.CrossEntropyLoss(weight=class_weights.to(device))
    scaler = _create_grad_scaler(device)

    history: dict[str, Any] = {
        "epochs": [],
        "stage": [],
        "train_loss": [],
        "train_acc": [],
        "train_macro_f1": [],
        "val_loss": [],
        "val_acc": [],
        "val_macro_f1": [],
        "lr": [],
        "best_epoch": 0,
        "best_val_macro_f1": -1.0,
        "best_val_acc": 0.0,
        "best_val_loss": float("inf"),
        "device": str(device),
    }

    global_epoch = 0

    def run_stage(
        stage_name: str,
        num_epochs: int,
        optimizer: torch.optim.Optimizer,
    ) -> None:
        nonlocal global_epoch
        if num_epochs <= 0:
            return

        scheduler = ReduceLROnPlateau(
            optimizer,
            mode="max",
            factor=train_config.lr_scheduler_factor,
            patience=train_config.lr_scheduler_patience,
        )
        epochs_without_improvement = 0
        param_counts = count_parameters(model)
        logger.info(
            "Starting %s (%d epochs) | total_params=%d | trainable_params=%d | device=%s",
            stage_name,
            num_epochs,
            param_counts["total_params"],
            param_counts["trainable_params"],
            device,
        )

        for _ in range(num_epochs):
            global_epoch += 1
            train_metrics = _run_epoch(
                model=model,
                dataloader=dataloaders["train"],
                criterion=criterion,
                device=device,
                optimizer=optimizer,
                scaler=scaler,
            )
            val_metrics = _run_epoch(
                model=model,
                dataloader=dataloaders["val"],
                criterion=criterion,
                device=device,
            )

            current_lr = float(optimizer.param_groups[0]["lr"])
            scheduler.step(val_metrics["macro_f1"])

            history["epochs"].append(global_epoch)
            history["stage"].append(stage_name)
            history["train_loss"].append(train_metrics["loss"])
            history["train_acc"].append(train_metrics["acc"])
            history["train_macro_f1"].append(train_metrics["macro_f1"])
            history["val_loss"].append(val_metrics["loss"])
            history["val_acc"].append(val_metrics["acc"])
            history["val_macro_f1"].append(val_metrics["macro_f1"])
            history["lr"].append(current_lr)

            improved = (
                val_metrics["macro_f1"] > history["best_val_macro_f1"] + 1e-4
                or (
                    abs(val_metrics["macro_f1"] - history["best_val_macro_f1"]) <= 1e-4
                    and val_metrics["loss"] < history["best_val_loss"]
                )
            )

            if improved:
                history["best_epoch"] = global_epoch
                history["best_val_macro_f1"] = val_metrics["macro_f1"]
                history["best_val_acc"] = val_metrics["acc"]
                history["best_val_loss"] = val_metrics["loss"]
                epochs_without_improvement = 0
                save_checkpoint(
                    checkpoint_path=checkpoint_path,
                    model=model,
                    model_config=model_config,
                    class_names=class_names,
                    best_epoch=global_epoch,
                    best_metrics={
                        "val_macro_f1": val_metrics["macro_f1"],
                        "val_acc": val_metrics["acc"],
                        "val_loss": val_metrics["loss"],
                    },
                    training_config=asdict(train_config),
                )
                marker = "*"
            else:
                epochs_without_improvement += 1
                marker = " "

            print(
                f"[{stage_name}] Epoch {global_epoch:02d} {marker} | "
                f"train_loss={train_metrics['loss']:.4f} train_acc={train_metrics['acc']:.4f} | "
                f"val_loss={val_metrics['loss']:.4f} val_acc={val_metrics['acc']:.4f} "
                f"val_macro_f1={val_metrics['macro_f1']:.4f} | lr={current_lr:.2e}"
            )

            if epochs_without_improvement >= train_config.early_stopping_patience:
                logger.info(
                    "%s early stopping triggered at epoch %d", stage_name, global_epoch
                )
                break

    # Stage 1: Frozen backbone, train classifier head
    freeze_backbone(model)
    stage1_optimizer = AdamW(
        filter(lambda p: p.requires_grad, model.parameters()),
        lr=train_config.stage1_lr,
        weight_decay=train_config.weight_decay,
    )
    run_stage("Stage1_Head", train_config.stage1_epochs, stage1_optimizer)

    # Stage 2: Optional backbone fine-tuning starting from best Stage 1 checkpoint
    if train_config.stage2_epochs > 0:
        if Path(checkpoint_path).is_file():
            best_model, _ = load_checkpoint(checkpoint_path, device=device)
            model.load_state_dict(best_model.state_dict())

        unfreeze_backbone(model, unfreeze_last_n_blocks=train_config.unfreeze_last_n_blocks)
        stage2_optimizer = AdamW(
            [
                {
                    "params": filter(lambda p: p.requires_grad, model.features.parameters()),
                    "lr": train_config.stage2_backbone_lr,
                },
                {
                    "params": model.classifier.parameters(),
                    "lr": train_config.stage2_head_lr,
                },
            ],
            weight_decay=train_config.weight_decay,
        )
        run_stage("Stage2_FineTune", train_config.stage2_epochs, stage2_optimizer)

    return history


def export_training_artifacts(
    export_dir: str | Path,
    checkpoint_path: str | Path,
    model_config: ModelConfig,
    class_names: list[str] | tuple[str, ...],
    evaluation_metrics: dict[str, Any],
    training_history: dict[str, Any],
) -> dict[str, Path]:
    """Ensure all six required deployment/evaluation artifacts exist in `export_dir`."""
    out_dir = Path(export_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    target_checkpoint = out_dir / "best_model.pth"
    source_checkpoint = Path(checkpoint_path)
    if source_checkpoint.resolve() != target_checkpoint.resolve():
        target_checkpoint.write_bytes(source_checkpoint.read_bytes())

    class_names_path = out_dir / "class_names.json"
    class_names_payload = {
        "class_names": list(class_names),
        "display_names": {name: DISPLAY_NAMES.get(name, name.title()) for name in class_names},
        "index_to_class": {str(idx): name for idx, name in enumerate(class_names)},
    }
    class_names_path.write_text(json.dumps(class_names_payload, indent=2), encoding="utf-8")

    model_config_path = out_dir / "model_config.json"
    model_config_path.write_text(json.dumps(asdict(model_config), indent=2), encoding="utf-8")

    metrics_path = save_evaluation_metrics(
        evaluation_metrics, out_dir / "evaluation_metrics.json"
    )
    cm_path = plot_confusion_matrix(
        evaluation_metrics["confusion_matrix"],
        class_names=class_names,
        output_path=out_dir / "confusion_matrix.png",
    )

    history_path = out_dir / "training_history.json"
    history_path.write_text(json.dumps(training_history, indent=2), encoding="utf-8")

    return {
        "best_model": target_checkpoint,
        "class_names": class_names_path,
        "model_config": model_config_path,
        "evaluation_metrics": metrics_path,
        "confusion_matrix": cm_path,
        "training_history": history_path,
    }


def run_training_pipeline(
    dataset_dir: str | Path,
    export_dir: str | Path,
    config: TrainingConfig = TrainingConfig(),
) -> dict[str, Any]:
    """Run full data audit, splitting, two-stage training, test eval, and export."""
    set_seed(config.seed)
    export_path = Path(export_dir)
    export_path.mkdir(parents=True, exist_ok=True)

    split_result = create_stratified_splits(
        dataset_dir=dataset_dir,
        train_ratio=config.train_ratio,
        val_ratio=config.val_ratio,
        test_ratio=config.test_ratio,
        seed=config.seed,
        class_names=CLASS_NAMES,
        deduplicate_exact=config.deduplicate_exact,
    )
    save_split_manifest(split_result, export_path / "split_manifest.json")

    dataloaders = create_dataloaders(
        train_records=split_result["train"],
        val_records=split_result["val"],
        test_records=split_result["test"],
        image_size=config.image_size,
        batch_size=config.batch_size,
        num_workers=config.num_workers,
        seed=config.seed,
    )

    class_weights = compute_class_weights(
        records=split_result["train"],
        num_classes=len(CLASS_NAMES),
        strategy=config.class_weight_strategy,
    )

    model_config = ModelConfig(
        num_classes=len(CLASS_NAMES),
        pretrained=True,
        dropout=config.dropout,
        image_size=config.image_size,
    )
    model = build_mobilenet_v3_large(
        num_classes=model_config.num_classes,
        pretrained=model_config.pretrained,
        freeze_backbone_layers=True,
        dropout=model_config.dropout,
    )

    checkpoint_path = export_path / "best_model.pth"
    history = train_model(
        model=model,
        dataloaders=dataloaders,
        class_weights=class_weights,
        model_config=model_config,
        train_config=config,
        checkpoint_path=checkpoint_path,
        class_names=CLASS_NAMES,
    )

    device = get_device(prefer_gpu=config.prefer_gpu)
    best_model, _ = load_checkpoint(checkpoint_path, device=device)
    test_metrics = evaluate_model(
        model=best_model,
        dataloader=dataloaders["test"],
        device=device,
        class_names=CLASS_NAMES,
    )

    exported = export_training_artifacts(
        export_dir=export_path,
        checkpoint_path=checkpoint_path,
        model_config=model_config,
        class_names=CLASS_NAMES,
        evaluation_metrics=test_metrics,
        training_history=history,
    )

    return {
        "audit": split_result["audit"],
        "history": history,
        "test_metrics": test_metrics,
        "exported_files": {k: str(v) for k, v in exported.items()},
    }


def main() -> None:
    """CLI entry point for running the training pipeline (e.g. on Kaggle)."""
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    )
    parser = argparse.ArgumentParser(description="Train EcoVision AI MobileNetV3-Large.")
    parser.add_argument("--data-dir", required=True, help="Path to TrashNet root folder.")
    parser.add_argument(
        "--export-dir",
        default="/kaggle/working/ecovision_export",
        help="Directory for exported model and metrics.",
    )
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--batch-size", type=int, default=32)
    parser.add_argument("--stage1-epochs", type=int, default=8)
    parser.add_argument("--stage2-epochs", type=int, default=12)
    args = parser.parse_args()

    cfg = TrainingConfig(
        seed=args.seed,
        batch_size=args.batch_size,
        stage1_epochs=args.stage1_epochs,
        stage2_epochs=args.stage2_epochs,
    )
    summary = run_training_pipeline(
        dataset_dir=args.data_dir,
        export_dir=args.export_dir,
        config=cfg,
    )
    print(f"Test Accuracy: {summary['test_metrics']['overall_accuracy']:.4f}")
    print(f"Test Macro-F1: {summary['test_metrics']['macro_f1']:.4f}")
    print(summary["test_metrics"]["classification_report_text"])


if __name__ == "__main__":
    main()
