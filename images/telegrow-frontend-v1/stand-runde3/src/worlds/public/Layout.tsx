import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ChevronDown, LayoutDashboard, Menu, Shield, UserRound, X } from "lucide-react";
import { BrandMark } from "@/shared/Brand";
import { Footer } from "@/shared/Footer";
import { buttonClassName, Container } from "@/design";
import { useSession } from "@/api/session";
import { cn } from "@/utils/cn";

const primaryNav = [
  { label: "Sorten", to: "/strains" },
  { label: "Konzentrate", to: "/concentrates" },
  { label: "Clubs", to: "/clubs" },
  { label: "Events", to: "/events" },
  { label: "Wissen", to: "/wissen" },
];

const secondaryNav = [
  { label: "News", to: "/news" },
  { label: "Forum", to: "/forum" },
  { label: "Shop", to: "/shop" },
  { label: "Kitchen", to: "/kitchen" },
  { label: "Apps", to: "/download" },
  { label: "Support", to: "/support" },
];

function desktopLinkClass({ isActive }: { isActive: boolean }): string {
  return cn(
    "relative inline-flex min-h-11 items-center px-2.5 text-[13px] font-medium transition-colors",
    isActive ? "text-secondary after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:bg-secondary" : "text-on-surface-variant hover:text-on-surface",
  );
}

export function PublicLayout() {
  const session = useSession();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-md bg-secondary px-4 py-3 font-medium text-on-secondary focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Zum Inhalt springen
      </a>

      <header className="relative z-40 border-b border-outline-variant/70 bg-background">
        <Container className="flex min-h-[64px] items-center justify-between gap-4">
          <BrandMark />

          <nav aria-label="Hauptnavigation" className="hidden items-center gap-0.5 lg:flex">
            {primaryNav.map((item) => (
              <NavLink key={item.to} to={item.to} className={desktopLinkClass}>
                {item.label}
              </NavLink>
            ))}
            <div
              ref={moreRef}
              className="relative"
              onBlur={(event) => {
                if (!moreRef.current?.contains(event.relatedTarget as Node | null)) setMoreOpen(false);
              }}
            >
              <button
                type="button"
                className={cn(
                  "inline-flex min-h-11 items-center gap-1 px-2.5 text-[13px] font-medium transition-colors",
                  secondaryNav.some((item) => location.pathname.startsWith(item.to))
                    ? "text-secondary"
                    : "text-on-surface-variant hover:text-on-surface",
                )}
                aria-expanded={moreOpen}
                aria-controls="more-navigation"
                onClick={() => setMoreOpen((value) => !value)}
              >
                Mehr
                <ChevronDown className={cn("size-3.5 transition-transform", moreOpen && "rotate-180")} aria-hidden="true" />
              </button>
              {moreOpen ? (
                <div
                  id="more-navigation"
                  className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 rounded-xl border border-outline-variant bg-surface-container-low p-2 shadow-2xl"
                >
                  {secondaryNav.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        cn(
                          "flex min-h-11 items-center rounded-md px-3 text-sm",
                          isActive ? "bg-surface-container-high text-secondary" : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface",
                        )
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              ) : null}
            </div>
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {session ? (
              <>
                {session.user.role === "admin" ? (
                  <Link to="/admin" className={buttonClassName({ variant: "ghost", size: "sm" })}>
                    <Shield className="size-4" aria-hidden="true" /> Admin
                  </Link>
                ) : null}
                <Link to="/app" className={buttonClassName({ variant: "primary", size: "sm" })}>
                  <LayoutDashboard className="size-4" aria-hidden="true" />
                  {session.user.display_name}
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className={buttonClassName({ variant: "ghost", size: "sm" })}>
                  <UserRound className="size-4" aria-hidden="true" /> Anmelden
                </Link>
                <Link to="/app" className={buttonClassName({ variant: "primary", size: "sm" })}>
                  Grower-App
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-lg border border-outline-variant text-on-surface lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Navigation schließen" : "Navigation öffnen"}
            onClick={() => setMobileOpen((value) => !value)}
          >
            {mobileOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </Container>

        {mobileOpen ? (
          <div id="mobile-navigation" className="border-t border-outline-variant/70 bg-surface-container-low lg:hidden">
            <Container className="grid gap-1 py-3 sm:grid-cols-2">
              {[...primaryNav, ...secondaryNav, { label: "Alle Apps", to: "/download" }].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      "flex min-h-11 items-center rounded-md px-3 text-sm font-medium",
                      isActive ? "bg-surface-container-high text-secondary" : "text-on-surface-variant hover:bg-surface-container-high",
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="col-span-full mt-2 grid grid-cols-2 gap-2 border-t border-outline-variant/60 pt-3">
                <Link to="/login" className={buttonClassName({ variant: "secondary" })}>
                  Anmelden
                </Link>
                <Link to="/app" className={buttonClassName({ variant: "primary" })}>
                  Grower-App
                </Link>
              </div>
            </Container>
          </div>
        ) : null}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
