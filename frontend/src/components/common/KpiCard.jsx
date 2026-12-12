import React from 'react';
import { motion } from 'framer-motion';

export default function KpiCard({
    title,
    value,
    unit = '',
    icon: Icon,
    badge,
    trend,
    history = [],
    color = 'var(--cyan)',
    subtext
}) {
    const formattedValue = typeof value === 'number'
        ? Number.isInteger(value) ? value.toLocaleString() : value.toFixed(1)
        : (value ?? '--');

    return (
        <motion.div
            className="glass-card"
            whileHover={{ y: -3, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } }}
            style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '1.2rem',
                minHeight: '120px',
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            {/* Top row: Title + Icon */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {title}
                </span>

                {Icon && (
                    <div
                        style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            backgroundColor: 'rgba(255, 255, 255, 0.04)',
                            border: '1px solid var(--border)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color,
                            flexShrink: 0
                        }}
                    >
                        <Icon size={18} />
                    </div>
                )}
            </div>

            {/* Middle: Big Metric Number */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', margin: '0.2rem 0' }}>
                <motion.span
                    key={String(value)}
                    initial={{ opacity: 0.6, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: [0.25, 1, 0.5, 1] }}
                    className="font-mono"
                    style={{
                        fontSize: '1.85rem',
                        fontWeight: 800,
                        color: 'var(--text-primary)',
                        lineHeight: 1
                    }}
                >
                    {formattedValue}
                </motion.span>
                {unit && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                        {unit}
                    </span>
                )}
            </div>

            {/* Bottom Row: Badge / Subtext / Sparkline */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', minHeight: '22px' }}>
                {badge ? (
                    <div>{badge}</div>
                ) : subtext ? (
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                        {subtext}
                    </span>
                ) : (
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        Telemetry active
                    </span>
                )}

                {/* Optional mini SVG sparkline if history is provided */}
                {history && history.length > 2 && (
                    <svg width="60" height="18" style={{ overflow: 'visible' }}>
                        <polyline
                            className="sparkline-live"
                            fill="none"
                            stroke={color}
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={history
                                .slice(-10)
                                .map((pt, i, arr) => {
                                    const val = typeof pt === 'number' ? pt : pt.score || 0;
                                    const max = Math.max(...arr.map((p) => (typeof p === 'number' ? p : p.score || 0)), 1);
                                    const x = (i / (arr.length - 1)) * 60;
                                    const y = 16 - (val / max) * 14;
                                    return `${x},${y}`;
                                })
                                .join(' ')}
                        />
                    </svg>
                )}
            </div>
        </motion.div>
    );
}
