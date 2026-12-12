"""
services/scene_adaptation.py

Scene-Adaptive Risk Assessment Engine (Research Contribution).
Establishes baselines for specific monitored environments (e.g., railway station,
college corridor, stadium gate, public plaza). Normalizes raw crowd metrics into
context-aware z-scores so naturally crowded venues avoid false alarms while
sensitive corridors alert appropriately.
"""

import math
from typing import Dict, List, Optional
import numpy as np


SCENE_PRESETS = {
    "railway_station": {
        "name": "Railway Station Platform",
        "scene_type": "railway_station",
        "description": "High baseline pedestrian throughput, periodic train arrival surges.",
        "baseline_density": 18.0,
        "baseline_density_std": 6.0,
        "baseline_motion": 2.2,
        "baseline_motion_std": 0.8,
        "low_threshold": 16.0,
        "medium_threshold": 32.0,
        "high_threshold": 50.0,
        "zones": [
            {"id": "platform_edge", "name": "Platform Edge Zone", "bbox": [0.0, 0.6, 1.0, 1.0], "risk_multiplier": 1.4},
            {"id": "waiting_area", "name": "Concourse Seating", "bbox": [0.0, 0.0, 1.0, 0.6], "risk_multiplier": 0.9}
        ]
    },
    "college_corridor": {
        "name": "College Academic Corridor",
        "scene_type": "college_corridor",
        "description": "Narrow transit corridor with class change surges. Highly sensitive to blockages.",
        "baseline_density": 6.0,
        "baseline_density_std": 2.5,
        "baseline_motion": 1.4,
        "baseline_motion_std": 0.5,
        "low_threshold": 8.0,
        "medium_threshold": 16.0,
        "high_threshold": 26.0,
        "zones": [
            {"id": "staircase_exit", "name": "Stairwell Chokepoint", "bbox": [0.7, 0.0, 1.0, 1.0], "risk_multiplier": 1.5}
        ]
    },
    "stadium_entrance": {
        "name": "Stadium Turnstile Gate",
        "scene_type": "stadium_entrance",
        "description": "High density bottleneck with unidirectional pulsing motion.",
        "baseline_density": 22.0,
        "baseline_density_std": 7.0,
        "baseline_motion": 1.8,
        "baseline_motion_std": 0.6,
        "low_threshold": 20.0,
        "medium_threshold": 38.0,
        "high_threshold": 55.0,
        "zones": [
            {"id": "turnstile_gate", "name": "Turnstile Gate Access", "bbox": [0.2, 0.4, 0.8, 1.0], "risk_multiplier": 1.3}
        ]
    },
    "public_plaza": {
        "name": "Open Public Plaza / Event",
        "scene_type": "public_plaza",
        "description": "Wide open public space with distributed gathering and omni-directional flow.",
        "baseline_density": 10.0,
        "baseline_density_std": 4.0,
        "baseline_motion": 1.5,
        "baseline_motion_std": 0.7,
        "low_threshold": 12.0,
        "medium_threshold": 25.0,
        "high_threshold": 40.0,
        "zones": []
    }
}


class SceneAdaptationService:
    def __init__(self, scene_config=None):
        if scene_config is None:
            self.current_scene = dict(SCENE_PRESETS["public_plaza"])
        else:
            self.current_scene = dict(scene_config)

        self.calibration_samples = []
        self.is_calibrating = False
        self.min_calibration_samples = 150  # ~10-15 seconds of frames

    def set_scene(self, scene_dict):
        """Update active scene configuration."""
        self.current_scene = dict(scene_dict)
        self.calibration_samples.clear()
        self.is_calibrating = False

    def load_preset(self, preset_key):
        if preset_key in SCENE_PRESETS:
            self.set_scene(SCENE_PRESETS[preset_key])
            return True
        return False

    def start_calibration(self):
        self.calibration_samples.clear()
        self.is_calibrating = True

    def add_calibration_sample(self, density, motion):
        if self.is_calibrating:
            self.calibration_samples.append((density, motion))
            if len(self.calibration_samples) >= self.min_calibration_samples:
                self._finish_calibration()

    def _finish_calibration(self):
        self.is_calibrating = False
        arr = np.array(self.calibration_samples)
        d_mean = float(np.mean(arr[:, 0]))
        d_std = max(1.0, float(np.std(arr[:, 0])))
        m_mean = float(np.mean(arr[:, 1]))
        m_std = max(0.2, float(np.std(arr[:, 1])))

        self.current_scene["baseline_density"] = round(d_mean, 2)
        self.current_scene["baseline_density_std"] = round(d_std, 2)
        self.current_scene["baseline_motion"] = round(m_mean, 2)
        self.current_scene["baseline_motion_std"] = round(m_std, 2)
        self.current_scene["low_threshold"] = round(d_mean + 1.0 * d_std, 2)
        self.current_scene["medium_threshold"] = round(d_mean + 2.5 * d_std, 2)
        self.current_scene["high_threshold"] = round(d_mean + 4.0 * d_std, 2)

    def evaluate_observation(self, raw_density, raw_motion):
        """
        Calculates context-adapted normalized anomalies (z-scores) relative to scene baseline.
        Returns:
            dict with baseline comparison, z-scores, and adapted threshold checks.
        """
        b_d = self.current_scene.get("baseline_density", 12.0)
        b_d_std = max(1.0, self.current_scene.get("baseline_density_std", 4.0))
        b_m = self.current_scene.get("baseline_motion", 1.5)
        b_m_std = max(0.2, self.current_scene.get("baseline_motion_std", 0.7))

        z_density = round((raw_density - b_d) / b_d_std, 2)
        z_motion = round((raw_motion - b_m) / b_m_std, 2)

        density_deviation_pct = round(((raw_density - b_d) / max(0.1, b_d)) * 100.0, 1)
        motion_deviation_pct = round(((raw_motion - b_m) / max(0.1, b_m)) * 100.0, 1)

        return {
            "scene_name": self.current_scene.get("name", "Custom Scene"),
            "scene_type": self.current_scene.get("scene_type", "custom"),
            "baseline_density": b_d,
            "baseline_motion": b_m,
            "z_density": z_density,
            "z_motion": z_motion,
            "density_deviation_pct": density_deviation_pct,
            "motion_deviation_pct": motion_deviation_pct,
            "is_calibrated": len(self.calibration_samples) == 0 and not self.is_calibrating,
            "calibration_progress": f"{len(self.calibration_samples)}/{self.min_calibration_samples}" if self.is_calibrating else "Complete"
        }
