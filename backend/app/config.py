"""Application configuration settings for EcoVision AI."""

import os
from dataclasses import dataclass, field


WASTE_CATEGORIES: tuple[str, ...] = (
    "Plastic",
    "Paper",
    "Glass",
    "Metal",
    "Cardboard",
    "Organic",
)


def _parse_cors_origins(raw_origins: str) -> list[str]:
    """Parse comma-separated CORS origins into a clean list."""
    return [origin.strip() for origin in raw_origins.split(",") if origin.strip()]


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


settings = Settings()
