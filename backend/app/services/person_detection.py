"""
services/person_detection.py

Person detection and tracking service wrapping YOLOv8n.
Supports confidence thresholding, persistent tracking IDs, trajectory vectors,
and optional privacy face/head blurring.
"""

import time
import os
import cv2
from app.core.torch_compat import ensure_torch_compat

ensure_torch_compat()

from ultralytics import YOLO
from app.services.tracking import CrowdTracker
from app.core.settings import BASE_DIR


class PersonDetectionService:
    def __init__(
        self,
        model_path=None,
        confidence_threshold=0.45,
        enable_tracking=True,
        privacy_blur=False
    ):
        if model_path is None:
            # Check local backend path first
            local_weights = os.path.join(BASE_DIR, "yolov8n.pt")
            if os.path.exists(local_weights):
                model_path = local_weights
            else:
                model_path = "yolov8n.pt"

        self.model = YOLO(model_path)
        self.confidence_threshold = confidence_threshold
        self.enable_tracking = enable_tracking
        self.privacy_blur = privacy_blur
        self.tracker = CrowdTracker() if enable_tracking else None
        self.PERSON_CLASS = 0

    def detect_and_track(self, frame, conf_thresh=None):
        """
        Runs YOLO detection on frame and updates multi-object tracking.
        Returns:
            dict containing:
                people_count: int
                detections: list of dicts (raw detections)
                tracks: list of dicts with track_id, bbox, velocity, trajectory
                annotated_frame: optional blurred frame if privacy_blur is active
                inference_time: float (seconds)
        """
        start_time = time.time()
        threshold = conf_thresh if conf_thresh is not None else self.confidence_threshold
        h, w = frame.shape[:2]

        results = self.model(frame, verbose=False, conf=threshold)

        raw_detections = []
        for result in results:
            for box in result.boxes:
                class_id = int(box.cls[0])
                conf = float(box.conf[0])

                if class_id != self.PERSON_CLASS or conf < threshold:
                    continue

                x1, y1, x2, y2 = map(int, box.xyxy[0])
                # Clamp coordinates to frame boundary
                x1, y1 = max(0, x1), max(0, y1)
                x2, y2 = min(w, x2), min(h, y2)

                raw_detections.append({
                    "bbox": [x1, y1, x2, y2],
                    "confidence": round(conf, 3)
                })

        # Apply tracking if enabled
        tracks = []
        if self.enable_tracking and self.tracker:
            tracks = self.tracker.update(raw_detections)
        else:
            for i, det in enumerate(raw_detections):
                x1, y1, x2, y2 = det["bbox"]
                tracks.append({
                    "track_id": i + 1,
                    "bbox": det["bbox"],
                    "centroid": [round((x1 + x2) / 2.0, 1), round((y1 + y2) / 2.0, 1)],
                    "confidence": det["confidence"],
                    "velocity": (0.0, 0.0),
                    "speed": 0.0,
                    "direction": 0.0,
                    "age": 1,
                    "trajectory": []
                })

        # Optional privacy blurring on faces/heads (top 25% of bounding box)
        processed_frame = frame
        if self.privacy_blur:
            processed_frame = frame.copy()
            for t in tracks:
                x1, y1, x2, y2 = t["bbox"]
                head_h = max(5, int((y2 - y1) * 0.28))
                head_roi = processed_frame[y1:y1 + head_h, x1:x2]
                if head_roi.size > 0:
                    ksize = (max(15, (x2 - x1) // 3 | 1), max(15, head_h // 3 | 1))
                    if ksize[0] % 2 == 0: ksize = (ksize[0] + 1, ksize[1])
                    if ksize[1] % 2 == 0: ksize = (ksize[0], ksize[1] + 1)
                    blurred = cv2.GaussianBlur(head_roi, ksize, 15)
                    processed_frame[y1:y1 + head_h, x1:x2] = blurred

        inference_time = round(time.time() - start_time, 4)

        return {
            "people_count": len(tracks),
            "detections": raw_detections,
            "tracks": tracks,
            "frame_width": w,
            "frame_height": h,
            "inference_time": inference_time,
            "privacy_frame": processed_frame if self.privacy_blur else None
        }

    def reset_tracking(self):
        if self.tracker:
            self.tracker.reset()
