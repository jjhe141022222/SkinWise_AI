// ==============================================================================
// SkinWise AI — Backend-Aware API Fetch Client
// Routes relative /api/* paths seamlessly across same-origin port 3000,
// cross-port IDE live previews (e.g., localhost:5500), and file:// loads.
// ==============================================================================

const DEFAULT_LOCAL_BACKEND = "http://localhost:3000";

function isNonBackendOrigin() {
  if (typeof window === "undefined" || !window.location) return false;
  const { protocol, hostname, port, origin } = window.location;
  if (protocol === "file:") return true;
  const isLocalHost = hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
  if (isLocalHost && port && port !== "3000") return true;
  if (origin && origin !== DEFAULT_LOCAL_BACKEND && isLocalHost && !origin.endsWith(":3000")) return true;
  return false;
}

export function resolveApiUrl(path) {
  if (!path || typeof path !== "string") return path;
  if (/^https?:\/\//i.test(path)) return path;
  if (!path.startsWith("/")) return path;
  if (isNonBackendOrigin()) {
    return `${DEFAULT_LOCAL_BACKEND}${path}`;
  }
  return path;
}

export async function apiFetch(path, options = {}) {
  const targetUrl = resolveApiUrl(path);
  try {
    const resp = await fetch(targetUrl, options);
    if (!resp.ok && (resp.status === 404 || resp.status === 405) && targetUrl === path && path.startsWith("/api/")) {
      const origin = typeof window !== "undefined" ? window.location?.origin : "";
      if (origin && origin !== DEFAULT_LOCAL_BACKEND) {
        return await fetch(`${DEFAULT_LOCAL_BACKEND}${path}`, options);
      }
    }
    return resp;
  } catch (err) {
    if (targetUrl === path && path.startsWith("/api/")) {
      const origin = typeof window !== "undefined" ? window.location?.origin : "";
      if (origin && origin !== DEFAULT_LOCAL_BACKEND) {
        return await fetch(`${DEFAULT_LOCAL_BACKEND}${path}`, options);
      }
    }
    throw err;
  }
}
