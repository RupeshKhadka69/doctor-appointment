import React, { useEffect, useState } from "react";
import { fetchDoctors } from "../services/api";

export default function DoctorList() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    fetchDoctors()
      .then((res) => {
        if (mounted) setDoctors(res);
      })
      .catch((err) => {
        if (mounted) setError(err?.response?.data?.error || "Failed to load");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <p>Loading doctors...</p>;
  if (error) return <p>Error: {error}</p>;

  if (!doctors || doctors.length === 0) return <p>No doctors available.</p>;

  return (
    <div>
      <h3>Doctors</h3>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Department</th>
            <th>Working Time</th>
            <th>Slot Duration (min)</th>
          </tr>
        </thead>
        <tbody>
          {doctors.map((d) => (
            <tr key={d._id}>
              <td>{d.name}</td>
              <td>{d.department}</td>
              <td>
                {d.startTime} - {d.endTime}
              </td>
              <td>{d.slotDuration}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
