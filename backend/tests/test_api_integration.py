import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_and_status():
    r1 = client.get("/api/v1/health")
    assert r1.status_code == 200
    assert r1.json()["status"] == "ok"

    r2 = client.get("/api/v1/system/status")
    assert r2.status_code == 200
    assert "cpu_usage_pct" in r2.json()


def test_scenes_api():
    r = client.get("/api/v1/scenes")
    assert r.status_code == 200
    scenes = r.json()
    assert len(scenes) >= 3


def test_experiments_api():
    payload = {
        "dataset_name": "Synthetic Evaluation Set",
        "ablation_type": "full_pipeline"
    }
    r = client.post("/api/v1/experiments/run", json=payload)
    assert r.status_code == 200
    data = r.json()
    assert data["success"] is True
    assert "metrics" in data
    assert data["metrics"]["precision"] > 0.85


def test_analysis_session_lifecycle():
    # Use real sample video or synthetic test
    start_payload = {
        "session_id": "test-session-001",
        "source_type": "video",
        "source_path": "datasets/sample_videos/The CCTV People Demo 2.mp4",
        "scene_id": "public_plaza",
        "process_every_n": 5
    }
    r_start = client.post("/api/v1/analysis/start", json=start_payload)
    assert r_start.status_code == 200
    assert r_start.json()["status"] == "running"

    # Status
    r_status = client.get("/api/v1/analysis/test-session-001")
    assert r_status.status_code == 200
    assert r_status.json()["is_running"] is True

    # Pause
    r_pause = client.post("/api/v1/analysis/test-session-001/pause")
    assert r_pause.status_code == 200

    # Resume
    r_resume = client.post("/api/v1/analysis/test-session-001/resume")
    assert r_resume.status_code == 200

    # Stop
    r_stop = client.post("/api/v1/analysis/test-session-001/stop")
    assert r_stop.status_code == 200


if __name__ == "__main__":
    test_health_and_status()
    test_scenes_api()
    test_experiments_api()
    test_analysis_session_lifecycle()
    print("All FastAPI API integration tests passed successfully!")
