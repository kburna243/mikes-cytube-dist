import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Database,
  ExternalLink,
  MapPin,
  Newspaper,
  Gauge,
  Search,
  ShieldCheck,
  UsersRound,
  UtensilsCrossed,
} from "lucide-react";
import { getPublicOverview } from "@/api/overview";
import { useApiResource } from "@/api/useApiResource";
import { IS_DEMO } from "@/api/mode";
import { useSession } from "@/api/session";
import { AnimatedNumber } from "@/shared/motion";
import { imageForCategory, imageProps, type ImageName } from "@/shared/imagery";
import {
  Badge,
  buttonClassName,
  Card,
  Container,
  DataState,
  Notice,
  SearchField,
  SectionHeading,
  SkeletonCard,
} from "@/design";
import { formatDate, formatNumber, textOrNone } from "@/shared/format";

const worlds: Array<{ title: string; text: string; to: string; image: ImageName; icon: typeof Database; cta: string }> = [
  { title: "Sorten-Datenbank", text: "37.828 Sorten durchsuchen, filtern und Quellen prüfen.", to: "/strains", image: "sorten", icon: Database, cta: "Sorten finden" },
  { title: "Clubs & Anbauvereine", text: "Vereinigungen in deiner Nähe, mit Adresse und Quelle.", to: "/clubs", image: "clubs", icon: MapPin, cta: "Clubs ansehen" },
  { title: "Grower-App", text: "Temperatur, Luftfeuchte, VPD und CO₂ deiner Zelte mit Zielbereich.", to: "/app", image: "zelt", icon: Gauge, cta: "Zum Hub" },
  { title: "Kitchen", text: "Rezepte und ein Dosierungsrechner, der offenlegt, wie er rechnet.", to: "/kitchen", image: "kitchen", icon: UtensilsCrossed, cta: "Zur Kitchen" },
];

export function HomePage() {
  const navigate = useNavigate();
  const session = useSession();
  const [search, setSearch] = useState("");
  const overview = useApiResource(getPublicOverview, []);
  const stats = useMemo(() => {
    if (!overview.data) return null;
    return [
      {
        label: "Sorten gesamt",
        value: overview.data.strains.total,
        detail: IS_DEMO ? `${overview.data.strains.items.length} Sorten im Demo-Ausschnitt` : "Einträge in der Sorten-Datenbank",
        icon: Database,
        to: "/strains",
      },
      {
        label: "Clubs & Anbauvereine",
        value: overview.data.clubs.length,
        detail: "Einträge aus der Club-Datenbank",
        icon: UsersRound,
        to: "/clubs",
      },
      {
        label: "Kommende Events",
        value: overview.data.upcomingEvents.length,
        detail: `${formatNumber(overview.data.events.length)} Termine gesamt`,
        icon: CalendarDays,
        to: "/events",
      },
    ];
  }, [overview.data]);

  return (
    <>
      <section className="hero-stage">
        <div className="hero-photo" aria-hidden="true">
          <img {...imageProps("hero-circuit", true)} fetchPriority="high" />
        </div>
        <Container className="hero-content">
          <div>
            <p className="hero-eyebrow">Werkzeug für den legalen Homegrow · Deutschland</p>
            <h1 className="hero-brand">Tele<span>Grow</span></h1>
            <h2 className="hero-headline">Sorten finden.<br />Klima verstehen.<br />Sauber dokumentieren.</h2>
            <p className="hero-description">
              TeleGrow bündelt Sortenwissen, Anbauvereine und deine Zelt-Messwerte. Keine Konsumwerbung, keine
              Heilversprechen – jede Angabe mit Quelle und Stand.
            </p>
            <div className="hero-search">
              <SearchField
                value={search}
                onChange={setSearch}
                onSubmit={() => navigate(`/strains${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ""}`)}
                label="Sorten durchsuchen"
                placeholder="Sorte, Breeder oder Genetik suchen"
                buttonLabel="Sorten suchen"
              />
              <div className="hero-filters">
                <span>Schnellfilter:</span>
                {[
                  { label: "Indica", type: "indica" },
                  { label: "Sativa", type: "sativa" },
                  { label: "Hybrid", type: "hybrid" },
                  { label: "Ruderalis", type: "ruderalis" },
                ].map((item) => <Link key={item.type} to={`/strains?type=${item.type}`}>{item.label}</Link>)}
              </div>
            </div>
          </div>
        </Container>
        <p className="hero-caption"><span />Messen. Verstehen. Dokumentieren.</p>
        <div className="hero-floor" aria-hidden="true" />
      </section>

      <Container className="pt-9 sm:pt-12">
        <section aria-labelledby="bereiche-heading">
          <h2 id="bereiche-heading" className="sr-only">Bereiche</h2>
          <div className="world-tiles">
            {worlds.map((world) => {
              const Icon = world.icon;
              const to = world.to === "/app" && !session ? "/login" : world.to;
              return (
                <Link key={world.to} to={to} className="world-tile group">
                  <img {...imageProps(world.image)} />
                  <span className="world-tile-body">
                    <span className="world-tile-icon"><Icon className="size-4" aria-hidden="true" /></span>
                    <span className="world-tile-title">{world.title}</span>
                    <span className="world-tile-text">{world.text}</span>
                    <span className="world-tile-cta">
                      {world.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </Container>

      <Container className="home-lower py-9 sm:py-12">
        <div className="home-data-layout">
        <section aria-labelledby="zahlen-heading">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 id="zahlen-heading" className="text-xl leading-tight text-on-surface sm:text-2xl">
                Bestand, nicht Versprechen.
              </h2>
              <p className="mt-1 text-sm text-on-surface-variant">Zahlen direkt aus den geladenen Beispieldaten.</p>
            </div>
            <Link to="/strains" className="hidden items-center gap-1 text-sm text-on-surface-variant hover:text-on-surface sm:inline-flex">
              Datenbank öffnen <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <DataState
            status={overview.status}
            data={overview.data}
            error={overview.error}
            onRetry={overview.retry}
            loading={
              <div className="grid gap-3 sm:grid-cols-3">
                <SkeletonCard lines={2} />
                <SkeletonCard lines={2} />
                <SkeletonCard lines={2} />
              </div>
            }
            emptyTitle="Noch keine Kennzahlen"
            emptyDescription="Die Übersicht enthält derzeit keine Datensätze."
          >
            {() => (
              <div className="grid gap-3 sm:grid-cols-3">
                {stats?.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <Link
                      key={stat.label}
                      to={stat.to}
                      className="home-stat material-surface group rounded-xl border border-outline-variant/70 bg-surface-container-low p-4 sm:p-5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm text-on-surface-variant">{stat.label}</span>
                        <Icon className="size-4 text-outline" aria-hidden="true" />
                      </div>
                      <p className="stat-number mt-3 font-exo leading-none text-on-surface"><AnimatedNumber value={stat.value} /></p>
                      <p className="mt-3 border-t border-outline-variant/50 pt-2.5 text-xs leading-5 text-outline">{stat.detail}</p>
                    </Link>
                  );
                })}
              </div>
            )}
          </DataState>
        </section>
            <Card className="data-register p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-outline">Datenlage</p>
                <Badge tone={IS_DEMO ? "warning" : "accent"} dot>
                  {IS_DEMO ? "Demo" : "Live"}
                </Badge>
              </div>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-4 border-b border-outline-variant/50 pb-3">
                  <span className="text-sm text-on-surface-variant">Sorten-Ausschnitt</span>
                  <span className="mono-nums text-sm text-on-surface">
                    {overview.data ? `${overview.data.strains.items.length} / ${formatNumber(overview.data.strains.total)}` : "…"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-outline-variant/50 pb-3">
                  <span className="text-sm text-on-surface-variant">Sortenstand</span>
                  <span className="mono-nums text-sm text-on-surface">{formatDate(overview.data?.latestStrainScrape)}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-on-surface-variant">Quelle</span>
                  <span className="font-mono text-[11px] text-outline">{overview.data?.sourceHost ?? "raw.githubusercontent.com"}</span>
                </div>
              </div>
              <div className="mt-4 rounded-lg border border-outline-variant/60 bg-surface-container p-3">
                <p className="flex items-start gap-2 text-xs leading-5 text-on-surface-variant">
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-secondary" aria-hidden="true" />
                  Fehlende Werte bleiben sichtbar leer („keine Angabe“). Es werden keine Messwerte geschätzt.
                </p>
              </div>
              <Link to={session ? "/app" : "/login"} className={buttonClassName({ variant: "secondary", size: "sm", className: "mt-4 w-full" })}>
                {session ? "Zur Grower-App" : "Demo-Zugang öffnen"}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Card>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,0.8fr)] lg:gap-10">
          <section aria-labelledby="news-heading">
            <SectionHeading
              id="news-heading"
              title="Zuletzt veröffentlicht"
              description="Die drei neuesten Meldungen aus der Quelle."
              action={
                <Link to="/news" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-secondary hover:underline">
                  Alle News <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              }
            />
            <DataState
              status={overview.status}
              data={overview.data}
              error={overview.error}
              onRetry={overview.retry}
              isEmpty={(data) => data.latestNews.length === 0}
              emptyTitle="Keine News vorhanden"
              emptyDescription="Die Nachrichtenquelle liefert derzeit keine Einträge."
            >
              {(data) => (
                <div className="space-y-3">
                  {data.latestNews.map((item, index) => (
                    <Card key={item.id} as="article" className="news-row p-4 transition-colors hover:border-outline sm:p-5">
                      <img {...imageProps(imageForCategory(item.category, index))} className="news-thumb" />
                      <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="neutral">{textOrNone(item.category)}</Badge>
                        <span className="font-mono text-[11px] text-outline">{formatDate(item.published_at)}</span>
                        <span className="text-xs text-outline">·</span>
                        <span className="text-xs text-on-surface-variant">{textOrNone(item.source)}</span>
                        {index === 0 ? <Badge tone="outline">Neueste</Badge> : null}
                      </div>
                      <h3 className="mt-2.5 text-lg leading-6 text-on-surface">{item.title}</h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-on-surface-variant">{textOrNone(item.summary)}</p>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-outline">
                          <Newspaper className="size-3.5" aria-hidden="true" /> Quelle: {textOrNone(item.source)}
                        </span>
                        {item.url && /^https?:\/\//i.test(item.url) ? (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-1 text-xs text-secondary hover:underline"
                          >
                            Original öffnen <ExternalLink className="size-3.5" aria-hidden="true" />
                          </a>
                        ) : null}
                      </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </DataState>
          </section>

          <div className="space-y-8">
            <Notice tone="info" title="Rechtlicher Rahmen">
              Informationen für Erwachsene zum Anbau nach KCanG. Keine Konsumaufforderung, keine Heilversprechen. Prüfe
              Vorgaben und Quellen immer selbst.
            </Notice>
          </div>
        </div>

        <section className="mt-12 border-t border-outline-variant/60 pt-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-xs leading-5 text-outline">
              <Search className="size-3.5" aria-hidden="true" />
              Sorten aus Seedfinder, zusätzliche Angaben je Datensatz ausgewiesen.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to="/wissen" className="inline-flex min-h-11 items-center text-xs text-on-surface-variant hover:text-on-surface hover:underline">
                Quellen & Wissen
              </Link>
              <Link to="/support" className="inline-flex min-h-11 items-center text-xs text-on-surface-variant hover:text-on-surface hover:underline">
                Korrektur melden
              </Link>
            </div>
          </div>
        </section>
      </Container>
    </>
  );
}
