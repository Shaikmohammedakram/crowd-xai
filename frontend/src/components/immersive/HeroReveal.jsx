import React, { useState, useCallback } from 'react';
import ParticleText from './ParticleText';

/**
 * HeroReveal.jsx
 * Coordinates the full opening hero section:
 * - WebGL drifting smoke background (Frames 05-16)
 * - Particle-to-text assemble for headline and paragraph (Frames 07-11)
 * - Parallax drift of headline and paragraph at different speeds during scroll (Frames 13-15)
 * - Bottom-centre "Scroll" cue with thin vertical line appearing at Frame 12
 */
export default function HeroReveal({
    scrollProgress = 0,
    wipeComplete = false,
    onTextSettled
}) {
    const [textSettled, setTextSettled] = useState(false);

    const handleTextSettled = useCallback(() => {
        setTextSettled(true);
        if (onTextSettled) onTextSettled();
    }, [onTextSettled]);

    // Parallax values: headline and paragraph drift up at distinct speeds as visitor scrolls down into clouds
    const headlineParallax = -Math.min(350, scrollProgress * 1200);
    const paragraphParallax = -Math.min(450, scrollProgress * 1600);
    const heroOpacity = Math.max(0, 1 - scrollProgress * 16);

    return (
        <section
            id="intro"
            style={{
                position: 'relative',
                minHeight: '100vh',
                height: '100vh',
                width: '100vw',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                boxSizing: 'border-box',
                overflow: 'hidden',
                padding: 'clamp(5rem, 10vh, 7.5rem) clamp(1.5rem, 6vw, 5rem) clamp(4rem, 8vh, 6rem)',
                opacity: heroOpacity,
                pointerEvents: heroOpacity > 0.05 ? 'auto' : 'none',
                transition: 'opacity 0.12s linear'
            }}
        >
            {/* Particle Assemble & Parallax Hero Text */}
            <ParticleText
                startAssemble={wipeComplete}
                onSettled={handleTextSettled}
                headlineParallaxY={headlineParallax}
                paragraphParallaxY={paragraphParallax}
            />

            {/* Frame 12: Bottom-Centre "Scroll" Cue with Thin Animated Line */}
            <div
                className="scroll-cue-container"
                style={{
                    position: 'absolute',
                    bottom: '2.5rem',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px',
                    opacity: textSettled && scrollProgress < 0.015 ? 1 : 0,
                    transition: 'opacity 0.3s ease',
                    pointerEvents: 'none',
                    zIndex: 20
                }}
            >
                <div
                    style={{
                        width: '1px',
                        height: '24px',
                        backgroundColor: '#C4BFB6',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                >
                    <div
                        className="scroll-cue-pulse"
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '50%',
                            backgroundColor: '#EA2A10',
                            animation: 'scroll-line-drop 1.6s ease-in-out infinite'
                        }}
                    />
                </div>
                <span
                    style={{
                        fontSize: '0.72rem',
                        fontFamily: 'monospace',
                        letterSpacing: '0.12em',
                        color: '#75726D',
                        textTransform: 'uppercase',
                        fontWeight: 600
                    }}
                >
                    Scroll
                </span>
            </div>
        </section>
    );
}
