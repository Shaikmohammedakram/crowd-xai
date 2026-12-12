import React, { useState, useEffect } from 'react';

/**
 * Loader.jsx
 * Faithfully reproduces Reference Frames 01 to 05 (0.0s to 1.8s):
 * - Flat warm-grey screen (#DFDAD0)
 * - Centered brand mark (Red dot + CROWD RISK XAI) with one-line description
 * - Bottom-left "Loading", bottom-right "%" counter climbing 0% to 100%
 * - Thin bottom progress bar along the very bottom edge
 * - Real asset loading tracking (fonts, document ready, min 1.6s duration)
 * - Exit: Logo fades, then bottom-to-top wipe curtain reveals the hero (1.8s to 2.1s)
 */
export default function Loader({ onLoaded, onWipeComplete }) {
    const [progress, setProgress] = useState(0);
    const [logoFading, setLogoFading] = useState(false);
    const [wipingUp, setWipingUp] = useState(false);
    const [isComplete, setIsComplete] = useState(false);

    useEffect(() => {
        let currentProgress = 0;
        const startTime = performance.now();
        const minDuration = 1600; // 1.6s minimum duration as requested

        // Real asset loading promises with safety timeout
        let fontLoaded = false;
        if (document.fonts) {
            document.fonts.ready.then(() => {
                fontLoaded = true;
            }).catch(() => {
                fontLoaded = true;
            });
        } else {
            fontLoaded = true;
        }

        // Guaranteed fallback so progress never stalls
        const fontTimeout = setTimeout(() => {
            fontLoaded = true;
        }, 1000);

        const interval = setInterval(() => {
            const elapsed = performance.now() - startTime;
            const timeRatio = Math.min(1, elapsed / minDuration);

            // Interpolate progress smoothly up to 100%
            const targetProgress = Math.min(
                100,
                Math.floor(timeRatio * (fontLoaded ? 100 : 88))
            );

            if (currentProgress < targetProgress) {
                currentProgress += Math.max(1, Math.floor((targetProgress - currentProgress) * 0.35));
                setProgress(currentProgress);
            }

            if (elapsed >= minDuration && fontLoaded && currentProgress >= 100) {
                clearInterval(interval);
                setProgress(100);

                // Notify parent that loading reached 100%
                if (onLoaded) onLoaded();

                // Frame 05-07 (1.8s): Fade out centered logo mark
                setTimeout(() => {
                    setLogoFading(true);
                }, 150);

                // Frame 05-07: Trigger bottom-up curtain wipe
                setTimeout(() => {
                    setWipingUp(true);
                }, 350);

                // Wipe finishes after 800ms
                setTimeout(() => {
                    setIsComplete(true);
                    if (onWipeComplete) onWipeComplete();
                }, 1150);
            }
        }, 24);

        return () => {
            clearInterval(interval);
            clearTimeout(fontTimeout);
        };
    }, [onLoaded, onWipeComplete]);

    if (isComplete) return null;

    return (
        <div
            className="loader-overlay"
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                backgroundColor: '#DFDAD0',
                zIndex: 99999,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '2.5rem clamp(1.5rem, 5vw, 4rem) 1.5rem',
                boxSizing: 'border-box',
                pointerEvents: wipingUp ? 'none' : 'all',
                clipPath: wipingUp ? 'inset(0 0 100% 0)' : 'inset(0 0 0% 0)',
                transition: wipingUp ? 'clip-path 0.78s cubic-bezier(0.76, 0, 0.24, 1)' : 'none'
            }}
        >
            {/* Top empty spacer for vertical balance */}
            <div style={{ height: '24px' }} />

            {/* Centered Logo Mark and Description (Frames 01-05) */}
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    maxWidth: '560px',
                    margin: '0 auto',
                    opacity: logoFading ? 0 : 1,
                    transform: logoFading ? 'scale(0.97)' : 'scale(1)',
                    transition: 'opacity 0.3s ease, transform 0.3s ease'
                }}
            >
                {/* Brand Logo Grid Icon */}
                <div style={{ marginBottom: '1.25rem' }}>
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
                        <rect x="1" y="1" width="5.5" height="5.5" rx="1.2" fill="#010101" />
                        <rect x="9.25" y="1" width="5.5" height="5.5" rx="1.2" fill="#010101" />
                        <rect x="17.5" y="1" width="5.5" height="5.5" rx="1.2" fill="#010101" />

                        <rect x="1" y="9.25" width="5.5" height="5.5" rx="1.2" fill="#EA2A10" />
                        <rect x="9.25" y="9.25" width="5.5" height="5.5" rx="1.2" fill="#010101" />
                        <rect x="17.5" y="9.25" width="5.5" height="5.5" rx="1.2" fill="#010101" />

                        <rect x="1" y="17.5" width="5.5" height="5.5" rx="1.2" fill="#010101" />
                        <rect x="9.25" y="17.5" width="5.5" height="5.5" rx="1.2" fill="#010101" />
                        <rect x="17.5" y="17.5" width="5.5" height="5.5" rx="1.2" fill="#010101" />
                    </svg>
                </div>

                <div
                    style={{
                        fontSize: '0.88rem',
                        fontWeight: 800,
                        letterSpacing: '0.14em',
                        color: '#010101',
                        textTransform: 'uppercase',
                        marginBottom: '0.75rem'
                    }}
                >
                    Crowd Risk XAI
                </div>

                {/* One-line description centered */}
                <p
                    style={{
                        fontSize: '0.85rem',
                        lineHeight: 1.5,
                        color: '#4A4742',
                        margin: 0,
                        maxWidth: '460px',
                        fontWeight: 400
                    }}
                >
                    Context-Aware Explainable AI Framework for Real-Time Crowd Risk Detection in Public Spaces
                </p>
            </div>

            {/* Bottom Bar: "Loading" at left, "%" counter at right (Frames 01-05) */}
            <div style={{ width: '100%', position: 'relative' }}>
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-end',
                        fontSize: '0.82rem',
                        fontFamily: 'monospace',
                        color: '#010101',
                        fontWeight: 600,
                        paddingBottom: '8px'
                    }}
                >
                    <span style={{ letterSpacing: '0.04em' }}>Loading</span>
                    <span style={{ letterSpacing: '0.04em' }}>{progress}%</span>
                </div>

                {/* Thin Progress Bar along the bottom edge (Frames 01-05) */}
                <div
                    style={{
                        position: 'absolute',
                        bottom: '-1.5rem',
                        left: '-clamp(1.5rem, 5vw, 4rem)',
                        right: '-clamp(1.5rem, 5vw, 4rem)',
                        height: '2px',
                        backgroundColor: 'rgba(0, 0, 0, 0.08)'
                    }}
                >
                    <div
                        style={{
                            height: '100%',
                            width: `${progress}%`,
                            backgroundColor: '#010101',
                            transition: 'width 0.08s linear'
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
