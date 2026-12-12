import React from 'react';

export default function LiveDot({ status = 'online', size = 8, pulsing = true, color }) {
    const getColor = () => {
        if (color) return color;
        switch (status) {
            case 'critical':
            case 'error':
                return 'var(--risk-critical)';
            case 'high':
            case 'warning':
                return 'var(--risk-high)';
            case 'moderate':
                return 'var(--risk-moderate)';
            case 'online':
            case 'low':
            case 'running':
            default:
                return 'var(--risk-low)';
        }
    };

    const dotColor = getColor();

    return (
        <span
            style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: size * 2,
                height: size * 2,
                verticalAlign: 'middle',
                flexShrink: 0
            }}
        >
            {pulsing && (
                <span
                    style={{
                        position: 'absolute',
                        width: size * 2,
                        height: size * 2,
                        borderRadius: '50%',
                        backgroundColor: dotColor,
                        opacity: 0.35,
                        animation: 'live-dot-ping 2s cubic-bezier(0.2, 0.6, 0.1, 1) infinite'
                    }}
                />
            )}
            <span
                style={{
                    position: 'relative',
                    width: size,
                    height: size,
                    borderRadius: '50%',
                    backgroundColor: dotColor,
                    boxShadow: `0 0 8px ${dotColor}`
                }}
            />
        </span>
    );
}
