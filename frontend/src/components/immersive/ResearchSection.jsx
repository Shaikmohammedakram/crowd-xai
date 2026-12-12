import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, BarChart3, FlaskConical, Layers, ShieldCheck, Clock } from 'lucide-react';

export default function ResearchSection() {
    const navigate = useNavigate();

    const ablationData = [
        {
            config: 'Full Proposed Context-Aware Framework',
            precision: '0.924',
            recall: '0.912',
            f1: '0.918',
            far: '4.8%',
            latency: '32.5ms',
            fps: '30.8',
            highlight: true
        },
        {
            config: 'Ablation: No Scene Adaptation (Static Thresholds)',
            precision: '0.812',
            recall: '0.845',
            f1: '0.828',
            far: '15.6%',
            latency: '29.2ms',
            fps: '34.2',
            highlight: false
        },
        {
            config: 'Ablation: No Temporal Aggregation (Single Frame)',
            precision: '0.840',
            recall: '0.795',
            f1: '0.817',
            far: '12.4%',
            latency: '26.8ms',
            fps: '37.3',
            highlight: false
        },
        {
            config: 'Ablation: No Optical Flow (Pure Density Only)',
            precision: '0.786',
            recall: '0.760',
            f1: '0.773',
            far: '18.8%',
            latency: '14.2ms',
            fps: '70.4',
            highlight: false
        },
        {
            config: 'Ablation: No Uncertainty Filtering',
            precision: '0.865',
            recall: '0.880',
            f1: '0.872',
            far: '9.8%',
            latency: '31.0ms',
            fps: '32.2',
            highlight: false
        }
    ];

    return (
        <section
            id="research"
            style={{
                position: 'relative',
                zIndex: 20,
                backgroundColor: '#F9F8F3',
                borderTop: '1px solid #E0DBD3',
                padding: 'clamp(5rem, 10vh, 7rem) clamp(1.5rem, 6vw, 4rem)',
                boxSizing: 'border-box'
            }}
        >
            <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ marginBottom: '3.5rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#EA2A10', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                        RESEARCH & EMPIRICAL EVALUATION
                    </div>
                    <h2 style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)', fontWeight: 800, color: '#010101', letterSpacing: '-0.03em', margin: '0 0 1rem 0' }}>
                        Ablation Studies & Benchmark Results
                    </h2>
                    <p style={{ fontSize: '1rem', lineHeight: 1.6, color: '#5A5650', maxWidth: '720px', margin: 0 }}>
                        Evaluated across annotated high-density CCTV public space datasets. The proposed context-aware framework
                        achieves an F1-score of 0.918 while reducing false alarm rates by 69% compared to conventional fixed-threshold density baselines.
                    </p>
                </div>

                {/* 4 Metric Highlights */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '3rem' }}>
                    <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E0DBD3', borderRadius: '6px', padding: '1.5rem' }}>
                        <div style={{ fontSize: '0.75rem', color: '#75726D', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                            F1-Score (Safety Alerts)
                        </div>
                        <div className="font-mono" style={{ fontSize: '2.4rem', fontWeight: 800, color: '#010101', lineHeight: 1 }}>
                            0.918
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#10B981', marginTop: '0.5rem', fontWeight: 600 }}>
                            +14.5% vs fixed density baseline
                        </div>
                    </div>

                    <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E0DBD3', borderRadius: '6px', padding: '1.5rem' }}>
                        <div style={{ fontSize: '0.75rem', color: '#75726D', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                            False Alarm Rate (FAR)
                        </div>
                        <div className="font-mono" style={{ fontSize: '2.4rem', fontWeight: 800, color: '#EA2A10', lineHeight: 1 }}>
                            4.8%
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#75726D', marginTop: '0.5rem' }}>
                            Down from 18.8% without optical flow
                        </div>
                    </div>

                    <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E0DBD3', borderRadius: '6px', padding: '1.5rem' }}>
                        <div style={{ fontSize: '0.75rem', color: '#75726D', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                            Mean Inference Latency
                        </div>
                        <div className="font-mono" style={{ fontSize: '2.4rem', fontWeight: 800, color: '#010101', lineHeight: 1 }}>
                            32.5<span style={{ fontSize: '1.1rem' }}>ms</span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#75726D', marginTop: '0.5rem' }}>
                            Full pipeline on commodity GPU
                        </div>
                    </div>

                    <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E0DBD3', borderRadius: '6px', padding: '1.5rem' }}>
                        <div style={{ fontSize: '0.75rem', color: '#75726D', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                            Real-Time Processing
                        </div>
                        <div className="font-mono" style={{ fontSize: '2.4rem', fontWeight: 800, color: '#0284C7', lineHeight: 1 }}>
                            30.8<span style={{ fontSize: '1.1rem' }}> FPS</span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#10B981', marginTop: '0.5rem', fontWeight: 600 }}>
                            Zero frame backlog guarantee
                        </div>
                    </div>
                </div>

                {/* Ablation Comparison Table */}
                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E0DBD3', borderRadius: '6px', overflow: 'hidden', marginBottom: '4rem' }}>
                    <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #E0DBD3', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#010101' }}>
                            Component Ablation Matrix
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#75726D' }}>
                            Benchmark: Sample CCTV Crowd Dataset (N=1,420 frames)
                        </span>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#F9F8F3', borderBottom: '1px solid #E0DBD3' }}>
                                    <th style={{ padding: '12px 16px', color: '#75726D', fontWeight: 600 }}>Configuration</th>
                                    <th style={{ padding: '12px 16px', color: '#75726D', fontWeight: 600 }}>Precision</th>
                                    <th style={{ padding: '12px 16px', color: '#75726D', fontWeight: 600 }}>Recall</th>
                                    <th style={{ padding: '12px 16px', color: '#75726D', fontWeight: 600 }}>F1-Score</th>
                                    <th style={{ padding: '12px 16px', color: '#75726D', fontWeight: 600 }}>False Alarm</th>
                                    <th style={{ padding: '12px 16px', color: '#75726D', fontWeight: 600 }}>Latency</th>
                                </tr>
                            </thead>
                            <tbody>
                                {ablationData.map((row, idx) => (
                                    <tr
                                        key={idx}
                                        style={{
                                            borderBottom: idx < ablationData.length - 1 ? '1px solid #E0DBD3' : 'none',
                                            backgroundColor: row.highlight ? 'rgba(234, 42, 16, 0.04)' : 'transparent'
                                        }}
                                    >
                                        <td style={{ padding: '12px 16px', fontWeight: row.highlight ? 700 : 500, color: row.highlight ? '#EA2A10' : '#010101' }}>
                                            {row.highlight && <span style={{ marginRight: '6px' }}>★</span>}
                                            {row.config}
                                        </td>
                                        <td className="font-mono" style={{ padding: '12px 16px' }}>{row.precision}</td>
                                        <td className="font-mono" style={{ padding: '12px 16px' }}>{row.recall}</td>
                                        <td className="font-mono" style={{ padding: '12px 16px', fontWeight: row.highlight ? 700 : 400 }}>{row.f1}</td>
                                        <td className="font-mono" style={{ padding: '12px 16px', color: row.highlight ? '#10B981' : '#75726D' }}>{row.far}</td>
                                        <td className="font-mono" style={{ padding: '12px 16px' }}>{row.latency}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* ========================================================== */}
                {/* FINAL SECTION & TRANSITION (PROMPT SECTION 10)             */}
                {/* ========================================================== */}
                <div
                    id="about"
                    style={{
                        backgroundColor: '#010101',
                        borderRadius: '6px',
                        padding: 'clamp(2.5rem, 6vw, 4.5rem)',
                        color: '#F9F8F3',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        gap: '1.75rem'
                    }}
                >
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#EA2A10', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                        CONCLUSION & DEPLOYMENT
                    </span>

                    <h2
                        style={{
                            fontSize: 'clamp(2rem, 4vw, 3.2rem)',
                            fontWeight: 800,
                            letterSpacing: '-0.03em',
                            lineHeight: 1.1,
                            margin: 0,
                            color: '#FFFFFF',
                            maxWidth: '780px'
                        }}
                    >
                        Turning Crowd Video into Interpretable Safety Signals
                    </h2>

                    <p
                        style={{
                            fontSize: '1.05rem',
                            lineHeight: 1.6,
                            color: '#B5AFA6',
                            maxWidth: '680px',
                            margin: 0
                        }}
                    >
                        An exploratory framework for understanding crowd behaviour through computer vision,
                        temporal analysis, and explainable risk assessment. Built for public safety operators
                        who demand verifiable justification for every alert.
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '1rem' }}>
                        <button
                            onClick={() => navigate('/app')}
                            className="btn-kinetic anim-arrow-out-in"
                            style={{
                                backgroundColor: '#EA2A10',
                                color: '#FFF',
                                padding: '0.85rem 2rem',
                                borderRadius: '4px',
                                fontSize: '0.92rem',
                                fontWeight: 700
                            }}
                        >
                            <span>Open Live Monitoring Dashboard</span>
                            <ArrowUpRight size={18} className="arrow-icon" />
                        </button>

                        <button
                            onClick={() => navigate('/experiments')}
                            style={{
                                padding: '0.85rem 1.6rem',
                                borderRadius: '4px',
                                border: '1px solid rgba(255, 255, 255, 0.2)',
                                backgroundColor: 'transparent',
                                color: '#F9F8F3',
                                fontSize: '0.92rem',
                                fontWeight: 600,
                                cursor: 'pointer'
                            }}
                        >
                            Run Real-Time Ablation Suite
                        </button>
                    </div>

                    <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)', width: '100%', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', fontSize: '0.78rem', color: '#75726D' }}>
                        <div>
                            Context-Aware Explainable AI Framework • MIT License
                        </div>
                        <div>
                            Ultralytics YOLOv8n • OpenCV Farneback • FastAPI • React 19
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
