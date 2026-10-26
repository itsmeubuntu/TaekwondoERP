// Use VITE_API_BASE_URL for a separately hosted API. An empty production
// value uses same-origin requests, suitable for a reverse-proxy deployment.

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "http://localhost:5000" : "");

// Builds a full URL for a file the backend served statically
// (e.g. student.photo === "/uploads/students/xyz.jpg").
// Returns null if there's no photo, so callers can keep their
// existing "show placeholder" logic unchanged.
export function fileUrl(path) {
  if (!path) return null;
  return `${API_BASE_URL}${path}`;
}