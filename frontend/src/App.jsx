import React, { useState, useEffect } from 'react';
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import ImmersiveHome from './pages/ImmersiveHome';
import Sidebar from './components/Sidebar';
import VideoAnalysis from './pages/VideoAnalysis';
import LiveMonitoring from './pages/LiveMonitoring';
import CameraManagement from './pages/CameraManagement';
import Analytics from './pages/Analytics';
import ExplainabilityPage from './pages/ExplainabilityPage';
import Alerts from './pages/Alerts';
import SceneConfigurationPage from './pages/SceneConfigurationPage';
import ExperimentsPage from './pages/ExperimentsPage';
import SettingsPage from './pages/SettingsPage';

import { healthCheck } from './services/api';

// Operational Dashboard Shell Layout
function DashboardLayout({ children }) {
    const [isSidebarExpanded, setIsSidebarExpanded] = useState(
        window.innerWidth > 900
    );

    const toggleSidebar = () => {
        setIsSidebarExpanded((prev) => !prev);
    };

    return (
        <div className="app-container" style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-dark)' }}>
            {/* Mobile overlay */}
            {isSidebarExpanded && window.innerWidth <= 768 && (
                <div
                    onClick={() => setIsSidebarExpanded(false)}
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.6)',
                        zIndex: 900,
                    }}
                />
            )}

            <Sidebar
                isExpanded={isSidebarExpanded}
                toggleSidebar={toggleSidebar}
            />

            <main
                className="main-content"
                style={{
                    padding: '1.75rem',
                    flexGrow: 1,
                    overflowY: 'auto',
                    height: '100vh',
                    boxSizing: 'border-box'
                }}
            >
                {children}
            </main>
        </div>
    );
}

function App() {
    useEffect(() => {
        const testBackend = async () => {
            try {
                const data = await healthCheck();
                console.log('FastAPI Backend Connected:', data);
            } catch (err) {
                console.warn('Backend not currently reachable on port 8000:', err.message);
            }
        };
        testBackend();
    }, []);

    return (
        <Router>
            <Routes>
                {/* 1. Immersive Scroll-Driven 3D AI Project Website */}
                <Route path="/" element={<ImmersiveHome />} />

                {/* 2. Operational Command Center Routes */}
                <Route path="/app" element={<DashboardLayout><VideoAnalysis /></DashboardLayout>} />
                <Route path="/analysis" element={<DashboardLayout><VideoAnalysis /></DashboardLayout>} />
                <Route path="/monitoring" element={<DashboardLayout><LiveMonitoring /></DashboardLayout>} />
                <Route path="/cameras" element={<DashboardLayout><CameraManagement /></DashboardLayout>} />
                <Route path="/analytics" element={<DashboardLayout><Analytics /></DashboardLayout>} />
                <Route path="/explainability" element={<DashboardLayout><ExplainabilityPage /></DashboardLayout>} />
                <Route path="/alerts" element={<DashboardLayout><Alerts /></DashboardLayout>} />
                <Route path="/scenes" element={<DashboardLayout><SceneConfigurationPage /></DashboardLayout>} />
                <Route path="/experiments" element={<DashboardLayout><ExperimentsPage /></DashboardLayout>} />
                <Route path="/settings" element={<DashboardLayout><SettingsPage /></DashboardLayout>} />

                {/* Catch-all redirect */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

export default App;