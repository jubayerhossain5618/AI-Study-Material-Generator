const LOCAL_API = "http://localhost:5000";
const CLOUD_API = "https://ai-study-material-generator-xwx7.onrender.com";

function isLocalEnvironment() {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.startsWith("192.168.") ||
    host.startsWith("10.")
  );
}

let activeBaseUrl =
  import.meta.env.VITE_API_URL ||
  (isLocalEnvironment() ? LOCAL_API : CLOUD_API);

// Never accidentally stick to http://localhost on a deployed HTTPS origin
if (!isLocalEnvironment() && activeBaseUrl.includes("localhost")) {
  activeBaseUrl = CLOUD_API;
}

export function getApiBaseUrl() {
  return activeBaseUrl;
}

export function setApiBaseUrl(url) {
  activeBaseUrl = url;
}

/**
 * Wrapper around fetch that automatically attaches JWT Authorization headers,
 * handles JSON serialization, and uses the live Render cloud backend in production
 * while supporting localhost + cloud fallback during local development.
 */
export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem("token");
  const headers = { ...(options.headers || {}) };

  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  let body = options.body;
  if (
    body &&
    typeof body === "object" &&
    !(body instanceof FormData) &&
    !(body instanceof Blob)
  ) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }

  const fetchConfig = {
    ...options,
    headers,
    body,
  };

  const primaryUrl = activeBaseUrl.replace(/\/$/, "");
  const canFallbackToCloud = isLocalEnvironment() && primaryUrl === LOCAL_API;

  try {
    const response = await fetch(`${primaryUrl}${endpoint}`, fetchConfig);

    // During local dev, if local server's MongoDB isn't running (503), fall back to cloud API
    if (response.status === 503 && canFallbackToCloud) {
      const fallbackResponse = await fetch(
        `${CLOUD_API}${endpoint}`,
        fetchConfig
      );
      activeBaseUrl = CLOUD_API;
      return fallbackResponse;
    }

    return response;
  } catch (networkError) {
    // During local dev, if local server isn't started, fall back to cloud API
    if (canFallbackToCloud) {
      try {
        const fallbackResponse = await fetch(
          `${CLOUD_API}${endpoint}`,
          fetchConfig
        );
        activeBaseUrl = CLOUD_API;
        return fallbackResponse;
      } catch {
        throw networkError;
      }
    }
    throw networkError;
  }
}

export { LOCAL_API, CLOUD_API };
