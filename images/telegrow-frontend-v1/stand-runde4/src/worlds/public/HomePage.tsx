import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Database,
  MapPin,
  SlidersHorizontal,
  FlaskConical,
  BookOpen,
  CalendarRange,
  Gauge,
  ScatterChart,
} from "lucide-react";
import { getPublicOverview } from "@/api/overview";
import {
  assessValue,
  getCurrentTelemetry,
  targetFor,
  type ClimateKey,
} from "@/api/telemetry";
import { useApiResource } from "@/api/useApiResource";
import { AnimatedNumber } from "@/shared/motion";
import { formatAge, formatDate, formatDecimal, isStale, textOrNone } from "@/shared/format";
import { motion, useScroll, useTransform } from "motion/react";
import { useReducedMotion } from "@/shared/useReducedMotion";
import { imageForCategory, imageProps } from "@/shared/imagery";

const areas = [
  {
    number: "01",
    title: "Sorten entdecken",
    text: "Genetik verstehen. Daten vergleichen.",
    to: "/strains",
    image: "sorten",
    icon: Database,
    link: "Zur Sorten-Datenbank",
  },
  {
    number: "02",
    title: "Clubs finden",
    text: "Anbauvereine auf einen Blick.",
    to: "/clubs",
    image: "clubs",
    icon: MapPin,
    link: "Clubs in Deutschland",
  },
  {
    number: "03",
    title: "Anbau im Blick",
    text: "Dein Klima. Dein Zelt. Dein Verlauf.",
    to: "/app",
    image: "zelt",
    icon: SlidersHorizontal,
    link: "Grower-App öffnen",
  },
  {
    number: "04",
    title: "Präzise rechnen",
    text: "Mengen nachvollziehen, statt schätzen.",
    to: "/kitchen",
    image: "kitchen",
    icon: FlaskConical,
    link: "Zur Kitchen",
  },
] as const;

// Idee aus Variante A: Werkzeuge direkt anspringen statt sie nur zu beschreiben.
const tools = [
  { title: "VPD-Karte", text: "Temperatur gegen Feuchte als Farbfeld, Zielzone und 24-Stunden-Spur mit Zeitregler.", to: "/app/klima", icon: Gauge, cta: "Zum Klima-Cockpit" },
  { title: "Streudiagramm", text: "THC gegen Blütezeit, nach Typ gefärbt. Rechteck aufziehen filtert die Liste.", to: "/strains", icon: ScatterChart, cta: "Zu den Sorten" },
  { title: "Zeitstrahl & Karte", text: "Termine auf dem Monatsband mit Countdown, Clubs auf der Deutschlandkarte.", to: "/events", icon: CalendarRange, cta: "Zu den Events" },
] as const;

const instrumentKeys: Array<{ key: ClimateKey; label: string; unit: string; digits: number }> = [
  { key: "temp", label: "Temperatur", unit: "°C", digits: 1 },
  { key: "rh", label: "Luftfeuchte", unit: "%", digits: 0 },
  { key: "vpd", label: "VPD", unit: "kPa", digits: 2 },
  { key: "co2", label: "CO₂", unit: "ppm", digits: 0 },
];

/** Zeltstatus statt Sorten-Rangliste: zeigt das Werkzeug, nicht das Produkt. */
function TentGlance() {
  const telemetry = useApiResource(getCurrentTelemetry, []);
  const data = telemetry.data;
  const stale = isStale(data?.timestamp);
  return (
    <aside className="hero-glance" aria-label="Zeltstatus, Beispieldaten">
      <p className="hero-glance-head">
        <span>Zelt 1 · Demo</span>
        <span className={stale ? "is-stale" : "is-fresh"}>
          {telemetry.status === "loading" ? "lädt …" : stale ? `Sensor offline seit ${formatAge(data?.timestamp)}` : "aktuell"}
        </span>
      </p>
      <ul>
        {instrumentKeys.map(({ key, label, unit, digits }) => {
          const value = data ? data[key] : null;
          const status = assessValue(key, value, targetFor(key));
          return (
            <li key={key} data-tone={stale ? "offline" : status.tone}>
              <span className="hero-glance-label">{label}</span>
              <span className="hero-glance-value">
                {value === null ? "keine Angabe" : `${formatDecimal(value, digits)} ${unit}`}
              </span>
              <span className="hero-glance-status">{stale ? "letzter Wert" : status.label}</span>
            </li>
          );
        })}
      </ul>
      <Link to="/app" className="hero-glance-link">
        Cockpit öffnen <ArrowRight size={15} />
      </Link>
    </aside>
  );
}

export function HomePage() {
  const overview = useApiResource(getPublicOverview, []);
  const stats = [
    { label: "Sorten im Verzeichnis", value: overview.data?.strains.total ?? null },
    { label: "Clubs & Vereine", value: overview.data?.clubs.length ?? null },
    { label: "Kommende Termine", value: overview.data?.upcomingEvents.length ?? null },
  ];
  const stage = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: stage,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 75]);
  return (
    <>
      <section className="field-hero" ref={stage}>
        <motion.div
          className="field-hero-image"
          style={{ y: reduced ? 0 : y }}
          aria-hidden="true"
        >
          <img {...imageProps("hero-circuit", true)} fetchPriority="high" />
        </motion.div>
        <div className="field-wrap hero-inner">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.2, 0.7, 0.3, 1] }}
          >
            <p className="eyebrow">
              <span className="little-line" /> DEIN ANBAU. DEINE DATEN.
            </p>
            <h1 className="field-wordmark">
              Tele<span>Grow</span>
              <span className="brand-period">.</span>
            </h1>
            <h2 className="field-hero-heading">
              Verstehen, was zählt.
              <br />
              Im Blick, was wächst.
            </h2>
            <p className="field-hero-copy">
              Dein Werkzeug für den legalen Eigenanbau.
              <br className="desktop-break" /> Sortenwissen, Klimadaten und
              Dokumentation.
              <br className="desktop-break" /> Klar verbunden. In deiner Hand.
            </p>
            <div className="hero-actions">
              <Link className="field-button primary" to="/app">
                <AudioLines size={17} /> Grower-App öffnen{" "}
                <ArrowUpRight size={17} />
              </Link>
              <Link className="field-button secondary" to="/strains">
                Sorten entdecken <ArrowRight size={17} />
              </Link>
            </div>
            <dl className="hero-stats">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt>{stat.label}</dt>
                  <dd>{stat.value === null ? "…" : <AnimatedNumber value={stat.value} />}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
          <TentGlance />
        </div>
      </section>
      <section className="field-wrap worlds-section">
        <div className="section-line">
          <div>
            <p className="eyebrow">DEIN WERKZEUGKASTEN</p>
            <h2>Alles verbunden. Nichts dem Zufall.</h2>
          </div>
          <span className="section-aside">Wissen wird Werkzeug.</span>
        </div>
        <div className="area-grid">
          {areas.map(({ number, title, text, to, image, icon: Icon, link }) => (
            <Link className="area-link" to={to} key={to}>
              <div className="area-photo">
                <img {...imageProps(image)} />
                <span className="area-number">{number} /</span>
                <span className="area-arrow">
                  <ArrowUpRight size={19} />
                </span>
              </div>
              <div className="area-copy">
                <div className="area-title">
                  <Icon size={18} />
                  <h3>{title}</h3>
                </div>
                <p>{text}</p>
                <span className="area-cta">
                  {link}
                  <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="field-wrap tools-section" aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="sr-only">Werkzeuge</h2>
        <div className="tool-grid">
          {tools.map(({ title, text, to, icon: Icon, cta }) => (
            <Link key={title} to={to} className="tool-card">
              <span className="tool-icon"><Icon size={18} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
              <span className="area-cta">{cta} <ArrowRight size={15} /></span>
            </Link>
          ))}
        </div>
      </section>
      {overview.data && overview.data.latestNews.length > 0 ? (
        <section className="field-wrap news-home" aria-labelledby="news-home-heading">
          <div className="section-line">
            <div>
              <p className="eyebrow">NACHSCHLAGEWERK</p>
              <h2 id="news-home-heading">Zuletzt veröffentlicht</h2>
            </div>
            <Link to="/news" className="text-link">Alle News <ArrowRight size={16} /></Link>
          </div>
          <div className="news-home-grid">
            {overview.data.latestNews.slice(0, 3).map((item, index) => (
              <Link key={item.id} to="/news" className="news-home-card">
                <img {...imageProps(imageForCategory(item.category, index))} />
                <span className="news-home-meta">{textOrNone(item.category)} · {formatDate(item.published_at)}</span>
                <h3>{item.title}</h3>
                <p>{textOrNone(item.summary)}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      <section className="field-wrap knowledge-home">
        <div>
          <p className="eyebrow">WISSEN STATT VERMUTEN</p>
          <h2>
            Gute Entscheidungen
            <br />
            beginnen mit guten Daten.
          </h2>
          <p>
            Messwerte mit Kontext. Quellen statt Versprechen. TeleGrow ist dein
            Nachschlagewerk und Arbeitsinstrument, nicht dein Lifestyle-Magazin.
          </p>
          <Link to="/wissen" className="text-link">
            Wissen vertiefen <ArrowRight size={16} />
          </Link>
        </div>
        <div className="principle-list">
          <div>
            <BookOpen size={21} />
            <span>
              <h3>Nachvollziehbar</h3>
              <p>Quellen, Datenstand und fehlende Angaben bleiben sichtbar.</p>
            </span>
          </div>
          <div>
            <SlidersHorizontal size={21} />
            <span>
              <h3>In deiner Hand</h3>
              <p>
                Filtern, vergleichen, zurückblicken. Du bestimmst den
                Ausschnitt.
              </p>
            </span>
          </div>
          <div>
            <Database size={21} />
            <span>
              <h3>Deine Daten bleiben deine</h3>
              <p>Keine Tracker. Keine Kartenanbieter. Keine KI-Anfragen.</p>
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
