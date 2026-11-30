import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  CheckCircle2,
  Clock3,
  Gauge,
  Power,
  PowerOff,
  RefreshCw,
  ShieldQuestion,
  Tent,
  WifiOff,
} from "lucide-react";
import {
  getCurrentTelemetry,
  getTelemetryHistory,
  CLIMATE_META,
  formatTarget,
  TARGET_PROFILE,
  targetFor,
  type ClimateKey,
} from "@/api/telemetry";
import { listTents, readDevices, setDeviceState } from "@/api/tents";
import { useApiResource } from "@/api/useApiResource";
import { ApiError } from "@/api/client";
import { IS_DEMO } from "@/api/mode";
import {
  Badge,
  Button,
  Card,
  DataState,
  EmptyState,
  Modal,
  Notice,
  SkeletonCard,
  Tabs,
} from "@/design";
import {
  formatAge,
  formatChartTime,
  formatDateTime,
  formatDecimal,
  isStale,
} from "@/shared/format";
import { AppPageFrame } from "@/worlds/app/AppLayout";
import type { DeviceState } from "@/api/types";
import { motionDuration, useMotionSettings } from "@/shared/motion";

type WindowMinutes = 60 | 360 | 1440;

const windowTabs = [
  { id: "60", label: "1 h" },
  { id: "360", label: "6 h" },
  { id: "1440", label: "24 h" },
];

export function ClimatePage() {
  const { reduced } = useMotionSettings();
  const hasDrawn = useRef(false);
  const [minutes, setMinutes] = useState<WindowMinutes>(360);
  const [metric, setMetric] = useState<ClimateKey>("temp");
  const [deviceStates, setDeviceStates] = useState<DeviceState[]>([]);
  const [confirm, setConfirm] = useState<{
    id: string;
    name: string;
    target: boolean;
  } | null>(null);
  const [switching, setSwitching] = useState(false);
  const [deviceError, setDeviceError] = useState<string | null>(null);

  const climate = useApiResource(async () => {
    const [tents, current, history] = await Promise.all([
      listTents(),
      getCurrentTelemetry(),
      getTelemetryHistory(minutes),
    ]);
    return {
      tents,
      activeTent: tents.find((tent) => tent.active) ?? tents[0] ?? null,
      current,
      history,
    };
  }, [minutes]);

  const activeTent = climate.data?.activeTent ?? null;
  const devices = useApiResource(
    async () => (activeTent ? readDevices(activeTent.id) : []),
    [activeTent?.id],
  );

  useEffect(() => {
    if (devices.data) setDeviceStates(devices.data);
  }, [devices.data]);

  const range = targetFor(metric);
  const history = climate.data?.history ?? [];
  const numericValues = history
    .map((point) => point[metric])
    .filter(
      (value): value is number =>
        typeof value === "number" && Number.isFinite(value),
    );
  const lastValue =
    numericValues.length > 0 ? numericValues[numericValues.length - 1] : null;
  const domain = useMemo(() => {
    const values = [...numericValues, range.min, range.max];
    if (values.length === 0) return [0, 1];
    const min = Math.min(...values);
    const max = Math.max(...values);
    const padding = Math.max((max - min) * 0.15, range.unit === "°C" ? 1 : 0.1);
    return [
      Number((min - padding).toFixed(3)),
      Number((max + padding).toFixed(3)),
    ];
  }, [numericValues, range.min, range.max, range.unit]);

  const chartData = history.map((point) => ({
    ...point,
    label: formatChartTime(point.timestamp),
  }));
  const current = climate.data?.current ?? null;
  const currentStale = current ? isStale(current.timestamp) : true;
  const activeOnline = !currentStale && current?.timestamp;

  const askSwitch = (device: DeviceState, target: boolean) => {
    setDeviceError(null);
    setConfirm({ id: device.id, name: device.name, target });
  };

  const confirmSwitch = async () => {
    if (!confirm || !activeTent) return;
    setSwitching(true);
    setDeviceError(null);
    try {
      const fresh = await setDeviceState(
        activeTent.id,
        confirm.id,
        confirm.target,
      );
      // Only a fresh read may change what the interface shows.
      setDeviceStates(fresh);
      setConfirm(null);
    } catch (caught) {
      setDeviceError(
        caught instanceof ApiError
          ? caught.message
          : "Der Gerätezustand konnte nicht gelesen werden.",
      );
    } finally {
      setSwitching(false);
    }
  };

  return (
    <AppPageFrame
      title="Klima"
      description="Verlauf mit Zielbereich-Band. Die Zeitfenster beziehen sich auf den jeweils letzten Datenpunkt im geladenen Verlauf."
      actions={
        <>
          {activeOnline ? (
            <Badge tone="accent" icon={CheckCircle2}>
              Sensor aktuell
            </Badge>
          ) : (
            <Badge tone="offline" icon={WifiOff}>
              Sensor offline
            </Badge>
          )}
          <Button
            variant="secondary"
            size="sm"
            icon={RefreshCw}
            onClick={() => {
              climate.retry();
              devices.retry();
            }}
          >
            Erneut laden
          </Button>
        </>
      }
    >
      <DataState
        status={climate.status}
        data={climate.data}
        error={climate.error}
        onRetry={climate.retry}
        isEmpty={(data) => data.tents.length === 0 || data.activeTent === null}
        emptyTitle="Kein Zelt für die Klimaansicht"
        emptyDescription="Lege ein Zelt an und setze es aktiv, damit Messwerte zugeordnet werden können."
        emptyAction={
          <Link
            to="/app/zelte"
            className="inline-flex min-h-11 items-center text-sm font-medium text-secondary"
          >
            Zelte verwalten
          </Link>
        }
        loading={
          <div className="space-y-4">
            <SkeletonCard lines={2} />
            <SkeletonCard lines={8} />
            <SkeletonCard lines={3} />
          </div>
        }
      >
        {(data) => (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant/70 bg-surface-container-low p-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg border border-outline-variant bg-surface-container">
                  <Tent
                    className="size-5 text-on-surface-variant"
                    aria-hidden="true"
                  />
                </span>
                <div>
                  <p className="text-sm font-medium text-on-surface">
                    {data.activeTent?.name ?? "kein aktives Zelt"}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-outline">
                    Zielprofil {TARGET_PROFILE.phase} · Fenster{" "}
                    {minutes === 60
                      ? "1 Stunde"
                      : minutes === 360
                        ? "6 Stunden"
                        : "24 Stunden"}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] uppercase tracking-wide text-outline">
                  Letzter Messwert
                </p>
                <p className="mono-nums mt-0.5 text-xs text-on-surface">
                  {current ? formatDateTime(current.timestamp) : "keine Angabe"}
                </p>
              </div>
            </div>

            {currentStale ? (
              <Notice
                tone="warning"
                icon={WifiOff}
                title={
                  current?.timestamp
                    ? `Sensor offline seit ${formatAge(current.timestamp)}`
                    : "Sensor offline – kein Messzeitpunkt"
                }
              >
                {current?.timestamp
                  ? `Der letzte Wert ist vom ${formatDateTime(current.timestamp)}. Die Oberfläche kennzeichnet ihn als veraltet und zeigt ihn nicht als frischen Messwert.`
                  : "Es liegt kein Zeitstempel vor. Werte werden nicht geschätzt."}
              </Notice>
            ) : (
              <Notice
                tone="success"
                icon={CheckCircle2}
                title="Sensordaten aktuell"
              >
                Messzeitpunkt {formatDateTime(current?.timestamp)}.
              </Notice>
            )}

            <Card className="p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-outline">
                    Verlauf
                  </p>
                  <h2 className="mt-1 text-xl text-on-surface">
                    {CLIMATE_META[metric].label}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-on-surface-variant">
                    {CLIMATE_META[metric].hint}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="rounded-lg border border-outline-variant/60 bg-surface-container px-3 py-2 text-right">
                    <p className="text-[10px] uppercase tracking-wide text-outline">
                      Letzter Wert
                    </p>
                    <p className="mono-nums mt-0.5 text-sm text-on-surface">
                      {lastValue === null
                        ? "keine Angabe"
                        : `${formatDecimal(lastValue, range.digits)} ${range.unit}`}
                    </p>
                  </div>
                  <div className="rounded-lg border border-secondary/30 bg-secondary/5 px-3 py-2 text-right">
                    <p className="text-[10px] uppercase tracking-wide text-secondary">
                      Zielbereich
                    </p>
                    <p className="mono-nums mt-0.5 text-sm text-on-surface">
                      {formatTarget(range)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                <Tabs
                  items={Object.entries(CLIMATE_META).map(([id, meta]) => ({
                    id,
                    label: meta.label,
                  }))}
                  value={metric}
                  onChange={(value) => setMetric(value as ClimateKey)}
                  label="Messgröße wählen"
                  className="border-b-0"
                />
                <div
                  className="inline-flex w-fit rounded-lg border border-outline-variant/70 bg-surface-container-low p-0.5"
                  role="group"
                  aria-label="Zeitfenster wählen"
                >
                  {windowTabs.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={minutes === Number(item.id)}
                      onClick={() =>
                        setMinutes(Number(item.id) as WindowMinutes)
                      }
                      className={`min-h-11 rounded-md px-3 text-xs font-medium ${minutes === Number(item.id) ? "bg-surface-container-highest text-secondary" : "text-on-surface-variant hover:text-on-surface"}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {numericValues.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    icon={Activity}
                    title="Keine Werte für diese Messgröße"
                    description={`Im gewählten Zeitfenster liegt für „${CLIMATE_META[metric].label}“ kein Wert vor. Es werden keine Werte interpoliert.`}
                  />
                </div>
              ) : (
                <div className="climate-chart mt-5">
                  <div
                    aria-hidden="true"
                    className="h-[260px] w-full sm:h-[300px]"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={chartData}
                        margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient
                            id="climate-fill"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#dde4e2"
                              stopOpacity={0.16}
                            />
                            <stop
                              offset="100%"
                              stopColor="#dde4e2"
                              stopOpacity={0.01}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          stroke="#2f3635"
                          strokeDasharray="3 4"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="label"
                          tick={{
                            fill: "#86948c",
                            fontSize: 10,
                            fontFamily: "JetBrains Mono, monospace",
                          }}
                          tickLine={false}
                          axisLine={{ stroke: "#3d4a43" }}
                          minTickGap={32}
                        />
                        <YAxis
                          domain={domain}
                          tick={{
                            fill: "#86948c",
                            fontSize: 10,
                            fontFamily: "JetBrains Mono, monospace",
                          }}
                          tickLine={false}
                          axisLine={false}
                          width={52}
                          tickFormatter={(value: number) =>
                            formatDecimal(value, range.digits)
                          }
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#161d1c",
                            border: "1px solid #3d4a43",
                            borderRadius: 8,
                            fontSize: 12,
                            color: "#dde4e2",
                          }}
                          labelStyle={{
                            color: "#bbcac1",
                            fontFamily: "JetBrains Mono, monospace",
                            fontSize: 11,
                          }}
                          formatter={(value) => [
                            `${formatDecimal(typeof value === "number" ? value : Number(value), range.digits)} ${range.unit}`,
                            CLIMATE_META[metric].label,
                          ]}
                          labelFormatter={(label) => `${label} Uhr`}
                        />
                        <ReferenceArea
                          y1={range.min}
                          y2={range.max}
                          fill="#40e799"
                          fillOpacity={0.09}
                          stroke="#40e799"
                          strokeOpacity={0.28}
                          strokeDasharray="3 3"
                        />
                        <Area
                          type="monotone"
                          dataKey={metric}
                          name={CLIMATE_META[metric].label}
                          stroke="#b0efc1"
                          strokeWidth={2}
                          fill="url(#climate-fill)"
                          connectNulls={false}
                          dot={false}
                          activeDot={{
                            r: 3,
                            fill: "#40e799",
                            stroke: "#0e1514",
                            strokeWidth: 2,
                          }}
                          isAnimationActive={!reduced && !hasDrawn.current}
                          animationDuration={motionDuration("draw") * 1000}
                          animationEasing="ease-out"
                          onAnimationEnd={() => {
                            hasDrawn.current = true;
                          }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-outline">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="inline-block h-0.5 w-5 bg-on-surface"
                        aria-hidden="true"
                      />{" "}
                      gemessener Verlauf
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="inline-block size-3 border border-secondary/50 bg-secondary/15"
                        aria-hidden="true"
                      />{" "}
                      Zielbereich (App-Profil)
                    </span>
                    <span className="font-mono">
                      {history.length} Datenpunkte ·{" "}
                      {formatDateTime(history[history.length - 1]?.timestamp)}
                    </span>
                  </div>
                  <div className="sr-only">
                    <p>
                      Zusammenfassung der Messgröße {CLIMATE_META[metric].label}
                      :
                    </p>
                    <ul>
                      {history.map((point) => (
                        <li key={point.timestamp}>
                          {formatChartTime(point.timestamp)} Uhr:{" "}
                          {point[metric] === null
                            ? "keine Angabe"
                            : `${formatDecimal(point[metric], range.digits)} ${range.unit}`}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </Card>

            <section aria-labelledby="devices-heading">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 id="devices-heading" className="text-xl text-on-surface">
                    Geräte
                  </h2>
                  <p className="mt-1 text-sm text-on-surface-variant">
                    Schalten nur nach Bestätigung und erst nach einer erneuten
                    Zustandslesung anzeigen.
                  </p>
                </div>
                <Gauge className="size-4 text-outline" aria-hidden="true" />
              </div>
              <Notice tone="info" className="mb-3">
                {IS_DEMO
                  ? "Demo-Geräte: Es wird kein reales Gerät geschaltet. Der angezeigte Zustand stammt aus dem neu gelesenen Demo-Speicher dieser Sitzung und ist nach dem Neuladen wieder unbekannt."
                  : "Der Zustand wird nach dem Schalten erneut von der API gelesen, bevor er hier erscheint."}
              </Notice>
              {deviceError ? (
                <Notice
                  tone="danger"
                  className="mb-3"
                  title="Gerätezustand nicht übernommen"
                >
                  {deviceError}
                </Notice>
              ) : null}
              <DataState
                status={devices.status}
                data={deviceStates}
                error={devices.error}
                onRetry={devices.retry}
                isEmpty={(data) => data.length === 0}
                emptyTitle="Keine Geräte für dieses Zelt"
                emptyDescription="In den geladenen Zeltdaten sind keine schaltbaren Geräte hinterlegt. Es gibt nichts zu schalten."
                loading={
                  <div className="grid gap-3 sm:grid-cols-2">
                    <SkeletonCard lines={2} />
                    <SkeletonCard lines={2} />
                  </div>
                }
              >
                {(data) => (
                  <ul className="grid list-none gap-3 sm:grid-cols-2">
                    {data.map((device) => {
                      const known = device.on !== null;
                      const isOn = device.on === true;
                      return (
                        <Card as="li" key={device.id} className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <span className="flex size-9 items-center justify-center rounded-lg border border-outline-variant bg-surface-container">
                                {isOn ? (
                                  <Power
                                    className="size-4 text-on-surface-variant"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <PowerOff
                                    className="size-4 text-outline"
                                    aria-hidden="true"
                                  />
                                )}
                              </span>
                              <div>
                                <p className="text-sm font-medium text-on-surface">
                                  {device.name}
                                </p>
                                <p className="mt-0.5 font-mono text-[10px] text-outline">
                                  {device.kind} · {device.id}
                                </p>
                              </div>
                            </div>
                            <Badge
                              tone={known ? "neutral" : "offline"}
                              icon={known ? undefined : ShieldQuestion}
                            >
                              {known ? (isOn ? "an" : "aus") : "unbekannt"}
                            </Badge>
                          </div>
                          <p className="mt-3 flex items-center gap-1.5 text-[11px] leading-5 text-outline">
                            <Clock3 className="size-3.5" aria-hidden="true" />
                            {device.lastReadAt
                              ? `Zuletzt gelesen: ${formatDateTime(device.lastReadAt)}`
                              : "Noch kein Zustand gelesen"}
                          </p>
                          <Button
                            className="mt-3 w-full"
                            size="sm"
                            variant="secondary"
                            icon={isOn ? PowerOff : Power}
                            onClick={() => askSwitch(device, !isOn)}
                          >
                            {known
                              ? isOn
                                ? "Ausschalten"
                                : "Einschalten"
                              : "Einschalten"}
                          </Button>
                        </Card>
                      );
                    })}
                  </ul>
                )}
              </DataState>
            </section>
          </div>
        )}
      </DataState>

      <Modal
        open={confirm !== null}
        onClose={() => {
          if (!switching) setConfirm(null);
        }}
        title={confirm?.target ? "Gerät einschalten?" : "Gerät ausschalten?"}
        description={
          confirm
            ? `${confirm.name} wird nach deiner Bestätigung geschaltet. Danach wird der Zustand neu gelesen.`
            : undefined
        }
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setConfirm(null)}
              disabled={switching}
            >
              Abbrechen
            </Button>
            <Button onClick={confirmSwitch} loading={switching}>
              {confirm?.target ? "Jetzt einschalten" : "Jetzt ausschalten"}
            </Button>
          </>
        }
      >
        <dl className="space-y-2 rounded-lg border border-outline-variant/60 bg-surface-container p-3.5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-on-surface-variant">Zielzustand</dt>
            <dd className="font-medium text-on-surface">
              {confirm?.target ? "an" : "aus"}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-on-surface-variant">Anzeige</dt>
            <dd className="text-on-surface">erst nach neuer Lesung</dd>
          </div>
        </dl>
      </Modal>
    </AppPageFrame>
  );
}
