import axios from "axios";

import type { InternalAxiosRequestConfig } from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const TOKEN_KEY = "token";

const USER_KEY = "user";

interface RetryRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// MAIN AXIOS INSTANCE
const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

// SEPARATE REFRESH INSTANCE
const refreshClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

// TRACK ONGOING REFRESH REQUEST
let refreshPromise: Promise<string> | null = null;
let isLoggingOut = false;

// REFRESH ACCESS TOKEN
const refreshAccessToken = async (): Promise<string> => {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post("/auth/refresh")
      .then((response) => {
        const newToken: string = response.data.data.token;

        if (!sessionStorage.getItem(TOKEN_KEY)) {
          throw new Error("Session has ended");
        }

sessionStorage.setItem(TOKEN_KEY, newToken);

// NOTIFY REACT THAT THE TOKEN HAS CHANGED
window.dispatchEvent(new Event("auth:token-refreshed"));

return newToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

// REQUEST INTERCEPTOR
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem(TOKEN_KEY);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  },
);

// RESPONSE INTERCEPTOR
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    if (isLoggingOut) {
      return Promise.reject(error);
    }
    const originalRequest = error.config as RetryRequestConfig | undefined;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const url = originalRequest.url || "";

    const isAuthRequest =
      url.includes("/auth/login") ||
      url.includes("/auth/register") ||
      url.includes("/auth/refresh") ||
      url.includes("/auth/logout");

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isAuthRequest
    ) {
      originalRequest._retry = true;

      try {
        const currentToken = sessionStorage.getItem(TOKEN_KEY);

        if (!currentToken) {
          throw new Error("No active session");
        }

        const previousAuthorization = originalRequest.headers.Authorization;

        let newToken: string;

        if (
          previousAuthorization &&
          previousAuthorization !== `Bearer ${currentToken}`
        ) {
          newToken = currentToken;
        } else {
          newToken = await refreshAccessToken();
        }

        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        return api(originalRequest);
      } catch (refreshError) {
        if (isLoggingOut) {
          return Promise.reject(refreshError);
        }
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);

        window.location.href = "/login";

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

// LOGOUT FROM BACKEND
export const logoutFromServer =
  async (): Promise<void> => {
    isLoggingOut = true;

    try {
      // WAIT FOR ANY ONGOING TOKEN REFRESH
      if (refreshPromise) {
        await refreshPromise.catch(() => undefined);
      }

      // REVOKE SESSION
      await refreshClient.post("/auth/logout");
    } finally {
      isLoggingOut = false;
    }
  };

export default api;
