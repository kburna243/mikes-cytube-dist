import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Database,
  Fingerprint,
  SearchX,
  SlidersHorizontal,
} from "lucide-react";
import { getStrain, getStrains } from "@/api/strains";
import { useApiResource } from "@/api/useApiResource";
import { IS_DEMO } from "@/api/mode";
import {
  Badge,
  Button,
  Card,
  Container,
  DataState,
  DefinitionList,
  Field,
  Input,
  Notice,
  PageHeader,
  SearchField,
  Select,
  SkeletonCard,
  buttonClassName,
} from "@/design";
import { imageUrl } from "@/shared/imagery";
import {
  capitalize,
  formatDate,
  formatDecimal,
  formatNumber,
  formatPercent,
  textOrNone,
} from "@/shared/format";
import type { StrainSort, StrainType } from "@/api/types";
import { StrainPortrait } from "./StrainPortrait";
import { AnimatedNumber } from "@/shared/motion";

const strainTypes: { value: StrainType; label: string }[] = [
  { value: "indica", label: "Indica" },
  { value: "sativa", label: "Sativa" },
  { value: "hybrid", label: "Hybrid" },
  { value: "ruderalis", label: "Ruderalis" },
];

function parseOptionalNumber(value: string): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function isStrainType(value: string | null): value is StrainType {
  return (
    value === "indica" ||
    value === "sativa" ||
    value === "hybrid" ||
    value === "ruderalis"
  );
}

export function StrainsPage() {
  const [params] = useSearchParams();
  const initialQuery = params.get("q") ?? "";
  const initialType = params.get("type");
  const [draftSearch, setDraftSearch] = useState(initialQuery);
  const [appliedSearch, setAppliedSearch] = useState(initialQuery);
  const [type, setType] = useState<StrainType | "">(
    isStrainType(initialType) ? initialType : "",
  );
  const [thcMin, setThcMin] = useState("");
  const [thcMax, setThcMax] = useState("");
  const [sort, setSort] = useState<StrainSort>("name");

  const minimum = parseOptionalNumber(thcMin);
  const maximum = parseOptionalNumber(thcMax);
  const invalidRange =
    minimum !== null && maximum !== null && minimum > maximum;
  const hasFilters = Boolean(
    appliedSearch || type || thcMin || thcMax || sort !== "name",
  );

  const strains = useApiResource(
    () =>
      getStrains({
        q: appliedSearch,
        type,
        thcMin: minimum,
        thcMax: maximum,
        sort,
        limit: 100,
      }),
    [appliedSearch, type, minimum, maximum, sort],
  );

  const resetFilters = () => {
    setDraftSearch("");
    setAppliedSearch("");
    setType("");
    setThcMin("");
    setThcMax("");
    setSort("name");
  };

  return (
    <Container>
      <PageHeader
        eyebrow="Sorten-Datenbank"
        image={imageUrl("sorten")}
        title="Sorten, nachprüfbar."
        description={
          <>
            Suche und filtere den Datenbestand. Fehlende Angaben bleiben leer.{" "}
            {IS_DEMO
              ? "Im Demo-Modus steht ein Ausschnitt von 24 Sorten zur Verfügung; die Gesamtzahl stammt aus dem Bestand."
              : "Alle Filter laufen über die API."}
          </>
        }
        actions={
          <Button
            variant="secondary"
            icon={SlidersHorizontal}
            onClick={resetFilters}
            disabled={!hasFilters}
          >
            Filter zurücksetzen
          </Button>
        }
      />

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div className="space-y-5">
          <Card className="p-4 sm:p-5">
            <SearchField
              value={draftSearch}
              onChange={setDraftSearch}
              onSubmit={() => setAppliedSearch(draftSearch.trim())}
              label="Sorten durchsuchen"
              placeholder="Name, Breeder oder Genetik"
              buttonLabel="Suchen"
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <Field label="Typ" htmlFor="strain-type">
                <Select
                  id="strain-type"
                  value={type}
                  onChange={(event) =>
                    setType(event.target.value as StrainType | "")
                  }
                >
                  <option value="">Alle Typen</option>
                  {strainTypes.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <div>
                <p className="mb-1.5 text-sm font-medium text-on-surface">
                  THC von–bis
                </p>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
                  <label className="sr-only" htmlFor="thc-min">
                    THC von
                  </label>
                  <Input
                    id="thc-min"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={100}
                    step="0.1"
                    value={thcMin}
                    onChange={(event) => setThcMin(event.target.value)}
                    placeholder="0"
                  />
                  <span className="text-xs text-outline" aria-hidden="true">
                    bis
                  </span>
                  <label className="sr-only" htmlFor="thc-max">
                    THC bis
                  </label>
                  <Input
                    id="thc-max"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={100}
                    step="0.1"
                    value={thcMax}
                    onChange={(event) => setThcMax(event.target.value)}
                    placeholder="100"
                  />
                </div>
              </div>
              <Field label="Sortierung" htmlFor="strain-sort">
                <Select
                  id="strain-sort"
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value as StrainSort)
                  }
                >
                  <option value="name">Name A–Z</option>
                  <option value="thc_desc">THC absteigend</option>
                </Select>
              </Field>
            </div>
            {invalidRange ? (
              <p className="mt-2 text-xs leading-5 text-status-warn">
                Der Von-Wert ist größer als der Bis-Wert. Bitte prüfe den
                THC-Bereich.
              </p>
            ) : null}
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {appliedSearch ? (
                <Badge tone="outline">Suche: „{appliedSearch}“</Badge>
              ) : null}
              {type ? <Badge tone="outline">{capitalize(type)}</Badge> : null}
              {minimum !== null || maximum !== null ? (
                <Badge tone="outline">
                  THC {minimum !== null ? formatDecimal(minimum) : "–"}–
                  {maximum !== null ? formatDecimal(maximum) : "–"} %
                </Badge>
              ) : null}
            </div>
            <p className="font-mono text-[11px] text-outline">
              {strains.status === "success" && strains.data
                ? `${formatNumber(strains.data.items.length)} Treffer im Ausschnitt`
                : "Datenbestand"}
            </p>
          </div>

          <DataState
            status={strains.status}
            data={strains.data}
            error={strains.error}
            onRetry={strains.retry}
            isEmpty={(data) => data.items.length === 0}
            emptyTitle="Keine Sorten für diese Filter"
            emptyDescription={
              <>
                {IS_DEMO
                  ? "Der Demo-Ausschnitt enthält 24 Sorten (laut Beispieldaten alle vom Typ Hybrid). Setze die Filter zurück oder wähle „Alle Typen“."
                  : "Keine Sorte passt zu Suche, Typ und THC-Bereich. Passe die Filter an."}
              </>
            }
            emptyAction={
              <Button variant="secondary" icon={SearchX} onClick={resetFilters}>
                Filter zurücksetzen
              </Button>
            }
            loading={
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            }
          >
            {(data) => (
              <>
                {IS_DEMO ? (
                  <Notice tone="info" className="mb-4">
                    {formatNumber(data.total)} Sorten im Gesamtbestand,{" "}
                    {formatNumber(data.items.length)} im geladenen
                    Demo-Ausschnitt. Filter wirken nur auf diesen Ausschnitt.
                  </Notice>
                ) : null}
                <ul className="strain-list-grid grid list-none gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {data.items.map((strain) => (
                    <Card
                      as="li"
                      key={strain.id}
                      className="strain-card group flex flex-col p-4 transition-colors hover:border-outline"
                    >
                      <StrainPortrait strain={strain} />
                      <div className="strain-body">
                        <div className="flex items-start justify-between gap-2">
                          <Badge
                            tone="outline"
                            className={`type-badge type-${strain.type}`}
                          >
                            {capitalize(strain.type)}
                          </Badge>
                          <span className="strain-id mono-nums text-[10px] text-outline">
                            #{strain.id}
                          </span>
                        </div>
                        <h2 className="mt-2.5 text-lg leading-6 text-on-surface">
                          <Link
                            to={`/strains/${strain.id}`}
                            className="rounded-sm transition-colors hover:text-secondary focus-visible:text-secondary"
                          >
                            {strain.name}
                          </Link>
                        </h2>
                        <p className="mt-1 text-xs leading-5 text-on-surface-variant">
                          {textOrNone(strain.breeder)}
                        </p>
                        <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-outline-variant/50 pt-3">
                          <div>
                            <dt className="text-[10px] uppercase tracking-wide text-outline">
                              THC
                            </dt>
                            <dd className="mono-nums mt-1 text-sm text-on-surface">
                              {formatPercent(strain.thc)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[10px] uppercase tracking-wide text-outline">
                              CBD
                            </dt>
                            <dd className="mono-nums mt-1 text-sm text-on-surface">
                              {formatPercent(strain.cbd)}
                            </dd>
                          </div>
                          <div className="col-span-2 border-t border-outline-variant/40 pt-2">
                            <dt className="text-[10px] uppercase tracking-wide text-outline">
                              Blütezeit
                            </dt>
                            <dd className="mt-1 text-sm text-on-surface">
                              {strain.flowering_days === null
                                ? "keine Angabe"
                                : `${formatNumber(strain.flowering_days)} Tage`}
                            </dd>
                          </div>
                        </dl>
                        <Link
                          to={`/strains/${strain.id}`}
                          className="mt-3 inline-flex min-h-11 items-center gap-1 border-t border-outline-variant/40 pt-2 text-xs font-medium text-on-surface-variant group-hover:text-on-surface"
                        >
                          Steckbrief ansehen
                          <ArrowRight className="size-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </Card>
                  ))}
                </ul>
              </>
            )}
          </DataState>
        </div>

        <aside className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <Database className="size-4 text-outline" aria-hidden="true" />
              <h2 className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-outline">
                Datenbestand
              </h2>
            </div>
            <p className="mt-3 font-exo text-3xl text-on-surface">
              {strains.status === "success" && strains.data ? (
                <AnimatedNumber value={strains.data.total} />
              ) : (
                "…"
              )}
            </p>
            <p className="mt-1 text-xs leading-5 text-on-surface-variant">
              Sorten laut API-Gesamtzahl
            </p>
            <div className="mt-4 space-y-2 border-t border-outline-variant/50 pt-3 text-xs leading-5 text-on-surface-variant">
              <p className="flex items-center gap-2">
                <Fingerprint
                  className="size-3.5 text-outline"
                  aria-hidden="true"
                />{" "}
                Quelle: Seedfinder
              </p>
              <p className="flex items-center gap-2">
                <CalendarDays
                  className="size-3.5 text-outline"
                  aria-hidden="true"
                />{" "}
                Stand je Datensatz
              </p>
            </div>
          </Card>
          <Notice title="Umgang mit Lücken">
            THC- und CBD-Werte sind Quellenangaben. Fehlt ein Wert, zeigen wir
            „keine Angabe“ – nicht 0 und nicht geschätzt.
          </Notice>
        </aside>
      </div>
    </Container>
  );
}

export function StrainDetailPage() {
  const { id } = useParams<{ id: string }>();
  const strainId = id ?? "";
  const strain = useApiResource(() => getStrain(strainId), [strainId]);

  return (
    <Container>
      <div className="pt-5">
        <h1 className="sr-only">Sorten-Steckbrief</h1>
        <Link
          to="/strains"
          className="inline-flex min-h-11 items-center gap-2 text-sm text-on-surface-variant hover:text-on-surface"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Zur Sorten-Datenbank
        </Link>
      </div>

      <DataState
        status={strain.status}
        data={strain.data}
        error={strain.error}
        onRetry={strain.retry}
        emptyTitle="Sorte nicht gefunden"
        emptyDescription="Dieser Steckbrief ist nicht im geladenen Datenbestand enthalten."
        emptyAction={
          <Link
            to="/strains"
            className={buttonClassName({ variant: "secondary" })}
          >
            Andere Sorte suchen
          </Link>
        }
        loading={
          <div className="mt-5 space-y-4">
            <SkeletonCard lines={3} />
            <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
              <SkeletonCard lines={8} />
              <SkeletonCard lines={5} />
            </div>
          </div>
        }
      >
        {(item) => {
          const effects = item.effects
            ? item.effects
                .split(/[,;]/)
                .map((effect) => effect.trim())
                .filter(Boolean)
            : [];
          return (
            <article>
              <PageHeader
                eyebrow={textOrNone(item.breeder)}
                title={item.name}
                description="Steckbrief aus der Sorten-Datenbank. Alle Angaben stammen aus der unten ausgewiesenen Quelle."
                actions={
                  item.source_url ? (
                    <a
                      href={item.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClassName({ variant: "secondary" })}
                    >
                      Quelle öffnen{" "}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="text-xs text-outline">
                      Keine Quell-URL hinterlegt
                    </span>
                  )
                }
                breadcrumb={
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone="outline"
                      className={`type-badge type-${item.type}`}
                    >
                      {capitalize(item.type)}
                    </Badge>
                    <span className="font-mono text-[11px] text-outline">
                      ID {item.id}
                    </span>
                    <span className="text-outline">·</span>
                    <span className="text-xs">
                      Stand: {formatDate(item.scraped_at)}
                    </span>
                  </div>
                }
              />

              <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
                <div className="space-y-5">
                  <Card className="p-5 sm:p-6">
                    <StrainPortrait strain={item} large />
                    <h2 className="text-xl text-on-surface">Kenndaten</h2>
                    <p className="mt-1 text-sm text-on-surface-variant">
                      Werte ohne Zielbewertung. Prozentangaben beziehen sich auf
                      die Quelle.
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-lg border border-outline-variant/60 bg-surface-container p-3.5">
                        <p className="text-xs text-on-surface-variant">THC</p>
                        <p className="mono-nums mt-1.5 text-xl text-on-surface">
                          {formatPercent(item.thc)}
                        </p>
                      </div>
                      <div className="rounded-lg border border-outline-variant/60 bg-surface-container p-3.5">
                        <p className="text-xs text-on-surface-variant">CBD</p>
                        <p className="mono-nums mt-1.5 text-xl text-on-surface">
                          {formatPercent(item.cbd)}
                        </p>
                      </div>
                    </div>
                    <DefinitionList
                      className="mt-4"
                      items={[
                        {
                          term: "Breeder",
                          description: textOrNone(item.breeder),
                        },
                        { term: "Typ", description: capitalize(item.type) },
                        {
                          term: "Genetik",
                          description: textOrNone(item.genetics),
                        },
                        {
                          term: "Genetisches Verhältnis",
                          description: textOrNone(item.genetic_ratio),
                        },
                        {
                          term: "THC/CBD-Verhältnis",
                          description: textOrNone(item.thc_cbd_ratio),
                        },
                        {
                          term: "Terpene",
                          description: textOrNone(item.terpenes),
                        },
                        {
                          term: "Aromaprofil",
                          description: textOrNone(item.aroma_profile),
                        },
                      ]}
                    />
                  </Card>

                  <Card className="p-5 sm:p-6">
                    <h2 className="text-xl text-on-surface">Anbauangaben</h2>
                    <p className="mt-1 text-sm text-on-surface-variant">
                      Angaben der Quelle, nicht als Anbauempfehlung zu
                      verstehen.
                    </p>
                    <DefinitionList
                      className="mt-3"
                      items={[
                        {
                          term: "Blütezeit",
                          description:
                            item.flowering_days === null
                              ? "keine Angabe"
                              : `${formatNumber(item.flowering_days)} Tage`,
                        },
                        {
                          term: "Schwierigkeit",
                          description: textOrNone(item.grow_difficulty),
                        },
                        {
                          term: "Höhe indoor",
                          description:
                            item.height_indoor_cm === null
                              ? "keine Angabe"
                              : `${formatNumber(item.height_indoor_cm)} cm`,
                        },
                        {
                          term: "Höhe outdoor",
                          description:
                            item.height_outdoor_cm === null
                              ? "keine Angabe"
                              : `${formatNumber(item.height_outdoor_cm)} cm`,
                        },
                        {
                          term: "Mutterpflanze",
                          description: textOrNone(item.parent_female),
                        },
                        {
                          term: "Vaterpflanze",
                          description: textOrNone(item.parent_male),
                        },
                      ]}
                    />
                    <div className="mt-4 border-t border-outline-variant/50 pt-4">
                      <h3 className="text-sm font-semibold text-on-surface">
                        Ertragsinfo aus der Quelle
                      </h3>
                      {item.yield_info ? (
                        <details className="group mt-2">
                          <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-secondary marker:text-secondary">
                            Rohtext anzeigen
                            <span className="text-xs text-outline">
                              ({formatNumber(item.yield_info.length)} Zeichen)
                            </span>
                          </summary>
                          <p className="mt-2 max-h-80 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-3 font-mono text-[11px] leading-5 text-on-surface-variant scrollbar-thin">
                            {item.yield_info}
                          </p>
                        </details>
                      ) : (
                        <p className="mt-1 text-sm text-on-surface-variant">
                          keine Angabe
                        </p>
                      )}
                    </div>
                  </Card>

                  <Card className="p-5 sm:p-6">
                    <h2 className="text-xl text-on-surface">
                      Effekte · laut Quelle
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                      Diese Angaben sind Beschreibungen aus der Datenquelle. Sie
                      sind keine Empfehlung und keine Aussage zu Wirkung oder
                      Sicherheit.
                    </p>
                    {effects.length > 0 ? (
                      <ul className="mt-3 flex list-none flex-wrap gap-2">
                        {effects.map((effect) => (
                          <li key={effect}>
                            <Badge tone="outline">{effect}</Badge>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-3 text-sm text-on-surface-variant">
                        keine Angabe
                      </p>
                    )}
                  </Card>
                </div>

                <aside className="space-y-4">
                  <Card className="p-5">
                    <h2 className="text-base text-on-surface">
                      Quelle & Stand
                    </h2>
                    <dl className="mt-3 space-y-3 text-sm">
                      <div>
                        <dt className="text-xs uppercase tracking-wide text-outline">
                          Quelle
                        </dt>
                        <dd className="mt-1 break-all text-on-surface-variant">
                          {item.source_url ? (
                            <a
                              href={item.source_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center gap-1 break-all text-secondary hover:underline"
                            >
                              {item.source_url}
                              <ArrowUpRight
                                className="size-3.5 shrink-0"
                                aria-hidden="true"
                              />
                            </a>
                          ) : (
                            "keine Angabe"
                          )}
                        </dd>
                      </div>
                      <div className="border-t border-outline-variant/50 pt-3">
                        <dt className="text-xs uppercase tracking-wide text-outline">
                          Lizenzhinweis
                        </dt>
                        <dd className="mt-1 text-on-surface-variant">
                          {textOrNone(item.license_note)}
                        </dd>
                      </div>
                      <div className="border-t border-outline-variant/50 pt-3">
                        <dt className="text-xs uppercase tracking-wide text-outline">
                          Erfasst am
                        </dt>
                        <dd className="mono-nums mt-1 text-on-surface-variant">
                          {formatDate(item.scraped_at)}
                        </dd>
                      </div>
                      <div className="border-t border-outline-variant/50 pt-3">
                        <dt className="text-xs uppercase tracking-wide text-outline">
                          Datensatz-ID
                        </dt>
                        <dd className="mono-nums mt-1 text-on-surface-variant">
                          {item.id}
                        </dd>
                      </div>
                    </dl>
                  </Card>
                  <Notice tone="info" title="Keine Konsumwerbung">
                    TeleGrow stellt Daten bereit, bewirbt keinen Konsum und gibt
                    keine Heilversprechen. Die Angaben ersetzen keine rechtliche
                    oder medizinische Beratung.
                  </Notice>
                  <Link
                    to="/strains"
                    className={buttonClassName({
                      variant: "ghost",
                      className: "w-full",
                    })}
                  >
                    Zurück zur Übersicht
                  </Link>
                </aside>
              </div>
            </article>
          );
        }}
      </DataState>
    </Container>
  );
}
