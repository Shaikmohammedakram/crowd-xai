import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export default function Toast({
    message,
    type = 'success',
    duration = 4000,
    onClose
}) {
    useEffect(() => {
        if (!duration || !onClose) return;
        const timer = setTimeout(onClose, duration);
        return () => clearTimeout(timer);
    }, [duration, onClose]);

    if (!message) return null;

    const getStyles = () => {
        switch (type) {
            case 'danger':
            case 'error':
            case 'critical':
                return {
                    icon: AlertTriangle,
                    color: 'var(--risk-critical)',
                    bg: 'rgba(239, 68, 68, 0.14)',
                    border: 'var(--risk-critical-border)'
                };
            case 'warning':
                return {
                    icon: AlertTriangle,
                    color: 'var(--risk-moderate)',
                    bg: 'rgba(245, 158, 11, 0.14)',
                    border: 'var(--risk-moderate-border)'
                };
            case 'info':
                return {
                    icon: Info,
                    color: 'var(--cyan)',
                    bg: 'var(--cyan-dim)',
                    border: 'rgba(34, 211, 238, 0.3)'
                };
            case 'success':
            default:
                return {
                    icon: CheckCircle2,
                    color: 'var(--risk-low)',
                    bg: 'rgba(16, 185, 129, 0.14)',
                    border: 'var(--risk-low-border)'
                };
        }
    };

    const s = getStyles();
    const Icon = s.icon;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: -24, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.95 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                style={{
                    position: 'fixed',
                    top: '20px',
                    right: '24px',
                    zIndex: 10000,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '0.75rem 1.15rem',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(13, 20, 36, 0.92)',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    border: `1px solid ${s.border}`,
                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5), 0 0 16px rgba(0, 0, 0, 0.2)',
                    color: '#fff',
                    fontSize: '0.85rem',
                    maxWidth: '420px'
                }}
            >
                <div style={{ color: s.color, display: 'flex', alignItems: 'center' }}>
                    <Icon size={18} />
                </div>

                <span style={{ flexGrow: 1, lineHeight: 1.4 }}>
                    {message}
                </span>

                {onClose && (
                    <button
                        onClick={onClose}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                            padding: '2px',
                            display: 'flex',
                            alignItems: 'center'
                        }}
                    >
                        <X size={14} />
                    </button>
                )}
            </motion.div>
        </AnimatePresence>
    );
}
