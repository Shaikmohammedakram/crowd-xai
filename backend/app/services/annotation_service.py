"""
services/annotation_service.py

High-performance visual annotation service for live video overlays.
Draws:
- Person bounding boxes with persistent Tracking IDs & confidences
- Trajectory trails & directional velocity vectors
- Configured zone boundaries
- Modern HUD status banner with Risk score (0-100), category badge, FPS, latency, and scene context
"""

import math
import cv2
import numpy as np
from datetime import datetime


class AnnotationService:
    def __init__(self):
        self.font = cv2.FONT_HERSHEY_SIMPLEX
        # Color palette (BGR)
        self.c_low = (76, 175, 80)       # Green
        self.c_mod = (0, 195, 255)       # Amber/Yellow
        self.c_high = (38, 100, 244)     # Orange/Red
        self.c_crit = (36, 36, 220)      # Crimson Red
        self.c_white = (245, 245, 245)
        self.c_dark = (25, 25, 25)
        self.c_cyan = (255, 200, 0)
        self.c_purple = (210, 100, 180)

    def _get_category_color(self, category: str):
        if category == "CRITICAL":
            return self.c_crit
        elif category == "HIGH":
            return self.c_high
        elif category == "MODERATE":
            return self.c_mod
        return self.c_low

    def annotate_frame(
        self,
        frame: np.ndarray,
        tracks: list,
        risk_result: dict,
        density_info: dict,
        motion_info: dict,
        scene_name: str = "Standard Scene",
        fps: float = 0.0,
        latency_ms: float = 0.0,
        show_trajectories: bool = True,
        show_zones: bool = True,
        zones: list = None
    ) -> np.ndarray:
        annotated = frame.copy()
        h, w = frame.shape[:2]

        category = risk_result.get("risk_category", "LOW")
        risk_score = risk_result.get("risk_score", 0.0)
        cat_color = self._get_category_color(category)

        # 1. Draw Monitored Zones
        if show_zones and zones:
            overlay = annotated.copy()
            for z in zones:
                z_bbox = z.get("bbox")
                if not z_bbox:
                    continue
                if max(z_bbox) <= 1.0:
                    zx1, zy1, zx2, zy2 = int(z_bbox[0]*w), int(z_bbox[1]*h), int(z_bbox[2]*w), int(z_bbox[3]*h)
                else:
                    zx1, zy1, zx2, zy2 = map(int, z_bbox)

                cv2.rectangle(overlay, (zx1, zy1), (zx2, zy2), self.c_purple, -1)
                cv2.rectangle(annotated, (zx1, zy1), (zx2, zy2), self.c_purple, 2)
                z_label = f"Zone: {z.get('name', 'Area')}"
                cv2.putText(annotated, z_label, (zx1 + 6, zy1 + 22), self.font, 0.55, self.c_white, 1, cv2.LINE_AA)
            cv2.addWeighted(overlay, 0.15, annotated, 0.85, 0, annotated)

        # 2. Draw Detections, Tracking IDs, and Trajectory Trails
        for t in tracks:
            x1, y1, x2, y2 = t["bbox"]
            tid = t.get("track_id", 0)
            conf = t.get("confidence", 0.0)
            speed = t.get("speed", 0.0)
            vel = t.get("velocity", (0.0, 0.0))

            # Bounding box
            box_color = self.c_crit if category in ("HIGH", "CRITICAL") else self.c_low
            cv2.rectangle(annotated, (x1, y1), (x2, y2), box_color, 2)

            # Header tag
            tag_text = f"#{tid} {conf:.2f}"
            t_size, _ = cv2.getTextSize(tag_text, self.font, 0.45, 1)
            cv2.rectangle(annotated, (x1, max(0, y1 - 18)), (x1 + t_size[0] + 6, y1), box_color, -1)
            cv2.putText(annotated, tag_text, (x1 + 3, max(12, y1 - 4)), self.font, 0.45, self.c_white, 1, cv2.LINE_AA)

            # Trajectory History Line
            if show_trajectories and "trajectory" in t and len(t["trajectory"]) > 1:
                pts = np.array(t["trajectory"], dtype=np.int32).reshape((-1, 1, 2))
                cv2.polylines(annotated, [pts], False, self.c_cyan, 2, cv2.LINE_AA)

            # Motion direction arrow
            if abs(vel[0]) > 1.5 or abs(vel[1]) > 1.5:
                cx, cy = int(t["centroid"][0]), int(t["centroid"][1])
                ex = int(cx + vel[0] * 3.5)
                ey = int(cy + vel[1] * 3.5)
                cv2.arrowedLine(annotated, (cx, cy), (ex, ey), (0, 230, 255), 2, tipLength=0.35)

        # 3. Top HUD Banner
        hud_h = 75
        hud_bg = annotated.copy()
        cv2.rectangle(hud_bg, (0, 0), (w, hud_h), self.c_dark, -1)
        cv2.addWeighted(hud_bg, 0.75, annotated, 0.25, 0, annotated)

        # Risk Score & Badge
        badge_w = 175
        cv2.rectangle(annotated, (12, 12), (12 + badge_w, hud_h - 12), cat_color, -1)
        cv2.putText(annotated, f"RISK: {risk_score:.0f}/100", (22, 34), self.font, 0.55, self.c_white, 2, cv2.LINE_AA)
        cv2.putText(annotated, f"[{category}]", (22, 54), self.font, 0.50, self.c_white, 1, cv2.LINE_AA)

        # Telemetry metrics
        people_cnt = len(tracks)
        density_val = density_info.get("density_score", 0.0)
        motion_val = motion_info.get("motion_score", 0.0)

        offset_x = 210
        cv2.putText(annotated, f"People Count : {people_cnt}", (offset_x, 30), self.font, 0.50, self.c_white, 1, cv2.LINE_AA)
        cv2.putText(annotated, f"Density      : {density_val:.1f} ppl/MP", (offset_x, 52), self.font, 0.50, self.c_white, 1, cv2.LINE_AA)

        offset_x2 = offset_x + 230
        cv2.putText(annotated, f"Motion Index : {motion_val:.2f}", (offset_x2, 30), self.font, 0.50, self.c_white, 1, cv2.LINE_AA)
        cv2.putText(annotated, f"Scene Context: {scene_name}", (offset_x2, 52), self.font, 0.50, self.c_white, 1, cv2.LINE_AA)

        # Right side: FPS, Latency, Timestamp
        ts = datetime.now().strftime("%H:%M:%S")
        right_x = max(offset_x2 + 250, w - 210)
        cv2.putText(annotated, f"FPS: {fps:.1f} ({latency_ms:.0f}ms)", (right_x, 30), self.font, 0.48, (0, 255, 128), 1, cv2.LINE_AA)
        cv2.putText(annotated, f"Time: {ts}", (right_x, 52), self.font, 0.48, self.c_white, 1, cv2.LINE_AA)

        return annotated