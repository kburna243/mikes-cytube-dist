import { ApiError, fetchLive, getDataMode, loadDemoJson } from "@/api/client";
import type { Club } from "@/api/types";

const collator = new Intl.Collator("de", { sensitivity: "base" });

function normalizeClubs(payload: unknown): Club[] {
  if (Array.isArray(payload)) return payload as Club[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { items?: unknown }).items)
  ) {
    return (payload as { items: Club[] }).items;
  }
  throw new ApiError(
    502,
    "Die Antwort der Club-API hat ein unbekanntes Format.",
  );
}

export async function getClubs(city?: string): Promise<Club[]> {
  if (getDataMode() === "demo") {
    const raw = await loadDemoJson<Club[]>("clubs.json");
    const filter = city?.trim().toLocaleLowerCase("de") ?? "";
    return raw
      .filter(
        (club) => !filter || club.city?.toLocaleLowerCase("de") === filter,
      )
      .sort(
        (a, b) =>
          collator.compare(a.city ?? "", b.city ?? "") ||
          collator.compare(a.name, b.name),
      );
  }
  const params = new URLSearchParams();
  if (city?.trim()) params.set("city", city.trim());
  const suffix = params.size > 0 ? `?${params.toString()}` : "";
  return normalizeClubs(await fetchLive<unknown>(`/api/clubs/${suffix}`));
}

export function openStreetMapUrl(club: Club): string | null {
  if (club.latitude === null || club.longitude === null) return null;
  return `https://www.openstreetmap.org/?mlat=${club.latitude}&mlon=${club.longitude}#map=17/${club.latitude}/${club.longitude}`;
}
