import React from "react";
import AddDoctor from "./AddDoctor";
import DoctorList from "./DoctorList";
import AdminOverview from "./AdminOverview";

export default function AdminDashboard() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">
      <h2 className="text-3xl font-semibold">Admin Dashboard</h2>

      <AdminOverview />

      <section className="bg-background rounded-xl border p-6">
        <AddDoctor />
      </section>

      <section className="bg-background rounded-xl border p-6">
        <DoctorList />
      </section>
    </div>
  );
}
