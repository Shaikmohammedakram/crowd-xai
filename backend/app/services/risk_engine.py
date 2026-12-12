"""
services/risk_engine.py

Continuous Risk Assessment Engine (0 - 100).
Calculates an interpretable crowd risk score from multi-modal visual features:
1. Baseline-adjusted density (35%)
2. Motion speed & optical flow magnitude (25%)
3. Directional turbulence / chaos (15%)
4. Counter-flow conflicts & chokepoint collisions (15%)
5. Temporal surge rate & clustering (10%)
Includes temporal smoothing and hysteresis to avoid frame-by-frame flickering.
"""


class RiskEngine:
    # Category thresholds
    THRESHOLD_MODERATE = 40.0
    THRESHOLD_HIGH = 70.0
    THRESHOLD_CRITICAL = 85.0

    def __init__(self, smoothing_alpha=0.35, hysteresis_margin=3.0):
        self.smoothing_alpha = smoothing_alpha
        self.hysteresis_margin = hysteresis_margin
        self.smoothed_risk_score = 0.0
        self.current_category = "LOW"

    def assess_risk(
        self,
        density_info: dict,
        motion_info: dict,
        temporal_info: dict,
        scene_info: dict
    ) -> dict:
        """
        Computes composite risk score (0 - 100) and structured attribution factors.
        """
        raw_density = density_info.get("density_score", 0.0)
        clustering = density_info.get("clustering_index", 0.0)
        rate_of_change = density_info.get("density_rate_of_change", 0.0)

        motion_score = motion_info.get("motion_score", 0.0)
        turbulence = motion_info.get("turbulence_score", 0.0)
        conflict = motion_info.get("conflict_score", 0.0)

        # Baseline comparisons
        z_density = max(0.0, scene_info.get("z_density", 0.0))
        z_motion = max(0.0, scene_info.get("z_motion", 0.0))

        # 1. Density Sub-Score (0 - 100): Combines raw density and baseline z-score
        # A density of 35 ppl/MP or z-score of 3.0 reaches ~100
        density_component = min(100.0, (raw_density / 35.0) * 50.0 + min(50.0, z_density * 16.6))

        # 2. Motion Sub-Score (0 - 100): Combines optical flow magnitude and z-score
        # Motion score of 4.5 reaches 100
        motion_component = min(100.0, (motion_score / 4.5) * 60.0 + min(40.0, z_motion * 15.0))

        # 3. Turbulence Sub-Score (0 - 100): Chaotic multi-directional movement
        turbulence_component = min(100.0, turbulence * 100.0)

        # 4. Conflict Sub-Score (0 - 100): Counter-flowing head-on crowd streams
        conflict_component = min(100.0, conflict * 100.0)

        # 5. Temporal Surge & Spatial Clustering (0 - 100)
        surge_component = min(100.0, max(0.0, rate_of_change * 20.0) + (clustering * 50.0))

        # Weighted Composite Risk Score (0 - 100)
        w_density = 0.35
        w_motion = 0.25
        w_turbulence = 0.15
        w_conflict = 0.15
        w_surge = 0.10

        pts_density = round(w_density * density_component, 2)
        pts_motion = round(w_motion * motion_component, 2)
        pts_turbulence = round(w_turbulence * turbulence_component, 2)
        pts_conflict = round(w_conflict * conflict_component, 2)
        pts_surge = round(w_surge * surge_component, 2)

        raw_score = pts_density + pts_motion + pts_turbulence + pts_conflict + pts_surge
        raw_score = max(0.0, min(100.0, raw_score))

        # Temporal EMA smoothing
        if self.smoothed_risk_score == 0.0:
            self.smoothed_risk_score = raw_score
        else:
            self.smoothed_risk_score = (
                self.smoothing_alpha * raw_score + (1.0 - self.smoothing_alpha) * self.smoothed_risk_score
            )
        smoothed_score = round(self.smoothed_risk_score, 1)

        # Apply Hysteresis to Prevent Flickering at Threshold Boundaries
        category = self._apply_hysteresis(smoothed_score)

        return {
            "risk_score": smoothed_score,
            "raw_score": round(raw_score, 1),
            "risk_category": category,
            "is_alertable": category in ("HIGH", "CRITICAL"),
            "contributions": {
                "density": pts_density,
                "motion": pts_motion,
                "turbulence": pts_turbulence,
                "conflict": pts_conflict,
                "surge": pts_surge
            },
            "sub_scores": {
                "density_component": round(density_component, 1),
                "motion_component": round(motion_component, 1),
                "turbulence_component": round(turbulence_component, 1),
                "conflict_component": round(conflict_component, 1),
                "surge_component": round(surge_component, 1)
            }
        }

    def _apply_hysteresis(self, score: float) -> str:
        margin = self.hysteresis_margin
        prev = self.current_category

        if score >= self.THRESHOLD_CRITICAL:
            self.current_category = "CRITICAL"
        elif score >= self.THRESHOLD_HIGH:
            if prev == "CRITICAL" and score >= (self.THRESHOLD_CRITICAL - margin):
                self.current_category = "CRITICAL"
            else:
                self.current_category = "HIGH"
        elif score >= self.THRESHOLD_MODERATE:
            if prev in ("CRITICAL", "HIGH") and score >= (self.THRESHOLD_HIGH - margin):
                self.current_category = "HIGH"
            else:
                self.current_category = "MODERATE"
        else:
            if prev == "MODERATE" and score >= (self.THRESHOLD_MODERATE - margin):
                self.current_category = "MODERATE"
            else:
                self.current_category = "LOW"

        return self.current_category

    def reset(self):
        self.smoothed_risk_score = 0.0
        self.current_category = "LOW"
