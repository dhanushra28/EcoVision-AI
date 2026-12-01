"""MobileNetV3-Large model initialization, freezing controls, and checkpoint I/O."""

from __future__ import annotations

from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any, Sequence

import torch
import torch.nn as nn
from torchvision.models import MobileNet_V3_Large_Weights, mobilenet_v3_large

from .preprocessing import CLASS_NAMES, DEFAULT_IMAGE_SIZE, DISPLAY_NAMES, IMAGENET_MEAN, IMAGENET_STD

ARCHITECTURE_NAME = "mobilenet_v3_large"


@dataclass(frozen=True)
class ModelConfig:
    """Architecture and preprocessing configuration stored inside exported artifacts."""

    architecture: str = ARCHITECTURE_NAME
    num_classes: int = len(CLASS_NAMES)
    pretrained: bool = True
    dropout: float = 0.2
    image_size: int = DEFAULT_IMAGE_SIZE
    imagenet_mean: tuple[float, float, float] = IMAGENET_MEAN
    imagenet_std: tuple[float, float, float] = IMAGENET_STD


def get_device(prefer_gpu: bool = True) -> torch.device:
    """Automatically select CUDA when available and enabled, otherwise CPU."""
    if prefer_gpu and torch.cuda.is_available():
        return torch.device("cuda")
    return torch.device("cpu")


def build_mobilenet_v3_large(
    num_classes: int = len(CLASS_NAMES),
    pretrained: bool = True,
    freeze_backbone_layers: bool = True,
    dropout: float = 0.2,
) -> nn.Module:
    """
    Build a Torchvision MobileNetV3-Large classifier with six output classes.

    Args:
        num_classes: Number of target output classes (6 for TrashNet).
        pretrained: Load ImageNet-1K pretrained weights when True.
        freeze_backbone_layers: Freeze feature extractor initially for Stage 1 training.
        dropout: Dropout rate applied in the classifier head.
    """
    weights = MobileNet_V3_Large_Weights.DEFAULT if pretrained else None
    model = mobilenet_v3_large(weights=weights)

    if isinstance(model.classifier[2], nn.Dropout):
        model.classifier[2].p = dropout

    in_features = model.classifier[-1].in_features
    model.classifier[-1] = nn.Linear(in_features, num_classes)

    if freeze_backbone_layers:
        freeze_backbone(model)

    return model


def freeze_backbone(model: nn.Module) -> None:
    """Freeze all convolutional feature-extractor parameters."""
    for param in model.features.parameters():
        param.requires_grad = False
    for param in model.classifier.parameters():
        param.requires_grad = True


def unfreeze_backbone(model: nn.Module, unfreeze_last_n_blocks: int | None = None) -> None:
    """
    Unfreeze backbone layers for Stage 2 fine-tuning.

    If unfreeze_last_n_blocks is None, unfreezes the entire feature extractor.
    Otherwise unfreezes only the final N blocks of `model.features`.
    """
    if unfreeze_last_n_blocks is None:
        for param in model.features.parameters():
            param.requires_grad = True
        return

    if unfreeze_last_n_blocks <= 0:
        raise ValueError("unfreeze_last_n_blocks must be positive or None.")

    total_blocks = len(model.features)
    start_idx = max(0, total_blocks - unfreeze_last_n_blocks)
    for idx, block in enumerate(model.features):
        trainable = idx >= start_idx
        for param in block.parameters():
            param.requires_grad = trainable


def count_parameters(model: nn.Module) -> dict[str, int]:
    """Return total and currently trainable parameter counts."""
    total = sum(p.numel() for p in model.parameters())
    trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
    return {"total_params": total, "trainable_params": trainable}


def save_checkpoint(
    checkpoint_path: str | Path,
    model: nn.Module,
    model_config: ModelConfig,
    class_names: Sequence[str],
    best_epoch: int,
    best_metrics: dict[str, float],
    training_config: dict[str, Any] | None = None,
) -> Path:
    """Save weights and complete inference metadata into a self-contained checkpoint."""
    target = Path(checkpoint_path)
    target.parent.mkdir(parents=True, exist_ok=True)

    payload = {
        "architecture": model_config.architecture,
        "num_classes": model_config.num_classes,
        "class_names": list(class_names),
        "display_names": {name: DISPLAY_NAMES.get(name, name.title()) for name in class_names},
        "image_size": model_config.image_size,
        "imagenet_mean": list(model_config.imagenet_mean),
        "imagenet_std": list(model_config.imagenet_std),
        "dropout": model_config.dropout,
        "model_config": asdict(model_config),
        "best_epoch": best_epoch,
        "best_metrics": best_metrics,
        "training_config": training_config or {},
        "model_state_dict": model.state_dict(),
    }
    torch.save(payload, target)
    return target


def load_checkpoint(
    checkpoint_path: str | Path,
    device: torch.device | None = None,
) -> tuple[nn.Module, dict[str, Any]]:
    """Load an exported EcoVision AI checkpoint for evaluation or inference."""
    resolved_device = device or get_device()
    payload = torch.load(Path(checkpoint_path), map_location=resolved_device, weights_only=True)

    architecture = payload.get("architecture", ARCHITECTURE_NAME)
    if architecture != ARCHITECTURE_NAME:
        raise ValueError(f"Unsupported checkpoint architecture: {architecture}")

    num_classes = int(payload["num_classes"])
    dropout = float(payload.get("dropout", 0.2))

    model = build_mobilenet_v3_large(
        num_classes=num_classes,
        pretrained=False,
        freeze_backbone_layers=False,
        dropout=dropout,
    )
    model.load_state_dict(payload["model_state_dict"])
    model.to(resolved_device)
    model.eval()
    return model, payload
