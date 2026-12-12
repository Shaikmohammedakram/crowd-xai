import React from 'react';
import { ArrowDownRight, Sparkles, Sliders } from 'lucide-react';

export default function CounterfactualCard({ counterfactual, currentScore, category }) {
    if (!counterfactual && !counterfactual?.text) {
        return (
            <div
                style={{
                    padding: '1rem',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    border: '1px dashed var(--border)',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    fontSize: '0.8rem'
                }}
            >
                Conditions currently within safe parameters. Counterfactual model idle.
            </div>
        );
    }

    const {
        statement,
        target_category = 'MODERATE',
        target_score = 69,
        delta_density,
        delta_motion,
        current_density,
        target_density
    } = counterfactual;

    const displayText = statement || counterfactual.text || (typeof counterfactual === 'string' ? counterfactual : null);

    return (
        <div
            style={{
                position: 'relative',
                padding: '1.1rem',
                borderRadius: '14px',
                backgroundColor: 'rgba(99, 102, 241, 0.06)',
                border: '1px solid rgba(99, 102, 241, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem'
            }}
        >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--indigo)' }}>
                    <Sparkles size={16} />
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Inverse Counterfactual Hypothesis
                    </span>
                </div>

                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.72rem',
                        color: 'var(--cyan)',
                        backgroundColor: 'var(--cyan-dim)',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        border: '1px solid rgba(34, 211, 238, 0.25)'
                    }}
                >
                    <ArrowDownRight size={14} />
                    <span>Target: {target_category} (≤{target_score})</span>
                </div>
            </div>

            {/* Statement */}
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-primary)', lineHeight: 1.55 }}>
                {displayText}
            </p>

            {/* Quick Metrics Chips if available */}
            {(delta_density != null || current_density != null) && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '2px' }}>
                    {current_density != null && target_density != null && (
                        <div
                            className="font-mono"
                            style={{
                                fontSize: '0.72rem',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                                border: '1px solid var(--border)',
                                color: 'var(--text-secondary)'
                            }}
                        >
                            Density: {current_density} → <strong style={{ color: 'var(--risk-low)' }}>{target_density} ppl/MP</strong>
                        </div>
                    )}
                    {delta_density != null && (
                        <div
                            className="font-mono"
                            style={{
                                fontSize: '0.72rem',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                                border: '1px solid var(--risk-low-border)',
                                color: 'var(--risk-low)'
                            }}
                        >
                            Δ: -{Math.abs(delta_density).toFixed(1)} ppl/MP
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
