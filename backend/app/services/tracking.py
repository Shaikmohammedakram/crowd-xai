"""
services/tracking.py

Persistent multi-object tracker for crowd monitoring.
Maintains persistent IDs across frames, computes image-plane velocity,
directional trajectories, and local flow consistency.
"""

import math
from collections import deque
import numpy as np


class TrackedPerson:
    def __init__(self, track_id, bbox, centroid, confidence):
        self.track_id = track_id
        self.bbox = bbox  # [x1, y1, x2, y2]
        self.centroid = centroid  # (cx, cy)
        self.confidence = confidence
        self.history = deque(maxlen=20)  # past 20 centroids
        self.history.append(centroid)
        self.velocity = (0.0, 0.0)  # (vx, vy) in pixels/frame
        self.speed = 0.0  # magnitude in pixels/frame
        self.direction = 0.0  # angle in degrees [0, 360)
        self.disappeared_frames = 0
        self.age = 1

    def update(self, bbox, centroid, confidence):
        self.bbox = bbox
        dx = centroid[0] - self.centroid[0]
        dy = centroid[1] - self.centroid[1]
        self.velocity = (round(dx, 2), round(dy, 2))
        self.speed = round(math.hypot(dx, dy), 2)
        
        # Angle in degrees (0 = right, 90 = down, 180 = left, 270 = up)
        rad = math.atan2(dy, dx)
        deg = math.degrees(rad)
        self.direction = round(deg % 360, 1)

        self.centroid = centroid
        self.confidence = confidence
        self.history.append(centroid)
        self.disappeared_frames = 0
        self.age += 1


class CrowdTracker:
    def __init__(self, max_disappeared=15, max_distance=60.0):
        """
        max_disappeared: frames to keep an occluded/lost person before de-registering.
        max_distance: maximum pixel distance to associate detection with existing track.
        """
        self.next_track_id = 1
        self.tracks = {}  # track_id -> TrackedPerson
        self.max_disappeared = max_disappeared
        self.max_distance = max_distance

    def _compute_iou(self, boxA, boxB):
        xA = max(boxA[0], boxB[0])
        yA = max(boxA[1], boxB[1])
        xB = min(boxA[2], boxB[2])
        yB = min(boxA[3], boxB[3])

        interArea = max(0, xB - xA) * max(0, yB - yA)
        boxAArea = (boxA[2] - boxA[0]) * (boxA[3] - boxA[1])
        boxBArea = (boxB[2] - boxB[0]) * (boxB[3] - boxB[1])
        unionArea = float(boxAArea + boxBArea - interArea)
        if unionArea <= 0:
            return 0.0
        return interArea / unionArea

    def update(self, detections):
        """
        detections: list of dicts: {"bbox": [x1, y1, x2, y2], "confidence": float}
        Returns: list of tracked objects with track_id, bbox, centroid, velocity, speed, direction.
        """
        if len(detections) == 0:
            for track_id in list(self.tracks.keys()):
                self.tracks[track_id].disappeared_frames += 1
                if self.tracks[track_id].disappeared_frames > self.max_disappeared:
                    del self.tracks[track_id]
            return []

        input_centroids = []
        input_bboxes = []
        input_confs = []

        for det in detections:
            x1, y1, x2, y2 = det["bbox"]
            cx = (x1 + x2) / 2.0
            cy = (y1 + y2) / 2.0
            input_centroids.append((cx, cy))
            input_bboxes.append([x1, y1, x2, y2])
            input_confs.append(det["confidence"])

        if len(self.tracks) == 0:
            for i in range(len(input_centroids)):
                track = TrackedPerson(
                    self.next_track_id,
                    input_bboxes[i],
                    input_centroids[i],
                    input_confs[i]
                )
                self.tracks[self.next_track_id] = track
                self.next_track_id += 1
        else:
            track_ids = list(self.tracks.keys())
            existing_centroids = [self.tracks[tid].centroid for tid in track_ids]

            # Compute Euclidean distance matrix
            D = np.zeros((len(existing_centroids), len(input_centroids)), dtype=np.float32)
            for i, (ecx, ecy) in enumerate(existing_centroids):
                for j, (icx, icy) in enumerate(input_centroids):
                    D[i, j] = math.hypot(ecx - icx, ecy - icy)

            rows = D.min(axis=1).argsort()
            cols = D.argmin(axis=1)[rows]

            assigned_rows = set()
            assigned_cols = set()

            for row, col in zip(rows, cols):
                if row in assigned_rows or col in assigned_cols:
                    continue

                if D[row, col] > self.max_distance:
                    continue

                track_id = track_ids[row]
                self.tracks[track_id].update(
                    input_bboxes[col],
                    input_centroids[col],
                    input_confs[col]
                )

                assigned_rows.add(row)
                assigned_cols.add(col)

            # Handle unassigned existing tracks
            unassigned_rows = set(range(len(existing_centroids))) - assigned_rows
            for r in unassigned_rows:
                tid = track_ids[r]
                self.tracks[tid].disappeared_frames += 1
                if self.tracks[tid].disappeared_frames > self.max_disappeared:
                    del self.tracks[tid]

            # Handle unassigned new detections
            unassigned_cols = set(range(len(input_centroids))) - assigned_cols
            for c in unassigned_cols:
                track = TrackedPerson(
                    self.next_track_id,
                    input_bboxes[c],
                    input_centroids[c],
                    input_confs[c]
                )
                self.tracks[self.next_track_id] = track
                self.next_track_id += 1

        # Format output
        active_tracks = []
        for tid, track in self.tracks.items():
            if track.disappeared_frames == 0:
                active_tracks.append({
                    "track_id": tid,
                    "bbox": track.bbox,
                    "centroid": [round(track.centroid[0], 1), round(track.centroid[1], 1)],
                    "confidence": track.confidence,
                    "velocity": track.velocity,
                    "speed": track.speed,
                    "direction": track.direction,
                    "age": track.age,
                    "trajectory": [[round(pt[0], 1), round(pt[1], 1)] for pt in list(track.history)[-10:]]
                })

        return active_tracks

    def reset(self):
        self.tracks.clear()
        self.next_track_id = 1
