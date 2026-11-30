import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BookOpenText,
  CalendarClock,
  CheckCircle2,
  Cloud,
  Droplets,
  FlaskConical,
  Gauge,
  Pencil,
  Plus,
  Tent,
  Thermometer,
  UserRound,
  Wind,
  WifiOff,
} from "lucide-react";
import {
  getCurrentTelemetry,
  getTelemetryHistory,
  assessValue,
  CLIMATE_META,
  TARGET_PROFILE,
  targetFor,
  type ClimateKey,
} from "@/api/telemetry";
import { createTent, listTents, renameTent, setActiveTent } from "@/api/tents";
import { getGrowLogs, phaseLabel } from "@/api/growlogs";
import { useApiResource } from "@/api/useApiResource";
import { ApiError } from "@/api/client";
import { setAgeConsent } from "@/api/preferences";
import { IS_DEMO } from "@/api/mode";
import { logout, useSession } from "@/api/session";
import {
  Badge,
  Button,
  Card,
  DataState,
  Field,
  Input,
  Modal,
  Notice,
  SkeletonCard,
  buttonClassName,
} from "@/design";
import {
  formatAge,
  isStale,
  formatDate,
  formatDateTime,
  formatDecimal,
  formatNumber,
  textOrNone,
} from "@/shared/format";
import { AppPageFrame } from "@/worlds/app/AppLayout";
import { Instrument } from "@/design/Instrument";
import type { GrowLog, Tent as TentType } from "@/api/types";

const metricIcons = {
  temp: Thermometer,
  rh: Droplets,
  vpd: Wind,
  co2: Cloud,
} as const;

function firstName(displayName: string): string {
  return displayName.split(" ")[0] || displayName;
}

export function HubPage() {
  const session = useSession();
  const history = useApiResource(() => getTelemetryHistory(360), []);
  const hub = useApiResource(async () => {
    const [tents, current, logs] = await Promise.all([
      listTents(),
      getCurrentTelemetry(),
      getGrowLogs(),
    ]);
    return { tents, current, logs };
  }, []);

  return (
    <AppPageFrame
      title={
        <>
          {session
            ? `Hallo, ${firstName(session.user.display_name)}.`
            : "Dein Hub"}
        </>
      }
      description="Der aktuelle Stand deiner Zelte. Messwerte werden nur dann als aktuell gezeigt, wenn ihr Zeitstempel frisch ist."
      actions={
        <>
          <Link
            to="/app/klima"
            className={buttonClassName({ variant: "secondary", size: "sm" })}
          >
            <Gauge className="size-4" aria-hidden="true" /> Klimaverlauf
          </Link>
          <Link
            to="/app/tagebuch"
            className={buttonClassName({ variant: "primary", size: "sm" })}
          >
            <BookOpenText className="size-4" aria-hidden="true" /> Tagebuch
          </Link>
        </>
      }
    >
      <DataState
        status={hub.status}
        data={hub.data}
        error={hub.error}
        onRetry={hub.retry}
        isEmpty={(data) => data.tents.length === 0}
        emptyTitle="Noch kein Zelt eingerichtet"
        emptyDescription="Lege zuerst ein Zelt an. Danach können Messwerte und Tagebucheinträge zugeordnet werden."
        emptyAction={
          <Link
            to="/app/zelte"
            className={buttonClassName({ variant: "primary" })}
          >
            Zelt anlegen
          </Link>
        }
        loading={
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <SkeletonCard lines={2} />
              <SkeletonCard lines={2} />
              <SkeletonCard lines={2} />
              <SkeletonCard lines={2} />
            </div>
            <SkeletonCard lines={4} />
          </div>
        }
      >
        {(data) => {
          const activeTent =
            data.tents.find((tent) => tent.active) ?? data.tents[0] ?? null;
          const otherTents = data.tents.filter(
            (tent) => tent.id !== activeTent?.id,
          );
          const current = data.current;
          const timestamp = current.timestamp;
          const stale = isStale(timestamp);
          const offline = stale || !timestamp;
          const lastLog = data.logs[0] ?? null;
          const metricKeys: ClimateKey[] = ["temp", "rh", "vpd", "co2"];

          return (
            <div className="space-y-5">
              <div className="tent-register flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant/70 bg-surface-container-low p-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-lg border border-outline-variant bg-surface-container">
                    <Tent
                      className="size-5 text-on-surface-variant"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-on-surface">
                      {activeTent?.name ?? "Kein aktives Zelt"}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-outline">
                      {activeTent?.source_mode
                        ? `Quelle ${activeTent.source_mode}`
                        : "Quelle: keine Angabe"}{" "}
                      · Zielprofil {TARGET_PROFILE.phase}
                      {activeTent?.source_mode === "manual"
                        ? " (Demo-Zuordnung)"
                        : ""}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="accent" dot>
                    Aktiv
                  </Badge>
                  <Link
                    to="/app/zelte"
                    className="inline-flex min-h-11 items-center gap-1 text-xs text-on-surface-variant hover:text-on-surface"
                  >
                    Zelte verwalten{" "}
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {offline ? (
                <div className="sensor-offline">
                  <Notice
                    tone="warning"
                    icon={WifiOff}
                    title={
                      timestamp
                        ? `Sensor offline seit ${formatAge(timestamp)}`
                        : "Sensor offline – kein Messzeitpunkt"
                    }
                  >
                    {timestamp
                      ? `Letzter empfangener Wert: ${formatDateTime(timestamp)}. Er wird nicht als aktueller Messwert dargestellt.`
                      : "Für dieses Zelt liegt kein Messzeitpunkt vor. Es werden keine Werte geschätzt."}
                  </Notice>
                </div>
              ) : (
                <Notice
                  tone="success"
                  icon={CheckCircle2}
                  title="Sensordaten aktuell"
                >
                  Messzeitpunkt: {formatDateTime(timestamp)}.
                </Notice>
              )}

              <section aria-labelledby="climate-heading">
                <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h2
                      id="climate-heading"
                      className="text-xl text-on-surface"
                    >
                      Klima im aktiven Zelt
                    </h2>
                    <p className="mt-1 text-xs leading-5 text-on-surface-variant">
                      Messzeitpunkt:{" "}
                      <span className="font-mono">
                        {formatDateTime(timestamp)}
                      </span>{" "}
                      · {offline ? "Wert veraltet" : "Wert frisch"}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-outline">
                    Ziel · {TARGET_PROFILE.phase}
                  </span>
                </div>
                <div className="instrument-grid grid grid-cols-2 gap-3 xl:grid-cols-4">
                  {metricKeys.map((key) => {
                    const range = targetFor(key);
                    const rawValue = current[key];
                    const value =
                      typeof rawValue === "number" ? rawValue : null;
                    const assessment = assessValue(key, value, range);
                    const tone =
                      offline && value !== null ? "offline" : assessment.tone;
                    const status =
                      value === null
                        ? "keine Angabe"
                        : offline
                          ? `${assessment.label} · Sensor veraltet`
                          : assessment.label;
                    return (
                      <Instrument
                        key={key}
                        label={CLIMATE_META[key].label}
                        value={value}
                        range={range}
                        icon={metricIcons[key]}
                        tone={tone}
                        status={status}
                        hint={key === "vpd" ? CLIMATE_META.vpd.hint : undefined}
                        timestamp={timestamp}
                        history={history}
                        metric={key}
                      />
                    );
                  })}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-outline-variant/60 bg-surface-container-low px-3.5 py-2.5 text-[11px] leading-5 text-outline">
                  <span>Weitere Kanäle:</span>
                  <span>
                    Licht{" "}
                    {current.lux === null
                      ? "keine Angabe"
                      : `${formatNumber(current.lux)} lx`}
                  </span>
                  <span>
                    PAR{" "}
                    {current.par === null
                      ? "keine Angabe"
                      : `${formatNumber(current.par)} µmol/m²/s`}
                  </span>
                  <span>
                    Bodenfeuchte{" "}
                    {current.soil === null
                      ? "keine Angabe"
                      : `${formatDecimal(current.soil, 1)} %`}
                  </span>
                </div>
                <p className="mt-2 text-[11px] leading-5 text-outline">
                  Zielbereiche sind ein App-Zielprofil, keine Messwerte.
                  Fehlende Kanäle bleiben „keine Angabe“.
                </p>
              </section>

              <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
                <section aria-labelledby="last-log-heading">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2
                      id="last-log-heading"
                      className="text-xl text-on-surface"
                    >
                      Letzter Tagebucheintrag
                    </h2>
                    <Link
                      to="/app/tagebuch"
                      className="inline-flex min-h-11 items-center gap-1 text-xs text-on-surface-variant hover:text-on-surface"
                    >
                      Alle Einträge{" "}
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                  {lastLog ? (
                    <GrowLogCard log={lastLog} compact />
                  ) : (
                    <Card className="p-5">
                      <BookOpenText
                        className="size-5 text-outline"
                        aria-hidden="true"
                      />
                      <h3 className="mt-3 text-lg text-on-surface">
                        Noch kein Eintrag
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                        Für den letzten Stand liegt kein Tagebucheintrag vor.
                      </p>
                    </Card>
                  )}
                </section>
                <section aria-labelledby="other-tents-heading">
                  <h2
                    id="other-tents-heading"
                    className="mb-3 text-xl text-on-surface"
                  >
                    Weitere Zelte
                  </h2>
                  <div className="space-y-3">
                    {otherTents.length === 0 ? (
                      <Card className="p-4">
                        <p className="text-sm text-on-surface">
                          Kein weiteres Zelt.
                        </p>
                        <Link
                          to="/app/zelte"
                          className="mt-2 inline-flex min-h-11 items-center gap-1 text-xs text-secondary"
                        >
                          Zelt anlegen{" "}
                          <Plus className="size-3.5" aria-hidden="true" />
                        </Link>
                      </Card>
                    ) : (
                      otherTents.map((tent) => (
                        <Card key={tent.id} className="p-4">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-medium text-on-surface">
                              {tent.name}
                            </p>
                            <Badge tone="offline">inaktiv</Badge>
                          </div>
                          <p className="mt-2 text-xs leading-5 text-on-surface-variant">
                            Für dieses Zelt liegt kein Messwert vor. Die
                            Demo-Telemetrie ist dem aktiven Zelt zugeordnet.
                          </p>
                        </Card>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </div>
          );
        }}
      </DataState>
    </AppPageFrame>
  );
}

export function TentsPage() {
  const [version, setVersion] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [renaming, setRenaming] = useState<TentType | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [pending, setPending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const tents = useApiResource(() => listTents(), [version]);

  const resetFeedback = () => {
    setActionError(null);
    setSuccess(null);
  };

  const create = async () => {
    setPending(true);
    resetFeedback();
    try {
      const tent = await createTent(newName);
      setNewName("");
      setCreateOpen(false);
      setVersion((value) => value + 1);
      setSuccess(`„${tent.name}“ wurde für diese Sitzung angelegt.`);
    } catch (caught) {
      setActionError(
        caught instanceof ApiError
          ? caught.message
          : "Das Zelt konnte nicht angelegt werden.",
      );
    } finally {
      setPending(false);
    }
  };

  const rename = async () => {
    if (!renaming) return;
    setPending(true);
    resetFeedback();
    try {
      const tent = await renameTent(renaming.id, renameValue);
      setRenaming(null);
      setVersion((value) => value + 1);
      setSuccess(`Zelt wurde in „${tent.name}“ umbenannt.`);
    } catch (caught) {
      setActionError(
        caught instanceof ApiError
          ? caught.message
          : "Das Zelt konnte nicht umbenannt werden.",
      );
    } finally {
      setPending(false);
    }
  };

  const activate = async (tent: TentType) => {
    setPending(true);
    resetFeedback();
    try {
      await setActiveTent(tent.id);
      setVersion((value) => value + 1);
      setSuccess(`„${tent.name}“ ist jetzt das aktive Zelt.`);
    } catch (caught) {
      setActionError(
        caught instanceof ApiError
          ? caught.message
          : "Das aktive Zelt konnte nicht gesetzt werden.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <AppPageFrame
      title="Zelte"
      description="Zelte anlegen, umbenennen und genau eines als aktiv setzen. Änderungen gelten im Demo-Modus nur für diese Sitzung."
      actions={
        <Button
          icon={Plus}
          onClick={() => {
            resetFeedback();
            setCreateOpen(true);
          }}
        >
          Zelt anlegen
        </Button>
      }
    >
      {IS_DEMO ? (
        <Notice tone="info" className="mb-4" title="Nur in dieser Sitzung">
          Neue und geänderte Zelte werden nicht dauerhaft gespeichert. Ein
          Neuladen stellt die Beispieldaten wieder her.
        </Notice>
      ) : null}
      {success ? (
        <Notice tone="success" className="mb-4">
          {success}
        </Notice>
      ) : null}
      {actionError ? (
        <Notice
          tone="danger"
          className="mb-4"
          title="Änderung nicht übernommen"
        >
          {actionError}
        </Notice>
      ) : null}

      <DataState
        status={tents.status}
        data={tents.data}
        error={tents.error}
        onRetry={tents.retry}
        isEmpty={(data) => data.length === 0}
        emptyTitle="Noch keine Zelte"
        emptyDescription="Lege dein erstes Zelt an. Sensoren und Geräte lassen sich in dieser Runde noch nicht verbinden."
        emptyAction={
          <Button icon={Plus} onClick={() => setCreateOpen(true)}>
            Erstes Zelt anlegen
          </Button>
        }
        loading={
          <div className="grid gap-3 sm:grid-cols-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        }
      >
        {(data) => (
          <ul className="grid list-none gap-3 sm:grid-cols-2">
            {data.map((tent) => {
              const sensorCount = Object.values(tent.sensors).reduce(
                (sum, entries) =>
                  sum + (Array.isArray(entries) ? entries.length : 0),
                0,
              );
              return (
                <Card
                  as="li"
                  key={tent.id}
                  className={
                    tent.active
                      ? "border-secondary/40 p-4 sm:p-5"
                      : "p-4 sm:p-5"
                  }
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-9 items-center justify-center rounded-lg border border-outline-variant bg-surface-container">
                        <Tent
                          className="size-4 text-on-surface-variant"
                          aria-hidden="true"
                        />
                      </span>
                      <div>
                        <h2 className="text-lg text-on-surface">{tent.name}</h2>
                        <p className="font-mono text-[10px] text-outline">
                          ID {tent.id} · Quelle {textOrNone(tent.source_mode)}
                        </p>
                      </div>
                    </div>
                    {tent.active ? (
                      <Badge tone="accent" dot>
                        Aktives Zelt
                      </Badge>
                    ) : (
                      <Badge tone="offline">Inaktiv</Badge>
                    )}
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-2 border-y border-outline-variant/50 py-3 text-xs">
                    <div>
                      <dt className="text-outline">Sensorkanäle</dt>
                      <dd className="mono-nums mt-1 text-on-surface">
                        {formatNumber(sensorCount)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-outline">Geräte</dt>
                      <dd className="mono-nums mt-1 text-on-surface">
                        {formatNumber(tent.devices.length)}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-xs leading-5 text-on-surface-variant">
                    Geräte:{" "}
                    {tent.devices.length > 0
                      ? tent.devices.map((device) => device.name).join(", ")
                      : "keine Angabe"}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant={tent.active ? "secondary" : "primary"}
                      disabled={tent.active || pending}
                      onClick={() => activate(tent)}
                    >
                      {tent.active ? "Aktiv" : "Aktiv setzen"}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={Pencil}
                      disabled={pending}
                      onClick={() => {
                        resetFeedback();
                        setRenaming(tent);
                        setRenameValue(tent.name);
                      }}
                    >
                      Umbenennen
                    </Button>
                    <Link
                      to="/app/klima"
                      className="inline-flex min-h-11 items-center px-2 text-xs text-on-surface-variant hover:text-on-surface"
                    >
                      Geräte im Klima
                    </Link>
                  </div>
                </Card>
              );
            })}
          </ul>
        )}
      </DataState>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Neues Zelt"
        description="Gib einen eindeutigen Namen an. Sensoren werden in dieser Runde noch nicht verdrahtet."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Abbrechen
            </Button>
            <Button
              type="submit"
              form="create-tent-form"
              loading={pending}
              disabled={newName.trim().length < 2}
            >
              Zelt anlegen
            </Button>
          </>
        }
      >
        <form
          id="create-tent-form"
          onSubmit={(event) => {
            event.preventDefault();
            create();
          }}
        >
          <Field
            label="Zeltname"
            htmlFor="new-tent-name"
            required
            hint="Zum Beispiel: Zelt 2 · 120×120"
          >
            <Input
              id="new-tent-name"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              maxLength={60}
              required
              autoFocus
            />
          </Field>
        </form>
      </Modal>

      <Modal
        open={renaming !== null}
        onClose={() => setRenaming(null)}
        title="Zelt umbenennen"
        description={renaming?.name}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRenaming(null)}>
              Abbrechen
            </Button>
            <Button
              type="submit"
              form="rename-tent-form"
              loading={pending}
              disabled={renameValue.trim().length < 2}
            >
              Speichern
            </Button>
          </>
        }
      >
        <form
          id="rename-tent-form"
          onSubmit={(event) => {
            event.preventDefault();
            rename();
          }}
        >
          <Field label="Neuer Name" htmlFor="rename-tent-name" required>
            <Input
              id="rename-tent-name"
              value={renameValue}
              onChange={(event) => setRenameValue(event.target.value)}
              maxLength={60}
              required
              autoFocus
            />
          </Field>
        </form>
      </Modal>
    </AppPageFrame>
  );
}

function GrowLogCard({
  log,
  compact = false,
}: {
  log: GrowLog;
  compact?: boolean;
}) {
  return (
    <Card as="article" className={compact ? "p-4 sm:p-5" : "p-4 sm:p-5"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone="outline">{phaseLabel(log.phase)}</Badge>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-outline">
          <CalendarClock className="size-3.5" aria-hidden="true" />{" "}
          {formatDateTime(log.timestamp)}
        </span>
      </div>
      <h3 className="mt-2.5 text-xl leading-6 text-on-surface">{log.title}</h3>
      <p className="mt-1 text-sm text-on-surface-variant">
        {textOrNone(log.strain)} · {textOrNone(log.node)}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-outline-variant/50 pt-3 sm:grid-cols-4">
        <div>
          <p className="text-[10px] uppercase tracking-wide text-outline">
            Tag
          </p>
          <p className="mono-nums mt-1 text-sm text-on-surface">
            {log.day === null ? "keine Angabe" : formatNumber(log.day)}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-outline">
            Höhe
          </p>
          <p className="mono-nums mt-1 text-sm text-on-surface">
            {log.height === null
              ? "keine Angabe"
              : `${formatDecimal(log.height, 1)} cm`}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-outline">pH</p>
          <p className="mono-nums mt-1 text-sm text-on-surface">
            {log.pH === null ? "keine Angabe" : formatDecimal(log.pH, 2)}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-outline">EC</p>
          <p className="mono-nums mt-1 text-sm text-on-surface">
            {log.ec === null
              ? "keine Angabe"
              : `${formatDecimal(log.ec, 2)} mS/cm`}
          </p>
        </div>
      </div>
      {!compact ? (
        <p className="mt-3 text-xs leading-5 text-on-surface-variant">
          Dünger: {textOrNone(log.fertilizer)}
        </p>
      ) : null}
    </Card>
  );
}

export function LogbookPage() {
  const logs = useApiResource(getGrowLogs, []);

  return (
    <AppPageFrame
      title="Grow-Tagebuch"
      description="Einträge mit Phase, Messwerten und Düngergabe. Neue Einträge lassen sich in dieser Runde noch nicht erstellen."
      actions={
        <Badge tone="outline">Neuer Eintrag: noch nicht verfügbar</Badge>
      }
    >
      <Notice tone="info" className="mb-4" title="Eintrag anlegen">
        Das Bearbeiten und Anlegen von Tagebucheinträgen ist noch nicht
        verfügbar. Die vorhandenen Einträge stammen aus den Demo-Daten und
        werden nicht verändert.
      </Notice>
      <DataState
        status={logs.status}
        data={logs.data}
        error={logs.error}
        onRetry={logs.retry}
        isEmpty={(data) => data.length === 0}
        emptyTitle="Noch keine Einträge"
        emptyDescription="Für die geladenen Zelte gibt es keine Tagebucheinträge."
        loading={
          <div className="space-y-3">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        }
      >
        {(data) => (
          <>
            <p className="mb-3 font-mono text-[11px] text-outline">
              {formatNumber(data.length)} Einträge · neueste zuerst
            </p>
            <div className="space-y-3">
              {data.map((log) => (
                <GrowLogCard key={log.id} log={log} />
              ))}
            </div>
          </>
        )}
      </DataState>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          to="/app/klima"
          className={buttonClassName({ variant: "secondary", size: "sm" })}
        >
          <Gauge className="size-4" aria-hidden="true" /> Klima prüfen
        </Link>
        <Link
          to="/app/mehr"
          className={buttonClassName({ variant: "ghost", size: "sm" })}
        >
          Konto & Einstellungen{" "}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </AppPageFrame>
  );
}

export function MorePage() {
  const session = useSession();

  if (!session) return null;

  return (
    <AppPageFrame
      title="Konto & Einstellungen"
      description="Deine Sitzung, Anzeigeoptionen und ehrliche Grenzen dieser Runde."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center gap-2">
            <UserRound className="size-4 text-outline" aria-hidden="true" />
            <h2 className="text-lg text-on-surface">Konto</h2>
          </div>
          <dl className="mt-3 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3 border-b border-outline-variant/50 pb-2.5">
              <dt className="text-on-surface-variant">Name</dt>
              <dd className="text-on-surface">{session.user.display_name}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-outline-variant/50 pb-2.5">
              <dt className="text-on-surface-variant">E-Mail</dt>
              <dd className="break-all text-right text-on-surface">
                {session.user.email}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-outline-variant/50 pb-2.5">
              <dt className="text-on-surface-variant">Rolle</dt>
              <dd className="font-mono text-xs uppercase text-on-surface">
                {session.user.role}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-on-surface-variant">Konto seit</dt>
              <dd className="mono-nums text-on-surface">
                {formatDate(session.user.created_at)}
              </dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              icon={FlaskConical}
              onClick={() => {
                logout();
              }}
            >
              Abmelden
            </Button>
            {session.user.role === "admin" ? (
              <Link
                to="/admin"
                className={buttonClassName({ variant: "secondary" })}
              >
                Adminbereich
              </Link>
            ) : null}
          </div>
          {IS_DEMO ? (
            <p className="mt-3 text-[11px] leading-5 text-outline">
              Demo-Sitzung: Kontoangaben stammen aus den Beispieldateien. Die
              Anmeldung bleibt lokal in diesem Browser.
            </p>
          ) : null}
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Gauge className="size-4 text-outline" aria-hidden="true" />
            <h2 className="text-lg text-on-surface">Darstellung</h2>
          </div>
          <dl className="mt-3 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3 border-b border-outline-variant/50 pb-2.5">
              <dt className="text-on-surface-variant">Sprache</dt>
              <dd className="text-on-surface">Deutsch</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-outline-variant/50 pb-2.5">
              <dt className="text-on-surface-variant">Einheiten</dt>
              <dd className="text-on-surface">°C · % · kPa · ppm</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-on-surface-variant">Zielprofil</dt>
              <dd className="text-right text-on-surface">
                {TARGET_PROFILE.phase}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-5 text-on-surface-variant">
            Zielbereiche sind eine App-Konfiguration. Das Anpassen des Profils
            ist noch nicht verfügbar.
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Activity className="size-4 text-outline" aria-hidden="true" />
            <h2 className="text-lg text-on-surface">Benachrichtigungen</h2>
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-outline-variant/60 bg-surface-container p-3">
            <div>
              <p className="text-sm text-on-surface">
                Sensor- und Grenzwertalarme
              </p>
              <p className="mt-1 text-xs text-outline">
                Versand ist noch nicht verfügbar.
              </p>
            </div>
            <button
              type="button"
              disabled
              className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-outline-variant bg-surface-container-highest px-1"
              aria-label="Benachrichtigungen – noch nicht verfügbar"
              aria-disabled="true"
            >
              <span className="size-5 rounded-full bg-outline" />
            </button>
          </div>
          <p className="mt-3 text-xs leading-5 text-on-surface-variant">
            Es werden in dieser Runde keine Push-Nachrichten, E-Mails oder
            Webhooks eingerichtet.
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <BookOpenText className="size-4 text-outline" aria-hidden="true" />
            <h2 className="text-lg text-on-surface">Daten & Schutz</h2>
          </div>
          <div className="mt-3 space-y-2.5 text-sm">
            <Link
              to="/download"
              className="flex min-h-11 items-center justify-between gap-2 rounded-md border border-outline-variant/60 px-3 py-2 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
            >
              Apps & Verfügbarkeit{" "}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              to="/support"
              className="flex min-h-11 items-center justify-between gap-2 rounded-md border border-outline-variant/60 px-3 py-2 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
            >
              Support & Fehler melden{" "}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <div className="flex items-center justify-between gap-2 rounded-md border border-outline-variant/60 px-3 py-2 text-on-surface-variant">
              Datenexport{" "}
              <span className="text-[10px] text-outline">
                noch nicht verfügbar
              </span>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to="/impressum"
              className={buttonClassName({ variant: "ghost", size: "sm" })}
            >
              Impressum
            </Link>
            <Link
              to="/datenschutz"
              className={buttonClassName({ variant: "ghost", size: "sm" })}
            >
              Datenschutz
            </Link>
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg text-on-surface">
                Altersabfrage erneut anzeigen
              </h2>
              <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                Entfernt die lokale Altersbestätigung und lädt die Ansicht neu.
                Es werden keine Kontodaten gelöscht.
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={() => {
                setAgeConsent(false);
                window.location.reload();
              }}
            >
              Altersabfrage zurücksetzen
            </Button>
          </div>
        </Card>

        <Notice tone="warning" title="Aktive Sitzung beenden">
          Abmelden entfernt die lokale Sitzung. In der Demo werden keine Zelte
          oder Einstellungen auf einem Server gespeichert.
          <div className="mt-2 flex gap-2">
            <Button variant="danger" size="sm" onClick={() => logout()}>
              Jetzt abmelden
            </Button>
            <Link
              to="/"
              className={buttonClassName({ variant: "ghost", size: "sm" })}
            >
              Zur öffentlichen Seite
            </Link>
          </div>
        </Notice>
      </div>
    </AppPageFrame>
  );
}
