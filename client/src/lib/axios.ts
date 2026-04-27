import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";

import { ROUTES, STORAGE_KEYS } from "./constants";
import { useAuthStore } from "../store/authStore";

type RefreshResponse = {
  accessToken: string;
};

type ApiErrorPayload = {
  statusCode?: number;
  message?: string;
};

function getBaseUrl(): string {
  const env = import.meta.env;
  const baseUrl =
    typeof env.VITE_API_BASE_URL === "string" ? env.VITE_API_BASE_URL : "";
  if (!baseUrl) {
    return "http://localhost:5001/api";
  }
  return baseUrl;
}

export const api: AxiosInstance = axios.create({
  baseURL: getBaseUrl(),
  withCredentials: true,
  timeout: 25_000,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token =
    useAuthStore.getState().accessToken ??
    localStorage.getItem(STORAGE_KEYS.accessToken);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const resp = await axios.post<{
        statusCode: number;
        message: string;
        data: RefreshResponse;
      }>(`${getBaseUrl()}/auth/refresh-token`, null, {
        withCredentials: true,
        timeout: 25_000,
      });

      const accessToken = resp.data.data.accessToken;
      useAuthStore.getState().setAccessToken(accessToken);
      return accessToken;
    } catch {
      useAuthStore.getState().logout();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

type RetriableConfig = AxiosRequestConfig & { _retry?: boolean };

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    const axiosError = error as AxiosError<ApiErrorPayload>;
    const status = axiosError.response?.status;
    const originalRequest = axiosError.config as RetriableConfig | undefined;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        originalRequest.headers = {
          ...(originalRequest.headers ?? {}),
          Authorization: `Bearer ${newToken}`,
        };
        return api.request(originalRequest);
      }

      window.location.assign(ROUTES.login);
    }

    return Promise.reject(error);
  },
);

