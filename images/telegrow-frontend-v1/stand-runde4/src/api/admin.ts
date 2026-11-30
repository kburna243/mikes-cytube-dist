import { config } from "@/config";
import { getDataMode, fetchLive } from "@/api/client";
import { getClubs } from "@/api/clubs";
import { getEvents } from "@/api/events";
import { getForumThreads } from "@/api/forum";
import { getGrowLogs } from "@/api/growlogs";
import { getNews } from "@/api/news";
import { getStrains } from "@/api/strains";
import { getCurrentTelemetry } from "@/api/telemetry";
import { listTents } from "@/api/tents";
import type { AdminOverview, ShopProduct } from "@/api/types";

export interface AdminOrderItem {
  productId: number;
  name: string;
  quantity: number;
  price: number | null;
}

export interface AdminOrder {
  id: number | string;
  customerName: string;
  email: string;
  address: string | null;
  items: AdminOrderItem[];
  total: number | null;
  status: string;
  timestamp: string;
}

function latestDate(values: (string | null)[]): string | null {
  return (
    values
      .filter((value): value is string => Boolean(value))
      .sort((a, b) => b.localeCompare(a))[0] ?? null
  );
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const [strains, clubs, events, news, threads, tents, growlogs, telemetry] =
    await Promise.all([
      getStrains({}),
      getClubs(),
      getEvents(),
      getNews(),
      getForumThreads(),
      listTents(),
      getGrowLogs(),
      getCurrentTelemetry(),
    ]);

  return {
    strainTotal: strains.total,
    strainSample: strains.items.length,
    clubs: clubs.length,
    events: events.length,
    news: news.length,
    threads: threads.length,
    tents: tents.length,
    growlogs: growlogs.length,
    demoDataDate: latestDate([
      telemetry.timestamp,
      ...strains.items.map((item) => item.scraped_at),
      ...news.map((item) => item.published_at),
    ]),
  };
}

export async function getAdminOrders(): Promise<AdminOrder[]> {
  if (getDataMode() === "demo") {
    // The fixtures intentionally contain no order records.
    return [];
  }
  return fetchLive<AdminOrder[]>("/api/admin/orders");
}

export type DiagnosticStatus = "ok" | "error";

export interface DiagnosticCheck {
  id: string;
  label: string;
  status: DiagnosticStatus;
  detail: string;
  durationMs: number;
}

export interface DiagnosticsResult {
  mode: string;
  source: string;
  apiBase: string;
  checkedAt: string;
  checks: DiagnosticCheck[];
}

async function timedCheck(
  id: string,
  label: string,
  loader: () => Promise<unknown>,
  describe: (value: unknown) => string,
): Promise<DiagnosticCheck> {
  const start = performance.now();
  try {
    const value = await loader();
    return {
      id,
      label,
      status: "ok",
      detail: describe(value),
      durationMs: Math.round(performance.now() - start),
    };
  } catch (error) {
    return {
      id,
      label,
      status: "error",
      detail: error instanceof Error ? error.message : "Unbekannter Fehler",
      durationMs: Math.round(performance.now() - start),
    };
  }
}

export async function getDiagnostics(): Promise<DiagnosticsResult> {
  const checks: DiagnosticCheck[] = [];
  checks.push(
    await timedCheck(
      "strains",
      "Sorten-Fixture",
      () => getStrains({}),
      (value) => {
        const result = value as { total: number; items: unknown[] };
        return `${result.items.length} Einträge geladen, Gesamtbestand ${result.total}`;
      },
    ),
  );
  checks.push(
    await timedCheck(
      "clubs",
      "Clubs",
      () => getClubs(),
      (value) => `${(value as unknown[]).length} Einträge`,
    ),
  );
  checks.push(
    await timedCheck(
      "events",
      "Events",
      () => getEvents(),
      (value) => `${(value as unknown[]).length} Einträge`,
    ),
  );
  checks.push(
    await timedCheck(
      "news",
      "News",
      () => getNews(),
      (value) => `${(value as unknown[]).length} Einträge`,
    ),
  );
  checks.push(
    await timedCheck(
      "tents",
      "Zelte",
      () => listTents(),
      (value) => `${(value as unknown[]).length} Zelte`,
    ),
  );
  checks.push(
    await timedCheck(
      "telemetry",
      "Telemetrie",
      () => getCurrentTelemetry(),
      (value) => {
        const current = value as { timestamp: string | null };
        return current.timestamp
          ? `Messwert vom ${current.timestamp}`
          : "kein Zeitstempel";
      },
    ),
  );

  return {
    mode: getDataMode(),
    source: config.dataBase,
    apiBase: config.apiBase || "gleiche Herkunft",
    checkedAt: new Date().toISOString(),
    checks,
  };
}

export function countProductsWithPrice(products: ShopProduct[]): {
  priced: number;
  total: number;
} {
  return {
    priced: products.filter((product) => product.price !== null).length,
    total: products.length,
  };
}
