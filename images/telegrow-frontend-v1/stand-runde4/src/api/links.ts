import { ApiError, fetchLive, getDataMode, loadDemoJson } from "@/api/client";
import type { LinkCategory } from "@/api/types";

function normalizeLinks(payload: unknown): LinkCategory[] {
  if (Array.isArray(payload)) return payload as LinkCategory[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { items?: unknown }).items)
  ) {
    return (payload as { items: LinkCategory[] }).items;
  }
  throw new ApiError(
    502,
    "Die Antwort der Link-API hat ein unbekanntes Format.",
  );
}

export async function getLinkCategories(): Promise<LinkCategory[]> {
  if (getDataMode() === "demo") {
    return loadDemoJson<LinkCategory[]>("links.json");
  }
  return normalizeLinks(await fetchLive<unknown>("/api/links/"));
}
