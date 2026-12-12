import React from 'react';
import { ShieldCheck, AlertCircle } from 'lucide-react';

export default function ReliabilityChip({ score = 100, size = 'md' }) {
    const val = Number(score) || 0;

    let tier = 'HIGH';
    let color = 'var(--risk-low)';
    let bg = 'var(--risk-low-bg)';
    let border = 'var(--risk-low-border)';

    if (val < 60) {
        tier = 'DEGRADED';
        color = 'var(--risk-critical)';
        bg = 'var(--risk-critical-bg)';
        border = 'var(--risk-critical-border)';
    } else if (val < 80) {
        tier = 'MODERATE';
        color = 'var(--risk-moderate)';
        bg = 'var(--risk-moderate-bg)';
        border = 'var(--risk-moderate-border)';
    }

    const padding = size === 'sm' ? '3px 8px' : '4px 10px';
    const fontSize = size === 'sm' ? '0.7rem' : '0.78rem';

    return (
        <span
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding,
                fontSize,
                fontWeight: 600,
                borderRadius: '999px',
                backgroundColor: bg,
                color,
                border: `1px solid ${border}`,
                whiteSpace: 'nowrap'
            }}
        >
            {val >= 80 ? <ShieldCheck size={14} /> : <AlertCircle size={14} />}
            <span className="font-mono">{val.toFixed(1)}%</span>
            <span style={{ fontSize: '0.65rem', opacity: 0.85, textTransform: 'uppercase' }}>{tier}</span>
        </span>
    );
}
