"""Inference helper for loading an exported EcoVision AI MobileNetV3 checkpoint."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

import torch
from PIL import Image, ImageOps

from .model import get_device, load_checkpoint
from .preprocessing import DEFAULT_IMAGE_SIZE, DISPLAY_NAMES, get_eval_transforms


class WasteClassifier:
    """Reusable single-image classifier backed by a trained MobileNetV3 checkpoint."""

    def __init__(
        self,
        model: torch.nn.Module,
        class_names: list[str],
        display_names: dict[str, str],
        image_size: int,
        architecture: str,
        device: torch.device,
    ) -> None:
        self.model = model
        self.class_names = class_names
        self.display_names = display_names
        self.image_size = image_size
        self.architecture = architecture
        self.device = device
        self.transform = get_eval_transforms(image_size=image_size)

    @classmethod
    def from_checkpoint(
        cls,
        checkpoint_path: str | Path,
        prefer_gpu: bool = True,
    ) -> "WasteClassifier":
        """Load model weights, class names, and preprocessing metadata from disk."""
        device = get_device(prefer_gpu=prefer_gpu)
        model, payload = load_checkpoint(checkpoint_path, device=device)

        class_names = list(payload["class_names"])
        display_names = dict(
            payload.get(
                "display_names",
                {name: DISPLAY_NAMES.get(name, name.title()) for name in class_names},
            )
        )
        image_size = int(payload.get("image_size", DEFAULT_IMAGE_SIZE))
        architecture = str(payload.get("architecture", "mobilenet_v3_large"))

        return cls(
            model=model,
            class_names=class_names,
            display_names=display_names,
            image_size=image_size,
            architecture=architecture,
            device=device,
        )

    @torch.no_grad()
    def predict_pil(self, image: Image.Image) -> dict[str, Any]:
        """Run deterministic preprocessing and classification on a PIL Image."""
        rgb_image = ImageOps.exif_transpose(image).convert("RGB")
        tensor = self.transform(rgb_image).unsqueeze(0).to(self.device)

        logits = self.model(tensor)
        probs = torch.softmax(logits, dim=1).squeeze(0).cpu().tolist()

        ranked = sorted(
            zip(self.class_names, probs),
            key=lambda item: item[1],
            reverse=True,
        )
        top_class, top_confidence = ranked[0]

        return {
            "predicted_class": top_class,
            "display_label": self.display_names.get(top_class, top_class.title()),
            "confidence": float(top_confidence),
            "probabilities": [
                {
                    "class_name": cls_name,
                    "display_label": self.display_names.get(cls_name, cls_name.title()),
                    "probability": float(prob),
                }
                for cls_name, prob in ranked
            ],
            "architecture": self.architecture,
            "device": str(self.device),
        }

    def predict_path(self, image_path: str | Path) -> dict[str, Any]:
        """Load an image from disk and return its predicted waste category."""
        path = Path(image_path)
        if not path.is_file():
            raise FileNotFoundError(f"Image file not found: {path}")
        with Image.open(path) as img:
            return self.predict_pil(img)


def main() -> None:
    """CLI entry point to test inference with a real trained checkpoint."""
    parser = argparse.ArgumentParser(description="Run EcoVision AI image prediction.")
    parser.add_argument("--checkpoint", required=True, help="Path to best_model.pth")
    parser.add_argument("--image", required=True, help="Path to waste image")
    args = parser.parse_args()

    classifier = WasteClassifier.from_checkpoint(args.checkpoint)
    result = classifier.predict_path(args.image)
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
