import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function EmptyState({
    title = 'No active feeds detected',
    message = 'Connect an authorized camera source or start a processing session to view live telemetry.',
    icon: Icon,
    actionLabel,
    onAction
}) {
    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '3.5rem 1.5rem',
                textAlign: 'center',
                borderRadius: 'var(--radius-card)',
                backgroundColor: 'rgba(13, 20, 36, 0.4)',
                border: '1px dashed var(--border)',
                minHeight: '260px'
            }}
        >
            {/* Animated Radar Graphic */}
            <div
                style={{
                    position: 'relative',
                    width: '64px',
                    height: '64px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1.25rem'
                }}
            >
                <div
                    style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        border: '1px solid rgba(34, 211, 238, 0.25)',
                        animation: 'live-dot-ping 3s cubic-bezier(0.2, 0.6, 0.1, 1) infinite'
                    }}
                />
                <div
                    style={{
                        position: 'absolute',
                        width: '70%',
                        height: '70%',
                        borderRadius: '50%',
                        border: '1px solid rgba(34, 211, 238, 0.4)',
                        backgroundColor: 'rgba(34, 211, 238, 0.05)'
                    }}
                />
                <div
                    style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: 'rgba(34, 211, 238, 0.12)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--cyan)'
                    }}
                >
                    {Icon ? <Icon size={20} /> : <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--cyan)' }} />}
                </div>
            </div>

            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.05rem', color: '#fff' }}>
                {title}
            </h3>

            <p style={{ margin: '0 0 1.5rem 0', fontSize: '0.82rem', color: 'var(--text-secondary)', maxWidth: '420px', lineHeight: 1.5 }}>
                {message}
            </p>

            {actionLabel && (
                <button
                    onClick={onAction}
                    className="btn-kinetic anim-arrow-out-in"
                >
                    <span>{actionLabel}</span>
                    <ArrowUpRight size={16} className="arrow-icon" />
                </button>
            )}
        </div>
    );
}
