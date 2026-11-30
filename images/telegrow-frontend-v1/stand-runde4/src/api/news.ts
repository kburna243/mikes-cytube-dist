import { ApiError, fetchLive, getDataMode, loadDemoJson } from "@/api/client";
import type { NewsItem } from "@/api/types";

function normalizeNews(payload: unknown): NewsItem[] {
  if (Array.isArray(payload)) return payload as NewsItem[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { items?: unknown }).items)
  ) {
    return (payload as { items: NewsItem[] }).items;
  }
  throw new ApiError(
    502,
    "Die Antwort der News-API hat ein unbekanntes Format.",
  );
}

function timestamp(value: NewsItem): number {
  const date = new Date(value.published_at ?? value.created_at ?? 0);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

export function sortNews(items: NewsItem[]): NewsItem[] {
  return [...items].sort((a, b) => timestamp(b) - timestamp(a));
}

export async function getNews(): Promise<NewsItem[]> {
  if (getDataMode() === "demo") {
    return sortNews(await loadDemoJson<NewsItem[]>("news.json"));
  }
  return sortNews(normalizeNews(await fetchLive<unknown>("/api/news")));
}

export function isAbsoluteHttpUrl(value: string | null | undefined): boolean {
  if (!value) return false;
  return /^https?:\/\//i.test(value);
}
