import { useSyncExternalStore } from "react";
import { ApiError, fetchLive, loadDemoJson, setToken } from "@/api/client";
import { DATA_MODE } from "@/api/mode";
import type { AuthUser, Session } from "@/api/types";

const SESSION_KEY = "telegrow_session";
const listeners = new Set<() => void>();

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "number" &&
    typeof record.email === "string" &&
    typeof record.display_name === "string" &&
    (record.role === "user" || record.role === "admin") &&
    typeof record.created_at === "string"
  );
}

function readStoredSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const record = parsed as Record<string, unknown>;
    if (!isAuthUser(record.user)) return null;
    if (record.mode !== "demo" && record.mode !== "live") return null;
    return { user: record.user, mode: record.mode };
  } catch {
    return null;
  }
}

let currentSession: Session | null = readStoredSession();

function emit(): void {
  for (const listener of listeners) listener();
}

function persist(session: Session | null): void {
  currentSession = session;
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Session-only fallback: state remains available until the tab is closed.
  }
  emit();
}

export function getSession(): Session | null {
  return currentSession;
}

export function useSession(): Session | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSession,
    getSession,
  );
}

export async function loginDemo(role: "user" | "admin"): Promise<Session> {
  if (DATA_MODE !== "demo") {
    throw new ApiError(
      400,
      "Die Demo-Anmeldung ist im Live-Modus nicht verfügbar.",
    );
  }
  const file = role === "admin" ? "demo-admin.json" : "demo-user.json";
  const user = await loadDemoJson<AuthUser>(file);
  if (!isAuthUser(user) || user.role !== role) {
    throw new ApiError(500, "Die Demo-Zugangsdaten sind ungültig.");
  }
  const session: Session = { user, mode: "demo" };
  setToken(null);
  persist(session);
  return session;
}

export async function loginLive(
  email: string,
  password: string,
): Promise<Session> {
  if (DATA_MODE !== "live") {
    throw new ApiError(
      400,
      "Die Live-Anmeldung gehört nicht in den Demo-Modus.",
    );
  }
  const result = await fetchLive<{
    access_token?: string;
    token?: string;
    user?: unknown;
  }>("/api/auth/login", {
    method: "POST",
    body: { email, password },
    authenticated: false,
  });
  const token = result.access_token ?? result.token ?? null;
  if (!token)
    throw new ApiError(502, "Der Login hat kein gültiges Token geliefert.");
  setToken(token);
  const user = isAuthUser(result.user)
    ? result.user
    : await fetchLive<unknown>("/api/auth/me");
  if (!isAuthUser(user)) {
    setToken(null);
    throw new ApiError(502, "Das Benutzerkonto konnte nicht gelesen werden.");
  }
  const session: Session = { user, mode: "live" };
  persist(session);
  return session;
}

export function logout(): void {
  setToken(null);
  persist(null);
}
