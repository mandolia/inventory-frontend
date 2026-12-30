import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import type { ApiResponse } from "@shopease/shared";

/**
 * Base URL comes from env:
 *  - NEXT_PUBLIC_API_URL is inlined into the browser bundle (client components).
 *  - API_URL is only readable on the server (server components / route handlers).
 */
export const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? process.env.API_URL ?? "http://localhost:8080";

const TOKEN_KEY = "shopease_token";

export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY)),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** The API passes images on to Cloudinary, which can take a while on a slow connection. */
const UPLOAD_TIMEOUT = 40000;

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Attach the auth token (browser only) to every request.
api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (config.data instanceof FormData) config.timeout = UPLOAD_TIMEOUT;
  return config;
});

/** Thrown for any failed request. Mirrors the API envelope: statusCode, message, data, success=false. */
export class ApiError<T = unknown> extends Error {
  readonly success = false;
  constructor(
    message: string,
    public statusCode: number,
    public data: T | null = null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

api.interceptors.response.use(
  (res) => res,
  (err: AxiosError<Partial<ApiResponse>>) => {
    const body = err.response?.data;
    const statusCode = body?.statusCode ?? err.response?.status ?? 0;
    const message =
      body?.message ??
      (err.code === "ECONNABORTED"
        ? "Request timed out"
        : err.response
          ? err.message
          : "Cannot reach the server");
    return Promise.reject(new ApiError(message, statusCode, body?.data ?? null));
  },
);

/* ---------- Helpers for each HTTP method: resolve to the full envelope { success, statusCode, message, data } ---------- */

async function request<T>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
  const res = await api.request<ApiResponse<T>>(config);
  if (!res.data.success) throw new ApiError(res.data.message, res.data.statusCode, res.data.data);
  return res.data;
}

export function get<T>(url: string, params?: object, config?: AxiosRequestConfig) {
  return request<T>({ ...config, method: "GET", url, params });
}

export function post<T, P = unknown>(url: string, payload?: P, config?: AxiosRequestConfig) {
  return request<T>({ ...config, method: "POST", url, data: payload });
}

export function put<T, P = unknown>(url: string, payload?: P, config?: AxiosRequestConfig) {
  return request<T>({ ...config, method: "PUT", url, data: payload });
}

export function patch<T, P = unknown>(url: string, payload?: P, config?: AxiosRequestConfig) {
  return request<T>({ ...config, method: "PATCH", url, data: payload });
}

export function del<T>(url: string, payload?: unknown, config?: AxiosRequestConfig) {
  return request<T>({ ...config, method: "DELETE", url, data: payload });
}

export const http = { get, post, put, patch, delete: del };
