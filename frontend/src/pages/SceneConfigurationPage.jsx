import React, { useState, useEffect } from 'react';
import {
    Sliders,
    Plus,
    Save,
    RotateCcw,
    CheckCircle2,
    Shield,
    MapPin,
    AlertCircle
} from 'lucide-react';
import { getScenes, createScene, updateScene } from '../services/api';

export default function SceneConfigurationPage() {
    const [scenes, setScenes] = useState([]);
    const [activeSceneId, setActiveSceneId] = useState('public_plaza');
    const [selectedScene, setSelectedScene] = useState(null);
    const [saveStatus, setSaveStatus] = useState('');

    // Load scenes on mount
    useEffect(() => {
        loadScenes();
    }, []);

    const loadScenes = async () => {
        try {
            const data = await getScenes();
            setScenes(data);
            const initial = data.find((s) => (s.id || s.scene_type) === activeSceneId) || data[0];
            setSelectedScene(initial);
        } catch (err) {
            console.error('Failed to load scenes:', err);
        }
    };

    const handleSelectScene = (scene) => {
        setActiveSceneId(scene.id || scene.scene_type);
        setSelectedScene(scene);
        setSaveStatus('');
    };

    const handleThresholdChange = (key, val) => {
        if (!selectedScene) return;
        setSelectedScene({
            ...selectedScene,
            [key]: parseFloat(val)
        });
    };

    const handleSave = async () => {
        if (!selectedScene) return;
        try {
            const id = selectedScene.id || selectedScene.scene_type;
            await updateScene(id, selectedScene);
            setSaveStatus('Scene configuration updated successfully.');
            setTimeout(() => setSaveStatus(''), 3000);
        } catch (err) {
            setSaveStatus('Failed to update scene.');
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '1400px', margin: '0 auto' }}>
            <div>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: '0 0 4px 0', color: '#010101', letterSpacing: '-0.025em' }}>
                    Scene Context & Baseline Configuration
                </h1>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    Context-aware environment profiles, baseline observation statistics, and custom zone risk thresholds.
                </p>
            </div>

            {saveStatus && (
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
                    <CheckCircle2 size={16} /> {saveStatus}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 340px) 1fr', gap: '1.5rem' }}>
                {/* Left: Scenes List */}
                <div className="panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#010101' }}>Monitored Environments</h3>
                    <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Select a scene profile to configure its baseline and adaptive risk parameters:
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                        {scenes.map((sc) => {
                            const isCurrent = (sc.id || sc.scene_type) === (selectedScene?.id || selectedScene?.scene_type);
                            return (
                                <button
                                    key={sc.id || sc.scene_type}
                                    onClick={() => handleSelectScene(sc)}
                                    style={{
                                        padding: '0.85rem',
                                        borderRadius: '8px',
                                        backgroundColor: isCurrent ? '#FFFFFF' : 'var(--elevated)',
                                        border: isCurrent ? '1px solid var(--border)' : '1px solid var(--border)',
                                        borderLeft: isCurrent ? '3px solid var(--red-accent)' : '3px solid transparent',
                                        boxShadow: isCurrent ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                                        color: '#010101',
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '2px',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <span style={{ fontWeight: 700, fontSize: '0.88rem', color: isCurrent ? '#010101' : 'var(--text-primary)' }}>{sc.name}</span>
                                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                        Baseline Density: {sc.baseline_density} ppl/MP
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Right: Selected Scene Configuration Editor */}
                {selectedScene ? (
                    <div className="panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div>
                            <h2 style={{ margin: '0 0 4px 0', fontSize: '1.25rem', fontWeight: 800, color: '#010101', letterSpacing: '-0.02em' }}>
                                {selectedScene.name}
                            </h2>
                            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                                {selectedScene.description || 'Configured monitoring profile with established baselines.'}
                            </p>
                        </div>

                        {/* Baseline Statistics Table */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                            gap: '1rem',
                            backgroundColor: 'var(--elevated)',
                            padding: '1.1rem',
                            borderRadius: '10px',
                            border: '1px solid var(--border)'
                        }}>
                            <div>
                                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Baseline Density (Mean)</span>
                                <div className="font-mono" style={{ fontSize: '1.3rem', fontWeight: 800, color: '#010101', marginTop: '2px' }}>
                                    {selectedScene.baseline_density} <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-muted)' }}>ppl/MP</span>
                                </div>
                            </div>
                            <div>
                                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Baseline Motion (Mean)</span>
                                <div className="font-mono" style={{ fontSize: '1.3rem', fontWeight: 800, color: '#010101', marginTop: '2px' }}>
                                    {selectedScene.baseline_motion} <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-muted)' }}>mag</span>
                                </div>
                            </div>
                            <div>
                                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Adaptive Tolerance</span>
                                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--risk-low)', marginTop: '2px' }}>
                                    Normal
                                </div>
                            </div>
                        </div>

                        {/* Threshold Configuration Sliders */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                            <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#010101' }}>Risk Category Cutoff Thresholds</h3>

                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px' }}>
                                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Low to Moderate Threshold:</span>
                                    <strong className="font-mono" style={{ color: 'var(--risk-moderate)', fontWeight: 700 }}>{selectedScene.low_threshold} ppl/MP</strong>
                                </div>
                                <input
                                    type="range"
                                    min="4"
                                    max="30"
                                    step="1"
                                    value={selectedScene.low_threshold}
                                    onChange={(e) => handleThresholdChange('low_threshold', e.target.value)}
                                    style={{ width: '100%', accentColor: 'var(--risk-moderate)' }}
                                />
                            </div>

                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px' }}>
                                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Moderate to High Threshold:</span>
                                    <strong className="font-mono" style={{ color: 'var(--risk-high)', fontWeight: 700 }}>{selectedScene.medium_threshold} ppl/MP</strong>
                                </div>
                                <input
                                    type="range"
                                    min="12"
                                    max="50"
                                    step="1"
                                    value={selectedScene.medium_threshold}
                                    onChange={(e) => handleThresholdChange('medium_threshold', e.target.value)}
                                    style={{ width: '100%', accentColor: 'var(--risk-high)' }}
                                />
                            </div>

                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px' }}>
                                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>High to Critical Threshold:</span>
                                    <strong className="font-mono" style={{ color: 'var(--red-accent)', fontWeight: 700 }}>{selectedScene.high_threshold} ppl/MP</strong>
                                </div>
                                <input
                                    type="range"
                                    min="25"
                                    max="80"
                                    step="1"
                                    value={selectedScene.high_threshold}
                                    onChange={(e) => handleThresholdChange('high_threshold', e.target.value)}
                                    style={{ width: '100%', accentColor: 'var(--red-accent)' }}
                                />
                            </div>
                        </div>

                        {/* Configured Monitoring Zones */}
                        <div>
                            <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '0.95rem', fontWeight: 700, color: '#010101' }}>Configured Spatial Zones</h3>
                            {selectedScene.zones && selectedScene.zones.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    {selectedScene.zones.map((z, idx) => (
                                        <div key={z.id || idx} style={{
                                            padding: '0.75rem 1rem',
                                            backgroundColor: 'var(--elevated)',
                                            borderRadius: '8px',
                                            border: '1px solid var(--border)',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center'
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <MapPin size={16} color="var(--red-accent)" />
                                                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#010101' }}>{z.name}</span>
                                            </div>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                Risk Multiplier: <strong style={{ color: '#010101' }}>{z.risk_multiplier || 1.0}x</strong>
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                                    Whole frame monitored uniformly without specific sub-zones.
                                </span>
                            )}
                        </div>

                        {/* Save Button */}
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
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    fontSize: '0.88rem',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                                }}
                            >
                                <Save size={16} /> Save Scene Settings
                            </button>
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
}
