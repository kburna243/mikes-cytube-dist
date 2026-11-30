import { ApiError, fetchLive, getDataMode, loadDemoJson } from "@/api/client";
import type {
  TargetProfile,
  TargetRange,
  TelemetryCurrent,
  TelemetryPoint,
} from "@/api/types";

export type ClimateKey = "temp" | "rh" | "vpd" | "co2";
export type StatusTone = "ok" | "warning" | "danger" | "offline" | "neutral";

export const TARGET_PROFILE: TargetProfile = {
  phase: "Blüte · Woche 3",
  temp: { min: 20, max: 26, unit: "°C", digits: 1 },
  rh: { min: 55, max: 65, unit: "%", digits: 0 },
  vpd: { min: 1.0, max: 1.5, unit: "kPa", digits: 2 },
  co2: { min: 600, max: 800, unit: "ppm", digits: 0 },
};

export const CLIMATE_META: Record<
  ClimateKey,
  {
    label: string;
    short: string;
    unit: string;
    low: string;
    high: string;
    hint: string;
  }
> = {
  temp: {
    label: "Temperatur",
    short: "Temp",
    unit: "°C",
    low: "zu kalt",
    high: "zu warm",
    hint: "Lufttemperatur im Zelt.",
  },
  rh: {
    label: "Luftfeuchte",
    short: "rF",
    unit: "%",
    low: "zu trocken",
    high: "zu feucht",
    hint: "Relative Luftfeuchte in Prozent.",
  },
  vpd: {
    label: "VPD",
    short: "VPD",
    unit: "kPa",
    low: "zu niedrig",
    high: "zu hoch",
    hint: "Dampfdruckdefizit: beschreibt, wie stark die Luft Wasser aufnimmt.",
  },
  co2: {
    label: "CO₂",
    short: "CO₂",
    unit: "ppm",
    low: "zu niedrig",
    high: "zu hoch",
    hint: "Kohlenstoffdioxid-Konzentration in der Luft.",
  },
};

export function targetFor(key: ClimateKey): TargetRange {
  return TARGET_PROFILE[key];
}

export function assessValue(
  key: ClimateKey,
  value: number | null,
  range: TargetRange,
) {
  if (value === null || !Number.isFinite(value)) {
    return { tone: "neutral" as StatusTone, label: "keine Angabe" };
  }
  if (value < range.min)
    return { tone: "warning" as StatusTone, label: CLIMATE_META[key].low };
  if (value > range.max)
    return { tone: "warning" as StatusTone, label: CLIMATE_META[key].high };
  return { tone: "ok" as StatusTone, label: "im Zielbereich" };
}

export function formatTarget(range: TargetRange): string {
  const digits = range.digits;
  return `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: digits }).format(range.min)}–${new Intl.NumberFormat("de-DE", { maximumFractionDigits: digits }).format(range.max)} ${range.unit}`;
}

function normalizeCurrent(payload: unknown): TelemetryCurrent {
  if (!payload || typeof payload !== "object") {
    throw new ApiError(502, "Die Telemetrie-Antwort ist leer.");
  }
  return payload as TelemetryCurrent;
}

export async function getCurrentTelemetry(): Promise<TelemetryCurrent> {
  if (getDataMode() === "demo") {
    return loadDemoJson<TelemetryCurrent>("telemetry-current.json");
  }
  return normalizeCurrent(await fetchLive<unknown>("/api/telemetry/current"));
}

function normalizeHistory(payload: unknown): TelemetryPoint[] {
  if (Array.isArray(payload)) return payload as TelemetryPoint[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { items?: unknown }).items)
  ) {
    return (payload as { items: TelemetryPoint[] }).items;
  }
  throw new ApiError(502, "Die Verlaufsdaten haben ein unbekanntes Format.");
}

export async function getTelemetryHistory(
  minutes: 60 | 360 | 1440,
): Promise<TelemetryPoint[]> {
  if (getDataMode() === "demo") {
    const raw = await loadDemoJson<TelemetryPoint[]>(
      "telemetry-history-24h.json",
    );
    if (raw.length === 0) return [];
    const sorted = [...raw].sort((a, b) =>
      a.timestamp.localeCompare(b.timestamp),
    );
    const latest = new Date(sorted[sorted.length - 1].timestamp).getTime();
    const cutoff = latest - minutes * 60_000;
    return sorted.filter((point) => {
      const time = new Date(point.timestamp).getTime();
      return Number.isFinite(time) && time >= cutoff;
    });
  }
  const payload = await fetchLive<unknown>(
    `/api/telemetry/history?minutes=${minutes}`,
  );
  return normalizeHistory(payload);
}
