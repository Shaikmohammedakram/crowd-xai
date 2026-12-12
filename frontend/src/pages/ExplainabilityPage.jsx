import React, { useState } from 'react';
import {
    Sparkles,
    Sliders,
    HelpCircle,
    Info,
    CheckCircle2,
    TrendingDown,
    ArrowRight
} from 'lucide-react';
import { RiskBadge } from '../components/common';

export default function ExplainabilityPage() {
    // Interactive Counterfactual Simulator state
    const [simDensity, setSimDensity] = useState(28.0);
    const [simMotion, setSimMotion] = useState(3.4);
    const [simTurbulence, setSimTurbulence] = useState(0.5);
    const [simConflict, setSimConflict] = useState(0.4);

    // Compute simulated risk
    const calcScore = (d, m, t, c) => {
        const d_comp = Math.min(100, (d / 35.0) * 50.0 + 20.0);
        const m_comp = Math.min(100, (m / 4.5) * 60.0 + 15.0);
        const t_comp = Math.min(100, t * 100.0);
        const c_comp = Math.min(100, c * 100.0);
        const score = 0.35 * d_comp + 0.25 * m_comp + 0.15 * t_comp + 0.15 * c_comp + 5.0;
        return Math.min(100, Math.round(score));
    };

    const currentSimScore = calcScore(simDensity, simMotion, simTurbulence, simConflict);
    const currentSimCategory = currentSimScore >= 85 ? 'CRITICAL' : currentSimScore >= 70 ? 'HIGH' : currentSimScore >= 40 ? 'MODERATE' : 'LOW';

    // Solve for target moderate threshold (score 69)
    const pointsToShed = Math.max(0, currentSimScore - 69);
    const requiredDensityDrop = (pointsToShed / 0.5).toFixed(1);
    const targetDensity = Math.max(0, (simDensity - parseFloat(requiredDensityDrop))).toFixed(1);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '1400px', margin: '0 auto' }}>
            <div>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: '0 0 4px 0', color: '#010101', letterSpacing: '-0.025em' }}>
                    Explainable AI (XAI) & Counterfactuals
                </h1>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    Observable feature attribution, transparent rule weighting, uncertainty breakdown, and counterfactual simulation.
                </p>
            </div>

            {/* 3 Overview Pillars */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
                <div className="panel" style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.65rem', color: 'var(--red-accent)' }}>
                        <Sparkles size={20} />
                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#010101' }}>Transparent Attribution</h3>
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                        Unlike black-box models, every risk score point is attributed to observable computer vision measurements (density in ppl/MP, Farneback optical flow velocity, directional turbulence, and chokepoint opposing flow).
                    </p>
                </div>

                <div className="panel" style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.65rem', color: 'var(--cyan)' }}>
                        <Sliders size={20} />
                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#010101' }}>Counterfactual Reasoning</h3>
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                        Solves the inverse risk function to calculate the minimum parameter reduction required to transition from an elevated risk category back to normal safe conditions.
                    </p>
                </div>

                <div className="panel" style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.65rem', color: 'var(--indigo)' }}>
                        <HelpCircle size={20} />
                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#010101' }}>Uncertainty Quantification</h3>
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                        Explicitly separates risk from estimate reliability. Penalizes occlusion, camera vibration, and low lighting so operators know when visual evidence is degraded.
                    </p>
                </div>
            </div>

            {/* INTERACTIVE COUNTERFACTUAL SIMULATOR */}
            <div className="panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.15rem', fontWeight: 800, color: '#010101', letterSpacing: '-0.02em' }}>
                    Interactive Counterfactual Simulator
                </h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    Adjust observable features to observe how the composite risk score responds and inspect the generated counterfactual hypothesis.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: '2rem', alignItems: 'center' }}>
                    {/* Sliders */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px' }}>
                                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Crowd Density:</span>
                                <strong className="font-mono" style={{ color: 'var(--indigo)', fontWeight: 700 }}>{simDensity} ppl/MP</strong>
                            </div>
                            <input
                                type="range"
                                min="2"
                                max="50"
                                step="1"
                                value={simDensity}
                                onChange={(e) => setSimDensity(parseFloat(e.target.value))}
                                style={{ width: '100%', accentColor: 'var(--indigo)' }}
                            />
                        </div>

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px' }}>
                                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Optical Flow Speed:</span>
                                <strong className="font-mono" style={{ color: 'var(--risk-low)', fontWeight: 700 }}>{simMotion} mag</strong>
                            </div>
                            <input
                                type="range"
                                min="0.5"
                                max="6.0"
                                step="0.1"
                                value={simMotion}
                                onChange={(e) => setSimMotion(parseFloat(e.target.value))}
                                style={{ width: '100%', accentColor: 'var(--risk-low)' }}
                            />
                        </div>

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px' }}>
                                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Directional Turbulence:</span>
                                <strong className="font-mono" style={{ color: 'var(--risk-moderate)', fontWeight: 700 }}>{simTurbulence}</strong>
                            </div>
                            <input
                                type="range"
                                min="0.0"
                                max="1.0"
                                step="0.05"
                                value={simTurbulence}
                                onChange={(e) => setSimTurbulence(parseFloat(e.target.value))}
                                style={{ width: '100%', accentColor: 'var(--risk-moderate)' }}
                            />
                        </div>

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px' }}>
                                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Counter-Flow Collision Index:</span>
                                <strong className="font-mono" style={{ color: 'var(--red-accent)', fontWeight: 700 }}>{simConflict}</strong>
                            </div>
                            <input
                                type="range"
                                min="0.0"
                                max="1.0"
                                step="0.05"
                                value={simConflict}
                                onChange={(e) => setSimConflict(parseFloat(e.target.value))}
                                style={{ width: '100%', accentColor: 'var(--red-accent)' }}
                            />
                        </div>
                    </div>

                    {/* Result Output Card */}
                    <div style={{
                        padding: '1.35rem',
                        backgroundColor: 'var(--elevated)',
                        borderRadius: '12px',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.85rem'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Simulated Risk:</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                <span className="font-mono" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#010101' }}>{currentSimScore}/100</span>
                                <RiskBadge category={currentSimCategory} size="sm" />
                            </div>
                        </div>

                        <div style={{
                            padding: '0.95rem',
                            backgroundColor: '#FFFFFF',
                            border: '1px solid var(--border)',
                            borderLeft: '4px solid var(--red-accent)',
                            borderRadius: '8px',
                            fontSize: '0.84rem',
                            lineHeight: 1.55,
                            color: 'var(--text-primary)'
                        }}>
                            {currentSimScore >= 70 ? (
                                <>
                                    <strong style={{ color: 'var(--red-accent)' }}>Generated Counterfactual: </strong>
                                    The risk score ({currentSimScore}) would fall below the HIGH threshold to 69 (MODERATE) if crowd density decreased from {simDensity} to {targetDensity} ppl/MP (-{requiredDensityDrop} ppl/MP), assuming movement speed and turbulence remained unchanged.
                                </>
                            ) : (
                                <>
                                    <strong style={{ color: 'var(--risk-low)' }}>Condition Normal: </strong>
                                    The simulated crowd parameters are currently within non-critical operational thresholds.
                                </>
                            )}
                        </div>

                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                            Disclaimer: Counterfactual explanations are mathematical model inversions based on observable feature weights, not emergency intervention directives.
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
