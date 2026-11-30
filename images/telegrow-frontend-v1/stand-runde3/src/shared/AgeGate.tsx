import { useEffect, useRef, useState, type ReactNode } from "react";
import { LogOut, ShieldCheck } from "lucide-react";
import { hasAgeConsent, setAgeConsent } from "@/api/preferences";
import { IS_DEMO } from "@/api/mode";
import { BrandLockup } from "@/shared/Brand";
import { DemoBanner } from "@/shared/DemoBanner";
import { Button } from "@/design";
import { config, withBase } from "@/config";

/**
 * No page component is mounted before consent. Direct links stay blocked as well.
 */
function currentUnterseite(): string | null {
  if (typeof window === "undefined") return null;
  const path = window.location.pathname;
  if (!path || path === "/" || path.endsWith("index.html")) return null;
  return path;
}

export function AgeGate({ children }: { children: ReactNode }) {
  const [consented, setConsented] = useState(() => hasAgeConsent());
  const [directPath] = useState<string | null>(() => currentUnterseite());
  const [declined, setDeclined] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!consented) headingRef.current?.focus();
  }, [consented, declined]);

  if (consented) return <>{children}</>;

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <DemoBanner />
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-[440px]">
          <div className="flex justify-center">
            <BrandLockup />
          </div>
          <div className="mt-7 rounded-xl border border-outline-variant/70 bg-surface-container-low p-5 sm:p-7">
            {!declined ? (
              <>
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-secondary">Zugang nur ab 18</p>
                <h1
                  ref={headingRef}
                  tabIndex={-1}
                  className="mt-3 text-3xl leading-[1.1] text-on-surface outline-none"
                >
                  Kurz das Alter bestätigen.
                </h1>
                <p className="mt-3 text-sm leading-6 text-on-surface-variant">
                  TeleGrow enthält Informationen zum Anbau von Cannabis. Der Zugang ist Erwachsenen vorbehalten. Deine
                  Bestätigung wird ausschließlich lokal in diesem Browser gespeichert.
                  {directPath ? " Der direkte Aufruf einer Unterseite ändert nichts an dieser Abfrage." : ""}
                </p>
                <div className="mt-6 space-y-2.5">
                  <Button
                    className="w-full"
                    size="lg"
                    icon={ShieldCheck}
                    onClick={() => {
                      setAgeConsent(true);
                      setConsented(true);
                    }}
                  >
                    Ja, ich bin 18 oder älter
                  </Button>
                  <Button className="w-full" size="lg" variant="secondary" icon={LogOut} onClick={() => setDeclined(true)}>
                    Nein, ich bin unter 18
                  </Button>
                </div>
                <p className="mt-5 border-t border-outline-variant/50 pt-4 text-xs leading-5 text-outline">
                  TeleGrow bewirbt keinen Konsum und gibt keine medizinischen Versprechen. Anbauinformationen beziehen sich
                  auf den Rahmen des KCanG. Im Zweifel gilt die jeweils aktuelle Rechtslage.
                </p>
              </>
            ) : (
              <>
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-status-warn">Zugang nicht möglich</p>
                <h1 ref={headingRef} tabIndex={-1} className="mt-3 text-2xl leading-tight text-on-surface outline-none">
                  TeleGrow ist erst ab 18 Jahren zugänglich.
                </h1>
                <p className="mt-3 text-sm leading-6 text-on-surface-variant">
                  Für unter 18-Jährige werden hier keine Inhalte angezeigt. Wenn du dich vertan hast, kannst du zum
                  Altershinweis zurückkehren.
                </p>
                <Button className="mt-6 w-full" variant="secondary" onClick={() => setDeclined(false)}>
                  Zurück zum Altershinweis
                </Button>
              </>
            )}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 text-xs text-outline">
            <a className="inline-flex min-h-11 items-center hover:text-on-surface hover:underline" href={withBase(config.legal.imprint)}>
              Impressum
            </a>
            <a className="inline-flex min-h-11 items-center hover:text-on-surface hover:underline" href={withBase(config.legal.privacy)}>
              Datenschutz
            </a>
            {IS_DEMO ? <span className="inline-flex min-h-11 items-center font-mono text-[10px]">Demo · keine Serverdaten</span> : null}
          </div>
        </div>
      </main>
    </div>
  );
}
