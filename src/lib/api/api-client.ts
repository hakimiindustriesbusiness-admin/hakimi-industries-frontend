import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from "axios";
import { siteConfig } from "@/config/site.config";
import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from "@/lib/constants/auth.constants";
import { parseApiError } from "@/lib/api/api-error";

function getCsrfTokenFromCookie(): string | null {
  if (typeof document === "undefined") return null;
  const pattern = new RegExp(`(?:^|;\\s*)${CSRF_COOKIE_NAME}=([^;]*)`);
  const match = document.cookie.match(pattern);
  return match ? decodeURIComponent(match[1]) : null;
}

function attachCsrfHeader(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  const method = config.method?.toUpperCase() ?? "GET";
  if (["GET", "HEAD", "OPTIONS"].includes(method)) {
    return config;
  }

  const token = getCsrfTokenFromCookie();
  if (token) {
    config.headers.set(CSRF_HEADER_NAME, token);
  }
  return config;
}

function createApiClient(): AxiosInstance {
  const client = axios.create({
    baseURL: siteConfig.apiBaseUrl,
    withCredentials: true,
    timeout: 30_000,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
  });

  client.interceptors.request.use(attachCsrfHeader);

  client.interceptors.response.use(
    (response) => response,
    (error) => Promise.reject(parseApiError(error))
  );

  return client;
}

export const apiClient = createApiClient();