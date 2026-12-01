"""Image validation, loading, and deterministic/augmented transforms for TrashNet."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageOps, UnidentifiedImageError
from torchvision import transforms

DEFAULT_IMAGE_SIZE: int = 224
IMAGENET_MEAN: tuple[float, float, float] = (0.485, 0.456, 0.406)
IMAGENET_STD: tuple[float, float, float] = (0.229, 0.224, 0.225)

CLASS_NAMES: tuple[str, ...] = (
    "cardboard",
    "glass",
    "metal",
    "paper",
    "plastic",
    "trash",
)

DISPLAY_NAMES: dict[str, str] = {
    "cardboard": "Cardboard",
    "glass": "Glass",
    "metal": "Metal",
    "paper": "Paper",
    "plastic": "Plastic",
    "trash": "Trash / Other",
}

VALID_IMAGE_EXTENSIONS: frozenset[str] = frozenset(
    {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
)


def get_train_transforms(image_size: int = DEFAULT_IMAGE_SIZE) -> transforms.Compose:
    """Return augmented transforms for training MobileNetV3 on TrashNet."""
    return transforms.Compose(
        [
            transforms.RandomResizedCrop(image_size, scale=(0.75, 1.0)),
            transforms.RandomHorizontalFlip(p=0.5),
            transforms.RandomVerticalFlip(p=0.2),
            transforms.RandomRotation(degrees=20),
            transforms.ColorJitter(
                brightness=0.25,
                contrast=0.25,
                saturation=0.2,
                hue=0.05,
            ),
            transforms.ToTensor(),
            transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
        ]
    )


def get_eval_transforms(image_size: int = DEFAULT_IMAGE_SIZE) -> transforms.Compose:
    """Return deterministic transforms for validation, testing, and inference."""
    return transforms.Compose(
        [
            transforms.Resize((image_size, image_size)),
            transforms.ToTensor(),
            transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
        ]
    )


def load_rgb_image(image_path: str | Path) -> Image.Image:
    """Open an image file, apply EXIF orientation, and convert to RGB."""
    path = Path(image_path)
    with Image.open(path) as img:
        oriented = ImageOps.exif_transpose(img)
        return oriented.convert("RGB")


def validate_image_file(image_path: str | Path) -> tuple[bool, str | None]:
    """Validate that a file exists, has an image extension, and decodes cleanly."""
    path = Path(image_path)
    if not path.is_file():
        return False, "not_a_file"
    if path.suffix.lower() not in VALID_IMAGE_EXTENSIONS:
        return False, f"unsupported_extension:{path.suffix.lower() or 'none'}"
    if path.stat().st_size == 0:
        return False, "empty_file"

    try:
        with Image.open(path) as img:
            img.verify()
        with Image.open(path) as img:
            oriented = ImageOps.exif_transpose(img)
            oriented.convert("RGB").load()
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        return False, f"corrupt_or_unreadable:{type(exc).__name__}"

    return True, None
