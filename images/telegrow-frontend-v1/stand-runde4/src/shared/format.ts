const dateFormatter = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Europe/Berlin",
});

const dateTimeFormatter = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Europe/Berlin",
});

const timeFormatter = new Intl.DateTimeFormat("de-DE", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Europe/Berlin",
});

const chartTimeFormatter = new Intl.DateTimeFormat("de-DE", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Europe/Berlin",
});

const numberFormatter = new Intl.NumberFormat("de-DE");

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatDecimal(
  value: number | null | undefined,
  digits = 1,
): string {
  if (value === null || value === undefined || !Number.isFinite(value))
    return "keine Angabe";
  return new Intl.NumberFormat("de-DE", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(
  value: number | null | undefined,
  digits = 2,
): string {
  if (value === null || value === undefined || !Number.isFinite(value))
    return "keine Angabe";
  return `${formatDecimal(value, digits)} %`;
}

export function formatEuro(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value))
    return "keine Angabe";
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

/** Date-only values are parsed as calendar dates and never shift through time zones. */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "keine Angabe";
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) {
    const date = new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3]),
    );
    if (Number.isNaN(date.getTime())) return "keine Angabe";
    return dateFormatter.format(date);
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "keine Angabe"
    : dateFormatter.format(date);
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "keine Angabe";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "keine Angabe"
    : `${dateTimeFormatter.format(date)} Uhr`;
}

export function formatTime(value: string | Date | null | undefined): string {
  if (!value) return "keine Angabe";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime())
    ? "keine Angabe"
    : `${timeFormatter.format(date)} Uhr`;
}

export function formatChartTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "–" : chartTimeFormatter.format(date);
}

export function formatDateRange(
  start: string | null,
  end: string | null,
): string {
  if (!start && !end) return "keine Angabe";
  if (start && end && start !== end)
    return `${formatDate(start)} – ${formatDate(end)}`;
  return formatDate(start ?? end);
}

export function getDateOnly(value: Date = new Date()): string {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isStale(
  timestamp: string | null | undefined,
  thresholdMinutes = 15,
): boolean {
  if (!timestamp) return true;
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return true;
  return Date.now() - date.getTime() > thresholdMinutes * 60_000;
}

/** Text-only explanation for stale sensor data, e.g. "8 Std. 16 Min." */
export function formatAge(timestamp: string | null | undefined): string {
  if (!timestamp) return "unbekannt";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "unbekannt";
  const elapsedMinutes = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 60_000),
  );
  if (elapsedMinutes < 1) return "weniger als 1 Min.";
  const days = Math.floor(elapsedMinutes / (60 * 24));
  const hours = Math.floor((elapsedMinutes % (60 * 24)) / 60);
  const minutes = elapsedMinutes % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} ${days === 1 ? "Tag" : "Tage"}`);
  if (hours > 0) parts.push(`${hours} Std.`);
  if (days === 0 && minutes > 0) parts.push(`${minutes} Min.`);
  return parts.length > 0 ? parts.join(" ") : "weniger als 1 Min.";
}

export function textOrNone(value: string | null | undefined): string {
  if (value === null || value === undefined) return "keine Angabe";
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : "keine Angabe";
}

export function numberOrNone(
  value: number | null | undefined,
  unit = "",
  digits = 1,
): string {
  if (value === null || value === undefined) return "keine Angabe";
  return `${formatDecimal(value, digits)}${unit ? ` ${unit}` : ""}`;
}

export function capitalize(value: string | null | undefined): string {
  if (!value) return "keine Angabe";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function humanizeKey(value: string): string {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter: string) => letter.toUpperCase());
}
