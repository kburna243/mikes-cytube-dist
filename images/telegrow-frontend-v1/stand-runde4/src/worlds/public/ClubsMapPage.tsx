import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  LocateFixed,
  MapPin,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { getClubs } from "@/api/clubs";
import { useApiResource } from "@/api/useApiResource";
import type { Club } from "@/api/types";
import { Resource } from "@/design/Resource";
import { imageProps } from "@/shared/imagery";
import { formatDate } from "@/shared/format";

const outline = [
  [8.67, 54.91],
  [9.42, 54.84],
  [9.6, 54.5],
  [10.02, 54.4],
  [10.2, 54.02],
  [10.79, 54.32],
  [11.1, 54.18],
  [11.43, 53.99],
  [12.15, 54.2],
  [12.7, 54.43],
  [13.39, 54.4],
  [13.54, 54.64],
  [13.76, 54.1],
  [14.23, 53.92],
  [14.22, 53.46],
  [14.45, 53.05],
  [14.14, 52.83],
  [14.64, 52.54],
  [14.6, 52.1],
  [14.73, 51.55],
  [14.99, 51.04],
  [14.6, 50.84],
  [14.28, 50.89],
  [13.8, 50.72],
  [13.23, 50.58],
  [12.94, 50.41],
  [12.41, 50.36],
  [12.12, 50.2],
  [12.55, 49.92],
  [12.65, 49.46],
  [13.16, 49.15],
  [13.83, 48.77],
  [13.45, 48.57],
  [13.02, 48.23],
  [12.74, 48.12],
  [12.95, 47.69],
  [13.02, 47.47],
  [12.68, 47.59],
  [12.2, 47.63],
  [11.87, 47.44],
  [11.4, 47.51],
  [11.1, 47.4],
  [10.48, 47.58],
  [10.17, 47.28],
  [9.65, 47.54],
  [9.46, 47.6],
  [8.95, 47.66],
  [8.55, 47.81],
  [8.4, 47.6],
  [7.64, 47.59],
  [7.51, 47.96],
  [7.6, 48.53],
  [8.17, 49.01],
  [7.61, 49.17],
  [7.03, 49.19],
  [6.35, 49.46],
  [6.52, 49.79],
  [6.15, 50.13],
  [6.35, 50.51],
  [6.02, 50.76],
  [5.88, 51.05],
  [6.15, 51.46],
  [6.0, 51.84],
  [6.7, 51.91],
  [7.05, 52.24],
  [6.72, 52.65],
  [7.05, 53.19],
  [7.13, 53.52],
  [7.8, 53.7],
  [8.12, 53.55],
  [8.5, 53.57],
  [8.67, 53.87],
  [8.93, 54.07],
  [8.65, 54.43],
  [8.67, 54.91],
];
const xy = (lat: number, lon: number) => ({
  x: 105 + (lon - 5.8) * 42,
  y: 35 + (55.1 - lat) * 59,
});
const silhouette =
  outline
    .map(([lon, lat], i) => {
      const p = xy(lat, lon);
      return `${i ? "L" : "M"}${p.x},${p.y}`;
    })
    .join(" ") + "Z";
const isGerman = (club: Club) =>
  /^(Germany|Deutschland|DE)$/i.test(club.country ?? "");

function ClubMap({
  clubs,
  selected,
  onSelect,
}: {
  clubs: Club[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const [hover, setHover] = useState<Club | null>(null);
  const positioned = clubs.filter(
    (c) => c.latitude !== null && c.longitude !== null && isGerman(c),
  );
  return (
    <section className="panel germany-panel">
      <div className="panel-head">
        <div>
          <p className="panel-kicker">VERBINDUNGEN SICHTBAR MACHEN</p>
          <h2>Deutschland. Lokal verbunden.</h2>
        </div>
        <LocateFixed size={19} className="muted" />
      </div>
      <div className="germany-map-stage">
        <svg
          viewBox="0 0 600 555"
          className="germany-map"
          role="group"
          aria-label={`${positioned.length} Clubs mit Koordinaten auf einer vereinfachten Deutschlandkarte. Punkte aktivieren, um die Liste zu filtern. Alle Clubs auch als Liste und Tabelle verfügbar.`}
        >
          <defs>
            <pattern
              id="map-dots"
              width="18"
              height="18"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="1" cy="1" r=".7" fill="#739f7f" opacity=".18" />
            </pattern>
            <linearGradient id="germany-fill" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#294c35" />
              <stop offset="1" stopColor="#152a1b" />
            </linearGradient>
            <clipPath id="germany-clip">
              <path d={silhouette} />
            </clipPath>
          </defs>
          <rect width="600" height="555" fill="url(#map-dots)" />
          {[48, 50, 52, 54].map((lat) => (
            <g key={lat}>
              <path
                d={`M30 ${xy(lat, 6).y}H570`}
                stroke="#83b792"
                strokeOpacity=".1"
                strokeDasharray="3 6"
              />
              <text
                x="20"
                y={xy(lat, 6).y - 5}
                fill="#90b29b"
                fontSize="8"
                fontFamily="JetBrains Mono, monospace"
              >
                {lat}° N
              </text>
            </g>
          ))}
          <path
            d={silhouette}
            fill="url(#germany-fill)"
            stroke="#8dc39d"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <g clipPath="url(#germany-clip)">
            {Array.from({ length: 35 }, (_, i) => (
              <path
                key={i}
                d={`M70 ${i * 20}L530 ${i * 20 + 130}`}
                stroke="#a3d9af"
                strokeOpacity=".035"
              />
            ))}
          </g>
          <text
            x="335"
            y="341"
            textAnchor="middle"
            fill="#9dcca6"
            opacity=".55"
            fontFamily="JetBrains Mono, monospace"
            fontSize="10"
            letterSpacing="4"
          >
            DEUTSCHLAND
          </text>
          <text
            x="500"
            y="65"
            fill="#7da78b"
            fontFamily="JetBrains Mono, monospace"
            fontSize="8"
          >
            N
          </text>
          <path
            d="M503 76V104M498 84L503 75L508 84"
            fill="none"
            stroke="#7da78b"
          />
          {positioned.map((c) => {
            const p = xy(c.latitude!, c.longitude!),
              active = selected === String(c.id);
            return (
              <g
                className="club-map-point"
                key={c.id}
                role="button"
                tabIndex={0}
                aria-pressed={active}
                aria-label={`${c.name}, ${c.city}. Club anzeigen.`}
                onMouseEnter={() => setHover(c)}
                onFocus={() => setHover(c)}
                onMouseLeave={() => setHover(null)}
                onBlur={() => setHover(null)}
                onClick={() => onSelect(String(c.id))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(String(c.id));
                  }
                }}
              >
                <circle cx={p.x} cy={p.y} r="22" fill="transparent" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={active ? 17 : 12}
                  fill="#a6ffd515"
                  stroke="#a6ffd549"
                  className={active ? "point-pulse" : ""}
                />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="5"
                  fill={active ? "#ffffff" : "#9bffbf"}
                  stroke="#24512e"
                  strokeWidth="2"
                />
                <text
                  x={p.x + 16}
                  y={p.y + 4}
                  fill="#d4efdb"
                  fontFamily="Inter, sans-serif"
                  fontSize="11"
                  paintOrder="stroke"
                  stroke="#16291e"
                  strokeWidth="4"
                >
                  {c.city}
                </text>
              </g>
            );
          })}
          <text
            x="35"
            y="533"
            fill="#8ead98"
            fontSize="7"
            fontFamily="JetBrains Mono, monospace"
          >
            SCHEMATISCHE DARSTELLUNG / KEINE NAVIGATIONSKARTE
          </text>
        </svg>
        {hover && (
          <div className="club-map-tooltip" role="status">
            <span className="eyebrow">{hover.city}</span>
            <h3>{hover.name}</h3>
            <p>{hover.address ?? "Adresse: keine Angabe"}</p>
            <span>
              Klicken, um den Eintrag zu öffnen <ArrowUpRight size={12} />
            </span>
          </div>
        )}
      </div>
      <div className="map-foot">
        <span>
          <i className="legend-current" />
          {positioned.length} Standorte mit Koordinaten
        </span>
        <span>SVG. Ohne Kartendienst.</span>
      </div>
    </section>
  );
}
function ClubsDirectory({ clubs }: { clubs: Club[] }) {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("de");
  const selected = params.get("club");
  const german = clubs.filter(isGerman);
  const selectedClub = clubs.find((c) => String(c.id) === selected);
  const scope =
    (selectedClub && !isGerman(selectedClub)) || country === "all"
      ? clubs
      : german;
  const visible = scope.filter(
    (c) =>
      (!selected || String(c.id) === selected) &&
      `${c.name} ${c.city ?? ""}`
        .toLocaleLowerCase("de")
        .includes(query.toLocaleLowerCase("de")),
  );
  const choose = (id: string) => {
    setQuery("");
    setParams(selected === id ? {} : { club: id }, { replace: true });
  };
  return (
    <>
      <div className="clubs-directory-grid">
        <ClubMap clubs={german} selected={selected} onSelect={choose} />
        <section className="club-directory-list">
          <div className="club-directory-heading">
            <div>
              <p className="eyebrow">DAS VERZEICHNIS</p>
              <h2>In deiner Nähe.</h2>
            </div>
            <span className="mono">{visible.length} Einträge</span>
          </div>
          <label className="search-field">
            <Search size={17} />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (selected) setParams({}, { replace: true });
              }}
              placeholder="Stadt oder Club suchen"
              aria-label="Club oder Stadt suchen"
            />
          </label>
          <div className="club-scope">
            <label htmlFor="club-country">Region</label>
            <select
              className="field-select"
              id="club-country"
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                setParams({}, { replace: true });
              }}
            >
              <option value="de">Deutschland</option>
              <option value="all">Alle Länder der Quelle</option>
            </select>
          </div>
          {selected && (
            <button
              className="text-link"
              onClick={() => setParams({}, { replace: true })}
            >
              <X size={14} /> Auswahl aufheben
            </button>
          )}
          <div className="club-list-scroll">
            {visible.map((c) => (
              <article
                key={c.id}
                className={`club-item ${selected === String(c.id) ? "is-selected" : ""}`}
              >
                <div className="club-location">
                  <MapPin size={13} />
                  {c.city ?? "keine Angabe"}
                  {!isGerman(c) && ` / ${c.country ?? "keine Angabe"}`}
                </div>
                <button
                  className="club-name-button"
                  onClick={() => choose(String(c.id))}
                  aria-expanded={selected === String(c.id)}
                >
                  <h3>{c.name}</h3>
                  <ArrowUpRight size={18} />
                </button>
                <p>{c.address ?? "Adresse: keine Angabe"}</p>
                {c.latitude === null || c.longitude === null ? (
                  <span className="club-coordinate-note">
                    Koordinaten: keine Angabe. Nicht auf der Karte.
                  </span>
                ) : (
                  <span className="club-coordinate-note">
                    {c.latitude}° N / {c.longitude}° E
                  </span>
                )}
                {selected === String(c.id) && (
                  <div className="club-details">
                    <dl>
                      <div>
                        <dt>Vereinsform</dt>
                        <dd>{c.type ?? "keine Angabe"}</dd>
                      </div>
                      <div>
                        <dt>Quellstatus</dt>
                        <dd>{c.membership_status ?? "keine Angabe"}</dd>
                      </div>
                      <div>
                        <dt>Datenstand</dt>
                        <dd>{formatDate(c.scraped_at)}</dd>
                      </div>
                    </dl>
                    <p className="data-note">
                      Demo-Eintrag. Status und Erlaubnis sind nicht unabhängig
                      verifiziert.
                    </p>
                    {c.source_url && (
                      <a
                        className="text-link"
                        href={c.source_url}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        Originalquelle prüfen <ArrowUpRight size={14} />
                      </a>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
          {!visible.length && (
            <div className="resource-state">
              <MapPin size={22} />
              <h3>Kein passender Eintrag</h3>
              <p>Versuche eine andere Stadt.</p>
              <button
                className="field-button secondary"
                onClick={() => {
                  setQuery("");
                  setParams({});
                }}
              >
                Suche zurücksetzen
              </button>
            </div>
          )}
        </section>
      </div>
      <div className="club-transparency">
        <ShieldCheck size={19} />
        <div>
          <h3>Eine Karte zeigt nur, was wir wissen.</h3>
          <p>
            {
              german.filter((c) => c.latitude === null || c.longitude === null)
                .length
            }{" "}
            deutsche Clubs haben keine Koordinaten in der Quelle. Sie bleiben in
            der Liste, ohne erfundenen Kartenpunkt. Eine Nennung ist keine
            Empfehlung und kein Nachweis einer Erlaubnis.
          </p>
        </div>
      </div>
      <details className="data-details">
        <summary>
          Alle Clubdaten als Tabelle / Textalternative zur Karte
        </summary>
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Datentabelle horizontal scrollen"
        >
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Stadt</th>
                <th>Land</th>
                <th>Breitengrad</th>
                <th>Längengrad</th>
                <th>Stand</th>
              </tr>
            </thead>
            <tbody>
              {scope.map((c) => (
                <tr key={c.id}>
                  <td>
                    <button
                      className="text-link"
                      onClick={() => choose(String(c.id))}
                    >
                      {c.name}
                    </button>
                  </td>
                  <td>{c.city ?? "keine Angabe"}</td>
                  <td>{c.country ?? "keine Angabe"}</td>
                  <td>{c.latitude ?? "keine Angabe"}</td>
                  <td>{c.longitude ?? "keine Angabe"}</td>
                  <td>{formatDate(c.scraped_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
export function ClubsMapPage() {
  const resource = useApiResource(() => getClubs());
  return (
    <div className="field-wrap field-page">
      <header className="field-page-header">
        <div className="field-page-image">
          <img {...imageProps("clubs")} />
        </div>
        <p className="eyebrow">TELEGROW / CLUBS & ANBAUVEREINE</p>
        <h1>Ein gemeinsamer Nenner. Deine Region.</h1>
        <p>
          Finde Anbauvereine und prüfe die Quellen. Lokal verortet, transparent
          dokumentiert.
        </p>
      </header>
      <Resource resource={resource} empty={(d) => d.length === 0}>
        {(clubs) => <ClubsDirectory clubs={clubs} />}
      </Resource>
    </div>
  );
}
