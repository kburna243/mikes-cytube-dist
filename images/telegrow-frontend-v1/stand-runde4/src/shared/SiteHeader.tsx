import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowUpRight, ChevronDown, Menu, Search, X } from "lucide-react";
import { BrandMark } from "@/shared/Brand";
const links = [
  { to: "/", label: "Startseite" },
  { to: "/strains", label: "Sorten" },
  { to: "/clubs", label: "Clubs" },
  { to: "/wissen", label: "Wissen" },
];
const more = [
  { to: "/events", label: "Events" },
  { to: "/news", label: "News" },
  { to: "/forum", label: "Forum" },
  { to: "/kitchen", label: "Kitchen" },
  { to: "/concentrates", label: "Konzentrate" },
  { to: "/shop", label: "Zubehör" },
  { to: "/download", label: "Downloads" },
  { to: "/support", label: "Support" },
  { to: "/login", label: "Anmelden" },
];
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
    setMobile(false);
  }, [location.pathname]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setMobile(false);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">
        Zum Inhalt springen
      </a>
      <div className="field-wrap site-nav">
        <BrandMark />
        <nav aria-label="Hauptnavigation" className="desktop-nav">
          {links.map((link) => (
            <NavLink end={link.to === "/"} to={link.to} key={link.to}>
              {link.label}
            </NavLink>
          ))}
          <div
            className="more-nav"
            ref={ref}
            onBlur={(e) => {
              if (!ref.current?.contains(e.relatedTarget as Node))
                setOpen(false);
            }}
          >
            <button
              aria-expanded={open}
              aria-controls="more-navigation"
              onClick={() => setOpen(!open)}
            >
              Mehr <ChevronDown size={14} />
            </button>
            {open && (
              <div className="nav-dropdown" id="more-navigation">
                {more.map((link) => (
                  <Link key={link.to} to={link.to}>
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>
        <div className="header-actions">
          <button
            className="command-trigger"
            aria-label="Suche öffnen, Strg K"
            onClick={() => window.dispatchEvent(new Event("telegrow:search"))}
          >
            <Search size={16} />
            <span>Suche</span>
            <kbd>Strg K</kbd>
          </button>
          <Link className="header-app field-button primary" to="/app">
            Grower-App <ArrowUpRight size={16} />
          </Link>
          <button
            className="mobile-toggle icon-button"
            aria-label={mobile ? "Menü schließen" : "Menü öffnen"}
            aria-expanded={mobile}
            aria-controls="mobile-navigation"
            onClick={() => setMobile(!mobile)}
          >
            {mobile ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {mobile && (
        <nav
          className="mobile-menu field-wrap"
          id="mobile-navigation"
          aria-label="Mobile Navigation"
        >
          {[...links, { to: "/app", label: "Grower-App" }, ...more].map(
            (link) => (
              <NavLink end to={link.to} key={link.to}>
                {link.label}
                <ArrowUpRight size={14} />
              </NavLink>
            ),
          )}
        </nav>
      )}
    </header>
  );
}
