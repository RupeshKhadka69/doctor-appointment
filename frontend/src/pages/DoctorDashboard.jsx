import React, { useEffect, useState } from "react";
import {
  fetchPendingRequestsForDoctor,
  fetchScheduledRequestsForDoctor,
  scheduleNextForDoctor,
} from "../services/api";

export default function DoctorDashboard() {
  const [pending, setPending] = useState([]);
  const [scheduled, setScheduled] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [p, s] = await Promise.all([
        fetchPendingRequestsForDoctor(),
        fetchScheduledRequestsForDoctor(),
      ]);
      setPending(Array.isArray(p) ? p : []);
      setScheduled(Array.isArray(s) ? s : []);
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.error || err.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleScheduleNext = async () => {
    if (!window.confirm("Schedule the next pending request?")) return;
    try {
      setBusy(true);
      await scheduleNextForDoctor();
      await load();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.error || "Failed to schedule");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;

  return (
    <div>
      <h2>Doctor Dashboard</h2>

      <section style={{ marginBottom: 20 }}>
        <h3>Pending Requests</h3>
        <div style={{ marginBottom: 8 }}>
          <button onClick={handleScheduleNext} disabled={busy || pending.length === 0}>
            {busy ? "Scheduling..." : "Schedule Next"}
          </button>
        </div>
        {pending.length === 0 ? (
          <p>No pending requests.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: 8 }}>Patient</th>
                <th style={{ textAlign: "left", padding: 8 }}>Priority</th>
                <th style={{ textAlign: "left", padding: 8 }}>Requested At</th>
                <th style={{ textAlign: "left", padding: 8 }}>Notes</th>
              </tr>
            </thead>
            <tbody>
              {pending.map((r) => (
                <tr key={r._id} style={{ borderTop: "1px solid #eee" }}>
                  <td style={{ padding: 8 }}>{r.patient?.name} ({r.patient?.email})</td>
                  <td style={{ padding: 8 }}>{r.isEmergency ? "Emergency" : "Normal"}</td>
                  <td style={{ padding: 8 }}>{new Date(r.requestedAt).toLocaleString()}</td>
                  <td style={{ padding: 8 }}>{r.notes || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section>
        <h3>Scheduled Appointments (Today/Upcoming)</h3>
        {scheduled.length === 0 ? (
          <p>No scheduled appointments.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: 8 }}>Patient</th>
                <th style={{ textAlign: "left", padding: 8 }}>Priority</th>
                <th style={{ textAlign: "left", padding: 8 }}>Slot</th>
                <th style={{ textAlign: "left", padding: 8 }}>Notes</th>
              </tr>
            </thead>
            <tbody>
              {scheduled.map((r) => (
                <tr key={r._id} style={{ borderTop: "1px solid #eee" }}>
                  <td style={{ padding: 8 }}>{r.patient?.name} ({r.patient?.email})</td>
                  <td style={{ padding: 8 }}>{r.isEmergency ? "Emergency" : "Normal"}</td>
                  <td style={{ padding: 8 }}>{r.scheduledAt ? new Date(r.scheduledAt).toLocaleString() : "-"}</td>
                  <td style={{ padding: 8 }}>{r.notes || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
