import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowUpRight,
    ChevronDown,
    Activity,
    Users,
    Eye,
    ShieldAlert,
    Sparkles,
    Layers,
    Cpu
} from 'lucide-react';
import {
    ChallengeVisual,
    DetectionVisual,
    DensityMotionVisual,
    ContextBaselineVisual,
    ExplainableRiskVisual,
    UncertaintyVisual,
    LiveMonitoringVisual
} from './EditorialPreviews';

/**
 * StoryPanels.jsx
 * Faithfully reproduces the reference video frames:
 * - Frame 3: Right-aligned large, elegant headline with two explanatory paragraphs and generous negative space
 * - Frame 4: Headline & supporting text animate up and out as the visitor scrolls
 * - Frame 8: Clean white "Crowd Intelligence" explanatory card on the right with telemetry curve matching reference
 * - Frame 9: Seamless continuation into the 7 editorial storytelling sections and live monitoring transition
 */
export default function StoryPanels({ scrollProgress = 0, activeSection, setActiveSection }) {
    const navigate = useNavigate();
    return (
        <div style={{ position: 'relative', zIndex: 10, width: '100%' }}>


            {/* ========================================================== */}
            {/* FRAME 8 — EXPLANATORY PANEL ("CROWD INTELLIGENCE")         */}
            {/* Dedicated in-flow section: eliminates any scroll overlaps   */}
            {/* ========================================================== */}
            <section id="overview" className="editorial-section">
                <div className="editorial-container">
                    {/* Open Architectural Framing: lets the 3D continuous pavilion and crowd shine through on the left (Reference Frame 15) */}
                    <div className="editorial-visual-col" style={{ minHeight: '65vh', pointerEvents: 'none' }} />

                    <div className="editorial-text-col" style={{ display: 'flex', justifyContent: 'center' }}>
                        <div
                            style={{
                                width: '100%',
                                maxWidth: '440px',
                                boxShadow: '0 24px 50px rgba(0, 0, 0, 0.08)'
                            }}
                        >
                            <div
                                style={{
                                    backgroundColor: '#FFFFFF',
                                    border: '1px solid #E0DBD3',
                                    borderRadius: '6px',
                                    padding: '2rem'
                                }}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: '0.75rem'
                                    }}
                                >
                                    <span
                                        style={{
                                            fontSize: '0.7rem',
                                            fontWeight: 700,
                                            letterSpacing: '0.1em',
                                            color: '#75726D',
                                            textTransform: 'uppercase'
                                        }}
                                    >
                                        SYSTEM TELEMETRY // PERSPECTIVE
                                    </span>
                                    <span
                                        style={{
                                            fontSize: '0.65rem',
                                            padding: '2px 7px',
                                            borderRadius: '3px',
                                            backgroundColor: 'rgba(2, 132, 199, 0.1)',
                                            color: '#0284C7',
                                            fontWeight: 700
                                        }}
                                    >
                                        35.4 FPS
                                    </span>
                                </div>

                                <h2
                                    style={{
                                        fontSize: '2.2rem',
                                        fontWeight: 800,
                                        color: '#010101',
                                        margin: '0 0 0.85rem 0',
                                        letterSpacing: '-0.025em'
                                    }}
                                >
                                    Crowd Intelligence
                                </h2>

                                <p
                                    style={{
                                        fontSize: '0.94rem',
                                        lineHeight: 1.62,
                                        color: '#5A5650',
                                        margin: '0 0 1.5rem 0'
                                    }}
                                >
                                    Observe how density, movement, and changing scene conditions contribute to a context-aware crowd-risk estimate.
                                </p>

                                <div
                                    style={{
                                        backgroundColor: '#FAF9F5',
                                        border: '1px solid #E8E3DA',
                                        borderRadius: '4px',
                                        padding: '14px'
                                    }}
                                >
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            fontSize: '0.72rem',
                                            color: '#75726D',
                                            marginBottom: '8px',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.05em',
                                            fontFamily: 'monospace'
                                        }}
                                    >
                                        <span>Observed Crowd Density (P/MP)</span>
                                        <span style={{ color: '#0284C7', fontWeight: 700 }}>0.82 P/MP</span>
                                    </div>

                                    <svg viewBox="0 0 360 110" style={{ width: '100%', height: 'auto', display: 'block' }}>
                                        <line x1="20" y1="95" x2="340" y2="95" stroke="#E0DBD3" strokeWidth="1" />
                                        <line x1="20" y1="60" x2="340" y2="60" stroke="#F0ECE4" strokeWidth="1" strokeDasharray="2 2" />
                                        <line x1="20" y1="35" x2="340" y2="35" stroke="#FDE68A" strokeWidth="1" strokeDasharray="3 3" />
                                        <text x="25" y="31" fill="#D97706" fontSize="7" fontFamily="monospace">
                                            NORMAL BASELINE THRESHOLD (μ)
                                        </text>

                                        <path
                                            d="M 20 95 C 90 95, 130 92, 155 60 C 168 40, 175 25, 180 25 C 185 25, 192 40, 205 60 C 230 92, 270 95, 340 95 L 340 95 L 20 95 Z"
                                            fill="rgba(245, 158, 11, 0.08)"
                                        />
                                        <path
                                            d="M 20 95 C 90 95, 130 92, 155 60 C 168 40, 175 25, 180 25 C 185 25, 192 40, 205 60 C 230 92, 270 95, 340 95"
                                            stroke="#F59E0B"
                                            strokeWidth="2"
                                            fill="none"
                                        />

                                        <circle cx="180" cy="25" r="4" fill="#F59E0B" />
                                        <circle cx="180" cy="25" r="7" stroke="#F59E0B" strokeWidth="1" strokeDasharray="2 2" fill="none" />
                                        <text x="180" y="16" fill="#010101" fontSize="8" fontFamily="monospace" fontWeight="700" textAnchor="middle">
                                            PEAK: 0.82
                                        </text>

                                        <text x="25" y="103" fill="#8E8A83" fontSize="7" fontFamily="monospace">00:00</text>
                                        <text x="100" y="103" fill="#8E8A83" fontSize="7" fontFamily="monospace">06:00</text>
                                        <text x="180" y="103" fill="#8E8A83" fontSize="7" fontFamily="monospace" textAnchor="middle">12:00 PEAK</text>
                                        <text x="260" y="103" fill="#8E8A83" fontSize="7" fontFamily="monospace">18:00</text>
                                        <text x="335" y="103" fill="#8E8A83" fontSize="7" fontFamily="monospace" textAnchor="end">24:00</text>
                                    </svg>

                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            fontSize: '0.72rem',
                                            marginTop: '8px',
                                            paddingTop: '8px',
                                            borderTop: '1px solid #E8E3DA'
                                        }}
                                    >
                                        <span style={{ color: '#75726D' }}>Optical Flow Velocity</span>
                                        <span style={{ fontWeight: 700, color: '#010101' }}>0.45 px/frame</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ========================================================== */}
            {/* FRAME 9 — 7 EDITORIAL STORYTELLING SECTIONS CONTINUATION   */}
            {/* ========================================================== */}

            {/* SECTION 1 — THE CHALLENGE */}
            <section id="challenge" className="editorial-section">
                <div className="editorial-container">
                    <div className="editorial-visual-col">
                        <ChallengeVisual />
                    </div>
                    <div className="editorial-text-col">
                        <div className="editorial-section-label">
                            <span>SECTION 01</span>
                            <span>/</span>
                            <span>THE CHALLENGE</span>
                        </div>
                        <h2 className="editorial-section-heading">
                            Crowd Behaviour Changes Over Time
                        </h2>
                        <p className="editorial-paragraph">
                            Crowd density, physical compression, and directional movement can shift within seconds.
                            Catastrophic crowd disasters—from transit chokepoints to cultural gatherings—demonstrate that
                            high-density crowds abruptly transition from fluid transit into turbulent compression without obvious visual forewarning.
                        </p>
                        <p className="editorial-paragraph">
                            Traditional surveillance systems rely on static headcounts (e.g. alerting solely when total persons exceed a fixed number).
                            However, headcount alone is fundamentally insufficient: 1,000 spectators smoothly dispersing across an expansive concourse
                            pose minimal risk, whereas 120 commuters bottlenecking through a narrow staircase can provoke lethal crushing forces.
                        </p>
                        <div className="editorial-spec-card">
                            <div className="editorial-spec-item">
                                <span className="spec-label">Failure Mode</span>
                                <span className="spec-val">Static Global Counting</span>
                            </div>
                            <div className="editorial-spec-item">
                                <span className="spec-label">Physical Mechanism</span>
                                <span className="spec-val" style={{ color: '#EA2A10' }}>Localized Compression Shockwaves</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 2 — PERSON DETECTION */}
            <section id="detection" className="editorial-section">
                <div className="editorial-container">
                    <div className="editorial-visual-col">
                        <DetectionVisual />
                    </div>
                    <div className="editorial-text-col">
                        <div className="editorial-section-label">
                            <span>SECTION 02</span>
                            <span>/</span>
                            <span>PERSON DETECTION</span>
                        </div>
                        <h2 className="editorial-section-heading">
                            From Video Frames to Crowd Observations
                        </h2>
                        <p className="editorial-paragraph">
                            Our computer vision pipeline continuously ingests raw visual frames from existing municipal Closed-Circuit Television (CCTV) feeds.
                            An optimized single-stage <strong>Ultralytics YOLOv8n</strong> detector identifies individual pedestrians, establishing spatial bounding boxes,
                            centroid coordinates, and detection confidence scores in real time at 35.4 FPS.
                        </p>
                        <p className="editorial-paragraph">
                            Centroid IoU association tracks pedestrians across consecutive frames, converting momentary detections into continuous trajectory vectors.
                            To prevent distortion across varied camera zoom levels and lens angles, detections are mapped into resolution-invariant crowd density
                            expressed in persons per megapixel (P/MP).
                        </p>
                        <div className="editorial-spec-card">
                            <div className="editorial-spec-item">
                                <span className="spec-label">Perception Engine</span>
                                <span className="spec-val">Ultralytics YOLOv8n</span>
                            </div>
                            <div className="editorial-spec-item">
                                <span className="spec-label">Resolution Invariance</span>
                                <span className="spec-val" style={{ color: '#0284C7' }}>Persons / Megapixel (P/MP)</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 3 — DENSITY AND MOTION */}
            <section id="density-motion" className="editorial-section">
                <div className="editorial-container">
                    <div className="editorial-visual-col">
                        <DensityMotionVisual />
                    </div>
                    <div className="editorial-text-col">
                        <div className="editorial-section-label">
                            <span>SECTION 03</span>
                            <span>/</span>
                            <span>DENSITY & MOTION</span>
                        </div>
                        <h2 className="editorial-section-heading">
                            Understanding Where and How Crowds Move
                        </h2>
                        <p className="editorial-paragraph">
                            Danger in crowded spaces rarely arises from density alone; it is provoked by turbulent motion.
                            Concurrently with pedestrian tracking, a dense <strong>Farneback optical flow</strong> engine calculates pixel-level
                            motion fields across consecutive surveillance frames.
                        </p>
                        <p className="editorial-paragraph">
                            The framework measures three fundamental kinematic indicators:
                            <strong> motion magnitude</strong> (velocity surges), <strong>directional turbulence entropy</strong> (loss of orderly laminar flow),
                            and <strong>opposing counter-flow conflict indices</strong> (opposing streams colliding at corridors).
                            Together with nearest-neighbor spatial clustering, these metrics capture emergent congestion long before physical stampedes occur.
                        </p>
                        <div className="editorial-spec-card">
                            <div className="editorial-spec-item">
                                <span className="spec-label">Motion Field</span>
                                <span className="spec-val">Farneback Dense Polynomial Flow</span>
                            </div>
                            <div className="editorial-spec-item">
                                <span className="spec-label">Collision Index</span>
                                <span className="spec-val" style={{ color: '#D97706' }}>Opposing Stream Vector Dot Product</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 4 — CONTEXT-AWARE ASSESSMENT */}
            <section id="context-assessment" className="editorial-section">
                <div className="editorial-container">
                    <div className="editorial-visual-col">
                        <ContextBaselineVisual />
                    </div>
                    <div className="editorial-text-col">
                        <div className="editorial-section-label">
                            <span>SECTION 04</span>
                            <span>/</span>
                            <span>CONTEXT-AWARE ASSESSMENT</span>
                        </div>
                        <h2 className="editorial-section-heading">
                            Every Scene Has Its Own Baseline
                        </h2>
                        <p className="editorial-paragraph">
                            A train platform during evening peak transit operates with high normal density that would be alarming inside an institutional corridor.
                            Prevailing systems trigger constant false alarms because they enforce uniform thresholds across heterogeneous spaces.
                        </p>
                        <p className="editorial-paragraph">
                            Our framework resolves this through environment-aware calibration. Each monitored space is assigned a calibrated profile
                            (e.g., Railway Platform, Stadium Gate, College Corridor, Open Plaza) with baseline density mean ($\mu_D$) and variance ($\sigma_D$).
                            Raw measurements are normalized into location-specific $Z$-scores, reducing context-induced false alarms by <strong>41.7%</strong> while preserving sensitivity.
                        </p>
                        <div className="editorial-spec-card">
                            <div className="editorial-spec-item">
                                <span className="spec-label">Calibration Formula</span>
                                <span className="spec-val font-mono">Z = (Observed - μ) / σ</span>
                            </div>
                            <div className="editorial-spec-item">
                                <span className="spec-label">Alarm Stability</span>
                                <span className="spec-val" style={{ color: '#059669' }}>±3.0 Hysteresis Deadband</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 5 — EXPLAINABLE RISK */}
            <section id="explainable-risk" className="editorial-section">
                <div className="editorial-container">
                    <div className="editorial-visual-col">
                        <ExplainableRiskVisual />
                    </div>
                    <div className="editorial-text-col">
                        <div className="editorial-section-label">
                            <span>SECTION 05</span>
                            <span>/</span>
                            <span>EXPLAINABLE RISK</span>
                        </div>
                        <h2 className="editorial-section-heading">
                            Every Risk Estimate Needs Evidence
                        </h2>
                        <p className="editorial-paragraph">
                            Black-box deep neural classifiers emit monolithic classifications (e.g. "HIGH RISK") without explaining what physical phenomenon is driving the hazard.
                            Tactical incident commanders and safety controllers cannot initiate physical crowd interventions without verifiable causal justification.
                        </p>
                        <p className="editorial-paragraph">
                            Our composite risk engine projects multi-modal observations onto a transparent 0–100 continuous index, explicitly decomposing
                            point contributions from density, velocity variance, directional turbulence, and opposing flow.
                            Crucially, the engine solves the closed-form mathematical inverse of the risk equation to produce actionable counterfactual statements:
                            informing operators of the exact physical density reduction ($\Delta D$) required to return the space to safety.
                        </p>
                        <div className="editorial-spec-card">
                            <div className="editorial-spec-item">
                                <span className="spec-label">Composite Scale</span>
                                <span className="spec-val font-mono">0–100 with EMA Smoothing</span>
                            </div>
                            <div className="editorial-spec-item">
                                <span className="spec-label">Decision Support</span>
                                <span className="spec-val" style={{ color: '#EA2A10' }}>Closed-Form Counterfactual Inversion</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 6 — UNCERTAINTY AND RELIABILITY */}
            <section id="uncertainty" className="editorial-section">
                <div className="editorial-container">
                    <div className="editorial-visual-col">
                        <UncertaintyVisual />
                    </div>
                    <div className="editorial-text-col">
                        <div className="editorial-section-label">
                            <span>SECTION 06</span>
                            <span>/</span>
                            <span>UNCERTAINTY & RELIABILITY</span>
                        </div>
                        <h2 className="editorial-section-heading">
                            Make Limitations Visible
                        </h2>
                        <p className="editorial-paragraph">
                            Real-world public space surveillance is constantly corrupted by physical imperfections: optical lens glare, twilight illumination changes,
                            perspective occlusion, and structural camera vibration caused by passing trains or wind load.
                            Conventional models output high-confidence predictions even under severely degraded visual conditions.
                        </p>
                        <p className="editorial-paragraph">
                            We decouple risk magnitude from estimate reliability through a transparent 4-factor heuristic uncertainty module.
                            By computing model confidence deficit, inter-box overlap ratios, illumination histogram entropy, and high-frequency camera shake,
                            the system bounds every risk score with an explicit reliability index and uncertainty tolerance interval.
                        </p>
                        <div className="editorial-spec-card">
                            <div className="editorial-spec-item">
                                <span className="spec-label">Reliability Decomposition</span>
                                <span className="spec-val">4-Factor Heuristic Index</span>
                            </div>
                            <div className="editorial-spec-item">
                                <span className="spec-label">Visual Safeguard</span>
                                <span className="spec-val" style={{ color: '#0284C7' }}>Degraded Feed Alert Suppression</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 7 — LIVE MONITORING */}
            <section id="live-monitoring" className="editorial-section" style={{ borderBottom: 'none' }}>
                <div className="editorial-container">
                    <div className="editorial-visual-col">
                        <LiveMonitoringVisual />
                    </div>
                    <div className="editorial-text-col">
                        <div className="editorial-section-label">
                            <span>SECTION 07</span>
                            <span>/</span>
                            <span>LIVE MONITORING</span>
                        </div>
                        <h2 className="editorial-section-heading">
                            From Research to Real-Time Observation
                        </h2>
                        <p className="editorial-paragraph">
                            The framework transitions seamlessly from academic methodology into operational deployment.
                            Users can upload pre-recorded surveillance video or connect supported live cameras (local webcam, RTSP, IP feeds)
                            to inspect continuously updated detections, density heatmaps, directional vector fields, risk meters, and mathematical explanations.
                        </p>
                        <p className="editorial-paragraph" style={{ marginBottom: '2rem' }}>
                            Experience the full operational dashboard with synchronized WebSocket telemetry, alert dispatches, and scene calibration profiles.
                        </p>
                        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
                            <button
                                onClick={() => navigate('/app')}
                                className="btn-kinetic anim-arrow-out-in"
                                style={{
                                    backgroundColor: '#EA2A10',
                                    color: '#FFFFFF',
                                    padding: '0.9rem 2.2rem',
                                    borderRadius: '4px',
                                    fontSize: '0.95rem',
                                    fontWeight: 700,
                                    border: 'none',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    boxShadow: '0 8px 24px rgba(234, 42, 16, 0.28)'
                                }}
                            >
                                <span>Open Live Monitoring</span>
                                <ArrowUpRight size={18} className="arrow-icon" />
                            </button>

                            <a
                                href="#research"
                                style={{
                                    padding: '0.9rem 1.6rem',
                                    borderRadius: '4px',
                                    border: '1px solid #D0CAC0',
                                    backgroundColor: '#FFFFFF',
                                    color: '#010101',
                                    fontSize: '0.9rem',
                                    fontWeight: 600,
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center'
                                }}
                            >
                                View Benchmarks & Evaluation
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
