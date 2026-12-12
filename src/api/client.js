// Axios instance shared by every API module.
//
// Why Axios here (instead of fetch):
//  - request interceptor injects the JWT from SecureStore on every protected call;
//  - response interceptor normalises every failure into one friendly AppError shape;
//  - a single place implements the "sleeping server" retry and 401 logout.
import axios from "axios";
import { getToken, clearSession } from "../storage/session";
import { API_BASE_URL } from "./config";

// One normalised error type for the whole app. Screens only read these fields,
// so no raw Axios/stack information ever reaches the UI.
export class AppError extends Error {
  constructor(message, { status = 0, errors = [], code = "unknown" } = {}) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.errors = errors;
    this.code = code; // network | timeout | server | http | unauthorized | configuration | unknown
  }
}

const REQUEST_TIMEOUT_MS = 60000;

// Shared instance. The baseURL may be empty; we still let requests fail
// visibly via the interceptors rather than crashing at import time.
export const client = axios.create({
  baseURL: API_BASE_URL || "/api",
  timeout: REQUEST_TIMEOUT_MS,
  headers: { "Content-Type": "application/json" },
});

// Optional hook so the auth context can react to a 401 (logout + show login).
let onUnauthorized = null;
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

// ---- Request interceptor: attach the Bearer token ----
client.interceptors.request.use(async (config) => {
  // Auth endpoints opt out by setting config.skipAuth = true.
  if (!config.skipAuth) {
    const token = await getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---- Response interceptor: normalise errors, retry a sleeping server once ----
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config || {};
    const response = error.response;

    // 401 on a protected request -> clear session and notify the app.
    if (response && response.status === 401 && !config.skipAuth && !config._retried401) {
      config._retried401 = true;
      await clearSession();
      if (onUnauthorized) onUnauthorized();
      throw new AppError(
        (response.data && response.data.message) || "Your session has expired, please sign in again",
        { status: 401, code: "unauthorized" }
      );
    }

    // No response -> network-level failure (offline / timeout / server asleep).
    if (!response) {
      const isTimeout = error.code === "ECONNABORTED" || /timeout/i.test(error.message || "");
      // One automatic retry for a sleeping free Render server / transient drop.
      if (!config._retried && !isTimeout) {
        config._retried = true;
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return client(config);
      }
      if (isTimeout) {
        throw new AppError("The server is waking up, please wait... Tap to retry.", { code: "timeout" });
      }
      throw new AppError("Cannot reach the server. The server may be waking up, please wait...", {
        code: "network",
      });
    }

    // 5xx -> generic server message (never expose internals).
    if (response.status >= 500) {
      throw new AppError("Something went wrong on the server. Please try again.", {
        status: response.status,
        code: "server",
      });
    }

    // 4xx -> surface the backend message and errors[] array.
    const data = response.data || {};
    throw new AppError(data.message || `Request failed (${response.status})`, {
      status: response.status,
      errors: Array.isArray(data.errors) ? data.errors : [],
      code: "http",
    });
  }
);

// Small helper so components can read a human message from any thrown value.
export function toMessage(error, fallback = "Something went wrong. Please try again.") {
  if (error instanceof AppError) return error.message;
  return fallback;
}

// Treat "device has no network" up front to give the exact required message.
export function offlineError() {
  return new AppError("No internet connection. Check your network and try again.", { code: "network" });
}
