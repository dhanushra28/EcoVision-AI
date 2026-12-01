"""Prediction route for waste image classification."""

from fastapi import APIRouter, File, HTTPException, Request, UploadFile

from app.schemas.predict import PredictionResponse
from app.services.inference import ImageValidationError, WasteInferenceService

router = APIRouter(prefix="/api", tags=["Inference"])


@router.post(
    "/predict",
    response_model=PredictionResponse,
    summary="Classify an uploaded waste image",
)
async def predict_waste_image(
    request: Request,
    file: UploadFile = File(..., description="Waste image file (JPEG, PNG, WEBP, BMP)."),
) -> PredictionResponse:
    """Validate uploaded image and return real MobileNetV3 class probabilities."""
    service: WasteInferenceService | None = getattr(
        request.app.state, "inference_service", None
    )
    if service is None or not service.is_loaded:
        detail = "Classification model is not loaded."
        if service is not None and service.load_error:
            detail = f"Classification model unavailable: {service.load_error}"
        raise HTTPException(status_code=503, detail=detail)

    try:
        # Read at most max_upload_bytes + 1 to fail fast on oversized uploads.
        raw_bytes = await file.read(service.max_upload_bytes + 1)
    finally:
        await file.close()

    try:
        result = service.predict_bytes(
            image_bytes=raw_bytes,
            content_type=file.content_type,
        )
    except ImageValidationError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    return PredictionResponse(**result)
