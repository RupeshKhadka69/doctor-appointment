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
      <h3 className="text-xl font-semibold mb-4">Doctors</h3>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-muted text-left">
              <th className="p-3 text-sm font-medium">Name</th>
              <th className="p-3 text-sm font-medium">Department</th>
              <th className="p-3 text-sm font-medium">Working Time</th>
              <th className="p-3 text-sm font-medium">Slot</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((d) => (
              <tr key={d._id} className="border-t">
                <td className="p-3">{d.name}</td>
                <td className="p-3">{d.department}</td>
                <td className="p-3">
                  {d.startTime} - {d.endTime}
                </td>
                <td className="p-3">{d.slotDuration} min</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
