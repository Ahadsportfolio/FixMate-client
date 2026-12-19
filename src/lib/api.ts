"use client";

export class ApiClientError extends Error {
  status: number;
  payload?: unknown;

  constructor(status: number, message: string, payload?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.payload = payload;
  }
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: Record<string, unknown>;
}

interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  auth?: boolean;
  body?: BodyInit | Record<string, unknown> | unknown[] | null;
}

let cachedToken: string | null = null;
let cachedExpiresAt = 0;
let inFlightTokenPromise: Promise<string> | null = null;

function decodeTokenExpMs(token: string): number {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return Date.now() + 10 * 60 * 1000;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(atob(base64)) as { exp?: number };
    return typeof json.exp === "number"
      ? json.exp * 1000
      : Date.now() + 10 * 60 * 1000;
  } catch {
    return Date.now() + 10 * 60 * 1000;
  }
}

export function clearExpressToken(): void {
  cachedToken = null;
  cachedExpiresAt = 0;
  inFlightTokenPromise = null;
}

export async function getExpressToken(forceRefresh = false): Promise<string> {
  const now = Date.now();
  if (!forceRefresh && cachedToken && now < cachedExpiresAt - 30_000) {
    return cachedToken;
  }

  if (!forceRefresh && inFlightTokenPromise) {
    return inFlightTokenPromise;
  }

  const fetchPromise = (async () => {
    const res = await fetch("/api/express-token", {
      method: "GET",
      cache: "no-store",
      credentials: "include",
    });

    const data = (await res.json().catch(() => null)) as
      | { success?: boolean; token?: string; message?: string }
      | null;

    if (!res.ok || !data?.token) {
      clearExpressToken();
      throw new ApiClientError(
        res.status || 401,
        data?.message || "Authentication required"
      );
    }

    cachedToken = data.token;
    cachedExpiresAt = decodeTokenExpMs(data.token);
    return data.token;
  })();

  inFlightTokenPromise = fetchPromise;
  try {
    return await fetchPromise;
  } finally {
    inFlightTokenPromise = null;
  }
}

function getApiBaseUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  const isBrowser = typeof window !== "undefined";
  const isLocalBrowser =
    isBrowser &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1");
  const isLocalConfiguredUrl =
    !configuredUrl ||
    /^https?:\/\/(?:localhost|127\.0\.0\.1)(?:[:/]|$)/i.test(configuredUrl);

  const baseUrl =
    isBrowser && !isLocalBrowser && isLocalConfiguredUrl
      ? "https://fitmate-server.vercel.app"
      : configuredUrl || "http://localhost:5000";

  return baseUrl.replace(/\/+$/, "");
}

function buildUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalized}`;
}

export async function apiFetchRaw<T = unknown>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<ApiEnvelope<T>> {
  const { auth = true, headers: customHeaders, body, ...rest } = options;

  const send = async (token?: string) => {
    const headers = new Headers(customHeaders);
    let requestBody: BodyInit | undefined;

    if (body !== undefined && body !== null) {
      if (
        typeof body === "string" ||
        body instanceof FormData ||
        body instanceof Blob ||
        body instanceof URLSearchParams
      ) {
        requestBody = body;
      } else {
        requestBody = JSON.stringify(body);
        if (!headers.has("Content-Type")) {
          headers.set("Content-Type", "application/json");
        }
      }
    }

    if (auth && token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    return fetch(buildUrl(path), {
      ...rest,
      headers,
      body: requestBody,
    });
  };

  let token = auth ? await getExpressToken(false) : undefined;
  let res = await send(token);

  if (res.status === 401 && auth) {
    clearExpressToken();
    token = await getExpressToken(true);
    res = await send(token);
  }

  const json = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!res.ok || !json || json.success === false) {
    throw new ApiClientError(
      res.status,
      json?.message || `Request failed with status ${res.status}`,
      json
    );
  }

  return json;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const envelope = await apiFetchRaw<T>(path, options);
  return envelope.data;
}
