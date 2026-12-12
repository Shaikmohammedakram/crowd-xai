import React, { useEffect, useState } from 'react';
import cloudsTexture from '../../assets/clouds.jpg';

/**
 * SmokeBackground.jsx (Cloud Atmosphere Transition Layer)
 * 
 * Recreates the exact visual experience from Reference Recording (enpowertrading.co.za / nani.mp4):
 * - Top / Idle (scrollProgress == 0):
 *   The visitor begins above the clouds. The viewport is fully immersed in the authentic
 *   warm ivory, grey, and golden-white cloud texture (/clouds.jpg).
 *   Subtle ambient breathing drift keeps the clouds alive and organic.
 * - On Scroll (0.00 -> 0.15):
 *   Plunges the viewer down into and through the clouds:
 *   1. Zoom acceleration: clouds scale up (1.0 -> 1.42), giving a visceral sensation of descent.
 *   2. Upward rush: cloud deck translates upward (-42vh) as camera plunges down.
 *   3. Dynamic parting mask: the cloud base opens and parts from bottom to top, revealing
 *      the clean warm off-white horizon (#F9F8F3) and the 3D wireframe world rising from the mist!
 *   4. Multi-layer depth: dual cloud strata move at different parallax rates.
 * - Exit (scrollProgress > 0.18):
 *   Clouds fully clear overhead and unmount (0% GPU/CPU overhead for subsequent sections).
 * - Fully reversible when scrolling back up.
 */
export default function SmokeBackground({
    scrollProgress = 0,
    isLowEnergy = false,
    className = '',
    style = {}
}) {
    // Unmount completely past the cloud transition to save 100% GPU
    if (scrollProgress > 0.18) {
        return null;
    }

    // Normalized descent progress (0.0 at top -> 1.0 when cleared into 3D space)
    const descentProgress = Math.min(1, Math.max(0, scrollProgress / 0.135));
    // Smooth cubic ease-in-out curve
    const eased = descentProgress * descentProgress * (3 - 2 * descentProgress);

    // Dynamic transforms
    const primaryScale = 1.0 + eased * 0.42;
    const primaryTranslateY = -eased * 42; // in vh
    const primaryOpacity = Math.max(0, 1 - Math.pow(descentProgress, 1.55));

    // Secondary depth layer moves faster to create volumetric parallax
    const secondaryScale = 1.08 + eased * 0.65;
    const secondaryTranslateY = -eased * 55; // in vh
    const secondaryOpacity = Math.max(0, (1 - Math.pow(descentProgress, 1.25)) * 0.45);

    // Dynamic bottom-to-top parting mask:
    // At descentProgress == 0: mask is 100% opaque.
    // As descentProgress advances: bottom clears upward, parting like a rising cloud ceiling
    const maskStopSolid = Math.max(0, 96 - eased * 115);
    const maskStopFade = Math.max(0, 100 - eased * 75);
    const dynamicMask = `linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) ${maskStopSolid}%, rgba(0,0,0,0) ${maskStopFade}%)`;

    return (
        <div
            className={`cloud-atmosphere-wrapper ${className}`}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                zIndex: 2,
                pointerEvents: 'none',
                overflow: 'hidden',
                backgroundColor: '#F9F8F3',
                opacity: primaryOpacity,
                WebkitMaskImage: dynamicMask,
                maskImage: dynamicMask,
                transition: 'opacity 0.08s linear',
                ...style
            }}
        >
            <style>{`
                @keyframes cloud-ambient-breeze {
                    0% {
                        transform: scale(1.0) translate(0px, 0px);
                    }
                    50% {
                        transform: scale(1.03) translate(-8px, -4px);
                    }
                    100% {
                        transform: scale(1.01) translate(6px, -2px);
                    }
                }
                .cloud-layer-ambient {
                    animation: cloud-ambient-breeze 18s ease-in-out infinite alternate;
                }
            `}</style>

            {/* Primary Cloud Stratum (Authentic /clouds.jpg Texture) */}
            <div
                style={{
                    position: 'absolute',
                    top: '-5vh',
                    left: '-5vw',
                    width: '110vw',
                    height: '110vh',
                    backgroundImage: `url(${cloudsTexture || '/clouds.jpg'})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center 45%',
                    backgroundRepeat: 'no-repeat',
                    transform: `translate3d(0, ${primaryTranslateY}vh, 0) scale(${primaryScale})`,
                    willChange: 'transform, opacity',
                    filter: 'contrast(102%) brightness(101%)'
                }}
            >
                {/* Ambient Breathing Drift Container */}
                <div
                    className={!isLowEnergy ? 'cloud-layer-ambient' : ''}
                    style={{
                        width: '100%',
                        height: '100%',
                        backgroundImage: `url(${cloudsTexture || '/clouds.jpg'})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center 45%',
                        opacity: 0.98
                    }}
                />
            </div>

            {/* Secondary Parallax Wisp Layer (Adds Multi-layer Volumetric Depth) */}
            {!isLowEnergy && (
                <div
                    style={{
                        position: 'absolute',
                        top: '-10vh',
                        left: '-10vw',
                        width: '120vw',
                        height: '120vh',
                        backgroundImage: `url(${cloudsTexture || '/clouds.jpg'})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center 60%',
                        backgroundRepeat: 'no-repeat',
                        transform: `scaleX(-1) translate3d(0, ${secondaryTranslateY}vh, 0) scale(${secondaryScale})`,
                        mixBlendMode: 'multiply',
                        opacity: secondaryOpacity,
                        filter: 'blur(3px) contrast(95%)',
                        willChange: 'transform, opacity'
                    }}
                />
            )}

            {/* Soft Ambient Horizon Fog Blend at Bottom */}
            <div
                style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    width: '100%',
                    height: '35vh',
                    background: 'linear-gradient(to top, rgba(249, 248, 243, 0.85) 0%, rgba(249, 248, 243, 0.0) 100%)',
                    pointerEvents: 'none',
                    opacity: Math.max(0, 1 - eased * 1.5)
                }}
            />
        </div>
    );
}
