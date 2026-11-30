/**
 * The only module allowed to read import.meta.env.
 * Runtime mode is demo for this iteration; set VITE_DATA_MODE=live to use the API.
 */
const env = import.meta.env;

const rawBase = env.VITE_API_BASE?.trim() ?? "";
const apiBase = rawBase.replace(/\/$/, "");
const baseUrl = env.BASE_URL || "/";
// vite-plugin-singlefile uses "./" for file-friendly builds. For the router that is the root.
const routerBasename =
  !baseUrl || baseUrl === "." || baseUrl === "./" || baseUrl === "/"
    ? "/"
    : baseUrl.replace(/\/$/, "");

export const config = Object.freeze({
  dataMode:
    env.VITE_DATA_MODE === "live" ? ("live" as const) : ("demo" as const),
  dataBase:
    env.VITE_DATA_BASE?.replace(/\/$/, "") ??
    "https://raw.githubusercontent.com/kburna243/mikes-cytube-dist/main/images/telegrow-frontend-v1/fixtures",
  apiBase,
  baseUrl,
  routerBasename,
  // Absolute, damit Bilder auch auf Unterseiten wie /strains/123 laden.
  imageBase: `${routerBasename === "/" ? "" : routerBasename}/img`,
  appVersion: "0.4.0",
  legal: {
    imprint: "/impressum",
    privacy: "/datenschutz",
  },
  links: {
    downloadsPage: "/download",
    sourceStrains: "https://seedfinder.eu",
    openStreetMap: "https://www.openstreetmap.org",
  },
  downloads: [
    {
      id: "android",
      name: "TeleGrow für Android",
      detail: "Grower-App für Klima, Zelte und Tagebuch",
      status: "in Vorbereitung",
      url: null,
    },
    {
      id: "ios",
      name: "TeleGrow für iOS",
      detail: "Grower-App für iPhone und iPad",
      status: "in Vorbereitung",
      url: null,
    },
    {
      id: "windows",
      name: "TeleGrow für Windows 11",
      detail: "Desktop-Paket mit lokalem Betrieb",
      status: "noch nicht verfügbar",
      url: null,
    },
  ],
});

export type PublicConfig = typeof config;

/** Resolve an app path against the deployment base, for plain anchors. */
export function withBase(path: string): string {
  const clean = path.startsWith("/") ? path.slice(1) : path;
  const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return `${base}${clean}`;
}
