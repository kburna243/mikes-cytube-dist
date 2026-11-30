import { useId } from "react";
import type { Strain } from "@/api/types";
import { DrawPath } from "@/shared/motion";
import { formatPercent } from "@/shared/format";

export function StrainPortrait({
  strain,
  large = false,
}: {
  strain: Strain;
  large?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const days = strain.flowering_days;
  const circumference = 2 * Math.PI * 29;
  const typeSides =
    strain.type === "sativa"
      ? 6
      : strain.type === "indica"
        ? 4
        : strain.type === "ruderalis"
          ? 3
          : 8;
  const shape = Array.from({ length: typeSides }, (_, i) => {
    const angle = (i / typeSides) * Math.PI * 2 - Math.PI / 2;
    return `${69 + Math.cos(angle) * 18},${54 + Math.sin(angle) * 18}`;
  }).join(" ");

  return (
    <div className={`strain-portrait ${large ? "is-large" : ""}`}>
      <svg
        viewBox="0 0 300 108"
        role="img"
        aria-label={`Datenporträt ${strain.name}. Typ ${strain.type}. THC ${formatPercent(strain.thc)}. CBD ${formatPercent(strain.cbd)}. Blütezeit ${days === null ? "keine Angabe" : `${days} Tage`}. Ring: 120-Tage-Skala. Balken: 0 bis 100 Prozent.`}
      >
        <defs>
          <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse">
            <path
              d="M0 0h12v12"
              fill="none"
              stroke="#b6d7ac"
              strokeOpacity=".06"
              strokeWidth=".5"
            />
          </pattern>
        </defs>
        <rect width="300" height="108" fill={`url(#${id})`} />
        <path
          d="M18 15h7M21.5 11.5v7M276 91h7M279.5 87.5v7"
          stroke="#c1d7b6"
          opacity=".35"
          strokeWidth=".6"
        />
        <circle
          cx="69"
          cy="54"
          r="36"
          fill="#122018"
          stroke="#61765a"
          strokeOpacity=".25"
          strokeWidth=".6"
        />
        {Array.from({ length: 24 }, (_, index) => {
          const a = (index / 24) * Math.PI * 2;
          return (
            <path
              key={index}
              d={`M${69 + Math.cos(a) * 33} ${54 + Math.sin(a) * 33}l${Math.cos(a) * 2.5} ${Math.sin(a) * 2.5}`}
              stroke="#b7c7a6"
              strokeWidth=".65"
              opacity={index % 3 === 0 ? 0.7 : 0.3}
            />
          );
        })}
        {days !== null ? (
          <circle
            cx="69"
            cy="54"
            r="29"
            fill="none"
            stroke="#bdd8a8"
            strokeWidth="1.5"
            strokeDasharray={`${Math.min(days / 120, 1) * circumference} ${circumference}`}
            transform="rotate(-90 69 54)"
          />
        ) : null}
        <polygon
          points={shape}
          fill="none"
          stroke="#b7d0a7"
          strokeWidth=".7"
          opacity=".8"
        />
        <circle cx="69" cy="54" r="3" fill="#b7d0a7" opacity=".65" />
        <path d="M111 25v58" stroke="#718465" strokeWidth=".6" opacity=".3" />
        {strain.thc !== null ? (
          <g>
            <path
              d="M135 36h138"
              stroke="#b5c6a5"
              strokeOpacity=".12"
              strokeWidth="6"
            />
            <DrawPath
              d={`M135 36H${135 + (strain.thc / 100) * 138}`}
              stroke="#b5d7a4"
              strokeWidth={6}
            />
            <text
              x="135"
              y="23"
              fontFamily="JetBrains Mono, monospace"
              fontSize="6.5"
              fill="#a4b29c"
              letterSpacing="1.4"
            >
              THC
            </text>
          </g>
        ) : null}
        {strain.cbd !== null ? (
          <g>
            <path
              d="M135 69h138"
              stroke="#b5c6a5"
              strokeOpacity=".12"
              strokeWidth="6"
            />
            <DrawPath
              d={`M135 69H${135 + (strain.cbd / 100) * 138}`}
              stroke="#b5d7a4"
              strokeWidth={6}
            />
            <text
              x="135"
              y="57"
              fontFamily="JetBrains Mono, monospace"
              fontSize="6.5"
              fill="#a4b29c"
              letterSpacing="1.4"
            >
              CBD
            </text>
          </g>
        ) : null}
        <path
          d="M135 83v4M169.5 83v4M204 83v4M238.5 83v4M273 83v4"
          stroke="#a1b094"
          strokeWidth=".6"
          opacity=".4"
        />
      </svg>
    </div>
  );
}
