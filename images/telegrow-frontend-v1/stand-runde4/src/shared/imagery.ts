import { config } from "@/config";

/**
 * Bildwelt (Picsart / Flux 2 Pro, siehe CREDITS.md). Alle Motive sind Stimmung, keine Information:
 * sie werden dekorativ eingebunden (leeres alt, aria-hidden) und zeigen nie eine Pflanze.
 */
const names = [
  "hero-circuit",
  "sorten",
  "clubs",
  "kitchen",
  "sensor",
  "zelt",
  "news-devblog",
  "news-grow",
  "recht",
  "wissenschaft",
  "genetik",
  "hardware-led",
  "automation",
  "daten",
  "events",
  "wasser-naehrstoffe",
  "shop-zubehoer",
  "community-forum",
] as const;

export type ImageName = (typeof names)[number];

export function imageUrl(name: ImageName) {
  return `${config.imageBase}/${name}.webp`;
}

/** Ordnet freie Kategorien aus News und Wissen einem Rubrik-Motiv zu; Reihenfolge = Priorität. */
const categoryRules: Array<[RegExp, ImageName | ImageName[]]> = [
  [/dev|software|code|app/i, ["news-devblog", "automation", "daten", "sensor"]],
  [/automation|smart|sensor|mqtt/i, "automation"],
  [/hardware|led|licht|light/i, "hardware-led"],
  [/compliance|recht|gesetz|kcang|csc/i, "recht"],
  [/event|messe|expo|cup|conference/i, "events"],
  [/genom|data|daten|dataset/i, "daten"],
  [/genetic|genetik|seed|breeder|samen/i, "genetik"],
  [/science|wissenschaft|breeding|medical|pharma/i, "wissenschaft"],
  [/hash|rosin|extraction|equipment/i, "wissenschaft"],
  [/edible|infus|kitchen|küche/i, "kitchen"],
  [/report|communit|forum/i, "community-forum"],
  [/nährstoff|naehrstoff|nutrient|wasser|water|\bph\b|\bec\b/i, "wasser-naehrstoffe"],
  [/grow|anbau/i, ["news-grow", "zelt", "wasser-naehrstoffe", "hardware-led"]],
];

/** `index` wählt bei Rubriken mit mehreren Motiven reihum, z. B. die Position in einer Liste. */
export function imageForCategory(
  category: string | null | undefined,
  index = 0,
): ImageName {
  const value = category ?? "";
  const match =
    categoryRules.find(([pattern]) => pattern.test(value))?.[1] ?? "daten";
  return Array.isArray(match) ? match[index % match.length] : match;
}

/** Dekoratives Bild mit festem Seitenverhältnis; lädt lazy und blendet weich ein. */
export function imageProps(name: ImageName, eager = false) {
  return {
    src: imageUrl(name),
    alt: "",
    "aria-hidden": true as const,
    loading: eager ? ("eager" as const) : ("lazy" as const),
    decoding: "async" as const,
    draggable: false,
  };
}
