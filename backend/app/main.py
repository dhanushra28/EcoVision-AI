"""FastAPI application entry point for EcoVision AI."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routes import health_router
from app.schemas import RootResponse


def create_app() -> FastAPI:
    """Create and configure the FastAPI application instance."""
    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="Backend API for EcoVision AI six-class waste classification.",
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["*"],
    )

    application.include_router(health_router)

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
