import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.services.risk_engine import RiskEngine


def test_risk_engine_low_conditions():
    engine = RiskEngine()
    density_info = {"density_score": 4.0, "clustering_index": 0.1, "density_rate_of_change": 0.0}
    motion_info = {"motion_score": 0.8, "turbulence_score": 0.1, "conflict_score": 0.0}
    temporal_info = {"density_trend": 0.0, "motion_acceleration": 0.0}
    scene_info = {"z_density": 0.0, "z_motion": 0.0}

    res = engine.assess_risk(density_info, motion_info, temporal_info, scene_info)
    assert res["risk_category"] == "LOW"
    assert 0.0 <= res["risk_score"] < 40.0


def test_risk_engine_high_conditions():
    engine = RiskEngine()
    density_info = {"density_score": 38.0, "clustering_index": 0.8, "density_rate_of_change": 2.5}
    motion_info = {"motion_score": 4.8, "turbulence_score": 0.7, "conflict_score": 0.6}
    temporal_info = {"density_trend": 1.2, "motion_acceleration": 0.5}
    scene_info = {"z_density": 3.2, "z_motion": 2.8}

    res = engine.assess_risk(density_info, motion_info, temporal_info, scene_info)
    assert res["risk_category"] in ("HIGH", "CRITICAL")
    assert res["risk_score"] >= 70.0
    assert res["is_alertable"] is True


def test_hysteresis_damping():
    engine = RiskEngine(hysteresis_margin=3.0)
    # Directly verify hysteresis helper
    engine.current_category = "HIGH"
    # Even if score dips to 68 (below 70), hysteresis margin (70 - 3 = 67) keeps it HIGH
    cat = engine._apply_hysteresis(68.0)
    assert cat == "HIGH"
    # Dips below 67 -> drops to MODERATE
    cat = engine._apply_hysteresis(66.0)
    assert cat == "MODERATE"


if __name__ == "__main__":
    test_risk_engine_low_conditions()
    test_risk_engine_high_conditions()
    test_hysteresis_damping()
    print("All RiskEngine tests passed successfully!")
