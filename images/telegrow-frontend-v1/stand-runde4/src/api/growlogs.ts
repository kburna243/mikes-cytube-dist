import { ApiError, fetchLive, getDataMode, loadDemoJson } from "@/api/client";
import type { GrowLog } from "@/api/types";

const sessionLogs: GrowLog[] = [];

export async function createGrowLog(
  input: Pick<GrowLog, "title" | "day" | "height" | "pH" | "ec" | "phase"> &
    Partial<Pick<GrowLog, "strain" | "node">>,
): Promise<GrowLog> {
  if (input.title.trim().length < 2)
    throw new ApiError(
      422,
      "Bitte gib einen Titel mit mindestens zwei Zeichen ein.",
    );
  if (
    [input.day, input.height, input.pH, input.ec].some(
      (v) => v !== null && (!Number.isFinite(v) || v < 0),
    )
  )
    throw new ApiError(
      422,
      "Messwerte müssen gültige, nicht negative Zahlen sein.",
    );
  if (input.pH !== null && input.pH > 14)
    throw new ApiError(422, "pH muss zwischen 0 und 14 liegen.");
  if (input.day !== null && !Number.isInteger(input.day))
    throw new ApiError(422, "Wachstumstage müssen ganzzahlig sein.");
  if (getDataMode() !== "demo")
    return fetchLive<GrowLog>("/api/growlogs/", {
      method: "POST",
      body: input,
    });
  const entry: GrowLog = {
    ...input,
    title: input.title.trim(),
    phase: input.phase || null,
    id: `local-${sessionLogs.length + 1}`,
    timestamp: new Date().toISOString(),
    strain: input.strain?.trim() || null,
    node: input.node?.trim() || null,
    fertilizer: null,
    imgUrl: null,
  };
  sessionLogs.push(entry);
  return entry;
}

function normalizeLogs(payload: unknown): GrowLog[] {
  if (Array.isArray(payload)) return payload as GrowLog[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { items?: unknown }).items)
  ) {
    return (payload as { items: GrowLog[] }).items;
  }
  throw new ApiError(
    502,
    "Die Antwort des Grow-Tagebuchs hat ein unbekanntes Format.",
  );
}

function sortLogs(logs: GrowLog[]): GrowLog[] {
  return [...logs].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );
}

export async function getGrowLogs(): Promise<GrowLog[]> {
  if (getDataMode() === "demo") {
    return sortLogs([
      ...(await loadDemoJson<GrowLog[]>("growlogs.json")),
      ...sessionLogs,
    ]);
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
