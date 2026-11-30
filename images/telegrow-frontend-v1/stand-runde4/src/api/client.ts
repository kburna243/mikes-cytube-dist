import { config } from "@/config";
import type { DataMode } from "@/api/types";

const TOKEN_KEY = "telegrow_token";
const DEMO_CACHE = new Map<string, Promise<unknown>>();

function assertAllowedUrl(url: string): void {
  let allowed = false;
  try {
    const parsed = new URL(url);
    allowed =
      parsed.protocol === "https:" &&
      parsed.hostname === "raw.githubusercontent.com";
  } catch {
    /* A live backend must be configured explicitly. */
  }
  if (!allowed)
    throw new ApiError(
      0,
      "Diese Datenquelle ist nicht freigegeben. Erlaubt ist ausschließlich raw.githubusercontent.com. Ein Live-Backend ist in dieser Demo nicht verbunden.",
    );
}

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getDataMode(): DataMode {
  return config.dataMode;
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage can be unavailable in private contexts; the session then lasts this page only.
  }
}

function messageFromStatus(status: number): string {
  if (status === 401)
    return "Die Sitzung ist abgelaufen. Bitte melde dich erneut an.";
  if (status === 403) return "Für diese Aktion fehlt dir die Berechtigung.";
  if (status === 404) return "Der Inhalt wurde nicht gefunden.";
  if (status >= 500) return "Der Server konnte die Anfrage nicht beantworten.";
  return `Die Anfrage ist fehlgeschlagen (HTTP ${status}).`;
}

async function readResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let detail = "";
    try {
      const payload = (await response.json()) as {
        detail?: unknown;
        message?: unknown;
      };
      if (typeof payload.detail === "string") detail = payload.detail;
      else if (typeof payload.message === "string") detail = payload.message;
    } catch {
      // A non-JSON error body does not change the status-based message.
    }
    throw new ApiError(
      response.status,
      detail || messageFromStatus(response.status),
    );
  }
  return (await response.json()) as T;
}

/** Demo fixtures only. Fetches are cached and a failed request is never replaced by local data. */
export async function loadDemoJson<T>(file: string): Promise<T> {
  assertAllowedUrl(`${config.dataBase}/${file}`);
  const existing = DEMO_CACHE.get(file);
  if (existing) return existing as Promise<T>;

  const request = (async () => {
    let response: Response;
    try {
      response = await fetch(`${config.dataBase}/${file}`, {
        headers: { Accept: "application/json" },
      });
    } catch {
      throw new ApiError(
        0,
        "Die Beispieldaten konnten nicht geladen werden. Prüfe deine Verbindung und versuche es erneut.",
      );
    }
    if (!response.ok) {
      throw new ApiError(
        response.status,
        `Die Beispieldaten konnten nicht geladen werden (HTTP ${response.status}).`,
      );
    }
    return (await response.json()) as T;
  })();

  DEMO_CACHE.set(file, request);
  request.catch(() => DEMO_CACHE.delete(file));
  return request;
}

export async function loadDemoText(file: string): Promise<string> {
  const cacheKey = `${file}::text`;
  const existing = DEMO_CACHE.get(cacheKey);
  if (existing) return existing as Promise<string>;

  const request = (async () => {
    let response: Response;
    const url = /^https?:\/\//.test(file) ? file : `${config.dataBase}/${file}`;
    assertAllowedUrl(url);
    try {
      response = await fetch(url, {
        headers: { Accept: "text/plain" },
      });
    } catch {
      throw new ApiError(
        0,
        "Die Kitchen-Beispieldaten konnten nicht geladen werden.",
      );
    }
    if (!response.ok) {
      throw new ApiError(
        response.status,
        `Das Rezept konnte nicht geladen werden (HTTP ${response.status}).`,
      );
    }
    return response.text();
  })();

  DEMO_CACHE.set(cacheKey, request);
  request.catch(() => DEMO_CACHE.delete(cacheKey));
  return request;
}

export interface LiveRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  authenticated?: boolean;
}

function errorFromFailure(): ApiError {
  return new ApiError(
    0,
    "Der Server ist nicht erreichbar. Es werden keine Ersatzdaten angezeigt. Bitte versuche es erneut.",
  );
}

/** Live API request. Never falls back to demo fixtures. */
export async function fetchLive<T>(
  path: string,
  options: LiveRequestOptions = {},
): Promise<T> {
  assertAllowedUrl(`${config.apiBase}${path}`);
  const headers = new Headers({ Accept: "application/json" });
  if (options.body !== undefined)
    headers.set("Content-Type", "application/json");
  const token = options.authenticated === false ? null : getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${config.apiBase}${path}`, {
      method: options.method ?? "GET",
      headers,
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError")
      throw error;
    throw errorFromFailure();
  }
  return readResponse<T>(response);
}

/** Read-only helper used by modules with two different response shapes. */
export async function loadArea<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T> {
  if (config.dataMode === "demo") {
    return loadDemoJson<T>(path);
  }
  return fetchLive<T>(path, { signal });
}
