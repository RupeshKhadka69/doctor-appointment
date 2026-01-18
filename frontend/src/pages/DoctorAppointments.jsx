import React, { useEffect, useState } from "react";
import { fetchScheduledRequests, completeRequest } from "../services/api";

export default function DoctorAppointments({ doctor }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null);

  const load = () => {
    setLoading(true);
    fetchScheduledRequests()
      .then((res) => setRequests(Array.isArray(res) ? res : []))
      .catch((err) => {
        console.error(err);
        setError(err?.response?.data?.error || err.message || "Failed to load");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleComplete = async (id) => {
    if (!window.confirm("Mark this appointment request as completed?")) return;
    try {
      setBusy(id);
      await completeRequest(id);
      // refresh
      await load();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.error || "Failed to complete request");
    } finally {
      setBusy(null);
    }
  };

  if (loading) return <p>Loading scheduled requests...</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;

  return (
    <div>
      <h2>Scheduled Requests</h2>
      {doctor && (
        <div style={{ marginBottom: 12 }}>
          <strong>Doctor:</strong> {doctor.name}{" "}
          <small>({doctor.department})</small>
        </div>
      )}
      {requests.length === 0 ? (
        <p>No scheduled requests.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: 8 }}>Patient</th>
              <th style={{ textAlign: "left", padding: 8 }}>Doctor</th>
              <th style={{ textAlign: "left", padding: 8 }}>Preferred</th>
              <th style={{ textAlign: "left", padding: 8 }}>Assigned</th>
              <th style={{ textAlign: "left", padding: 8 }}>Status</th>
              <th style={{ textAlign: "left", padding: 8 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r._id} style={{ borderTop: "1px solid #eee" }}>
                <td style={{ padding: 8 }}>
                  {r.patient?.name} ({r.patient?.email})
                </td>
                <td style={{ padding: 8 }}>{r.doctor?.name}</td>
                <td style={{ padding: 8 }}>
                  {r.preferredDate
                    ? new Date(r.preferredDate).toLocaleDateString()
                    : "-"}
                </td>
                <td style={{ padding: 8 }}>
                  {r.scheduledAt || r.assignedSlot || r.start
                    ? new Date(
                        r.scheduledAt || r.assignedSlot || r.start
                      ).toLocaleString()
                    : "Not assigned"}
                </td>
                <td style={{ padding: 8 }}>{r.status}</td>
                <td style={{ padding: 8 }}>
                  {r.status !== "completed" && (
                    <button
                      disabled={busy === r._id}
                      onClick={() => handleComplete(r._id)}
                    >
                      {busy === r._id ? "Working..." : "Mark completed"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
