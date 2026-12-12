"""
services/explainability.py

Explainable AI (XAI) and Transparent Attribution Engine (Research Contribution 3).
Generates:
1. Transparent Rule & Feature Attribution: exact point contributions of each observable feature.
2. Grounded Natural Language Explanations referencing observed metric values.
3. Mathematically Rigorous Counterfactual Explanations: solves the inverse risk function
   to tell operators exactly what parameter changes would reduce the risk category.
"""

from typing import Dict, Any, List


class ExplainabilityService:
    def __init__(self):
        self.previous_score = 0.0
        self.previous_category = "LOW"

    def generate_explanation(
        self,
        risk_result: Dict[str, Any],
        density_info: Dict[str, Any],
        motion_info: Dict[str, Any],
        temporal_info: Dict[str, Any],
        scene_info: Dict[str, Any],
        uncertainty_info: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Builds a comprehensive explanation object containing attribution weights,
        grounded natural language text, and mathematical counterfactual statements.
        """
        current_score = risk_result["risk_score"]
        current_category = risk_result["risk_category"]
        contributions = risk_result["contributions"]

        # 1. Rank contributing features by points added
        sorted_contribs = sorted(contributions.items(), key=lambda x: x[1], reverse=True)
        primary_factor, primary_pts = sorted_contribs[0]
        secondary_factor, secondary_pts = sorted_contribs[1]

        # 2. Construct Grounded Natural Language Explanation
        reasons = []
        raw_density = density_info.get("density_score", 0.0)
        clustering = density_info.get("clustering_index", 0.0)
        raw_motion = motion_info.get("motion_score", 0.0)
        turbulence = motion_info.get("turbulence_score", 0.0)
        conflict = motion_info.get("conflict_score", 0.0)
        trend = temporal_info.get("density_trend", 0.0)

        if contributions["density"] >= 10.0:
            reasons.append(f"crowd density reached {raw_density:.1f} ppl/MP (+{contributions['density']:.1f} pts)")
        if contributions["motion"] >= 8.0:
            reasons.append(f"rapid crowd optical flow motion reached {raw_motion:.2f} (+{contributions['motion']:.1f} pts)")
        if contributions["turbulence"] >= 5.0:
            reasons.append(f"multi-directional chaotic movement / turbulence reached {turbulence:.2f} (+{contributions['turbulence']:.1f} pts)")
        if contributions["conflict"] >= 5.0:
            reasons.append(f"opposing crowd counter-flow collision index reached {conflict:.2f} (+{contributions['conflict']:.1f} pts)")
        if contributions["surge"] >= 3.0:
            reasons.append(f"density surge rate was {trend:+.2f} with clustering index {clustering:.2f} (+{contributions['surge']:.1f} pts)")

        if not reasons:
            narrative = f"Crowd indicators are normal at {current_score:.1f}/100. No anomalous density or movement detected."
        else:
            factors_str = "; ".join(reasons)
            if current_category in ("HIGH", "CRITICAL"):
                narrative = (
                    f"Risk is {current_category} ({current_score:.1f}/100) primarily driven by: {factors_str}. "
                    f"Monitored environment: {scene_info.get('scene_name', 'Standard Scene')}."
                )
            elif current_category == "MODERATE":
                narrative = (
                    f"Risk is MODERATE ({current_score:.1f}/100). Elevated indicators observed: {factors_str}."
                )
            else:
                narrative = f"Risk is LOW ({current_score:.1f}/100). Background crowd flow is stable."

        # 3. Counterfactual Explanation (Inverse Risk Analysis)
        # What change in density or motion would lower the category to the next lower tier?
        counterfactual = self._generate_counterfactual(
            current_score,
            current_category,
            contributions,
            raw_density,
            raw_motion,
            conflict
        )

        explanation_record = {
            "score_before": self.previous_score,
            "score_after": current_score,
            "category_before": self.previous_category,
            "category_after": current_category,
            "delta_score": round(current_score - self.previous_score, 1),
            "primary_factor": primary_factor,
            "primary_points": primary_pts,
            "contributions": contributions,
            "explanation_text": narrative,
            "counterfactual": counterfactual,
            "reliability_pct": uncertainty_info.get("reliability_score", 100.0),
            "uncertainty_caveats": uncertainty_info.get("uncertainty_reasons", [])
        }

        self.previous_score = current_score
        self.previous_category = current_category

        return explanation_record

    def _generate_counterfactual(
        self,
        current_score: float,
        current_category: str,
        contributions: Dict[str, float],
        raw_density: float,
        raw_motion: float,
        conflict: float
    ) -> Dict[str, Any]:
        """
        Calculates exact hypothetical parameter values required to reduce risk.
        Target is the threshold of the next lower category.
        """
        if current_category == "LOW":
            return {
                "target_category": "NORMAL",
                "statement": "Current crowd conditions are already within the lowest risk tier.",
                "hypothetical_reduction": 0.0
            }

        target_score = 39.0 if current_category == "MODERATE" else 69.0 if current_category == "HIGH" else 84.0
        points_to_shed = max(1.0, current_score - target_score)

        # Identify easiest actionable parameter to reduce
        # Density contributes 0.35 * (raw_density / 35.0) * 50 = 0.5 * raw_density points
        density_drop_needed = round(points_to_shed / 0.5, 1)
        hypothetical_target_density = max(0.0, round(raw_density - density_drop_needed, 1))

        statement = (
            f"The estimated risk score ({current_score:.1f}) would drop below the {current_category} threshold to {target_score:.0f} "
            f"if crowd density decreased from {raw_density:.1f} to {hypothetical_target_density:.1f} ppl/MP "
            f"(-{density_drop_needed:.1f} ppl/MP), assuming motion and directional conflict remained unchanged."
        )

        return {
            "target_category": "MODERATE" if current_category == "HIGH" else "LOW",
            "target_score": target_score,
            "points_to_shed": round(points_to_shed, 1),
            "primary_lever": "crowd_density",
            "current_value": raw_density,
            "required_value": hypothetical_target_density,
            "statement": statement,
            "disclaimer": "This is a hypothetical mathematical model inversion, not an empirical guarantee or causal crowd control action."
        }
