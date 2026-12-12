import React, { useState, useEffect, useCallback } from 'react';
import {
    Users,
    Activity,
    ShieldAlert,
    TrendingUp,
    Sparkles,
    AlertTriangle,
    Sliders,
    HelpCircle,
    CheckCircle2,
    Eye,
    Maximize2
} from 'lucide-react';
import RealVideoPlayer from '../components/RealVideoPlayer';
import {
    KpiCard,
    RiskBadge,
    ReliabilityChip,
    FactorBar,
    CounterfactualCard
} from '../components/common';
import {
    getScenes,
    getAlerts,
    acknowledgeAlert
} from '../services/api';

export default function VideoAnalysis() {
    const [telemetry, setTelemetry] = useState(null);
    const [scenes, setScenes] = useState([]);
    const [selectedScene, setSelectedScene] = useState('public_plaza');
    const [alerts, setAlerts] = useState([]);
    const [confThreshold, setConfThreshold] = useState(0.45);
    const [privacyBlur, setPrivacyBlur] = useState(false);
    const [riskHistory, setRiskHistory] = useState([]);

    // Load available scenes and alerts
    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const s = await getScenes();
                setScenes(s);
                const a = await getAlerts(10);
                setAlerts(Array.isArray(a) ? a : (a?.alerts || []));
            } catch (err) {
                console.warn('Initial data load error:', err);
            }
        };
        loadInitialData();
    }, []);

    // Telemetry callback from the Real Video Player
    const handleTelemetry = useCallback((data) => {
        setTelemetry(data);
        if (data.risk_score !== undefined) {
            setRiskHistory((prev) => [...prev.slice(-30), {
                time: new Date().toLocaleTimeString(),
                score: data.risk_score,
                category: data.risk_category
            }]);
        }
    }, []);

    // Acknowledge single alert
    const handleAck = async (alertId) => {
        try {
            await acknowledgeAlert(alertId);
            setAlerts((prev) => prev.map((a) => a.id === alertId ? { ...a, acknowledged: 1 } : a));
        } catch (err) {
            console.error(err);
        }
    };

    // Derived metric values
    const peopleCount = telemetry?.people_count ?? 0;
    const densityScore = telemetry?.density_score ?? 0.0;
    const densityLevel = telemetry?.density_level ?? 'LOW';
    const motionScore = telemetry?.motion_score ?? 0.0;
    const motionLevel = telemetry?.motion_level ?? 'LOW';
    const riskScore = telemetry?.risk_score ?? 0.0;
    const riskCategory = telemetry?.risk_category ?? 'LOW';
    const reliabilityScore = telemetry?.reliability_score ?? 100.0;
    const explanation = telemetry?.explanation ?? null;
    const contributions = telemetry?.contributions ?? { density: 0, motion: 0, turbulence: 0, conflict: 0, surge: 0 };
    const counterfactual = explanation?.counterfactual ?? null;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '1600px', margin: '0 auto' }}>
            {/* Header & Scene Selector */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: '0 0 4px 0', color: '#010101', letterSpacing: '-0.025em' }}>
                        Context-Aware Crowd Risk Detection
                    </h1>
                    <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                        Real-time observable crowd density, optical flow, uncertainty quantification, and Explainable AI.
                    </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                        Scene Profile:
                    </label>
                    <select
                        value={selectedScene}
                        onChange={(e) => setSelectedScene(e.target.value)}
                        style={{
                            padding: '0.5rem 0.85rem',
                            backgroundColor: '#FFFFFF',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            color: '#010101',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                            outline: 'none'
                        }}
                    >
                        {scenes.map((sc) => (
                            <option key={sc.id || sc.scene_type} value={sc.id || sc.scene_type}>
                                {sc.name}
                            </option>
                        ))}
                    </select>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', cursor: 'pointer', color: 'var(--text-secondary)', fontWeight: 500, marginLeft: '0.25rem' }}>
                        <input
                            type="checkbox"
                            checked={privacyBlur}
                            onChange={(e) => setPrivacyBlur(e.target.checked)}
                            style={{ accentColor: 'var(--red-accent)' }}
                        />
                        Privacy Head Blur
                    </label>
                </div>
            </div>

            {/* LIVE METRIC CARDS ROW */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: '1rem'
            }}>
                {/* 1. People Detected */}
                <KpiCard
                    title="People Detected"
                    value={peopleCount}
                    icon={Users}
                    color="var(--cyan)"
                    subtext="YOLOv8 ByteTrack active"
                />

                {/* 2. Crowd Density */}
                <KpiCard
                    title="Crowd Density"
                    value={densityScore}
                    unit="ppl/MP"
                    icon={Activity}
                    color="var(--indigo)"
                    badge={
                        <span style={{
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            backgroundColor: 'rgba(79, 70, 229, 0.08)',
                            color: 'var(--indigo)',
                            border: '1px solid rgba(79, 70, 229, 0.2)'
                        }}>
                            {densityLevel} DENSITY
                        </span>
                    }
                />

                {/* 3. Motion Index */}
                <KpiCard
                    title="Optical Flow Velocity"
                    value={motionScore}
                    unit="px/f"
                    icon={TrendingUp}
                    color="var(--risk-low)"
                    badge={
                        <span style={{
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            backgroundColor: 'rgba(5, 150, 105, 0.08)',
                            color: 'var(--risk-low)',
                            border: '1px solid rgba(5, 150, 105, 0.2)'
                        }}>
                            {motionLevel} VELOCITY
                        </span>
                    }
                />

                {/* 4. Composite Risk Score */}
                <KpiCard
                    title="Composite Risk Score"
                    value={riskScore}
                    unit="/ 100"
                    icon={ShieldAlert}
                    color="var(--red-accent)"
                    badge={<RiskBadge category={riskCategory} size="sm" />}
                />

                {/* 5. Heuristic Reliability */}
                <KpiCard
                    title="Estimate Reliability"
                    value={reliabilityScore}
                    unit="%"
                    icon={HelpCircle}
                    color="var(--cyan)"
                    badge={<ReliabilityChip score={reliabilityScore} size="sm" />}
                />
            </div>

            {/* MAIN 2-COLUMN SECTION: VIDEO PLAYER & REAL-TIME EXPLAINABILITY */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 1fr)',
                gap: '1.5rem',
                alignItems: 'start'
            }}>
                {/* Left Column: Real Video Player */}
                <div>
                    <RealVideoPlayer
                        onTelemetryUpdate={handleTelemetry}
                        activeScene={selectedScene}
                        confThreshold={confThreshold}
                        privacyBlur={privacyBlur}
                    />

                    {/* Zone Breakdown Table if available */}
                    {telemetry?.zone_breakdown && telemetry.zone_breakdown.length > 0 && (
                        <div className="panel" style={{ marginTop: '1rem', padding: '1.25rem' }}>
                            <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.92rem', fontWeight: 700, color: '#010101' }}>
                                Monitored Spatial Zones
                            </h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                                {telemetry.zone_breakdown.map((z) => (
                                    <div key={z.zone_id} style={{
                                        padding: '0.75rem',
                                        backgroundColor: 'var(--elevated)',
                                        borderRadius: '8px',
                                        border: '1px solid var(--border)'
                                    }}>
                                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#010101' }}>{z.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                            People: <strong style={{ color: '#010101' }}>{z.people_count}</strong> | Density: <strong style={{ color: '#010101' }}>{z.density_score}</strong> ppl/MP
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: Explainable AI & Counterfactual Panel */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {/* Explainability Card */}
                    <div className="panel" style={{ padding: '1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                            <Sparkles size={18} color="var(--red-accent)" />
                            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#010101' }}>
                                Grounded Explainable AI (XAI)
                            </h3>
                        </div>

                        <p style={{
                            fontSize: '0.85rem',
                            color: 'var(--text-primary)',
                            backgroundColor: 'var(--elevated)',
                            padding: '0.85rem',
                            borderRadius: '8px',
                            border: '1px solid var(--border)',
                            lineHeight: 1.55,
                            margin: '0 0 1rem 0'
                        }}>
                            {explanation ? explanation.explanation_text : "Standby — Start video analysis to generate real-time observable feature explanations."}
                        </p>

                        {/* Feature Attribution Breakdown Progress Bars */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                Feature Attribution Weights
                            </div>

                            <FactorBar
                                label="Crowd Density"
                                points={contributions.density}
                                maxPoints={35}
                                color="var(--indigo)"
                                description="Spatial headcount relative to baseline"
                            />
                            <FactorBar
                                label="Optical Flow Velocity"
                                points={contributions.motion}
                                maxPoints={25}
                                color="var(--risk-low)"
                                description="Farneback pixel displacement vector magnitude"
                            />
                            <FactorBar
                                label="Motion Turbulence"
                                points={contributions.turbulence}
                                maxPoints={15}
                                color="var(--risk-moderate)"
                                description="Directional chaos / angular standard deviation"
                            />
                            <FactorBar
                                label="Opposing Flow Conflicts"
                                points={contributions.conflict}
                                maxPoints={15}
                                color="var(--red-accent)"
                                description="Counter-directional head-on vectors at chokepoint"
                            />
                            <FactorBar
                                label="Temporal Surge Rate"
                                points={contributions.surge}
                                maxPoints={10}
                                color="var(--cyan)"
                                description="Second-order derivative acceleration in density"
                            />
                        </div>
                    </div>

                    {/* Counterfactual Explanation Card */}
                    <div className="panel" style={{ padding: '1.25rem', borderLeft: '4px solid var(--red-accent)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.65rem' }}>
                            <Sliders size={18} color="var(--red-accent)" />
                            <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#010101' }}>
                                Mathematical Counterfactual Explanation
                            </h3>
                        </div>

                        {counterfactual ? (
                            <CounterfactualCard
                                counterfactual={counterfactual}
                                currentScore={riskScore}
                                category={riskCategory}
                            />
                        ) : (
                            <div style={{
                                padding: '0.85rem',
                                backgroundColor: 'var(--elevated)',
                                borderRadius: '8px',
                                border: '1px solid var(--border)',
                                fontSize: '0.82rem',
                                color: 'var(--text-secondary)',
                                lineHeight: 1.5
                            }}>
                                Counterfactual explanations solve the inverse risk formulation and trigger when risk reaches Moderate, High, or Critical thresholds.
                            </div>
                        )}
                    </div>

                    {/* Recent Risk Alerts Card */}
                    <div className="panel" style={{ padding: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <AlertTriangle size={18} color="var(--red-accent)" />
                                <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#010101' }}>
                                    Recent Active Alerts
                                </h3>
                            </div>
                            <span style={{
                                fontSize: '0.72rem',
                                color: 'var(--red-accent)',
                                backgroundColor: 'rgba(234, 42, 16, 0.08)',
                                padding: '2px 8px',
                                borderRadius: '999px',
                                fontWeight: 700,
                                border: '1px solid rgba(234, 42, 16, 0.2)'
                            }}>
                                {alerts.filter((a) => !a.acknowledged).length} unacknowledged
                            </span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '220px', overflowY: 'auto' }}>
                            {alerts.length === 0 ? (
                                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                    No active alerts recorded. Normal operational conditions.
                                </span>
                            ) : (
                                alerts.slice(0, 4).map((al) => (
                                    <div key={al.id} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '0.65rem 0.85rem',
                                        backgroundColor: 'var(--elevated)',
                                        borderRadius: '8px',
                                        border: '1px solid var(--border)',
                                        borderLeft: `3px solid ${al.risk_level === 'CRITICAL' ? 'var(--red-accent)' : 'var(--risk-moderate)'}`
                                    }}>
                                        <div>
                                            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#010101' }}>
                                                [{al.risk_level}] {al.message}
                                            </div>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                                                {new Date(al.timestamp).toLocaleTimeString()}
                                            </div>
                                        </div>
                                        {!al.acknowledged && (
                                            <button
                                                onClick={() => handleAck(al.id)}
                                                style={{
                                                    padding: '0.3rem 0.65rem',
                                                    backgroundColor: '#FFFFFF',
                                                    border: '1px solid var(--border)',
                                                    borderRadius: '6px',
                                                    color: '#010101',
                                                    fontSize: '0.74rem',
                                                    fontWeight: 600,
                                                    cursor: 'pointer',
                                                    boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
                                                }}
                                            >
                                                Acknowledge
                                            </button>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
