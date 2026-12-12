import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import numpy as np
from app.services.tracking import CrowdTracker
from app.services.density import DensityService
from app.services.optical_flow import OpticalFlowService


def test_crowd_tracker_persistence():
    tracker = CrowdTracker()

    # Frame 1: two people
    det1 = [
        {"bbox": [100, 100, 150, 200], "confidence": 0.88},
        {"bbox": [300, 100, 350, 200], "confidence": 0.82}
    ]
    tracks1 = tracker.update(det1)
    assert len(tracks1) == 2
    id1 = tracks1[0]["track_id"]
    id2 = tracks1[1]["track_id"]

    # Frame 2: people moved slightly
    det2 = [
        {"bbox": [105, 102, 155, 202], "confidence": 0.90},
        {"bbox": [295, 101, 345, 201], "confidence": 0.85}
    ]
    tracks2 = tracker.update(det2)
    assert len(tracks2) == 2
    tracked_ids = [t["track_id"] for t in tracks2]
    assert id1 in tracked_ids
    assert id2 in tracked_ids
    assert len(tracks2[0]["trajectory"]) == 2


def test_density_service_zones():
    density_service = DensityService()
    tracks = [
        {"track_id": 1, "bbox": [50, 50, 90, 120], "centroid": (70, 85)},
        {"track_id": 2, "bbox": [70, 60, 110, 130], "centroid": (90, 95)},
        {"track_id": 3, "bbox": [500, 400, 550, 480], "centroid": (525, 440)}
    ]
    frame_shape = (720, 1280, 3)
    zones = [
        {"id": "z1", "name": "Zone A", "bbox": [0, 0, 200, 200]},
        {"id": "z2", "name": "Zone B", "bbox": [400, 300, 600, 500]}
    ]

    res = density_service.calculate_density(tracks, frame_shape, zones)
    assert res["people_count"] == 3
    assert res["density_score"] > 0
    assert len(res["zone_breakdown"]) == 2
    assert res["zone_breakdown"][0]["people_count"] == 2
    assert res["zone_breakdown"][1]["people_count"] == 1


def test_optical_flow_service():
    flow_service = OpticalFlowService(downscale_width=240)
    # Synthetic frame 1 (black)
    f1 = np.zeros((240, 320, 3), dtype=np.uint8)
    res1 = flow_service.analyze_frame(f1)
    assert res1["motion_score"] == 0.0

    # Synthetic frame 2 (shifted white square)
    f2 = np.zeros((240, 320, 3), dtype=np.uint8)
    f1[50:150, 50:150] = 255
    f2[50:150, 70:170] = 255
    flow_service.reset()
    flow_service.analyze_frame(f1)
    res2 = flow_service.analyze_frame(f2)
    assert res2["flow_ready"] is True
    assert res2["motion_score"] > 0.0


if __name__ == "__main__":
    test_crowd_tracker_persistence()
    test_density_service_zones()
    test_optical_flow_service()
    print("All Tracking, Density, and Optical Flow tests passed successfully!")
