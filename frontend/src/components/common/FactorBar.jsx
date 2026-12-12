import React from 'react';
import { motion } from 'framer-motion';

export default function FactorBar({
    label,
    points = 0,
    maxPoints = 35,
    color = 'var(--cyan)',
    description
}) {
    const pts = Math.max(0, Number(points) || 0);
    const percentage = Math.min(100, (pts / (maxPoints || 35)) * 100);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', width: '100%' }}>
            {/* Top row: Label + Points */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                    {label}
                </span>

                <span
                    className="font-mono"
                    style={{
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color,
                        backgroundColor: 'rgba(0, 0, 0, 0.04)',
                        padding: '2px 6px',
                        borderRadius: '6px',
                        border: '1px solid var(--border)'
                    }}
                >
                    +{pts.toFixed(1)} pts
                </span>
            </div>

            {/* Progress Bar Track */}
            <div
                style={{
                    width: '100%',
                    height: '6px',
                    backgroundColor: 'rgba(0, 0, 0, 0.08)',
                    borderRadius: '999px',
                    overflow: 'hidden',
                    position: 'relative'
                }}
            >
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.65, ease: [0.2, 0.6, 0.1, 1] }}
                    style={{
                        height: '100%',
                        borderRadius: '999px',
                        background: `linear-gradient(90deg, ${color}88 0%, ${color} 100%)`,
                        boxShadow: `0 0 10px ${color}66`
                    }}
                />
            </div>

            {description && (
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                    {description}
                </span>
            )}
        </div>
    );
}
