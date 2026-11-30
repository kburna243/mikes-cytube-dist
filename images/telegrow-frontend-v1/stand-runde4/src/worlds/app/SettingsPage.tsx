import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Check,
  HardDrive,
  LockKeyhole,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useSession } from "@/api/session";
import {
  getStrainComparison,
  setAgeConsent,
  setStrainComparison,
} from "@/api/preferences";
import { config } from "@/config";
import { Modal } from "@/design";
import { useReducedMotion } from "@/shared/useReducedMotion";
import { MorePage } from "./AppPages";

export function SettingsPage() {
  const session = useSession();
  const [comparisonCount, setComparisonCount] = useState(
    () => getStrainComparison().length,
  );
  const [resetAge, setResetAge] = useState(false);
  const [message, setMessage] = useState("");
  const reduced = useReducedMotion();
  if (session) return <MorePage />;
  return (
    <>
      <header className="cockpit-heading">
        <div>
          <p className="eyebrow">DEIN ARBEITSBEREICH / EINSTELLUNGEN</p>
          <h1>Dein Browser. Deine Kontrolle.</h1>
          <p>
            Du erkundest den Demo-Arbeitsbereich ohne Anmeldung. Kein Konto
            wurde für dich angelegt.
          </p>
        </div>
        <Link to="/login" className="field-button primary">
          <LockKeyhole size={16} /> Demo-Zugang wählen{" "}
          <ArrowUpRight size={15} />
        </Link>
      </header>
      <section className="settings-section">
        <div>
          <HardDrive size={22} />
          <h2>Lokal gespeichert.</h2>
          <p>Diese Einstellungen verlassen deinen Browser nicht.</p>
        </div>
        <div className="settings-controls">
          <div>
            <span>
              <strong>Sortenvergleich</strong>
              <small>
                {comparisonCount} ausgewählte Sorten. Über Seitenaufrufe hinweg
                gespeichert.
              </small>
            </span>
            <button
              className="field-button secondary"
              onClick={() => {
                setStrainComparison([]);
                setComparisonCount(0);
                setMessage("Die lokale Vergleichsauswahl wurde zurückgesetzt.");
              }}
            >
              <Trash2 size={15} /> Zurücksetzen
            </button>
          </div>
          <div>
            <span>
              <strong>Altersbestätigung</strong>
              <small>
                Bestätigt. Ein Zurücksetzen führt wieder zur Altersabfrage.
              </small>
            </span>
            <button
              className="field-button secondary"
              onClick={() => setResetAge(true)}
            >
              Zurück zur Altersabfrage
            </button>
          </div>
          <div>
            <span>
              <strong>Reduzierte Bewegung</strong>
              <small>
                Wird aus der Einstellung deines Betriebssystems übernommen.
              </small>
            </span>
            <span className="status-line">
              <Check size={15} />
              {reduced ? "Aktiv / statisch" : "Standardbewegung"}
            </span>
          </div>
          <p role="status" className="status-line">
            {message}
          </p>
        </div>
      </section>
      <section className="settings-section">
        <div>
          <ShieldCheck size={22} />
          <h2>Transparent verbunden.</h2>
          <p>Was die Demo tut und was sie nicht tut.</p>
        </div>
        <dl className="strain-facts">
          <div>
            <dt>Datenmodus</dt>
            <dd>Demo / Beispieldaten</dd>
          </div>
          <div>
            <dt>Version</dt>
            <dd>{config.appVersion}</dd>
          </div>
          <div>
            <dt>Externe Datenquelle</dt>
            <dd>raw.githubusercontent.com</dd>
          </div>
          <div>
            <dt>Geräteverbindung</dt>
            <dd>Keine / lokale Simulation</dd>
          </div>
          <div>
            <dt>Tracker und Analytik</dt>
            <dd>Keine</dd>
          </div>
        </dl>
      </section>
      <div className="toolbar mt-6">
        <Link className="text-link" to="/datenschutz">
          Datenschutz lesen <ArrowUpRight size={14} />
        </Link>
        <Link className="text-link" to="/support">
          Support und Rückmeldung <ArrowUpRight size={14} />
        </Link>
      </div>
      <Modal
        open={resetAge}
        onClose={() => setResetAge(false)}
        title="Altersbestätigung zurücksetzen?"
        description="Du verlässt den Arbeitsbereich. Beim nächsten Aufruf ist eine neue Bestätigung erforderlich."
        footer={
          <>
            <button
              className="field-button secondary"
              onClick={() => setResetAge(false)}
            >
              Abbrechen
            </button>
            <button
              className="field-button primary"
              onClick={() => {
                setAgeConsent(false);
                window.location.assign(config.routerBasename);
              }}
            >
              Bestätigung zurücksetzen
            </button>
          </>
        }
      />
    </>
  );
}
