import { ApiError, fetchLive, getDataMode, loadDemoJson } from "@/api/client";
import type { Strain, StrainQuery, StrainResponse } from "@/api/types";

const collator = new Intl.Collator("de", {
  sensitivity: "base",
  numeric: true,
});

function normalizeStrainList(payload: unknown): StrainResponse {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record.items)) {
      return {
        total:
          typeof record.total === "number" ? record.total : record.items.length,
        items: record.items as Strain[],
      };
    }
  }
  if (Array.isArray(payload))
    return { total: payload.length, items: payload as Strain[] };
  throw new ApiError(
    502,
    "Die Antwort der Sorten-API hat ein unbekanntes Format.",
  );
}

function filterDemo(items: Strain[], query: StrainQuery): Strain[] {
  const search = query.q?.trim().toLocaleLowerCase("de") ?? "";
  const min = typeof query.thcMin === "number" ? query.thcMin : null;
  const max = typeof query.thcMax === "number" ? query.thcMax : null;

  return items.filter((strain) => {
    if (query.type && strain.type?.toLowerCase() !== query.type) return false;
    if (search) {
      const haystack = [
        strain.name,
        strain.breeder ?? "",
        strain.genetics ?? "",
        strain.aroma_profile ?? "",
      ]
        .join(" ")
        .toLocaleLowerCase("de");
      if (!haystack.includes(search)) return false;
    }
    if (min !== null && (strain.thc === null || strain.thc < min)) return false;
    if (max !== null && (strain.thc === null || strain.thc > max)) return false;
    return true;
  });
}

function sortStrains(items: Strain[], sort: StrainQuery["sort"]): Strain[] {
  const sorted = [...items];
  if (sort === "thc_desc") {
    sorted.sort((a, b) => {
      if (a.thc === null && b.thc === null)
        return collator.compare(a.name, b.name);
      if (a.thc === null) return 1;
      if (b.thc === null) return -1;
      return b.thc - a.thc;
    });
  } else {
    sorted.sort((a, b) => collator.compare(a.name, b.name));
  }
  return sorted;
}

export async function getStrains(
  query: StrainQuery = {},
  signal?: AbortSignal,
): Promise<StrainResponse> {
  if (getDataMode() === "demo") {
    const raw = await loadDemoJson<StrainResponse>("strains.json");
    const filtered = sortStrains(filterDemo(raw.items, query), query.sort);
    return { total: raw.total, items: filtered };
  }

  const params = new URLSearchParams();
  if (query.q?.trim()) params.set("q", query.q.trim());
  if (query.type) params.set("type", query.type);
  if (typeof query.thcMin === "number")
    params.set("thc_min", String(query.thcMin));
  if (typeof query.thcMax === "number")
    params.set("thc_max", String(query.thcMax));
  if (query.sort) params.set("sort", query.sort);
  params.set("offset", String(query.offset ?? 0));
  params.set("limit", String(query.limit ?? 100));
  const payload = await fetchLive<unknown>(
    `/api/strains/?${params.toString()}`,
    { signal },
  );
  return normalizeStrainList(payload);
}

export async function getStrain(
  id: string,
  signal?: AbortSignal,
): Promise<Strain> {
  if (!/^\d+$/.test(id))
    throw new ApiError(404, "Diese Sorte wurde nicht gefunden.");
  if (getDataMode() === "demo") {
    const raw = await loadDemoJson<StrainResponse>("strains.json");
    const item = raw.items.find((strain) => String(strain.id) === id);
    if (!item)
      throw new ApiError(
        404,
        "Diese Sorte ist im Demo-Ausschnitt nicht enthalten.",
      );
    return item;
  }
  return fetchLive<Strain>(`/api/strains/${id}/`, { signal });
}

export function getDemoStrainSample(): Promise<StrainResponse> {
  return loadDemoJson<StrainResponse>("strains.json");
}
