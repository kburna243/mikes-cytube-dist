import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  CirclePlus,
  Download,
  FileWarning,
  FlaskConical,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  PackageCheck,
  Send,
  Shield,
  ShieldCheck,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import { config } from "@/config";
import { getShopProducts, submitShopInquiry } from "@/api/shop";
import { submitSupportRequest } from "@/api/support";
import { useApiResource } from "@/api/useApiResource";
import { loginDemo, loginLive, logout, useSession } from "@/api/session";
import { IS_DEMO } from "@/api/mode";
import { ApiError } from "@/api/client";
import {
  Badge,
  Button,
  Card,
  Container,
  DataState,
  Field,
  Input,
  Notice,
  PageHeader,
  Select,
  SkeletonCard,
  Textarea,
  buttonClassName,
} from "@/design";
import { imageUrl } from "@/shared/imagery";
import { formatEuro, formatNumber, textOrNone } from "@/shared/format";
import type { ShopProduct } from "@/api/types";

function ProductCard({
  product,
  selected,
  onToggle,
}: {
  product: ShopProduct;
  selected: boolean;
  onToggle: () => void;
}) {
  const features = product.features
    ? product.features
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];
  return (
    <Card as="article" className="flex flex-col p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone="outline">{textOrNone(product.category)}</Badge>
        <span className="mono-nums text-[10px] text-outline">
          #{product.id}
        </span>
      </div>
      <h2 className="mt-2.5 text-lg leading-6 text-on-surface">
        {product.name}
      </h2>
      <p className="mt-2 text-sm leading-6 text-on-surface-variant">
        {textOrNone(product.description)}
      </p>
      {features.length > 0 ? (
        <ul className="mt-3 space-y-1.5">
          {features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-1.5 text-xs leading-5 text-on-surface-variant"
            >
              <Check
                className="mt-0.5 size-3.5 shrink-0 text-outline"
                aria-hidden="true"
              />
              {feature}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-xs text-on-surface-variant">
          Merkmale: keine Angabe
        </p>
      )}
      <div className="mt-auto flex items-end justify-between gap-3 border-t border-outline-variant/50 pt-3">
        <div>
          <p className="mono-nums text-lg text-on-surface">
            {formatEuro(product.price)}
          </p>
          <p className="mt-0.5 text-[11px] text-outline">
            Bestand:{" "}
            {product.stock === null
              ? "keine Angabe"
              : formatNumber(product.stock)}
          </p>
        </div>
        <Button
          size="sm"
          variant={selected ? "primary" : "secondary"}
          icon={selected ? Check : CirclePlus}
          aria-pressed={selected}
          onClick={onToggle}
        >
          {selected ? "In Anfrage" : "Anfragen"}
        </Button>
      </div>
    </Card>
  );
}

function InquiryForm({ selected }: { selected: ShopProduct[] }) {
  const navigate = useNavigate();
  const session = useSession();
  const [name, setName] = useState(session?.user.display_name ?? "");
  const [email, setEmail] = useState(session?.user.email ?? "");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (selected.length === 0) {
    return (
      <Card className="p-5">
        <ShoppingBag className="size-5 text-outline" aria-hidden="true" />
        <h2 className="mt-3 text-lg text-on-surface">
          Noch keine Artikel gewählt
        </h2>
        <p className="mt-1 text-sm leading-6 text-on-surface-variant">
          Wähle links Artikel aus. Die Schaltfläche bereitet eine Anfrage vor –
          keine Kasse, keine Zahlung.
        </p>
      </Card>
    );
  }

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    setSuccess(false);
    try {
      await submitShopInquiry({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        productIds: selected.map((product) => product.id),
      });
      setSuccess(true);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Die Anfrage konnte nicht übermittelt werden.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-outline">
            Anfrage
          </p>
          <h2 className="mt-1 text-xl text-on-surface">
            {selected.length} Artikel
          </h2>
        </div>
        <PackageCheck className="size-5 text-outline" aria-hidden="true" />
      </div>
      <ul className="mt-3 space-y-1 border-y border-outline-variant/50 py-3 text-xs text-on-surface-variant">
        {selected.map((product) => (
          <li key={product.id} className="flex justify-between gap-3">
            <span className="min-w-0">{product.name}</span>
            <span className="mono-nums shrink-0 text-on-surface">
              {formatEuro(product.price)}
            </span>
          </li>
        ))}
      </ul>
      <form className="mt-4 space-y-3" onSubmit={submit}>
        <Field label="Name" htmlFor="inquiry-name" required>
          <Input
            id="inquiry-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            autoComplete="name"
          />
        </Field>
        <Field label="E-Mail" htmlFor="inquiry-email" required>
          <Input
            id="inquiry-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
          />
        </Field>
        <Field
          label="Nachricht"
          htmlFor="inquiry-message"
          hint="Keine sensiblen Daten eintragen."
        >
          <Textarea
            id="inquiry-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Frage zu Verfügbarkeit, Lieferung oder Produkt"
          />
        </Field>
        {error ? (
          <Notice tone="danger" title="Anfrage nicht gesendet">
            {error}
            <button
              type="button"
              onClick={() => navigate("/support")}
              className="mt-2 inline-flex min-h-11 items-center text-xs font-medium text-on-surface underline"
            >
              Zum Support
            </button>
          </Notice>
        ) : null}
        {success ? (
          <Notice tone="success" title="Anfrage übermittelt">
            Die Anfrage wurde an die API gesendet. Es wurde keine Zahlung
            ausgelöst.
          </Notice>
        ) : null}
        <Button
          type="submit"
          className="w-full"
          icon={Send}
          loading={pending}
          disabled={!name.trim() || !email.trim()}
        >
          Anfrage senden
        </Button>
        <p className="text-[11px] leading-5 text-outline">
          Keine Zahlung, keine Bestellung im Warenkorb.{" "}
          {IS_DEMO
            ? "Im Demo-Modus wird nichts übertragen."
            : "Der Versand läuft über die API."}
        </p>
      </form>
    </Card>
  );
}

export function ShopPage() {
  const products = useApiResource(getShopProducts, []);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  return (
    <Container>
      <PageHeader
        eyebrow="Shop"
        image={imageUrl("shop-zubehoer")}
        title="Ausrüstung anfragen, nicht bestellen."
        description="Produkte aus den Startdaten. Es gibt keine Kasse und keine Zahlung: Du bereitest eine unverbindliche Anfrage vor."
        actions={<Badge tone="outline">Anfrage · keine Zahlung</Badge>}
      />
      <Notice tone="info" className="mt-5" title="Anfrage statt Kauf">
        Preise und Bestände sind Startdaten und keine Kaufzusage. Anfragen
        werden in dieser Demo nicht übertragen. Bitte prüfe Produkt- und
        Rechtsangaben direkt beim Anbieter.
      </Notice>

      <div className="mt-5">
        <DataState
          status={products.status}
          data={products.data}
          error={products.error}
          onRetry={products.retry}
          isEmpty={(data) => data.length === 0}
          emptyTitle="Keine Produkte"
          emptyDescription="Der Shop enthält in den geladenen Startdaten keine Produkte."
          emptyAction={
            <Button variant="secondary" onClick={products.retry}>
              Erneut versuchen
            </Button>
          }
          loading={
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
              <div className="grid gap-3 sm:grid-cols-2">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
              <SkeletonCard />
            </div>
          }
        >
          {(items) => {
            const selected = items.filter((product) =>
              selectedIds.includes(product.id),
            );
            return (
              <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
                <ul className="grid list-none gap-3 sm:grid-cols-2">
                  {items.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      selected={selectedIds.includes(product.id)}
                      onToggle={() =>
                        setSelectedIds((current) =>
                          current.includes(product.id)
                            ? current.filter((id) => id !== product.id)
                            : [...current, product.id],
                        )
                      }
                    />
                  ))}
                </ul>
                <div className="lg:sticky lg:top-4">
                  <InquiryForm selected={selected} />
                </div>
              </div>
            );
          }}
        </DataState>
      </div>
    </Container>
  );
}

export function DownloadPage() {
  return (
    <Container size="narrow">
      <PageHeader
        eyebrow="Apps"
        image={imageUrl("sensor")}
        title="TeleGrow für unterwegs."
        description="Die Grower-App ist als responsive Web-App nutzbar. Native Pakete sind noch nicht veröffentlicht; wir nennen keinen Termin, den wir nicht belegen können."
      />
      <div className="mt-6 space-y-3">
        {config.downloads.map((item) => (
          <Card
            key={item.id}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
          >
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-outline-variant bg-surface-container">
                <Download
                  className="size-4 text-on-surface-variant"
                  aria-hidden="true"
                />
              </span>
              <div>
                <h2 className="text-lg text-on-surface">{item.name}</h2>
                <p className="mt-0.5 text-sm text-on-surface-variant">
                  {item.detail}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:flex-col sm:items-end">
              <Badge tone="outline">{item.status}</Badge>
              {item.url ? (
                <a
                  href={item.url}
                  className={buttonClassName({
                    variant: "secondary",
                    size: "sm",
                  })}
                >
                  Herunterladen
                </a>
              ) : (
                <span className="inline-flex min-h-11 items-center text-xs text-outline">
                  Download nicht verfügbar
                </span>
              )}
            </div>
          </Card>
        ))}
      </div>
      <Card className="mt-5 border-secondary/30 bg-surface-container p-5">
        <h2 className="text-xl text-on-surface">Web-App jetzt nutzen</h2>
        <p className="mt-1 text-sm leading-6 text-on-surface-variant">
          Die Grower-App läuft im Browser mit unterer Navigation auf dem Handy
          und Seitenleiste ab 1024 px.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/app" className={buttonClassName({ variant: "primary" })}>
            <LayoutDashboard className="size-4" aria-hidden="true" /> Grower-App
            öffnen
          </Link>
          <Link
            to="/support"
            className={buttonClassName({ variant: "secondary" })}
          >
            Fragen zur Veröffentlichung
          </Link>
        </div>
      </Card>
      <Notice
        tone="info"
        className="mt-5"
        title="Keine automatischen Installationen"
      >
        TeleGrow lädt keine unbekannten Pakete nach. Native Builds werden erst
        verlinkt, wenn sie tatsächlich verfügbar sind.
      </Notice>
    </Container>
  );
}

export function SupportPage() {
  const session = useSession();
  const [category, setCategory] = useState("App");
  const [email, setEmail] = useState(session?.user.email ?? "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    setSuccess(false);
    try {
      await submitSupportRequest({
        category,
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSuccess(true);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Das Formular konnte nicht gesendet werden.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <Container size="narrow">
      <PageHeader
        eyebrow="Support"
        title="Problem beschreiben, ohne Umwege."
        description="Das Formular ist für Fragen zu App, Anbau, Daten und Shop vorgesehen. Fehlerberichte werden nach dem Versand nicht automatisch bestätigt."
      />
      <div className="mt-6 grid gap-4">
        {error ? (
          <Notice tone="danger" title="Versand nicht verfügbar">
            {error}
          </Notice>
        ) : null}
        {success ? (
          <Notice tone="success" title="Anfrage übermittelt">
            Deine Nachricht wurde an die Support-API gesendet.
          </Notice>
        ) : null}
        <Card className="p-4 sm:p-5">
          <form className="space-y-4" onSubmit={submit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Kategorie" htmlFor="support-category" required>
                <Select
                  id="support-category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  required
                >
                  <option value="App">Grower-App</option>
                  <option value="Shop">Shop & Anfrage</option>
                  <option value="Daten">Daten & Quellen</option>
                  <option value="Anbau">Anbau</option>
                  <option value="General">Allgemein</option>
                </Select>
              </Field>
              <Field
                label="E-Mail"
                htmlFor="support-email"
                required
                hint="Antwortadresse; wird nicht veröffentlicht."
              >
                <Input
                  id="support-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  autoComplete="email"
                />
              </Field>
            </div>
            <Field label="Betreff" htmlFor="support-subject" required>
              <Input
                id="support-subject"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                required
                maxLength={160}
              />
            </Field>
            <Field
              label="Nachricht"
              htmlFor="support-message"
              required
              hint="Bitte keine Passwörter oder sensiblen Gesundheitsdaten eintragen."
            >
              <Textarea
                id="support-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                required
                minLength={10}
                maxLength={4000}
                placeholder="Was ist passiert? Welche Seite, welcher Schritt?"
              />
            </Field>
            <Button
              type="submit"
              icon={Send}
              loading={pending}
              disabled={
                !email.trim() || !subject.trim() || message.trim().length < 10
              }
            >
              Formular senden
            </Button>
            <p className="text-[11px] leading-5 text-outline">
              {IS_DEMO
                ? "Demo-Modus: Das Formular überträgt und speichert nichts. Die Rückmeldung erscheint direkt hier."
                : "Die Übermittlung erfolgt an die Support-API. Eine Bearbeitungszeit ist nicht garantiert."}
            </p>
          </form>
        </Card>
        <div className="grid gap-3 sm:grid-cols-2">
          <Card className="p-4">
            <FileWarning className="size-4 text-outline" aria-hidden="true" />
            <h2 className="mt-2 text-base text-on-surface">Fehlerbericht</h2>
            <p className="mt-1 text-sm leading-6 text-on-surface-variant">
              Nenne Url, Uhrzeit und eine kurze Reproduktion. Screenshots nur
              ohne personenbezogene Daten.
            </p>
          </Card>
          <Card className="p-4">
            <ShieldCheck className="size-4 text-outline" aria-hidden="true" />
            <h2 className="mt-2 text-base text-on-surface">Recht & Quellen</h2>
            <p className="mt-1 text-sm leading-6 text-on-surface-variant">
              Für Korrekturen an Sorten- oder Club-Daten nutze die Kategorie
              „Daten & Quellen“ mit der Quell-URL.
            </p>
          </Card>
        </div>
      </div>
    </Container>
  );
}

export function LoginPage() {
  const session = useSession();
  const navigate = useNavigate();
  const [pendingRole, setPendingRole] = useState<"user" | "admin" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastRole, setLastRole] = useState<"user" | "admin" | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const runDemoLogin = async (role: "user" | "admin") => {
    setPendingRole(role);
    setLastRole(role);
    setError(null);
    try {
      await loginDemo(role);
      navigate(role === "admin" ? "/admin" : "/app");
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Die Demo-Anmeldung ist fehlgeschlagen.",
      );
    } finally {
      setPendingRole(null);
    }
  };

  const runLiveLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setPendingRole("user");
    try {
      const next = await loginLive(email.trim(), password);
      navigate(next.user.role === "admin" ? "/admin" : "/app");
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Die Anmeldung ist fehlgeschlagen.",
      );
    } finally {
      setPendingRole(null);
    }
  };

  if (session) {
    return (
      <Container size="narrow">
        <PageHeader
          eyebrow="Konto"
          title="Du bist angemeldet."
          description={`${session.user.display_name} · ${session.user.email} · Rolle ${session.user.role}.`}
          actions={
            <Button
              variant="secondary"
              icon={LogOut}
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              Abmelden
            </Button>
          }
        />
        <Card className="mt-6 p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-secondary" aria-hidden="true" />
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-secondary">
              {session.mode === "demo" ? "Demo-Konto" : "Live-Konto"}
            </p>
          </div>
          <h2 className="mt-2 text-xl text-on-surface">Zum Arbeitsbereich</h2>
          <p className="mt-1 text-sm leading-6 text-on-surface-variant">
            Die Grower-App zeigt Zelte, Messwerte, Klima und Tagebuch. Der
            Adminbereich ist nur für die Rolle „admin“ sichtbar.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/app" className={buttonClassName({ variant: "primary" })}>
              <LayoutDashboard className="size-4" aria-hidden="true" />{" "}
              Grower-App
            </Link>
            {session.user.role === "admin" ? (
              <Link
                to="/admin"
                className={buttonClassName({ variant: "secondary" })}
              >
                <Shield className="size-4" aria-hidden="true" /> Adminbereich
              </Link>
            ) : null}
          </div>
        </Card>
      </Container>
    );
  }

  return (
    <Container size="narrow">
      <PageHeader
        eyebrow="Anmelden"
        image={imageUrl("zelt")}
        title={IS_DEMO ? "Wähle deinen Demo-Zugang." : "Anmelden"}
        description={
          IS_DEMO
            ? "Im Demo-Modus gibt es zwei vorbereitete Konten. Es wird kein Passwort benötigt; die Sitzung bleibt lokal in diesem Browser."
            : "Die Anmeldung läuft über die API. Ohne gültige Sitzung gibt es keinen Zugriff auf App oder Admin."
        }
      />
      {error ? (
        <Notice tone="danger" className="mt-5" title="Anmeldung fehlgeschlagen">
          {error}
          {IS_DEMO && lastRole ? (
            <Button
              className="mt-3"
              size="sm"
              variant="secondary"
              onClick={() => runDemoLogin(lastRole)}
              loading={pendingRole === lastRole}
            >
              Erneut versuchen
            </Button>
          ) : null}
        </Notice>
      ) : null}

      {IS_DEMO ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Card className="flex flex-col p-5">
            <div className="flex size-10 items-center justify-center rounded-lg border border-outline-variant bg-surface-container">
              <UserRound
                className="size-5 text-on-surface-variant"
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-3 text-xl text-on-surface">Als Grower</h2>
            <p className="mt-1 text-sm leading-6 text-on-surface-variant">
              Zelt-Hub, Messwerte, Klimaverlauf, Tagebuch und Konto. Rolle{" "}
              <span className="font-mono">user</span>.
            </p>
            <Button
              className="mt-auto w-full"
              icon={ArrowRight}
              onClick={() => runDemoLogin("user")}
              loading={pendingRole === "user"}
              disabled={pendingRole !== null && pendingRole !== "user"}
            >
              als Grower anmelden
            </Button>
          </Card>
          <Card className="flex flex-col p-5">
            <div className="flex size-10 items-center justify-center rounded-lg border border-outline-variant bg-surface-container">
              <Shield
                className="size-5 text-on-surface-variant"
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-3 text-xl text-on-surface">Als Admin</h2>
            <p className="mt-1 text-sm leading-6 text-on-surface-variant">
              Übersicht, Bestellungen, Diagnose und die noch nicht verfügbaren
              Nutzerbereiche. Rolle <span className="font-mono">admin</span>.
            </p>
            <Button
              className="mt-auto w-full"
              variant="secondary"
              icon={ArrowRight}
              onClick={() => runDemoLogin("admin")}
              loading={pendingRole === "admin"}
              disabled={pendingRole !== null && pendingRole !== "admin"}
            >
              als Admin anmelden
            </Button>
          </Card>
        </div>
      ) : (
        <Card className="mt-5 p-5">
          <form className="space-y-4" onSubmit={runLiveLogin}>
            <Field label="E-Mail" htmlFor="login-email" required>
              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
              />
            </Field>
            <Field label="Passwort" htmlFor="login-password" required>
              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoComplete="current-password"
              />
            </Field>
            <Button
              type="submit"
              icon={LockKeyhole}
              loading={pendingRole === "user"}
            >
              Anmelden
            </Button>
          </form>
        </Card>
      )}

      <Notice tone="info" className="mt-5" title="Demo-Anmeldung">
        <span className="flex items-start gap-2">
          <FlaskConical
            className="mt-0.5 size-3.5 shrink-0"
            aria-hidden="true"
          />
          Die Konten stammen aus den Beispieldateien demo-user.json und
          demo-admin.json. Die Rolle wird aus den geladenen Daten gelesen, nicht
          aus deiner E-Mail-Adresse.
        </span>
      </Notice>
    </Container>
  );
}

export function ImprintPage() {
  return (
    <Container size="narrow">
      <PageHeader
        eyebrow="Rechtliches"
        title="Impressum"
        description="Pflichtangaben zum Anbieter. In dieser Demo-Fassung liegen die vollständigen Anbieterdaten noch nicht vor."
      />
      <div className="prose-invert mt-6 space-y-5 text-sm leading-7 text-on-surface-variant">
        <section>
          <h2 className="text-lg text-on-surface">Angaben gemäß § 5 DDG</h2>
          <p className="mt-2">
            Die Anbieterkennzeichnung wird vom Betreiber der Plattform
            geliefert. Es werden hier bewusst keine Namen, Anschriften oder
            Kontaktdaten erfunden. Bis zur Freigabe enthält das Impressum keine
            vollständigen Angaben.
          </p>
        </section>
        <section>
          <h2 className="text-lg text-on-surface">
            Redaktionelle Inhalte & Quellen
          </h2>
          <p className="mt-2">
            Sorten-, Club-, Event-, News- und Linkdaten stammen aus den in den
            Datensätzen ausgewiesenen Quellen. Der jeweilige Stand ist am
            Datensatz vermerkt. Für externe Inhalte ist der jeweilige Anbieter
            verantwortlich.
          </p>
        </section>
        <section>
          <h2 className="text-lg text-on-surface">Kontakt</h2>
          <p className="mt-2">
            Rückmeldungen können über das Support-Formular eingereicht werden.
            Der Versand ist in dieser Demo nicht verfügbar; es werden keine
            Nachrichten übertragen.
          </p>
          <Link
            to="/support"
            className={buttonClassName({
              variant: "secondary",
              className: "mt-3",
            })}
          >
            Zum Support
          </Link>
        </section>
        <Notice tone="warning">
          Diese Demo-Fassung ersetzt kein vollständiges Impressum. Vor einer
          Veröffentlichung müssen die Anbieterdaten ergänzt werden.
        </Notice>
      </div>
    </Container>
  );
}

export function PrivacyPage() {
  return (
    <Container size="narrow">
      <PageHeader
        eyebrow="Rechtliches"
        title="Datenschutz"
        description="Was diese Anwendung im Browser speichert, welche Anfragen sie stellt und was sie ausdrücklich nicht tut."
      />
      <div className="mt-6 space-y-5 text-sm leading-7 text-on-surface-variant">
        <section>
          <h2 className="text-lg text-on-surface">
            Keine Tracker und keine externen Schriften
          </h2>
          <p className="mt-2">
            TeleGrow setzt keine Analyse-, Werbe- oder Trackingdienste ein.
            Schriften werden über lokal gebündelte Fontsource-Pakete geladen. Es
            gibt keinen Google-Fonts-Aufruf, keine KI-Schnittstelle im Browser
            und keine eingebetteten Karten. Die Deutschlandkarte wird als eigene
            SVG-Grafik im Browser gezeichnet.
          </p>
        </section>
        <section>
          <h2 className="text-lg text-on-surface">Lokale Speicherung</h2>
          <p className="mt-2">
            Folgende Angaben können im lokalen Speicher deines Browsers liegen:
            die Altersbestätigung, die Demo-Sitzung (Name, E-Mail, Rolle), die
            IDs ausgewählter Vergleichssorten, selbst angelegte Infusionen und
            ein optionales Live-Token. Diese Werte werden nicht an
            TeleGrow-Server übertragen, solange die jeweilige Funktion nichts
            anderes anzeigt.
          </p>
        </section>
        <section>
          <h2 className="text-lg text-on-surface">Netzwerkverbindungen</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              Im Demo-Modus: Beispieldaten werden von{" "}
              <span className="font-mono text-xs">
                raw.githubusercontent.com
              </span>{" "}
              geladen.
            </li>
            <li>
              Im Live-Modus ist kein Backend verbunden. Die Freigabe beschränkt
              Netzwerkanfragen auf raw.githubusercontent.com; andere API-Ziele
              werden vor der Anfrage abgewiesen.
            </li>
            <li>
              Beim Abruf der Beispieldaten erhält der GitHub-Raw-Host technisch
              deine IP-Adresse. Nutzereingaben werden nicht übertragen.
            </li>
            <li>
              Externe Quellen werden erst geöffnet, wenn du einen Quellenlink
              anklickst. Bilder aus externen Datenquellen werden nicht
              automatisch geladen.
            </li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg text-on-surface">Deine Rechte</h2>
          <p className="mt-2">
            Da diese Demo keine Konten auf einem Server anlegt, entstehen dort
            keine personenbezogenen Daten. Lokale Speicherstände kannst du
            jederzeit über die Browser-Einstellungen löschen. Für die
            veröffentlichte Fassung muss der Betreiber vollständige
            Datenschutzinformationen und Verantwortlichkeit bereitstellen.
          </p>
        </section>
        <Notice tone="info">
          Stand: 29.11.2026 · Demo-Fassung. Die Datenschutzerklärung ist noch
          nicht abschließend rechtlich geprüft.
        </Notice>
      </div>
    </Container>
  );
}

export function NotFoundPage() {
  return (
    <Container size="narrow">
      <PageHeader
        eyebrow="404"
        title="Diese Seite gibt es nicht."
        description="Der Pfad gehört zu keiner Ansicht von TeleGrow."
      />
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link to="/" className={buttonClassName({ variant: "primary" })}>
          Zur Startseite
        </Link>
        <Link
          to="/strains"
          className={buttonClassName({ variant: "secondary" })}
        >
          Zur Sorten-Datenbank
        </Link>
      </div>
    </Container>
  );
}
