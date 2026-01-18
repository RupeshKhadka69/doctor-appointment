// simple token handling: localStorage-backed
const TOKEN_KEY = "auth_token";

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// Decode JWT payload without external dependency
export function decodeToken(token) {
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decodeURIComponent(escape(json)));
  } catch (err) {
    return null;
  }
}

export function getUserFromToken() {
  const token = getToken();
  const payload = decodeToken(token);
  if (!payload) return null;
  // payload should contain userId and role per backend
  return { userId: payload.userId, role: payload.role, email: payload.email , name: payload.name};
}
