"""FastAPI application entry point for EcoVision AI."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routes import health_router, predict_router
from app.schemas import RootResponse
from app.services import WasteInferenceService


@asynccontextmanager
async def lifespan(application: FastAPI):
    """Load the trained MobileNetV3 model once at startup."""
    service = WasteInferenceService(
        model_path=settings.model_path,
        class_names_path=settings.class_names_path,
        model_config_path=settings.model_config_path,
        max_upload_bytes=settings.max_upload_bytes,
        prefer_gpu=settings.prefer_gpu,
        model_download_url=settings.model_download_url,
        model_archive_url=settings.model_archive_url,
        model_sha256=settings.model_sha256,
        model_auth_token=settings.model_auth_token,
    )
    service.load()
    application.state.inference_service = service
    yield


def create_app() -> FastAPI:
    """Create and configure the FastAPI application instance."""
    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="Backend API for EcoVision AI six-class waste classification.",
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["*"],
    )

    application.include_router(health_router)
    application.include_router(predict_router)

    @application.get("/", response_model=RootResponse, tags=["Service"])
    def read_root() -> RootResponse:
        """Return basic service metadata."""
        return RootResponse(
            service=settings.app_name,
            version=settings.app_version,
            status="running",
            health_endpoint="/api/health",
        )

    return application


app = create_app()
