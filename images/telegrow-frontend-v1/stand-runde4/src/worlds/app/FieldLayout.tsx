import { Link, NavLink, Outlet } from "react-router-dom";
import { BookOpenText, Gauge, LayoutGrid, Settings2, Tent } from "lucide-react";
import { SiteHeader } from "@/shared/SiteHeader";
import { Footer } from "@/shared/Footer";
import { useSession } from "@/api/session";

const items = [
  { to: "/app", label: "Übersicht", icon: LayoutGrid },
  { to: "/app/zelte", label: "Meine Zelte", icon: Tent },
  { to: "/app/klima", label: "Klima", icon: Gauge },
  { to: "/app/tagebuch", label: "Tagebuch", icon: BookOpenText },
  { to: "/app/mehr", label: "Einstellungen", icon: Settings2 },
];
export function GrowerLayout() {
  const session = useSession();
  return (
    <div className="grower-shell">
      <SiteHeader />
      <div className="app-nav-wrap">
        <div className="field-wrap app-nav-inner">
          <span className="app-world-label">
            GROWER-APP <span>/</span>
          </span>
          <nav className="app-tabs" aria-label="Grower-Navigation">
            {items.map(({ to, label, icon: Icon }) => (
              <NavLink to={to} end key={to}>
                <Icon size={15} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
          <span className="app-session-label">
            {session?.user.display_name ?? "Demo-Arbeitsbereich"}
          </span>
        </div>
      </div>
      <main id="main-content" className="field-wrap field-page">
        {session ? (
          <Outlet />
        ) : (
          <div className="resource-state">
            <h1>Dein persönlicher Arbeitsbereich</h1>
            <p>Bitte melde dich an, um deine Zelte zu öffnen. Im Demo-Modus reicht ein Klick auf „als Grower“.</p>
            <Link to="/login" className="field-button primary">
              Anmelden
            </Link>
          </div>
        )}
      </main>
      <Footer compact />
    </div>
  );
}
