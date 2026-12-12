import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import numpy as np
from app.services.detection_service import DetectionService
from app.services.density_service import DensityService
from app.services.annotation_service import AnnotationService


def test_annotation_service():
    detector = DetectionService()
    density = DensityService()
    annotator = AnnotationService()

    frame = np.zeros((480, 640, 3), dtype=np.uint8)
    result = detector.detect_people(frame)

    density_result = density.calculate_density(
        result["detections"],
        frame.shape
    )
    risk_result = {"risk_category": "LOW", "risk_score": 15.0}
    motion_info = {"motion_score": 0.5}

    output = annotator.annotate_frame(
        frame=frame,
        tracks=result["detections"],
        risk_result=risk_result,
        density_info=density_result,
        motion_info=motion_info,
        fps=30.0
    )
    assert output is not None
    assert output.shape == frame.shape


if __name__ == "__main__":
    test_annotation_service()
    print("Annotation service test passed!")