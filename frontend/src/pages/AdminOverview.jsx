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
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="rounded-lg border p-4">
        <p className="text-sm text-muted-foreground">Total doctors</p>
        <p className="text-2xl font-semibold">{stats.totalDoctors}</p>
      </div>

      <div className="rounded-lg border p-4">
        <p className="text-sm text-muted-foreground">Appointments today</p>
        <p className="text-2xl font-semibold">{stats.appointmentsToday}</p>
      </div>

      <div className="rounded-lg border p-4">
        <p className="text-sm text-muted-foreground">Emergency pending</p>
        <p className="text-2xl font-semibold text-red-600">
          {stats.emergencyCount}
        </p>
      </div>
    </div>
  );
}
