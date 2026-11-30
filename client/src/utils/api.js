export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");
export const AUTH_TOKEN_KEY = "access_token";
export const AUTH_USER_KEY = "auth_user";

export async function responseError(response, fallback) {
  try {
    const payload = await response.json();
    const message = payload.message;
    return Array.isArray(message) ? message.join(", ") : message || fallback;
  } catch {
    return fallback;
  }
}

export function notifyAuthChanged() {
  window.dispatchEvent(new Event("auth-changed"));
}
