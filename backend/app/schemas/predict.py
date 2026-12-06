"""Schemas for waste image classification inference endpoints."""

from pydantic import BaseModel, Field


class ClassProbability(BaseModel):
    """Predicted probability for a single waste category."""

    class_name: str = Field(..., description="Canonical model class identifier.")
    display_label: str = Field(..., description="Human-readable category label.")
    probability: float = Field(
        ..., ge=0.0, le=1.0, description="Softmax probability in [0, 1]."
    )


class PredictionResponse(BaseModel):
    """Structured inference response returned by POST /api/predict."""

    predicted_class: str = Field(..., description="Top predicted canonical class.")
    display_label: str = Field(..., description="Top predicted human-readable label.")
    confidence: float = Field(
        ..., ge=0.0, le=1.0, description="Top class softmax confidence."
    )
    probabilities: list[ClassProbability] = Field(
        ...,
        description="Active model classes sorted by descending probability.",
    )
    architecture: str = Field(..., description="Model architecture identifier.")
    device: str = Field(..., description="Compute device used for inference.")
    inference_time_ms: float = Field(
        ..., ge=0.0, description="Forward-pass latency in milliseconds."
    )
