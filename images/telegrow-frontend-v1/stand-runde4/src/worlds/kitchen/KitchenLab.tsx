import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Circle,
  Diamond,
  FlaskConical,
  Info,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/shared/useReducedMotion";
import { calculateDosage, type DosageInput } from "@/api/kitchen";
import { SiteHeader } from "@/shared/SiteHeader";
import { Footer } from "@/shared/Footer";
import { imageProps } from "@/shared/imagery";
import { AnimatedNumber } from "@/shared/motion";
import { formatDecimal } from "@/shared/format";

export function KitchenLabLayout() {
  return (
    <div className="kitchen-shell">
      <SiteHeader />
      <main id="main-content">
        <Outlet />
      </main>
      <Footer compact />
    </div>
  );
}
const defaults = {
  gramm: "7",
  thcProzent: "20",
  fettMl: "250",
  rezeptFettMl: "30",
  portionen: "12",
};
const fields: {
  key: keyof DosageInput;
  label: string;
  detail: string;
  min: number;
  max: number;
  step: number;
  unit: string;
}[] = [
  {
    key: "gramm",
    label: "Blütenmenge",
    detail: "Menge des Ausgangsmaterials",
    min: 0.1,
    max: 30,
    step: 0.1,
    unit: "g",
  },
  {
    key: "thcProzent",
    label: "THC-Anteil",
    detail: "Quellenwert, keine Messung",
    min: 0.1,
    max: 100,
    step: 0.1,
    unit: "%",
  },
  {
    key: "fettMl",
    label: "Fettmenge der Infusion",
    detail: "Gesamte Menge Öl oder flüssige Butter",
    min: 1,
    max: 1000,
    step: 1,
    unit: "ml",
  },
  {
    key: "rezeptFettMl",
    label: "Fett im Rezept",
    detail: "Verwendeter Anteil der Infusion",
    min: 0,
    max: 1000,
    step: 1,
    unit: "ml",
  },
  {
    key: "portionen",
    label: "Anzahl der Portionen",
    detail: "Gleichmäßig aufgeteilte Rezeptmenge",
    min: 1,
    max: 100,
    step: 1,
    unit: "Stk.",
  },
];
const explanations = [
  "Das rechnerisch enthaltene THC ergibt sich aus Gramm × 1000 × THC-Anteil / 100. Der eingegebene Anteil ist keine Labormessung.",
  "Der unveränderte Modellfaktor 0,75 reduziert die Ausgangsmenge. Er ist eine Rechenannahme, keine gemessene Ausbeute.",
  "Die aktivierte Menge wird mit der unveränderten angenommenen Extraktionseffizienz 0,93 multipliziert.",
  "Die rechnerisch extrahierte Gesamtmenge wird durch die gesamte Fettmenge geteilt. Ergebnis: Milligramm THC pro Milliliter.",
  "Die Konzentration wird mit der im Rezept verwendeten Fettmenge multipliziert und durch die Anzahl der Portionen geteilt.",
];
function ProcessFlow({
  values,
  input,
}: {
  values: NonNullable<ReturnType<typeof calculateDosage>>;
  input: DosageInput;
}) {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const heights = [
    90,
    90 * 0.75,
    90 * 0.75 * 0.93,
    90 * 0.75 * 0.93,
    Math.max(
      8,
      Math.min(
        90,
        (90 * 0.75 * 0.93 * input.rezeptFettMl) /
          input.fettMl /
          input.portionen,
      ),
    ),
  ];
  const stages = [
    {
      name: "Blüte",
      value: values.rawThcMg,
      unit: "mg THC",
      detail: `${formatDecimal(input.gramm, 1)} g / ${formatDecimal(input.thcProzent, 1)} %`,
    },
    {
      name: "Decarboxylierung",
      value: values.activatedThcMg,
      unit: "mg THC",
      detail: "Faktor 0,75",
    },
    {
      name: "Extraktion",
      value: values.totalInfusedThcMg,
      unit: "mg THC",
      detail: "Faktor 0,93",
    },
    {
      name: "Fett / Infusion",
      value: values.thcPerMlMg,
      unit: "mg / ml",
      detail: `${formatDecimal(input.fettMl, 0)} ml gesamt`,
    },
    {
      name: "Portion",
      value: values.thcPerServingMg,
      unit: "mg THC",
      detail: `${formatDecimal(input.rezeptFettMl, 0)} ml / ${input.portionen} Portionen`,
    },
  ];
  return (
    <section className="process-section">
      <div className="section-line">
        <div>
          <p className="eyebrow">JEDER SCHRITT BLEIBT SICHTBAR</p>
          <h2>Vom Ausgangswert zur Portion.</h2>
        </div>
        <span className="section-aside">SCHEMATISCHE DARSTELLUNG</span>
      </div>
      <div
        className="process-overflow"
        tabIndex={0}
        role="region"
        aria-label="Rechenweg horizontal scrollen"
      >
        <div className="process-inner">
          <svg
            viewBox="0 0 1000 170"
            role="img"
            aria-label={`Rechenweg: ${formatDecimal(values.rawThcMg, 2)} mg THC im Ausgangsmaterial, nach Faktor 0,75 ${formatDecimal(values.activatedThcMg, 2)} mg, nach Faktor 0,93 ${formatDecimal(values.totalInfusedThcMg, 2)} mg, in Fett ${formatDecimal(values.thcPerMlMg, 2)} mg je ml, pro Portion ${formatDecimal(values.thcPerServingMg, 2)} mg. Der Fluss ist schematisch, nicht maßstabsgetreu.`}
          >
            <defs>
              <linearGradient id="process-color">
                <stop stopColor="#87f5b3" stopOpacity=".12" />
                <stop offset=".75" stopColor="#91f9bb" stopOpacity=".3" />
                <stop offset="1" stopColor="#c0ffd5" stopOpacity=".45" />
              </linearGradient>
            </defs>
            {stages.slice(0, -1).map((_, i) => {
              const x = 100 + i * 200,
                h1 = heights[i],
                h2 = heights[i + 1];
              const d = `M${x} ${85 - h1 / 2}C${x + 90} ${85 - h1 / 2},${x + 110} ${85 - h2 / 2},${x + 200} ${85 - h2 / 2}V${85 + h2 / 2}C${x + 110} ${85 + h2 / 2},${x + 90} ${85 + h1 / 2},${x} ${85 + h1 / 2}Z`;
              return (
                <g key={i}>
                  <motion.path
                    initial={false}
                    animate={{ d }}
                    transition={{ duration: reduced ? 0 : 0.4 }}
                    fill="url(#process-color)"
                    stroke="#9bf6b8"
                    strokeOpacity=".35"
                    strokeWidth=".7"
                  />
                  <path
                    d={`M${x + 10} 85H${x + 190}`}
                    fill="none"
                    stroke="#b5ffcd"
                    strokeWidth="1"
                    strokeOpacity=".5"
                    strokeDasharray="3 13"
                    className="flow-trace"
                  />
                  <text
                    x={x + 100}
                    y="26"
                    textAnchor="middle"
                    fill="#a8cab3"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {i === 0
                      ? "× 0,75"
                      : i === 1
                        ? "× 0,93"
                        : i === 2
                          ? `÷ ${input.fettMl} ml`
                          : `× ${input.rezeptFettMl} ml ÷ ${input.portionen}`}
                  </text>
                </g>
              );
            })}
            {stages.map((_, i) => (
              <g key={i}>
                <rect
                  x={92 + i * 200}
                  y={85 - heights[i] / 2}
                  width="16"
                  height={heights[i]}
                  rx="2"
                  fill="#7cdaa0"
                  fillOpacity={active === i ? ".75" : ".35"}
                  stroke="#bdffd2"
                  strokeWidth=".7"
                />
                <circle cx={100 + i * 200} cy="150" r="3" fill="#b0ffca" />
                <path
                  d={`M${100 + i * 200} ${85 + heights[i] / 2 + 4}V143`}
                  stroke="#6f9d7c"
                  strokeDasharray="2 3"
                />
              </g>
            ))}
          </svg>
          <div className="process-stages">
            {stages.map((s, i) => (
              <button
                key={s.name}
                onClick={() => setActive(i)}
                aria-pressed={active === i}
              >
                <span className="process-step">
                  0{i + 1} / {s.name}
                </span>
                <strong>
                  {formatDecimal(s.value, 2)} <small>{s.unit}</small>
                </strong>
                <span className="process-detail">{s.detail}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="process-explainer" aria-live="polite">
        <Info size={16} />
        <p>
          <strong>{stages[active].name}.</strong> {explanations[active]}
        </p>
      </div>
    </section>
  );
}
export function KitchenLabPage() {
  const [form, setForm] = useState(defaults);
  const input = Object.fromEntries(
    Object.entries(form).map(([key, value]) => [
      key,
      value.trim() === "" ? NaN : Number(value),
    ]),
  ) as unknown as DosageInput;
  const withinRange =
    fields.every(
      (f) =>
        Number.isFinite(input[f.key]) &&
        input[f.key] >= f.min &&
        input[f.key] <= f.max,
    ) && Number.isInteger(input.portionen);
  const result = withinRange ? calculateDosage(input) : null;
  const Shape =
    result?.level === "strong"
      ? AlertTriangle
      : result?.level === "medium"
        ? Diamond
        : Circle;
  const level =
    result?.level === "strong"
      ? "Hohe Rechenstufe"
      : result?.level === "medium"
        ? "Mittlere Rechenstufe"
        : "Niedrige Rechenstufe";
  return (
    <div className="field-wrap field-page">
      <header className="field-page-header">
        <div className="field-page-image">
          <img {...imageProps("kitchen")} />
        </div>
        <p className="eyebrow">TELEGROW / KITCHEN</p>
        <h1>Jedes Milligramm nachvollziehbar.</h1>
        <p>
          Ein Rechner, der seinen Rechenweg offenlegt. Verändere die Eingaben
          und sieh, was sich verändert.
        </p>
      </header>
      <div className="kitchen-context">
        <ShieldCheck size={17} />
        <p>
          Rechenmodell, keine Dosierungsempfehlung. Beispielwerte sind
          editierbar und nicht gemessen.
        </p>
        <a href="#kitchen-safety" className="text-link">
          Sicherheitshinweise <ArrowRight size={14} />
        </a>
      </div>
      <div className="kitchen-calculator">
        <section className="kitchen-inputs">
          <div className="section-line">
            <div>
              <p className="eyebrow">DEINE EINGABEN</p>
              <h2>Du veränderst. Der Rechner folgt.</h2>
            </div>
            <button
              className="icon-button"
              aria-label="Beispielwerte wiederherstellen"
              onClick={() => setForm(defaults)}
            >
              <RotateCcw size={16} />
            </button>
          </div>
          <form onSubmit={(e) => e.preventDefault()}>
            {fields.map((field, i) => (
              <div className="slider-field" key={field.key}>
                <div className="slider-label">
                  <label htmlFor={`range-${field.key}`}>
                    <span className="slider-index">0{i + 1}</span>
                    {field.label}
                  </label>
                  <span className="slider-number">
                    <input
                      type="number"
                      id={`number-${field.key}`}
                      aria-label={`${field.label} als Zahl`}
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      value={form[field.key]}
                      onChange={(e) =>
                        setForm({ ...form, [field.key]: e.target.value })
                      }
                    />
                    <span>{field.unit}</span>
                  </span>
                </div>
                <input
                  className="field-range"
                  id={`range-${field.key}`}
                  type="range"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={
                    Number.isFinite(input[field.key])
                      ? input[field.key]
                      : field.min
                  }
                  aria-valuetext={`${form[field.key] || "keine Angabe"} ${field.unit}`}
                  onChange={(e) =>
                    setForm({ ...form, [field.key]: e.target.value })
                  }
                />
                <div className="slider-description">
                  <span>{field.detail}</span>
                  <span>
                    {field.min} bis {field.max} {field.unit}
                  </span>
                </div>
              </div>
            ))}
          </form>
          <button
            className="text-link"
            onClick={() =>
              setForm({
                gramm: "",
                thcProzent: "",
                fettMl: "",
                rezeptFettMl: "",
                portionen: "",
              })
            }
          >
            Eingaben leeren
          </button>
        </section>
        <section
          className={`dosage-result panel ${result?.level === "strong" ? "high-dose" : ""}`}
        >
          <div className="dosage-result-top">
            <span className="eyebrow">DAS RECHENERGEBNIS</span>
            <FlaskConical size={20} />
          </div>
          {result ? (
            <>
              <p className="dosage-result-label">Geschätztes THC pro Portion</p>
              <div
                className="dosage-number"
                aria-live="polite"
                aria-atomic="true"
              >
                <AnimatedNumber value={result.thcPerServingMg} digits={2} />
                <span>mg</span>
              </div>
              <div className="dosage-level">
                <Shape size={17} />
                <span>{level}</span>
                <small>Keine sichere Dosis ableitbar</small>
              </div>
              <div
                className="dose-meter"
                role="img"
                aria-label={`${formatDecimal(result.thcPerServingMg, 2)} mg pro Portion. Unter 5 mg: niedrige, 5 bis unter 15 mg: mittlere, ab 15 mg: hohe Rechenstufe.`}
              >
                <div className="dose-meter-track">
                  <i
                    style={{
                      left: `${Math.min((result.thcPerServingMg / 30) * 100, 100)}%`,
                    }}
                  />
                </div>
                <div className="dose-meter-ticks">
                  <span>0</span>
                  <span>5</span>
                  <span>15</span>
                  <span>30+ mg</span>
                </div>
                <div className="dose-meter-levels">
                  <span>
                    <Circle size={10} /> unter 5 mg
                  </span>
                  <span>
                    <Diamond size={10} /> ab 5 mg
                  </span>
                  <span>
                    <AlertTriangle size={10} /> ab 15 mg
                  </span>
                </div>
              </div>
              <dl className="dosage-breakdown">
                <div>
                  <dt>THC in der gesamten Infusion</dt>
                  <dd>{formatDecimal(result.totalInfusedThcMg, 2)} mg</dd>
                </div>
                <div>
                  <dt>Konzentration im Fett</dt>
                  <dd>{formatDecimal(result.thcPerMlMg, 3)} mg/ml</dd>
                </div>
                <div>
                  <dt>THC in der Rezeptmenge</dt>
                  <dd>
                    {formatDecimal(result.thcPerMlMg * input.rezeptFettMl, 2)}{" "}
                    mg
                  </dd>
                </div>
                <div>
                  <dt>Aufgeteilt auf</dt>
                  <dd>{input.portionen} Portionen</dd>
                </div>
              </dl>
              {result.level === "strong" && (
                <div className="dose-warning" role="alert">
                  <AlertTriangle size={22} />
                  <div>
                    <strong>Achtung: mindestens 15 mg pro Portion.</strong>
                    <p>
                      Hoher rechnerischer THC-Gehalt. Es können erhebliche
                      Gesundheitsrisiken bestehen. Die tatsächliche Menge und
                      Wirkung können stark abweichen. Wirkungseintritt kann
                      verzögert sein. Nicht unbedacht nachdosieren.
                    </p>
                  </div>
                </div>
              )}
              <div className="result-caveat">
                <Info size={15} />
                <p>
                  Die Berechnung setzt eine gleichmäßige Verteilung voraus.
                  Ausgangsgehalt, Verluste und Portionsgröße können abweichen.
                  Nur eine Laboranalyse kann den tatsächlichen Gehalt bestimmen.
                </p>
              </div>
            </>
          ) : (
            <div className="resource-state">
              <FlaskConical size={25} />
              <h2>Noch kein Ergebnis</h2>
              <p>
                Bitte alle fünf Werte innerhalb der angezeigten Bereiche
                eingeben. Portionen müssen eine ganze Zahl sein.
              </p>
              <button
                className="field-button secondary"
                onClick={() => setForm(defaults)}
              >
                Beispielwerte einsetzen
              </button>
            </div>
          )}
        </section>
      </div>
      {result && <ProcessFlow values={result} input={input} />}
      <section className="kitchen-formula">
        <div>
          <p className="eyebrow">OFFEN GELEGT</p>
          <h2>Eine Formel. Kein Geheimnis.</h2>
          <p>
            Die Faktoren bleiben unverändert.
            <br />
            Das Ergebnis ist eine Schätzung aus deinen Angaben.
          </p>
        </div>
        <div className="formula-lines">
          <code>
            <span>01</span> Roh-THC = Gramm × 1000 × (THC-% / 100)
          </code>
          <code>
            <span>02</span> Aktiviertes THC = Roh-THC × 0,75
          </code>
          <code>
            <span>03</span> Extrahiertes THC = Aktiviertes THC × 0,93
          </code>
          <code>
            <span>04</span> THC/ml = Extrahiertes THC / Fettmenge
          </code>
          <code>
            <span>05</span> THC/Portion = THC/ml × Rezept-Fett / Portionen
          </code>
        </div>
      </section>
      <section className="kitchen-safety" id="kitchen-safety">
        <ShieldCheck size={23} />
        <div>
          <h2>Verantwortung ist kein Rechenfaktor.</h2>
          <p>
            Keine Konsumempfehlung, keine medizinische Beratung. THC-haltige
            Produkte sind nicht für Kinder, Jugendliche, schwangere oder
            stillende Personen bestimmt. Gekennzeichnet und kindersicher
            aufbewahren. Beachte die geltende Rechtslage; die Extraktion von
            Cannabinoiden ist nach KCanG grundsätzlich verboten, gesetzliche
            Ausnahmen sind eng begrenzt. Ein Rechenergebnis ist keine rechtliche
            Erlaubnis.
          </p>
          <Link to="/kitchen/archiv" className="text-link">
            Dokumentationsarchiv aus Runde 3 <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
