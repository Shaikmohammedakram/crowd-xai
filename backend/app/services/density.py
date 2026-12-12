"""
services/density.py

Comprehensive crowd density and spatial distribution service.
Calculates:
- People per Megapixel (resolution invariant)
- Zone-specific occupancies
- Spatial clustering index (crowd compression)
- Rate of density change (temporal surge)
"""

import math
import numpy as np


class DensityService:
    def __init__(self, low_threshold=10.0, medium_threshold=25.0, high_threshold=40.0):
        self.low_threshold = low_threshold
        self.medium_threshold = medium_threshold
        self.high_threshold = high_threshold
        self.prev_density = None

    def calculate_density(self, tracks, frame_shape, zones=None):
        """
        tracks: list of dicts with 'bbox' and 'centroid'
        frame_shape: (height, width, ...)
        zones: optional list of dicts: {"id": "z1", "name": "Entrance", "bbox": [x1, y1, x2, y2]}
        """
        h, w = frame_shape[:2]
        frame_area = h * w
        people_count = len(tracks)

        # Overall density: people per Megapixel
        if frame_area <= 0:
            density_score = 0.0
        else:
            density_score = round(people_count / (frame_area / 1_000_000.0), 2)

        # Rate of change
        if self.prev_density is not None:
            density_rate_of_change = round(density_score - self.prev_density, 3)
        else:
            density_rate_of_change = 0.0
        self.prev_density = density_score

        # Spatial clustering index: average nearest neighbor distance
        clustering_index = self._calculate_clustering(tracks, w, h)

        # Per-zone density calculations
        zone_breakdown = []
        if zones:
            for zone in zones:
                z_bbox = zone.get("bbox")  # [zx1, zy1, zx2, zy2] in pixels or normalized [0..1]
                if not z_bbox:
                    continue
                # Handle normalized coordinates [0..1] vs pixel
                if max(z_bbox) <= 1.0:
                    zx1, zy1, zx2, zy2 = int(z_bbox[0]*w), int(z_bbox[1]*h), int(z_bbox[2]*w), int(z_bbox[3]*h)
                else:
                    zx1, zy1, zx2, zy2 = map(int, z_bbox)

                zone_area = max(1, (zx2 - zx1) * (zy2 - zy1))
                in_zone = 0
                for t in tracks:
                    cx, cy = t["centroid"]
                    if zx1 <= cx <= zx2 and zy1 <= cy <= zy2:
                        in_zone += 1

                zone_density = round(in_zone / (zone_area / 1_000_000.0), 2)
                zone_breakdown.append({
                    "zone_id": zone.get("id", f"zone_{len(zone_breakdown)+1}"),
                    "name": zone.get("name", "Monitored Zone"),
                    "bbox": [zx1, zy1, zx2, zy2],
                    "people_count": in_zone,
                    "density_score": zone_density,
                    "density_level": self._classify(zone_density)
                })

        return {
            "people_count": people_count,
            "density_score": density_score,
            "density_level": self._classify(density_score),
            "density_rate_of_change": density_rate_of_change,
            "clustering_index": clustering_index,
            "zone_breakdown": zone_breakdown
        }

    def _calculate_clustering(self, tracks, frame_w, frame_h):
        """
        Calculates normalized clustering index in [0, 1].
        1.0 means people are extremely tightly packed.
        0.0 means dispersed or < 2 people.
        """
        if len(tracks) < 2:
            return 0.0

        centroids = np.array([t["centroid"] for t in tracks], dtype=np.float32)
        diag = math.hypot(frame_w, frame_h)
        min_dists = []

        for i, c in enumerate(centroids):
            diff = centroids - c
            dists = np.hypot(diff[:, 0], diff[:, 1])
            dists[i] = np.inf  # exclude self
            min_dists.append(np.min(dists))

        avg_nn_dist = float(np.mean(min_dists))
        # Normalization: typical tight packing has avg NN distance < 40 pixels on 720p
        # Index = 1.0 - min(1.0, avg_nn_dist / (diag * 0.15))
        clustering = max(0.0, min(1.0, 1.0 - (avg_nn_dist / (diag * 0.12))))
        return round(clustering, 3)

    def _classify(self, density_score):
        if density_score < self.low_threshold:
            return "LOW"
        elif density_score < self.medium_threshold:
            return "MEDIUM"
        elif density_score < self.high_threshold:
            return "HIGH"
        return "CRITICAL"

    def reset(self):
        self.prev_density = None
