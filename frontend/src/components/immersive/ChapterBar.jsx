import React from 'react';

/**
 * ChapterBar.jsx
 * Recreates Reference Frame 16:
 * Bottom chapter bar with section indicators and a live % readout on the right.
 * Chapters: Introduction / The Challenge / Detection / Tracking / Density / Explainability / Risk
 */
export default function ChapterBar({
    scrollProgress = 0,
    activeSection = 'intro',
    visible = false
}) {
    const chapters = [
        { id: 'intro', label: 'Introduction' },
        { id: 'overview', label: 'Overview' },
        { id: 'challenge', label: 'The Challenge' },
        { id: 'detection', label: 'Detection' },
        { id: 'density-motion', label: 'Tracking & Motion' },
        { id: 'context-assessment', label: 'Density Baseline' },
        { id: 'explainable-risk', label: 'Explainability' },
        { id: 'live-monitoring', label: 'Live Risk' }
    ];

    const currentPercent = Math.min(100, Math.max(0, Math.round(scrollProgress * 100)));

    const scrollTo = (id) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <div
            className="bottom-chapter-bar"
            style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                width: '100vw',
                height: '38px',
                zIndex: 9000,
                backgroundColor: 'rgba(249, 248, 243, 0.92)',
                backdropFilter: 'blur(10px)',
                borderTop: '1px solid #E0DBD3',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 clamp(1rem, 4vw, 3rem)',
                boxSizing: 'border-box',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(100%)',
                transition: 'opacity 0.4s ease, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                pointerEvents: visible ? 'all' : 'none'
            }}
        >
            {/* Chapters navigation */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(10px, 2.5vw, 24px)', overflowX: 'auto' }}>
                {chapters.map((ch, idx) => {
                    const isActive = activeSection === ch.id;
                    return (
                        <button
                            key={ch.id}
                            onClick={() => scrollTo(ch.id)}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '4px 0',
                                cursor: 'pointer',
                                fontSize: '0.74rem',
                                fontFamily: 'monospace',
                                fontWeight: isActive ? 700 : 500,
                                color: isActive ? '#010101' : '#75726D',
                                position: 'relative',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                textDecoration: 'none',
                                whiteSpace: 'nowrap',
                                transition: 'color 0.2s ease'
                            }}
                        >
                            <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>0{idx + 1}</span>
                            <span>{ch.label}</span>
                            {isActive && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        top: '-1px',
                                        left: 0,
                                        right: 0,
                                        height: '2px',
                                        backgroundColor: '#EA2A10'
                                    }}
                                />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Right-side scroll % readout (Frame 16) */}
            <div
                style={{
                    fontSize: '0.75rem',
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    color: '#010101',
                    letterSpacing: '0.05em',
                    paddingLeft: '1rem'
                }}
            >
                <span>{currentPercent}%</span>
            </div>
        </div>
    );
}
