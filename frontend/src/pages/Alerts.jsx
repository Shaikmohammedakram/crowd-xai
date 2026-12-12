import React, { useEffect, useState } from "react";
import {
    AlertTriangle,
    ShieldAlert,
    CheckCircle,
    Clock,
} from "lucide-react";

import {
    getAlerts,
    acknowledgeAlert,
    acknowledgeAllAlerts,
} from "../services/api";
import { useAlertContext } from "../context/AlertContext";

export default function Alerts() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [acknowledging, setAcknowledging] =useState({});

    const {
        alerts: liveAlerts,
    } = useAlertContext();

    const [historyAlerts, setHistoryAlerts] = useState([]);

    // ---------------------------------------------------------
    // Load alert history from backend
    // ---------------------------------------------------------

    useEffect(() => {
        const loadAlerts = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await getAlerts({
                    limit: 50,
                });

                setHistoryAlerts(response.alerts || []);
            } catch (err) {
                console.error("Failed to load alerts:", err);
                setError("Unable to load alert history.");
            } finally {
                setLoading(false);
            }
        };

        loadAlerts();
    }, []);

    // ---------------------------------------------------------
    // Combine database alerts + newly received live alerts
    // ---------------------------------------------------------

    const alertMap = new Map();

    // Database history is the source of truth.
    historyAlerts.forEach((alert) => {
        if (alert.id != null) {
            alertMap.set(alert.id, alert);
        }
    });

    // Add live alerts only if they are not already in history.
    liveAlerts.forEach((alert) => {
        if (alert.id != null && !alertMap.has(alert.id)) {
            alertMap.set(alert.id, alert);
        }
    });

    const uniqueAlerts = Array.from(alertMap.values());
    const handleAcknowledge = async (alertId) => {
        if (!alertId) {
            return;
        }

        try {
            setAcknowledging((prev) => ({
                ...prev,
                [alertId]: true,
            }));

            await acknowledgeAlert(alertId);

            const response = await getAlerts({
                limit: 50,
            });

            setHistoryAlerts(response.alerts || []);
        } catch (error) {
            console.error(
                "Failed to acknowledge alert:",
                error
            );
        } finally {
            setAcknowledging((prev) => ({
                ...prev,
                [alertId]: false,
            }));
        }
    };
    const handleAcknowledgeAll = async () => {
        try {
            await acknowledgeAllAlerts();

            const response = await getAlerts({
                limit: 50,
            });

            setHistoryAlerts(response.alerts || []);
        } catch (error) {
            console.error(
                "Failed to acknowledge all alerts:",
                error
            );
        }
    };

    // ---------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------

    const getAlertType = (riskLevel) => {
        if (riskLevel === "HIGH RISK") {
            return "critical";
        }

        if (riskLevel === "WARNING") {
            return "warning";
        }

        return "warning";
    };

    const getIcon = (type) => {
        if (type === "critical") {
            return (
                <ShieldAlert
                    size={24}
                    color="var(--alert-red)"
                />
            );
        }

        return (
            <AlertTriangle
                size={24}
                color="var(--accent-yellow)"
            />
        );
    };

    const formatTime = (timestamp) => {
        if (!timestamp) {
            return "Unknown time";
        }

        const date = new Date(timestamp);

        if (Number.isNaN(date.getTime())) {
            return timestamp;
        }

        return date.toLocaleString();
    };

    // ---------------------------------------------------------
    // UI
    // ---------------------------------------------------------

    return (
        <div>
            <div
                className="flex-between"
                style={{ marginBottom: "2rem" }}
            >
                <div>
                    <h1 style={{ margin: 0 }}>
                        System Alerts
                    </h1>

                    <p
                        style={{
                            margin: "0.5rem 0 0 0",
                        }}
                    >
                        Live and historical risks detected by
                        the AI monitoring system.
                    </p>
                </div>

              <button
                  onClick={handleAcknowledgeAll}
                  style={{
                      padding: "0.55rem 1.1rem",
                      backgroundColor: "#010101",
                      color: "#FFFFFF",
                      border: "none",
                      borderRadius: "8px",
                      fontSize: "0.85rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      boxShadow: "0 2px 6px rgba(0,0,0,0.1)"
                  }}
              >
                  Acknowledge All
              </button>
            </div>

            <div
                className="panel"
                style={{ padding: "0" }}
            >
                {loading && (
                    <div
                        style={{
                            padding: "2rem",
                            textAlign: "center",
                            color: "var(--text-secondary)",
                        }}
                    >
                        Loading alerts...
                    </div>
                )}

                {!loading && error && (
                    <div
                        style={{
                            padding: "2rem",
                            textAlign: "center",
                            color: "var(--alert-red)",
                        }}
                    >
                        {error}
                    </div>
                )}

                {!loading &&
                    !error &&
                    uniqueAlerts.length === 0 && (
                        <div
                            style={{
                                padding: "3rem",
                                textAlign: "center",
                                color: "var(--text-secondary)",
                            }}
                        >
                            <CheckCircle
                                size={40}
                                style={{
                                    marginBottom: "1rem",
                                }}
                            />

                            <h3>
                                No alerts detected
                            </h3>

                            <p>
                                The AI system has not detected
                                any WARNING or HIGH RISK events
                                yet.
                            </p>
                        </div>
                    )}

                {!loading &&
                    !error &&
                    uniqueAlerts.length > 0 && (
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                            }}
                        >
                            {uniqueAlerts.map(
                                (alert, index) => {
                                    const type =
                                        getAlertType(
                                            alert.risk_level
                                        );

                                    return (
                                        <div
                                            key={
                                                alert.id ??
                                                `${alert.camera_id}-${alert.timestamp}-${index}`
                                            }
                                            style={{
                                                display:
                                                    "flex",
                                                alignItems:
                                                    "center",
                                                padding:
                                                    "1.5rem",
                                                borderBottom:
                                                    index !==
                                                    uniqueAlerts.length -
                                                        1
                                                        ? "1px solid var(--border)"
                                                        : "none",
                                                gap: "1.5rem",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    padding:
                                                        "0.85rem",
                                                    backgroundColor:
                                                        type ===
                                                        "critical"
                                                            ? "rgba(234, 42, 16, 0.1)"
                                                            : "var(--elevated)",
                                                    border: "1px solid var(--border)",
                                                    borderRadius:
                                                        "50%",
                                                }}
                                            >
                                                {getIcon(type)}
                                            </div>

                                            <div
                                                style={{
                                                    flex: 1,
                                                }}
                                            >
                                                <h4
                                                    style={{
                                                        margin:
                                                            "0 0 0.5rem 0",
                                                        fontWeight: 700,
                                                        color:
                                                            type ===
                                                            "critical"
                                                                ? "var(--red-accent)"
                                                                : "#010101",
                                                    }}
                                                >
                                                    {alert.message ||
                                                        `${alert.risk_level} detected`}
                                                </h4>

                                                <div
                                                    style={{
                                                        display:
                                                            "flex",
                                                        gap: "1rem",
                                                        color:
                                                            "var(--text-secondary)",
                                                        fontSize:
                                                            "0.85rem",
                                                        flexWrap:
                                                            "wrap",
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            display:
                                                                "flex",
                                                            alignItems:
                                                                "center",
                                                            gap: "0.25rem",
                                                        }}
                                                    >
                                                        <Clock
                                                            size={
                                                                14
                                                            }
                                                        />

                                                        {formatTime(
                                                            alert.timestamp
                                                        )}
                                                    </span>

                                                    <span>
                                                        •
                                                    </span>

                                                    <span>
                                                        Camera:{" "}
                                                        {alert.camera_id ||
                                                            "Unknown"}
                                                    </span>

                                                    {alert.people_count !==
                                                        undefined && (
                                                        <>
                                                            <span>
                                                                •
                                                            </span>

                                                            <span>
                                                                People:{" "}
                                                                {
                                                                    alert.people_count
                                                                }
                                                            </span>
                                                        </>
                                                    )}

                                                    <span>
                                                        •
                                                    </span>

                                                    <span>
                                                        Risk:{" "}
                                                        {
                                                            alert.risk_level
                                                        }
                                                    </span>
                                                </div>
                                            </div>
                                        

                                            {alert.acknowledged === 1 ? (
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "0.4rem",
                                                    padding: "0.5rem 1rem",
                                                    fontSize: "0.9rem",
                                                    fontWeight: 600,
                                                    color: "#22c55e",
                                                }}
                                            >
                                                <CheckCircle size={17} />
                                                Acknowledged
                                            </div>
                                        ) : (
                                            <button
                                                style={{
                                                    padding: "0.45rem 0.95rem",
                                                    fontSize: "0.82rem",
                                                    fontWeight: 600,
                                                    backgroundColor: "#FFFFFF",
                                                    border: "1px solid var(--border)",
                                                    borderRadius: "8px",
                                                    color: "#010101",
                                                    cursor: "pointer",
                                                    boxShadow: "0 1px 3px rgba(0,0,0,0.04)"
                                                }}
                                                disabled={acknowledging[alert.id]}
                                                onClick={() =>
                                                    handleAcknowledge(alert.id)
                                                }
                                            >
                                                {acknowledging[alert.id]
                                                    ? "Acknowledging..."
                                                    : "Acknowledge"}
                                            </button>
                                        )}
                                        </div>
                                    );
                                }
                            )}
                        </div>
                    )}
            </div>
        </div>
    );
}