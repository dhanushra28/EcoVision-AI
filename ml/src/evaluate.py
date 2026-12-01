"""Model evaluation, classification metrics, confusion matrix plotting, and training curves."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Sequence

import matplotlib.pyplot as plt
import numpy as np
import seaborn as sns
import torch
import torch.nn as nn
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    precision_recall_fscore_support,
)
from torch.utils.data import DataLoader

from .preprocessing import CLASS_NAMES, DISPLAY_NAMES


@torch.no_grad()
def collect_predictions(
    model: nn.Module,
    dataloader: DataLoader,
    device: torch.device,
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Run inference over a DataLoader and return (y_true, y_pred, y_probs)."""
    model.eval()
    all_targets: list[np.ndarray] = []
    all_preds: list[np.ndarray] = []
    all_probs: list[np.ndarray] = []

    for inputs, targets in dataloader:
        inputs = inputs.to(device, non_blocking=True)
        logits = model(inputs)
        probs = torch.softmax(logits, dim=1)
        preds = torch.argmax(probs, dim=1)

        all_targets.append(targets.numpy())
        all_preds.append(preds.cpu().numpy())
        all_probs.append(probs.cpu().numpy())

    return (
        np.concatenate(all_targets),
        np.concatenate(all_preds),
        np.concatenate(all_probs),
    )


def evaluate_model(
    model: nn.Module,
    dataloader: DataLoader,
    device: torch.device,
    class_names: Sequence[str] = CLASS_NAMES,
) -> dict[str, Any]:
    """Compute overall accuracy, Macro-F1, per-class metrics, and confusion matrix."""
    names = list(class_names)
    labels_idx = list(range(len(names)))
    y_true, y_pred, y_probs = collect_predictions(model, dataloader, device)

    overall_acc = float(accuracy_score(y_true, y_pred))
    macro_p, macro_r, macro_f1, _ = precision_recall_fscore_support(
        y_true, y_pred, labels=labels_idx, average="macro", zero_division=0
    )
    weighted_p, weighted_r, weighted_f1, _ = precision_recall_fscore_support(
        y_true, y_pred, labels=labels_idx, average="weighted", zero_division=0
    )

    report_dict = classification_report(
        y_true,
        y_pred,
        labels=labels_idx,
        target_names=names,
        output_dict=True,
        zero_division=0,
    )
    report_text = classification_report(
        y_true,
        y_pred,
        labels=labels_idx,
        target_names=names,
        digits=4,
        zero_division=0,
    )

    cm = confusion_matrix(y_true, y_pred, labels=labels_idx)
    row_sums = cm.sum(axis=1, keepdims=True)
    cm_normalized = np.divide(
        cm.astype(np.float64),
        row_sums,
        out=np.zeros_like(cm, dtype=np.float64),
        where=row_sums != 0,
    )

    per_class = {
        name: {
            "display_name": DISPLAY_NAMES.get(name, name.title()),
            "precision": float(report_dict[name]["precision"]),
            "recall": float(report_dict[name]["recall"]),
            "f1_score": float(report_dict[name]["f1-score"]),
            "support": int(report_dict[name]["support"]),
        }
        for name in names
    }

    return {
        "num_samples": int(len(y_true)),
        "overall_accuracy": overall_acc,
        "macro_precision": float(macro_p),
        "macro_recall": float(macro_r),
        "macro_f1": float(macro_f1),
        "weighted_precision": float(weighted_p),
        "weighted_recall": float(weighted_r),
        "weighted_f1": float(weighted_f1),
        "per_class": per_class,
        "confusion_matrix": cm.tolist(),
        "confusion_matrix_normalized": cm_normalized.tolist(),
        "classification_report_text": report_text,
        "y_true": y_true.tolist(),
        "y_pred": y_pred.tolist(),
        "mean_confidence": float(np.max(y_probs, axis=1).mean()),
    }


def plot_confusion_matrix(
    cm: Sequence[Sequence[int]] | np.ndarray,
    class_names: Sequence[str],
    output_path: str | Path,
    title: str = "EcoVision AI — Test Set Confusion Matrix",
) -> Path:
    """Save a two-panel (raw counts and row-normalized %) confusion matrix figure."""
    cm_array = np.asarray(cm, dtype=np.int64)
    row_sums = cm_array.sum(axis=1, keepdims=True)
    cm_norm = np.divide(
        cm_array.astype(np.float64),
        row_sums,
        out=np.zeros_like(cm_array, dtype=np.float64),
        where=row_sums != 0,
    )
    display_labels = [DISPLAY_NAMES.get(name, name.title()) for name in class_names]

    fig, axes = plt.subplots(1, 2, figsize=(14, 5.5))

    sns.heatmap(
        cm_array,
        annot=True,
        fmt="d",
        cmap="Greens",
        xticklabels=display_labels,
        yticklabels=display_labels,
        cbar=False,
        ax=axes[0],
    )
    axes[0].set_title("Raw Counts")
    axes[0].set_xlabel("Predicted Class")
    axes[0].set_ylabel("True Class")

    sns.heatmap(
        cm_norm * 100.0,
        annot=True,
        fmt=".1f",
        cmap="Greens",
        xticklabels=display_labels,
        yticklabels=display_labels,
        cbar_kws={"label": "Recall (%)"},
        ax=axes[1],
    )
    axes[1].set_title("Row-Normalized Recall (%)")
    axes[1].set_xlabel("Predicted Class")
    axes[1].set_ylabel("True Class")

    fig.suptitle(title, fontsize=13, fontweight="bold")
    fig.tight_layout()

    target = Path(output_path)
    target.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(target, dpi=180, bbox_inches="tight")
    plt.close(fig)
    return target


def plot_training_curves(
    history: dict[str, Any],
    output_path: str | Path | None = None,
) -> plt.Figure:
    """Plot training/validation loss, accuracy, and validation Macro-F1 across epochs."""
    epochs = history["epochs"]
    fig, axes = plt.subplots(1, 3, figsize=(16, 4.5))

    axes[0].plot(epochs, history["train_loss"], marker="o", label="Train Loss")
    axes[0].plot(epochs, history["val_loss"], marker="s", label="Val Loss")
    axes[0].set_title("Loss Curve")
    axes[0].set_xlabel("Epoch")
    axes[0].set_ylabel("CrossEntropyLoss")
    axes[0].grid(alpha=0.3)
    axes[0].legend()

    axes[1].plot(epochs, history["train_acc"], marker="o", label="Train Acc")
    axes[1].plot(epochs, history["val_acc"], marker="s", label="Val Acc")
    axes[1].set_title("Accuracy Curve")
    axes[1].set_xlabel("Epoch")
    axes[1].set_ylabel("Accuracy")
    axes[1].set_ylim(0, 1.05)
    axes[1].grid(alpha=0.3)
    axes[1].legend()

    axes[2].plot(epochs, history["val_macro_f1"], marker="d", color="#16a34a", label="Val Macro-F1")
    axes[2].set_title("Validation Macro-F1")
    axes[2].set_xlabel("Epoch")
    axes[2].set_ylabel("Macro-F1")
    axes[2].set_ylim(0, 1.05)
    axes[2].grid(alpha=0.3)
    axes[2].legend()

    fig.suptitle("EcoVision AI — MobileNetV3-Large Training History", fontsize=13, fontweight="bold")
    fig.tight_layout()

    if output_path is not None:
        target = Path(output_path)
        target.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(target, dpi=180, bbox_inches="tight")

    return fig


def save_evaluation_metrics(metrics: dict[str, Any], output_path: str | Path) -> Path:
    """Save clean JSON evaluation summary (excluding raw per-sample arrays)."""
    target = Path(output_path)
    target.parent.mkdir(parents=True, exist_ok=True)

    payload = {
        key: value
        for key, value in metrics.items()
        if key not in {"y_true", "y_pred", "classification_report_text"}
    }
    target.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return target
