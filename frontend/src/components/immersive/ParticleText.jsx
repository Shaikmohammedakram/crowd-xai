import React, { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';

/**
 * ParticleText.jsx
 * Recreates Reference Frames 07 to 11 (2.1s to 2.7s):
 * - Headline & paragraph start as a tiny clustered particle group in the center of the screen
 * - Fly outward and settle into their final right-of-centre position (approx 0.62s)
 * - Headline features large light-weight typography with soft gradient fade on trailing words
 * - Paragraph resolves smoothly right after the headline
 * - Bulletproof against freezing / "buffering":
 *     1. Never uses destructive box-drawing glyphs (no █ or ┼)
 *     2. Runs once via ref guard (hasAnimatedRef) so scroll events never re-trigger or scramble text
 *     3. Guaranteed restore to clean legible characters on timeline completion and cleanup
 */
export default function ParticleText({
    startAssemble = false,
    onSettled,
    headlineParallaxY = 0,
    paragraphParallaxY = 0
}) {
    const containerRef = useRef(null);
    const headlineRef = useRef(null);
    const paragraphRef = useRef(null);
    const [hasSettled, setHasSettled] = useState(false);

    // Ref to ensure animation runs strictly once and never resets on scroll/re-render
    const hasAnimatedRef = useRef(false);
    const onSettledRef = useRef(onSettled);
    useEffect(() => {
        onSettledRef.current = onSettled;
    }, [onSettled]);

    // Headline broken into words/characters with soft gradient on trailing words
    const headlineWords = [
        { text: 'Understanding', fade: false },
        { text: 'Crowd', fade: false },
        { text: 'Risk', fade: false },
        { text: 'Before', fade: true },
        { text: 'It', fade: true },
        { text: 'Escalates', fade: true }
    ];

    const paragraphText = "An explainable computer vision framework engineered for real-time observable crowd safety risk estimation. By observing spatial density baselines, directional optical flow, and velocity entropy, the system detects emergent hazards before physical crush occurs.";

    useEffect(() => {
        if (!startAssemble || hasAnimatedRef.current) return;
        hasAnimatedRef.current = true;

        const charElements = headlineRef.current ? headlineRef.current.querySelectorAll('.glyph-char') : [];
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const isMobile = window.innerWidth <= 768;

        if (prefersReducedMotion || isMobile) {
            gsap.to([headlineRef.current, paragraphRef.current], {
                opacity: 1,
                y: 0,
                duration: 0.55,
                stagger: 0.12,
                ease: 'power2.out',
                onComplete: () => {
                    setHasSettled(true);
                    if (onSettledRef.current) onSettledRef.current();
                }
            });
            return;
        }

        // Calculate center cluster offsets for all characters
        const centerX = window.innerWidth * 0.5;
        const centerY = window.innerHeight * 0.5;

        // Clean alphanumeric characters for subtle high-tech reveal (same metrics, no giant blocks)
        const scrambleAlphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

        // Set initial scatter state in center of screen
        charElements.forEach((el) => {
            const rect = el.getBoundingClientRect();
            const elCenterX = rect.left + rect.width / 2;
            const elCenterY = rect.top + rect.height / 2;

            const dx = centerX - elCenterX + (Math.random() - 0.5) * 70;
            const dy = centerY - elCenterY + (Math.random() - 0.5) * 50;

            gsap.set(el, {
                x: dx,
                y: dy,
                scale: 0.18 + Math.random() * 0.12,
                opacity: 0,
                filter: 'blur(7px)',
                rotation: (Math.random() - 0.5) * 14
            });
        });

        if (paragraphRef.current) {
            gsap.set(paragraphRef.current, {
                x: 0,
                y: 24,
                opacity: 0,
                filter: 'blur(4px)'
            });
        }

        // Active timers for any character shimmer
        const activeTimers = [];

        // Main assemble timeline (duration ~0.62s)
        const tl = gsap.timeline({
            onComplete: () => {
                // Guaranteed safety: unconditionally restore original character content and clear transforms
                activeTimers.forEach(clearTimeout);
                charElements.forEach((el) => {
                    const orig = el.getAttribute('data-char');
                    if (orig) el.textContent = orig;
                    gsap.set(el, {
                        clearProps: 'x,y,scale,rotation,filter',
                        opacity: 1
                    });
                });
                setHasSettled(true);
                if (onSettledRef.current) onSettledRef.current();
            }
        });

        // 1. Characters fly outward and assemble into legible positions (Frames 07 to 11)
        tl.to(charElements, {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            filter: 'blur(0px)',
            rotation: 0,
            duration: 0.65,
            ease: 'power3.out',
            stagger: {
                amount: 0.24,
                from: 'center'
            }
        });

        // Safe micro-shimmer: brief swap through 2 characters before resolving
        charElements.forEach((el, idx) => {
            const originalChar = el.getAttribute('data-char');
            if (!originalChar || originalChar === ' ') return;

            const t1 = setTimeout(() => {
                el.textContent = scrambleAlphabet[Math.floor(Math.random() * scrambleAlphabet.length)];
            }, 100 + (idx % 8) * 25);

            const t2 = setTimeout(() => {
                el.textContent = scrambleAlphabet[Math.floor(Math.random() * scrambleAlphabet.length)];
            }, 250 + (idx % 6) * 30);

            const tFinal = setTimeout(() => {
                el.textContent = originalChar;
            }, 450 + (idx % 10) * 20);

            activeTimers.push(t1, t2, tFinal);
        });

        // 2. Paragraph resolves slightly after the headline (~0.18s offset)
        tl.to(paragraphRef.current, {
            x: 0,
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.52,
            ease: 'power2.out'
        }, '-=0.22');

        return () => {
            activeTimers.forEach(clearTimeout);
            tl.kill();
            charElements.forEach((el) => {
                const orig = el.getAttribute('data-char');
                if (orig) el.textContent = orig;
            });
        };
    }, [startAssemble]);

    return (
        <div
            ref={containerRef}
            className="particle-hero-text-container"
            style={{
                width: '100%',
                maxWidth: '680px',
                marginLeft: 'auto',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                boxSizing: 'border-box',
                paddingRight: 'clamp(1.5rem, 5vw, 4rem)',
                position: 'relative',
                zIndex: 15
            }}
        >
            {/* Headline with Particle Assemble and Parallax */}
            <h1
                ref={headlineRef}
                style={{
                    fontSize: 'clamp(2.75rem, 5.2vw, 4.6rem)',
                    fontWeight: 700,
                    letterSpacing: '-0.035em',
                    lineHeight: 1.08,
                    color: '#010101',
                    margin: '0 0 2rem 0',
                    transform: `translateY(${headlineParallaxY}px)`,
                    willChange: 'transform'
                }}
            >
                {/* Line 1: Understanding Crowd */}
                <div style={{ display: 'block', overflow: 'hidden', paddingBottom: '4px' }}>
                    {headlineWords.slice(0, 2).map((word, wIdx) => (
                        <span key={wIdx} style={{ display: 'inline-block', marginRight: '0.28em' }}>
                            {word.text.split('').map((char, cIdx) => (
                                <span
                                    key={cIdx}
                                    className="glyph-char"
                                    data-char={char}
                                    style={{
                                        display: 'inline-block',
                                        color: '#010101',
                                        willChange: 'transform, opacity, filter'
                                    }}
                                >
                                    {char}
                                </span>
                            ))}
                        </span>
                    ))}
                </div>

                {/* Line 2: Risk Before */}
                <div style={{ display: 'block', overflow: 'hidden', paddingBottom: '4px' }}>
                    {headlineWords.slice(2, 4).map((word, wIdx) => (
                        <span key={wIdx} style={{ display: 'inline-block', marginRight: '0.28em' }}>
                            {word.text.split('').map((char, cIdx) => (
                                <span
                                    key={cIdx}
                                    className="glyph-char"
                                    data-char={char}
                                    style={{
                                        display: 'inline-block',
                                        color: word.fade ? '#33312E' : '#010101',
                                        willChange: 'transform, opacity, filter'
                                    }}
                                >
                                    {char}
                                </span>
                            ))}
                        </span>
                    ))}
                </div>

                {/* Line 3: It Escalates (Soft Gradient Fade as in Reference) */}
                <div style={{ display: 'block', overflow: 'hidden', paddingBottom: '4px' }}>
                    {headlineWords.slice(4).map((word, wIdx) => (
                        <span key={wIdx} style={{ display: 'inline-block', marginRight: '0.28em' }}>
                            {word.text.split('').map((char, cIdx) => (
                                <span
                                    key={cIdx}
                                    className="glyph-char"
                                    data-char={char}
                                    style={{
                                        display: 'inline-block',
                                        color: cIdx > 3 ? '#595550' : '#2A2825',
                                        opacity: 0.95,
                                        willChange: 'transform, opacity, filter'
                                    }}
                                >
                                    {char}
                                </span>
                            ))}
                        </span>
                    ))}
                </div>
            </h1>

            {/* Offset Explanatory Paragraph with Parallax */}
            <div
                ref={paragraphRef}
                style={{
                    maxWidth: '540px',
                    marginLeft: 'clamp(1rem, 3vw, 2.5rem)',
                    transform: `translateY(${paragraphParallaxY}px)`,
                    willChange: 'transform'
                }}
            >
                <p
                    style={{
                        fontSize: 'clamp(0.96rem, 1.2vw, 1.08rem)',
                        lineHeight: 1.68,
                        color: '#1F1E1B',
                        fontWeight: 450,
                        margin: 0,
                        fontWeight: 400
                    }}
                >
                    {paragraphText}
                </p>
            </div>
        </div>
    );
}
