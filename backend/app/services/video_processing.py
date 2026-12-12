"""
services/video_processing.py

Master Video Processing Engine and Session Coordinator.
Coordinates:
- Video capture (uploaded MP4/AVI/MOV, live webcam, authorized RTSP)
- Frame-rate controlled playback synchronization (play, pause, resume, stop, seek)
- Modular AI pipeline execution (YOLO detection, tracking, optical flow, density, scene adaptation, risk, XAI)
- MJPEG streaming generator for the real HTML5 video player
- WebSocket telemetry broadcaster
- Persistent recording of analytics and alerts
"""

import time
import threading
import queue
import cv2
import numpy as np
from datetime import datetime
from typing import Dict, Optional, Callable

from app.services.person_detection import PersonDetectionService
from app.services.density import DensityService
from app.services.optical_flow import OpticalFlowService
from app.services.temporal_features import TemporalFeatureService
from app.services.scene_adaptation import SceneAdaptationService
from app.services.uncertainty import UncertaintyService
from app.services.risk_engine import RiskEngine
from app.services.explainability import ExplainabilityService
from app.services.heatmap_service import CrowdHeatmap
from app.services.annotation_service import AnnotationService
from app.database.db import save_alert, save_analytics_snapshot


class VideoAnalysisSession:
    def __init__(
        self,
        session_id: str,
        source_type: str,
        source_path: str,
        scene_config: Optional[dict] = None,
        process_every_n: int = 1,
        conf_threshold: float = 0.45,
        privacy_blur: bool = False
    ):
        self.session_id = session_id
        self.source_type = source_type
        self.source_path = source_path
        self.process_every_n = process_every_n
        self.conf_threshold = conf_threshold
        self.privacy_blur = privacy_blur

        # State flags
        self.is_running = False
        self.is_paused = False
        self.is_completed = False
        self.current_frame_idx = 0
        self.total_frames = 0
        self.source_fps = 25.0
        self.processing_fps = 0.0
        self.latency_ms = 0.0

        # Latest states
        self.latest_raw_frame = None
        self.latest_annotated_frame = None
        self.latest_jpeg_bytes = None
        self.latest_telemetry = {}
        self.latest_explanation = {}
        self.lock = threading.Lock()

        # Telemetry listeners / callbacks
        self.subscribers = []

        # Initialize AI Pipeline Services
        self.detector = PersonDetectionService(confidence_threshold=conf_threshold, privacy_blur=privacy_blur)
        self.density_service = DensityService()
        self.flow_service = OpticalFlowService()
        self.temporal_service = TemporalFeatureService()
        self.scene_service = SceneAdaptationService(scene_config)
        self.uncertainty_service = UncertaintyService()
        self.risk_engine = RiskEngine()
        self.xai_service = ExplainabilityService()
        self.heatmap_service = CrowdHeatmap(decay=0.94)
        self.annotator = AnnotationService()

        # Alert State (cooldown)
        self.last_alert_time = 0.0
        self.last_alert_category = "LOW"
        self.alert_cooldown_secs = 20.0

        # Worker thread
        self.worker_thread = None
        self.stop_requested = threading.Event()

    def start(self):
        if self.is_running:
            return
        self.is_running = True
        self.is_paused = False
        self.is_completed = False
        self.stop_requested.clear()
        self.worker_thread = threading.Thread(target=self._process_loop, daemon=True)
        self.worker_thread.start()

    def pause(self):
        self.is_paused = True

    def resume(self):
        self.is_paused = False

    def stop(self):
        self.is_running = False
        self.stop_requested.set()
        if self.worker_thread and self.worker_thread.is_alive():
            self.worker_thread.join(timeout=2.0)

    def seek(self, frame_number: int):
        self.current_frame_idx = max(0, frame_number)

    def update_scene(self, scene_config: dict):
        with self.lock:
            self.scene_service = SceneAdaptationService(scene_config)

    def update_settings(self, conf_threshold: float = None, privacy_blur: bool = None):
        with self.lock:
            if conf_threshold is not None:
                self.conf_threshold = conf_threshold
                self.detector.confidence_threshold = conf_threshold
            if privacy_blur is not None:
                self.privacy_blur = privacy_blur
                self.detector.privacy_blur = privacy_blur

    def subscribe(self, callback: Callable):
        self.subscribers.append(callback)

    def unsubscribe(self, callback: Callable):
        if callback in self.subscribers:
            self.subscribers.remove(callback)

    def _open_capture(self):
        if self.source_type == "webcam":
            try:
                cam_idx = int(self.source_path)
            except (ValueError, TypeError):
                cam_idx = 0
            cap = cv2.VideoCapture(cam_idx, cv2.CAP_DSHOW)
        elif self.source_type == "rtsp":
            cap = cv2.VideoCapture(self.source_path)
        else:  # video file
            cap = cv2.VideoCapture(self.source_path)

        if cap.isOpened():
            fps = cap.get(cv2.CAP_PROP_FPS)
            self.source_fps = fps if fps > 5.0 and fps < 120.0 else 25.0
            self.total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        return cap

    def _process_loop(self):
        cap = self._open_capture()
        if not cap or not cap.isOpened():
            self.is_running = False
            self.is_completed = True
            return

        frame_interval = 1.0 / max(10.0, min(30.0, self.source_fps))
        frame_idx = 0

        while self.is_running and not self.stop_requested.is_set():
            if self.is_paused:
                time.sleep(0.05)
                continue

            loop_start = time.time()
            ret, frame = cap.read()

            if not ret or frame is None:
                if self.source_type in ("video", "upload"):
                    # Mark video session complete
                    self.is_completed = True
                    break
                else:
                    time.sleep(0.1)
                    continue

            frame_idx += 1
            self.current_frame_idx = frame_idx

            # Sample frames if configured
            if frame_idx % self.process_every_n != 0:
                continue

            # Run full computer vision & explainability pipeline
            try:
                t0 = time.time()

                # 1. Person Detection & Multi-Object Tracking
                det_res = self.detector.detect_and_track(frame, self.conf_threshold)
                tracks = det_res["tracks"]

                # 2. Crowd Density & Spatial Zone Analysis
                active_zones = self.scene_service.current_scene.get("zones", [])
                density_res = self.density_service.calculate_density(tracks, frame.shape, active_zones)

                # 3. Dense Optical Flow & Movement Consistency
                motion_res = self.flow_service.analyze_frame(frame)

                # 4. Temporal Trends & Accumulation
                temporal_res = self.temporal_service.update(
                    density_res["density_score"],
                    len(tracks),
                    motion_res["motion_score"],
                    motion_res["turbulence_score"],
                    motion_res["conflict_score"]
                )

                # 5. Scene Context Adaptation & Baselines
                scene_eval = self.scene_service.evaluate_observation(
                    density_res["density_score"],
                    motion_res["motion_score"]
                )

                # 6. Uncertainty & Reliability Estimation
                uncertainty_res = self.uncertainty_service.evaluate_reliability(frame, tracks, motion_res)

                # 7. Composite Risk Assessment Engine (0-100)
                risk_res = self.risk_engine.assess_risk(density_res, motion_res, temporal_res, scene_eval)

                # 8. Explainable AI & Counterfactual Generation
                xai_res = self.xai_service.generate_explanation(
                    risk_res,
                    density_res,
                    motion_res,
                    temporal_res,
                    scene_eval,
                    uncertainty_res
                )

                # 9. Update Real Heatmap
                bboxes = [t["bbox"] for t in tracks]
                self.heatmap_service.update(bboxes, frame.shape)

                # 10. Frame Annotation
                dt = time.time() - t0
                self.latency_ms = round(dt * 1000.0, 1)
                self.processing_fps = round(1.0 / max(0.001, dt), 1)

                annotated = self.annotator.annotate_frame(
                    frame if not self.privacy_blur else det_res.get("privacy_frame", frame),
                    tracks=tracks,
                    risk_result=risk_res,
                    density_info=density_res,
                    motion_info=motion_res,
                    scene_name=scene_eval["scene_name"],
                    fps=self.processing_fps,
                    latency_ms=self.latency_ms,
                    zones=active_zones
                )

                # Encode to high-quality JPEG for real streaming
                _, jpeg = cv2.imencode(".jpg", annotated, [int(cv2.IMWRITE_JPEG_QUALITY), 75])
                jpeg_bytes = jpeg.tobytes()

                # Package Telemetry Payload
                telemetry = {
                    "session_id": self.session_id,
                    "frame_idx": frame_idx,
                    "total_frames": self.total_frames,
                    "timestamp": datetime.now().isoformat(),
                    "people_count": len(tracks),
                    "density_score": density_res["density_score"],
                    "density_level": density_res["density_level"],
                    "density_rate_of_change": density_res["density_rate_of_change"],
                    "clustering_index": density_res["clustering_index"],
                    "zone_breakdown": density_res["zone_breakdown"],
                    "motion_score": motion_res["motion_score"],
                    "motion_level": motion_res["motion_level"],
                    "turbulence_score": motion_res["turbulence_score"],
                    "conflict_score": motion_res["conflict_score"],
                    "camera_jitter": motion_res["camera_jitter"],
                    "risk_score": risk_res["risk_score"],
                    "risk_category": risk_res["risk_category"],
                    "contributions": risk_res["contributions"],
                    "sub_scores": risk_res["sub_scores"],
                    "reliability_score": uncertainty_res["reliability_score"],
                    "uncertainty_reasons": uncertainty_res["uncertainty_reasons"],
                    "scene_context": scene_eval,
                    "explanation": xai_res,
                    "processing_fps": self.processing_fps,
                    "latency_ms": self.latency_ms,
                    "tracks": [
                        {
                            "id": t["track_id"],
                            "bbox": t["bbox"],
                            "speed": t["speed"],
                            "direction": t["direction"]
                        } for t in tracks
                    ]
                }

                # Update shared thread-safe state
                with self.lock:
                    self.latest_raw_frame = frame
                    self.latest_annotated_frame = annotated
                    self.latest_jpeg_bytes = jpeg_bytes
                    self.latest_telemetry = telemetry
                    self.latest_explanation = xai_res

                # Broadcast to subscribers (WebSockets)
                for sub in list(self.subscribers):
                    try:
                        sub(telemetry)
                    except Exception:
                        pass

                # Persist analytics snapshot in background DB
                save_analytics_snapshot(
                    camera_id=self.session_id,
                    people_count=len(tracks),
                    density_score=density_res["density_score"],
                    density_level=density_res["density_level"],
                    motion_score=motion_res["motion_score"],
                    motion_level=motion_res["motion_level"],
                    risk_level=risk_res["risk_category"]
                )

                # Check Alert Conditions with cooldown
                now = time.time()
                category = risk_res["risk_category"]
                if category in ("HIGH", "CRITICAL"):
                    if (category != self.last_alert_category) or (now - self.last_alert_time > self.alert_cooldown_secs):
                        save_alert(
                            camera_id=self.session_id,
                            risk_level=category,
                            message=xai_res.get("explanation_text", f"Risk level reached {category}"),
                            people_count=len(tracks),
                            density_level=density_res["density_level"],
                            motion_level=motion_res["motion_level"]
                        )
                        self.last_alert_time = now
                        self.last_alert_category = category

            except Exception as e:
                print(f"[Analysis Error] Frame {frame_idx}: {e}")

            # Pace playback speed to match video timing
            elapsed = time.time() - loop_start
            sleep_time = max(0.005, frame_interval - elapsed)
            time.sleep(sleep_time)

        cap.release()
        self.is_running = False

    def generate_mjpeg(self):
        """Yields multipart MJPEG stream for real HTML5 video players or canvas feeds."""
        while self.is_running or not self.is_completed:
            with self.lock:
                frame_data = self.latest_jpeg_bytes

            if frame_data is not None:
                yield (
                    b"--frame\r\n"
                    b"Content-Type: image/jpeg\r\n\r\n" + frame_data + b"\r\n"
                )
            time.sleep(0.033)  # ~30 FPS stream


class SessionManager:
    def __init__(self):
        self.sessions: Dict[str, VideoAnalysisSession] = {}

    def create_session(
        self,
        session_id: str,
        source_type: str,
        source_path: str,
        scene_config: Optional[dict] = None,
        process_every_n: int = 1,
        conf_threshold: float = 0.45,
        privacy_blur: bool = False
    ) -> VideoAnalysisSession:
        if session_id in self.sessions:
            self.sessions[session_id].stop()

        session = VideoAnalysisSession(
            session_id=session_id,
            source_type=source_type,
            source_path=source_path,
            scene_config=scene_config,
            process_every_n=process_every_n,
            conf_threshold=conf_threshold,
            privacy_blur=privacy_blur
        )
        self.sessions[session_id] = session
        return session

    def get_session(self, session_id: str) -> Optional[VideoAnalysisSession]:
        return self.sessions.get(session_id)

    def stop_session(self, session_id: str):
        if session_id in self.sessions:
            self.sessions[session_id].stop()
            del self.sessions[session_id]

    def stop_all(self):
        for s in list(self.sessions.values()):
            s.stop()
        self.sessions.clear()


# Global Singleton Manager
session_manager = SessionManager()
