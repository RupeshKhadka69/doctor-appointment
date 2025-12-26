import React from "react";
import AddDoctor from "./AddDoctor";
import DoctorList from "./DoctorList";
import AdminOverview from "./AdminOverview";

export default function AdminDashboard() {
  return (
    <div>
      <h2>Admin Dashboard</h2>
      <AdminOverview />
      <AddDoctor />
      <hr />
      <DoctorList />
    </div>
  );
}
