import { useMemo, useRef, type PointerEvent } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/shared/useReducedMotion";
import type { TelemetryPoint } from "@/api/types";
import { formatDecimal } from "@/shared/format";

export const phases = [
  { name: "Anzucht", min: 0.4, max: 0.8 },
  { name: "Vegetativ", min: 0.8, max: 1.2 },
  { name: "Blüte", min: 1, max: 1.5 },
] as const;
export const vpdAt = (temp: number, rh: number) =>
  0.6108 * Math.exp((17.27 * temp) / (temp + 237.3)) * (1 - rh / 100);
const saturation = (temp: number) =>
  0.6108 * Math.exp((17.27 * temp) / (temp + 237.3));
const X = (temp: number) => 57 + ((temp - 16) / 18) * 580;
const Y = (rh: number) => 285 - ((rh - 35) / 55) * 245;
function fieldColor(value: number): string {
  const stops = [
    [0.25, 30, 69, 91],
    [0.75, 28, 90, 80],
    [1.2, 74, 112, 66],
    [1.7, 136, 116, 53],
    [2.5, 128, 65, 45],
    [3.8, 96, 45, 49],
  ];
  const upper = stops.findIndex((s) => s[0] >= value);
  if (upper < 1) return upper === 0 ? "rgb(30,69,91)" : "rgb(96,45,49)";
  const a = stops[upper - 1],
    b = stops[upper];
  const t = (value - a[0]) / (b[0] - a[0]);
  return `rgb(${[1, 2, 3].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)).join(",")})`;
}
export function VpdMap({
  points,
  index,
  phase,
  offline,
  onSelect,
}: {
  points: TelemetryPoint[];
  index: number;
  phase: number;
  offline: boolean;
  onSelect: (index: number) => void;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const reduced = useReducedMotion();
  const target = phases[phase];
  const cells = useMemo(
    () =>
      Array.from({ length: 45 * 33 }, (_, i) => {
        const col = i % 45,
          row = Math.floor(i / 45);
        return (
          <rect
            key={i}
            x={X(16 + col * 0.4)}
            y={Y(90 - row * (55 / 33))}
            width={580 / 45 + 0.3}
            height={245 / 33 + 0.3}
            fill={fieldColor(
              vpdAt(16 + (col + 0.5) * 0.4, 90 - ((row + 0.5) * 55) / 33),
            )}
          />
        );
      }),
    [],
  );
  const band = useMemo(() => {
    const edge = (vpd: number, reverse: boolean) =>
      Array.from({ length: 61 }, (_, i) => {
        const t = 16 + (reverse ? 60 - i : i) * 0.3;
        return `${X(t)},${Y(100 * (1 - vpd / saturation(t)))}`;
      }).join(" ");
    return `${edge(target.min, false)} ${edge(target.max, true)}`;
  }, [target]);
  const path = points.reduce(
    (d, p, i) =>
      p.temp !== null && p.rh !== null
        ? `${d} ${i === 0 || points[i - 1].temp === null || points[i - 1].rh === null ? "M" : "L"}${X(p.temp)},${Y(p.rh)}`
        : d,
    "",
  );
  const current = points[index];
  const hasPoint = !offline && current?.temp != null && current?.rh != null;
  const pick = (e: PointerEvent<SVGSVGElement>) => {
    if (offline || !svg.current) return;
    const matrix = svg.current.getScreenCTM();
    if (!matrix) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    let best = -1,
      distance = Infinity;
    points.forEach((point, i) => {
      if (point.temp === null || point.rh === null) return;
      const d = Math.hypot(p.x - X(point.temp), p.y - Y(point.rh));
      if (d < distance) {
        distance = d;
        best = i;
      }
    });
    if (best >= 0) onSelect(best);
  };
  return (
    <svg
      ref={svg}
      viewBox="0 0 675 330"
      className={`vpd-map ${offline ? "offline-map" : ""}`}
      role="img"
      aria-label={`VPD-Farbfeld: Temperatur 16 bis 34 Grad, Luftfeuchte 35 bis 90 Prozent. Ziel ${target.name}: ${target.min} bis ${target.max} kPa. ${hasPoint ? `Ausgewählter Punkt ${current.temp} Grad, ${current.rh} Prozent.` : "Sensor offline. Kein aktueller Messpunkt."} Zeitregler und Datentabelle stehen darunter.`}
      onPointerDown={(e) => {
        if (offline) return;
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        pick(e);
      }}
      onPointerMove={(e) => {
        if (dragging.current) pick(e);
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
    >
      <defs>
        <clipPath id="vpd-clip">
          <rect x="57" y="40" width="580" height="245" rx="4" />
        </clipPath>
        <filter id="trail-glow">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <text
        x="57"
        y="21"
        fill="#afc6b4"
        fontSize="9"
        fontFamily="JetBrains Mono, monospace"
      >
        LUFTFEUCHTE / %
      </text>
      <g clipPath="url(#vpd-clip)">
        {cells}
        <polygon
          points={band}
          fill="#b0ffc613"
          stroke="#c6ffba"
          strokeWidth="1.1"
          strokeDasharray="5 5"
        />
        {[16, 19, 22, 25, 28, 31, 34].map((t) => (
          <path
            key={t}
            d={`M${X(t)} 40V285`}
            stroke="#c6efca"
            strokeOpacity=".13"
          />
        ))}
        {[40, 50, 60, 70, 80, 90].map((rh) => (
          <path
            key={rh}
            d={`M57 ${Y(rh)}H637`}
            stroke="#c6efca"
            strokeOpacity=".13"
          />
        ))}
        {!offline && (
          <>
            <path
              d={path}
              fill="none"
              stroke="#c0ffae"
              strokeWidth="5"
              opacity=".7"
              filter="url(#trail-glow)"
            />
            <motion.path
              d={path}
              fill="none"
              stroke="#c5ffce"
              strokeWidth="1.8"
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5 }}
            />
          </>
        )}
        {hasPoint && (
          <>
            <motion.circle
              cx={X(current.temp!)}
              cy={Y(current.rh!)}
              r="14"
              fill="#dbffe524"
              stroke="#ddffe957"
              className="point-pulse"
            />
            <motion.circle
              animate={{ cx: X(current.temp!), cy: Y(current.rh!) }}
              initial={false}
              transition={{ duration: reduced ? 0 : 0.18 }}
              r="5"
              fill="#fff"
              stroke="#183c28"
              strokeWidth="2"
            />
          </>
        )}
      </g>
      {[16, 19, 22, 25, 28, 31, 34].map((t) => (
        <text
          key={t}
          x={X(t)}
          y="303"
          textAnchor="middle"
          fill="#b7cabb"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          {t}
        </text>
      ))}
      {[40, 50, 60, 70, 80, 90].map((rh) => (
        <text
          key={rh}
          x="42"
          y={Y(rh) + 3}
          textAnchor="end"
          fill="#b7cabb"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          {rh}
        </text>
      ))}
      <text
        x="637"
        y="324"
        textAnchor="end"
        fill="#afc6b4"
        fontSize="9"
        fontFamily="JetBrains Mono, monospace"
      >
        TEMPERATUR / °C
      </text>
      {!offline && (
        <text
          x={X(31)}
          y={Y(100 * (1 - (target.min + target.max) / 2 / saturation(31)))}
          textAnchor="middle"
          fill="#ecffd9"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          ZIELZONE
        </text>
      )}
      {offline && (
        <g>
          <rect
            x="218"
            y="135"
            width="260"
            height="55"
            rx="5"
            fill="#0d1714e6"
          />
          <text
            x="348"
            y="158"
            textAnchor="middle"
            fill="#e0ebe2"
            fontSize="14"
          >
            Sensor offline
          </text>
          <text
            x="348"
            y="176"
            textAnchor="middle"
            fill="#b3c6b8"
            fontSize="10"
          >
            Kein aktueller Messwert verfügbar
          </text>
        </g>
      )}
      <title>
        {hasPoint
          ? `Berechnetes VPD ${formatDecimal(vpdAt(current.temp!, current.rh!), 2)} kPa`
          : "Keine aktuelle Messung"}
      </title>
    </svg>
  );
}
