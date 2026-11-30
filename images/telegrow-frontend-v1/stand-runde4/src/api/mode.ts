import { config } from "@/config";
import type { DataMode } from "@/api/types";

export const DATA_MODE: DataMode = config.dataMode;
export const IS_DEMO = DATA_MODE === "demo";

export const MODE_LABEL = IS_DEMO ? "Demo-Modus" : "Live-Modus";
export const DEMO_NOTICE =
  "Demo-Modus · Beispieldaten, nichts wird gespeichert";
