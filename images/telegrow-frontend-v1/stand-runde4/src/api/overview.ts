import { config } from "@/config";
import { getClubs } from "@/api/clubs";
import { getEvents, isUpcoming } from "@/api/events";
import { getNews, sortNews } from "@/api/news";
import { getStrains } from "@/api/strains";
import type { Club, EventItem, NewsItem, StrainResponse } from "@/api/types";

export interface PublicOverview {
  strains: StrainResponse;
  clubs: Club[];
  events: EventItem[];
  upcomingEvents: EventItem[];
  news: NewsItem[];
  latestNews: NewsItem[];
  latestStrainScrape: string | null;
  sourceHost: string;
}

export async function getPublicOverview(): Promise<PublicOverview> {
  const [strains, clubs, events, news] = await Promise.all([
    getStrains({ sort: "name" }),
    getClubs(),
    getEvents(),
    getNews(),
  ]);
  const scraped = strains.items
    .map((item) => item.scraped_at)
    .filter((value): value is string => Boolean(value));
  const latest = scraped.sort((a, b) => b.localeCompare(a))[0] ?? null;

  let sourceHost = "API";
  try {
    sourceHost = new URL(config.dataBase).host;
  } catch {
    sourceHost = "DATA_BASE";
  }

  return {
    strains,
    clubs,
    events,
    upcomingEvents: events.filter((event) => isUpcoming(event)),
    news: sortNews(news),
    latestNews: sortNews(news).slice(0, 3),
    latestStrainScrape: latest,
    sourceHost,
  };
}
