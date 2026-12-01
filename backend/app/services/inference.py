"""PyTorch MobileNetV3-Large inference service independent of training-only ML packages."""

from __future__ import annotations

import io
import json
import logging
import time
from pathlib import Path
from typing import Any

import torch
import torch.nn as nn
from PIL import Image, ImageOps, UnidentifiedImageError
from torchvision import transforms
from torchvision.models import mobilenet_v3_large

from app.services.model_provisioning import ensure_model_artifacts

logger = logging.getLogger(__name__)

SUPPORTED_ARCHITECTURE = "mobilenet_v3_large"
DEFAULT_IMAGE_SIZE = 224
DEFAULT_IMAGENET_MEAN = (0.485, 0.456, 0.406)
DEFAULT_IMAGENET_STD = (0.229, 0.224, 0.225)

ALLOWED_MIME_TYPES: frozenset[str] = frozenset(
    {
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/bmp",
    }
)

ALLOWED_IMAGE_FORMATS: frozenset[str] = frozenset({"JPEG", "PNG", "WEBP", "BMP"})


class ImageValidationError(Exception):
    """Raised when an uploaded image fails validation."""

    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class WasteInferenceService:
    """Loads exported MobileNetV3 artifacts and serves deterministic image inference."""

    def __init__(
        self,
        model_path: Path,
        class_names_path: Path,
        model_config_path: Path,
        max_upload_bytes: int = 10 * 1024 * 1024,
        prefer_gpu: bool = True,
        model_download_url: str = "",
        model_archive_url: str = "",
        model_sha256: str = "",
        model_auth_token: str = "",
    ) -> None:
        self.model_path = Path(model_path)
        self.class_names_path = Path(class_names_path)
        self.model_config_path = Path(model_config_path)
        self.max_upload_bytes = max_upload_bytes
        self.prefer_gpu = prefer_gpu
        self.model_download_url = model_download_url
        self.model_archive_url = model_archive_url
        self.model_sha256 = model_sha256
        self.model_auth_token = model_auth_token

        self.model: nn.Module | None = None
        self.device: torch.device = self._resolve_device()
        self.class_names: list[str] = []
        self.display_names: dict[str, str] = {}
        self.architecture: str = SUPPORTED_ARCHITECTURE
        self.image_size: int = DEFAULT_IMAGE_SIZE
        self.transform: transforms.Compose | None = None
        self.load_error: str | None = None

    @property
    def is_loaded(self) -> bool:
        """Return True only when model weights and preprocessing transform are ready."""
        return self.model is not None and self.transform is not None

    @property
    def display_categories(self) -> list[str]:
        """Return ordered human-readable categories matching the loaded model."""
        return [self.display_names.get(name, name.title()) for name in self.class_names]

    def _resolve_device(self) -> torch.device:
        if self.prefer_gpu and torch.cuda.is_available():
            return torch.device("cuda")
        return torch.device("cpu")

    def load(self) -> None:
        """Provision if configured, load weights with weights_only=True, and verify artifacts."""
        try:
            ensure_model_artifacts(
                model_path=self.model_path,
                model_download_url=self.model_download_url,
                model_archive_url=self.model_archive_url,
                expected_sha256=self.model_sha256,
                auth_token=self.model_auth_token,
            )
            if not self.model_path.is_file():
                raise FileNotFoundError(f"Model weights not found at {self.model_path}")

            model_cfg = self._read_optional_json(self.model_config_path)
            class_meta = self._read_optional_json(self.class_names_path)

            payload = torch.load(
                self.model_path,
                map_location=self.device,
                weights_only=True,
            )

            architecture = str(
                model_cfg.get("architecture")
                or payload.get("architecture")
                or SUPPORTED_ARCHITECTURE
            )
            if architecture != SUPPORTED_ARCHITECTURE:
                raise ValueError(f"Unsupported architecture: {architecture}")

            checkpoint_classes = list(payload.get("class_names", []))
            json_classes = list(class_meta.get("class_names", []))
            if json_classes and checkpoint_classes and json_classes != checkpoint_classes:
                raise ValueError(
                    "class_names.json order does not match checkpoint class_names."
                )

            class_names = json_classes or checkpoint_classes
            if not class_names:
                raise ValueError("No class_names found in model artifacts.")

            num_classes = int(model_cfg.get("num_classes") or payload.get("num_classes") or len(class_names))
            if num_classes != len(class_names):
                raise ValueError(
                    f"num_classes ({num_classes}) does not match class_names length ({len(class_names)})."
                )

            image_size = int(
                model_cfg.get("image_size")
                or payload.get("image_size")
                or DEFAULT_IMAGE_SIZE
            )
            mean = tuple(
                float(x)
                for x in (
                    model_cfg.get("imagenet_mean")
                    or payload.get("imagenet_mean")
                    or DEFAULT_IMAGENET_MEAN
                )
            )
            std = tuple(
                float(x)
                for x in (
                    model_cfg.get("imagenet_std")
                    or payload.get("imagenet_std")
                    or DEFAULT_IMAGENET_STD
                )
            )
            dropout = float(model_cfg.get("dropout", payload.get("dropout", 0.2)))

            display_names = dict(
                class_meta.get("display_names")
                or payload.get("display_names")
                or {name: name.title() for name in class_names}
            )

            model = mobilenet_v3_large(weights=None)
            if isinstance(model.classifier[2], nn.Dropout):
                model.classifier[2].p = dropout
            in_features = model.classifier[-1].in_features
            model.classifier[-1] = nn.Linear(in_features, num_classes)
            model.load_state_dict(payload["model_state_dict"])
            model.to(self.device)
            model.eval()

            self.model = model
            self.architecture = architecture
            self.class_names = class_names
            self.display_names = display_names
            self.image_size = image_size
            self.transform = transforms.Compose(
                [
                    transforms.Resize((image_size, image_size)),
                    transforms.ToTensor(),
                    transforms.Normalize(mean=mean, std=std),
                ]
            )
            self.load_error = None
            logger.info(
                "Loaded %s (%d classes, %dx%d) on %s",
                self.architecture,
                len(self.class_names),
                self.image_size,
                self.image_size,
                self.device,
            )
        except Exception as exc:
            self.model = None
            self.transform = None
            self.load_error = str(exc)
            logger.exception("Failed to load EcoVision AI model artifacts: %s", exc)

    @staticmethod
    def _read_optional_json(path: Path) -> dict[str, Any]:
        if not path.is_file():
            return {}
        return json.loads(path.read_text(encoding="utf-8"))

    def validate_and_decode_image(
        self,
        image_bytes: bytes,
        content_type: str | None,
    ) -> Image.Image:
        """Validate upload size, MIME type, and actual image payload."""
        if not image_bytes:
            raise ImageValidationError("Uploaded file is empty.", status_code=400)

        if len(image_bytes) > self.max_upload_bytes:
            limit_mb = self.max_upload_bytes // (1024 * 1024)
            raise ImageValidationError(
                f"Uploaded file exceeds maximum allowed size of {limit_mb} MB.",
                status_code=413,
            )

        normalized_mime = (content_type or "").split(";")[0].strip().lower()
        if normalized_mime not in ALLOWED_MIME_TYPES:
            raise ImageValidationError(
                f"Unsupported media type '{normalized_mime or 'unknown'}'. "
                "Allowed types: image/jpeg, image/png, image/webp, image/bmp.",
                status_code=415,
            )

        try:
            with Image.open(io.BytesIO(image_bytes)) as probe:
                detected_format = (probe.format or "").upper()
                probe.verify()
            if detected_format not in ALLOWED_IMAGE_FORMATS:
                raise ImageValidationError(
                    f"Unsupported image format '{detected_format or 'unknown'}'.",
                    status_code=415,
                )
            with Image.open(io.BytesIO(image_bytes)) as img:
                oriented = ImageOps.exif_transpose(img)
                rgb_image = oriented.convert("RGB")
                rgb_image.load()
                return rgb_image
        except ImageValidationError:
            raise
        except (UnidentifiedImageError, OSError, ValueError) as exc:
            raise ImageValidationError(
                f"Invalid or corrupted image file ({type(exc).__name__}).",
                status_code=400,
            ) from exc

    @torch.no_grad()
    def predict_bytes(
        self,
        image_bytes: bytes,
        content_type: str | None,
    ) -> dict[str, Any]:
        """Validate uploaded bytes and run MobileNetV3-Large inference."""
        if not self.is_loaded or self.model is None or self.transform is None:
            raise RuntimeError("Classification model is not loaded.")

        rgb_image = self.validate_and_decode_image(
            image_bytes=image_bytes,
            content_type=content_type,
        )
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
            "inference_time_ms": round(elapsed_ms, 2),
        }
