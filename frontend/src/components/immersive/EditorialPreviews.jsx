import React from 'react';

/**
 * EditorialPreviews.jsx
 * Research-grade technical illustrations and visual previews for the 7 editorial sections.
 * Designed with fine wireframe lines, warm ivory palettes, charcoal silhouettes,
 * restrained teal/cyan indicators, and purposeful vermilion risk accents.
 */

// Preview 1: The Challenge — Minimalist wireframe space with a few people
export function ChallengeVisual() {
    return (
        <div className="editorial-preview-card">
            <div className="editorial-preview-header">
                <span className="editorial-preview-tag">FIG 01.1 // PUBLIC SPACE BASELINE</span>
                <span className="editorial-preview-status nominal">NORMAL TRANSIT</span>
            </div>
            <div className="editorial-preview-body">
                <svg viewBox="0 0 340 220" className="editorial-svg" fill="none">
                    {/* Isometric floor grid */}
                    <g stroke="#E0DBD3" strokeWidth="1" strokeDasharray="3 3">
                        <line x1="20" y1="160" x2="320" y2="160" />
                        <line x1="40" y1="180" x2="300" y2="180" />
                        <line x1="60" y1="200" x2="280" y2="200" />
                        <line x1="60" y1="140" x2="280" y2="140" />

                        <line x1="50" y1="130" x2="110" y2="210" />
                        <line x1="110" y1="130" x2="170" y2="210" />
                        <line x1="170" y1="130" x2="230" y2="210" />
                        <line x1="230" y1="130" x2="290" y2="210" />
                    </g>

                    {/* Architectural columns wireframe */}
                    <g stroke="#C4BFB6" strokeWidth="1.2">
                        <line x1="40" y1="160" x2="40" y2="50" />
                        <line x1="300" y1="160" x2="300" y2="50" />
                        <line x1="170" y1="140" x2="170" y2="40" strokeDasharray="2 2" opacity="0.6" />
                        {/* Overhead canopy wireframe */}
                        <path d="M40 50 Q170 20 300 50" stroke="#B5AFA6" strokeWidth="1.2" strokeDasharray="4 2" />
                    </g>

                    {/* Few charcoal human figures (Minimalist pedestrians) */}
                    {/* Person 1 */}
                    <g transform="translate(85, 135)">
                        <circle cx="0" cy="-22" r="3.5" fill="#2B2926" />
                        <line x1="0" y1="-18" x2="0" y2="-5" stroke="#2B2926" strokeWidth="2.5" strokeLinecap="round" />
                        <line x1="0" y1="-5" x2="-3" y2="10" stroke="#2B2926" strokeWidth="1.8" />
                        <line x1="0" y1="-5" x2="3" y2="10" stroke="#2B2926" strokeWidth="1.8" />
                        {/* Subtle ground contact shadow */}
                        <ellipse cx="0" cy="11" rx="6" ry="2" fill="#D0CAC0" opacity="0.5" />
                        {/* Motion vector */}
                        <line x1="4" y1="-10" x2="14" y2="-10" stroke="#0284C7" strokeWidth="1.2" strokeDasharray="2 1" />
                        <polygon points="14,-12 18,-10 14,-8" fill="#0284C7" />
                    </g>

                    {/* Person 2 */}
                    <g transform="translate(160, 155)">
                        <circle cx="0" cy="-24" r="3.8" fill="#2B2926" />
                        <line x1="0" y1="-20" x2="0" y2="-6" stroke="#2B2926" strokeWidth="2.5" strokeLinecap="round" />
                        <line x1="0" y1="-6" x2="-4" y2="12" stroke="#2B2926" strokeWidth="1.8" />
                        <line x1="0" y1="-6" x2="4" y2="12" stroke="#2B2926" strokeWidth="1.8" />
                        <ellipse cx="0" cy="13" rx="7" ry="2.2" fill="#D0CAC0" opacity="0.5" />
                        <line x1="5" y1="-12" x2="16" y2="-12" stroke="#0284C7" strokeWidth="1.2" strokeDasharray="2 1" />
                        <polygon points="16,-14 20,-12 16,-10" fill="#0284C7" />
                    </g>

                    {/* Person 3 */}
                    <g transform="translate(235, 142)">
                        <circle cx="0" cy="-23" r="3.6" fill="#2B2926" />
                        <line x1="0" y1="-19" x2="0" y2="-5" stroke="#2B2926" strokeWidth="2.5" strokeLinecap="round" />
                        <line x1="0" y1="-5" x2="-3" y2="11" stroke="#2B2926" strokeWidth="1.8" />
                        <line x1="0" y1="-5" x2="3" y2="11" stroke="#2B2926" strokeWidth="1.8" />
                        <ellipse cx="0" cy="12" rx="6.5" ry="2" fill="#D0CAC0" opacity="0.5" />
                        <line x1="-5" y1="-11" x2="-14" y2="-11" stroke="#0284C7" strokeWidth="1.2" strokeDasharray="2 1" />
                        <polygon points="-14,-13 -18,-11 -14,-9" fill="#0284C7" />
                    </g>
                </svg>
            </div>
            <div className="editorial-preview-footer">
                <span>Density: 0.08 P/MP</span>
                <span>Pedestrians: 3</span>
                <span>Risk: Low (12.4)</span>
            </div>
        </div>
    );
}

// Preview 2: Person Detection — Video frame with YOLOv8 bounding boxes
export function DetectionVisual() {
    return (
        <div className="editorial-preview-card">
            <div className="editorial-preview-header">
                <span className="editorial-preview-tag">FIG 02.1 // YOLOv8n INFERENCE FEED</span>
                <span className="editorial-preview-status active">TRACKING ACTIVE</span>
            </div>
            <div className="editorial-preview-body">
                <svg viewBox="0 0 340 220" className="editorial-svg" fill="none">
                    {/* Viewport frame with corner brackets */}
                    <rect x="15" y="15" width="310" height="190" rx="3" stroke="#D5CFBE" strokeWidth="1" fill="#F8F6F0" />
                    
                    {/* Camera HUD corner brackets */}
                    <path d="M22 28 V22 H28" stroke="#75726D" strokeWidth="1.5" />
                    <path d="M318 28 V22 H312" stroke="#75726D" strokeWidth="1.5" />
                    <path d="M22 192 V198 H28" stroke="#75726D" strokeWidth="1.5" />
                    <path d="M318 192 V198 H312" stroke="#75726D" strokeWidth="1.5" />

                    {/* Camera metadata */}
                    <text x="32" y="34" fill="#8E8A83" fontSize="8" fontFamily="monospace" fontWeight="600">CAM_01 // 1080p @ 35.4 FPS</text>
                    <text x="245" y="34" fill="#0284C7" fontSize="8" fontFamily="monospace" fontWeight="700">REC ● LIVE</text>

                    {/* Bounding Box 1 */}
                    <g transform="translate(55, 60)">
                        <rect x="0" y="0" width="62" height="110" stroke="#0284C7" strokeWidth="1.5" fill="rgba(2, 132, 199, 0.04)" />
                        {/* Label Badge */}
                        <rect x="0" y="-14" width="58" height="14" fill="#0284C7" />
                        <text x="4" y="-4" fill="#FFFFFF" fontSize="8" fontFamily="monospace" fontWeight="700">ID:012 · 0.94</text>
                        {/* Centroid Crosshair */}
                        <circle cx="31" cy="55" r="3" fill="#0284C7" />
                        <line x1="31" y1="45" x2="31" y2="65" stroke="#0284C7" strokeWidth="0.8" />
                        <line x1="21" y1="55" x2="41" y2="55" stroke="#0284C7" strokeWidth="0.8" />
                        {/* Figure Silhouette inside box */}
                        <circle cx="31" cy="24" r="8" fill="#2B2926" />
                        <rect x="22" y="35" width="18" height="42" rx="4" fill="#2B2926" />
                        <line x1="26" y1="77" x2="24" y2="102" stroke="#2B2926" strokeWidth="3" />
                        <line x1="36" y1="77" x2="38" y2="102" stroke="#2B2926" strokeWidth="3" />
                    </g>

                    {/* Bounding Box 2 */}
                    <g transform="translate(145, 75)">
                        <rect x="0" y="0" width="54" height="96" stroke="#0284C7" strokeWidth="1.5" fill="rgba(2, 132, 199, 0.04)" />
                        <rect x="0" y="-14" width="58" height="14" fill="#0284C7" />
                        <text x="4" y="-4" fill="#FFFFFF" fontSize="8" fontFamily="monospace" fontWeight="700">ID:014 · 0.91</text>
                        <circle cx="27" cy="48" r="3" fill="#0284C7" />
                        <circle cx="27" cy="20" r="7" fill="#2B2926" />
                        <rect x="19" y="30" width="16" height="36" rx="3" fill="#2B2926" />
                        <line x1="23" y1="66" x2="22" y2="90" stroke="#2B2926" strokeWidth="2.8" />
                        <line x1="31" y1="66" x2="33" y2="90" stroke="#2B2926" strokeWidth="2.8" />
                    </g>

                    {/* Bounding Box 3 */}
                    <g transform="translate(225, 68)">
                        <rect x="0" y="0" width="56" height="102" stroke="#0284C7" strokeWidth="1.5" fill="rgba(2, 132, 199, 0.04)" />
                        <rect x="0" y="-14" width="58" height="14" fill="#0284C7" />
                        <text x="4" y="-4" fill="#FFFFFF" fontSize="8" fontFamily="monospace" fontWeight="700">ID:015 · 0.89</text>
                        <circle cx="28" cy="51" r="3" fill="#0284C7" />
                        <circle cx="28" cy="22" r="7.5" fill="#2B2926" />
                        <rect x="20" y="32" width="16" height="38" rx="3" fill="#2B2926" />
                        <line x1="24" y1="70" x2="23" y2="95" stroke="#2B2926" strokeWidth="2.8" />
                        <line x1="32" y1="70" x2="34" y2="95" stroke="#2B2926" strokeWidth="2.8" />
                    </g>
                </svg>
            </div>
            <div className="editorial-preview-footer">
                <span>Model: YOLOv8n</span>
                <span>Inference: 14.8 ms</span>
                <span>IoU Association: 0.85</span>
            </div>
        </div>
    );
}

// Preview 3: Density and Motion — Ground plane with density contours & Farneback vectors
export function DensityMotionVisual() {
    return (
        <div className="editorial-preview-card">
            <div className="editorial-preview-header">
                <span className="editorial-preview-tag">FIG 03.1 // FARNEBACK OPTICAL FLOW</span>
                <span className="editorial-preview-status warning">TURBULENCE DETECTED</span>
            </div>
            <div className="editorial-preview-body">
                <svg viewBox="0 0 340 220" className="editorial-svg" fill="none">
                    {/* Concentric Density Contours */}
                    <g strokeWidth="1.2">
                        {/* Outer Contour (Low Density) */}
                        <ellipse cx="170" cy="115" rx="135" ry="75" stroke="#0284C7" strokeDasharray="3 3" opacity="0.4" fill="rgba(2, 132, 199, 0.03)" />
                        {/* Middle Contour (Moderate Density) */}
                        <ellipse cx="170" cy="115" rx="90" ry="50" stroke="#D97706" strokeWidth="1.4" opacity="0.7" fill="rgba(217, 119, 6, 0.05)" />
                        {/* Inner Contour (High Compression) */}
                        <ellipse cx="170" cy="115" rx="45" ry="26" stroke="#EA2A10" strokeWidth="1.8" fill="rgba(234, 42, 16, 0.12)" />
                    </g>

                    {/* Vector Field Arrows (Farneback flow) */}
                    {/* Left laminar flow stream (Moving Right) */}
                    <g stroke="#0284C7" strokeWidth="1.5">
                        <line x1="50" y1="100" x2="80" y2="105" />
                        <polygon points="80,102 86,106 80,110" fill="#0284C7" />

                        <line x1="60" y1="125" x2="95" y2="120" />
                        <polygon points="95,117 101,120 95,125" fill="#0284C7" />

                        <line x1="90" y1="110" x2="130" y2="114" />
                        <polygon points="130,111 136,114 130,119" fill="#0284C7" />
                    </g>

                    {/* Right opposing flow stream (Moving Left) */}
                    <g stroke="#EA2A10" strokeWidth="1.5">
                        <line x1="280" y1="105" x2="245" y2="108" />
                        <polygon points="245,104 239,108 245,112" fill="#EA2A10" />

                        <line x1="270" y1="130" x2="235" y2="122" />
                        <polygon points="235,118 229,122 235,126" fill="#EA2A10" />

                        <line x1="240" y1="112" x2="205" y2="114" />
                        <polygon points="205,110 199,114 205,118" fill="#EA2A10" />
                    </g>

                    {/* Collision / Vorticity icon at center */}
                    <circle cx="170" cy="115" r="9" stroke="#EA2A10" strokeWidth="2" strokeDasharray="3 2" />
                    <text x="170" y="118" fill="#EA2A10" fontSize="8" fontFamily="monospace" fontWeight="800" textAnchor="middle">!</text>

                    {/* Pedestrian trajectory trail curves */}
                    <path d="M50 145 C100 140 140 120 170 115" stroke="#0284C7" strokeWidth="1" strokeDasharray="2 2" opacity="0.6" />
                    <path d="M290 85 C240 90 200 110 170 115" stroke="#EA2A10" strokeWidth="1" strokeDasharray="2 2" opacity="0.6" />
                </svg>
            </div>
            <div className="editorial-preview-footer">
                <span>Entropy: 0.64 nats</span>
                <span>Counter-Flow: +24.8%</span>
                <span>Velocity: 0.42 px/f</span>
            </div>
        </div>
    );
}

// Preview 4: Context-Aware Assessment — Two wireframe zones with baseline comparison
export function ContextBaselineVisual() {
    return (
        <div className="editorial-preview-card">
            <div className="editorial-preview-header">
                <span className="editorial-preview-tag">FIG 04.1 // SCENE BASELINE ADAPTATION</span>
                <span className="editorial-preview-status nominal">Z-CALIBRATED</span>
            </div>
            <div className="editorial-preview-body">
                <svg viewBox="0 0 340 220" className="editorial-svg" fill="none">
                    {/* Zone 1: Open Plaza (High baseline capacity) */}
                    <g transform="translate(18, 20)">
                        <rect x="0" y="0" width="142" height="150" rx="4" stroke="#0284C7" strokeWidth="1.2" strokeDasharray="4 2" fill="rgba(2, 132, 199, 0.03)" />
                        <rect x="8" y="8" width="126" height="22" rx="3" fill="#F4F1EA" stroke="#E0DBD3" strokeWidth="1" />
                        <text x="14" y="22" fill="#010101" fontSize="8.5" fontFamily="sans-serif" fontWeight="700">ZONE A: TRANSIT PLAZA</text>
                        
                        {/* Dot scatter representing crowd spread */}
                        <g fill="#2B2926">
                            <circle cx="30" cy="55" r="2.5" />
                            <circle cx="65" cy="48" r="2.5" />
                            <circle cx="110" cy="60" r="2.5" />
                            <circle cx="45" cy="88" r="2.5" />
                            <circle cx="95" cy="82" r="2.5" />
                            <circle cx="120" cy="115" r="2.5" />
                            <circle cx="35" cy="125" r="2.5" />
                            <circle cx="75" cy="120" r="2.5" />
                        </g>
                        
                        {/* Baseline specs */}
                        <text x="12" y="140" fill="#75726D" fontSize="8" fontFamily="monospace">μ = 28.0 | σ = 6.2</text>
                        <text x="95" y="140" fill="#059669" fontSize="8" fontFamily="monospace" fontWeight="700">Z = +0.3</text>
                    </g>

                    {/* Zone 2: Narrow Corridor (Low baseline capacity, chokepoint) */}
                    <g transform="translate(180, 20)">
                        <rect x="0" y="0" width="142" height="150" rx="4" stroke="#EA2A10" strokeWidth="1.2" strokeDasharray="4 2" fill="rgba(234, 42, 16, 0.04)" />
                        <rect x="8" y="8" width="126" height="22" rx="3" fill="#F4F1EA" stroke="#E0DBD3" strokeWidth="1" />
                        <text x="14" y="22" fill="#EA2A10" fontSize="8.5" fontFamily="sans-serif" fontWeight="700">ZONE B: CORRIDOR CHOKE</text>

                        {/* Dense clustered dots */}
                        <g fill="#EA2A10">
                            <circle cx="60" cy="65" r="2.8" />
                            <circle cx="72" cy="68" r="2.8" />
                            <circle cx="84" cy="64" r="2.8" />
                            <circle cx="65" cy="78" r="2.8" />
                            <circle cx="78" cy="80" r="2.8" />
                            <circle cx="70" cy="92" r="2.8" />
                            <circle cx="82" cy="94" r="2.8" />
                            <circle cx="62" cy="104" r="2.8" />
                        </g>

                        {/* Baseline specs */}
                        <text x="12" y="140" fill="#75726D" fontSize="8" fontFamily="monospace">μ = 8.0 | σ = 2.1</text>
                        <text x="95" y="140" fill="#EA2A10" fontSize="8" fontFamily="monospace" fontWeight="700">Z = +2.8</text>
                    </g>

                    {/* Formula annotation below */}
                    <text x="170" y="196" fill="#5A5650" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="600">
                        Z = (D_observed - μ_venue) / σ_venue
                    </text>
                </svg>
            </div>
            <div className="editorial-preview-footer">
                <span>Preset: Railway vs Corridor</span>
                <span>FA Reduction: -41.7%</span>
                <span>Hysteresis: ±3.0</span>
            </div>
        </div>
    );
}

// Preview 5: Explainable Risk — Analytical factor attribution & counterfactual
export function ExplainableRiskVisual() {
    return (
        <div className="editorial-preview-card">
            <div className="editorial-preview-header">
                <span className="editorial-preview-tag">FIG 05.1 // ATTRIBUTION & COUNTERFACTUAL</span>
                <span className="editorial-preview-status alert">HIGH RISK (76.4)</span>
            </div>
            <div className="editorial-preview-body">
                <svg viewBox="0 0 340 220" className="editorial-svg" fill="none">
                    {/* Attribution Bars */}
                    <g transform="translate(24, 25)">
                        {/* Bar 1: Density */}
                        <text x="0" y="12" fill="#2B2926" fontSize="8" fontFamily="sans-serif" fontWeight="600">Density Z-Score</text>
                        <text x="180" y="12" fill="#EA2A10" fontSize="8" fontFamily="monospace" fontWeight="700">+34.2 pts</text>
                        <rect x="0" y="16" width="220" height="7" rx="2" fill="#EAE5DC" />
                        <rect x="0" y="16" width="168" height="7" rx="2" fill="#EA2A10" />

                        {/* Bar 2: Directional Turbulence */}
                        <text x="0" y="38" fill="#2B2926" fontSize="8" fontFamily="sans-serif" fontWeight="600">Motion Turbulence</text>
                        <text x="180" y="38" fill="#D97706" fontSize="8" fontFamily="monospace" fontWeight="700">+22.4 pts</text>
                        <rect x="0" y="42" width="220" height="7" rx="2" fill="#EAE5DC" />
                        <rect x="0" y="42" width="112" height="7" rx="2" fill="#D97706" />

                        {/* Bar 3: Opposing Flow Conflict */}
                        <text x="0" y="64" fill="#2B2926" fontSize="8" fontFamily="sans-serif" fontWeight="600">Opposing Stream</text>
                        <text x="180" y="64" fill="#0284C7" fontSize="8" fontFamily="monospace" fontWeight="700">+12.8 pts</text>
                        <rect x="0" y="68" width="220" height="7" rx="2" fill="#EAE5DC" />
                        <rect x="0" y="68" width="64" height="7" rx="2" fill="#0284C7" />

                        {/* Bar 4: Velocity Variance */}
                        <text x="0" y="90" fill="#2B2926" fontSize="8" fontFamily="sans-serif" fontWeight="600">Velocity Variance</text>
                        <text x="180" y="90" fill="#75726D" fontSize="8" fontFamily="monospace" fontWeight="700">+7.0 pts</text>
                        <rect x="0" y="94" width="220" height="7" rx="2" fill="#EAE5DC" />
                        <rect x="0" y="94" width="35" height="7" rx="2" fill="#75726D" />
                    </g>

                    {/* Counterfactual Statement Box */}
                    <g transform="translate(18, 140)">
                        <rect x="0" y="0" width="304" height="52" rx="4" fill="#FDFCF8" stroke="#D5CFBE" strokeWidth="1" />
                        <text x="10" y="16" fill="#75726D" fontSize="7.5" fontFamily="monospace" fontWeight="700">MATHEMATICAL COUNTERFACTUAL (ΔD INVERSION):</text>
                        <text x="10" y="32" fill="#010101" fontSize="8.2" fontFamily="sans-serif" fontStyle="italic">
                            "Risk drops below HIGH threshold (70) if density reduces
                        </text>
                        <text x="10" y="44" fill="#010101" fontSize="8.2" fontFamily="sans-serif" fontStyle="italic">
                            by <tspan fill="#EA2A10" fontWeight="700">-14.2 ppl/MP</tspan>, holding current turbulence constant."
                        </text>
                    </g>
                </svg>
            </div>
            <div className="editorial-preview-footer">
                <span>Score: 76.4 / 100</span>
                <span>Band: HIGH RISK</span>
                <span>Inversion: Exact Closed Form</span>
            </div>
        </div>
    );
}

// Preview 6: Uncertainty & Reliability — Observable evidence vs measurement noise
export function UncertaintyVisual() {
    return (
        <div className="editorial-preview-card">
            <div className="editorial-preview-header">
                <span className="editorial-preview-tag">FIG 06.1 // UNCERTAINTY DECOMPOSITION</span>
                <span className="editorial-preview-status nominal">RELIABILITY: 84%</span>
            </div>
            <div className="editorial-preview-body">
                <svg viewBox="0 0 340 220" className="editorial-svg" fill="none">
                    {/* Measurement with confidence intervals */}
                    <g transform="translate(20, 20)">
                        {/* Coordinate axes */}
                        <line x1="20" y1="90" x2="280" y2="90" stroke="#E0DBD3" strokeWidth="1" />
                        <line x1="20" y1="20" x2="20" y2="90" stroke="#E0DBD3" strokeWidth="1" />

                        {/* Confidence interval band */}
                        <path d="M20 60 Q80 40 140 45 T260 30 L260 70 Q200 85 140 75 T20 80 Z" fill="rgba(2, 132, 199, 0.08)" />
                        
                        {/* Upper & lower error bounds */}
                        <path d="M20 60 Q80 40 140 45 T260 30" stroke="#0284C7" strokeWidth="1" strokeDasharray="2 2" />
                        <path d="M20 80 Q80 65 140 75 T260 70" stroke="#0284C7" strokeWidth="1" strokeDasharray="2 2" />

                        {/* Mean estimate curve */}
                        <path d="M20 70 Q80 52 140 60 T260 50" stroke="#010101" strokeWidth="2" />
                        
                        {/* Observation points */}
                        <circle cx="80" cy="52" r="3" fill="#010101" />
                        <circle cx="140" cy="60" r="3" fill="#010101" />
                        <circle cx="200" cy="55" r="3" fill="#EA2A10" />
                        <text x="200" y="45" fill="#EA2A10" fontSize="7.5" fontFamily="monospace" textAnchor="middle">Occlusion +12%</text>
                    </g>

                    {/* Heuristic 4-factor breakdown pills */}
                    <g transform="translate(20, 130)">
                        {/* Factor 1: Detection Deficit */}
                        <rect x="0" y="0" width="138" height="24" rx="3" fill="#F4F1EA" stroke="#E0DBD3" strokeWidth="1" />
                        <text x="8" y="16" fill="#5A5650" fontSize="8" fontFamily="sans-serif">Model Deficit: <tspan fill="#059669" fontWeight="700">0.06</tspan></text>

                        {/* Factor 2: Occlusion Ratio */}
                        <rect x="150" y="0" width="138" height="24" rx="3" fill="#F4F1EA" stroke="#E0DBD3" strokeWidth="1" />
                        <text x="158" y="16" fill="#5A5650" fontSize="8" fontFamily="sans-serif">Occlusion IoU: <tspan fill="#D97706" fontWeight="700">0.24</tspan></text>

                        {/* Factor 3: Illumination Variance */}
                        <rect x="0" y="30" width="138" height="24" rx="3" fill="#F4F1EA" stroke="#E0DBD3" strokeWidth="1" />
                        <text x="8" y="46" fill="#5A5650" fontSize="8" fontFamily="sans-serif">Light Variance: <tspan fill="#059669" fontWeight="700">0.08</tspan></text>

                        {/* Factor 4: Camera Vibration */}
                        <rect x="150" y="30" width="138" height="24" rx="3" fill="#F4F1EA" stroke="#E0DBD3" strokeWidth="1" />
                        <text x="158" y="46" fill="#5A5650" fontSize="8" fontFamily="sans-serif">Jitter / Shake: <tspan fill="#059669" fontWeight="700">0.02</tspan></text>
                    </g>
                </svg>
            </div>
            <div className="editorial-preview-footer">
                <span>Reliability Index: 0.84</span>
                <span>Margin: ±4.2 pts</span>
                <span>Sensor Guard: Active</span>
            </div>
        </div>
    );
}

// Preview 7: Live Monitoring — Miniature dashboard interface reproduction
export function LiveMonitoringVisual() {
    return (
        <div className="editorial-preview-card mini-dashboard-preview">
            <div className="editorial-preview-header">
                <span className="editorial-preview-tag">FIG 07.1 // OPERATIONAL DASHBOARD</span>
                <span className="editorial-preview-status active">LIVE ENGINE</span>
            </div>
            <div className="editorial-preview-body">
                <svg viewBox="0 0 340 220" className="editorial-svg" fill="none">
                    {/* Dashboard Window Simulation */}
                    <rect x="12" y="12" width="316" height="196" rx="4" stroke="#D0CAC0" strokeWidth="1" fill="#FFFFFF" />

                    {/* Window Titlebar */}
                    <rect x="12" y="12" width="316" height="22" rx="4" fill="#2B2926" />
                    <circle cx="24" cy="23" r="3" fill="#EA2A10" />
                    <circle cx="34" cy="23" r="3" fill="#D97706" />
                    <circle cx="44" cy="23" r="3" fill="#059669" />
                    <text x="60" y="26" fill="#F9F8F3" fontSize="8" fontFamily="monospace" fontWeight="600">
                        CROWD_XAI // SURVEILLANCE_TERMINAL_01
                    </text>
                    <text x="275" y="26" fill="#0284C7" fontSize="8" fontFamily="monospace" fontWeight="700">
                        35.4 FPS
                    </text>

                    {/* Left Pane: CCTV Feed Video Box */}
                    <g transform="translate(20, 42)">
                        <rect x="0" y="0" width="180" height="110" rx="2" fill="#1A1918" stroke="#3D3A37" strokeWidth="1" />
                        {/* Video scanlines & center marker */}
                        <line x1="0" y1="55" x2="180" y2="55" stroke="rgba(255,255,255,0.06)" />
                        <text x="8" y="16" fill="#EA2A10" fontSize="7" fontFamily="monospace" fontWeight="700">● LIVE FEED</text>
                        <text x="125" y="16" fill="#A8A29E" fontSize="7" fontFamily="monospace">CAM_04</text>
                        {/* Bounding box inside feed */}
                        <rect x="40" y="32" width="36" height="60" stroke="#0284C7" strokeWidth="1.2" fill="rgba(2, 132, 199, 0.15)" />
                        <rect x="40" y="24" width="32" height="8" fill="#0284C7" />
                        <text x="42" y="30" fill="#FFF" fontSize="6" fontFamily="monospace">P_04 0.94</text>

                        <rect x="95" y="38" width="34" height="56" stroke="#EA2A10" strokeWidth="1.2" fill="rgba(234, 42, 16, 0.15)" />
                        <rect x="95" y="30" width="32" height="8" fill="#EA2A10" />
                        <text x="97" y="36" fill="#FFF" fontSize="6" fontFamily="monospace">P_08 0.91</text>
                    </g>

                    {/* Right Pane: Risk Telemetry Meter */}
                    <g transform="translate(210, 42)">
                        <rect x="0" y="0" width="108" height="110" rx="2" fill="#F9F8F3" stroke="#E0DBD3" strokeWidth="1" />
                        <text x="10" y="16" fill="#75726D" fontSize="7" fontFamily="monospace" fontWeight="700">COMPOSITE RISK</text>
                        
                        {/* Gauge Arc */}
                        <path d="M24 70 A30 30 0 0 1 84 70" stroke="#E0DBD3" strokeWidth="6" fill="none" strokeLinecap="round" />
                        <path d="M24 70 A30 30 0 0 1 76 46" stroke="#EA2A10" strokeWidth="6" fill="none" strokeLinecap="round" />
                        <text x="54" y="66" fill="#010101" fontSize="16" fontFamily="monospace" fontWeight="800" textAnchor="middle">76</text>
                        <text x="54" y="78" fill="#EA2A10" fontSize="7" fontFamily="sans-serif" fontWeight="700" textAnchor="middle">HIGH RISK</text>

                        {/* Action badge */}
                        <rect x="10" y="88" width="88" height="16" rx="2" fill="#EA2A10" />
                        <text x="54" y="99" fill="#FFF" fontSize="7" fontFamily="sans-serif" fontWeight="700" textAnchor="middle">
                            DISPATCH ALERT
                        </text>
                    </g>

                    {/* Bottom Telemetry Wave Chart */}
                    <g transform="translate(20, 160)">
                        <rect x="0" y="0" width="298" height="40" rx="2" fill="#F4F1EA" stroke="#E0DBD3" strokeWidth="1" />
                        <text x="8" y="12" fill="#75726D" fontSize="7" fontFamily="monospace">REAL-TIME TEMPORAL RISK WAVEFORM</text>
                        {/* Wave curve */}
                        <path d="M10 28 L40 25 L80 30 L120 22 L160 18 L200 24 L240 14 L280 16" stroke="#EA2A10" strokeWidth="1.5" fill="none" />
                        <circle cx="280" cy="16" r="3" fill="#EA2A10" />
                    </g>
                </svg>
            </div>
            <div className="editorial-preview-footer">
                <span>FastAPI / Uvicorn</span>
                <span>WebSocket Stream</span>
                <span>Full Telemetry</span>
            </div>
        </div>
    );
}
