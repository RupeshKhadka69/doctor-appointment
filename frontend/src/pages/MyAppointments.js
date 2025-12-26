import React, { useEffect, useState } from "react";
import { fetchMyRequests } from "../services/api";

function formatDateTime(val) {
  if (!val) return "Not assigned";
  try {
    return new Date(val).toLocaleString();
  } catch (e) {
    return String(val);
  }
}

export default function MyAppointments() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchMyRequests()
      .then((res) => {
        if (!mounted) return;
        setRequests(Array.isArray(res) ? res : []);
      })
      .catch((err) => {
        console.error(err);
        if (!mounted) return;
        setError(err?.response?.data?.error || err.message || "Failed to load");
      })
      .finally(() => mounted && setLoading(false));

    return () => (mounted = false);
  }, []);

  return (
    <div>
      <h2>My Appointments</h2>

      {loading ? (
        <p>Loading your requests...</p>
      ) : error ? (
        <p style={{ color: "red" }}>Error: {error}</p>
      ) : requests.length === 0 ? (
        <p>No appointment requests yet.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ borderCollapse: "collapse", width: "100%" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: 8 }}>Doctor</th>
                <th style={{ textAlign: "left", padding: 8 }}>Preferred</th>
                <th style={{ textAlign: "left", padding: 8 }}>Assigned slot</th>
                <th style={{ textAlign: "left", padding: 8 }}>Priority</th>
                <th style={{ textAlign: "left", padding: 8 }}>Waiting (min)</th>
                <th style={{ textAlign: "left", padding: 8 }}>Status</th>
                <th style={{ textAlign: "left", padding: 8 }}>Requested</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => {
                // multiple possible fields may hold assigned slot depending on backend
                const assigned =
                  r.assignedSlot ||
                  r.scheduledAt ||
                  r.appointmentStart ||
                  r.start ||
                  r.assignedStart;
                return (
                  <tr key={r._id} style={{ borderTop: "1px solid #eee" }}>
                    <td style={{ padding: 8 }}>
                      {r.doctor?.name} <br />
                      <small style={{ color: "#555" }}>
                        {r.doctor?.department}
                      </small>
                    </td>
                    <td style={{ padding: 8 }}>
                      {r.preferredDate
                        ? new Date(r.preferredDate).toLocaleDateString()
                        : "-"}
                    </td>
                    <td style={{ padding: 8 }}>{formatDateTime(assigned)}</td>
                    <td style={{ padding: 8 }}>
                      {r.isEmergency ? "Emergency" : "Normal"}
                    </td>
                    <td style={{ padding: 8 }}>
                      {r.waitingTimeMinutes ?? "N/A"}
                    </td>
                    <td style={{ padding: 8 }}>{r.status}</td>
                    <td style={{ padding: 8 }}>
                      {r.requestedAt
                        ? new Date(r.requestedAt).toLocaleString()
                        : "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
