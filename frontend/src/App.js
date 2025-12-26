import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import RequestAppointment from "./pages/RequestAppointment";
import MyAppointments from "./pages/MyAppointments";
import { fetchAppointments, fetchDoctorDashboard } from "./services/api";
import { setToken, clearToken, getUserFromToken } from "./services/auth";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminDashboard from "./pages/AdminDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";

function AppRouter() {
  const [appointments, setAppointments] = useState([]);
  const [user, setUser] = useState(null);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const tokenUser = getUserFromToken();
    if (tokenUser) setUser(tokenUser);
    // if doctor, fetch doctor profile/dashboard
    if (tokenUser && tokenUser.role === "doctor") {
      fetchDoctorDashboard()
        .then((res) => setDoctorProfile(res.doctor || null))
        .catch((err) => console.error("Failed to load doctor dashboard", err));
    }
    fetchAppointments()
      .then(setAppointments)
      .catch((err) => console.error(err));
  }, []);

  function handleAuth(loggedUser, token) {
    setUser(loggedUser);
    setToken(token);
    // redirect based on role
    const role = loggedUser?.role || getUserFromToken()?.role;
    if (role === "admin") navigate("/admin");
    else if (role === "doctor") {
      // fetch doctor profile/dashboard then go to doctor dashboard
      fetchDoctorDashboard()
        .then((res) => {
          setDoctorProfile(res.doctor || null);
          navigate("/doctor");
        })
        .catch((err) => {
          console.error("Failed to load doctor dashboard", err);
          navigate("/doctor");
        });
    } else navigate("/patient");
  }

  function handleLogout() {
    clearToken();
    setUser(null);
    setDoctorProfile(null);
    navigate("/");
  }

  function handleProfileUpdated(updatedUser) {
    setUser(updatedUser);
  }

  return (
    <div style={{ padding: 20, fontFamily: "Arial, sans-serif" }}>
      <h1>Smart Doctor Appointment Scheduler</h1>

      <nav style={{ marginBottom: 12 }}>
        <button onClick={() => navigate("/")}>Home</button>{" "}
        {!user && (
          <button onClick={() => navigate("/register")}>Register</button>
        )}
        {!user && <button onClick={() => navigate("/login")}>Login</button>}
        {user && (
          <button onClick={() => navigate("/request")}>
            Request Appointment
          </button>
        )}
        {user && (
          <button onClick={() => navigate("/my")}>My Appointments</button>
        )}
        {user && <button onClick={() => navigate("/profile")}>Profile</button>}
        {user && <button onClick={handleLogout}>Logout</button>}
      </nav>

      <Routes>
        <Route
          path="/"
          element={
            <div>
              <h2>Appointments</h2>
              {appointments.length === 0 ? (
                <p>No appointments yet.</p>
              ) : (
                <ul>
                  {appointments.map((a) => (
                    <li key={a._id}>
                      <strong>{a.patientName}</strong> with{" "}
                      <em>{a.doctorName}</em> —{" "}
                      {new Date(a.start).toLocaleString()} to{" "}
                      {new Date(a.end).toLocaleString()}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          }
        />

        <Route path="/register" element={<Register onAuth={handleAuth} />} />
        <Route path="/login" element={<Login onAuth={handleAuth} />} />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile user={user} onProfileUpdated={handleProfileUpdated} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/request"
          element={
            <ProtectedRoute allowedRoles={["patient"]}>
              <RequestAppointment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my"
          element={
            <ProtectedRoute allowedRoles={["patient"]}>
              <MyAppointments />
            </ProtectedRoute>
          }
        />

        {/* Role dashboards (placeholders) */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patient"
          element={
            <ProtectedRoute allowedRoles={["patient"]}>
              <div>
                <h2>Patient Dashboard</h2>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}
