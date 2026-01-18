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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, User, Stethoscope, CalendarPlus } from "lucide-react"
// import "./index.css"
import Navbar from "./components/Navbar";
import Home from "./pages/Home";

function AppRouter() {
  const [appointments, setAppointments] = useState([]);
  const [user, setUser] = useState(null);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const navigate = useNavigate();
   const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log("hello")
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
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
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
console.log("user in appjs:", user);
  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} onLogout={handleLogout} />

    


  


      <Routes>
        <Route
          path="/"
          element={
            <Home user={user} loading={loading} appointments={appointments} />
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
