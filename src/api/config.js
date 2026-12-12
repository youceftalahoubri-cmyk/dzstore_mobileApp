// Central API configuration.
//
// The base URL comes from EXPO_PUBLIC_API_URL (inlined at build time by Expo)
// and is also available via Constants.expoConfig.extra.apiUrl as a fallback.
// It must include the trailing "/api", e.g. http://192.168.1.20:4000/api
import Constants from "expo-constants";

function readEnv() {
  // Inlined EXPO_PUBLIC_* value (preferred).
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv && fromEnv.trim()) return fromEnv.trim();
  // Fallback from app.config.js extra.
  const fromExtra = Constants?.expoConfig?.extra?.apiUrl;
  if (fromExtra && String(fromExtra).trim()) return String(fromExtra).trim();
  return "";
}

// Strip a trailing slash so paths like `${BASE}/products` are clean.
export const API_BASE_URL = readEnv().replace(/\/$/, "");

// True when a base URL was provided. The app shows a configuration error screen
// (not a crash) when this is false in development.
export const isApiConfigured = API_BASE_URL.length > 0;

// The server origin (without the trailing "/api"), used to resolve relative
// product image paths such as "/products/pulse-x2-smartphone.webp".
export const API_ORIGIN = API_BASE_URL.replace(/\/api$/, "");
