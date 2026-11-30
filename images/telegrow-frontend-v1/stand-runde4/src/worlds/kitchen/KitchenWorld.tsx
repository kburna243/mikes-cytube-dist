import { useMemo, useState } from "react";
import { Link, NavLink, Outlet, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Beaker,
  Clock3,
  Droplets,
  FlaskConical,
  Info,
  LockKeyhole,
  Plus,
  ShieldAlert,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import {
  addInfusion,
  categoryLabel,
  deleteInfusion,
  difficultyLabel,
  getInfusions,
  getRecipe,
  getRecipes,
  SOLVENT_LABELS,
} from "@/api/kitchen";
import { useApiResource } from "@/api/useApiResource";
import {
  hasKitchenNoticeConsent,
  setKitchenNoticeConsent,
} from "@/api/preferences";
import { ApiError } from "@/api/client";
import {
  Badge,
  Button,
  Card,
  Container,
  DataState,
  EmptyState,
  Field,
  Input,
  Modal,
  Notice,
  PageHeader,
  Select,
  SkeletonCard,
  Tabs,
  buttonClassName,
} from "@/design";
import { imageUrl } from "@/shared/imagery";
import { BrandMark } from "@/shared/Brand";
import { Footer } from "@/shared/Footer";
import { formatDate, formatDecimal, formatNumber } from "@/shared/format";
import { DosageCalculator } from "@/worlds/kitchen/DosageCalculator";
import type { Recipe, UserInfusion } from "@/api/types";

function formatMinutes(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes < 0) return "keine Angabe";
  if (minutes < 60) return `${formatNumber(minutes)} Min.`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0
    ? `${formatNumber(hours)} Std.`
    : `${formatNumber(hours)} Std. ${formatNumber(rest)} Min.`;
}

function timerLabel(
  timer: NonNullable<Recipe["steps"][number]["timer"]>,
): string {
  const units =
    timer.unit === "minutes"
      ? "Min."
      : timer.unit === "seconds"
        ? "Sek."
        : "Std.";
  return `${formatNumber(timer.duration)} ${units}`;
}

export function KitchenLayout() {
  const [noticeOpen, setNoticeOpen] = useState(
    () => !hasKitchenNoticeConsent(),
  );

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-md bg-secondary px-4 py-3 font-medium text-on-secondary focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Zum Inhalt springen
      </a>
      <header className="border-b border-outline-variant/70 bg-background">
        <Container className="flex min-h-[64px] flex-wrap items-center justify-between gap-3 py-2">
          <div className="flex items-center gap-3">
            <BrandMark />
            <span className="rounded-md border border-secondary/30 bg-secondary/5 px-2 py-1 font-mono text-[10px] font-medium uppercase tracking-wide text-secondary">
              Kitchen
            </span>
          </div>
          <nav
            aria-label="Kitchen-Navigation"
            className="flex items-center gap-1 overflow-x-auto scrollbar-thin"
          >
            <NavLink
              to="/kitchen"
              end
              className={({ isActive }) =>
                `inline-flex min-h-11 items-center rounded-md px-2.5 text-sm ${isActive ? "text-secondary" : "text-on-surface-variant hover:text-on-surface"}`
              }
            >
              Kitchen
            </NavLink>
            <NavLink
              to="/wissen"
              className="inline-flex min-h-11 items-center rounded-md px-2.5 text-sm text-on-surface-variant hover:text-on-surface"
            >
              Wissen
            </NavLink>
            <NavLink
              to="/strains"
              className="inline-flex min-h-11 items-center rounded-md px-2.5 text-sm text-on-surface-variant hover:text-on-surface"
            >
              Sorten
            </NavLink>
            <Link
              to="/login"
              className={buttonClassName({ variant: "secondary", size: "sm" })}
            >
              <LockKeyhole className="size-4" aria-hidden="true" /> Anmelden
            </Link>
          </nav>
        </Container>
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer compact />

      <Modal
        open={noticeOpen}
        onClose={() => setNoticeOpen(false)}
        title="Rechtlicher Hinweis & Sicherheit"
        description="Bitte lies diesen Hinweis, bevor du Rezepte oder den Dosierungsrechner verwendest."
        footer={
          <>
            <button
              type="button"
              onClick={() => setNoticeOpen(false)}
              className="inline-flex min-h-11 items-center justify-center rounded-lg px-3 text-sm text-on-surface-variant hover:text-on-surface"
            >
              Schließen
            </button>
            <Button
              onClick={() => {
                setKitchenNoticeConsent(true);
                setNoticeOpen(false);
              }}
            >
              Verstanden
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm leading-6 text-on-surface-variant">
          <p>
            THC-haltige Lebensmittel sind nicht für Kinder, Jugendliche,
            schwangere oder stillende Personen bestimmt. Selbst hergestellte
            Produkte sind nicht amtlich auf ihren THC-Gehalt geprüft.
          </p>
          <p>
            Der Rechner liefert eine Schätzung aus deinen Angaben. Er ist keine
            medizinische Dosierungsempfehlung und ersetzt keine Messung. Die
            Wirkung kann verzögert eintreten.
          </p>
          <p>
            Bewahre Produkte gekennzeichnet und außerhalb der Reichweite von
            Kindern auf. Informiere dich über die aktuelle Rechtslage in deinem
            Bundesland.
          </p>
          <p className="rounded-lg border border-outline-variant/60 bg-surface-container p-3 text-xs leading-5">
            TeleGrow bewirbt keinen Konsum und gibt keine Heilversprechen. Der
            Zugang zur Kitchen ist an die Altersbestätigung ab 18 gebunden.
          </p>
        </div>
      </Modal>
    </div>
  );
}

function InfusionPanel() {
  const [infusions, setInfusions] = useState<UserInfusion[]>(() =>
    getInfusions(),
  );
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [solvent, setSolvent] =
    useState<UserInfusion["solventType"]>("mct_oil");
  const [weight, setWeight] = useState("");
  const [thc, setThc] = useState("");
  const [solventMl, setSolventMl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deletingError, setDeletingError] = useState<string | null>(null);

  const resetForm = () => {
    setName("");
    setSolvent("mct_oil");
    setWeight("");
    setThc("");
    setSolventMl("");
    setError(null);
  };

  const save = () => {
    setError(null);
    try {
      addInfusion({
        name,
        solventType: solvent,
        weightG: Number(weight.replace(",", ".")),
        thcPercent: Number(thc.replace(",", ".")),
        solventAmountMl: Number(solventMl.replace(",", ".")),
      });
      setInfusions(getInfusions());
      setOpen(false);
      resetForm();
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Die Infusion konnte nicht gespeichert werden.",
      );
    }
  };

  const remove = (id: string) => {
    setDeletingError(null);
    try {
      deleteInfusion(id);
      setInfusions(getInfusions());
    } catch {
      setDeletingError("Die Infusion konnte nicht gelöscht werden.");
    }
  };

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-secondary">
            Eigene Infusionen
          </p>
          <h2 className="mt-1 text-xl text-on-surface">Deine Ausgangsbasis</h2>
          <p className="mt-1 text-sm leading-6 text-on-surface-variant">
            Dokumentiere Fett und THC-Anteil deiner Infusion. Die Werte bleiben
            lokal in diesem Browser.
          </p>
        </div>
        <Droplets className="size-5 shrink-0 text-outline" aria-hidden="true" />
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-outline-variant/60 bg-surface-container p-3">
        <p className="font-mono text-[10px] leading-5 text-outline">
          Gespeichert: {formatNumber(infusions.length)}{" "}
          {infusions.length === 1 ? "Infusion" : "Infusionen"}
        </p>
        <Button
          size="sm"
          icon={Plus}
          onClick={() => {
            resetForm();
            setOpen(true);
          }}
        >
          Neue Infusion
        </Button>
      </div>

      {deletingError ? (
        <p role="alert" className="mt-2 text-xs text-status-danger">
          {deletingError}
        </p>
      ) : null}

      {infusions.length === 0 ? (
        <div className="mt-3 rounded-lg border border-dashed border-outline-variant p-4">
          <Beaker className="size-4 text-outline" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-on-surface">
            Noch keine eigene Infusion
          </p>
          <p className="mt-1 text-xs leading-5 text-on-surface-variant">
            Lege eine Infusion an, um sie hier zu dokumentieren. Fehlende
            Angaben werden nicht geschätzt.
          </p>
        </div>
      ) : (
        <ul className="mt-3 list-none space-y-2">
          {infusions.map((infusion) => (
            <li
              key={infusion.id}
              className="rounded-lg border border-outline-variant/60 bg-surface-container p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="break-words text-sm font-medium text-on-surface">
                    {infusion.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-outline">
                    {SOLVENT_LABELS[infusion.solventType]} ·{" "}
                    {formatDecimal(infusion.weightG, 1)} g · angelegt{" "}
                    {formatDate(infusion.createdAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(infusion.id)}
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-on-surface-variant hover:bg-surface-container-high hover:text-status-danger"
                  aria-label={`${infusion.name} löschen`}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-outline-variant/40 pt-2 text-[11px]">
                <p>
                  <span className="text-outline">Gesamt: </span>
                  <span className="mono-nums text-on-surface">
                    {formatDecimal(infusion.totalThcMg, 1)} mg THC
                  </span>
                </p>
                <p>
                  <span className="text-outline">Je ml: </span>
                  <span className="mono-nums text-on-surface">
                    {formatDecimal(infusion.thcPerMlMg, 3)} mg
                  </span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 text-[10px] leading-5 text-outline">
        Berechnung mit Decarboxylierung 0,75 und Extraktion 0,93. Keine amtliche
        Analyse, keine Dosisempfehlung.
      </p>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Neue Infusion"
        description="Alle Angaben sind Schätzungen aus deiner Dokumentation."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Abbrechen
            </Button>
            <Button type="submit" form="infusion-form" icon={Plus}>
              Speichern
            </Button>
          </>
        }
      >
        <form
          id="infusion-form"
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <Field label="Name der Infusion" htmlFor="infusion-name" required>
            <Input
              id="infusion-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={80}
            />
          </Field>
          <Field label="Fettbasis" htmlFor="infusion-solvent" required>
            <Select
              id="infusion-solvent"
              value={solvent}
              onChange={(event) =>
                setSolvent(event.target.value as UserInfusion["solventType"])
              }
            >
              {Object.entries(SOLVENT_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Blüten (g)" htmlFor="infusion-weight" required>
              <Input
                id="infusion-weight"
                type="number"
                inputMode="decimal"
                min={0}
                step="0.1"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                required
              />
            </Field>
            <Field label="THC (%)" htmlFor="infusion-thc" required>
              <Input
                id="infusion-thc"
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step="0.01"
                value={thc}
                onChange={(event) => setThc(event.target.value)}
                required
              />
            </Field>
            <Field label="Fett (ml)" htmlFor="infusion-ml" required>
              <Input
                id="infusion-ml"
                type="number"
                inputMode="decimal"
                min={0}
                step="1"
                value={solventMl}
                onChange={(event) => setSolventMl(event.target.value)}
                required
              />
            </Field>
          </div>
          {error ? (
            <p role="alert" className="text-sm leading-6 text-status-danger">
              {error}
            </p>
          ) : null}
          <p className="text-[11px] leading-5 text-outline">
            Es werden nur vollständige, positive Angaben gespeichert. Nichts
            wird an einen Server übertragen.
          </p>
        </form>
      </Modal>
    </Card>
  );
}

function RecipeCard({ recipe }: { recipe: Recipe }) {
  return (
    <Card
      as="article"
      className="flex flex-col p-4 transition-colors hover:border-outline sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="outline">{categoryLabel(recipe.category)}</Badge>
        <span className="font-mono text-[10px] text-outline">
          {difficultyLabel(recipe.difficulty)}
        </span>
      </div>
      <h3 className="mt-2.5 text-lg leading-6 text-on-surface">
        <Link
          to={`/kitchen/rezepte/${recipe.id}`}
          className="hover:text-secondary"
        >
          {recipe.name}
        </Link>
      </h3>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-on-surface-variant">
        <span className="inline-flex items-center gap-1">
          <Clock3 className="size-3.5" aria-hidden="true" />{" "}
          {formatMinutes(recipe.totalTime)}
        </span>
        <span>{formatNumber(recipe.servings)} Portionen</span>
        {recipe.baseOilAmountMl ? (
          <span>{formatNumber(recipe.baseOilAmountMl)} ml Basis</span>
        ) : null}
      </div>
      {recipe.tags.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {recipe.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded border border-outline-variant/60 px-1.5 py-0.5 text-[10px] text-outline"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}
      <Link
        to={`/kitchen/rezepte/${recipe.id}`}
        className="mt-auto inline-flex min-h-11 items-center gap-1 border-t border-outline-variant/40 pt-2 text-xs font-medium text-on-surface-variant hover:text-on-surface"
      >
        Rezept ansehen <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </Card>
  );
}

export function KitchenPage() {
  const recipes = useApiResource(getRecipes, []);
  const [category, setCategory] = useState("all");

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const recipe of recipes.data ?? [])
      counts.set(recipe.category, (counts.get(recipe.category) ?? 0) + 1);
    return [
      { id: "all", label: "Alle Rezepte", count: recipes.data?.length },
      ...[...counts.entries()].map(([id, count]) => ({
        id,
        label: categoryLabel(id as Recipe["category"]),
        count,
      })),
    ];
  }, [recipes.data]);

  return (
    <Container>
      <PageHeader
        eyebrow="Kitchen · nur für Erwachsene"
        image={imageUrl("kitchen")}
        title="Rezepte und Schätzungen, transparent."
        description="Abläufe, Zutaten und ein Rechner, der offenlegt, wie er rechnet. Keine Wirkungsversprechen, keine „perfekte Dosis“."
        actions={
          <Badge tone="outline" icon={ShieldAlert}>
            Nur ab 18 · keine Konsumwerbung
          </Badge>
        }
      />

      <Notice tone="warning" className="mt-5" title="Wichtig vor dem Kochen">
        THC-haltige Lebensmittel wirken verzögert und können stark sein.
        Rezeptangaben und Berechnung sind keine amtliche Analyse. Lagere
        Produkte gekennzeichnet und außerhalb der Reichweite von Kindern. Für
        Kinder, Jugendliche, schwangere und stillende Personen nicht geeignet.
      </Notice>

      <div className="mt-5 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(300px,0.43fr)]">
        <DosageCalculator />
        <InfusionPanel />
      </div>

      <section className="mt-10" aria-labelledby="recipes-heading">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-secondary">
              Rezeptbibliothek
            </p>
            <h2 id="recipes-heading" className="mt-1 text-2xl text-on-surface">
              Aus der Kitchen
            </h2>
            <p className="mt-1 text-sm leading-6 text-on-surface-variant">
              {recipes.data
                ? `${formatNumber(recipes.data.length)} Rezepte aus den Kitchen-Beispieldaten.`
                : "Rezepte werden geladen."}
            </p>
          </div>
          <Link
            to="/wissen"
            className="inline-flex min-h-11 items-center gap-1 text-xs text-on-surface-variant hover:text-on-surface"
          >
            Weitere Quellen{" "}
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <DataState
          status={recipes.status}
          data={recipes.data}
          error={recipes.error}
          onRetry={recipes.retry}
          isEmpty={(data) => data.length === 0}
          emptyTitle="Keine Rezepte"
          emptyDescription="Die Rezeptquelle liefert derzeit keine Einträge."
          emptyAction={
            <Button variant="secondary" onClick={recipes.retry}>
              Erneut versuchen
            </Button>
          }
          loading={
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          }
        >
          {(data) => {
            const filtered =
              category === "all"
                ? data
                : data.filter((recipe) => recipe.category === category);
            return (
              <>
                <Tabs
                  items={categories.map((item) => ({
                    ...item,
                    count: item.count ?? 0,
                  }))}
                  value={category}
                  onChange={setCategory}
                  label="Rezeptkategorien"
                />
                <p className="mt-3 font-mono text-[11px] text-outline">
                  {formatNumber(filtered.length)} Rezepte in dieser Auswahl
                </p>
                {filtered.length === 0 ? (
                  <div className="mt-4">
                    <EmptyState
                      title="Keine Rezepte in dieser Kategorie"
                      description="Wähle eine andere Kategorie."
                    />
                  </div>
                ) : (
                  <ul className="mt-4 grid list-none gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((recipe) => (
                      <li key={recipe.id}>
                        <RecipeCard recipe={recipe} />
                      </li>
                    ))}
                  </ul>
                )}
              </>
            );
          }}
        </DataState>
      </section>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <Card className="p-4">
          <UtensilsCrossed className="size-4 text-outline" aria-hidden="true" />
          <h2 className="mt-2 text-base text-on-surface">
            Keine Konsumaufforderung
          </h2>
          <p className="mt-1 text-xs leading-5 text-on-surface-variant">
            Die Kitchen dokumentiert Zubereitung und Rechenwege. Sie bewirbt
            keinen Konsum und verspricht keine Wirkung.
          </p>
        </Card>
        <Card className="p-4">
          <FlaskConical className="size-4 text-outline" aria-hidden="true" />
          <h2 className="mt-2 text-base text-on-surface">
            Quellen der Rezepte
          </h2>
          <p className="mt-1 text-xs leading-5 text-on-surface-variant">
            Rezeptdaten stammen aus den bereitgestellten Kitchen-Beispieldaten.
            Prüfe Temperaturen und Angaben selbst.
          </p>
        </Card>
      </div>
    </Container>
  );
}

export function RecipeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const recipe = useApiResource(() => getRecipe(id ?? ""), [id]);

  return (
    <Container>
      <div className="pt-5">
        <Link
          to="/kitchen"
          className="inline-flex min-h-11 items-center gap-2 text-sm text-on-surface-variant hover:text-on-surface"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Zur Kitchen
        </Link>
      </div>
      <DataState
        status={recipe.status}
        data={recipe.data}
        error={recipe.error}
        onRetry={recipe.retry}
        emptyTitle="Rezept nicht gefunden"
        emptyDescription="Dieses Rezept ist nicht im geladenen Rezeptbestand enthalten."
        emptyAction={
          <Link
            to="/kitchen"
            className={buttonClassName({ variant: "secondary" })}
          >
            Alle Rezepte
          </Link>
        }
        loading={
          <div className="mt-5 space-y-4">
            <SkeletonCard lines={3} />
            <SkeletonCard lines={8} />
          </div>
        }
      >
        {(item) => (
          <article>
            <PageHeader
              eyebrow="Kitchen · Rezept"
              title={item.name}
              description="Rezept aus den Kitchen-Beispieldaten. Angaben sind keine amtliche Nährwert- oder THC-Analyse."
              actions={
                <Badge tone="outline">{difficultyLabel(item.difficulty)}</Badge>
              }
              breadcrumb={
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="outline">{categoryLabel(item.category)}</Badge>
                  <span className="font-mono text-[11px] text-outline">
                    {formatMinutes(item.totalTime)}
                  </span>
                  <span className="text-outline">·</span>
                  <span className="text-xs">
                    {formatNumber(item.servings)} Portionen
                  </span>
                </div>
              }
            />

            <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="space-y-4">
                {item.warnings && item.warnings.length > 0 ? (
                  <Notice tone="warning" title="Hinweise aus dem Rezept">
                    <ul className="list-disc space-y-1 pl-4">
                      {item.warnings.map((warning) => (
                        <li key={warning}>{warning}</li>
                      ))}
                    </ul>
                  </Notice>
                ) : null}

                <Card className="p-4 sm:p-5">
                  <h2 className="text-xl text-on-surface">Zutaten</h2>
                  <ul className="mt-3 divide-y divide-outline-variant/50">
                    {item.ingredients.map((ingredient) => (
                      <li
                        key={`${ingredient.item}-${ingredient.amount}`}
                        className="flex items-start justify-between gap-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-sm text-on-surface">
                            {ingredient.item}
                            {ingredient.isInfusedOil ? (
                              <span className="ml-2">
                                <Badge tone="outline">infundiert</Badge>
                              </span>
                            ) : null}
                          </p>
                          {ingredient.note ? (
                            <p className="mt-0.5 text-xs text-on-surface-variant">
                              {ingredient.note}
                            </p>
                          ) : null}
                        </div>
                        <span className="mono-nums shrink-0 text-sm text-on-surface">
                          {formatDecimal(ingredient.amount, 2)}{" "}
                          {ingredient.unit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="p-4 sm:p-5">
                  <h2 className="text-xl text-on-surface">Zubereitung</h2>
                  <ol className="mt-3 space-y-4">
                    {item.steps.map((step) => (
                      <li
                        key={step.stepNumber}
                        className="rounded-lg border border-outline-variant/60 bg-surface-container p-3.5"
                      >
                        <div className="flex items-start gap-3">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container-high font-mono text-[11px] text-on-surface-variant">
                            {step.stepNumber}
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold text-on-surface">
                              {step.title}
                            </h3>
                            <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                              {step.description}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2 text-[10px]">
                              {step.temperature !== null &&
                              step.temperature !== undefined ? (
                                <Badge tone="outline">
                                  {formatDecimal(step.temperature, 0)} °C
                                </Badge>
                              ) : null}
                              {step.timer ? (
                                <Badge tone="outline" icon={Clock3}>
                                  {timerLabel(step.timer)} · {step.timer.label}
                                </Badge>
                              ) : null}
                            </div>
                            {step.tips ? (
                              <p className="mt-2 text-xs leading-5 text-outline">
                                Tipp aus der Quelle: {step.tips}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-3 text-[11px] leading-5 text-outline">
                    Timer-Funktion: in dieser Runde noch nicht verfügbar. Die
                    Zeitangaben stammen aus dem Rezept.
                  </p>
                </Card>

                {item.variations?.length ||
                item.troubleshooting?.length ||
                item.veganAlternative ||
                item.storage ? (
                  <Card className="p-4 sm:p-5">
                    <h2 className="text-xl text-on-surface">Weitere Angaben</h2>
                    <div className="mt-3 space-y-3 text-sm leading-6 text-on-surface-variant">
                      {item.storage ? (
                        <div>
                          <h3 className="text-sm font-semibold text-on-surface">
                            Aufbewahrung
                          </h3>
                          <p>
                            Kühlschrank: {item.storage.fridge ?? "keine Angabe"}
                          </p>
                          <p>
                            Gefrierfach:{" "}
                            {item.storage.freezer ?? "keine Angabe"}
                          </p>
                          <p>
                            Vorratsschrank:{" "}
                            {item.storage.pantry ?? "keine Angabe"}
                          </p>
                          {item.storage.note ? (
                            <p className="mt-1 italic">{item.storage.note}</p>
                          ) : null}
                        </div>
                      ) : null}
                      {item.veganAlternative ? (
                        <div>
                          <h3 className="text-sm font-semibold text-on-surface">
                            Vegane Alternative
                          </h3>
                          <p>
                            {item.veganAlternative.replace}:{" "}
                            {item.veganAlternative.amount} ·{" "}
                            {item.veganAlternative.note}
                          </p>
                        </div>
                      ) : null}
                      {item.variations?.length ? (
                        <div>
                          <h3 className="text-sm font-semibold text-on-surface">
                            Variationen
                          </h3>
                          <ul className="list-disc space-y-1 pl-4">
                            {item.variations.map((variation) => (
                              <li key={variation}>{variation}</li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      {item.troubleshooting?.length ? (
                        <div>
                          <h3 className="text-sm font-semibold text-on-surface">
                            Wenn etwas nicht klappt
                          </h3>
                          <ul className="list-disc space-y-1 pl-4">
                            {item.troubleshooting.map((tip) => (
                              <li key={tip}>{tip}</li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                  </Card>
                ) : null}
              </div>

              <aside className="space-y-4">
                <Card className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base text-on-surface">Überblick</h2>
                    <Info className="size-4 text-outline" aria-hidden="true" />
                  </div>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between gap-3">
                      <dt className="text-on-surface-variant">Vorbereitung</dt>
                      <dd className="mono-nums text-on-surface">
                        {formatMinutes(item.prepTime)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-on-surface-variant">Kochen</dt>
                      <dd className="mono-nums text-on-surface">
                        {formatMinutes(item.cookTime)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-on-surface-variant">Gesamt</dt>
                      <dd className="mono-nums text-on-surface">
                        {formatMinutes(item.totalTime)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-on-surface-variant">Portionen</dt>
                      <dd className="mono-nums text-on-surface">
                        {formatNumber(item.servings)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-on-surface-variant">
                        Basis-Öl/-Butter
                      </dt>
                      <dd className="mono-nums text-on-surface">
                        {item.baseOilAmountMl
                          ? `${formatNumber(item.baseOilAmountMl)} ml`
                          : "keine Angabe"}
                      </dd>
                    </div>
                  </dl>
                </Card>
                <Card className="p-4">
                  <h2 className="text-base text-on-surface">Geräte</h2>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-6 text-on-surface-variant">
                    {item.equipment.length > 0 ? (
                      item.equipment.map((equipment) => (
                        <li key={equipment}>{equipment}</li>
                      ))
                    ) : (
                      <li>keine Angabe</li>
                    )}
                  </ul>
                </Card>
                {item.dosageCalculation ? (
                  <Card className="p-4">
                    <h2 className="text-base text-on-surface">
                      Rechenbeispiel der Quelle
                    </h2>
                    <p className="mt-2 break-words font-mono text-[10px] leading-5 text-on-surface-variant">
                      {item.dosageCalculation.formula}
                    </p>
                    <p className="mt-1 break-words text-xs leading-5 text-on-surface-variant">
                      {item.dosageCalculation.example}
                    </p>
                    <p className="mt-2 text-[11px] leading-5 text-outline">
                      Nicht die verbindliche Berechnung. Nutze den
                      Dosierungsrechner und prüfe deine Angaben.
                    </p>
                  </Card>
                ) : null}
                <Card className="border-secondary/30 bg-surface-container p-4">
                  <h2 className="text-base text-on-surface">
                    THC pro Portion schätzen
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-on-surface-variant">
                    Der Rechner verwendet deine Angaben und zeigt den Rechenweg.
                  </p>
                  <Link
                    to="/kitchen"
                    className={buttonClassName({
                      variant: "secondary",
                      size: "sm",
                      className: "mt-3 w-full",
                    })}
                  >
                    Zum Dosierungsrechner{" "}
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </Card>
                <Notice tone="warning">
                  Schätzung aus deinen Angaben · langsam anfangen, Wirkung kann
                  bis zu 2 Stunden dauern.
                </Notice>
              </aside>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/60 pt-5">
              <Link
                to="/kitchen"
                className="inline-flex min-h-11 items-center gap-2 text-sm text-on-surface-variant hover:text-on-surface"
              >
                <X className="size-4" aria-hidden="true" /> Rezept schließen
              </Link>
              <p className="text-[11px] text-outline">
                Keine Heilversprechen · keine Konsumwerbung · Angaben aus den
                Kitchen-Startdaten
              </p>
            </div>
          </article>
        )}
      </DataState>
    </Container>
  );
}
