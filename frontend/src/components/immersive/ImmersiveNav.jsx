import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Activity, Cpu, Sparkles, Sliders, Shield, Zap, X, Menu } from 'lucide-react';
import { getSystemStatus } from '../../services/api';

/**
 * ImmersiveNav.jsx
 * Recreates Reference Frames 12 & 15:
 * - Black rounded pill docked at TOP-LEFT (avoiding collision with right-aligned headline)
 * - Enters (slides down and fades in) ONLY AFTER the hero text settles (Frame 12: ~3.1s)
 * - Contains: Brand Mark ("Crowd Risk XAI"), dynamic "Engine Status" chip, "Live Monitoring" link, and Menu
 * - The status chip changes state with scroll: Green "Low" -> Amber "Med" -> Red "High"
 */
export default function ImmersiveNav({
    scrollProgress = 0,
    activeSection = 'intro',
    isNavVisible = true,
    isLowEnergy = false,
    setIsLowEnergy,
    isDarkMode = false,
    setIsDarkMode
}) {
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isTelemetryOpen, setIsTelemetryOpen] = useState(false);
    const [sysTelemetry, setSysTelemetry] = useState(null);

    // Fetch system health telemetry on mount
    useEffect(() => {
        const fetchTelemetry = async () => {
            try {
                const data = await getSystemStatus();
                setSysTelemetry(data);
            } catch (err) {
                console.warn('System status telemetry unavailable:', err);
            }
        };
        fetchTelemetry();
        const interval = setInterval(fetchTelemetry, 10000);
        return () => clearInterval(interval);
    }, []);

    const scrollToSection = (id) => {
        setIsMenuOpen(false);
        setIsTelemetryOpen(false);
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Frame 13 to 15: Dynamic risk state while scrolling (Low -> Med -> High)
    let statusLabel = 'Low';
    let statusBg = '#059669';
    let statusGlow = 'rgba(5, 150, 105, 0.25)';

    if (scrollProgress >= 0.65) {
        statusLabel = 'High';
        statusBg = '#EA2A10';
        statusGlow = 'rgba(234, 42, 16, 0.35)';
    } else if (scrollProgress >= 0.35) {
        statusLabel = 'Med';
        statusBg = '#D97706';
        statusGlow = 'rgba(217, 119, 6, 0.3)';
    }

    const navItems = [
        { num: '01', title: 'Introduction', id: 'intro' },
        { num: '02', title: 'Overview & Telemetry', id: 'overview' },
        { num: '03', title: 'The Challenge', id: 'challenge' },
        { num: '04', title: 'Person Detection', id: 'detection' },
        { num: '05', title: 'Density & Motion', id: 'density-motion' },
        { num: '06', title: 'Context-Aware Assessment', id: 'context-assessment' },
        { num: '07', title: 'Explainable Risk', id: 'explainable-risk' },
        { num: '08', title: 'Live Monitoring', id: 'live-monitoring', isAppRoute: true },
        { num: '09', title: 'Research & Evaluation', id: 'research' },
        { num: '10', title: 'About the Project', id: 'about' }
    ];

    return (
        <>
            {/* Top-Left Black Pill Nav (Reference Frame 12: ~3.1s entrance) */}
            <header
                style={{
                    position: 'fixed',
                    top: '18px',
                    left: 'clamp(1rem, 3.5vw, 2.5rem)',
                    height: '40px',
                    zIndex: 9990,
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: '#010101',
                    borderRadius: '999px',
                    padding: '0 8px 0 12px',
                    boxShadow: '0 8px 28px rgba(0, 0, 0, 0.24)',
                    color: '#F9F8F3',
                    opacity: isNavVisible ? 1 : 0,
                    transform: isNavVisible ? 'translateY(0)' : 'translateY(-24px)',
                    transition: 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                    pointerEvents: isNavVisible ? 'all' : 'none'
                }}
            >
                {/* Brand Logo & Name */}
                <a
                    href="#intro"
                    onClick={(e) => { e.preventDefault(); scrollToSection('intro'); }}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        paddingRight: '12px',
                        color: '#F9F8F3',
                        textDecoration: 'none',
                        borderRight: '1px solid rgba(255, 255, 255, 0.14)',
                        height: '24px'
                    }}
                >
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                        <rect x="1" y="1" width="4.5" height="4.5" rx="1" fill="#F9F8F3" />
                        <rect x="7.7" y="1" width="4.5" height="4.5" rx="1" fill="#F9F8F3" />
                        <rect x="14.4" y="1" width="4.5" height="4.5" rx="1" fill="#F9F8F3" />
                        <rect x="1" y="7.7" width="4.5" height="4.5" rx="1" fill="#EA2A10" />
                        <rect x="7.7" y="7.7" width="4.5" height="4.5" rx="1" fill="#F9F8F3" />
                        <rect x="14.4" y="7.7" width="4.5" height="4.5" rx="1" fill="#F9F8F3" />
                        <rect x="1" y="14.4" width="4.5" height="4.5" rx="1" fill="#F9F8F3" />
                        <rect x="7.7" y="14.4" width="4.5" height="4.5" rx="1" fill="#F9F8F3" />
                        <rect x="14.4" y="14.4" width="4.5" height="4.5" rx="1" fill="#F9F8F3" />
                    </svg>

                    <span style={{ fontSize: '0.82rem', fontWeight: 700, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
                        Crowd Risk XAI
                    </span>
                </a>

                {/* Engine Status / Dynamic Risk State Chip (Frames 12 to 15) */}
                <div style={{ display: 'flex', alignItems: 'center', padding: '0 10px', gap: '6px' }}>
                    <span style={{ fontSize: '0.74rem', color: '#9E9992', fontWeight: 500 }}>
                        Engine usage
                    </span>
                    <span
                        style={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            backgroundColor: statusBg,
                            color: '#FFFFFF',
                            boxShadow: `0 0 8px ${statusGlow}`,
                            transition: 'all 0.3s ease'
                        }}
                    >
                        {statusLabel}
                    </span>
                </div>

                {/* Direct Live App CTA Button */}
                <button
                    onClick={() => navigate('/app')}
                    className="anim-arrow-out-in"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        backgroundColor: 'rgba(255, 255, 255, 0.12)',
                        border: 'none',
                        color: '#F9F8F3',
                        padding: '0 10px',
                        height: '28px',
                        borderRadius: '999px',
                        cursor: 'pointer',
                        fontSize: '0.74rem',
                        fontWeight: 600,
                        marginLeft: '4px',
                        transition: 'all 0.25s ease'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#EA2A10';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
                    }}
                >
                    <span>Live Monitoring</span>
                    <ArrowUpRight size={13} className="arrow-icon" />
                </button>

                {/* Menu Button */}
                <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        background: 'transparent',
                        border: 'none',
                        color: '#F9F8F3',
                        padding: '0 8px',
                        height: '28px',
                        cursor: 'pointer',
                        fontSize: '0.74rem',
                        fontWeight: 600,
                        marginLeft: '4px'
                    }}
                >
                    <span>Menu</span>
                    <span style={{ fontSize: '0.9rem', lineHeight: 1 }}>=</span>
                </button>
            </header>

            {/* Menu Slideout Drawer */}
            {isMenuOpen && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100vw',
                        height: '100vh',
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        backdropFilter: 'blur(8px)',
                        zIndex: 99990,
                        display: 'flex',
                        justifyContent: 'flex-start'
                    }}
                    onClick={() => setIsMenuOpen(false)}
                >
                    <div
                        style={{
                            width: 'min(88vw, 380px)',
                            height: '100%',
                            backgroundColor: '#010101',
                            color: '#F9F8F3',
                            padding: '2.5rem 2rem',
                            display: 'flex',
                            flexDirection: 'column',
                            boxShadow: '10px 0 40px rgba(0, 0, 0, 0.4)'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', color: '#75726D' }}>
                                CHAPTER DIRECTORY
                            </span>
                            <button
                                onClick={() => setIsMenuOpen(false)}
                                style={{ background: 'none', border: 'none', color: '#F9F8F3', cursor: 'pointer' }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <nav style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {navItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        if (item.isAppRoute) {
                                            navigate('/app');
                                        } else {
                                            scrollToSection(item.id);
                                        }
                                    }}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: activeSection === item.id ? '#EA2A10' : '#F9F8F3',
                                        textAlign: 'left',
                                        fontSize: '1rem',
                                        fontWeight: 600,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        cursor: 'pointer',
                                        padding: '4px 0'
                                    }}
                                >
                                    <span style={{ fontSize: '0.72rem', color: '#75726D', fontFamily: 'monospace' }}>
                                        {item.num}
                                    </span>
                                    <span>{item.title}</span>
                                    {item.isAppRoute && <ArrowUpRight size={15} style={{ marginLeft: 'auto', color: '#EA2A10' }} />}
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>
            )}
        </>
    );
}
