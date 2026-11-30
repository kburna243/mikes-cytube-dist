import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Bug,
  ClipboardList,
  Database,
  FlaskConical,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  Stethoscope,
  UsersRound,
} from "lucide-react";
import { useSession, logout } from "@/api/session";
import {
  getAdminOrders,
  getAdminOverview,
  getDiagnostics,
  type AdminOrder,
} from "@/api/admin";
import { getShopProducts } from "@/api/shop";
import { useApiResource } from "@/api/useApiResource";
import { IS_DEMO } from "@/api/mode";
import {
  Badge,
  Button,
  Card,
  Container,
  DataState,
  Notice,
  SkeletonCard,
  Table,
  buttonClassName,
} from "@/design";
import { BrandMark } from "@/shared/Brand";
import { Footer } from "@/shared/Footer";
import { CenteredMessage } from "@/shared/layouts";
import {
  formatDateTime,
  formatEuro,
  formatNumber,
  textOrNone,
} from "@/shared/format";
import { cn } from "@/utils/cn";
import { AnimatedNumber } from "@/shared/motion";
import { SourceTopology } from "./SourceTopology";

const adminNav = [
  {
    label: "Übersicht",
    short: "Übersicht",
    to: "/admin",
    icon: LayoutDashboard,
    end: true,
    available: true,
  },
  {
    label: "Bestellungen",
    short: "Bestellungen",
    to: "/admin/bestellungen",
    icon: ShoppingBag,
    end: false,
    available: true,
  },
  {
    label: "Diagnose",
    short: "Diagnose",
    to: "/admin/diagnose",
    icon: Stethoscope,
    end: false,
    available: true,
  },
  {
    label: "Fehlerberichte",
    short: "Fehler",
    to: "/admin/fehlerberichte",
    icon: Bug,
    end: false,
    available: false,
  },
  {
    label: "Nutzer",
    short: "Nutzer",
    to: "/admin/nutzer",
    icon: UsersRound,
    end: false,
    available: false,
  },
];

export function AdminGuard() {
  const session = useSession();
  const navigate = useNavigate();

  if (!session) {
    return (
      <CenteredMessage
        title="Adminbereich geschützt"
        description="Für den Adminbereich ist ein Konto mit der Rolle admin erforderlich. Du bist derzeit nicht angemeldet."
        action={
          <>
            <Link
              to="/login"
              className={buttonClassName({ variant: "primary" })}
            >
              <LockKeyhole className="size-4" aria-hidden="true" /> Demo-Login
              öffnen
            </Link>
            <Link to="/" className={buttonClassName({ variant: "secondary" })}>
              Zur Startseite
            </Link>
          </>
        }
      />
    );
  }

  if (session.user.role !== "admin") {
    return (
      <CenteredMessage
        title="Kein Zugriff auf /admin"
        description={
          <>
            Angemeldet als{" "}
            <strong className="text-on-surface">
              {session.user.display_name}
            </strong>{" "}
            mit der Rolle{" "}
            <span className="font-mono text-xs text-on-surface">
              {session.user.role}
            </span>
            . Nur die Rolle{" "}
            <span className="font-mono text-xs text-on-surface">admin</span>{" "}
            darf den Adminbereich öffnen. Die Oberfläche umgeht diese Prüfung
            nicht.
          </>
        }
        action={
          <>
            <Link
              to="/login"
              className={buttonClassName({ variant: "primary" })}
            >
              Als Admin anmelden
            </Link>
            <Button
              variant="secondary"
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              Abmelden
            </Button>
            <Link to="/app" className={buttonClassName({ variant: "ghost" })}>
              Zur Grower-App
            </Link>
          </>
        }
      />
    );
  }

  return (
    <AdminLayout
      displayName={session.user.display_name}
      email={session.user.email}
    />
  );
}

function AdminLayout({
  displayName,
  email,
}: {
  displayName: string;
  email: string;
}) {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="border-b border-outline-variant/70 bg-surface-container-lowest">
        <Container size="wide">
          <div className="flex min-h-[60px] flex-wrap items-center justify-between gap-3 py-2">
            <div className="flex items-center gap-3">
              <BrandMark size="sm" />
              <span className="rounded-md border border-status-warn/40 bg-status-warn/10 px-2 py-1 font-mono text-[10px] font-medium uppercase tracking-wide text-status-warn">
                Admin
              </span>
              {IS_DEMO ? (
                <span className="hidden font-mono text-[10px] text-outline sm:inline">
                  Demo-Daten
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-medium text-on-surface">
                  {displayName}
                </p>
                <p className="text-[10px] text-outline">{email}</p>
              </div>
              <Link
                to="/app"
                className={buttonClassName({ variant: "ghost", size: "sm" })}
              >
                Grower-App
              </Link>
              <Button
                size="sm"
                variant="secondary"
                icon={LogOut}
                onClick={() => {
                  logout();
                  navigate("/");
                }}
              >
                <span className="hidden sm:inline">Abmelden</span>
                <span className="sm:hidden">Logout</span>
              </Button>
            </div>
          </div>
          <nav
            aria-label="Admin-Navigation"
            className="-mx-1 flex gap-0 overflow-x-auto scrollbar-thin"
          >
            {adminNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      "inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-[13px] font-medium",
                      isActive
                        ? "border-secondary text-secondary"
                        : "border-transparent text-on-surface-variant hover:text-on-surface",
                    )
                  }
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {item.label}
                  {!item.available ? (
                    <span
                      className="size-1.5 rounded-full bg-outline"
                      aria-label="noch nicht verfügbar"
                    />
                  ) : null}
                </NavLink>
              );
            })}
          </nav>
        </Container>
      </header>
      <main id="main-content" className="flex-1">
        <Container size="wide" className="py-6 sm:py-8">
          <Outlet />
        </Container>
      </main>
      <Footer compact />
    </div>
  );
}

function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-5 border-b border-outline-variant/60 pb-5">
      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-secondary">
        {eyebrow}
      </p>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl leading-tight text-on-surface sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-on-surface-variant">
            {description}
          </p>
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}

export function AdminOverviewPage() {
  const dashboard = useApiResource(async () => {
    const [overview, orders, products] = await Promise.all([
      getAdminOverview(),
      getAdminOrders(),
      getShopProducts(),
    ]);
    return { overview, orders, products };
  }, []);

  return (
    <>
      <AdminPageHeader
        eyebrow="Admin · Übersicht"
        title="Plattformbetrieb auf einen Blick."
        description="Ausschließlich geladene Zähler. Fehlende oder nicht verfügbare Bereiche sind als solche gekennzeichnet; Bestellungen werden nicht erfunden."
        actions={
          <Badge tone={IS_DEMO ? "warning" : "accent"} dot>
            {IS_DEMO ? "Demo-Modus" : "Live-API"}
          </Badge>
        }
      />
      <SourceTopology />
      <DataState
        status={dashboard.status}
        data={dashboard.data}
        error={dashboard.error}
        onRetry={dashboard.retry}
        emptyTitle="Keine Admin-Zahlen"
        emptyDescription="Die Datenquellen haben keine Zähler geliefert."
        loading={
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        }
      >
        {(data) => {
          const items = [
            {
              label: "Sorten gesamt",
              value: data.overview.strainTotal,
              note: `${formatNumber(data.overview.strainSample)} im geladenen Ausschnitt`,
              icon: FlaskConical,
              to: "/strains",
            },
            {
              label: "Clubs",
              value: data.overview.clubs,
              note: "Einträge in der Club-Datenbank",
              icon: UsersRound,
              to: "/clubs",
            },
            {
              label: "Events",
              value: data.overview.events,
              note: "Termine gesamt",
              icon: Database,
              to: "/events",
            },
            {
              label: "News",
              value: data.overview.news,
              note: "Einträge in der News-Quelle",
              icon: ClipboardList,
              to: "/news",
            },
            {
              label: "Forum-Threads",
              value: data.overview.threads,
              note: "Startdaten, keine echten Nutzer",
              icon: UsersRound,
              to: "/forum",
            },
            {
              label: "Zelte",
              value: data.overview.tents,
              note: "Demo-Zelte des Growers",
              icon: LayoutDashboard,
              to: "/app/zelte",
            },
            {
              label: "Tagebucheinträge",
              value: data.overview.growlogs,
              note: "Einträge in den Demo-Daten",
              icon: ClipboardList,
              to: "/app/tagebuch",
            },
            {
              label: "Bestellungen",
              value: data.orders.length,
              note: "keine Bestellungen in den Demo-Daten",
              icon: ShoppingBag,
              to: "/admin/bestellungen",
            },
          ];
          return (
            <>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Card key={item.label} className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs text-on-surface-variant">
                          {item.label}
                        </p>
                        <Icon
                          className="size-4 text-outline"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mono-nums mt-2.5 text-3xl text-on-surface">
                        <AnimatedNumber value={item.value} />
                      </p>
                      <p className="mt-2 border-t border-outline-variant/50 pt-2 text-[11px] leading-5 text-outline">
                        {item.note}
                      </p>
                    </Card>
                  );
                })}
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                <Card className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg text-on-surface">Datenstand</h2>
                      <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                        Jüngster Zeitstempel aus Messwerten, Sorten-Erfassung
                        und News.
                      </p>
                    </div>
                    <Database
                      className="size-4 text-outline"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mono-nums mt-4 text-lg text-on-surface">
                    {formatDateTime(data.overview.demoDataDate)}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      to="/admin/diagnose"
                      className={buttonClassName({
                        variant: "secondary",
                        size: "sm",
                      })}
                    >
                      <Stethoscope className="size-4" aria-hidden="true" />{" "}
                      Diagnose öffnen
                    </Link>
                    <Link
                      to="/admin/bestellungen"
                      className={buttonClassName({
                        variant: "ghost",
                        size: "sm",
                      })}
                    >
                      <ShoppingBag className="size-4" aria-hidden="true" />{" "}
                      Bestellungen
                    </Link>
                  </div>
                </Card>
                <Card className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg text-on-surface">Shop-Anfragen</h2>
                      <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                        Anfrage statt Kauf: Es gibt keine Zahlungsabwicklung.
                        Produktdaten sind Startdaten.
                      </p>
                    </div>
                    <ShoppingBag
                      className="size-4 text-outline"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mono-nums mt-4 text-lg text-on-surface">
                    {formatNumber(data.products.length)} Produkte
                  </p>
                  <p className="mt-1 text-xs text-outline">
                    Bestellungen: {formatNumber(data.orders.length)} in den
                    Demo-Daten
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      to="/shop"
                      className={buttonClassName({
                        variant: "secondary",
                        size: "sm",
                      })}
                    >
                      Shop ansehen
                    </Link>
                    <Link
                      to="/admin/bestellungen"
                      className={buttonClassName({
                        variant: "ghost",
                        size: "sm",
                      })}
                    >
                      Bestellungen prüfen{" "}
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </Card>
              </div>

              <Notice
                tone="warning"
                className="mt-5"
                title="Noch nicht verfügbar"
              >
                Fehlerberichte und Nutzerverwaltung sind als eigene Admin-Seiten
                erreichbar, aber noch nicht implementiert. Es werden keine
                Listen oder Zahlen vorgespielt.
              </Notice>
            </>
          );
        }}
      </DataState>
    </>
  );
}

export function AdminOrdersPage() {
  const orders = useApiResource(getAdminOrders, []);

  return (
    <>
      <AdminPageHeader
        eyebrow="Admin · Bestellungen"
        title="Anfragen, keine Zahlungen."
        description="Der Shop erzeugt unverbindliche Anfragen. In den Demo-Beispieldaten sind keine Bestellungen oder Anfragen enthalten."
        actions={
          <Badge tone="outline">
            {orders.data ? `${formatNumber(orders.data.length)} Einträge` : "…"}
          </Badge>
        }
      />
      <DataState
        status={orders.status}
        data={orders.data}
        error={orders.error}
        onRetry={orders.retry}
        isEmpty={(data) => data.length === 0}
        emptyTitle="Keine Bestellungen in den Demo-Daten"
        emptyDescription={
          <>
            Für den Demo-Modus wurde bewusst keine Bestellliste erfunden. Sobald
            die Live-API Bestellungen liefert, erscheinen sie hier als Tabelle.
            Ein Shop-Abschluss löst keine Zahlung aus.
          </>
        }
        loading={<SkeletonCard lines={5} />}
      >
        {(data) => (
          <>
            <Table
              caption="Bestellungen aus der Admin-API"
              headers={[
                "Bestellung",
                "Kunde",
                "Artikel",
                "Summe",
                "Status",
                "Zeitpunkt",
              ]}
              rows={data.map((order: AdminOrder) => [
                <span className="mono-nums text-on-surface">#{order.id}</span>,
                <span>
                  {textOrNone(order.customerName)}
                  <br />
                  <span className="text-xs text-outline">
                    {textOrNone(order.email)}
                  </span>
                </span>,
                <span>
                  {formatNumber(
                    order.items.reduce((sum, item) => sum + item.quantity, 0),
                  )}{" "}
                  Stück
                </span>,
                <span className="mono-nums">{formatEuro(order.total)}</span>,
                <Badge tone="outline">{textOrNone(order.status)}</Badge>,
                <span className="mono-nums text-xs">
                  {formatDateTime(order.timestamp)}
                </span>,
              ])}
            />
            <Notice tone="info" className="mt-4">
              Bearbeiten, Stornieren und Statuswechsel sind noch nicht
              verfügbar. Diese Ansicht ist in dieser Runde nur lesend.
            </Notice>
          </>
        )}
      </DataState>
    </>
  );
}

export function AdminDiagnosticsPage() {
  const diagnostics = useApiResource(getDiagnostics, []);

  return (
    <>
      <AdminPageHeader
        eyebrow="Admin · Diagnose"
        title="Datenverbindungen prüfen."
        description="Technische Abfragen an die aktiven Datenquellen. Zeiten sind gemessene Antwortzeiten; es werden keine Demo-Ersatzwerte gemeldet."
        actions={
          <Button
            size="sm"
            variant="secondary"
            icon={RefreshCw}
            onClick={diagnostics.retry}
          >
            Erneut prüfen
          </Button>
        }
      />
      <DataState
        status={diagnostics.status}
        data={diagnostics.data}
        error={diagnostics.error}
        onRetry={diagnostics.retry}
        isEmpty={(data) => data.checks.length === 0}
        emptyTitle="Keine Diagnoseprüfungen"
        emptyDescription="Es wurden keine Prüfungen konfiguriert."
        loading={<SkeletonCard lines={6} />}
      >
        {(data) => (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="p-4">
                <p className="text-xs text-on-surface-variant">Modus</p>
                <p className="mt-1 font-mono text-sm uppercase text-on-surface">
                  {data.mode}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-on-surface-variant">API-Basis</p>
                <p className="mt-1 break-all font-mono text-[11px] text-on-surface">
                  {data.apiBase}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-on-surface-variant">Prüfzeitpunkt</p>
                <p className="mono-nums mt-1 text-xs text-on-surface">
                  {formatDateTime(data.checkedAt)}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-on-surface-variant">Fehler</p>
                <p className="mono-nums mt-1 text-sm text-on-surface">
                  {formatNumber(
                    data.checks.filter((check) => check.status === "error")
                      .length,
                  )}{" "}
                  / {formatNumber(data.checks.length)}
                </p>
              </Card>
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
              <div className="min-w-0">
                <Table
                  caption="Antworten der Datenquellen"
                  headers={["Prüfung", "Status", "Antwortzeit", "Detail"]}
                  rows={data.checks.map((check) => [
                    <span className="font-medium text-on-surface">
                      {check.label}
                    </span>,
                    <Badge
                      tone={check.status === "ok" ? "accent" : "danger"}
                      icon={check.status === "ok" ? undefined : AlertCircle}
                    >
                      {check.status === "ok" ? "ok" : "Fehler"}
                    </Badge>,
                    <span className="mono-nums">
                      {formatNumber(check.durationMs)} ms
                    </span>,
                    <span className="break-words text-xs">{check.detail}</span>,
                  ])}
                />
              </div>
              <div className="min-w-0 space-y-3">
                <Card className="p-4">
                  <h2 className="text-sm font-semibold text-on-surface">
                    Datenquelle
                  </h2>
                  <p className="mt-2 break-all font-mono text-[10px] leading-5 text-on-surface-variant">
                    {data.source}
                  </p>
                  {IS_DEMO ? (
                    <p className="mt-2 text-[11px] leading-5 text-outline">
                      Demo-Modus: Beispieldateien, keine Schreibzugriffe.
                    </p>
                  ) : null}
                </Card>
                <Notice tone="info" title="Demo-Grenzen">
                  Fehlerberichte und Nutzerverwaltung sind noch nicht verfügbar.
                  Bestellungen liegen in den Beispieldaten nicht vor.
                </Notice>
                <Card className="p-4">
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-on-surface">
                    <ShieldAlert
                      className="size-4 text-outline"
                      aria-hidden="true"
                    />{" "}
                    Keine Geheimnisse
                  </h2>
                  <p className="mt-2 text-[11px] leading-5 text-outline">
                    Tokens und Zugangsdaten werden hier nicht angezeigt oder
                    protokolliert.
                  </p>
                </Card>
              </div>
            </div>
          </>
        )}
      </DataState>
    </>
  );
}

function UnavailableAdminPage({
  title,
  eyebrow,
  description,
}: {
  title: string;
  eyebrow: string;
  description: string;
}) {
  return (
    <>
      <AdminPageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={<Badge tone="offline">Noch nicht verfügbar</Badge>}
      />
      <Card className="p-6">
        <div className="flex items-start gap-3">
          <ShieldAlert
            className="mt-0.5 size-5 shrink-0 text-outline"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-xl text-on-surface">Noch nicht verfügbar</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-on-surface-variant">
              Dieser Adminbereich ist in dieser Runde nur als Einstieg
              vorhanden. Es gibt noch keine Daten oder Aktionen. Deshalb werden
              weder leere Listen noch Beispielzahlen vorgetäuscht.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/admin"
                className={buttonClassName({ variant: "secondary" })}
              >
                Zur Übersicht
              </Link>
              <Link
                to="/support"
                className={buttonClassName({ variant: "ghost" })}
              >
                Zum Support
              </Link>
            </div>
          </div>
        </div>
      </Card>
    </>
  );
}

export function AdminErrorReportsPage() {
  return (
    <UnavailableAdminPage
      eyebrow="Admin · Fehlerberichte"
      title="Fehlerberichte"
      description="Sammelstelle für gemeldete Fehler. Die Ansicht ist in dieser Runde nicht implementiert."
    />
  );
}

export function AdminUsersPage() {
  return (
    <UnavailableAdminPage
      eyebrow="Admin · Nutzer"
      title="Nutzer"
      description="Konten, Rollen und Sitzungen. Die Ansicht ist in dieser Runde nicht implementiert."
    />
  );
}

export function AdminNotFound() {
  return (
    <UnavailableAdminPage
      eyebrow="Admin · 404"
      title="Unbekannter Adminbereich"
      description="Diese Admin-Route existiert nicht."
    />
  );
}
