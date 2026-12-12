"""
services/optical_flow.py

Optical flow and crowd movement analysis using Farneback dense optical flow.
Analyzes:
- Motion magnitude and velocity distribution
- Directional entropy (turbulence / chaotic movement)
- Opposing/conflicting flow vectors (counter-flow collisions)
- Camera vibration / global motion filtering
"""

import math
import cv2
import numpy as np


class OpticalFlowService:
    def __init__(self, low_threshold=1.5, high_threshold=4.0, downscale_width=480):
        self.low_threshold = low_threshold
        self.high_threshold = high_threshold
        self.downscale_width = downscale_width
        self.prev_gray = None

    def reset(self):
        self.prev_gray = None

    def _prepare_gray(self, frame):
        h, w = frame.shape[:2]
        if w > self.downscale_width:
            scale = self.downscale_width / float(w)
            target_h = int(h * scale)
            resized = cv2.resize(frame, (self.downscale_width, target_h), interpolation=cv2.INTER_AREA)
        else:
            resized = frame

        if len(resized.shape) == 3:
            return cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY)
        return resized

    def analyze_frame(self, frame):
        """
        Processes incoming frame sequentially against previous frame.
        Returns motion dictionary with:
            motion_score: float (mean magnitude)
            motion_level: str ("LOW", "MEDIUM", "HIGH", "CRITICAL")
            turbulence_score: float (directional entropy 0..1)
            conflict_score: float (opposing flow ratio 0..1)
            camera_jitter: bool (if global uniform camera movement detected)
        """
        curr_gray = self._prepare_gray(frame)

        if self.prev_gray is None:
            self.prev_gray = curr_gray
            return {
                "motion_score": 0.0,
                "motion_level": "LOW",
                "turbulence_score": 0.0,
                "conflict_score": 0.0,
                "camera_jitter": False,
                "flow_ready": False
            }

        flow = cv2.calcOpticalFlowFarneback(
            self.prev_gray,
            curr_gray,
            None,
            pyr_scale=0.5,
            levels=3,
            winsize=15,
            iterations=3,
            poly_n=5,
            poly_sigma=1.2,
            flags=0
        )
        self.prev_gray = curr_gray

        u = flow[..., 0]
        v = flow[..., 1]
        magnitude, angle = cv2.cartToPolar(u, v, angleInDegrees=True)

        # Mask out very small noise (< 0.4 pixel displacement)
        active_mask = magnitude > 0.4
        active_count = np.count_nonzero(active_mask)

        if active_count == 0:
            return {
                "motion_score": 0.0,
                "motion_level": "LOW",
                "turbulence_score": 0.0,
                "conflict_score": 0.0,
                "camera_jitter": False,
                "flow_ready": True
            }

        mean_mag = float(np.mean(magnitude[active_mask]))
        motion_score = round(mean_mag, 3)

        # Camera jitter detection: check if > 85% of pixels have near-identical angle and high magnitude
        active_angles = angle[active_mask]
        std_angle = float(np.std(active_angles))
        camera_jitter = False
        if active_count > (magnitude.size * 0.70) and std_angle < 15.0 and motion_score > 2.0:
            camera_jitter = True

        # Directional entropy (Turbulence): high std in flow direction indicates multi-directional chaos
        # Angle variance normalized to [0, 1]
        turbulence = min(1.0, std_angle / 100.0) if not camera_jitter else 0.1

        # Conflicting / Opposing Flow: ratio of vectors moving in opposite quadrants
        # e.g. Left (135..225 deg) vs Right (315..45 deg)
        left_flow = np.count_nonzero((active_angles >= 135) & (active_angles <= 225))
        right_flow = np.count_nonzero((active_angles <= 45) | (active_angles >= 315))
        min_lr = min(left_flow, right_flow)
        max_lr = max(left_flow, right_flow)
        conflict_score = round((2.0 * min_lr / max(1, min_lr + max_lr)) if (min_lr + max_lr) > 50 else 0.0, 3)

        motion_level = self._classify(motion_score)

        return {
            "motion_score": motion_score,
            "motion_level": motion_level,
            "turbulence_score": round(turbulence, 3),
            "conflict_score": conflict_score,
            "camera_jitter": camera_jitter,
            "flow_ready": True
        }

    def _classify(self, score):
        if score < self.low_threshold:
            return "LOW"
        elif score < self.high_threshold:
            return "MEDIUM"
        elif score < (self.high_threshold * 1.7):
            return "HIGH"
        return "CRITICAL"
