"""Schemas for service status and health-check endpoints."""

from pydantic import BaseModel, Field


class RootResponse(BaseModel):
    """Metadata returned by the root endpoint."""

    service: str = Field(..., description="Human-readable service name.")
    version: str = Field(..., description="Current API semantic version.")
    status: str = Field(..., description="Basic operational state.")
    health_endpoint: str = Field(..., description="Relative path to the health endpoint.")


class HealthResponse(BaseModel):
    """Structured health report consumed by monitoring tools and the frontend."""

    status: str = Field(..., description="Service health state ('healthy').")
    service: str = Field(..., description="API service identifier.")
    version: str = Field(..., description="Current API semantic version.")
    environment: str = Field(..., description="Active runtime environment.")
    model_loaded: bool = Field(
        ...,
        description="Whether a trained classification model is currently loaded.",
    )
    supported_categories: list[str] = Field(
        ...,
        description="Configured waste classification target classes.",
    )
    timestamp: str = Field(..., description="UTC ISO-8601 timestamp of the check.")
