import { ApiError, fetchLive, getDataMode, loadDemoJson } from "@/api/client";
import type { GrowLog } from "@/api/types";

function normalizeLogs(payload: unknown): GrowLog[] {
  if (Array.isArray(payload)) return payload as GrowLog[];
  if (payload && typeof payload === "object" && Array.isArray((payload as { items?: unknown }).items)) {
    return (payload as { items: GrowLog[] }).items;
  }
  throw new ApiError(502, "Die Antwort des Grow-Tagebuchs hat ein unbekanntes Format.");
}

function sortLogs(logs: GrowLog[]): GrowLog[] {
  return [...logs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export async function getGrowLogs(): Promise<GrowLog[]> {
  if (getDataMode() === "demo") {
    return sortLogs(await loadDemoJson<GrowLog[]>("growlogs.json"));
  }
  return sortLogs(normalizeLogs(await fetchLive<unknown>("/api/growlogs/")));
}

export function phaseLabel(phase: string | null): string {
  if (!phase) return "keine Angabe";
  const labels: Record<string, string> = {
    Germination: "Keimung",
    Seedling: "Sämling",
    Vegetative: "Vegetativ",
    Flowering: "Blüte",
  };
  return labels[phase] ?? phase;
}
