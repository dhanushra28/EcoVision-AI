"""Health-check routes for EcoVision AI."""

from datetime import datetime, timezone

from fastapi import APIRouter, Request

from app.config import settings
from app.schemas.health import HealthResponse
from app.services.inference import WasteInferenceService

router = APIRouter(prefix="/api", tags=["Health"])


@router.get("/health", response_model=HealthResponse, summary="Check backend health")
def get_health(request: Request) -> HealthResponse:
    """Return current backend readiness and live model loading status."""
    service: WasteInferenceService | None = getattr(
        request.app.state, "inference_service", None
    )
    model_loaded = bool(service is not None and service.is_loaded)
    supported_categories = (
        service.display_categories if model_loaded else list(settings.categories)
    )

    return HealthResponse(
        status="healthy",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.environment,
        model_loaded=model_loaded,
        supported_categories=supported_categories,
        timestamp=datetime.now(timezone.utc).isoformat(),
    )
