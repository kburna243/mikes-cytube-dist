import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  CalendarPlus,
  Check,
  CircleSlash,
  Download,
  ExternalLink,
  MapPin,
  SlidersHorizontal,
  UsersRound,
} from "lucide-react";
import { getConcentrates } from "@/api/concentrates";
import { getClubs, openStreetMapUrl } from "@/api/clubs";
import {
  buildEventIcs,
  eventIcsFilename,
  getEvents,
  isUpcoming,
} from "@/api/events";
import { ApiError } from "@/api/client";
import { useApiResource } from "@/api/useApiResource";
import {
  Badge,
  Button,
  Card,
  Container,
  DataState,
  EmptyState,
  Field,
  Notice,
  PageHeader,
  Select,
  SkeletonCard,
  buttonClassName,
} from "@/design";
import { imageUrl } from "@/shared/imagery";
import {
  formatDate,
  formatDateRange,
  formatNumber,
  formatPercent,
  textOrNone,
} from "@/shared/format";
import type { Club, Concentrate, EventItem } from "@/api/types";

function sourceLine(
  sourceUrl: string | null,
  license: string | null,
  scrapedAt: string | null,
) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-outline-variant/40 pt-3 text-[11px] leading-5 text-outline">
      <span>Quelle: {sourceUrl ? "verlinkt" : "keine Angabe"}</span>
      <span aria-hidden="true">·</span>
      <span>Lizenz: {textOrNone(license)}</span>
      <span aria-hidden="true">·</span>
      <span>Stand: {formatDate(scrapedAt)}</span>
    </div>
  );
}

function EmptyDirectory({
  title,
  description,
  onRetry,
}: {
  title: string;
  description: string;
  onRetry: () => void;
}) {
  return (
    <EmptyState
      title={title}
      description={description}
      action={
        <Button variant="secondary" icon={SlidersHorizontal} onClick={onRetry}>
          Erneut laden
        </Button>
      }
    />
  );
}

export function ConcentratesPage() {
  const concentrates = useApiResource(getConcentrates, []);

  return (
    <Container>
      <PageHeader
        eyebrow="Konzentrate"
        image={imageUrl("hardware-led")}
        title="Extraktion, offen dokumentiert."
        description="Datenbankeinträge zu Rosin, Hash und weiteren Konzentraten. Alle Potenzangaben sind Quellenwerte – keine Empfehlung und kein Konsumhinweis."
        actions={<Badge tone="outline">10 Einträge · Demo-Daten</Badge>}
      />
      <div className="mt-6">
        <DataState
          status={concentrates.status}
          data={concentrates.data}
          error={concentrates.error}
          onRetry={concentrates.retry}
          isEmpty={(data) => data.length === 0}
          emptyTitle="Keine Konzentrate vorhanden"
          emptyDescription="Die Datenquelle liefert für diesen Bereich derzeit keine Einträge."
          emptyAction={
            <Button variant="secondary" onClick={concentrates.retry}>
              Erneut versuchen
            </Button>
          }
          loading={
            <div className="grid gap-3 sm:grid-cols-2">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          }
        >
          {(items) => (
            <>
              <div className="mb-4 rounded-xl border border-outline-variant/70 bg-surface-container-low p-4">
                <h2 className="text-lg text-on-surface">
                  Merkmale von Konzentraten
                </h2>
                <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                  THCA wird erst bei Erhitzung zu THC. Diese Datenbank bildet
                  Ausgangsprodukte und Extraktionsmerkmale ab, nicht die
                  Zubereitung für den Konsum.
                </p>
              </div>
              <ul className="grid list-none gap-3 lg:grid-cols-2">
                {items.map((item: Concentrate) => (
                  <Card
                    as="li"
                    key={item.id}
                    className="flex flex-col p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <Badge tone="outline">{textOrNone(item.type)}</Badge>
                      <span className="mono-nums text-[10px] text-outline">
                        #{item.id}
                      </span>
                    </div>
                    <h2 className="mt-2.5 text-xl leading-6 text-on-surface">
                      {item.name}
                    </h2>
                    <p className="mt-1 text-sm text-on-surface-variant">
                      Sorte: {textOrNone(item.strain_name)} · Produzent:{" "}
                      {textOrNone(item.producer)}
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg border border-outline-variant/60 bg-surface-container p-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-wide text-outline">
                          THC
                        </p>
                        <p className="mono-nums mt-1 text-lg text-on-surface">
                          {formatPercent(item.thc)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wide text-outline">
                          CBD
                        </p>
                        <p className="mono-nums mt-1 text-lg text-on-surface">
                          {formatPercent(item.cbd)}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-on-surface-variant">
                      {textOrNone(item.description)}
                    </p>
                    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                      <div>
                        <dt className="text-outline">Extraktion</dt>
                        <dd className="mt-0.5 text-on-surface">
                          {textOrNone(item.extraction_method)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-outline">Lösungsmittel</dt>
                        <dd className="mt-0.5 text-on-surface">
                          {textOrNone(item.solvent_used)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-outline">Maschenweite</dt>
                        <dd className="mt-0.5 text-on-surface">
                          {textOrNone(item.micron_size)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-outline">Konsistenz</dt>
                        <dd className="mt-0.5 text-on-surface">
                          {textOrNone(item.consistency)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-outline">Press-Temperatur</dt>
                        <dd className="mt-0.5 font-mono text-on-surface">
                          {item.press_temp_c === null
                            ? "keine Angabe"
                            : `${formatNumber(item.press_temp_c)} °C`}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-outline">Reifezeit</dt>
                        <dd className="mt-0.5 text-on-surface">
                          {item.cure_time_days === null
                            ? "keine Angabe"
                            : `${formatNumber(item.cure_time_days)} Tage`}
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-3 text-xs leading-5 text-on-surface-variant">
                      Terpene: {textOrNone(item.terpenes)}
                    </p>
                    <div className="mt-auto">
                      {item.source_url ? (
                        <a
                          href={item.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex min-h-11 items-center gap-1 text-xs text-secondary hover:underline"
                        >
                          Quelle öffnen{" "}
                          <ArrowUpRight
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      ) : null}
                      {sourceLine(
                        item.source_url,
                        item.license_note,
                        item.scraped_at,
                      )}
                    </div>
                  </Card>
                ))}
              </ul>
            </>
          )}
        </DataState>
      </div>
    </Container>
  );
}

export function ClubsPage() {
  const [city, setCity] = useState("");
  const allClubs = useApiResource(() => getClubs(), []);
  const clubs = useApiResource(() => getClubs(city || undefined), [city]);
  const cities = useMemo(() => {
    const unique = new Set(
      (allClubs.data ?? [])
        .map((club) => club.city)
        .filter((value): value is string => Boolean(value)),
    );
    return [...unique].sort((a, b) => a.localeCompare(b, "de"));
  }, [allClubs.data]);

  return (
    <Container>
      <PageHeader
        eyebrow="Clubs & Anbauvereine"
        image={imageUrl("clubs")}
        title="Vor Ort, nicht im Nebel."
        description="Anbauvereinigungen und Social Clubs mit Adresse, Mitgliedschaft und Quellenlink. Ein Eintrag ist keine Mitgliedschafts- oder Aufnahmeempfehlung."
        actions={
          <Badge tone="outline">
            {city ? `Filter: ${city}` : `${clubs.data?.length ?? "…"} Einträge`}
          </Badge>
        }
      />

      <Card className="club-filter mt-6 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,300px)_auto] sm:items-end">
          <Field
            label="Stadt filtern"
            htmlFor="club-city"
            hint="Die Auswahl wird in der API gefiltert."
          >
            <Select
              id="club-city"
              value={city}
              onChange={(event) => setCity(event.target.value)}
            >
              <option value="">Alle Städte</option>
              {cities.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </Field>
          <Button
            variant="secondary"
            icon={SlidersHorizontal}
            disabled={!city}
            onClick={() => setCity("")}
          >
            Filter löschen
          </Button>
        </div>
        {allClubs.status === "error" ? (
          <p className="mt-2 text-xs leading-5 text-status-warn">
            Die Städteliste konnte nicht geladen werden. Ergebnisse lassen sich
            weiterhin ohne Filter ansehen.
          </p>
        ) : null}
      </Card>

      <div className="mt-5">
        <DataState
          status={clubs.status}
          data={clubs.data}
          error={clubs.error}
          onRetry={clubs.retry}
          isEmpty={(data) => data.length === 0}
          emptyTitle="Keine Clubs in dieser Stadt"
          emptyDescription={
            city
              ? `Für „${city}“ liegen keine Einträge in der geladenen Datenquelle vor. Wähle eine andere Stadt.`
              : "Die Club-Datenbank enthält derzeit keine Einträge."
          }
          emptyAction={
            <Button variant="secondary" onClick={() => setCity("")}>
              Alle Städte anzeigen
            </Button>
          }
          loading={
            <div className="grid gap-3 lg:grid-cols-2">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          }
        >
          {(items) => (
            <ul className="grid list-none gap-3 lg:grid-cols-2">
              {items.map((club: Club) => {
                const osm = openStreetMapUrl(club);
                return (
                  <Card as="li" key={club.id} className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone="outline">{textOrNone(club.type)}</Badge>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-on-surface-variant">
                        <MapPin className="size-3.5" aria-hidden="true" />{" "}
                        {textOrNone(club.city)}
                      </span>
                    </div>
                    <h2 className="mt-2.5 text-xl leading-6 text-on-surface">
                      {club.name}
                    </h2>
                    <p className="mt-1.5 flex items-start gap-1.5 text-sm text-on-surface-variant">
                      <MapPin
                        className="mt-0.5 size-4 shrink-0 text-outline"
                        aria-hidden="true"
                      />
                      <span>
                        {textOrNone(club.address)}
                        <br />
                        {[club.city, club.country].filter(Boolean).join(", ") ||
                          "keine Angabe"}
                      </span>
                    </p>
                    <p className="mt-3 text-sm leading-6 text-on-surface-variant">
                      {textOrNone(club.description)}
                    </p>
                    <dl className="mt-4 grid gap-2 rounded-lg border border-outline-variant/60 bg-surface-container p-3 text-xs">
                      <div className="grid grid-cols-[110px_1fr] gap-2">
                        <dt className="text-outline">Mitgliedschaft</dt>
                        <dd className="text-on-surface">
                          {textOrNone(club.membership_status)}
                        </dd>
                      </div>
                      <div className="grid grid-cols-[110px_1fr] gap-2">
                        <dt className="text-outline">Beitrag</dt>
                        <dd className="text-on-surface">
                          {textOrNone(club.membership_fee)}
                        </dd>
                      </div>
                      <div className="grid grid-cols-[110px_1fr] gap-2">
                        <dt className="text-outline">Voraussetzungen</dt>
                        <dd className="text-on-surface">
                          {textOrNone(club.joining_requirements)}
                        </dd>
                      </div>
                      <div className="grid grid-cols-[110px_1fr] gap-2">
                        <dt className="text-outline">Ausstattung</dt>
                        <dd className="text-on-surface">
                          {textOrNone(club.amenities)}
                        </dd>
                      </div>
                    </dl>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {osm ? (
                        <a
                          href={osm}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={buttonClassName({
                            variant: "secondary",
                            size: "sm",
                          })}
                        >
                          <MapPin className="size-4" aria-hidden="true" /> in
                          OpenStreetMap öffnen
                          <ArrowUpRight
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      ) : (
                        <span className="inline-flex min-h-11 items-center gap-2 text-xs text-outline">
                          <CircleSlash
                            className="size-3.5"
                            aria-hidden="true"
                          />{" "}
                          Keine Koordinaten für OpenStreetMap
                        </span>
                      )}
                      {club.source_url ? (
                        <a
                          href={club.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={buttonClassName({
                            variant: "ghost",
                            size: "sm",
                          })}
                        >
                          Quelle{" "}
                          <ExternalLink
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      ) : null}
                    </div>
                    {sourceLine(
                      club.source_url,
                      club.license_note,
                      club.scraped_at,
                    )}
                  </Card>
                );
              })}
            </ul>
          )}
        </DataState>
      </div>
      <Notice className="mt-5" tone="info" title="Keine Aufnahmeberatung">
        TeleGrow prüft keine Mitgliedschaften und vermittelt keine Zugänge.
        Prüfe Satzung, Vorgaben und Angaben direkt bei der jeweiligen
        Vereinigung.
      </Notice>
    </Container>
  );
}

function EventCard({
  event,
  past = false,
  featured = false,
}: {
  event: EventItem;
  past?: boolean;
  featured?: boolean;
}) {
  const [downloaded, setDownloaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const download = () => {
    setError(null);
    try {
      const content = buildEventIcs(event);
      const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = eventIcsFilename(event);
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setDownloaded(true);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Kalenderdatei konnte nicht erstellt werden.",
      );
    }
  };

  return (
    <Card
      as="li"
      className={featured ? "directory-feature p-4 sm:p-5" : "p-4 sm:p-5"}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            <Badge tone={past ? "offline" : "accent"} dot>
              {past ? "Vergangen" : "Kommend"}
            </Badge>
            {event.category ? (
              <Badge tone="outline">{event.category}</Badge>
            ) : null}
            {event.scope ? <Badge tone="outline">{event.scope}</Badge> : null}
          </div>
          <h3 className="mt-2.5 text-xl leading-6 text-on-surface">
            {event.name}
          </h3>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays
                className="size-4 text-outline"
                aria-hidden="true"
              />
              {formatDateRange(event.date_start, event.date_end)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 text-outline" aria-hidden="true" />
              {textOrNone(event.location)}
            </span>
          </p>
          <p className="mt-3 text-sm leading-6 text-on-surface-variant">
            {textOrNone(event.description)}
          </p>
          <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-outline">Eintritt</dt>
              <dd className="mt-0.5 text-on-surface">
                {textOrNone(event.ticket_price_range)}
              </dd>
            </div>
            <div>
              <dt className="text-outline">Erwartete Gäste</dt>
              <dd className="mt-0.5 text-on-surface">
                {event.expected_visitors === null
                  ? "keine Angabe"
                  : formatNumber(event.expected_visitors)}
              </dd>
            </div>
            <div>
              <dt className="text-outline">Aussteller</dt>
              <dd className="mt-0.5 text-on-surface">
                {event.exhibitors_count === null
                  ? "keine Angabe"
                  : formatNumber(event.exhibitors_count)}
              </dd>
            </div>
          </dl>
          {event.source_url ? (
            <a
              href={event.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 items-center gap-1 text-xs text-secondary hover:underline"
            >
              Veranstaltungsquelle{" "}
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
          {sourceLine(event.source_url, event.license_note, event.scraped_at)}
        </div>
        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <Button
            variant="secondary"
            size="sm"
            icon={downloaded ? Check : CalendarPlus}
            onClick={download}
            disabled={!event.date_start}
          >
            {downloaded ? "ICS erstellt" : "Als .ics laden"}
          </Button>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-outline">
            <Download className="size-3" aria-hidden="true" /> Kalenderdatei
          </span>
          {error ? (
            <p
              className="max-w-[240px] text-xs leading-5 text-status-danger"
              role="alert"
            >
              {error}
            </p>
          ) : null}
          {downloaded ? (
            <p className="text-xs text-status-ok" role="status">
              Datei erstellt.
            </p>
          ) : null}
          <span className="inline-flex items-center gap-1 text-[10px] text-outline">
            <UsersRound className="size-3" aria-hidden="true" /> Termin
            unabhängig prüfen
          </span>
        </div>
      </div>
    </Card>
  );
}

export function EventsPage() {
  const events = useApiResource(getEvents, []);
  const [showPast, setShowPast] = useState(true);

  return (
    <Container>
      <PageHeader
        eyebrow="Veranstaltungen"
        image={imageUrl("events")}
        title="Termine, klar datiert."
        description="Kommende Veranstaltungen zuerst. Jeder Termin lässt sich als Kalenderdatei herunterladen; die Quelle bleibt verlinkt."
        actions={
          <Button
            variant="secondary"
            icon={SlidersHorizontal}
            onClick={() => setShowPast((value) => !value)}
          >
            {showPast ? "Vergangene ausblenden" : "Vergangene anzeigen"}
          </Button>
        }
      />
      <div className="mt-6">
        <DataState
          status={events.status}
          data={events.data}
          error={events.error}
          onRetry={events.retry}
          isEmpty={(data) => data.length === 0}
          emptyTitle="Keine Veranstaltungen"
          emptyDescription="Die Event-Quelle liefert derzeit keine Einträge."
          emptyAction={
            <Button variant="secondary" onClick={events.retry}>
              Erneut versuchen
            </Button>
          }
          loading={
            <div className="space-y-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          }
        >
          {(data) => {
            const upcoming = data.filter((event) => isUpcoming(event));
            const past = data.filter((event) => !isUpcoming(event));
            return (
              <>
                <div className="mb-4 grid gap-3 sm:grid-cols-3">
                  <Card className="p-4">
                    <p className="text-xs text-on-surface-variant">Kommend</p>
                    <p className="mono-nums mt-1 text-2xl text-on-surface">
                      {formatNumber(upcoming.length)}
                    </p>
                  </Card>
                  <Card className="p-4">
                    <p className="text-xs text-on-surface-variant">Vergangen</p>
                    <p className="mono-nums mt-1 text-2xl text-on-surface">
                      {formatNumber(past.length)}
                    </p>
                  </Card>
                  <Card className="p-4">
                    <p className="text-xs text-on-surface-variant">Gesamt</p>
                    <p className="mono-nums mt-1 text-2xl text-on-surface">
                      {formatNumber(data.length)}
                    </p>
                  </Card>
                </div>
                <section aria-labelledby="upcoming-events">
                  <h2
                    id="upcoming-events"
                    className="mb-3 text-xl text-on-surface"
                  >
                    Kommende Termine
                  </h2>
                  {upcoming.length === 0 ? (
                    <EmptyDirectory
                      title="Keine kommenden Termine"
                      description="Alle geladenen Termine liegen in der Vergangenheit."
                      onRetry={events.retry}
                    />
                  ) : (
                    <ul className="grid list-none gap-3">
                      {upcoming.map((event, index) => (
                        <EventCard
                          key={event.id}
                          event={event}
                          featured={index === 0}
                        />
                      ))}
                    </ul>
                  )}
                </section>
                {past.length > 0 ? (
                  <section className="mt-8" aria-labelledby="past-events">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <h2 id="past-events" className="text-xl text-on-surface">
                        Vergangene Termine
                      </h2>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowPast((value) => !value)}
                      >
                        {showPast ? "Einklappen" : "Anzeigen"}
                      </Button>
                    </div>
                    {showPast ? (
                      <ul className="grid list-none gap-3">
                        {past.map((event) => (
                          <EventCard key={event.id} event={event} past />
                        ))}
                      </ul>
                    ) : null}
                  </section>
                ) : null}
              </>
            );
          }}
        </DataState>
      </div>
      <Notice tone="info" className="mt-5" title="Hinweis zu Terminen">
        Ein Eintrag ist keine Empfehlung oder Verkaufsförderung. Prüfe
        Veranstalter, Tickets und rechtliche Vorgaben direkt bei der Quelle.
      </Notice>
    </Container>
  );
}
