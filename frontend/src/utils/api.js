const LOCAL_API = "http://localhost:5000";
const CLOUD_API = "https://ai-study-material-generator-xwx7.onrender.com";

let activeBaseUrl =
  import.meta.env.VITE_API_URL ||
  localStorage.getItem("preferred_api_url") ||
  LOCAL_API;

export function getApiBaseUrl() {
  return activeBaseUrl;
}

export function setApiBaseUrl(url) {
  activeBaseUrl = url;
  localStorage.setItem("preferred_api_url", url);
}

/**
 * Wrapper around fetch that automatically attaches JWT Authorization headers,
 * handles JSON serialization, and falls back between local and cloud backends
 * if the local server is offline or its local MongoDB is not connected (503).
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
  const fallbackUrl =
    primaryUrl === LOCAL_API ? CLOUD_API : LOCAL_API;

  try {
    const response = await fetch(`${primaryUrl}${endpoint}`, fetchConfig);

    // If local server is running but local MongoDB is disconnected (503), fall back to live cloud API
    if (response.status === 503 && primaryUrl === LOCAL_API) {
      const fallbackResponse = await fetch(
        `${CLOUD_API}${endpoint}`,
        fetchConfig
      );
      activeBaseUrl = CLOUD_API;
      return fallbackResponse;
    }

    return response;
  } catch (networkError) {
    // If primary backend is unreachable (e.g., local server not started), automatically use fallback
    try {
      const fallbackResponse = await fetch(
        `${fallbackUrl}${endpoint}`,
        fetchConfig
      );
      activeBaseUrl = fallbackUrl;
      return fallbackResponse;
    } catch {
      throw networkError;
    }
  }
}

export { LOCAL_API, CLOUD_API };
