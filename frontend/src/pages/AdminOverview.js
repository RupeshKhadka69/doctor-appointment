import React, { useEffect, useState } from "react";
import { fetchAdminOverview } from "../services/api";

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchAdminOverview()
      .then((res) => mounted && setStats(res))
      .catch((err) => {
        console.error(err);
        if (!mounted) return;
        setError(err?.response?.data?.error || err.message || "Failed");
      })
      .finally(() => mounted && setLoading(false));
    return () => (mounted = false);
  }, []);

  if (loading) return <p>Loading overview...</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;

  return (
    <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
      <div style={{ padding: 12, border: "1px solid #ddd", borderRadius: 6 }}>
        <div style={{ fontSize: 12, color: "#666" }}>Total doctors</div>
        <div style={{ fontSize: 20, fontWeight: "bold" }}>
          {stats.totalDoctors}
        </div>
      </div>

      <div style={{ padding: 12, border: "1px solid #ddd", borderRadius: 6 }}>
        <div style={{ fontSize: 12, color: "#666" }}>Appointments today</div>
        <div style={{ fontSize: 20, fontWeight: "bold" }}>
          {stats.appointmentsToday}
        </div>
      </div>

      <div style={{ padding: 12, border: "1px solid #ddd", borderRadius: 6 }}>
        <div style={{ fontSize: 12, color: "#666" }}>Emergency pending</div>
        <div style={{ fontSize: 20, fontWeight: "bold", color: "#b71c1c" }}>
          {stats.emergencyCount}
        </div>
      </div>
    </div>
  );
}
