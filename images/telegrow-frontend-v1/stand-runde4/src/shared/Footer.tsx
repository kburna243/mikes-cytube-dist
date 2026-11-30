import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { config } from "@/config";
import { IS_DEMO } from "@/api/mode";
import { BrandMark } from "@/shared/Brand";
import { Container } from "@/design";

const footerGroups = [
  {
    title: "Entdecken",
    links: [
      { label: "Sorten", to: "/strains" },
      { label: "Konzentrate", to: "/concentrates" },
      { label: "Clubs", to: "/clubs" },
      { label: "Events", to: "/events" },
      { label: "Kitchen", to: "/kitchen" },
    ],
  },
  {
    title: "Wissen & Community",
    links: [
      { label: "News", to: "/news" },
      { label: "Wissen", to: "/wissen" },
      { label: "Forum", to: "/forum" },
      { label: "Grower-App", to: "/app" },
      { label: "Anmelden", to: "/login" },
    ],
  },
  {
    title: "Service",
    links: [
      { label: "Shop", to: "/shop" },
      { label: "Apps laden", to: "/download" },
      { label: "Support", to: "/support" },
    ],
  },
];

export function Footer({ compact = false }: { compact?: boolean }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-14 border-t border-outline-variant/70 bg-surface-container-lowest">
      <Container className={compact ? "py-6" : "py-9 sm:py-11"}>
        <div className="flex flex-col gap-8 lg:flex-row lg:justify-between">
          <div className="max-w-xs">
            <BrandMark size="sm" />
            <p className="mt-3 text-sm leading-6 text-on-surface-variant">
              Werkzeug und Nachschlagewerk für legalen Cannabis-Homegrow in
              Deutschland. Ruhig, quellenbasiert, ohne Konsumwerbung.
            </p>
            <p className="mt-4 font-mono text-[11px] leading-5 text-outline">
              Datenmodus: {IS_DEMO ? "Demo · Beispieldaten" : "Live-API"}
            </p>
          </div>

          <div
            className={
              compact
                ? "grid grid-cols-2 gap-6 sm:grid-cols-3"
                : "grid grid-cols-2 gap-8 sm:grid-cols-3 lg:gap-12"
            }
          >
            {footerGroups.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-outline">
                  {group.title}
                </h2>
                <ul className="mt-2">
                  {group.links.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="inline-flex min-h-11 items-center text-sm text-on-surface-variant hover:text-on-surface hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-outline-variant/50 pt-5 text-xs text-outline sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} TeleGrow · Keine Inhalte für unter 18-Jährige.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link
              to={config.legal.imprint}
              className="inline-flex min-h-11 items-center hover:text-on-surface hover:underline"
            >
              Impressum
            </Link>
            <Link
              to={config.legal.privacy}
              className="inline-flex min-h-11 items-center hover:text-on-surface hover:underline"
            >
              Datenschutz
            </Link>
            <span className="inline-flex min-h-11 items-center gap-1 font-mono text-[11px] text-outline">
              Quellen je Datensatz
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
