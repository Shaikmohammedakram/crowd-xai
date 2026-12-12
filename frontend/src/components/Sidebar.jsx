import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    PlayCircle,
    Camera,
    BarChart3,
    Sparkles,
    AlertTriangle,
    Sliders,
    FlaskConical,
    Settings,
    Menu,
    Shield
} from 'lucide-react';

export default function Sidebar({ isExpanded, toggleSidebar }) {
    const navItems = [
        { name: '← 3D Interactive Story', path: '/', icon: Sparkles },
        { name: 'Video Analysis', path: '/app', icon: PlayCircle },
        { name: 'Live Monitoring', path: '/monitoring', icon: LayoutDashboard },
        { name: 'Camera Management', path: '/cameras', icon: Camera },
        { name: 'Risk Analytics', path: '/analytics', icon: BarChart3 },
        { name: 'Explainability (XAI)', path: '/explainability', icon: Sparkles },
        { name: 'Alerts & Events', path: '/alerts', icon: AlertTriangle },
        { name: 'Scene Configuration', path: '/scenes', icon: Sliders },
        { name: 'Experiments & Eval', path: '/experiments', icon: FlaskConical },
        { name: 'System Settings', path: '/settings', icon: Settings }
    ];

    return (
        <aside className={`sidebar ${isExpanded ? 'expanded' : 'collapsed'}`}>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                padding: '1.25rem 1rem',
                gap: '0.75rem',
                borderBottom: '1px solid var(--border)',
                marginBottom: '0.75rem'
            }}>
                <button
                    onClick={toggleSidebar}
                    aria-label="Toggle navigation menu"
                    style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0.25rem'
                    }}
                >
                    <Menu size={22} />
                </button>

                {isExpanded && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', overflow: 'hidden' }}>
                        <div style={{
                            width: '28px',
                            height: '28px',
                            backgroundColor: '#010101',
                            borderRadius: '4px',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            color: '#F9F8F3',
                            flexShrink: 0
                        }}>
                            <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
                                <rect x="2" y="2" width="4" height="4" rx="1" fill="#F9F8F3" />
                                <rect x="8" y="2" width="4" height="4" rx="1" fill="#F9F8F3" />
                                <rect x="14" y="2" width="4" height="4" rx="1" fill="#F9F8F3" />
                                <rect x="2" y="8" width="4" height="4" rx="1" fill="#EA2A10" />
                                <rect x="8" y="8" width="4" height="4" rx="1" fill="#F9F8F3" />
                                <rect x="14" y="8" width="4" height="4" rx="1" fill="#F9F8F3" />
                                <rect x="2" y="14" width="4" height="4" rx="1" fill="#F9F8F3" />
                                <rect x="8" y="14" width="4" height="4" rx="1" fill="#F9F8F3" />
                                <rect x="14" y="14" width="4" height="4" rx="1" fill="#F9F8F3" />
                            </svg>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 800, fontSize: '0.92rem', whiteSpace: 'nowrap', color: '#010101', letterSpacing: '-0.02em' }}>
                                Crowd Risk XAI
                            </span>
                            <span style={{ fontSize: '0.68rem', color: '#75726D', whiteSpace: 'nowrap' }}>
                                Real-Time Vision Framework
                            </span>
                        </div>
                    </div>
                )}
            </div>

            <nav style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.35rem',
                padding: '0 0.5rem',
                flexGrow: 1,
                overflowY: 'auto'
            }}>
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            end={item.path === '/app'}
                            style={({ isActive }) => ({
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.85rem',
                                padding: '0.65rem 0.75rem',
                                borderRadius: '6px',
                                color: isActive ? '#010101' : 'var(--text-secondary)',
                                backgroundColor: isActive ? 'rgba(234, 42, 16, 0.08)' : 'transparent',
                                borderLeft: isActive ? '3px solid var(--red-accent)' : '3px solid transparent',
                                textDecoration: 'none',
                                transition: 'all 0.2s ease',
                                fontWeight: isActive ? 700 : 500,
                                fontSize: '0.85rem',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden'
                            })}
                            title={!isExpanded ? item.name : ''}
                        >
                            <div style={{ minWidth: '22px', display: 'flex', justifyContent: 'center' }}>
                                <Icon size={18} color={item.name.includes('Alerts') ? 'var(--risk-critical)' : 'currentColor'} />
                            </div>
                            {isExpanded && <span>{item.name}</span>}
                        </NavLink>
                    );
                })}
            </nav>

            {isExpanded && (
                <div style={{
                    padding: '0.85rem',
                    margin: '0.75rem',
                    backgroundColor: 'var(--bg-dark)',
                    borderRadius: '6px',
                    border: '1px solid var(--border)'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>AI Engine</span>
                        <span style={{
                            fontSize: '0.65rem',
                            backgroundColor: 'rgba(5, 150, 105, 0.12)',
                            color: 'var(--risk-low)',
                            border: '1px solid var(--risk-low-border)',
                            padding: '1px 6px',
                            borderRadius: '999px',
                            fontWeight: 700
                        }}>ONLINE</span>
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#75726D' }}>
                        YOLOv8n + Farneback + XAI
                    </div>
                </div>
            )}
        </aside>
    );
}
