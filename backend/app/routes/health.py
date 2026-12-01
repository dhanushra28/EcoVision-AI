"""Health-check routes for EcoVision AI."""

from datetime import datetime, timezone

from fastapi import APIRouter

from app.config import settings
from app.schemas.health import HealthResponse

router = APIRouter(prefix="/api", tags=["Health"])


@router.get("/health", response_model=HealthResponse, summary="Check backend health")
def get_health() -> HealthResponse:
    """Return current backend readiness and model loading status."""
    return HealthResponse(
        status="healthy",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.environment,
        model_loaded=False,
        supported_categories=list(settings.categories),
        timestamp=datetime.now(timezone.utc).isoformat(),
    )
