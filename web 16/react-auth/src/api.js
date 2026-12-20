
const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export async function apiRequest(endpoint, token, options = {}) {
  const headers = {
    ...options.headers
  };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers
    });
  } catch {
    throw new Error(
      "Unable to connect to backend. Check your server."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || `Server error: ${response.status}`
    );
  }

  return data;
}
