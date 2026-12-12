import React from 'react';
import { motion } from 'framer-motion';
import RiskBadge from './RiskBadge';

export default function RiskGauge({
    score = 0,
    category = 'LOW',
    size = 180,
    showBadge = true,
    showHysteresis = true
}) {
    // Clamp score 0 to 100
    const clampedScore = Math.max(0, Math.min(100, Number(score) || 0));

    // Gauge geometry
    const strokeWidth = 12;
    const radius = (size - strokeWidth * 2) / 2;
    const circumference = Math.PI * radius; // Semicircle length
    const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

    // Color by category
    const getColor = (cat) => {
        const c = String(cat || 'LOW').toUpperCase();
        if (c === 'CRITICAL') return 'var(--risk-critical)';
        if (c === 'HIGH') return 'var(--risk-high)';
        if (c === 'MODERATE') return 'var(--risk-moderate)';
        return 'var(--risk-low)';
    };

    const activeColor = getColor(category);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
            <div style={{ position: 'relative', width: size, height: size / 2 + 25 }}>
                <svg
                    width={size}
                    height={size / 2 + 10}
                    viewBox={`0 0 ${size} ${size / 2 + 10}`}
                    style={{ overflow: 'visible' }}
                >
                    <defs>
                        {/* Glow filter */}
                        <filter id={`gauge-glow-${category}`} x="-20%" y="-20%" width="140%" height="140%">
                            <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor={activeColor} floodOpacity="0.65" />
                        </filter>

                        {/* Arc Gradient */}
                        <linearGradient id="gauge-bg-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="var(--risk-low)" stopOpacity="0.2" />
                            <stop offset="40%" stopColor="var(--risk-moderate)" stopOpacity="0.2" />
                            <stop offset="70%" stopColor="var(--risk-high)" stopOpacity="0.2" />
                            <stop offset="100%" stopColor="var(--risk-critical)" stopOpacity="0.2" />
                        </linearGradient>
                    </defs>

                    {/* Background Semicircle Track */}
                    <path
                        d={`M ${strokeWidth} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth} ${size / 2}`}
                        fill="none"
                        stroke="var(--border)"
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                    />

                    {/* Semicircle Threshold Color Bands */}
                    <path
                        d={`M ${strokeWidth} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth} ${size / 2}`}
                        fill="none"
                        stroke="url(#gauge-bg-gradient)"
                        strokeWidth={strokeWidth - 4}
                        strokeLinecap="round"
                    />

                    {/* Hysteresis Damping Zone (±3 pts around boundaries 40, 70, 85) */}
                    {showHysteresis && (
                        <>
                            {/* Moderate 40 boundary */}
                            <circle
                                cx={size / 2 + radius * Math.cos(Math.PI * (1 - 0.40))}
                                cy={size / 2 - radius * Math.sin(Math.PI * (1 - 0.40))}
                                r="3"
                                fill="var(--risk-moderate)"
                                opacity="0.6"
                            />
                            {/* High 70 boundary */}
                            <circle
                                cx={size / 2 + radius * Math.cos(Math.PI * (1 - 0.70))}
                                cy={size / 2 - radius * Math.sin(Math.PI * (1 - 0.70))}
                                r="3"
                                fill="var(--risk-high)"
                                opacity="0.6"
                            />
                            {/* Critical 85 boundary */}
                            <circle
                                cx={size / 2 + radius * Math.cos(Math.PI * (1 - 0.85))}
                                cy={size / 2 - radius * Math.sin(Math.PI * (1 - 0.85))}
                                r="3"
                                fill="var(--risk-critical)"
                                opacity="0.6"
                            />
                        </>
                    )}

                    {/* Animated Active Foreground Arc with Spring physics */}
                    <motion.path
                        d={`M ${strokeWidth} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth} ${size / 2}`}
                        fill="none"
                        stroke={activeColor}
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset }}
                        transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                        filter={`url(#gauge-glow-${category})`}
                    />
                </svg>

                {/* Score in Center */}
                <div
                    style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '2px' }}>
                        <span
                            className="font-mono"
                            style={{
                                fontSize: size > 160 ? '2.1rem' : '1.6rem',
                                fontWeight: 800,
                                color: 'var(--text-primary)',
                                lineHeight: 1
                            }}
                        >
                            {clampedScore.toFixed(0)}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                            /100
                        </span>
                    </div>
                </div>
            </div>

            {/* Category Badge & Hysteresis Label */}
            {showBadge && (
                <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                    <RiskBadge category={category} size="md" />
                    {showHysteresis && (
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                            Hysteresis Damped
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
