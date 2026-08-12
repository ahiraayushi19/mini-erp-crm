// Base URL of the backend API.
// In development it falls back to localhost:5000.
// In production, set VITE_API_URL in your hosting provider's environment
// variables to the deployed backend URL (e.g. https://your-backend.onrender.com).
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const TOKEN_KEY = "mini_erp_token";

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);

export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const clearToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

// Wraps fetch and automatically attaches the Authorization header when a
// token is present. If the server responds 401 (expired/invalid token),
// clears the stored token and redirects to the login page.
export const authFetch = async (
  path: string,
  options: RequestInit = {}
): Promise<Response> => {
  const token = getToken();

  const headers = new Headers(options.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    clearToken();
    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
  }

  return response;
};
