import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Download,
  MapPin,
  RotateCcw,
} from "lucide-react";
import { useReducedMotion } from "@/shared/useReducedMotion";
import { getEvents, buildEventIcs, eventIcsFilename } from "@/api/events";
import { useApiResource } from "@/api/useApiResource";
import type { EventItem } from "@/api/types";
import { Resource } from "@/design/Resource";
import { imageProps } from "@/shared/imagery";
import { formatDate, formatDateRange } from "@/shared/format";

function EventTimeline({ events }: { events: EventItem[] }) {
  const [now, setNow] = useState(Date.now());
  const [month, setMonth] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [past, setPast] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [reduced]);
  const today = new Date(now).toLocaleDateString("sv-SE");
  const upcoming = events
    .filter((e) => e.date_start && (e.date_end ?? e.date_start) >= today)
    .sort((a, b) => a.date_start!.localeCompare(b.date_start!));
  const source = past ? events : upcoming;
  const next = upcoming[0];
  const gap = next?.date_start
    ? Math.max(0, new Date(`${next.date_start}T00:00:00`).getTime() - now)
    : 0;
  const days = Math.floor(gap / 86400000),
    hours = Math.floor(gap / 3600000) % 24,
    minutes = Math.floor(gap / 60000) % 60;
  const months = Array.from(
    new Set(
      source.filter((e) => e.date_start).map((e) => e.date_start!.slice(0, 7)),
    ),
  ).sort();
  const list = source.filter(
    (e) =>
      (!month || e.date_start?.startsWith(month)) &&
      (!selected || e.id === selected),
  );
  const download = (event: EventItem) => {
    const url = URL.createObjectURL(
      new Blob([buildEventIcs(event)], { type: "text/calendar;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = eventIcsFilename(event);
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <>
      <section className="event-countdown">
        <div>
          <p className="eyebrow">DER NÄCHSTE TERMIN</p>
          <h2>{next?.name ?? "Keine kommenden Termine"}</h2>
          <p>
            {next?.date_start
              ? `${formatDateRange(next.date_start, next.date_end)} / ${next.location ?? "Ort: keine Angabe"}`
              : "Die Quelle liefert aktuell keine zukünftigen Veranstaltungen."}
          </p>
        </div>
        {next && (
          <div
            className="countdown-values"
            aria-label={`Noch ${days} Tage, ${hours} Stunden und ${minutes} Minuten bis zum Startdatum. Uhrzeit nicht angegeben, Berechnung ab Tagesbeginn.`}
          >
            {[
              [days, "TAGE"],
              [hours, "STUNDEN"],
              [minutes, "MINUTEN"],
            ].map(([value, label]) => (
              <div key={label}>
                <strong>{String(value).padStart(2, "0")}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        )}
      </section>
      <p className="data-note mb-8">
        Countdown bis zum Tagesbeginn am Quell-Datum. Veranstaltungsuhrzeit:
        keine Angabe. Abweichende Jahreszahlen in Quell-Titeln werden nicht
        stillschweigend korrigiert.
      </p>
      <section className="panel events-band">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">DEIN MONATSBAND</p>
            <h2>Der Überblick liegt auf einer Linie.</h2>
          </div>
          <button
            className="icon-button"
            onClick={() => {
              setMonth(null);
              setSelected(null);
            }}
            aria-label="Zeitstrahlfilter zurücksetzen"
          >
            <RotateCcw size={16} />
          </button>
        </div>
        <div className="month-strip">
          {months.map((key) => {
            const monthEvents = source.filter((e) =>
              e.date_start?.startsWith(key),
            );
            return (
              <div
                className={`month-column ${month === key ? "selected" : ""}`}
                key={key}
              >
                <button
                  onClick={() => {
                    setMonth(month === key ? null : key);
                    setSelected(null);
                  }}
                  aria-pressed={month === key}
                >
                  <span>
                    {new Date(`${key}-01T12:00:00`).toLocaleDateString(
                      "de-DE",
                      { month: "long" },
                    )}
                  </span>
                  <small>{key.slice(0, 4)}</small>
                </button>
                <div className="month-line" />
                <div className="month-events">
                  {monthEvents.map((e) => (
                    <button
                      key={e.id}
                      onClick={() => {
                        setSelected(selected === e.id ? null : e.id);
                        setMonth(null);
                      }}
                      aria-pressed={selected === e.id}
                    >
                      <span className="month-day">
                        {e.date_start?.slice(8)}
                      </span>
                      <span>{e.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        {!months.length && (
          <p className="resource-state">Keine datierten Termine vorhanden.</p>
        )}
      </section>
      <div className="event-list-heading">
        <h2>
          {list.length} Termine {month ? "in der Auswahl" : "im Überblick"}
        </h2>
        <label className="event-past-toggle">
          <input
            type="checkbox"
            checked={past}
            onChange={(e) => {
              setPast(e.target.checked);
              setMonth(null);
              setSelected(null);
            }}
          />{" "}
          Vergangene Termine anzeigen
        </label>
      </div>
      <div className="event-list">
        {list.map((e) => (
          <article className="event-row" key={e.id}>
            <div className="event-date">
              <CalendarDays size={17} />
              <strong>{e.date_start ? e.date_start.slice(8) : "?"}</strong>
              <span>
                {e.date_start
                  ? new Date(`${e.date_start}T12:00:00`).toLocaleDateString(
                      "de-DE",
                      { month: "short", year: "numeric" },
                    )
                  : "keine Angabe"}
              </span>
            </div>
            <div>
              <h3>{e.name}</h3>
              <p>
                <MapPin size={12} />
                {e.location ?? "Ort: keine Angabe"}
              </p>
              <small>
                {formatDateRange(e.date_start, e.date_end)} / Stand:{" "}
                {formatDate(e.scraped_at)}
              </small>
            </div>
            <div className="event-row-actions">
              {e.date_start && (
                <button
                  className="icon-button"
                  aria-label={`${e.name} als Kalenderdatei speichern`}
                  onClick={() => download(e)}
                >
                  <Download size={17} />
                </button>
              )}
              {e.source_url && (
                <a
                  href={e.source_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-link"
                >
                  Quelle <ArrowUpRight size={15} />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
      {!list.length && (
        <div className="resource-state">
          <h3>Keine passenden Termine</h3>
          <button
            className="field-button secondary"
            onClick={() => {
              setMonth(null);
              setSelected(null);
            }}
          >
            Auswahl zurücksetzen
          </button>
        </div>
      )}
      <p className="data-note mt-6">
        Die Terminliste ist die Textalternative zum Monatsband. Termine sind
        unbestätigte Quellangaben, keine Veranstaltungsempfehlung.
      </p>
    </>
  );
}
export function EventsTimelinePage() {
  const resource = useApiResource(getEvents);
  return (
    <div className="field-wrap field-page">
      <header className="field-page-header">
        <div className="field-page-image">
          <img {...imageProps("events")} />
        </div>
        <p className="eyebrow">TELEGROW / VERANSTALTUNGEN</p>
        <h1>Wissen, was ansteht.</h1>
        <p>
          Termine einordnen, Quellen prüfen und den nächsten Austausch im Blick
          behalten.
        </p>
      </header>
      <Resource resource={resource} empty={(d) => d.length === 0}>
        {(events) => <EventTimeline events={events} />}
      </Resource>
    </div>
  );
}
