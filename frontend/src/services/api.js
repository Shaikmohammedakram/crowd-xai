import axios from "axios";

export const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const api = axios.create({
    baseURL: API_BASE,
    timeout: 120000,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        console.warn("[API ERROR]", error?.response?.data || error.message);
        return Promise.reject(error);
    }
);

// 1. Health & Diagnostics
export const healthCheck = async () => {
    const res = await api.get("/api/v1/health");
    return res.data;
};

export const getSystemStatus = async () => {
    const res = await api.get("/api/v1/system/status");
    return res.data;
};

// 2. Video Upload & Sample
export const uploadVideo = async (videoFile) => {
    const formData = new FormData();
    formData.append("file", videoFile);
    const res = await api.post("/api/v1/videos/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
};

export const getSampleVideo = async (sceneId = null) => {
    const res = await api.get("/api/v1/videos/sample", {
        params: sceneId ? { scene_id: sceneId } : {}
    });
    return res.data;
};

// 3. Analysis Lifecycle
export const startAnalysis = async (config) => {
    const res = await api.post("/api/v1/analysis/start", config);
    return res.data;
};

export const getSessionStatus = async (sessionId) => {
    const res = await api.get(`/api/v1/analysis/${encodeURIComponent(sessionId)}`);
    return res.data;
};

export const pauseAnalysis = async (sessionId) => {
    const res = await api.post(`/api/v1/analysis/${encodeURIComponent(sessionId)}/pause`);
    return res.data;
};

export const resumeAnalysis = async (sessionId) => {
    const res = await api.post(`/api/v1/analysis/${encodeURIComponent(sessionId)}/resume`);
    return res.data;
};

export const stopAnalysis = async (sessionId) => {
    const res = await api.post(`/api/v1/analysis/${encodeURIComponent(sessionId)}/stop`);
    return res.data;
};

export const updateSessionScene = async (sessionId, sceneId) => {
    const res = await api.post(`/api/v1/analysis/${encodeURIComponent(sessionId)}/scene?scene_id=${encodeURIComponent(sceneId)}`);
    return res.data;
};

export const updateSessionSettings = async (sessionId, params) => {
    const res = await api.post(`/api/v1/analysis/${encodeURIComponent(sessionId)}/settings`, null, { params });
    return res.data;
};

export const getSessionMetrics = async (sessionId) => {
    const res = await api.get(`/api/v1/analysis/${encodeURIComponent(sessionId)}/metrics`);
    return res.data;
};

export const getSessionExplanations = async (sessionId) => {
    const res = await api.get(`/api/v1/analysis/${encodeURIComponent(sessionId)}/explanations`);
    return res.data;
};

export const getVideoStreamUrl = (sessionId) => {
    return `${API_BASE}/api/v1/analysis/${encodeURIComponent(sessionId)}/stream`;
};

export const getWebSocketUrl = (sessionId) => {
    const wsProto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = API_BASE.replace(/^https?:\/\//, "");
    return `${wsProto}//${host}/api/v1/ws/${encodeURIComponent(sessionId)}`;
};

// 4. Scenes & Baselines
export const getScenes = async () => {
    const res = await api.get("/api/v1/scenes");
    return res.data;
};

export const createScene = async (sceneData) => {
    const res = await api.post("/api/v1/scenes", sceneData);
    return res.data;
};

export const updateScene = async (sceneId, updates) => {
    const res = await api.patch(`/api/v1/scenes/${encodeURIComponent(sceneId)}`, updates);
    return res.data;
};

// 5. Alerts
export const getAlerts = async (limit = 50, riskLevel = null) => {
    if (typeof limit === "object" && limit !== null) {
        riskLevel = limit.risk_level || null;
        limit = limit.limit || 50;
    }
    const params = { limit };
    if (riskLevel) params.risk_level = riskLevel;
    const res = await api.get("/api/v1/alerts", { params });
    const data = res.data;
    if (Array.isArray(data)) {
        return { alerts: data, count: data.length };
    }
    return data;
};

export const acknowledgeAlert = async (alertId) => {
    const res = await api.post(`/api/v1/alerts/${alertId}/acknowledge`);
    return res.data;
};

export const acknowledgeAllAlerts = async () => {
    const res = await api.post("/api/v1/alerts/acknowledge-all");
    return res.data;
};

// 6. Analytics
export const getAnalyticsSummary = async (cameraId = null, limit = 150) => {
    const params = { limit };
    if (cameraId) params.camera_id = cameraId;
    const res = await api.get("/api/v1/analytics/summary", { params });
    return res.data;
};

// 7. Cameras
export const getCameras = async () => {
    const res = await api.get("/api/v1/cameras");
    return res.data?.cameras || [];
};

export const registerCamera = async (data) => {
    const res = await api.post("/api/v1/cameras/register", data);
    return res.data;
};

export const testCamera = async (data) => {
    const res = await api.post("/api/v1/cameras/test", data);
    return res.data;
};

// 8. Experiments & Ablation
export const runExperiment = async (ablationType = "full_pipeline", datasetName = "Sample CCTV Footage") => {
    const res = await api.post("/api/v1/experiments/run", {
        ablation_type: ablationType,
        dataset_name: datasetName
    });
    return res.data;
};

export default api;
