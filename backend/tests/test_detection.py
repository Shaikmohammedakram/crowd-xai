import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import numpy as np
from app.services.detection_service import DetectionService


def test_person_detector_synthetic_frame():
    detector = DetectionService()
    frame = np.zeros((480, 640, 3), dtype=np.uint8)
    result = detector.detect_people(frame)
    assert "people_count" in result
    assert "detections" in result
    assert isinstance(result["detections"], list)


if __name__ == "__main__":
    test_person_detector_synthetic_frame()
    print("Person detector test passed!")