"""
services/temporal_features.py

Maintains rolling temporal history of crowd metrics across frames.
Computes rate of density surge, velocity acceleration, sustained congestion duration,
and temporal exponential moving average (EMA) smoothing.
"""

from collections import deque
import numpy as np


class TemporalFeatureService:
    def __init__(self, window_size=30, alpha=0.3):
        """
        window_size: number of historical frames to retain.
        alpha: EMA smoothing coefficient (0 < alpha <= 1).
        """
        self.window_size = window_size
        self.alpha = alpha

        self.density_history = deque(maxlen=window_size)
        self.people_history = deque(maxlen=window_size)
        self.motion_history = deque(maxlen=window_size)
        self.turbulence_history = deque(maxlen=window_size)
        self.conflict_history = deque(maxlen=window_size)

        # Smoothed values
        self.ema_density = None
        self.ema_motion = None
        self.consecutive_high_risk_frames = 0

    def update(self, density_score, people_count, motion_score, turbulence_score, conflict_score):
        self.density_history.append(density_score)
        self.people_history.append(people_count)
        self.motion_history.append(motion_score)
        self.turbulence_history.append(turbulence_score)
        self.conflict_history.append(conflict_score)

        # Update Exponential Moving Average
        if self.ema_density is None:
            self.ema_density = density_score
            self.ema_motion = motion_score
        else:
            self.ema_density = round(self.alpha * density_score + (1.0 - self.alpha) * self.ema_density, 3)
            self.ema_motion = round(self.alpha * motion_score + (1.0 - self.alpha) * self.ema_motion, 3)

        # Compute Rate of Change over the window
        density_trend = 0.0
        if len(self.density_history) >= 5:
            # Linear slope over recent frames
            y = np.array(list(self.density_history)[-10:])
            x = np.arange(len(y))
            slope, _ = np.polyfit(x, y, 1)
            density_trend = round(float(slope), 3)

        # Motion Acceleration (change in motion magnitude)
        motion_acceleration = 0.0
        if len(self.motion_history) >= 5:
            recent_m = list(self.motion_history)[-5:]
            motion_acceleration = round((recent_m[-1] - recent_m[0]) / max(1, len(recent_m)), 3)

        # Sustained elevated indicator
        is_persistently_elevated = False
        if len(self.density_history) >= 10:
            recent_avg_density = np.mean(list(self.density_history)[-10:])
            if recent_avg_density >= 25.0:
                is_persistently_elevated = True

        return {
            "ema_density": self.ema_density,
            "ema_motion": self.ema_motion,
            "density_trend": density_trend,
            "motion_acceleration": motion_acceleration,
            "is_persistently_elevated": is_persistently_elevated,
            "recent_people": list(self.people_history)[-30:],
            "recent_density": list(self.density_history)[-30:],
            "recent_motion": list(self.motion_history)[-30:],
            "recent_turbulence": list(self.turbulence_history)[-30:]
        }

    def record_risk_frame(self, is_high_risk):
        if is_high_risk:
            self.consecutive_high_risk_frames += 1
        else:
            self.consecutive_high_risk_frames = max(0, self.consecutive_high_risk_frames - 1)
        return self.consecutive_high_risk_frames

    def reset(self):
        self.density_history.clear()
        self.people_history.clear()
        self.motion_history.clear()
        self.turbulence_history.clear()
        self.conflict_history.clear()
        self.ema_density = None
        self.ema_motion = None
        self.consecutive_high_risk_frames = 0
