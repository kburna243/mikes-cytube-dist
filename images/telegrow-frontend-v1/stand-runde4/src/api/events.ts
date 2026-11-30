import { ApiError, fetchLive, getDataMode, loadDemoJson } from "@/api/client";
import type { EventItem } from "@/api/types";
import { getDateOnly } from "@/shared/format";

function normalizeEvents(payload: unknown): EventItem[] {
  if (Array.isArray(payload)) return payload as EventItem[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { items?: unknown }).items)
  ) {
    return (payload as { items: EventItem[] }).items;
  }
  throw new ApiError(
    502,
    "Die Antwort der Event-API hat ein unbekanntes Format.",
  );
}

export function getEventDate(value: EventItem): string {
  return value.date_start ?? "";
}

export function isUpcoming(value: EventItem, today = getDateOnly()): boolean {
  return Boolean(value.date_start) && getEventDate(value) >= today;
}

/** Upcoming first (soonest first), then past events (most recent first). */
export function sortEvents(
  items: EventItem[],
  today = getDateOnly(),
): EventItem[] {
  const upcoming = items
    .filter((item) => isUpcoming(item, today))
    .sort((a, b) => getEventDate(a).localeCompare(getEventDate(b)));
  const past = items
    .filter((item) => !isUpcoming(item, today))
    .sort((a, b) => {
      if (!a.date_start) return 1;
      if (!b.date_start) return -1;
      return getEventDate(b).localeCompare(getEventDate(a));
    });
  return [...upcoming, ...past];
}

export async function getEvents(): Promise<EventItem[]> {
  if (getDataMode() === "demo") {
    const raw = await loadDemoJson<EventItem[]>("events.json");
    return sortEvents(raw);
  }
  return sortEvents(normalizeEvents(await fetchLive<unknown>("/api/events/")));
}

function escapeIcs(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function icsDate(value: string, addDays = 0): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]) + addDays,
  );
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

export function buildEventIcs(event: EventItem): string {
  if (!event.date_start)
    throw new ApiError(422, "Für dieses Event fehlt ein Startdatum.");
  const start = icsDate(event.date_start);
  const end = icsDate(event.date_end ?? event.date_start, 1);
  if (!start || !end) throw new ApiError(422, "Das Event-Datum ist ungültig.");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TeleGrow//Veranstaltungen//DE",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:telegrow-event-${event.id}@telegrow`,
    `DTSTAMP:${new Date()
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z")}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${escapeIcs(event.name)}`,
    `LOCATION:${escapeIcs(event.location ?? "keine Angabe")}`,
    `DESCRIPTION:${escapeIcs(event.description ?? "Keine Beschreibung in der Quelle angegeben.")}`,
  ];
  if (event.source_url) lines.push(`URL:${escapeIcs(event.source_url)}`);
  lines.push("END:VEVENT", "END:VCALENDAR", "");
  return lines.join("\r\n");
}

export function eventIcsFilename(event: EventItem): string {
  const slug = event.name
    .toLocaleLowerCase("de")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${slug || `event-${event.id}`}.ics`;
}
