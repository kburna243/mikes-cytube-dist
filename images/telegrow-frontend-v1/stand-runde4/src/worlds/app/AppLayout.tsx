import type { ReactNode } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BookOpenText,
  Gauge,
  LayoutDashboard,
  LogOut,
  Shield,
  Workflow,
  Tent,
  UserRound,
} from "lucide-react";
import { config } from "@/config";
import { logout, useSession } from "@/api/session";
import { IS_DEMO } from "@/api/mode";
import { BrandMark } from "@/shared/Brand";
import { Footer } from "@/shared/Footer";
import { buttonClassName } from "@/design";
import { CenteredMessage } from "@/shared/layouts";
import { cn } from "@/utils/cn";

const appNav = [
  { label: "Hub", short: "Hub", to: "/app", icon: LayoutDashboard, end: true },
  { label: "Zelte", short: "Zelte", to: "/app/zelte", icon: Tent, end: false },
  { label: "Klima", short: "Klima", to: "/app/klima", icon: Gauge, end: false },
  {
    label: "Tagebuch",
    short: "Tagebuch",
    to: "/app/tagebuch",
    icon: BookOpenText,
    end: false,
  },
  {
    label: "Mehr",
    short: "Mehr",
    to: "/app/mehr",
    icon: UserRound,
    end: false,
  },
];

function navClass({ isActive }: { isActive: boolean }) {
  return cn(
    "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
    isActive
      ? "bg-surface-container-high text-secondary"
      : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface",
  );
}

export function AppGuard() {
  const session = useSession();

  if (!session) {
    return (
      <CenteredMessage
        title="Für die Grower-App anmelden"
        description="Der Zelt-Hub, Messwerte und das Tagebuch sind nur mit einem Konto zugänglich. Im Demo-Modus stehen ein Grower- und ein Admin-Zugang ohne Passwort bereit."
        action={
          <>
            <Link
              to="/login"
              className={buttonClassName({ variant: "primary" })}
            >
              <UserRound className="size-4" aria-hidden="true" /> Anmelden
            </Link>
            <Link to="/" className={buttonClassName({ variant: "secondary" })}>
              Zur Startseite
            </Link>
          </>
        }
      />
    );
  }

  return (
    <AppShell
      user={session.user.display_name}
      email={session.user.email}
      role={session.user.role}
    />
  );
}

function AppShell({
  user,
  email,
  role,
}: {
  user: string;
  email: string;
  role: "user" | "admin";
}) {
  const navigate = useNavigate();

  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-md bg-secondary px-4 py-3 font-medium text-on-secondary focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Zum Inhalt springen
      </a>
      <aside className="hidden border-r border-outline-variant/70 bg-surface-container-lowest lg:sticky lg:top-9 lg:flex lg:h-[calc(100dvh-2.25rem)] lg:flex-col">
        <div className="border-b border-outline-variant/60 px-4 py-4">
          <BrandMark size="sm" />
          <p className="mt-1.5 pl-[38px] font-mono text-[10px] uppercase tracking-[0.12em] text-outline">
            Grower-App
          </p>
        </div>
        <nav
          aria-label="App-Navigation"
          className="flex-1 space-y-1 overflow-y-auto p-3"
        >
          {appNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={navClass}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
          <div className="my-3 border-t border-outline-variant/60" />
          <Link
            to="/strains"
            className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
          >
            <Workflow className="size-4 shrink-0" aria-hidden="true" />{" "}
            Sorten-Datenbank
          </Link>
          {role === "admin" ? (
            <Link
              to="/admin"
              className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
            >
              <Shield className="size-4 shrink-0" aria-hidden="true" />{" "}
              Adminbereich
            </Link>
          ) : null}
        </nav>
        <div className="border-t border-outline-variant/60 p-3">
          <div className="rounded-lg border border-outline-variant/60 bg-surface-container-low p-3">
            <p className="truncate text-sm font-medium text-on-surface">
              {user}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-outline">{email}</p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span
                className={cn(
                  "font-mono text-[10px] uppercase",
                  role === "admin" ? "text-status-warn" : "text-outline",
                )}
              >
                Rolle {role}
              </span>
              {IS_DEMO ? (
                <span className="font-mono text-[10px] text-outline">Demo</span>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="mt-2 flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
          >
            <LogOut className="size-4" aria-hidden="true" /> Abmelden
          </button>
          <div className="flex flex-wrap gap-x-3 px-2 pt-1 text-[10px] text-outline">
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
          </div>
        </div>
      </aside>

      <div className="min-w-0 pb-[76px] lg:pb-0">
        <header className="flex min-h-[56px] items-center justify-between gap-3 border-b border-outline-variant/70 bg-background px-4 lg:hidden">
          <BrandMark size="sm" />
          <div className="flex items-center gap-2">
            {role === "admin" ? (
              <Link
                to="/admin"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs text-on-surface-variant"
              >
                <Shield className="size-4" aria-hidden="true" /> Admin
              </Link>
            ) : null}
            <Link
              to="/app/mehr"
              className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs text-on-surface-variant"
              aria-label="Konto und Einstellungen"
            >
              <UserRound className="size-4" aria-hidden="true" /> {user}
            </Link>
          </div>
        </header>
        <main
          id="main-content"
          className="mx-auto w-full max-w-[1180px] px-4 py-5 sm:px-6 sm:py-7"
        >
          <Outlet />
        </main>
        <Footer compact />
      </div>

      <nav
        aria-label="Untere Navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-outline-variant bg-surface-container-lowest/95 safe-bottom lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {appNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-medium",
                    isActive ? "text-secondary" : "text-on-surface-variant",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn("size-5", isActive && "stroke-[2.25]")}
                      aria-hidden="true"
                    />
                    <span>{item.short}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function AppPageFrame({
  title,
  description,
  eyebrow = "Grower-App",
  actions,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <header className="mb-5 border-b border-outline-variant/60 pb-5">
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-secondary">
          {eyebrow}
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl leading-tight text-on-surface sm:text-3xl">
              {title}
            </h1>
            {description ? (
              <p className="mt-2 max-w-2xl text-sm leading-6 text-on-surface-variant">
                {description}
              </p>
            ) : null}
          </div>
          {actions ? (
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
          ) : null}
        </div>
      </header>
      {children}
    </>
  );
}
