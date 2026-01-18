import React from "react";
import { Navigate } from "react-router-dom";
import { getToken, getUserFromToken } from "../services/auth";

function defaultRedirectForRole(role) {
  if (role === "admin") return "/admin";
  if (role === "doctor") return "/doctor";
  return "/patient";
}

export default function ProtectedRoute({ children, allowedRoles }) {
  const token = getToken();
  if (!token) return <Navigate to="/login" replace />;
  const user = getUserFromToken();
  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    if (!allowedRoles.includes(user.role)) {
      // redirect to user's dashboard
      const redirect = defaultRedirectForRole(user.role);
      return <Navigate to={redirect} replace />;
    }
  }

  return children;
}
