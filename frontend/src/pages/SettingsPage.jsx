import React, { useState, useEffect } from 'react';
import {
    Settings,
    Cpu,
    Shield,
    Sliders,
    EyeOff,
    CheckCircle2,
    RefreshCw
} from 'lucide-react';
import { getSystemStatus } from '../services/api';

export default function SettingsPage() {
    const [confThreshold, setConfThreshold] = useState(0.45);
    const [sampleRate, setSampleRate] = useState(1);
    const [privacyBlur, setPrivacyBlur] = useState(false);
    const [maxDisappeared, setMaxDisappeared] = useState(15);
    const [sysStatus, setSysStatus] = useState(null);
    const [saveNotice, setSaveNotice] = useState('');

    useEffect(() => {
        fetchStatus();
    }, []);

    const fetchStatus = async () => {
        try {
            const data = await getSystemStatus();
            setSysStatus(data);
        } catch (err) {
            console.warn('System status error:', err);
        }
    };

    const handleSave = () => {
        setSaveNotice('Settings updated successfully.');
        setTimeout(() => setSaveNotice(''), 3000);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
            <div>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: '0 0 4px 0', color: '#010101', letterSpacing: '-0.025em' }}>
                    System Settings & Diagnostics
                </h1>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    Computer vision hyperparameters, privacy masking controls, and host hardware diagnostics.
                </p>
            </div>

            {saveNotice && (
                <div style={{
                    padding: '0.65rem 1rem',
                    backgroundColor: 'rgba(5, 150, 105, 0.1)',
                    border: '1px solid var(--risk-low-border)',
                    borderRadius: '8px',
                    color: 'var(--risk-low)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    <CheckCircle2 size={16} /> {saveNotice}
                </div>
            )}

            {/* Hardware Diagnostics Row */}
            <div className="panel" style={{ padding: '1.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <Cpu size={20} color="var(--red-accent)" />
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#010101', letterSpacing: '-0.02em' }}>Host Hardware Telemetry</h3>
                    </div>
                    <button
                        onClick={fetchStatus}
                        style={{
                            background: '#FFFFFF',
                            border: '1px solid var(--border)',
                            borderRadius: '6px',
                            padding: '0.35rem 0.75rem',
                            color: '#010101',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                        }}
                    >
                        <RefreshCw size={12} /> Refresh
                    </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div style={{ backgroundColor: 'var(--elevated)', border: '1px solid var(--border)', padding: '1rem', borderRadius: '10px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>CPU Utilization</span>
                        <div className="font-mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: '#010101', marginTop: '2px' }}>
                            {sysStatus ? `${sysStatus.cpu_usage_pct}%` : 'Calculating...'}
                        </div>
                    </div>

                    <div style={{ backgroundColor: 'var(--elevated)', border: '1px solid var(--border)', padding: '1rem', borderRadius: '10px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Memory Allocation</span>
                        <div className="font-mono" style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--cyan)', marginTop: '2px' }}>
                            {sysStatus ? `${sysStatus.memory_used_gb} / ${sysStatus.memory_total_gb} GB` : 'Loading...'}
                        </div>
                    </div>

                    <div style={{ backgroundColor: 'var(--elevated)', border: '1px solid var(--border)', padding: '1rem', borderRadius: '10px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Model Weights</span>
                        <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--risk-low)', marginTop: '4px' }}>
                            YOLOv8 Nano (COCO)
                        </div>
                    </div>
                </div>
            </div>

            {/* Inference Parameters */}
            <div className="panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#010101', letterSpacing: '-0.02em' }}>Computer Vision & Inference Tuning</h3>

                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '6px' }}>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Detection Confidence Threshold:</span>
                        <strong className="font-mono" style={{ color: 'var(--indigo)', fontWeight: 700 }}>{(confThreshold * 100).toFixed(0)}%</strong>
                    </div>
                    <input
                        type="range"
                        min="0.25"
                        max="0.85"
                        step="0.05"
                        value={confThreshold}
                        onChange={(e) => setConfThreshold(parseFloat(e.target.value))}
                        style={{ width: '100%', accentColor: 'var(--indigo)' }}
                    />
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        Lower values detect partially occluded persons; higher values avoid false detections.
                    </span>
                </div>

                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '6px' }}>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Frame Sampling Stride (N):</span>
                        <strong className="font-mono" style={{ color: 'var(--risk-low)', fontWeight: 700 }}>Every {sampleRate} Frame(s)</strong>
                    </div>
                    <input
                        type="range"
                        min="1"
                        max="5"
                        step="1"
                        value={sampleRate}
                        onChange={(e) => setSampleRate(parseInt(e.target.value))}
                        style={{ width: '100%', accentColor: 'var(--risk-low)' }}
                    />
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        Process every Nth frame to optimize CPU/GPU utilization during heavy live streams.
                    </span>
                </div>

                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '6px' }}>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Tracker Occlusion Persistence:</span>
                        <strong className="font-mono" style={{ color: 'var(--cyan)', fontWeight: 700 }}>{maxDisappeared} Frames</strong>
                    </div>
                    <input
                        type="range"
                        min="5"
                        max="30"
                        step="1"
                        value={maxDisappeared}
                        onChange={(e) => setMaxDisappeared(parseInt(e.target.value))}
                        style={{ width: '100%', accentColor: 'var(--cyan)' }}
                    />
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        Duration to maintain track ID during temporary occlusion.
                    </span>
                </div>

                {/* Privacy Safeguard */}
                <div style={{
                    padding: '1.1rem',
                    backgroundColor: 'var(--elevated)',
                    borderRadius: '10px',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <EyeOff size={22} color="var(--red-accent)" />
                        <div>
                            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#010101' }}>Privacy Anonymization Mode</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                Automatically applies Gaussian blur over detected heads/faces to protect public identity.
                            </div>
                        </div>
                    </div>
                    <input
                        type="checkbox"
                        checked={privacyBlur}
                        onChange={(e) => setPrivacyBlur(e.target.checked)}
                        style={{ width: '18px', height: '18px', accentColor: 'var(--red-accent)', cursor: 'pointer' }}
                    />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                    <button
                        onClick={handleSave}
                        style={{
                            padding: '0.6rem 1.4rem',
                            backgroundColor: '#010101',
                            color: '#FFFFFF',
                            fontWeight: 700,
                            borderRadius: '8px',
                            border: 'none',
                            fontSize: '0.88rem',
                            cursor: 'pointer',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                        }}
                    >
                        Save Configuration
                    </button>
                </div>
            </div>
        </div>
    );
}
