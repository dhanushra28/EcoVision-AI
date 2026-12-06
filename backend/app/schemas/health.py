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
    model_version: str = Field(
        default="v1",
        description="Loaded model version identifier ('v1' for 6-class TrashNet, 'v2' when 11-class verified model loads).",
    )
    supported_categories: list[str] = Field(
        ...,
        description="Human-readable categories actively supported by the loaded model.",
    )
    supported_category_ids: list[str] = Field(
        default_factory=list,
        description="Canonical IDs actively supported by the loaded model.",
    )
    all_categories: list[dict[str, object]] = Field(
        default_factory=list,
        description="Full 11-category platform taxonomy sourced from ml/src/v2/taxonomy.py.",
    )
    pending_category_ids: list[str] = Field(
        default_factory=list,
        description="Canonical IDs awaiting V2 model support.",
    )
    timestamp: str = Field(..., description="UTC ISO-8601 timestamp of the check.")
