"""
services/uncertainty.py

Uncertainty and Estimate Reliability Estimator (Research Contribution 2).
Heuristically decomposes model uncertainty into 4 observable factors:
1. Detection Confidence Deficit (mean YOLO confidence below optimal 0.70)
2. Crowd Occlusion / Bounding Box Overlap (high overlap increases tracking uncertainty)
3. Illumination / Frame Degradation (brightness and contrast variance)
4. Camera Vibration / Optical Flow Shake
Computes an overall Heuristic Reliability Score (0 - 100%) and explains the main uncertainty reasons.
"""

import numpy as np
import cv2


class UncertaintyService:
    def __init__(self):
        pass

    def evaluate_reliability(self, frame, tracks, motion_info):
        """
        Calculates heuristic reliability index [0, 100] and flags specific degraded factors.
        """
        uncertainty_reasons = []
        penalties = 0.0

        # Factor 1: Detection Confidence & Count
        if len(tracks) > 0:
            avg_conf = float(np.mean([t["confidence"] for t in tracks]))
            if avg_conf < 0.60:
                pen = (0.60 - avg_conf) * 50.0
                penalties += pen
                uncertainty_reasons.append(f"Low person detection confidence (avg {avg_conf:.2f})")
        else:
            # Empty frame - neutral
            avg_conf = 1.0

        # Factor 2: Occlusion / BBox Overlap
        if len(tracks) >= 3:
            overlap_count = 0
            bboxes = [t["bbox"] for t in tracks]
            for i in range(len(bboxes)):
                for j in range(i + 1, len(bboxes)):
                    bA, bB = bboxes[i], bboxes[j]
                    xA = max(bA[0], bB[0])
                    yA = max(bA[1], bB[1])
                    xB = min(bA[2], bB[2])
                    yB = min(bA[3], bB[3])
                    inter = max(0, xB - xA) * max(0, yB - yA)
                    if inter > 0:
                        min_area = min((bA[2]-bA[0])*(bA[3]-bA[1]), (bB[2]-bB[0])*(bB[3]-bB[1]))
                        if min_area > 0 and (inter / min_area) > 0.35:
                            overlap_count += 1
            if overlap_count > 2:
                pen = min(25.0, overlap_count * 5.0)
                penalties += pen
                uncertainty_reasons.append(f"High visual occlusion ({overlap_count} overlapping detections)")

        # Factor 3: Frame Contrast & Lighting
        if frame is not None and len(frame.shape) >= 2:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY) if len(frame.shape) == 3 else frame
            mean_brightness = float(np.mean(gray))
            contrast = float(np.std(gray))

            if mean_brightness < 40.0:
                penalties += 15.0
                uncertainty_reasons.append(f"Poor illumination / underexposed video (brightness {mean_brightness:.1f})")
            elif mean_brightness > 225.0:
                penalties += 15.0
                uncertainty_reasons.append(f"Overexposed scene glare (brightness {mean_brightness:.1f})")

            if contrast < 20.0:
                penalties += 12.0
                uncertainty_reasons.append("Low scene contrast / blurred optics")

        # Factor 4: Camera Jitter
        if motion_info.get("camera_jitter", False):
            penalties += 20.0
            uncertainty_reasons.append("Camera platform shake / vibration detected")

        # Calculate final Heuristic Reliability
        reliability_score = max(20.0, min(100.0, round(100.0 - penalties, 1)))
        is_operating_normally = reliability_score >= 65.0

        if not uncertainty_reasons:
            uncertainty_reasons.append("Optimal visual conditions and steady tracking")

        return {
            "reliability_score": reliability_score,
            "uncertainty_score": round(100.0 - reliability_score, 1),
            "is_operating_normally": is_operating_normally,
            "uncertainty_reasons": uncertainty_reasons,
            "method": "Heuristic Observable Feature Decomposition"
        }
