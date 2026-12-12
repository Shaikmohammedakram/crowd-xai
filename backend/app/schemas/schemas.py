"""
schemas/schemas.py

Pydantic validation schemas for all FastAPI REST request and response contracts.
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class StartAnalysisRequest(BaseModel):
    session_id: str = Field(..., description="Unique session identifier")
    source_type: str = Field("video", description="One of: 'video', 'webcam', 'rtsp'")
    source_path: str = Field(..., description="Path to video file, webcam device index (e.g. 0), or RTSP URL")
    scene_id: Optional[str] = Field("public_plaza", description="Active scene configuration preset or ID")
    process_every_n: Optional[int] = Field(1, description="Frame sampling rate")
    conf_threshold: Optional[float] = Field(0.45, description="YOLO detection confidence threshold")
    privacy_blur: Optional[bool] = Field(False, description="Enable automatic face/head privacy blurring")


class SceneZone(BaseModel):
    id: str
    name: str
    bbox: List[float] = Field(..., description="[x1, y1, x2, y2] normalized or pixels")
    risk_multiplier: Optional[float] = 1.0


class SceneCreateRequest(BaseModel):
    name: str
    scene_type: str
    description: Optional[str] = ""
    baseline_density: float = 12.0
    baseline_motion: float = 1.5
    low_threshold: float = 10.0
    medium_threshold: float = 25.0
    high_threshold: float = 40.0
    zones: Optional[List[SceneZone]] = []


class CameraRegisterRequest(BaseModel):
    camera_id: str
    source_url: str
    source_type: str = "rtsp"
    location: Optional[str] = "Main Entrance"
    process_every_n: Optional[int] = 2


class CameraActionRequest(BaseModel):
    camera_id: str


class CameraTestRequest(BaseModel):
    source_url: str
    source_type: str = "rtsp"


class ExperimentRunRequest(BaseModel):
    dataset_name: str = "Sample CCTV Footage"
    ablation_type: str = Field(
        "full_pipeline",
        description="One of: 'full_pipeline', 'no_scene_adaptation', 'no_temporal_features', 'no_optical_flow', 'no_uncertainty'"
    )
