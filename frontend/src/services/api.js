import axios from "axios";
import { getToken } from "./auth";

const api = axios.create({
  baseURL: "http://localhost:5000/", // relative; in dev use proxy or absolute URL
  headers: { "Content-Type": "application/json" },
});

// attach token automatically
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function register(data) {
  return api.post("/api/auth/register", data).then((res) => res.data);
}

export function login(data) {
  return api.post("/api/auth/login", data).then((res) => res.data);
}

export function updateProfile(data) {
  return api.put("/api/auth/profile", data).then((res) => res.data);
}

export function fetchAppointments() {
  return api.get("/api/appointments").then((res) => res.data);
}

export function fetchDoctors() {
  return api.get("/api/doctors").then((res) => res.data);
}

export function addDoctor(data) {
  return api.post("/api/doctors", data).then((res) => res.data);
}

// api when patient request for appoitment
export function requestAppointment(data) {
  return api.post("/api/appointments/request", data).then((res) => res.data);
}

export function fetchMyRequests() {
  return api.get("/api/appointments/requests/mine").then((res) => res.data);
}

export function fetchAdminOverview() {
  return api.get("/api/admin/overview").then((res) => res.data);
}

export function fetchScheduledRequests() {
  return api
    .get("/api/appointments/requests/scheduled")
    .then((res) => res.data);
}

// doctor-scoped endpoints
export function fetchPendingRequestsForDoctor() {
  return api.get("/api/appointment-requests/pending").then((res) => res.data);
}

export function fetchScheduledRequestsForDoctor() {
  return api.get("/api/appointment-requests/scheduled").then((res) => res.data);
}

export function scheduleNextForDoctor() {
  return api.post("/api/doctors/schedule-next").then((res) => res.data);
}

export function completeRequest(id) {
  return api
    .patch(`/api/appointments/requests/${id}/complete`)
    .then((res) => res.data);
}

// Wait time and queue tracking endpoints
export function getWaitTime(appointmentId) {
  return api
    .get(`/api/appointment-requests/${appointmentId}/wait-time`)
    .then((res) => res.data);
}

export function getDoctorQueueStatus() {
  return api.get("/api/doctors/queue-status").then((res) => res.data);
}

export function startAppointment(appointmentId) {
  return api
    .post(`/api/doctors/start-appointment/${appointmentId}`)
    .then((res) => res.data);
}

export function completeAppointment(appointmentId) {
  return api
    .post(`/api/doctors/complete-appointment/${appointmentId}`)
    .then((res) => res.data);
}

export default api;

export function fetchDoctorDashboard() {
  return api.get("/api/doctors/dashboard").then((res) => res.data);
}
