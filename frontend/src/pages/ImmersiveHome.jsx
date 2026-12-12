import React, { useState, useEffect, useCallback } from 'react';
import Loader from '../components/immersive/Loader';
import HeroReveal from '../components/immersive/HeroReveal';
import CrowdSpace3D from '../components/immersive/CrowdSpace3D';
import SmokeBackground from '../components/immersive/SmokeBackground';
import ImmersiveNav from '../components/immersive/ImmersiveNav';
import StoryPanels from '../components/immersive/StoryPanels';
import ChapterBar from '../components/immersive/ChapterBar';
import ResearchSection from '../components/immersive/ResearchSection';

/**
 * ImmersiveHome.jsx
 * Recreates the exact opening sequence from the 16 reference frames:
 * - Frames 01 to 05 (0.0s to 1.8s): Flat warm-grey Loader screen with centred brand mark and bottom progress %
 * - Frames 05 to 07 (1.8s to 2.1s): Bottom-to-top wipe curtain reveals the cloud/smoke hero
 * - Frames 07 to 11 (2.1s to 2.7s): Hero text assembles from particles (middle cluster to final right position)
 * - Frame 12 (3.1s): Top-left black pill nav slides in after text settles; bottom scroll cue appears
 * - Frames 13 to 15 (5.5s to 9.5s): Scroll parallax, dynamic status chip state (Low -> Med -> High)
 * - Frame 16 (12.5s): 3D crowd scene with ChapterBar and side telemetry card
 */
export default function ImmersiveHome() {
    const [scrollProgress, setScrollProgress] = useState(0);
    const [activeSection, setActiveSection] = useState('intro');
    const [isLowEnergy, setIsLowEnergy] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);

    // Opening animation stage flags
    const [isWipeComplete, setIsWipeComplete] = useState(false);
    const [isNavVisible, setIsNavVisible] = useState(false);

    const handleWipeComplete = useCallback(() => {
        setIsWipeComplete(true);
    }, []);

    const handleTextSettled = useCallback(() => {
        setIsNavVisible(true);
    }, []);

    // Continuous scroll progress tracker
    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (scrollHeight > 0) {
                const progress = Math.min(1, Math.max(0, scrollTop / scrollHeight));
                setScrollProgress(progress);
            }

            // Section detection
            const sections = [
                'intro',
                'overview',
                'challenge',
                'detection',
                'density-motion',
                'context-assessment',
                'explainable-risk',
                'uncertainty',
                'live-monitoring',
                'research',
                'about'
            ];
            for (const id of sections) {
                const el = document.getElementById(id);
                if (el) {
                    const rect = el.getBoundingClientRect();
                    if (rect.top <= window.innerHeight * 0.45 && rect.bottom >= window.innerHeight * 0.15) {
                        setActiveSection(id);
                        break;
                    }
                }
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div
            style={{
                position: 'relative',
                minHeight: '100vh',
                backgroundColor: '#F9F8F3',
                color: '#010101',
                overflowX: 'hidden'
            }}
        >
            {/* Frames 01 to 07: Reference Loader Overlay with Bottom-Up Curtain Wipe */}
            <Loader
                onLoaded={() => {}}
                onWipeComplete={handleWipeComplete}
            />

            {/* Fixed Background Three.js Continuous Wireframe Public Space Canvas */}
            <CrowdSpace3D
                scrollProgress={scrollProgress}
                isLowEnergy={isLowEnergy}
            />

            {/* Drifting Organic Daylight Sky & Clouds (Parts aside to left & right on scroll) */}
            <SmokeBackground
                scrollProgress={scrollProgress}
                isLowEnergy={isLowEnergy}
            />

            {/* Frame 12: Top-Left Floating Reference Navigation (Slides in after text settles) */}
            <ImmersiveNav
                scrollProgress={scrollProgress}
                activeSection={activeSection}
                isNavVisible={isNavVisible}
                isLowEnergy={isLowEnergy}
                setIsLowEnergy={setIsLowEnergy}
                isDarkMode={isDarkMode}
                setIsDarkMode={setIsDarkMode}
            />

            {/* Main Content Sections */}
            <main style={{ position: 'relative', zIndex: 10 }}>
                {/* Frames 07 to 15: Opening Hero with Drifting Clouds, Particle Text & Parallax */}
                <HeroReveal
                    scrollProgress={scrollProgress}
                    wipeComplete={isWipeComplete}
                    onTextSettled={handleTextSettled}
                />

                {/* Cloud-to-Land Cinematic Descent Space (Drives the plunge through the clouds) */}
                <div
                    className="cloud-descent-spacer"
                    style={{
                        height: '35vh',
                        pointerEvents: 'none'
                    }}
                />

                {/* Frames 15 & 16: Explanatory Telemetry Panel & 7 Storytelling Sections */}
                <StoryPanels
                    scrollProgress={scrollProgress}
                    activeSection={activeSection}
                    setActiveSection={setActiveSection}
                />

                {/* Empirical Benchmarks, Ablation Table & Final Section */}
                <ResearchSection />
            </main>

            {/* Frame 16: Bottom Chapter Bar with Section Markers and % Readout */}
            <ChapterBar
                scrollProgress={scrollProgress}
                activeSection={activeSection}
                visible={scrollProgress > 0.08}
            />
        </div>
    );
}
