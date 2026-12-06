"""Application configuration settings for EcoVision AI."""

import os
import sys
from dataclasses import dataclass, field
from pathlib import Path

PROJECT_ROOT: Path = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from ml.src.v2.taxonomy import (  # noqa: E402
    CLASS_NAMES_V2,
    DISPLAY_NAMES_V2,
    HAZARDOUS_CLASSES_V2,
)

DEFAULT_MODEL_DIR: Path = PROJECT_ROOT / "ml" / "models" / "ecovision_export"

# Canonical 11-category platform taxonomy sourced from ml/src/v2/taxonomy.py
ALL_TAXONOMY_IDS: tuple[str, ...] = CLASS_NAMES_V2
ALL_TAXONOMY_DISPLAY: dict[str, str] = DISPLAY_NAMES_V2
HAZARDOUS_TAXONOMY_IDS: frozenset[str] = HAZARDOUS_CLASSES_V2

# Active default V1 trained classes (until verified V2 checkpoint is loaded)
V1_ACTIVE_IDS: tuple[str, ...] = (
    "cardboard",
    "glass",
    "metal",
    "paper",
    "plastic",
    "trash",
)
WASTE_CATEGORIES: tuple[str, ...] = tuple(
    DISPLAY_NAMES_V2[cid] for cid in V1_ACTIVE_IDS
)


def _parse_cors_origins(raw_origins: str) -> list[str]:
    """Parse comma-separated CORS origins into a clean list."""
    return [origin.strip() for origin in raw_origins.split(",") if origin.strip()]


def _resolve_path(env_key: str, default_path: Path) -> Path:
    """Resolve an optional path override from an environment variable."""
    raw_value = os.getenv(env_key, "").strip()
    if not raw_value:
        return default_path
    candidate = Path(raw_value)
    if candidate.is_absolute():
        return candidate
    return (PROJECT_ROOT / candidate).resolve()


@dataclass(frozen=True)
class Settings:
    """Immutable runtime settings loaded from environment variables."""

    app_name: str = os.getenv("APP_NAME", "EcoVision AI API")
    app_version: str = os.getenv("APP_VERSION", "0.1.0")
    environment: str = os.getenv("ENVIRONMENT", "development")
    cors_origins: list[str] = field(
        default_factory=lambda: _parse_cors_origins(
            os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
        )
    )
    categories: tuple[str, ...] = WASTE_CATEGORIES
    model_dir: Path = field(
        default_factory=lambda: _resolve_path("MODEL_DIR", DEFAULT_MODEL_DIR)
    )
    model_path: Path = field(
        default_factory=lambda: _resolve_path(
            "MODEL_PATH",
            _resolve_path("MODEL_DIR", DEFAULT_MODEL_DIR) / "best_model.pth",
        )
    )
    class_names_path: Path = field(
        default_factory=lambda: _resolve_path(
            "CLASS_NAMES_PATH",
            _resolve_path("MODEL_DIR", DEFAULT_MODEL_DIR) / "class_names.json",
        )
    )
    model_config_path: Path = field(
        default_factory=lambda: _resolve_path(
            "MODEL_CONFIG_PATH",
            _resolve_path("MODEL_DIR", DEFAULT_MODEL_DIR) / "model_config.json",
        )
    )
    max_upload_bytes: int = max(1, int(os.getenv("MAX_UPLOAD_MB", "10"))) * 1024 * 1024
    prefer_gpu: bool = os.getenv("PREFER_GPU", "true").strip().lower() == "true"
    model_download_url: str = os.getenv("MODEL_DOWNLOAD_URL", "").strip()
    model_archive_url: str = os.getenv("MODEL_ARCHIVE_URL", "").strip()
    model_sha256: str = os.getenv("MODEL_SHA256", "").strip()
    model_auth_token: str = os.getenv("MODEL_AUTH_TOKEN", "").strip()


settings = Settings()
