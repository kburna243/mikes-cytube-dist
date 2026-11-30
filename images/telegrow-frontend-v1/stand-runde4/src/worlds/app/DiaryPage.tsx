import { useState } from "react";
import { BookOpenText, Download, Plus, Ruler, X } from "lucide-react";
import { createGrowLog, getGrowLogs, phaseLabel } from "@/api/growlogs";
import { useApiResource } from "@/api/useApiResource";
import type { GrowLog } from "@/api/types";
import { Resource } from "@/design/Resource";
import { Modal } from "@/design";
import { DrawPath } from "@/shared/motion";
import { formatDate, formatDecimal } from "@/shared/format";

const series = [
  { key: "height", name: "HÖHE", unit: "cm", color: "#77fac9" },
  { key: "pH", name: "PH-WERT", unit: "pH", color: "#8cc1ff" },
  { key: "ec", name: "EC-WERT", unit: "mS/cm", color: "#f4c86a" },
] as const;
function DiaryTimeline({
  logs,
  selected,
  onSelect,
}: {
  logs: GrowLog[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const dated = logs
    .filter((l) => l.day !== null)
    .sort((a, b) => a.day! - b.day!);
  const maxDay = Math.max(10, ...dated.map((l) => l.day!));
  const X = (day: number) => 90 + (day / maxDay) * 650;
  return (
    <div className="diary-chart">
      <svg
        viewBox="0 0 790 365"
        role="img"
        aria-label="Wachstumsverlauf mit getrennten Skalen für Höhe, pH und EC. Einträge sind über die Schaltflächen unter dem Diagramm auswählbar."
      >
        <text
          x="90"
          y="22"
          fill="#a7c1b1"
          fontFamily="JetBrains Mono, monospace"
          fontSize="9"
        >
          MESSWERTE NACH WACHSTUMSTAG
        </text>
        {series.map((s, n) => {
          const top = 48 + n * 88;
          const all = dated
            .map((l) => l[s.key])
            .filter((v): v is number => v !== null);
          const max = all.length ? Math.max(...all, 0.1) * 1.1 : 1;
          const min = s.key === "pH" && all.length ? Math.min(...all) * 0.9 : 0;
          const Y = (v: number) => top + 65 - ((v - min) / (max - min)) * 60;
          const crops = Array.from(
            new Set(dated.map((l) => `${l.strain ?? l.id}|${l.node ?? l.id}`)),
          );
          const path = crops
            .map((crop) => {
              let penDown = false;
              return dated
                .filter((l) => `${l.strain ?? l.id}|${l.node ?? l.id}` === crop)
                .map((l) => {
                  const v = l[s.key];
                  if (v === null) {
                    penDown = false;
                    return "";
                  }
                  const segment = `${penDown ? "L" : "M"}${X(l.day!)},${Y(v)}`;
                  penDown = true;
                  return segment;
                })
                .join(" ");
            })
            .join(" ");
          return (
            <g key={s.key}>
              <text
                x="7"
                y={top + 17}
                fill={s.color}
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
              >
                {s.name}
              </text>
              <text
                x="7"
                y={top + 34}
                fill="#a9c0af"
                fontSize="8"
                fontFamily="JetBrains Mono, monospace"
              >
                {s.unit}
              </text>
              <text
                x="82"
                y={top + 10}
                textAnchor="end"
                fill="#90a997"
                fontSize="8"
              >
                {formatDecimal(max, 1)}
              </text>
              <text
                x="82"
                y={top + 68}
                textAnchor="end"
                fill="#90a997"
                fontSize="8"
              >
                {formatDecimal(min, 1)}
              </text>
              <path
                d={`M90 ${top + 5}H740M90 ${top + 35}H740M90 ${top + 65}H740`}
                stroke="#57745f"
                strokeOpacity=".23"
                strokeDasharray="3 4"
              />
              <DrawPath d={path} stroke={s.color} strokeWidth={2} />
              {dated.map((l) =>
                l[s.key] === null ? null : (
                  <g
                    key={l.id}
                    onClick={() => onSelect(l.id)}
                    className="diary-point"
                  >
                    <circle
                      cx={X(l.day!)}
                      cy={Y(l[s.key]!)}
                      r="18"
                      fill="transparent"
                    />
                    <circle
                      cx={X(l.day!)}
                      cy={Y(l[s.key]!)}
                      r={selected === l.id ? 5 : 3}
                      fill={s.color}
                      stroke="#15271b"
                      strokeWidth="2"
                    />
                  </g>
                ),
              )}
            </g>
          );
        })}
        {dated.map((l) => (
          <g key={l.id}>
            <path
              d={`M${X(l.day!)} 42V322`}
              stroke={selected === l.id ? "#a6ffca" : "#749781"}
              strokeOpacity={selected === l.id ? ".4" : ".09"}
              strokeDasharray="3 3"
            />
            <circle
              cx={X(l.day!)}
              cy="323"
              r={selected === l.id ? 6 : 4}
              fill={selected === l.id ? "#a6ffca" : "#668c71"}
            />
            <text
              x={X(l.day!)}
              y="345"
              textAnchor="middle"
              fill="#c2d8c8"
              fontFamily="JetBrains Mono, monospace"
              fontSize="9"
            >
              {l.day}
            </text>
          </g>
        ))}
        <path d="M90 323H740" stroke="#6b9278" strokeOpacity=".4" />
        <text
          x="7"
          y="345"
          fill="#a9c0af"
          fontFamily="JetBrains Mono, monospace"
          fontSize="8"
        >
          TAG
        </text>
      </svg>
      {dated.length === 0 && (
        <p className="data-note">
          Keine Wachstumstage vorhanden. Einträge ohne Tag stehen in der
          Tabelle.
        </p>
      )}
    </div>
  );
}
function Diary({ logs }: { logs: GrowLog[] }) {
  const sorted = [...logs].sort(
    (a, b) => (a.day ?? Infinity) - (b.day ?? Infinity),
  );
  const [selected, setSelected] = useState<string | null>(
    sorted[sorted.length - 1]?.id ?? null,
  );
  const entry = logs.find((l) => l.id === selected);
  return (
    <>
      <div className="diary-layout">
        <section className="panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">DEIN VERLAUF</p>
              <h2>Jeder Tag hinterlässt eine Spur.</h2>
              <p>Wähle einen Messpunkt, um seinen Eintrag zu öffnen.</p>
            </div>
            <BookOpenText size={21} className="muted" />
          </div>
          <div className="diary-legend chart-legend">
            {series.map((s) => (
              <span key={s.key} style={{ color: s.color }}>
                <i className="legend-line" />
                {s.name} / eigene Skala
              </span>
            ))}
          </div>
          <p className="diary-data-caveat">
            Nur Messpunkte derselben Sorte im selben Zelt werden verbunden.
            Unterschiedliche Kulturen bleiben getrennt, fehlende Werte bleiben
            Lücken.
          </p>
          <DiaryTimeline
            logs={logs}
            selected={selected}
            onSelect={setSelected}
          />
          <div className="diary-entry-band" aria-label="Tagebucheinträge">
            {sorted.map((l) => (
              <button
                key={l.id}
                onClick={() => setSelected(l.id)}
                aria-pressed={selected === l.id}
                className={selected === l.id ? "selected" : ""}
              >
                <span>TAG {l.day ?? "keine Angabe"}</span>
                <strong>{l.title}</strong>
                <small>{formatDate(l.timestamp)}</small>
              </button>
            ))}
          </div>
        </section>
        <aside className="diary-detail" aria-live="polite">
          {entry ? (
            <>
              <p className="eyebrow">AUSGEWÄHLTER EINTRAG</p>
              <div className="diary-day">
                <span>{entry.day ?? "?"}</span>
                <span>
                  WACHSTUMS
                  <br />
                  TAG
                </span>
              </div>
              <h2>{entry.title}</h2>
              <p className="diary-date">
                {formatDate(entry.timestamp)} / {phaseLabel(entry.phase)}
              </p>
              <dl>
                {[
                  { label: "Sorte", value: entry.strain },
                  {
                    label: "Höhe",
                    value: entry.height === null ? null : `${entry.height} cm`,
                  },
                  {
                    label: "pH-Wert",
                    value:
                      entry.pH === null ? null : formatDecimal(entry.pH, 2),
                  },
                  {
                    label: "EC-Wert",
                    value:
                      entry.ec === null
                        ? null
                        : `${formatDecimal(entry.ec, 2)} mS/cm`,
                  },
                  { label: "Düngung", value: entry.fertilizer },
                  { label: "Zelt", value: entry.node },
                ].map((row) => (
                  <div key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.value || "keine Angabe"}</dd>
                  </div>
                ))}
              </dl>
              <p className="data-note">
                Originalwerte des Eintrags. Fehlende Messungen werden nicht
                interpoliert.
              </p>
            </>
          ) : (
            <p>Wähle einen Eintrag in der Zeitleiste.</p>
          )}
        </aside>
      </div>
      <details className="data-details">
        <summary>Alle Einträge als Tabelle / Textalternative</summary>
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Datentabelle horizontal scrollen"
        >
          <table className="data-table">
            <thead>
              <tr>
                <th>Tag</th>
                <th>Eintrag</th>
                <th>Höhe</th>
                <th>pH</th>
                <th>EC</th>
                <th>Phase</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((l) => (
                <tr key={l.id}>
                  <td>{l.day ?? "keine Angabe"}</td>
                  <td>
                    <button
                      className="text-link"
                      onClick={() => setSelected(l.id)}
                    >
                      {l.title}
                    </button>
                  </td>
                  <td>
                    {l.height === null ? "keine Angabe" : `${l.height} cm`}
                  </td>
                  <td>
                    {l.pH === null ? "keine Angabe" : formatDecimal(l.pH, 2)}
                  </td>
                  <td>
                    {l.ec === null ? "keine Angabe" : formatDecimal(l.ec, 2)}
                  </td>
                  <td>{phaseLabel(l.phase)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
export function DiaryPage() {
  const resource = useApiResource(getGrowLogs);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const exportData = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(resource.data, null, 2)], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "telegrow-tagebuch.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <>
      <header className="cockpit-heading">
        <div>
          <p className="eyebrow">DEIN ARBEITSBEREICH / TAGEBUCH</p>
          <h1>Wachstum wird Geschichte.</h1>
          <p>
            Höhe, pH und EC. Nicht nur festhalten, sondern Zusammenhänge
            erkennen.
          </p>
        </div>
        <div className="toolbar">
          <button
            className="icon-button"
            disabled={!resource.data?.length}
            onClick={exportData}
            aria-label="Tagebuch als JSON exportieren"
          >
            <Download size={17} />
          </button>
          <button
            className="field-button primary"
            onClick={() => {
              setError("");
              setOpen(true);
            }}
          >
            <Plus size={16} /> Neuer Eintrag
          </button>
        </div>
      </header>
      <Resource resource={resource} empty={(d) => d.length === 0}>
        {(logs) => <Diary key={logs.map((l) => l.id).join()} logs={logs} />}
      </Resource>
      <Modal
        open={open}
        onClose={() => {
          if (!busy) setOpen(false);
        }}
        title="Einen Moment festhalten"
        description="Neue Einträge bleiben in dieser Demo für die aktuelle Sitzung erhalten."
      >
        <form
          className="entry-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const number = (key: string) =>
              String(form.get(key) ?? "").trim() === ""
                ? null
                : Number(form.get(key));
            setBusy(true);
            setError("");
            try {
              await createGrowLog({
                title: String(form.get("title")),
                day: number("day"),
                height: number("height"),
                pH: number("ph"),
                ec: number("ec"),
                phase: String(form.get("phase")),
                strain: String(form.get("strain") ?? ""),
                node: String(form.get("node") ?? ""),
              });
              setOpen(false);
              resource.retry();
            } catch (err) {
              setError(
                err instanceof Error
                  ? err.message
                  : "Speichern fehlgeschlagen.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <label className="full">
            Titel
            <input
              name="title"
              required
              minLength={2}
              maxLength={100}
              placeholder="Was ist heute wichtig?"
            />
          </label>
          <label>
            Sorte (optional)
            <input
              name="strain"
              maxLength={100}
              list="diary-strains"
              placeholder="keine Angabe"
            />
            <datalist id="diary-strains">
              {[
                ...new Set(
                  resource.data?.map((entry) => entry.strain).filter(Boolean),
                ),
              ].map((strain) => (
                <option key={strain!} value={strain!} />
              ))}
            </datalist>
          </label>
          <label>
            Zelt (optional)
            <input
              name="node"
              maxLength={100}
              list="diary-tents"
              placeholder="keine Angabe"
            />
            <datalist id="diary-tents">
              {[
                ...new Set(
                  resource.data?.map((entry) => entry.node).filter(Boolean),
                ),
              ].map((node) => (
                <option key={node!} value={node!} />
              ))}
            </datalist>
          </label>
          <label>
            Wachstumstag
            <input name="day" type="number" min="0" max="9999" step="1" />
          </label>
          <label>
            Höhe in cm
            <input name="height" type="number" min="0" max="1000" step="0.1" />
          </label>
          <label>
            pH-Wert
            <input name="ph" type="number" min="0" max="14" step="0.01" />
          </label>
          <label>
            EC in mS/cm
            <input name="ec" type="number" min="0" max="100" step="0.01" />
          </label>
          <label className="full">
            Phase
            <select name="phase" className="field-select">
              <option value="">keine Angabe</option>
              <option value="Seedling">Anzucht</option>
              <option value="Vegetative">Vegetativ</option>
              <option value="Flowering">Blüte</option>
            </select>
          </label>
          <p className="data-note full">
            Leere Messfelder werden als „keine Angabe“ gespeichert.
          </p>
          {error && (
            <p className="full text-status-danger" role="alert">
              {error}
            </p>
          )}
          <div className="full toolbar">
            <button
              type="button"
              className="field-button secondary"
              onClick={() => setOpen(false)}
              disabled={busy}
            >
              <X size={15} /> Abbrechen
            </button>
            <button
              type="submit"
              className="field-button primary"
              disabled={busy}
            >
              <Ruler size={15} />
              {busy ? "Speichern..." : "Eintrag speichern"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
