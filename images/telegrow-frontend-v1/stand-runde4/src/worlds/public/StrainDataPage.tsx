import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Database, FileCheck2 } from "lucide-react";
import { getStrain } from "@/api/strains";
import { useApiResource } from "@/api/useApiResource";
import { Resource } from "@/design/Resource";
import { formatDate, formatDecimal } from "@/shared/format";
import { StrainPortrait } from "./StrainPortrait";

const safeText = (value: string | null) =>
  value &&
  value.length < 400 &&
  !/@type|reviewBody|<[^>]+>|\\u[\da-f]{4}|\{"/.test(value)
    ? value
    : "keine Angabe";
export function StrainDataPage() {
  const { id = "" } = useParams();
  const data = useApiResource(() => getStrain(id), [id]);
  return (
    <div className="field-wrap field-page">
      <Link to="/strains" className="text-link">
        <ArrowLeft size={15} /> Zur Sorten-Datenbank
      </Link>
      <Resource resource={data}>
        {(s) => (
          <>
            <header className="field-page-header">
              <p className="eyebrow">TELEGROW / DATENBLATT / #{s.id}</p>
              <h1>{s.name}</h1>
              <p>
                {s.breeder ?? "Breeder: keine Angabe"} /{" "}
                {s.type || "Typ: keine Angabe"}
              </p>
            </header>
            <div className="strain-detail-layout">
              <section>
                <StrainPortrait strain={s} large={false} />
                <div className="strain-detail-values">
                  {[
                    { name: "THC", value: s.thc, unit: "%" },
                    { name: "CBD", value: s.cbd, unit: "%" },
                    {
                      name: "Blütezeit",
                      value: s.flowering_days,
                      unit: "Tage",
                    },
                  ].map((v) => (
                    <div key={v.name}>
                      <span>{v.name}</span>
                      <strong>
                        {v.value === null
                          ? "keine Angabe"
                          : formatDecimal(v.value, 2)}
                        <small>{v.value !== null && v.unit}</small>
                      </strong>
                    </div>
                  ))}
                </div>
                <h2 className="text-2xl mt-8 mb-4">
                  Was die Quelle dokumentiert.
                </h2>
                <dl className="strain-facts">
                  {[
                    { label: "Breeder", value: safeText(s.breeder) },
                    { label: "Typ", value: s.type || "keine Angabe" },
                    { label: "Genetik", value: safeText(s.genetics) },
                    {
                      label: "Genetisches Verhältnis",
                      value: safeText(s.genetic_ratio),
                    },
                    {
                      label: "Elternteil (männlich)",
                      value: safeText(s.parent_male),
                    },
                    {
                      label: "Elternteil (weiblich)",
                      value: safeText(s.parent_female),
                    },
                    {
                      label: "Höhe indoor",
                      value:
                        s.height_indoor_cm === null
                          ? "keine Angabe"
                          : `${s.height_indoor_cm} cm`,
                    },
                    {
                      label: "Höhe outdoor",
                      value:
                        s.height_outdoor_cm === null
                          ? "keine Angabe"
                          : `${s.height_outdoor_cm} cm`,
                    },
                    {
                      label: "Schwierigkeit",
                      value: safeText(s.grow_difficulty),
                    },
                    { label: "Terpene", value: safeText(s.terpenes) },
                  ].map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <aside className="source-detail">
                <FileCheck2 size={27} />
                <h2>Die Quelle bleibt sichtbar.</h2>
                <p>
                  Alle Werte sind Angaben des Quelldatensatzes, keine
                  unabhängigen Labormessungen und keine Empfehlung.
                </p>
                <dl>
                  <div>
                    <dt>Datenstand</dt>
                    <dd>{formatDate(s.scraped_at)}</dd>
                  </div>
                  <div>
                    <dt>Datensatz</dt>
                    <dd className="mono">#{s.id}</dd>
                  </div>
                  <div>
                    <dt>Herkunft</dt>
                    <dd>{safeText(s.license_note)}</dd>
                  </div>
                </dl>
                {s.source_url && (
                  <a
                    href={s.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="field-button secondary"
                  >
                    Originalquelle öffnen <ArrowUpRight size={15} />
                  </a>
                )}
                <div className="source-integrity">
                  <Database size={18} />
                  <p>
                    Fehlende oder fehlerhaft formatierte Angaben werden nicht
                    ergänzt. Konsumbezogene Werbetexte aus Quelldaten werden
                    nicht übernommen.
                  </p>
                </div>
                <Link to="/strains#comparison" className="text-link">
                  Weitere Sorten vergleichen <ArrowUpRight size={15} />
                </Link>
              </aside>
            </div>
          </>
        )}
      </Resource>
    </div>
  );
}
