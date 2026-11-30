import { ApiError, fetchLive, getDataMode, loadDemoJson } from "@/api/client";
import type { Concentrate } from "@/api/types";

function normalizeConcentrates(payload: unknown): Concentrate[] {
  if (Array.isArray(payload)) return payload as Concentrate[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { items?: unknown }).items)
  ) {
    return (payload as { items: Concentrate[] }).items;
  }
  throw new ApiError(
    502,
    "Die Antwort der Konzentrat-API hat ein unbekanntes Format.",
  );
}

export async function getConcentrates(): Promise<Concentrate[]> {
  if (getDataMode() === "demo")
    return loadDemoJson<Concentrate[]>("concentrates.json");
  return normalizeConcentrates(await fetchLive<unknown>("/api/concentrates/"));
}
