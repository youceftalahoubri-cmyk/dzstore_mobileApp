import { API_ORIGIN } from "../api/config";

// Product images may be absolute (https://...) or relative (/products/x.png)
// served by the backend. Resolve relative paths against the API ORIGIN
// (the base URL without the trailing "/api").
export function resolveImage(imageUrl) {
  if (!imageUrl) return null;
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  if (imageUrl.startsWith("/")) return `${API_ORIGIN}${imageUrl}`;
  return `${API_ORIGIN}/${imageUrl}`;
}
