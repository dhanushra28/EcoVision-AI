"""Health-check routes for EcoVision AI."""

from datetime import datetime, timezone

from fastapi import APIRouter, Request

from app.config import (
    ALL_TAXONOMY_DISPLAY,
    ALL_TAXONOMY_IDS,
    HAZARDOUS_TAXONOMY_IDS,
    V1_ACTIVE_IDS,
    settings,
)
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
    supported_ids = list(service.class_names) if model_loaded else list(V1_ACTIVE_IDS)
    supported_set = set(supported_ids)
    all_categories = [
        {
            "id": cid,
            "index": idx,
            "name": ALL_TAXONOMY_DISPLAY[cid],
            "hazardous": cid in HAZARDOUS_TAXONOMY_IDS,
            "model_supported": cid in supported_set if model_loaded else False,
        }
        for idx, cid in enumerate(ALL_TAXONOMY_IDS)
    ]
    pending_ids = [cid for cid in ALL_TAXONOMY_IDS if cid not in supported_set]
    model_version = "v2" if model_loaded and len(supported_ids) >= 11 else "v1"

    return HealthResponse(
        status="healthy",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.environment,
        model_loaded=model_loaded,
        model_version=model_version,
        supported_categories=supported_categories,
        supported_category_ids=supported_ids,
        all_categories=all_categories,
        pending_category_ids=pending_ids,
        timestamp=datetime.now(timezone.utc).isoformat(),
    )
