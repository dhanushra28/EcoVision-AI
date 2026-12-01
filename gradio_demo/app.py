"""Standalone Gradio demonstration app for EcoVision AI."""

from __future__ import annotations

import json
import os
import time
from pathlib import Path
from typing import Any

import gradio as gr
import torch
import torch.nn as nn
from PIL import Image, ImageOps
from torchvision import transforms
from torchvision.models import mobilenet_v3_large

PROJECT_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_MODEL_DIR = PROJECT_ROOT / "ml" / "models" / "ecovision_export"

SORTING_GUIDANCE: dict[str, str] = {
    "cardboard": "Flatten shipping boxes and remove excess packing tape before recycling.",
    "glass": "Separate clear and colored jars or bottles; remove metal lids when possible.",
    "metal": "Empty beverage cans and food tins; infinitely recyclable with low energy loss.",
    "paper": "Keep office sheets, newspapers, and mail dry and free of food grease.",
    "plastic": "Rinse bottles and containers before sorting into clean plastic recovery.",
    "trash": "Non-recyclable wrappers, multi-layer packaging, and mixed residual items.",
}


def _resolve_model_dir() -> Path:
    raw = os.getenv("MODEL_DIR", "").strip()
    if raw:
        candidate = Path(raw)
        return candidate if candidate.is_absolute() else (PROJECT_ROOT / candidate).resolve()
    return DEFAULT_MODEL_DIR


class GradioWastePredictor:
    """Loads the exported MobileNetV3 checkpoint with identical 224x224 preprocessing."""

    def __init__(self, model_dir: Path | None = None) -> None:
        self.model_dir = model_dir or _resolve_model_dir()
        self.model_path = self.model_dir / "best_model.pth"
        self.class_names_path = self.model_dir / "class_names.json"
        self.model_config_path = self.model_dir / "model_config.json"
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

        if not self.model_path.is_file():
            raise FileNotFoundError(f"Model checkpoint not found: {self.model_path}")

        model_cfg: dict[str, Any] = (
            json.loads(self.model_config_path.read_text(encoding="utf-8"))
            if self.model_config_path.is_file()
            else {}
        )
        class_meta: dict[str, Any] = (
            json.loads(self.class_names_path.read_text(encoding="utf-8"))
            if self.class_names_path.is_file()
            else {}
        )

        payload = torch.load(self.model_path, map_location=self.device, weights_only=True)
        self.architecture = str(
            model_cfg.get("architecture")
            or payload.get("architecture")
            or "mobilenet_v3_large"
        )
        if self.architecture != "mobilenet_v3_large":
            raise ValueError(f"Unsupported architecture: {self.architecture}")

        self.class_names: list[str] = list(
            class_meta.get("class_names") or payload["class_names"]
        )
        self.display_names: dict[str, str] = dict(
            class_meta.get("display_names")
            or payload.get("display_names")
            or {name: name.title() for name in self.class_names}
        )
        self.image_size = int(
            model_cfg.get("image_size") or payload.get("image_size") or 224
        )
        mean = tuple(
            float(v)
            for v in (
                model_cfg.get("imagenet_mean")
                or payload.get("imagenet_mean")
                or (0.485, 0.456, 0.406)
            )
        )
        std = tuple(
            float(v)
            for v in (
                model_cfg.get("imagenet_std")
                or payload.get("imagenet_std")
                or (0.229, 0.224, 0.225)
            )
        )
        dropout = float(model_cfg.get("dropout", payload.get("dropout", 0.2)))

        model = mobilenet_v3_large(weights=None)
        if isinstance(model.classifier[2], nn.Dropout):
            model.classifier[2].p = dropout
        in_features = model.classifier[-1].in_features
        model.classifier[-1] = nn.Linear(in_features, len(self.class_names))
        model.load_state_dict(payload["model_state_dict"])
        model.to(self.device)
        model.eval()
        self.model = model

        self.transform = transforms.Compose(
            [
                transforms.Resize((self.image_size, self.image_size)),
                transforms.ToTensor(),
                transforms.Normalize(mean=mean, std=std),
            ]
        )

    @torch.no_grad()
    def predict(self, image: Image.Image | None) -> tuple[dict[str, float], str]:
        """Run deterministic 224x224 MobileNetV3 inference on an uploaded PIL image."""
        if image is None:
            return {}, "Please upload a waste image to run classification."

        rgb_image = ImageOps.exif_transpose(image).convert("RGB")
        tensor = self.transform(rgb_image).unsqueeze(0).to(self.device)

        started_at = time.perf_counter()
        logits = self.model(tensor)
        probs = torch.softmax(logits, dim=1).squeeze(0).cpu().tolist()
        elapsed_ms = (time.perf_counter() - started_at) * 1000.0

        ranked = sorted(
            zip(self.class_names, probs),
            key=lambda item: item[1],
            reverse=True,
        )
        label_scores = {
            self.display_names.get(cls_name, cls_name.title()): float(prob)
            for cls_name, prob in ranked
        }

        top_class, top_prob = ranked[0]
        top_display = self.display_names.get(top_class, top_class.title())
        guidance = SORTING_GUIDANCE.get(top_class, "")

        summary_md = (
            f"### Predicted Category: **{top_display}** ({top_prob * 100:.2f}%)\n"
            f"- **Sorting Guidance:** {guidance}\n"
            f"- **Model:** `{self.architecture}` ({self.image_size}×{self.image_size} ImageNet norm)\n"
            f"- **Compute Device:** `{self.device}` • **Latency:** `{elapsed_ms:.2f} ms`"
        )
        return label_scores, summary_md


predictor = GradioWastePredictor()


def create_demo() -> gr.Blocks:
    """Build the standalone EcoVision AI Gradio Blocks interface."""
    with gr.Blocks(
        title="EcoVision AI — Waste Image Classifier",
        theme=gr.themes.Soft(primary_hue="green", neutral_hue="slate"),
    ) as demo:
        gr.Markdown(
            "# EcoVision AI — Waste Image Classification Demo\n"
            "Upload an image to classify it across six trained TrashNet categories "
            "(**Cardboard**, **Glass**, **Metal**, **Paper**, **Plastic**, **Trash / Other**) "
            "using our PyTorch **MobileNetV3-Large** model."
        )

        with gr.Row():
            with gr.Column(scale=1):
                image_input = gr.Image(
                    type="pil",
                    label="Upload Waste Image",
                    sources=["upload", "clipboard"],
                )
                classify_btn = gr.Button("Classify Waste Image", variant="primary")
            with gr.Column(scale=1):
                label_output = gr.Label(
                    num_top_classes=6,
                    label="Class Probabilities",
                )
                summary_output = gr.Markdown(
                    value="Upload an image and click **Classify Waste Image**."
                )

        classify_btn.click(
            fn=predictor.predict,
            inputs=[image_input],
            outputs=[label_output, summary_output],
        )
        image_input.change(
            fn=predictor.predict,
            inputs=[image_input],
            outputs=[label_output, summary_output],
        )

    return demo


demo = create_demo()

if __name__ == "__main__":
    demo.launch(
        server_name=os.getenv("GRADIO_SERVER_NAME", "127.0.0.1"),
        server_port=int(os.getenv("GRADIO_SERVER_PORT", "7860")),
    )
