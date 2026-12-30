import "server-only";
import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ApiResponse } from "@shopease/shared";
import { SESSION_COOKIE } from "./session-cookie";

/** Admin talks to the API only from the server (server components / server actions). */
export const BASE_URL = process.env.API_URL ?? "http://localhost:8080";

/** The API passes images on to Cloudinary, which can take a while on a slow connection. */
const UPLOAD_TIMEOUT = 40000;

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Attach the admin's token from the httpOnly session cookie to every request.
api.interceptors.request.use(async (config) => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (config.data instanceof FormData) config.timeout = UPLOAD_TIMEOUT;
  return config;
});

export type ValidationIssue = { path: (string | number)[]; message: string };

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

  /** Validation issues sent by the API in `data.issues` (400 responses). */
  get issues(): ValidationIssue[] | undefined {
    return (this.data as { issues?: ValidationIssue[] } | null)?.issues;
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
          : "Cannot reach the API. Is it running?");
    return Promise.reject(new ApiError(message, statusCode, body?.data ?? null));
  },
);

/* ---------- Helpers for each HTTP method: resolve to the full envelope { success, statusCode, message, data } ---------- */

type RequestOptions = AxiosRequestConfig & {
  /** Redirect to /logout when the API rejects the token (default true). Turn off for the login call. */
  redirectOn401?: boolean;
};

async function request<T>({ redirectOn401 = true, ...config }: RequestOptions): Promise<ApiResponse<T>> {
  try {
    const res = await api.request<ApiResponse<T>>(config);
    if (!res.data.success) throw new ApiError(res.data.message, res.data.statusCode, res.data.data);
    return res.data;
  } catch (err) {
    // redirect() throws, so it must run outside axios' interceptor chain.
    if (redirectOn401 && err instanceof ApiError && err.statusCode === 401) redirect("/logout");
    throw err;
  }
}

export function get<T>(url: string, params?: object, config?: RequestOptions) {
  return request<T>({ ...config, method: "GET", url, params });
}

export function post<T, P = unknown>(url: string, payload?: P, config?: RequestOptions) {
  return request<T>({ ...config, method: "POST", url, data: payload });
}

export function put<T, P = unknown>(url: string, payload?: P, config?: RequestOptions) {
  return request<T>({ ...config, method: "PUT", url, data: payload });
}

export function patch<T, P = unknown>(url: string, payload?: P, config?: RequestOptions) {
  return request<T>({ ...config, method: "PATCH", url, data: payload });
}

export function del<T>(url: string, payload?: unknown, config?: RequestOptions) {
  return request<T>({ ...config, method: "DELETE", url, data: payload });
}

export const http = { get, post, put, patch, delete: del };
