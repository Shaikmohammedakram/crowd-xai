import React from 'react';
import LiveDot from './LiveDot';

export default function RiskBadge({ category = 'LOW', size = 'md', showDot = true }) {
    const norm = String(category || 'LOW').toUpperCase();

    const getStyles = () => {
        switch (norm) {
            case 'CRITICAL':
                return {
                    color: 'var(--risk-critical)',
                    bg: 'var(--risk-critical-bg)',
                    border: 'var(--risk-critical-border)',
                    glow: 'var(--risk-critical-glow)',
                    status: 'critical'
                };
            case 'HIGH':
                return {
                    color: 'var(--risk-high)',
                    bg: 'var(--risk-high-bg)',
                    border: 'var(--risk-high-border)',
                    glow: 'var(--risk-high-glow)',
                    status: 'high'
                };
            case 'MODERATE':
                return {
                    color: 'var(--risk-moderate)',
                    bg: 'var(--risk-moderate-bg)',
                    border: 'var(--risk-moderate-border)',
                    glow: 'var(--risk-moderate-glow)',
                    status: 'moderate'
                };
            case 'LOW':
            default:
                return {
                    color: 'var(--risk-low)',
                    bg: 'var(--risk-low-bg)',
                    border: 'var(--risk-low-border)',
                    glow: 'var(--risk-low-glow)',
                    status: 'low'
                };
        }
    };

    const s = getStyles();
    const isCritical = norm === 'CRITICAL';

    const padding = size === 'sm' ? '2px 8px' : size === 'lg' ? '6px 14px' : '4px 10px';
    const fontSize = size === 'sm' ? '0.7rem' : size === 'lg' ? '0.85rem' : '0.75rem';

    return (
        <span
            className={isCritical ? 'critical-pulsing' : ''}
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding,
                fontSize,
                fontWeight: 700,
                letterSpacing: '0.04em',
                borderRadius: '999px',
                backgroundColor: s.bg,
                color: s.color,
                border: `1px solid ${s.border}`,
                boxShadow: isCritical ? `0 0 14px ${s.glow}` : 'none',
                textTransform: 'uppercase',
                transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                whiteSpace: 'nowrap'
            }}
        >
            {showDot && <LiveDot status={s.status} size={size === 'sm' ? 6 : 7} pulsing={isCritical} />}
            <span>{norm}</span>
        </span>
    );
}
