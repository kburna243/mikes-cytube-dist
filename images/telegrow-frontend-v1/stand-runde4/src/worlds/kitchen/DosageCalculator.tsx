import { useMemo, useState } from "react";
import { AlertTriangle, Calculator, Info, RotateCcw } from "lucide-react";
import { calculateDosage } from "@/api/kitchen";
import { Badge, Button, Card, Field, Input, Notice } from "@/design";
import { formatDecimal } from "@/shared/format";
import { motion } from "motion/react";
import {
  AnimatedNumber,
  DrawPath,
  instrumentSpring,
  useMotionSettings,
} from "@/shared/motion";

function DosageScale({
  value,
  level,
}: {
  value: number;
  level: "mild" | "medium" | "strong";
}) {
  const { reduced } = useMotionSettings();
  const x = 12 + Math.min(value / 20, 1) * 276;
  return (
    <svg
      className="dosage-dial"
      viewBox="0 0 300 82"
      role="img"
      aria-label={`${formatDecimal(value, 2)} mg pro Portion. ${level === "strong" ? "stark" : level === "medium" ? "mittel" : "mild"}`}
    >
      <path d="M12 32H288" stroke="#9fb69833" strokeWidth="7" />
      <path d="M81 24v17M219 24v17" stroke="#a3b39d" strokeWidth=".7" />
      <DrawPath d={`M12 32H${x}`} stroke="currentColor" strokeWidth={7} />
      {Array.from({ length: 41 }, (_, index) => (
        <path
          key={index}
          d={`M${12 + index * 6.9} 46v${index % 5 === 0 ? 8 : 4}`}
          stroke="#91a58b"
          strokeWidth=".6"
          opacity={index % 5 === 0 ? 0.8 : 0.35}
        />
      ))}
      <motion.g
        initial={false}
        animate={{ x }}
        transition={reduced ? { duration: 0 } : instrumentSpring()}
      >
        {level === "strong" ? (
          <path
            d="M0 4L7 17H-7Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        ) : level === "medium" ? (
          <path
            d="M0 4L6 10L0 16L-6 10Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        ) : (
          <circle
            cy="11"
            r="5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        )}
        <path d="M0 20v20" stroke="currentColor" strokeWidth="1" />
      </motion.g>
      <g fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#b9c6b2">
        <text x="12" y="73">
          mild
        </text>
        <text x="110" y="73">
          mittel
        </text>
        <text x="250" y="73">
          stark
        </text>
      </g>
    </svg>
  );
}

interface FormState {
  gramm: string;
  thcProzent: string;
  fettMl: string;
  rezeptFettMl: string;
  portionen: string;
}

const initialForm: FormState = {
  gramm: "7",
  thcProzent: "20",
  fettMl: "250",
  rezeptFettMl: "30",
  portionen: "12",
};

function parseNumber(value: string): number {
  if (!value.trim()) return Number.NaN;
  return Number(value.replace(",", "."));
}

export function DosageCalculator() {
  const [form, setForm] = useState<FormState>(initialForm);

  const result = useMemo(() => {
    return calculateDosage({
      gramm: parseNumber(form.gramm),
      thcProzent: parseNumber(form.thcProzent),
      fettMl: parseNumber(form.fettMl),
      rezeptFettMl: parseNumber(form.rezeptFettMl),
      portionen: parseNumber(form.portionen),
    });
  }, [form]);

  const update =
    (key: keyof FormState) => (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((current) => ({ ...current, [key]: event.target.value }));
    };

  const levelTone =
    result?.level === "strong"
      ? "danger"
      : result?.level === "medium"
        ? "warning"
        : "neutral";

  return (
    <Card className="dosage-console overflow-hidden">
      <div className="border-b border-outline-variant/60 bg-surface-container p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-secondary">
              Dosierungsrechner
            </p>
            <h2 className="mt-1 text-xl text-on-surface sm:text-2xl">
              THC pro Portion
            </h2>
            <p className="mt-1 text-sm leading-6 text-on-surface-variant">
              Rechne aus deinen Angaben. Der THC-Gehalt ist ein editierbarer
              Beispielwert, keine Messung.
            </p>
          </div>
          <Calculator
            className="size-5 shrink-0 text-outline"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
        <form
          className="dosage-form p-4 sm:p-5"
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Blütenmenge"
              htmlFor="calc-gramm"
              hint="Gramm, die infundiert werden"
            >
              <Input
                id="calc-gramm"
                type="number"
                inputMode="decimal"
                min={0}
                step="0.1"
                value={form.gramm}
                onChange={update("gramm")}
              />
            </Field>
            <Field
              label="THC-Anteil der Blüte"
              htmlFor="calc-thc"
              hint="Prozent, aus deiner Angabe/Quelle"
            >
              <Input
                id="calc-thc"
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step="0.01"
                value={form.thcProzent}
                onChange={update("thcProzent")}
              />
            </Field>
            <Field
              label="Fettmenge für die Infusion"
              htmlFor="calc-fett"
              hint="Milliliter Öl oder flüssige Butter"
            >
              <Input
                id="calc-fett"
                type="number"
                inputMode="decimal"
                min={0}
                step="1"
                value={form.fettMl}
                onChange={update("fettMl")}
              />
            </Field>
            <Field
              label="Fett im Rezept"
              htmlFor="calc-rezept-fett"
              hint="Milliliter pro Rezeptcharge"
            >
              <Input
                id="calc-rezept-fett"
                type="number"
                inputMode="decimal"
                min={0}
                step="1"
                value={form.rezeptFettMl}
                onChange={update("rezeptFettMl")}
              />
            </Field>
            <Field
              label="Portionen"
              htmlFor="calc-portionen"
              hint="Anzahl der Portionen aus dem Rezept"
            >
              <Input
                id="calc-portionen"
                type="number"
                inputMode="numeric"
                min={1}
                step="1"
                value={form.portionen}
                onChange={update("portionen")}
              />
            </Field>
            <div className="flex items-end">
              <Button
                variant="secondary"
                icon={RotateCcw}
                className="w-full"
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
                Felder leeren
              </Button>
            </div>
          </div>

          <details className="mt-4 rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-3">
            <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs text-on-surface-variant marker:text-secondary">
              <Info className="size-3.5" aria-hidden="true" /> So wird gerechnet
            </summary>
            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words font-mono text-[10px] leading-5 text-outline">
              {`rawThcMg = gramm * 1000 * (thcProzent / 100)
activatedThcMg = rawThcMg * 0.75
totalInfusedThcMg = activatedThcMg * 0.93
thcPerMlMg = totalInfusedThcMg / fettMl
thcPerServingMg = thcPerMlMg * rezeptFettMl / portionen`}
            </pre>
            <p className="mt-2 text-[11px] leading-5 text-outline">
              Decarboxylierung 0,75 · Extraktion 0,93. Das Ergebnis ist eine
              Schätzung aus deinen Angaben.
            </p>
          </details>
        </form>

        <div
          className="dosage-window border-t border-outline-variant/60 bg-surface-container-lowest p-4 sm:p-5 lg:border-l lg:border-t-0"
          data-level={result?.level}
        >
          <div aria-live="polite" aria-atomic="true">
            {result ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-sm text-on-surface-variant">
                    Geschätzte Menge pro Portion
                  </p>
                  <Badge tone={levelTone}>{result.levelLabel}</Badge>
                </div>
                <p className="mt-2 flex flex-wrap items-baseline gap-1.5">
                  <span className="dosage-output text-on-surface">
                    <AnimatedNumber
                      value={result.thcPerServingMg}
                      digits={2}
                      frozen
                    />
                  </span>
                  <span className="font-mono text-sm text-on-surface-variant">
                    mg / Portion
                  </span>
                </p>
                <p className="mt-2 text-xs text-on-surface-variant">
                  entspricht {formatDecimal(result.thcPerMlMg, 3)} mg / ml
                  Infusion
                </p>

                <DosageScale
                  value={result.thcPerServingMg}
                  level={result.level}
                />

                {result.level === "strong" ? (
                  <div
                    role="alert"
                    className="dosage-warning mt-4 rounded-lg border border-status-danger/40 bg-status-danger/10 p-3 text-sm leading-6 text-on-surface"
                  >
                    <p className="flex items-center gap-2 font-semibold text-status-danger">
                      <AlertTriangle className="size-4" aria-hidden="true" />{" "}
                      Deutliche Warnung: stark dosiert
                    </p>
                    <p className="mt-1 text-on-surface-variant">
                      Ab 15 mg pro Portion gilt die Angabe als stark. Die
                      Einordnung ist kein Qualitätsurteil. Teile die Portion
                      nicht nach Gefühl auf; die Wirkung kann verzögert
                      eintreten.
                    </p>
                  </div>
                ) : result.level === "medium" ? (
                  <div className="mt-4 rounded-lg border border-status-warn/35 bg-status-warn/5 p-3 text-xs leading-5 text-on-surface-variant">
                    <p className="font-semibold text-status-warn">
                      Mittlere Einordnung (5 bis unter 15 mg)
                    </p>
                    <p className="mt-1">
                      Die Einordnung basiert ausschließlich auf der Rechnung,
                      nicht auf einer Wirkungsmessung.
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 rounded-lg border border-outline-variant/60 bg-surface-container p-3 text-xs leading-5 text-on-surface-variant">
                    <p className="font-semibold text-on-surface">
                      Milde Einordnung (unter 5 mg)
                    </p>
                    <p className="mt-1">
                      „Mild“ beschreibt nur den berechneten Wert pro Portion. Es
                      ist keine Sicherheitsaussage.
                    </p>
                  </div>
                )}

                <p className="mt-4 border-t border-outline-variant/50 pt-3 text-[11px] leading-5 text-on-surface-variant">
                  Schätzung aus deinen Angaben · langsam anfangen, Wirkung kann
                  bis zu 2 Stunden dauern
                </p>
              </>
            ) : (
              <div>
                <p className="text-sm text-on-surface-variant">
                  Noch kein Ergebnis
                </p>
                <p className="mt-2 font-exo text-2xl leading-tight text-on-surface">
                  Bitte alle Angaben ausfüllen.
                </p>
                <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                  Gramm, THC-Anteil, Fettmengen und Portionen müssen größer als
                  0 sein. Es werden keine Werte ersetzt oder geschätzt.
                </p>
                <p className="mt-4 border-t border-outline-variant/50 pt-3 text-[11px] leading-5 text-on-surface-variant">
                  Schätzung aus deinen Angaben · langsam anfangen, Wirkung kann
                  bis zu 2 Stunden dauern
                </p>
              </div>
            )}
          </div>

          {result ? (
            <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-outline-variant/50 pt-3 text-[11px]">
              <div>
                <dt className="text-outline">THC vor Decarb.</dt>
                <dd className="mono-nums mt-0.5 text-on-surface">
                  {formatDecimal(result.rawThcMg, 1)} mg
                </dd>
              </div>
              <div>
                <dt className="text-outline">Aktiviert</dt>
                <dd className="mono-nums mt-0.5 text-on-surface">
                  {formatDecimal(result.activatedThcMg, 1)} mg
                </dd>
              </div>
              <div>
                <dt className="text-outline">Nach Extraktion</dt>
                <dd className="mono-nums mt-0.5 text-on-surface">
                  {formatDecimal(result.totalInfusedThcMg, 1)} mg
                </dd>
              </div>
              <div>
                <dt className="text-outline">Je ml</dt>
                <dd className="mono-nums mt-0.5 text-on-surface">
                  {formatDecimal(result.thcPerMlMg, 3)} mg
                </dd>
              </div>
            </dl>
          ) : null}
        </div>
      </div>
      <div className="border-t border-outline-variant/60 p-4">
        <Notice tone="warning" title="Nur eine Schätzung">
          Die Rechnung bildet weder den tatsächlichen THC-Gehalt deiner Pflanze
          noch deine individuelle Reaktion ab. Sie ist keine medizinische
          Dosierungsempfehlung. Lagere essbare Produkte gekennzeichnet und
          außerhalb der Reichweite von Kindern.
        </Notice>
      </div>
    </Card>
  );
}
