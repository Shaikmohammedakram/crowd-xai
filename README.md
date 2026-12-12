<div align="center">

# Crowd-XAI: Context-Aware Explainable AI Framework for Real-Time Crowd Risk Detection in Public Spaces

**An open-architecture, real-time computer vision & Explainable AI (XAI) framework for observable crowd safety monitoring, scene-adaptive risk estimation, uncertainty decomposition, and closed-form counterfactual reasoning.**

[![Python](https://img.shields.io/badge/Python-3.11%20%7C%203.14-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-2.0.0-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![YOLOv8](https://img.shields.io/badge/YOLOv8n-Ultralytics-EF4444?style=for-the-badge)](https://github.com/ultralytics/ultralytics)
[![OpenCV](https://img.shields.io/badge/OpenCV-Farneback%20Flow-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white)](https://opencv.org/)
[![React](https://img.shields.io/badge/React%2019-Vite%208-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![License](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

<br/>

**Paper Authors:** **Muthyala Muni Sai Teja** · **Shaik Mohammed Akram**  
*Department of Computer Science and Engineering (Artificial Intelligence & Machine Learning)*  
*Vel Tech Rangarajan Dr. Sagunthala R&D Institute of Science and Technology, Chennai, India*

---

![Crowd-XAI Real-Time Operational Monitoring Interface & Grounded XAI HUD](figures/fig1_ui_interface.png)

</div>

---

## Table of Contents

- [Overview & Motivation](#-overview--motivation)
- [Key Innovations](#-key-innovations)
- [System Architecture](#-system-architecture)
- [Mathematical & Explainable AI Formulation](#-mathematical--explainable-ai-formulation)
- [Experimental Results & Ablation Study](#-experimental-results--ablation-study)
- [Operational Dashboard & 3D Interactive Story](#-operational-dashboard--3d-interactive-story)
- [Repository Structure](#-repository-structure)
- [Quick Start (Localhost)](#-quick-start-localhost)
- [Automated Testing](#-automated-testing)
- [Authors & Citation](#-authors--citation)

---

## Overview & Motivation

Crowd crush disasters in transit hubs, stadium entrances, and narrow public corridors rarely happen because of head count alone—they emerge when high pedestrian density collides with **rapid velocity surges**, **directional turbulence**, and **opposing counter-flows**.

Conventional CCTV analytics suffer from four fundamental limitations:

1. **Context Insensitivity**: Static thresholds (e.g., *"alert if count > 20"*) flood operators with false alarms on naturally busy railway platforms while reacting too late in narrow academic corridors.
2. **Black-Box Opacity**: End-to-end deep anomaly classifiers emit scalar probabilities without explaining *which physical factor* drove the risk or *what concrete intervention* lowers it.
3. **Uncalibrated Sensor Uncertainty**: Real-world cameras face occlusion, glare, low light, and vibration—yet monolithic models report overconfident predictions under degraded visual evidence.
4. **Prohibitive Compute Cost**: Heavy multi-GPU video transformers cannot easily scale to commodity municipal surveillance hardware.

**Crowd-XAI** solves these challenges by combining lightweight **YOLOv8n** pedestrian tracking and **Farneback dense optical flow** with **scene-specific $Z$-score calibration**, **4-factor reliability estimation**, and **closed-form counterfactual inversion**—running at **35.4 FPS on GPU** (**18.2 FPS on CPU**) with a **7.1 MB** model footprint.

> **Ethical & Scientific Grounding**: Crowd-XAI estimates *observable physical crowd dynamics* (spatial density, motion magnitude, directional turbulence, and opposing flow conflict). It does **not** claim to infer human emotions or guarantee stampede prediction, serving instead as a transparent decision-support instrument for safety operators.

---

## Key Innovations

| Pillar | What Crowd-XAI Does | Why It Matters |
| :--- | :--- | :--- |
| **Scene-Adaptive $Z$-Scores** | Normalizes density ($D_t$) and velocity ($M_t$) against venue baselines ($\mu_D, \sigma_D, \mu_M, \sigma_M$) for **Railway Stations**, **College Corridors**, **Stadium Entrances**, and **Public Plazas** | Cuts false positive rate by **65.9%** vs. uncalibrated baselines (**74.8%** vs. static counts) |
| **Multi-Modal Kinematics** | Combines YOLOv8n + IoU centroid tracking (`ppl/MP`, trajectories) with Farneback dense optical flow (speed, circular turbulence $\sigma_\phi$, counter-flow conflict $K_t$) | Captures pre-crush velocity spikes and opposing bottlenecks before static density peaks |
| **4-Factor Uncertainty Index** | Decouples risk severity ($0\text{--}100$) from estimate reliability ($\Omega_t \in [20\%, 100\%]$) via confidence deficit, IoU occlusion, illumination contrast, and camera shake penalties | Prevents operators from trusting noisy alerts caused by glare, darkness, or camera jitter |
| **Closed-Form Counterfactuals** | Analytically inverts the risk equation in $O(1)$ time to compute exact density reduction targets ($\Delta D = 2.0 \cdot \Delta R$) | Produces actionable statements (e.g., *"Reduce density from 30.4 to 28.4 ppl/MP to exit HIGH risk"*) |
| **Hysteresis Stabilization** | Applies Exponential Moving Average (EMA) smoothing + a $\pm 3.0$ point downward hysteresis deadband around `40 / 70 / 85` thresholds | Eliminates rapid alert flickering near category boundaries |

---

## System Architecture

![Crowd-XAI 6-Tier System Architecture](figures/fig2_architecture.png)

```mermaid
flowchart TD
    subgraph Sources ["Tier 1: Multi-Modal Video Ingestion"]
        V["Uploaded Surveillance Video (MP4 / AVI / MOV)"]
        W["Live Webcam (Browser / OpenCV)"]
        R["Authorized CCTV / RTSP Stream"]
    end

    subgraph Perception ["Tier 2 & 3: Vision Perception & Kinematics"]
        DEC["Async Frame Decoupler & Sampler"]
        DET["YOLOv8n Person Detector + Privacy Head Blur"]
        TRK["Persistent Multi-Object Tracker (IDs & Trajectories)"]
        FLO["Farneback Dense Optical Flow (Speed, Turbulence, Counter-Flow)"]
    end

    subgraph Reasoning ["Tier 4 & 5: Context, Uncertainty & Explainable Risk"]
        DEN["Resolution-Invariant Density (ppl/MP) & Spatial Zones"]
        TEMP["Temporal EMA & Density Surge Rate"]
        SCN["Scene Baseline Adaptor (Z-Scores)"]
        UNC["4-Factor Uncertainty Estimator"]
        RSK["Composite Risk Engine (0–100 + Hysteresis)"]
        XAI["Grounded XAI Attribution & O(1) Counterfactuals"]
    end

    subgraph Delivery ["Tier 6: Real-Time Streaming & Operator UI"]
        MJPEG["Annotated MJPEG Stream"]
        WS["WebSocket Telemetry & Alerts"]
        DB[("SQLite WAL Store")]
        UI["React 19 + Three.js + 9-Page Dashboard"]
    end

    V & W & R --> DEC --> DET --> TRK --> DEN & TEMP
    DEC --> FLO --> TEMP
    DEN & FLO & TEMP & SCN --> RSK
    RSK & TEMP & DET --> UNC & XAI
    RSK & DEN & FLO & XAI --> MJPEG & WS & DB --> UI
```

---

## Mathematical & Explainable AI Formulation

### 1. Transparent Composite Risk Attribution
Every point of the composite risk score $R_{\text{raw}} \in [0, 100]$ is explicitly decomposed across five observable physical sub-scores:

$$R_{\text{raw}} = 0.35 \cdot S_D + 0.25 \cdot S_M + 0.15 \cdot S_T + 0.15 \cdot S_K + 0.10 \cdot S_S$$

- **$S_D$ (Spatial Density + Scene $Z$-score)**: Resolution-invariant people per megapixel ($\text{ppl/MP}$) calibrated with $Z_{\text{density}} = (D_t - \mu_D) / \sigma_D$
- **$S_M$ (Optical Flow Magnitude + Scene $Z$-score)**: Active Farneback pixel speed ($\rho \ge 0.4\text{ px}$) calibrated against venue motion norms
- **$S_T$ (Directional Turbulence)**: Circular standard deviation $\sigma_\phi = \frac{180^\circ}{\pi}\sqrt{-2\ln \bar{R}}$ avoiding $0^\circ/360^\circ$ wrap-around artifacts
- **$S_K$ (Counter-Flow Conflict Index)**: $K_t = \frac{2 \cdot \min(N_{\text{left}}, N_{\text{right}})}{\max(1, N_{\text{left}} + N_{\text{right}})}$ isolating opposing pedestrian collisions
- **$S_S$ (Temporal Surge & Accumulation)**: Rate of density surge $\Delta D_t$ combined with sustained congestion accumulation

### 2. Defensible Heuristic Reliability ($\Omega_t$)
Estimate reliability $\Omega_t \in [20\%, 100\%]$ penalizes four observable degradation modes:
- **Detection Confidence Deficit**: Mean YOLO confidence $\bar{\gamma} < 0.60$
- **Occlusion Overlap**: Overlapping bounding boxes with mutual $\text{IoU} > 0.35$
- **Illumination Deficit**: Underexposed ($\bar{I} < 40$), washed-out ($\bar{I} > 225$), or low-contrast ($\sigma_I < 20$) frames
- **Camera Platform Shake**: Uniform global flow across $>70\%$ of the frame ($\sigma_\phi < 15^\circ, M_t > 2.0\text{ px}$)

### 3. Closed-Form Counterfactual Inversion
Given active category exit boundary $R_{\text{target}}$ (e.g., `67.0` to exit `HIGH` into `MODERATE`, or `39.0` to exit `MODERATE` into `LOW`):

$$\Delta R = \max(1.0, \bar{R}_t - R_{\text{target}}), \qquad \Delta D = \frac{\Delta R}{0.50} = 2.0 \cdot \Delta R, \qquad D_{\text{required}} = \max(0.0, D_{\text{current}} - \Delta D)$$

---

## Experimental Results & Ablation Study

Evaluated across **28,811 CCTV frames** spanning **95 surveillance sessions** (reported in [`paper.tex`](paper.tex)):

### Ablation Benchmark

| Configuration | Accuracy | Precision | Recall | F1-Score | False Positive Rate (FPR) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Static Count ($N > 20$) | 74.2% | 66.8% | 81.0% | 73.2% | 24.6% |
| w/o Scene Adaptation | 81.6% | 75.4% | 88.2% | 81.3% | 18.2% |
| w/o Flow Dynamics | 83.8% | 82.1% | 80.5% | 81.3% | 12.4% |
| **Full Crowd-XAI (Proposed)** | **93.1%** | **91.8%** | **92.4%** | **92.1%** | **6.2%** |

### Latency & Footprint Profiling

| Hardware Profile | End-to-End Latency | Throughput | Model Footprint |
| :--- | :---: | :---: | :---: |
| **NVIDIA RTX 4060 GPU** | **28.2 ms / frame** | **35.4 FPS** | **7.1 MB** |
| **Intel Core i7-13700H CPU** | **54.9 ms / frame** | **18.2 FPS** | **7.1 MB (Edge Ready)** |

### Qualitative Real-Time Case Studies

![Crowd-XAI Real-Time Case Studies Across Public Plaza, Railway Platform, and College Corridor](figures/fig3_crowd_risk_cases.png)

- **Case A — Open Public Plaza**: Moderate density ($6.5\text{ ppl/MP}$) with brisk walking ($4.3\text{ px/frame}$) → tempered score **41.2 (`MODERATE`)**, preventing false critical alarms.
- **Case B — Railway Station Platform**: Normal boarding congestion ($8$ passengers) calibrated against transit baselines ($\mu_D=18.0, \sigma_D=6.0$) → **24.8 (`LOW`)**, suppressing nuisance alerts.
- **Case C — College Academic Corridor**: Narrow bottleneck ($28$ pedestrians, $30.4\text{ ppl/MP}$) → **68.0 (`HIGH`)**, with counterfactual target $\Delta D = 2.0\text{ ppl/MP}$ ($30.4 \to 28.4\text{ ppl/MP}$) to return to `MODERATE`.

---

## Operational Dashboard & 3D Interactive Story

The React + Vite frontend (`frontend/`) pairs a scroll-driven **Three.js 3D interactive storytelling landing page** (`/`) with a **9-view operational monitoring suite**:

| Route | View | Capabilities |
| :--- | :--- | :--- |
| `/` | **3D Interactive Story** | Scroll-driven Three.js crowd simulation, particle hero, live system status |
| `/app` | **Video Analysis** | Real-time annotated MJPEG player, Play/Pause/Stop controls, live KPIs, XAI attribution & counterfactuals, privacy head blur |
| `/monitoring` | **Live Monitoring** | Multi-camera grid with real-time MJPEG streams and WebSocket metrics |
| `/cameras` | **Camera Management** | Register, test, start, stop, and remove video/webcam/RTSP feeds |
| `/analytics` | **Risk Analytics** | Historical crowd count, density, motion, and risk timeline trends |
| `/explainability` | **Explainability (XAI)** | Interactive counterfactual simulator & transparent factor weighting |
| `/alerts` | **Alerts & Events** | Live/historical alert audit log with voice notifications and acknowledgment |
| `/scenes` | **Scene Configuration** | Configure venue baselines ($\mu_D, \sigma_D, \mu_M, \sigma_M$) and spatial zone multipliers |
| `/experiments` | **Experiments & Eval** | Run ablation study benchmarks and inspect precision/recall/latency metrics |
| `/settings` | **System Settings** | Adjust YOLO confidence, sampling interval $N$, privacy blur, and inspect CPU/RAM telemetry |

---

## Repository Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── main.py                     # FastAPI server, REST APIs, MJPEG & WebSocket endpoints
│   │   ├── core/
│   │   │   ├── settings.py             # Paths, upload limits, and sampling config
│   │   │   └── torch_compat.py         # PyTorch/optree Windows compatibility fallback
│   │   ├── database/
│   │   │   └── db.py                   # SQLite WAL persistence for alerts & analytics
│   │   ├── schemas/
│   │   │   └── schemas.py              # Pydantic request/response contracts
│   │   └── services/
│   │       ├── person_detection.py     # YOLOv8n detection + optional head privacy blur
│   │       ├── tracking.py             # Persistent multi-object ID & trajectory tracker
│   │       ├── optical_flow.py         # Farneback dense flow, turbulence & conflict index
│   │       ├── density.py              # Resolution-invariant ppl/MP & spatial zone metrics
│   │       ├── temporal_features.py    # EMA smoothing & density surge rates
│   │       ├── scene_adaptation.py     # Venue presets & Z-score baseline calibration
│   │       ├── uncertainty.py          # 4-factor heuristic reliability estimator
│   │       ├── risk_engine.py          # 0–100 composite risk engine + hysteresis
│   │       ├── explainability.py       # Feature attribution & O(1) counterfactual solver
│   │       ├── annotation_service.py   # Real-time bounding box, vector & HUD renderer
│   │       └── video_processing.py     # Threaded session coordinator & MJPEG generator
│   └── tests/                          # Pytest unit & FastAPI integration suite (15 tests)
├── frontend/
│   └── src/
│       ├── pages/                      # ImmersiveHome + 9 operational dashboard pages
│       ├── components/                 # RealVideoPlayer, CameraCard, LiveFeedViewer, 3D scene
│       ├── context/                    # AlertContext provider
│       └── services/                   # Axios REST client & WebSocket URL helpers
├── datasets/sample_videos/             # Scene-matched sample CCTV clips for instant testing
├── figures/                            # Publication-ready architecture, UI & case-study figures
├── paper.tex                           # IEEEtran LaTeX manuscript ("Crowd-XAI")
├── launch_system.ps1                   # One-command Windows localhost orchestrator
├── run_local.bat / stop_system.bat     # Windows batch launchers
├── docker-compose.yml                  # Containerized deployment blueprint
├── requirements.txt                    # Python dependencies
└── package.json                        # Root workspace scripts
```

---

## Quick Start (Localhost)

### Prerequisites
- **Python 3.10+** (tested on Python 3.11 & 3.14 on Windows)
- **Node.js 18+** and **npm**
- Pretrained YOLOv8n weights (`yolov8n.pt`, auto-downloaded by Ultralytics on first run if not present locally)

### Option A: One-Click Launch (Windows)
Double-click **`run_local.bat`** or run in PowerShell:
```powershell
.\launch_system.ps1
```

### Option B: Manual Setup

1. **Install Backend & Frontend Dependencies**
   ```powershell
   pip install -r requirements.txt
   npm install --prefix frontend
   ```

2. **Configure Environment (Optional)**
   ```powershell
   copy .env.example frontend\.env
   ```

3. **Start the FastAPI Backend** (`http://127.0.0.1:8000`)
   ```powershell
   python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --app-dir backend --reload
   ```

4. **Start the React + Vite Frontend** (`http://localhost:5173`)
   ```powershell
   npm run dev --prefix frontend
   ```

5. **Open in Browser**
   - **3D Interactive Showcase**: `http://localhost:5173`
   - **Operational Monitoring Dashboard**: `http://localhost:5173/app`
   - **Swagger OpenAPI Docs**: `http://127.0.0.1:8000/docs`

---

## Automated Testing

Run the full backend unit and FastAPI integration test suite (`15` tests covering risk scoring, hysteresis, tracking, Farneback optical flow, uncertainty decomposition, counterfactual inversion, and session lifecycle):

```powershell
python -m pytest backend/tests -v
```

Verify frontend linting and production build:

```powershell
npm run lint --prefix frontend
npm run build --prefix frontend
```

---

## Authors & Citation

This research and engineering framework was authored and developed as part of the IEEE manuscript **`Crowd-XAI: Context-Aware Explainable AI for Real-Time Crowd Risk Detection`** (`paper.tex`):

| Author | Affiliation | Role | Contact |
| :--- | :--- | :--- | :--- |
| **Muthyala Muni Sai Teja** | Dept. of CSE (AI & ML), Vel Tech Rangarajan Dr. Sagunthala R&D Institute of Science and Technology, Chennai, India | Co-Author & Framework Researcher | `vtu24670@veltech.edu.in` |
| **Shaik Mohammed Akram** | Dept. of CSE (AI & ML), Vel Tech Rangarajan Dr. Sagunthala R&D Institute of Science and Technology, Chennai, India | Co-Author & Framework Researcher | `vtu24476@veltech.edu.in` |

*Supervised by **Dr. T. Thiyagu**, Assistant Professor Senior Grade, Dept. of CSE, Vel Tech Rangarajan Dr. Sagunthala R&D Institute of Science and Technology.*

### BibTeX Citation

```bibtex
@article{teja2026crowdxai,
  title   = {Crowd-XAI: Context-Aware Explainable AI for Real-Time Crowd Risk Detection},
  author  = {Muthyala Muni Sai Teja and Shaik Mohammed Akram and T. Thiyagu},
  journal = {Vel Tech Rangarajan Dr. Sagunthala R\&D Institute of Science and Technology},
  year    = {2026},
  note    = {Available in paper.tex}
}
```

### Acknowledgments & License
- Built upon foundational crowd monitoring concepts from `early-stampede-risk-detection`, substantially re-architected with FastAPI async streaming, persistent multi-object tracking, scene-adaptive $Z$-scores, 4-factor uncertainty quantification, closed-form counterfactuals, and a 9-page React + Three.js interface.
- Released under the **MIT License**.
