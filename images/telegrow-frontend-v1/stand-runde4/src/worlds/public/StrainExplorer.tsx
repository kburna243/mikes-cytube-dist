import { useMemo, useRef, useState, type PointerEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  GitCompareArrows,
  MousePointer2,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { getStrains } from "@/api/strains";
import { getStrainComparison, setStrainComparison } from "@/api/preferences";
import { useApiResource } from "@/api/useApiResource";
import type { Strain } from "@/api/types";
import { Resource } from "@/design/Resource";
import { imageProps } from "@/shared/imagery";
import { formatDecimal, formatNumber } from "@/shared/format";
import { StrainPortrait } from "./StrainPortrait";

const colors: Record<string, string> = {
  indica: "#8cc1ff",
  sativa: "#f4c86a",
  hybrid: "#77fac9",
  ruderalis: "#d3b5ff",
};
const labels: Record<string, string> = {
  indica: "Indica",
  sativa: "Sativa",
  hybrid: "Hybrid",
  ruderalis: "Ruderalis",
};
type Bounds = {
  minThc: number;
  maxThc: number;
  minDays: number;
  maxDays: number;
};
function TypeShape({
  type,
  x,
  y,
  size = 5,
  ...props
}: {
  type: string;
  x: number;
  y: number;
  size?: number;
  opacity?: number;
}) {
  const color = colors[type] ?? "#c8d5c9";
  return type === "indica" ? (
    <rect
      x={x - size}
      y={y - size}
      width={size * 2}
      height={size * 2}
      fill={color}
      {...props}
    />
  ) : type === "sativa" ? (
    <path
      d={`M${x} ${y - size - 1}l${size + 1} ${size * 2 + 1}h${-size * 2 - 2}Z`}
      fill={color}
      {...props}
    />
  ) : type === "ruderalis" ? (
    <path
      d={`M${x} ${y - size - 1}l${size + 1} ${size + 1}l${-size - 1} ${size + 1}l${-size - 1} ${-size - 1}Z`}
      fill={color}
      {...props}
    />
  ) : (
    <circle cx={x} cy={y} r={size} fill={color} {...props} />
  );
}
function TypeLabel({ type }: { type: string }) {
  return (
    <span className="strain-type" style={{ color: colors[type] }}>
      <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
        <TypeShape type={type} x={8} y={8} size={3.5} />
      </svg>
      {labels[type] ?? type}
    </span>
  );
}
function StrainScatter({
  strains,
  selected,
  bounds,
  onBounds,
  onToggle,
  hovered,
  onHover,
}: {
  strains: Strain[];
  selected: number[];
  bounds: Bounds | null;
  onBounds: (bounds: Bounds | null) => void;
  onToggle: (id: number) => void;
  hovered: Strain | null;
  onHover: (s: Strain | null) => void;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [drag, setDrag] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const points = strains.filter(
    (s) => s.thc !== null && s.flowering_days !== null,
  );
  const maxThc = Math.max(
    35,
    Math.ceil(Math.max(...points.map((s) => s.thc!), 0) / 5) * 5,
  );
  const maxDays = Math.max(
    90,
    Math.ceil(Math.max(...points.map((s) => s.flowering_days!), 0) / 10) * 10,
  );
  const x = (v: number) => 60 + (v / maxThc) * 650;
  const y = (v: number) => 300 - (v / maxDays) * 250;
  const local = (e: PointerEvent<SVGSVGElement>) => {
    const matrix = ref.current?.getScreenCTM();
    const p = matrix
      ? new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
      : { x: 60, y: 50 };
    return {
      x: Math.max(60, Math.min(710, p.x)),
      y: Math.max(50, Math.min(300, p.y)),
    };
  };
  const end = (e: PointerEvent<SVGSVGElement>) => {
    if (!start.current) return;
    const a = start.current,
      b = local(e);
    if (Math.abs(a.x - b.x) > 5 && Math.abs(a.y - b.y) > 5)
      onBounds({
        minThc: ((Math.min(a.x, b.x) - 60) / 650) * maxThc,
        maxThc: ((Math.max(a.x, b.x) - 60) / 650) * maxThc,
        minDays: ((300 - Math.max(a.y, b.y)) / 250) * maxDays,
        maxDays: ((300 - Math.min(a.y, b.y)) / 250) * maxDays,
      });
    else onBounds(null);
    start.current = null;
    setDrag(null);
  };
  return (
    <svg
      ref={ref}
      viewBox="0 0 755 350"
      className="strain-scatter"
      role="group"
      aria-label="Interaktives Streudiagramm: THC gegen Blütezeit. Rechteck ziehen zum Filtern. Punkte anklicken zum Vergleichen. Alternativ die numerischen Filter und die Liste darunter verwenden."
      onPointerDown={(e) => {
        if ((e.target as Element).closest("[data-point]")) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = local(e);
        setDrag({ ...start.current, width: 0, height: 0 });
      }}
      onPointerMove={(e) => {
        if (!start.current) return;
        const p = local(e),
          a = start.current;
        setDrag({
          x: Math.min(a.x, p.x),
          y: Math.min(a.y, p.y),
          width: Math.abs(a.x - p.x),
          height: Math.abs(a.y - p.y),
        });
      }}
      onPointerUp={end}
      onPointerCancel={() => {
        start.current = null;
        setDrag(null);
      }}
    >
      <defs>
        <pattern
          id="scatter-grid"
          width="13"
          height="13"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="1" r=".5" fill="#85b995" opacity=".13" />
        </pattern>
      </defs>
      <rect x="60" y="50" width="650" height="250" fill="url(#scatter-grid)" />
      <text
        x="60"
        y="25"
        fill="#a8c0af"
        fontSize="9"
        fontFamily="JetBrains Mono, monospace"
      >
        BLÜTEZEIT / TAGE
      </text>
      {Array.from({ length: 8 }, (_, i) => {
        const value = (i * maxThc) / 7;
        return (
          <g key={i}>
            <path
              d={`M${x(value)} 50V300`}
              stroke="#8abb9630"
              strokeDasharray="2 5"
            />
            <text
              x={x(value)}
              y="322"
              textAnchor="middle"
              fill="#a6bfad"
              fontFamily="JetBrains Mono, monospace"
              fontSize="9"
            >
              {formatDecimal(value, 0)}
            </text>
          </g>
        );
      })}
      {[0, 15, 30, 45, 60, 75, 90]
        .filter((d) => d <= maxDays)
        .map((d) => (
          <g key={d}>
            <path
              d={`M60 ${y(d)}H710`}
              stroke="#8abb9626"
              strokeDasharray="2 5"
            />
            <text
              x="45"
              y={y(d) + 3}
              textAnchor="end"
              fill="#a6bfad"
              fontFamily="JetBrains Mono, monospace"
              fontSize="9"
            >
              {d}
            </text>
          </g>
        ))}
      {bounds && (
        <rect
          x={x(bounds.minThc)}
          y={y(bounds.maxDays)}
          width={x(bounds.maxThc) - x(bounds.minThc)}
          height={y(bounds.minDays) - y(bounds.maxDays)}
          fill="#77fac916"
          stroke="#77fac9"
          strokeWidth="1"
          strokeDasharray="5 3"
        />
      )}
      {points.map((s) => {
        const active = selected.includes(s.id),
          visible =
            !bounds ||
            (s.thc! >= bounds.minThc &&
              s.thc! <= bounds.maxThc &&
              s.flowering_days! >= bounds.minDays &&
              s.flowering_days! <= bounds.maxDays);
        return (
          <g
            data-point="true"
            key={s.id}
            role="button"
            tabIndex={0}
            aria-pressed={active}
            aria-label={`${s.name}, ${labels[s.type] ?? s.type}, THC ${s.thc} Prozent, ${s.flowering_days} Tage. ${active ? "Aus Vergleich entfernen" : "Vergleichen"}`}
            onClick={() => onToggle(s.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onToggle(s.id);
              }
            }}
            onMouseEnter={() => onHover(s)}
            onFocus={() => onHover(s)}
            className="scatter-point"
            opacity={visible ? 1 : 0.2}
          >
            <circle
              cx={x(s.thc!)}
              cy={y(s.flowering_days!)}
              r="22"
              fill="transparent"
            />
            <circle
              cx={x(s.thc!)}
              cy={y(s.flowering_days!)}
              r={active ? 12 : 9}
              fill={colors[s.type] ?? "#c9d7ce"}
              fillOpacity=".09"
              stroke={colors[s.type] ?? "#c9d7ce"}
              strokeOpacity={active ? ".8" : ".2"}
              strokeWidth="1"
            />
            <TypeShape
              type={s.type}
              x={x(s.thc!)}
              y={y(s.flowering_days!)}
              size={active ? 5 : 4}
            />
            {hovered?.id === s.id && (
              <text
                x={Math.min(625, Math.max(110, x(s.thc!)))}
                y={y(s.flowering_days!) - 19}
                textAnchor="middle"
                fontSize="10"
                fill="#efffed"
                paintOrder="stroke"
                stroke="#132019"
                strokeWidth="4"
              >
                {s.name}
              </text>
            )}
          </g>
        );
      })}
      {drag && (
        <rect
          x={drag.x}
          y={drag.y}
          width={drag.width}
          height={drag.height}
          fill="#9dffd326"
          stroke="#b3ffd6"
          strokeWidth="1"
          pointerEvents="none"
        />
      )}
      <path d="M60 50V300H710" stroke="#5b7d63" fill="none" />
      <text
        x="710"
        y="344"
        textAnchor="end"
        fill="#a8c0af"
        fontSize="9"
        fontFamily="JetBrains Mono, monospace"
      >
        THC-GEHALT / %
      </text>
      {!points.length && (
        <text x="385" y="165" textAnchor="middle" fill="#bfcec4" fontSize="13">
          Keine vollständigen Messwertpaare vorhanden.
        </text>
      )}
    </svg>
  );
}
function CompareValue({
  label,
  value,
  max,
  unit,
  color,
}: {
  label: string;
  value: number | null;
  max: number;
  unit: string;
  color: string;
}) {
  return (
    <div className="compare-value">
      <div>
        <span>{label}</span>
        <strong>
          {value === null
            ? "keine Angabe"
            : `${formatDecimal(value, 2)} ${unit}`}
        </strong>
      </div>
      {value !== null && (
        <div className="compare-bar">
          <span
            style={{
              width: `${Math.min((value / max) * 100, 100)}%`,
              background: color,
            }}
          />
        </div>
      )}
    </div>
  );
}
function Explorer({ items, total }: { items: Strain[]; total: number }) {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const type = params.get("type") ?? "";
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [selected, setSelectedState] = useState<number[]>(getStrainComparison);
  const setSelected = (ids: number[]) => {
    setSelectedState(ids);
    setStrainComparison(ids);
  };
  const [hovered, setHovered] = useState<Strain | null>(null);
  const [limit, setLimit] = useState(8);
  const [notice, setNotice] = useState("");
  const base = useMemo(
    () =>
      items.filter(
        (s) =>
          (!type || s.type === type) &&
          `${s.name} ${s.breeder ?? ""}`
            .toLocaleLowerCase("de")
            .includes(query.toLocaleLowerCase("de")),
      ),
    [items, type, query],
  );
  const visible = base.filter(
    (s) =>
      !bounds ||
      (s.thc !== null &&
        s.flowering_days !== null &&
        s.thc >= bounds.minThc &&
        s.thc <= bounds.maxThc &&
        s.flowering_days >= bounds.minDays &&
        s.flowering_days <= bounds.maxDays),
  );
  const complete = base.filter(
    (s) => s.thc !== null && s.flowering_days !== null,
  ).length;
  const comparison = selected
    .map((id) => items.find((s) => s.id === id)!)
    .filter(Boolean);
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
    setLimit(8);
  };
  const toggle = (id: number) => {
    setNotice("");
    if (selected.includes(id)) setSelected(selected.filter((v) => v !== id));
    else if (selected.length < 3) setSelected([...selected, id]);
    else
      setNotice(
        "Dein Vergleich enthält bereits drei Sorten. Entferne zuerst eine Sorte.",
      );
  };
  const applyNumbers = (form: HTMLFormElement) => {
    const values = new FormData(form);
    const num = (name: string, fallback: number) =>
      String(values.get(name) ?? "").trim() === ""
        ? fallback
        : Number(values.get(name));
    const next = {
      minThc: num("minThc", 0),
      maxThc: num("maxThc", 100),
      minDays: num("minDays", 0),
      maxDays: num("maxDays", 365),
    };
    if (next.minThc > next.maxThc || next.minDays > next.maxDays) {
      setNotice("Die Untergrenze darf die Obergrenze nicht überschreiten.");
      return;
    }
    setNotice("");
    setBounds(next);
  };
  return (
    <>
      <div className="explorer-toolbar">
        <label className="search-field">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => update("q", e.target.value)}
            placeholder="Sorte oder Breeder suchen"
            aria-label="Sorten durchsuchen"
          />
        </label>
        <div className="type-filters" aria-label="Sortentyp filtern">
          <button aria-pressed={!type} onClick={() => update("type", "")}>
            Alle Typen
          </button>
          {Object.entries(labels).map(([key, label]) => (
            <button
              key={key}
              aria-pressed={type === key}
              style={{ color: colors[key] }}
              onClick={() => update("type", type === key ? "" : key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="explorer-grid">
        <section className="panel scatter-panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">DATEN ENTDECKEN</p>
              <h2>Weniger suchen. Mehr erkennen.</h2>
              <p>Ziehe ein Rechteck auf, um die Sortenliste einzugrenzen.</p>
            </div>
            <button
              className="icon-button"
              disabled={!bounds}
              onClick={() => setBounds(null)}
              aria-label="Diagrammfilter zurücksetzen"
            >
              <RotateCcw size={15} />
            </button>
          </div>
          <div className="scatter-legend chart-legend">
            {Object.keys(labels).map((t) => (
              <TypeLabel key={t} type={t} />
            ))}
          </div>
          <StrainScatter
            strains={base}
            selected={selected}
            bounds={bounds}
            onBounds={setBounds}
            onToggle={toggle}
            hovered={hovered}
            onHover={setHovered}
          />
          <div className="scatter-foot">
            <span>
              <MousePointer2 size={13} /> Ziehen zum Filtern. Punkt wählen zum
              Vergleichen.
            </span>
            <span className="mono">
              {complete} / {base.length} darstellbar
            </span>
          </div>
          <details className="data-details scatter-accessible">
            <summary>Werte mit Tastatur filtern / Textalternative</summary>
            <form
              className="numeric-brush"
              onSubmit={(e) => {
                e.preventDefault();
                applyNumbers(e.currentTarget);
              }}
            >
              {[
                { name: "minThc", label: "THC von (%)" },
                { name: "maxThc", label: "THC bis (%)" },
                { name: "minDays", label: "Tage von" },
                { name: "maxDays", label: "Tage bis" },
              ].map((f) => (
                <label key={f.name}>
                  {f.label}
                  <input
                    name={f.name}
                    type="number"
                    min="0"
                    max={f.name.includes("Thc") ? 100 : 365}
                    step="0.1"
                    placeholder="offen"
                  />
                </label>
              ))}
              <button className="field-button primary" type="submit">
                Filter anwenden
              </button>
              <button
                className="field-button secondary"
                type="button"
                onClick={() => setBounds(null)}
              >
                Zurücksetzen
              </button>
            </form>
            <p className="data-note px-5 pb-4">
              Die Sortenliste darunter ist die Textalternative.{" "}
              {base.length - complete} Einträge ohne THC oder Blütezeit werden
              nicht als Nullwerte im Diagramm dargestellt.
            </p>
          </details>
        </section>
        <aside className="compare-picker">
          <div className="compare-picker-heading">
            <GitCompareArrows size={20} />
            <span className="eyebrow">DEIN VERGLEICH</span>
            <span className="mono">{selected.length}/3</span>
          </div>
          <h2>
            Unterschiede.
            <br />
            Auf einen Blick.
          </h2>
          <p>Wähle bis zu drei Sorten. Im Diagramm oder direkt in der Liste.</p>
          <div className="compare-slots">
            {Array.from({ length: 3 }, (_, i) => {
              const strain = comparison[i];
              return strain ? (
                <div className="compare-slot filled" key={strain.id}>
                  <span className="slot-index">0{i + 1}</span>
                  <span>
                    <strong>{strain.name}</strong>
                    <TypeLabel type={strain.type} />
                  </span>
                  <button
                    className="icon-button"
                    onClick={() => toggle(strain.id)}
                    aria-label={`${strain.name} aus Vergleich entfernen`}
                  >
                    <X size={15} />
                  </button>
                </div>
              ) : (
                <div className="compare-slot" key={i}>
                  <span className="slot-index">0{i + 1}</span>
                  <span>Noch eine Perspektive.</span>
                  <Plus size={16} />
                </div>
              );
            })}
          </div>
          <a
            href="#comparison"
            className={`field-button ${selected.length ? "primary" : "secondary"}`}
          >
            Vergleich ansehen <ArrowRight size={16} />
          </a>
          <p className="compare-note">
            Potenzwerte sind Quellenangaben,
            <br />
            keine Empfehlung.
          </p>
        </aside>
      </div>
      <p className="data-note explorer-note">
        Demo-Ausschnitt: {items.length} von {formatNumber(total)} Datensätzen
        der Quelle. {base.length - complete} gefilterte Sorten haben
        unvollständige Diagrammwerte. Keine Angabe bleibt keine Angabe.
      </p>
      {notice && (
        <p className="comparison-notice" role="status">
          {notice}
        </p>
      )}
      <section className="strain-register">
        <div className="section-line">
          <h2>
            {visible.length} Sorten im Blick
            <span className="register-count">
              {" "}
              / {bounds ? "Diagrammauswahl" : "Demo-Ausschnitt"}
            </span>
          </h2>
          {bounds && (
            <button className="text-link" onClick={() => setBounds(null)}>
              <X size={14} /> Auswahl aufheben
            </button>
          )}
        </div>
        <div className="strain-list-header">
          <span>SORTE / BREEDER</span>
          <span>TYP</span>
          <span>THC</span>
          <span>BLÜTEZEIT</span>
          <span>VERGLEICH</span>
        </div>
        {visible.slice(0, limit).map((s) => (
          <div className="strain-row" key={s.id}>
            <Link to={`/strains/${s.id}`} className="strain-name">
              <span
                className="strain-mini-portrait"
                style={{ color: colors[s.type] }}
              >
                <svg viewBox="0 0 40 40" aria-hidden="true">
                  <circle
                    cx="20"
                    cy="20"
                    r="15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth=".7"
                    opacity=".4"
                  />
                  <TypeShape type={s.type} x={20} y={20} size={7} />
                  <path
                    d="M20 2V6M20 34V38M2 20H6M34 20H38"
                    stroke="currentColor"
                    strokeWidth=".8"
                  />
                </svg>
              </span>
              <span>
                <strong>
                  {s.name}
                  <ArrowUpRight size={12} />
                </strong>
                <small>{s.breeder ?? "keine Angabe"}</small>
              </span>
            </Link>
            <TypeLabel type={s.type} />
            <span className="strain-data">
              <small>THC</small>
              {s.thc === null ? "keine Angabe" : `${formatDecimal(s.thc, 2)} %`}
            </span>
            <span className="strain-data">
              <small>BLÜTEZEIT</small>
              {s.flowering_days === null
                ? "keine Angabe"
                : `${s.flowering_days} Tage`}
            </span>
            <button
              aria-pressed={selected.includes(s.id)}
              onClick={() => toggle(s.id)}
              className={
                selected.includes(s.id) ? "compare-add selected" : "compare-add"
              }
              aria-label={`${s.name} ${selected.includes(s.id) ? "aus Vergleich entfernen" : "vergleichen"}`}
            >
              {selected.includes(s.id) ? (
                <Check size={16} />
              ) : (
                <Plus size={16} />
              )}
              <span>
                {selected.includes(s.id) ? "Ausgewählt" : "Vergleichen"}
              </span>
            </button>
          </div>
        ))}
        {!visible.length && (
          <div className="resource-state">
            <Search size={24} />
            <h3>Keine Sorten in dieser Auswahl</h3>
            <p>Vergrößere den Bereich oder setze die Filter zurück.</p>
            <button
              className="field-button secondary"
              onClick={() => {
                setBounds(null);
                setParams({});
              }}
            >
              Alle Filter zurücksetzen
            </button>
          </div>
        )}
        {visible.length > limit && (
          <button
            className="field-button secondary load-more"
            onClick={() => setLimit(visible.length)}
          >
            Weitere {visible.length - limit} Sorten anzeigen <Plus size={15} />
          </button>
        )}
      </section>
      <section id="comparison" className="comparison-section">
        <div className="section-line">
          <div>
            <p className="eyebrow">DIREKT VERGLEICHEN</p>
            <h2>Die Details machen den Unterschied.</h2>
          </div>
          {selected.length > 0 && (
            <button className="text-link" onClick={() => setSelected([])}>
              Vergleich leeren <X size={15} />
            </button>
          )}
        </div>
        {comparison.length ? (
          <div className="comparison-grid">
            {comparison.map((s) => (
              <article
                className={`comparison-column type-${s.type}`}
                key={s.id}
              >
                <div className="compare-column-top">
                  <TypeLabel type={s.type} />
                  <button
                    className="icon-button"
                    aria-label={`${s.name} entfernen`}
                    onClick={() => toggle(s.id)}
                  >
                    <X size={15} />
                  </button>
                </div>
                <StrainPortrait strain={s} />
                <h3>{s.name}</h3>
                <p>{s.breeder ?? "keine Angabe"}</p>
                <CompareValue
                  label="THC"
                  value={s.thc}
                  max={100}
                  unit="%"
                  color={colors[s.type] ?? "#c0d2c5"}
                />
                <CompareValue
                  label="CBD"
                  value={s.cbd}
                  max={100}
                  unit="%"
                  color={colors[s.type] ?? "#c0d2c5"}
                />
                <CompareValue
                  label="Blütezeit"
                  value={s.flowering_days}
                  max={120}
                  unit="Tage"
                  color={colors[s.type] ?? "#c0d2c5"}
                />
                <p className="comparison-scale">
                  Balken: 0 bis 100 % / 0 bis 120 Tage
                </p>
                <Link className="text-link" to={`/strains/${s.id}`}>
                  Datenblatt öffnen <ArrowUpRight size={14} />
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="comparison-empty">
            <GitCompareArrows size={24} />
            <p>Dein Vergleich beginnt mit einer Auswahl.</p>
            <span>Nutze die Plus-Schaltflächen in der Sortenliste.</span>
          </div>
        )}
      </section>
    </>
  );
}
export function StrainExplorerPage() {
  const resource = useApiResource(() => getStrains());
  return (
    <div className="field-wrap field-page">
      <header className="field-page-header">
        <div className="field-page-image">
          <img {...imageProps("sorten")} />
        </div>
        <p className="eyebrow">TELEGROW / SORTEN-DATENBANK</p>
        <h1>Genetik ist kein Bauchgefühl.</h1>
        <p>
          Entdecke Zusammenhänge, grenze deine Auswahl ein und vergleiche, was
          wirklich dokumentiert ist.
        </p>
      </header>
      <Resource resource={resource} empty={(d) => d.items.length === 0}>
        {(d) => <Explorer items={d.items} total={d.total} />}
      </Resource>
    </div>
  );
}
