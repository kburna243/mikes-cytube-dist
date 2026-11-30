import { useState } from "react";
import {
  Activity,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  CloudOff,
  Droplets,
  Gauge,
  Thermometer,
  Wind,
} from "lucide-react";
import {
  getCurrentTelemetry,
  getTelemetryHistory,
  TARGET_PROFILE,
  assessValue,
  type ClimateKey,
} from "@/api/telemetry";
import { listTents } from "@/api/tents";
import { useApiResource } from "@/api/useApiResource";
import type { TelemetryPoint } from "@/api/types";
import { Resource } from "@/design/Resource";
import { AnimatedNumber } from "@/shared/motion";
import { formatDecimal } from "@/shared/format";
import { IS_DEMO } from "@/api/mode";
import { VpdMap, phases, vpdAt } from "./VpdMap";
import { TentTwin } from "./TentTwin";

async function loadCockpit() {
  const [current, history, tents] = await Promise.all([
    getCurrentTelemetry(),
    getTelemetryHistory(1440),
    listTents(),
  ]);
  const points: TelemetryPoint[] = [...history];
  if (
    current.timestamp &&
    !points.some((p) => p.timestamp === current.timestamp)
  )
    points.push({ ...current, timestamp: current.timestamp });
  points.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  return { current, points, tents };
}
type CockpitData = Awaited<ReturnType<typeof loadCockpit>>;
const metricMeta = [
  {
    key: "temp",
    label: "Temperatur",
    icon: Thermometer,
    unit: "°C",
    max: 40,
    digits: 1,
  },
  {
    key: "rh",
    label: "Luftfeuchte",
    icon: Droplets,
    unit: "%",
    max: 100,
    digits: 0,
  },
  { key: "vpd", label: "VPD", icon: Gauge, unit: "kPa", max: 3, digits: 2 },
  { key: "co2", label: "CO2", icon: Wind, unit: "ppm", max: 1500, digits: 0 },
] as const;
function Cockpit({
  data,
  climateOnly,
}: {
  data: CockpitData;
  climateOnly: boolean;
}) {
  const [index, setIndex] = useState(Math.max(0, data.points.length - 1));
  const [phase, setPhase] = useState(2);
  const [offlineTest, setOfflineTest] = useState(false);
  const [explainer, setExplainer] = useState<ClimateKey | null>(null);
  const [tentId, setTentId] = useState(
    data.tents.find((t) => t.active)?.id ?? data.tents[0]?.id,
  );
  const tent = data.tents.find((t) => t.id === tentId);
  const sourceTent = data.tents.find((t) => t.active) ?? data.tents[0];
  const current = data.points[index] ?? null;
  const stale =
    !IS_DEMO &&
    (!data.current.timestamp ||
      Date.now() - new Date(data.current.timestamp).getTime() > 300_000);
  const offline = offlineTest || stale || !current || tentId !== sourceTent?.id;
  const time = (timestamp: string) =>
    new Date(timestamp).toLocaleTimeString("de-DE", {
      hour: "2-digit",
      minute: "2-digit",
    });
  const target = phases[phase];
  return (
    <>
      <header className="cockpit-heading">
        <div>
          <p className="eyebrow">
            DEIN ARBEITSBEREICH / {climateOnly ? "KLIMA" : "ÜBERSICHT"}
          </p>
          <h1>
            {climateOnly
              ? "Dein Klima. Im Zusammenhang."
              : "Alles im grünen Bereich?"}
          </h1>
          <p>
            Eine Messung ist ein Moment. Der Verlauf erzählt die Geschichte.
          </p>
        </div>
        <div className="cockpit-select">
          <label htmlFor="active-tent">AKTIVES ZELT</label>
          <select
            className="field-select"
            id="active-tent"
            value={tentId}
            onChange={(e) => setTentId(Number(e.target.value))}
          >
            {data.tents.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </header>
      <div className="reading-context">
        <span className={`status-line ${offline ? "warning" : ""}`}>
          {offline ? <CloudOff size={15} /> : <Activity size={15} />}
          {offline
            ? "Sensor offline / keine aktuellen Werte"
            : IS_DEMO
              ? "Demo-Aufzeichnung / keine Live-Messung"
              : "Messdaten verfügbar"}
        </span>
        <span className="mono">
          {current
            ? new Date(current.timestamp).toLocaleDateString("de-DE")
            : "keine Angabe"}{" "}
          / {current ? time(current.timestamp) : "keine Angabe"}
        </span>
        <button
          onClick={() => setOfflineTest((v) => !v)}
          aria-pressed={offlineTest}
        >
          {offlineTest
            ? "Demo-Aufzeichnung anzeigen"
            : "Offline-Ansicht testen"}
        </button>
      </div>
      <div className="metrics-grid">
        {metricMeta.map(({ key, label, icon: Icon, unit, max, digits }) => {
          const value = offline ? null : (current?.[key] ?? null);
          const range =
            key === "vpd"
              ? { ...TARGET_PROFILE.vpd, min: target.min, max: target.max }
              : TARGET_PROFILE[key];
          const assessment = assessValue(key, value, range);
          return (
            <button
              className="reading-instrument"
              key={key}
              onClick={() => setExplainer(explainer === key ? null : key)}
              aria-pressed={explainer === key}
            >
              <span className="reading-label">
                {label}
                <Icon size={17} />
              </span>
              <span className="reading-number">
                {value === null ? (
                  <span className="no-reading">keine Angabe</span>
                ) : (
                  <AnimatedNumber
                    value={value}
                    digits={digits}
                    frozen={index < data.points.length - 1}
                  />
                )}
                <small>{value !== null && unit}</small>
              </span>
              <span
                className={`metric-status ${assessment.tone === "ok" ? "ok" : ""}`}
              >
                {value === null ? (
                  <CloudOff size={12} />
                ) : assessment.tone === "ok" ? (
                  <CheckCircle2 size={12} />
                ) : (
                  <CircleHelp size={12} />
                )}
                {offline ? "Sensor offline" : assessment.label}
              </span>
              <span className="metric-scale">
                <span
                  className="scale-target"
                  style={{
                    left: `${(range.min / max) * 100}%`,
                    width: `${((range.max - range.min) / max) * 100}%`,
                  }}
                />
                {value !== null && (
                  <span
                    className="scale-needle"
                    style={{
                      left: `${Math.min(100, Math.max(0, (value / max) * 100))}%`,
                    }}
                  />
                )}
              </span>
              <span className="metric-target">
                Ziel {formatDecimal(range.min, digits)} bis{" "}
                {formatDecimal(range.max, digits)} {unit}
              </span>
            </button>
          );
        })}
      </div>
      {explainer && (
        <p className="metric-explanation" role="status">
          {explainer === "vpd"
            ? "Das Dampfdruckdefizit beschreibt die Differenz zwischen gesättigter und tatsächlicher Feuchte. Hier wird Luft-VPD berechnet; eine abweichende Blatttemperatur ist nicht berücksichtigt."
            : explainer === "temp"
              ? "Lufttemperatur am Sensor. Der Zielbereich ist eine Demo-Vorgabe, kein zusätzlicher Messwert."
              : explainer === "rh"
                ? "Relative Luftfeuchte: Anteil des Wasserdampfs an der maximalen Aufnahmefähigkeit der Luft bei dieser Temperatur."
                : "CO2-Konzentration laut Aufzeichnung. Ein fehlender Messwert wird nicht aus anderen Werten abgeleitet."}
        </p>
      )}
      <div className={`cockpit-grid ${climateOnly ? "climate-focus" : ""}`}>
        <section className="panel climate-panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">KLIMA-COCKPIT</p>
              <h2>Dein Klima hat Koordinaten.</h2>
              <p>Temperatur, Feuchte und VPD in einem Bild.</p>
            </div>
            <select
              className="field-select"
              value={phase}
              onChange={(e) => setPhase(Number(e.target.value))}
              aria-label="Zielprofil der Wachstumsphase"
            >
              {phases.map((p, i) => (
                <option key={p.name} value={i}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="vpd-legend">
            <span>
              <i className="legend-current" /> Messpunkt
            </span>
            <span>
              <i className="legend-trail" /> 24-Stunden-Spur
            </span>
            <span>
              <i className="legend-zone" /> Ziel {formatDecimal(target.min, 1)}{" "}
              bis {formatDecimal(target.max, 1)} kPa
            </span>
          </div>
          <VpdMap
            points={data.points}
            index={index}
            phase={phase}
            offline={offline}
            onSelect={setIndex}
          />
          <div className="map-color-key">
            <span>feuchter / niedriges VPD</span>
            <i />
            <span>trockener / hohes VPD</span>
          </div>
          <div className="time-console">
            <div className="time-heading">
              <label htmlFor="climate-time">DEN TAG ZURÜCKVERFOLGEN</label>
              <output htmlFor="climate-time">
                {current ? `${time(current.timestamp)} Uhr` : "keine Angabe"}
              </output>
            </div>
            <div className="time-controls">
              <button
                className="icon-button"
                aria-label="Vorheriger Messpunkt"
                disabled={offline || index === 0}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft size={16} />
              </button>
              <input
                id="climate-time"
                className="field-range"
                type="range"
                min="0"
                max={Math.max(0, data.points.length - 1)}
                value={index}
                disabled={offline}
                onChange={(e) => setIndex(Number(e.target.value))}
                aria-valuetext={
                  current
                    ? `${new Date(current.timestamp).toLocaleString("de-DE")}, ${current.temp ?? "keine Angabe"} Grad, ${current.rh ?? "keine Angabe"} Prozent`
                    : "keine Angabe"
                }
              />
              <button
                className="icon-button"
                aria-label="Nächster Messpunkt"
                disabled={offline || index === data.points.length - 1}
                onClick={() =>
                  setIndex((i) => Math.min(data.points.length - 1, i + 1))
                }
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <div className="time-ends">
              <span>
                {data.points[0]
                  ? time(data.points[0].timestamp)
                  : "keine Angabe"}{" "}
                / Vortag
              </span>
              <span>{data.points.length} Messpunkte</span>
              <span>
                {data.points.at(-1)
                  ? time(data.points[data.points.length - 1].timestamp)
                  : "keine Angabe"}
              </span>
            </div>
          </div>
          <div className="vpd-formula">
            <span className="panel-kicker">KEINE BLACKBOX.</span>
            <code>
              VPD = 0,6108 × e<sup>(17,27 × T) / (T + 237,3)</sup> × (1 - rF /
              100)
            </code>
            <p>
              T = Temperatur in °C · rF = relative Feuchte in % · Ergebnis in
              kPa.
              <br />
              {!offline && current?.temp != null && current.rh != null
                ? `Am Messpunkt berechnet: ${formatDecimal(vpdAt(current.temp, current.rh), 2)} kPa. Quellwert: ${current.vpd == null ? "keine Angabe" : `${formatDecimal(current.vpd, 2)} kPa`}. `
                : "Keine aktuelle Berechnung möglich. "}
              Zielzonen sind Demo-Vorgaben, keine Messungen.
            </p>
          </div>
          <details className="data-details">
            <summary>Messwerte als Tabelle / Textalternative</summary>
            <div
              className="table-scroll"
              tabIndex={0}
              role="region"
              aria-label="Datentabelle horizontal scrollen"
            >
              <table className="data-table">
                <caption className="sr-only">
                  Aufgezeichneter Verlauf, unabhängig vom aktuellen Sensorstatus
                </caption>
                <thead>
                  <tr>
                    <th>Zeit</th>
                    <th>Temperatur</th>
                    <th>Feuchte</th>
                    <th>VPD</th>
                    <th>CO2</th>
                  </tr>
                </thead>
                <tbody>
                  {data.points.map((p) => (
                    <tr key={p.timestamp}>
                      <td>{new Date(p.timestamp).toLocaleString("de-DE")}</td>
                      {metricMeta.map((m) => (
                        <td key={m.key}>
                          {p[m.key] == null
                            ? "keine Angabe"
                            : `${formatDecimal(p[m.key], m.digits)} ${m.unit}`}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>
        {tent ? (
          <TentTwin
            key={tent.id}
            tent={tent}
            reading={current}
            offline={offline}
          />
        ) : (
          <div className="resource-state">Kein Zelt vorhanden.</div>
        )}
      </div>
      <p className="cockpit-note">
        Datenstand ist der Zeitstempel der Quelle. Im Diagramm ziehen oder den
        Zeitregler verwenden, um einen Messpunkt zu wählen. Gerätewerte sind
        unabhängig von der historischen Wiedergabe.
      </p>
    </>
  );
}
export function CockpitPage({
  climateOnly = false,
}: {
  climateOnly?: boolean;
}) {
  const resource = useApiResource(loadCockpit);
  return (
    <Resource
      resource={resource}
      empty={(d) => d.points.length === 0 && d.tents.length === 0}
    >
      {(data) => <Cockpit data={data} climateOnly={climateOnly} />}
    </Resource>
  );
}
