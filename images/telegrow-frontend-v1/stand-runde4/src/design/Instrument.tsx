import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import type { TargetRange, TelemetryPoint } from "@/api/types";
import type { ClimateKey, StatusTone } from "@/api/telemetry";
import type { ResourceState } from "@/api/useApiResource";
import { formatTarget } from "@/api/telemetry";
import {
  formatChartTime,
  formatDateTime,
  formatDecimal,
} from "@/shared/format";
import {
  AnimatedNumber,
  DrawPath,
  motionDuration,
  useMotionSettings,
} from "@/shared/motion";
import { cn } from "@/utils/cn";

function Sparkline({
  resource,
  metric,
  offline,
}: {
  resource: ResourceState<TelemetryPoint[]>;
  metric: ClimateKey;
  offline: boolean;
}) {
  if (resource.status === "loading")
    return (
      <div
        className="h-9 animate-pulse rounded bg-surface-container"
        aria-label="Daten werden geladen"
      />
    );
  if (resource.status === "error")
    return (
      <button
        type="button"
        className="min-h-11 text-[10px] text-on-surface-variant underline"
        onClick={resource.retry}
      >
        Erneut versuchen
      </button>
    );
  const points = resource.data ?? [];
  const values = points
    .map((point) => point[metric])
    .filter(
      (value): value is number => value !== null && Number.isFinite(value),
    );
  if (values.length < 2)
    return (
      <p className="flex h-9 items-center text-[10px] text-outline">
        keine Angabe
      </p>
    );
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || Math.max(max * 0.05, 1);
  const first = new Date(points[0].timestamp).getTime();
  const last = new Date(points[points.length - 1].timestamp).getTime();
  let wasGap = true;
  const d = points
    .map((point) => {
      const value = point[metric];
      if (value === null) {
        wasGap = true;
        return "";
      }
      const x =
        1 +
        ((new Date(point.timestamp).getTime() - first) / (last - first || 1)) *
          238;
      const y = 29 - ((value - min) / span) * 22;
      const command = `${wasGap ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
      wasGap = false;
      return command;
    })
    .join(" ");
  return (
    <svg
      viewBox="0 0 240 36"
      preserveAspectRatio="none"
      role="img"
      aria-label={`Verlauf ${formatChartTime(points[0].timestamp)} bis ${formatChartTime(points[points.length - 1].timestamp)} Uhr. ${values.map((value) => formatDecimal(value, 2)).join(", ")}`}
    >
      <path d="M0 34H240" stroke="#70857430" strokeDasharray="2 6" />
      <DrawPath
        d={d}
        stroke={offline ? "#94a396" : "#8bdca5"}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Instrument({
  label,
  value,
  range,
  icon: Icon,
  status,
  tone,
  hint,
  timestamp,
  history,
  metric,
}: {
  label: string;
  value: number | null;
  range: TargetRange;
  icon: LucideIcon;
  status: string;
  tone: StatusTone;
  hint?: string;
  timestamp: string | null;
  history: ResourceState<TelemetryPoint[]>;
  metric: ClimateKey;
}) {
  const offline = tone === "offline";
  const { reduced } = useMotionSettings();
  const previousTimestamp = useRef(timestamp);
  const [pulse, setPulse] = useState(false);
  useEffect(() => {
    if (timestamp !== previousTimestamp.current && !offline && !reduced) {
      setPulse(true);
      const timer = window.setTimeout(
        () => setPulse(false),
        motionDuration("number") * 1000,
      );
      previousTimestamp.current = timestamp;
      return () => clearTimeout(timer);
    }
  }, [timestamp, offline, reduced]);

  const span = range.max - range.min;
  const lower = Math.max(0, Math.min(range.min - span, value ?? range.min));
  const upper = Math.max(range.max + span, value ?? range.max);
  const position = (number: number) =>
    9 + ((number - lower) / (upper - lower || 1)) * 222;
  const StatusIcon = offline
    ? WifiOff
    : tone === "ok"
      ? CheckCircle2
      : tone === "warning"
        ? AlertTriangle
        : Info;
  return (
    <article
      className={cn(
        "instrument material-surface",
        offline ? "is-offline" : "is-online",
        pulse && "number-pulse",
      )}
      data-status={offline ? "offline" : tone}
    >
      <div className="instrument-label">
        <h3 className="font-sans font-medium tracking-normal">{label}</h3>
        <Icon className="size-4 text-outline" aria-hidden="true" />
      </div>
      <div
        className={cn(
          "instrument-value",
          offline ? "is-offline" : tone === "ok" && "is-ok",
        )}
      >
        <span>
          {value === null ? (
            <span className="text-xl">keine Angabe</span>
          ) : (
            <AnimatedNumber
              value={value}
              digits={range.digits}
              frozen={offline}
            />
          )}
        </span>
        {value !== null ? (
          <span className="instrument-unit">{range.unit}</span>
        ) : null}
      </div>
      <svg className="instrument-scale" viewBox="0 0 240 30" aria-hidden="true">
        <path d="M9 15H231" stroke="#76967b35" strokeWidth="3" />
        <path
          d={`M${position(range.min)} 15H${position(range.max)}`}
          stroke={offline ? "#90a39260" : "#6ddc9a"}
          strokeWidth="3"
        />
        {Array.from({ length: 25 }, (_, index) => (
          <path
            key={index}
            d={`M${9 + index * 9.25} ${index % 4 === 0 ? 21 : 23}v${index % 4 === 0 ? 6 : 4}`}
            stroke="#92a79770"
            strokeWidth=".7"
          />
        ))}
        {value !== null ? (
          <g transform={`translate(${position(value)},0)`}>
            <path d="M-3 2L0 7L3 2Z" fill={offline ? "#aebbb0" : "#c5ffd7"} />
            <path
              d="M0 8V20"
              stroke={offline ? "#b3c0b6" : "#bbffd0"}
              strokeWidth="1.5"
            />
          </g>
        ) : null}
      </svg>
      <div
        className={cn(
          "instrument-status",
          offline
            ? "text-status-offline"
            : tone === "ok"
              ? "text-secondary"
              : tone === "warning"
                ? "text-status-warn"
                : "text-outline",
        )}
      >
        <StatusIcon className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
        <span>{status}</span>
      </div>
      <p className="instrument-target mt-2">
        <span className="text-outline">Ziel</span> {formatTarget(range)}
      </p>
      {hint ? (
        <p className="instrument-hint">{hint}</p>
      ) : (
        <div className="h-[15px]" />
      )}
      <div className="instrument-history">
        <Sparkline resource={history} metric={metric} offline={offline} />
      </div>
      <p className="instrument-time">Messung {formatDateTime(timestamp)}</p>
    </article>
  );
}
