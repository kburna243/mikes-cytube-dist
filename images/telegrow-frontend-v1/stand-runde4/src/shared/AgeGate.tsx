import { useState, type ReactNode } from "react";
import { ArrowRight, ShieldCheck, LockKeyhole } from "lucide-react";
import { hasAgeConsent, setAgeConsent } from "@/api/preferences";
import { BrandMark } from "@/shared/Brand";
import { DemoBanner } from "@/shared/DemoBanner";
import { imageProps } from "@/shared/imagery";
export function AgeGate({ children }: { children: ReactNode }) {
  const [accepted, setAccepted] = useState(hasAgeConsent);
  const [declined, setDeclined] = useState(false);
  const [legal, setLegal] = useState<"privacy" | "imprint" | null>(null);
  if (accepted) return <>{children}</>;
  return (
    <div className="age-gate">
      <DemoBanner />
      <header className="field-wrap age-header">
        <BrandMark asLink={false} />
        <span>
          <LockKeyhole size={14} /> Ein geschützter Raum. Ab 18.
        </span>
      </header>
      <main className="age-main">
        <div className="age-background">
          <img {...imageProps("hero-circuit", true)} />
        </div>
        <div className="field-wrap">
          <div className="age-content">
            <p className="eyebrow">
              <span className="little-line" /> DEIN ANBAU. DEINE DATEN.
            </p>
            <h1 className="field-wordmark">
              Tele<span>Grow</span>
              <span className="brand-period">.</span>
            </h1>
            <h2>
              {declined ? (
                "Dieser Bereich ist nur für Erwachsene."
              ) : (
                <>
                  Wissen verbindet.
                  <br />
                  Verantwortung zuerst.
                </>
              )}
            </h2>
            <p className="age-description">
              {declined
                ? "Du erhältst keinen Zugang zu den Inhalten. Falls du dich vertippt hast, kannst du zur Altersabfrage zurückkehren."
                : "Dein Werkzeug für den legalen Eigenanbau. Bestätige bitte, dass du mindestens 18 Jahre alt bist, bevor du TeleGrow entdeckst."}
            </p>
            {declined ? (
              <button
                className="field-button secondary"
                onClick={() => setDeclined(false)}
              >
                Zurück zur Altersabfrage
              </button>
            ) : (
              <>
                <div className="age-actions">
                  <button
                    className="field-button primary"
                    onClick={() => {
                      setAgeConsent(true);
                      setAccepted(true);
                    }}
                  >
                    <ShieldCheck size={18} /> Ich bin 18 oder älter{" "}
                    <ArrowRight size={18} />
                  </button>
                  <button
                    className="age-decline"
                    onClick={() => setDeclined(true)}
                  >
                    Ich bin unter 18
                  </button>
                </div>
                <p className="age-note">
                  <LockKeyhole size={13} /> Deine Bestätigung bleibt in diesem
                  Browser.
                </p>
              </>
            )}
          </div>
        </div>
      </main>
      <footer className="field-wrap age-footer">
        <p>Wissen und Werkzeuge. Keine Konsumwerbung. Keine Heilversprechen.</p>
        <div>
          <button
            onClick={() => setLegal(legal === "imprint" ? null : "imprint")}
          >
            Impressum
          </button>
          <button
            onClick={() => setLegal(legal === "privacy" ? null : "privacy")}
          >
            Datenschutz
          </button>
        </div>
        {legal && (
          <section className="age-legal">
            <h2>{legal === "privacy" ? "Datenschutz" : "Impressum"}</h2>
            <p>
              {legal === "privacy"
                ? "Die Altersbestätigung wird ausschließlich lokal gespeichert. Keine Tracker, keine Analytik. Nach Bestätigung werden Demo-Daten von raw.githubusercontent.com abgerufen; dabei wird deine IP-Adresse an den Host übermittelt. Es werden keine Nutzereingaben übertragen."
                : "TeleGrow ist ein Demonstrationsprojekt, kein kommerzielles Angebot. Betreiber, Anschrift und Kontakt: keine Angabe im bereitgestellten Projekt. Vor einem öffentlichen Produktivbetrieb sind diese Pflichtangaben zu ergänzen."}
            </p>
          </section>
        )}
      </footer>
    </div>
  );
}
