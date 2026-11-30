import { useState } from "react";
import { CheckCircle2, Database, RefreshCw, TriangleAlert } from "lucide-react";
import { getDiagnostics } from "@/api/admin";
import { useApiResource } from "@/api/useApiResource";
import { Resource } from "@/design/Resource";

export function SourceTopology() {
  const resource = useApiResource(getDiagnostics);
  const [selected, setSelected] = useState("strains");
  return (
    <section className="panel source-topology mb-8">
      <div className="panel-head">
        <div>
          <p className="panel-kicker">DATENWEGE, OFFEN GELEGT</p>
          <h2>Eine Quelle. Nachvollziehbare Verbindungen.</h2>
          <p>
            Wähle einen Datenbereich, um seinen tatsächlichen Ladezustand zu
            prüfen.
          </p>
        </div>
        <button
          className="icon-button"
          onClick={resource.retry}
          aria-label="Diagnose erneut ausführen"
        >
          <RefreshCw size={16} />
        </button>
      </div>
      <Resource resource={resource} empty={(d) => d.checks.length === 0}>
        {(data) => {
          const check =
            data.checks.find((c) => c.id === selected) ?? data.checks[0];
          return (
            <>
              <div className="topology-layout">
                <svg
                  viewBox="0 0 720 300"
                  role="group"
                  aria-label="Datenverbindungen vom GitHub-Raw-Host zu den sechs Datenbereichen. Bereiche lassen sich auswählen; alle Zustände stehen auch in der Tabelle."
                >
                  <path
                    d="M140 150H320M320 55V245"
                    fill="none"
                    stroke="#4d765b"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="40"
                    y="113"
                    width="200"
                    height="74"
                    rx="5"
                    fill="#213c2a"
                    stroke="#86b794"
                  />
                  <text
                    x="140"
                    y="142"
                    textAnchor="middle"
                    fill="#d5f4de"
                    fontSize="13"
                    fontFamily="Exo 2, sans-serif"
                  >
                    raw.githubusercontent.com
                  </text>
                  <text
                    x="140"
                    y="164"
                    textAnchor="middle"
                    fill="#9cbca5"
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    FREIGEGEBENE DATENQUELLE
                  </text>
                  <g aria-hidden="true" pointerEvents="none">
                    {data.checks.map((c, i) => (
                      <path
                        key={c.id}
                        d={`M240 150H280Q320 150 320 ${35 + i * 44}H432`}
                        stroke={c.status === "ok" ? "#76bd8e" : "#dc9e7d"}
                        strokeWidth="1"
                        strokeOpacity=".5"
                        fill="none"
                      />
                    ))}
                  </g>
                  {data.checks.map((c, i) => {
                    const y = 35 + i * 44;
                    return (
                      <g
                        key={c.id}
                        className="topology-node"
                        tabIndex={0}
                        role="button"
                        aria-pressed={c.id === selected}
                        aria-label={`${c.label}: ${c.status === "ok" ? "geladen" : "Fehler"}. Details anzeigen.`}
                        onClick={() => setSelected(c.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelected(c.id);
                          }
                        }}
                      >
                        <rect
                          x="430"
                          y={y - 22}
                          width="247"
                          height="44"
                          rx="4"
                          fill={c.id === selected ? "#294f34" : "#15281c"}
                          stroke={c.id === selected ? "#a7ffc3" : "#3a5c44"}
                        />
                        <text x="449" y={y + 4} fill="#d0e7d6" fontSize="11">
                          {c.label}
                        </text>
                        <text
                          x="660"
                          y={y + 4}
                          textAnchor="end"
                          fill={c.status === "ok" ? "#a9f6bd" : "#ffbd99"}
                          fontSize="9"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {c.status === "ok" ? "OK" : "FEHLER"}
                        </text>
                      </g>
                    );
                  })}
                </svg>
                <div className="topology-detail" aria-live="polite">
                  <label className="flex flex-col gap-2 mb-5 text-xs text-on-surface-variant">
                    Datenbereich
                    <select
                      className="field-select"
                      value={selected}
                      onChange={(event) => setSelected(event.target.value)}
                    >
                      {data.checks.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  {check.status === "ok" ? (
                    <CheckCircle2 size={24} />
                  ) : (
                    <TriangleAlert size={24} />
                  )}
                  <h3>{check.label}</h3>
                  <p>{check.detail}</p>
                  <strong>
                    {check.durationMs} <small>ms</small>
                  </strong>
                  <p className="data-note">
                    Gemessene Ladezeit inklusive lokalem Cache. Kein
                    Server-Latenzwert.
                  </p>
                </div>
              </div>
              <details className="data-details">
                <summary>Diagnose als Tabelle / Textalternative</summary>
                <div
                  className="table-scroll"
                  tabIndex={0}
                  role="region"
                  aria-label="Datentabelle horizontal scrollen"
                >
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Bereich</th>
                        <th>Status</th>
                        <th>Ladezeit inkl. Cache</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.checks.map((c) => (
                        <tr key={c.id}>
                          <td>
                            <Database size={12} className="inline mr-2" />
                            {c.label}
                          </td>
                          <td>
                            {c.status === "ok" ? "OK / geladen" : "Fehler"}
                          </td>
                          <td>{c.durationMs} ms</td>
                          <td>{c.detail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </>
          );
        }}
      </Resource>
    </section>
  );
}
