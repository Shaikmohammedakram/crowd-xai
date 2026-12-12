import React, { useState, useEffect, useRef } from 'react';
import {
    Play,
    Pause,
    Square,
    RotateCcw,
    Upload,
    Video,
    Camera,
    Wifi,
    Eye,
    Shield,
    Activity,
    AlertCircle,
    CheckCircle2
} from 'lucide-react';
import {
    uploadVideo,
    getSampleVideo,
    startAnalysis,
    pauseAnalysis,
    resumeAnalysis,
    stopAnalysis,
    updateSessionScene,
    updateSessionSettings,
    getVideoStreamUrl,
    getWebSocketUrl
} from '../services/api';

export default function RealVideoPlayer({
    onTelemetryUpdate,
    activeScene = 'public_plaza',
    confThreshold = 0.45,
    privacyBlur = false
}) {
    // Mode: 'upload', 'webcam', 'rtsp'
    const [sourceMode, setSourceMode] = useState('upload');
    const [sessionId, setSessionId] = useState(`session_${Date.now()}`);

    // Upload & Video State
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploadedVideoPath, setUploadedVideoPath] = useState('');
    const [videoMetadata, setVideoMetadata] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');

    // Playback State
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [currentFrame, setCurrentFrame] = useState(0);
    const [totalFrames, setTotalFrames] = useState(1);
    const [processingFps, setProcessingFps] = useState(0);
    const [latencyMs, setLatencyMs] = useState(0);

    // Overlay Settings
    const [showOverlays, setShowOverlays] = useState(true);

    // Webcam State
    const [webcamActive, setWebcamActive] = useState(false);
    const [webcamError, setWebcamError] = useState('');
    const localVideoRef = useRef(null);
    const webcamStreamRef = useRef(null);

    // RTSP State
    const [rtspUrl, setRtspUrl] = useState('rtsp://admin:password@192.168.1.100:554/stream1');
    const [rtspConnecting, setRtspConnecting] = useState(false);

    // WebSocket Ref
    const wsRef = useRef(null);
    const onTelemetryRef = useRef(onTelemetryUpdate);
    useEffect(() => {
        onTelemetryRef.current = onTelemetryUpdate;
    }, [onTelemetryUpdate]);

    // Auto-load matching video for the selected scene
    useEffect(() => {
        let isCancelled = false;
        const syncSceneVideo = async () => {
            try {
                const sample = await getSampleVideo(activeScene);
                if (sample?.found && !isCancelled) {
                    setUploadedVideoPath(sample.file_path);
                    setSelectedFile({ name: sample.filename });
                    setUploadError('');

                    // If analysis is actively running, restart it with the new scene video
                    if (isPlaying && sourceMode === 'upload') {
                        try {
                            await stopAnalysis(sessionId);
                        } catch (e) {}

                        const newSession = `session_${Date.now()}`;
                        setSessionId(newSession);

                        await startAnalysis({
                            session_id: newSession,
                            source_type: 'upload',
                            source_path: sample.file_path,
                            scene_id: activeScene,
                            process_every_n: 1,
                            conf_threshold: confThreshold,
                            privacy_blur: privacyBlur
                        });
                        setIsPlaying(true);
                        setIsPaused(false);
                    }
                }
            } catch (err) {
                console.warn('Could not load scene sample video:', err);
            }
        };

        if (sourceMode === 'upload') {
            syncSceneVideo();
        }

        return () => {
            isCancelled = true;
        };
    }, [activeScene]);

    // Dynamically update settings (confThreshold, privacyBlur) on the running backend session in real time
    useEffect(() => {
        if (isPlaying && sessionId) {
            updateSessionSettings(sessionId, {
                conf_threshold: confThreshold,
                privacy_blur: privacyBlur
            }).catch((err) => {
                console.warn('Failed to update live settings:', err);
            });
        }
    }, [confThreshold, privacyBlur, isPlaying, sessionId]);

    // WebSocket connection for telemetry sync
    useEffect(() => {
        if (!isPlaying) {
            if (wsRef.current) {
                wsRef.current.close();
                wsRef.current = null;
            }
            return;
        }

        const wsUrl = getWebSocketUrl(sessionId);
        const socket = new WebSocket(wsUrl);
        wsRef.current = socket;

        socket.onmessage = (event) => {
            try {
                const telemetry = JSON.parse(event.data);
                if (telemetry.frame_idx) setCurrentFrame(telemetry.frame_idx);
                if (telemetry.total_frames) setTotalFrames(telemetry.total_frames);
                if (telemetry.processing_fps) setProcessingFps(telemetry.processing_fps);
                if (telemetry.latency_ms) setLatencyMs(telemetry.latency_ms);

                if (onTelemetryRef.current) {
                    onTelemetryRef.current(telemetry);
                }
            } catch (e) {
                // Ignore parse errors
            }
        };

        socket.onerror = (err) => {
            console.warn('Telemetry WebSocket error:', err);
        };

        return () => {
            if (socket) socket.close();
        };
    }, [isPlaying, sessionId]);

    // Handle File Selection & Upload
    const handleFileSelect = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const ext = file.name.split('.').pop().toLowerCase();
        if (!['mp4', 'avi', 'mov', 'mkv'].includes(ext)) {
            setUploadError('Unsupported format. Please select an MP4, AVI, or MOV video.');
            return;
        }

        setSelectedFile(file);
        setUploadError('');
        setIsUploading(true);

        try {
            const res = await uploadVideo(file);
            setUploadedVideoPath(res.file_path);
            setVideoMetadata(res.metadata);
            setTotalFrames(res.metadata.total_frames || 300);
            setIsUploading(false);
        } catch (err) {
            setUploadError(err.response?.data?.detail || 'Failed to upload and decode video.');
            setIsUploading(false);
        }
    };

    // Play / Start Analysis
    const handlePlay = async () => {
        if (isPaused) {
            try {
                await resumeAnalysis(sessionId);
                setIsPaused(false);
                setIsPlaying(true);
            } catch (err) {
                console.error(err);
            }
            return;
        }

        const newSession = `session_${Date.now()}`;
        setSessionId(newSession);

        let sourcePath = uploadedVideoPath;
        if (sourceMode === 'webcam') {
            sourcePath = '0';
        } else if (sourceMode === 'rtsp') {
            sourcePath = rtspUrl;
        }

        if (!sourcePath && sourceMode === 'upload') {
            setUploadError('Please select or upload a video file first.');
            return;
        }

        try {
            await startAnalysis({
                session_id: newSession,
                source_type: sourceMode,
                source_path: sourcePath,
                scene_id: activeScene,
                process_every_n: 1,
                conf_threshold: confThreshold,
                privacy_blur: privacyBlur
            });
            setIsPlaying(true);
            setIsPaused(false);
        } catch (err) {
            setUploadError(err.response?.data?.detail || 'Failed to start video analysis.');
        }
    };

    // Pause Analysis
    const handlePause = async () => {
        try {
            await pauseAnalysis(sessionId);
            setIsPaused(true);
        } catch (err) {
            console.error(err);
        }
    };

    // Stop Analysis
    const handleStop = async () => {
        try {
            await stopAnalysis(sessionId);
        } catch (err) {
            console.error(err);
        }
        setIsPlaying(false);
        setIsPaused(false);
        setCurrentFrame(0);
    };

    // Live Browser Webcam Handlers
    const startBrowserWebcam = async () => {
        setWebcamError('');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 1280, height: 720 }
            });
            webcamStreamRef.current = stream;
            if (localVideoRef.current) {
                localVideoRef.current.srcObject = stream;
            }
            setWebcamActive(true);
        } catch (err) {
            setWebcamError(`Camera Access Error: ${err.message}. Please allow browser camera permissions.`);
        }
    };

    const stopBrowserWebcam = () => {
        if (webcamStreamRef.current) {
            webcamStreamRef.current.getTracks().forEach((track) => track.stop());
            webcamStreamRef.current = null;
        }
        if (localVideoRef.current) {
            localVideoRef.current.srcObject = null;
        }
        setWebcamActive(false);
    };

    // Progress percentage
    const progressPct = totalFrames > 0 ? Math.min(100, Math.round((currentFrame / totalFrames) * 100)) : 0;

    return (
        <div className="panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Source Mode Selector Tabs */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                        onClick={() => { setSourceMode('upload'); if (webcamActive) stopBrowserWebcam(); }}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontWeight: 600,
                            fontSize: '0.85rem',
                            backgroundColor: sourceMode === 'upload' ? '#010101' : 'var(--elevated)',
                            color: sourceMode === 'upload' ? '#FFFFFF' : 'var(--text-secondary)',
                            border: sourceMode === 'upload' ? '1px solid #010101' : '1px solid var(--border)',
                            boxShadow: sourceMode === 'upload' ? '0 2px 6px rgba(0,0,0,0.1)' : 'none',
                            transition: 'all 0.2s'
                        }}
                    >
                        <Video size={16} /> Uploaded Video
                    </button>

                    <button
                        onClick={() => { setSourceMode('webcam'); }}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontWeight: 600,
                            fontSize: '0.85rem',
                            backgroundColor: sourceMode === 'webcam' ? '#010101' : 'var(--elevated)',
                            color: sourceMode === 'webcam' ? '#FFFFFF' : 'var(--text-secondary)',
                            border: sourceMode === 'webcam' ? '1px solid #010101' : '1px solid var(--border)',
                            boxShadow: sourceMode === 'webcam' ? '0 2px 6px rgba(0,0,0,0.1)' : 'none',
                            transition: 'all 0.2s'
                        }}
                    >
                        <Camera size={16} /> Live Webcam
                    </button>

                    <button
                        onClick={() => { setSourceMode('rtsp'); if (webcamActive) stopBrowserWebcam(); }}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontWeight: 600,
                            fontSize: '0.85rem',
                            backgroundColor: sourceMode === 'rtsp' ? '#010101' : 'var(--elevated)',
                            color: sourceMode === 'rtsp' ? '#FFFFFF' : 'var(--text-secondary)',
                            border: sourceMode === 'rtsp' ? '1px solid #010101' : '1px solid var(--border)',
                            boxShadow: sourceMode === 'rtsp' ? '0 2px 6px rgba(0,0,0,0.1)' : 'none',
                            transition: 'all 0.2s'
                        }}
                    >
                        <Wifi size={16} /> CCTV / IP Camera
                    </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: isPlaying ? 'var(--risk-low)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor: isPlaying ? 'var(--risk-low)' : 'var(--text-muted)',
                            display: 'inline-block'
                        }} />
                        {isPlaying ? (isPaused ? 'ANALYSIS PAUSED' : 'AI PROCESSING ACTIVE') : 'STANDBY'}
                    </span>
                    {isPlaying && (
                        <span style={{
                            fontSize: '0.74rem',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            backgroundColor: 'var(--elevated)',
                            border: '1px solid var(--border)',
                            color: 'var(--cyan)',
                            fontFamily: 'monospace',
                            fontWeight: 700
                        }}>
                            {processingFps} FPS | {latencyMs}ms
                        </span>
                    )}
                </div>
            </div>

            {/* Sub-Header Configuration depending on Source Mode */}
            {sourceMode === 'upload' && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <label style={{
                            padding: '0.5rem 0.95rem',
                            backgroundColor: '#010101',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                            color: '#FFFFFF',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                        }}>
                            <Upload size={15} /> Select Video File
                            <input type="file" accept="video/mp4,video/avi,video/quicktime" onChange={handleFileSelect} style={{ display: 'none' }} />
                        </label>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                            {selectedFile ? selectedFile.name : 'No file selected (Built-in Demo ready)'}
                        </span>
                        {isUploading && <span style={{ fontSize: '0.8rem', color: 'var(--red-accent)', fontWeight: 600 }}>Decoding & Uploading...</span>}
                    </div>

                    <button
                        onClick={async () => {
                            const s = await getSampleVideo();
                            if (s.found) {
                                setUploadedVideoPath(s.file_path);
                                setSelectedFile({ name: s.filename });
                                setUploadError('');
                            }
                        }}
                        style={{
                            background: '#FFFFFF',
                            border: '1px solid var(--border)',
                            padding: '0.4rem 0.85rem',
                            borderRadius: '6px',
                            color: 'var(--text-secondary)',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
                        }}
                    >
                        Reset to Demo CCTV Video
                    </button>
                </div>
            )}

            {sourceMode === 'webcam' && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {!webcamActive ? (
                            <button
                                onClick={startBrowserWebcam}
                                style={{
                                    padding: '0.45rem 1rem',
                                    backgroundColor: '#2ecc71',
                                    color: '#000',
                                    fontWeight: 600,
                                    borderRadius: '8px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    fontSize: '0.82rem'
                                }}
                            >
                                <Camera size={16} /> Enable Local Webcam
                            </button>
                        ) : (
                            <button
                                onClick={stopBrowserWebcam}
                                style={{
                                    padding: '0.45rem 1rem',
                                    backgroundColor: 'rgba(255,77,77,0.2)',
                                    color: '#ff4d4d',
                                    border: '1px solid #ff4d4d',
                                    fontWeight: 600,
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    fontSize: '0.82rem'
                                }}
                            >
                                Turn Off Webcam
                            </button>
                        )}
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            Direct browser capture or OpenCV device index 0
                        </span>
                    </div>
                </div>
            )}

            {sourceMode === 'rtsp' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <input
                        type="text"
                        value={rtspUrl}
                        onChange={(e) => setRtspUrl(e.target.value)}
                        placeholder="rtsp://username:password@camera_ip:554/stream"
                        style={{
                            flexGrow: 1,
                            padding: '0.45rem 0.75rem',
                            backgroundColor: 'rgba(0,0,0,0.3)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                            color: '#fff',
                            fontSize: '0.82rem'
                        }}
                    />
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        Encrypted in transit. Credentials stripped from logs.
                    </span>
                </div>
            )}

            {uploadError && (
                <div style={{
                    padding: '0.6rem 0.85rem',
                    backgroundColor: 'rgba(255,77,77,0.15)',
                    border: '1px solid var(--alert-red)',
                    borderRadius: '8px',
                    color: '#ff6b6b',
                    fontSize: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    <AlertCircle size={16} /> {uploadError}
                </div>
            )}

            {webcamError && (
                <div style={{
                    padding: '0.6rem 0.85rem',
                    backgroundColor: 'rgba(255,77,77,0.15)',
                    border: '1px solid var(--alert-red)',
                    borderRadius: '8px',
                    color: '#ff6b6b',
                    fontSize: '0.8rem'
                }}>
                    {webcamError}
                </div>
            )}

            {/* REAL VIDEO PLAYER SCREEN */}
            <div style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '16/9',
                backgroundColor: '#000',
                borderRadius: '12px',
                overflow: 'hidden',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
                border: '1px solid rgba(255,255,255,0.1)'
            }}>
                {isPlaying ? (
                    /* Real Live Stream: Displays the continuous annotated MJPEG stream from the backend CV pipeline */
                    <img
                        src={getVideoStreamUrl(sessionId)}
                        alt="Real-time Computer Vision Annotated Video Stream"
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                            display: 'block'
                        }}
                        onError={() => {
                            console.warn('Video stream reconnecting...');
                        }}
                    />
                ) : sourceMode === 'webcam' && webcamActive ? (
                    /* Real Local Camera Preview */
                    <video
                        ref={localVideoRef}
                        autoPlay
                        playsInline
                        muted
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain'
                        }}
                    />
                ) : (
                    /* Ready Standby Screen with Instructions */
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', color: '#666' }}>
                        <PlayCircleIcon size={54} color="var(--accent-yellow)" />
                        <span style={{ fontSize: '0.95rem', fontWeight: 600, color: '#aaa' }}>
                            Video Player Ready — Click Start Analysis to Process Footage
                        </span>
                        <span style={{ fontSize: '0.8rem', color: '#666' }}>
                            Source: {sourceMode === 'upload' ? (selectedFile ? selectedFile.name : 'The CCTV People Demo 2.mp4') : sourceMode}
                        </span>
                    </div>
                )}
            </div>

            {/* REAL PLAYER CONTROLS & TIMELINE */}
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
                backgroundColor: 'var(--elevated)',
                padding: '0.85rem 1.1rem',
                borderRadius: '10px',
                border: '1px solid var(--border)'
            }}>
                {/* Progress Bar & Frame Count */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', fontWeight: 600, color: 'var(--text-secondary)', minWidth: '95px' }}>
                        Frame {currentFrame} / {totalFrames}
                    </span>
                    <div style={{
                        flexGrow: 1,
                        height: '6px',
                        backgroundColor: 'rgba(0, 0, 0, 0.08)',
                        borderRadius: '3px',
                        overflow: 'hidden',
                        position: 'relative'
                    }}>
                        <div style={{
                            width: `${progressPct}%`,
                            height: '100%',
                            backgroundColor: 'var(--red-accent)',
                            transition: 'width 0.2s ease'
                        }} />
                    </div>
                    <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', fontWeight: 700, color: '#010101' }}>
                        {progressPct}%
                    </span>
                </div>

                {/* Primary Button Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '0.6rem' }}>
                        {!isPlaying || isPaused ? (
                            <button
                                onClick={handlePlay}
                                style={{
                                    padding: '0.55rem 1.35rem',
                                    backgroundColor: 'var(--red-accent)',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontWeight: 700,
                                    fontSize: '0.86rem',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.45rem',
                                    boxShadow: '0 2px 8px rgba(234, 42, 16, 0.25)',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <Play size={16} fill="#FFFFFF" /> {isPaused ? 'Resume Analysis' : 'Start Analysis'}
                            </button>
                        ) : (
                            <button
                                onClick={handlePause}
                                style={{
                                    padding: '0.55rem 1.25rem',
                                    backgroundColor: '#FFFFFF',
                                    color: '#010101',
                                    border: '1px solid var(--border)',
                                    borderRadius: '8px',
                                    fontWeight: 700,
                                    fontSize: '0.85rem',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.4rem',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                                }}
                            >
                                <Pause size={16} /> Pause
                            </button>
                        )}

                        <button
                            onClick={handleStop}
                            disabled={!isPlaying && !isPaused}
                            style={{
                                padding: '0.55rem 1rem',
                                backgroundColor: isPlaying || isPaused ? 'rgba(234, 42, 16, 0.08)' : 'transparent',
                                color: isPlaying || isPaused ? 'var(--red-accent)' : 'var(--text-muted)',
                                border: isPlaying || isPaused ? '1px solid rgba(234, 42, 16, 0.25)' : '1px solid var(--border)',
                                borderRadius: '8px',
                                fontWeight: 600,
                                fontSize: '0.85rem',
                                cursor: isPlaying || isPaused ? 'pointer' : 'not-allowed',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.4rem'
                            }}
                        >
                            <Square size={16} /> Stop
                        </button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            Active Scene: <strong style={{ color: '#010101' }}>{activeScene.replace('_', ' ').toUpperCase()}</strong>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function PlayCircleIcon({ size = 48, color = 'currentColor' }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polygon points="10 8 16 12 10 16 10 8" fill={color} />
        </svg>
    );
}
