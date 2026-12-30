import { request } from "./request.js";

export function getMe() {
  return request("/api/auth/me");
}

export function register(details) {
  return request("/api/auth/register", { method: "POST", body: details });
}

export function login(details) {
  return request("/api/auth/login", { method: "POST", body: details });
}

export function logout() {
  return request("/api/auth/logout", { method: "POST" });
}