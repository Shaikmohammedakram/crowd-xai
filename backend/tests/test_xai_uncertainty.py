import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import numpy as np
from app.services.explainability import ExplainabilityService
from app.services.uncertainty import UncertaintyService
from app.services.scene_adaptation import SceneAdaptationService, SCENE_PRESETS


def test_scene_adaptation_presets():
    scene_service = SceneAdaptationService()
    scene_service.load_preset("railway_station")
    assert scene_service.current_scene["scene_type"] == "railway_station"

    # Evaluate observation
    eval_res = scene_service.evaluate_observation(raw_density=24.0, raw_motion=3.0)
    assert "z_density" in eval_res
    assert "z_motion" in eval_res
    assert eval_res["z_density"] == 1.0  # (24 - 18) / 6 = 1.0


def test_uncertainty_service():
    uncertainty_service = UncertaintyService()
    # Test normal condition
    dummy_frame = np.full((480, 640, 3), 128, dtype=np.uint8)
    tracks = [{"confidence": 0.85, "bbox": [10, 10, 50, 100]}]
    motion_info = {"camera_jitter": False}

    res_good = uncertainty_service.evaluate_reliability(dummy_frame, tracks, motion_info)
    assert res_good["reliability_score"] >= 80.0
    assert res_good["is_operating_normally"] is True

    # Test degraded condition (very dark frame + low confidence + camera jitter)
    dark_frame = np.full((480, 640, 3), 10, dtype=np.uint8)
    low_conf_tracks = [{"confidence": 0.40, "bbox": [10, 10, 50, 100]}]
    jitter_motion = {"camera_jitter": True}

    res_bad = uncertainty_service.evaluate_reliability(dark_frame, low_conf_tracks, jitter_motion)
    assert res_bad["reliability_score"] < res_good["reliability_score"]
    assert len(res_bad["uncertainty_reasons"]) >= 2


def test_explainability_and_counterfactual():
    xai = ExplainabilityService()
    risk_result = {
        "risk_score": 76.0,
        "risk_category": "HIGH",
        "contributions": {
            "density": 28.0,
            "motion": 22.0,
            "turbulence": 12.0,
            "conflict": 8.0,
            "surge": 6.0
        }
    }
    density_info = {"density_score": 32.0, "clustering_index": 0.6}
    motion_info = {"motion_score": 3.8, "turbulence_score": 0.6, "conflict_score": 0.4}
    temporal_info = {"density_trend": 1.5}
    scene_info = {"scene_name": "Public Plaza"}
    uncertainty_info = {"reliability_score": 88.0, "uncertainty_reasons": ["Optimal conditions"]}

    expl = xai.generate_explanation(
        risk_result, density_info, motion_info, temporal_info, scene_info, uncertainty_info
    )

    assert "HIGH" in expl["explanation_text"]
    assert "counterfactual" in expl
    cf = expl["counterfactual"]
    assert cf["target_category"] == "MODERATE"
    assert "The estimated risk score" in cf["statement"]
    assert cf["required_value"] < cf["current_value"]


if __name__ == "__main__":
    test_scene_adaptation_presets()
    test_uncertainty_service()
    test_explainability_and_counterfactual()
    print("All XAI, Uncertainty, and Scene Adaptation tests passed successfully!")
