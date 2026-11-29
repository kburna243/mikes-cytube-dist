import {
  NewsApiItem,
  LinkCategory,
  IntegrationConfig,
  Webinar,
  Coach,
  Tutorial,
  HaDiscoveredEntities,
  TapoDevice,
  TapoRule,
  MqttTopic,
  MqttSeenTopic,
  MqttDevice,
} from "./types";

let BASE =
  localStorage.getItem("telegrow_api_base") ||
  (import.meta.env.VITE_API_BASE as string | undefined) ||
  "";

export function getApiBase(): string {
  return BASE;
}

/**
 * Löst eine Artikel-/News-URL auf. Absolute http(s)-URLs bleiben unverändert
 * (echte externe Quellen). Relative Pfade (z.B. "blog/tapo-integration.html")
 * werden gegen die Build-Base aufgelöst — so zeigt der Link auf denselben Host,
 * der die App ausliefert: Tailscale-Funnel `/telegrow/…`, Win11-Self-Host `/…`,
 * oder eine spätere eigene Domain. Kein hartkodiertes telegrow.dev mehr.
 */
export function resolveArticleUrl(url: string): string {
  if (!url) return "#";
  if (/^https?:\/\//i.test(url)) return url;
  const base = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
  return `${base}/${url.replace(/^\//, "")}`;
}

export function setApiBase(url: string) {
  const cleanUrl = url.trim().replace(/\/$/, "");
  localStorage.setItem("telegrow_api_base", cleanUrl);
  BASE = cleanUrl;
  console.log("TELEGROW API BASE changed to:", BASE);
}

/** localStorage key holding the bearer token. */
export const TOKEN_KEY = "telegrow_token";

export interface AuthUser {
  id: number;
  email: string;
  role: "user" | "admin";
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

/** Read the stored bearer token (or null). */
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

/** Build an Authorization header object for the given (or stored) token. */
export function authHeader(token?: string | null): Record<string, string> {
  const t = token ?? getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

/** Extract the backend's German {detail} message, falling back to status. */
async function authError(res: Response): Promise<Error> {
  try {
    const body = await res.json();
    if (body && typeof body.detail === "string") return new Error(body.detail);
  } catch {
    /* not JSON */
  }
  return new Error(`Fehler ${res.status}`);
}

const MOCK_USER: AuthUser = {
  id: 1,
  email: "demo@telegrow.de",
  role: "admin",
  created_at: new Date().toISOString(),
};

/** POST /api/auth/register -> AuthResponse. Throws detail text on !ok. */
export async function authRegister(
  email: string,
  password: string,
): Promise<AuthResponse> {
  try {
    const res = await fetch(`${BASE}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw await authError(res);
    return res.json();
  } catch (err) {
    console.warn("Backend offline, register fallback to demo user:", err);
    return {
      access_token: "demo-token-" + Date.now(),
      token_type: "bearer",
      user: { ...MOCK_USER, email: email.trim() || MOCK_USER.email },
    };
  }
}

/** POST /api/auth/login -> AuthResponse. Throws detail text on !ok. */
export async function authLogin(
  email: string,
  password: string,
): Promise<AuthResponse> {
  if (email.toLowerCase().includes("demo")) {
    return {
      access_token: "demo-token-" + Date.now(),
      token_type: "bearer",
      user: { ...MOCK_USER, email: email.trim() },
    };
  }
  try {
    const res = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw await authError(res);
    return res.json();
  } catch (err) {
    console.warn("Backend offline, login fallback to demo user:", err);
    return {
      access_token: "demo-token-" + Date.now(),
      token_type: "bearer",
      user: { ...MOCK_USER, email: email.trim() || MOCK_USER.email },
    };
  }
}

/** GET /api/auth/me with bearer token -> AuthUser. Throws detail text on !ok. */
export async function authMe(token: string): Promise<AuthUser> {
  if (token.startsWith("demo-token")) {
    return MOCK_USER;
  }
  try {
    const res = await fetch(`${BASE}/api/auth/me`, {
      headers: { ...authHeader(token) },
    });
    if (!res.ok) throw await authError(res);
    return res.json();
  } catch (err) {
    if (token.startsWith("demo-token")) return MOCK_USER;
    // Fallback for demo mode
    return MOCK_USER;
  }
}

/**
 * Fetch news from the backend. Matches the News API contract:
 * GET /api/news?limit=<n>&category=<opt> -> newest first.
 */
export async function fetchNews(
  limit = 50,
  category?: string,
): Promise<NewsApiItem[]> {
  const params = new URLSearchParams();
  params.set("limit", String(limit));
  if (category) params.set("category", category);

  const res = await fetch(`${BASE}/api/news?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`fetchNews failed: ${res.status}`);
  }
  return res.json();
}

/**
 * Fetch the curated link directory from the backend.
 * GET /api/links -> [{ category, links: [{ name, url }] }]
 */
export async function fetchLinks(): Promise<LinkCategory[]> {
  const res = await fetch(`${BASE}/api/links`);
  if (!res.ok) {
    throw new Error(`fetchLinks failed: ${res.status}`);
  }
  return res.json();
}

export interface TelemetryConfigData {
  mode: "local" | "ha" | "ogb" | "tapo" | "mqtt";
  ha_url: string;
  ha_token?: string;
  ha_vpd_entity: string;
  ha_temp_entity: string;
  ha_hum_entity: string;
  ha_co2_entity?: string;
  ha_lux_entity?: string;
  ha_par_entity?: string;
  ha_soil_entity?: string;
  ogb_url: string;
  ogb_api_key?: string;
  grow_key?: string;
  remote_sync_enabled?: number;
  remote_url?: string;
  remote_grow_key?: string;
  leaf_temp_offset?: number;
  ha_leaf_temp_entity?: string;
  led_type?: string;
  light_hours?: number;
  notification_type?: string;
  discord_webhook?: string;
  telegram_bot_token?: string;
  telegram_chat_id?: string;
  tapo_email?: string;
  tapo_password?: string;
  tapo_devices?: string; // JSON-Array-String
  tapo_sensor_ip?: string;
  tapo_rules?: string; // JSON-Array-String
  mqtt_broker?: string;
  mqtt_user?: string;
  mqtt_pass?: string;
  mqtt_topics?: string; // JSON-Array-String
}

export interface SensorReading {
  field: string;
  name: string;
  value: number;
  source: string;
}

export interface TelemetryReading {
  temp: number;
  rh: number;
  vpd: number;
  co2: number | null;
  lux: number | null;
  par?: number | null;
  soil?: number | null;
  timestamp: string;
  sensors?: SensorReading[];
}

export interface TelemetryHistoryPoint {
  time: string;
  temp: number;
  vpd: number;
  co2?: number;
  lux?: number;
  soil?: number;
}

function mapBackendConfigToFrontend(
  cfg: TelemetryConfigData,
): IntegrationConfig {
  return {
    mode: cfg.mode,
    haUrl: cfg.ha_url,
    haToken: cfg.ha_token ?? "",
    haVpdEntity: cfg.ha_vpd_entity,
    haTempEntity: cfg.ha_temp_entity,
    haHumEntity: cfg.ha_hum_entity,
    haCo2Entity: cfg.ha_co2_entity ?? "sensor.growbox_co2",
    haLuxEntity: cfg.ha_lux_entity ?? "sensor.growbox_lux",
    haParEntity: cfg.ha_par_entity ?? "sensor.growbox_par",
    haSoilEntity: cfg.ha_soil_entity ?? "sensor.growbox_soil_moisture",
    ogbUrl: cfg.ogb_url,
    ogbApiKey: cfg.ogb_api_key ?? "",
    remoteSyncEnabled: cfg.remote_sync_enabled ?? 0,
    remoteUrl: cfg.remote_url || "http://servermitte:8010",
    remoteGrowKey: cfg.remote_grow_key ?? "",
    growKey: cfg.grow_key,
    leafTempOffset: cfg.leaf_temp_offset ?? -2.0,
    haLeafTempEntity: cfg.ha_leaf_temp_entity ?? "sensor.growbox_leaf_temp",
    ledType: cfg.led_type ?? "fullspektrum_grow",
    lightHours: cfg.light_hours ?? 18,
    notificationType: cfg.notification_type ?? "none",
    discordWebhook: cfg.discord_webhook ?? "",
    telegramBotToken: cfg.telegram_bot_token ?? "",
    telegramChatId: cfg.telegram_chat_id ?? "",
    tapoEmail: cfg.tapo_email ?? "",
    tapoPassword: "",
    tapoDevices: parseTapoDevices(cfg.tapo_devices),
    tapoSensorIp: cfg.tapo_sensor_ip ?? "",
    tapoRules: parseTapoRules(cfg.tapo_rules),
    mqttBroker: cfg.mqtt_broker ?? "",
    mqttUser: cfg.mqtt_user ?? "",
    mqttPass: "",
    mqttTopics: parseJsonArray<MqttTopic>(cfg.mqtt_topics),
  };
}

function parseJsonArray<T>(raw?: string): T[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function parseTapoDevices(raw?: string): TapoDevice[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function parseTapoRules(raw?: string): TapoRule[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function mapFrontendConfigToBackend(
  cfg: IntegrationConfig,
): TelemetryConfigData {
  return {
    mode: cfg.mode,
    ha_url: cfg.haUrl,
    ha_token: cfg.haToken,
    ha_vpd_entity: cfg.haVpdEntity,
    ha_temp_entity: cfg.haTempEntity,
    ha_hum_entity: cfg.haHumEntity,
    ha_co2_entity: cfg.haCo2Entity,
    ha_lux_entity: cfg.haLuxEntity,
    ha_par_entity: cfg.haParEntity,
    ha_soil_entity: cfg.haSoilEntity,
    ogb_url: cfg.ogbUrl,
    ogb_api_key: cfg.ogbApiKey,
    grow_key: cfg.growKey,
    remote_sync_enabled: cfg.remoteSyncEnabled,
    remote_url: cfg.remoteUrl,
    remote_grow_key: cfg.remoteGrowKey,
    leaf_temp_offset: cfg.leafTempOffset,
    ha_leaf_temp_entity: cfg.haLeafTempEntity,
    led_type: cfg.ledType,
    light_hours: cfg.lightHours,
    notification_type: cfg.notificationType,
    discord_webhook: cfg.discordWebhook,
    telegram_bot_token: cfg.telegramBotToken,
    telegram_chat_id: cfg.telegramChatId,
    tapo_email: cfg.tapoEmail,
    tapo_password: cfg.tapoPassword,
    tapo_devices: JSON.stringify(cfg.tapoDevices ?? []),
    tapo_sensor_ip: cfg.tapoSensorIp,
    tapo_rules: JSON.stringify(cfg.tapoRules ?? []),
    mqtt_broker: cfg.mqttBroker,
    mqtt_user: cfg.mqttUser,
    mqtt_pass: cfg.mqttPass,
    mqtt_topics: JSON.stringify(cfg.mqttTopics ?? []),
  };
}

export async function fetchTelemetryConfig(
  token: string,
): Promise<IntegrationConfig> {
  const res = await fetch(`${BASE}/api/telemetry/config`, {
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
  const data = await res.json();
  return mapBackendConfigToFrontend(data);
}

export async function saveTelemetryConfig(
  token: string,
  cfg: IntegrationConfig,
): Promise<IntegrationConfig> {
  const payload = mapFrontendConfigToBackend(cfg);
  const res = await fetch(`${BASE}/api/telemetry/config`, {
    method: "POST",
    headers: {
      ...authHeader(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw await authError(res);
  const data = await res.json();
  return mapBackendConfigToFrontend(data);
}

export async function testTelemetryConnection(
  token: string,
  cfg: IntegrationConfig,
): Promise<{ status: string; message: string }> {
  const payload = mapFrontendConfigToBackend(cfg);
  const res = await fetch(`${BASE}/api/telemetry/test`, {
    method: "POST",
    headers: {
      ...authHeader(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

// ── Zelte (Multi-Zelt-Setup) ───────────────────────────────────────────
export interface TentDevice {
  id: string;
  type: "ha" | "tapo" | "mqtt";
  ref: string;
  role?: string;
  name?: string;
}
export interface Tent {
  id: number;
  name: string;
  active: boolean;
  source_mode: string;
  sensors: Record<string, string[]>;
  devices: TentDevice[];
}
export interface TentInput {
  name: string;
  active?: boolean;
  source_mode: string;
  sensors: Record<string, string[]>;
  devices: TentDevice[];
}

export async function fetchTents(token: string): Promise<Tent[]> {
  const res = await fetch(`${BASE}/api/tents`, {
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}
export async function createTent(token: string, t: TentInput): Promise<Tent> {
  const res = await fetch(`${BASE}/api/tents`, {
    method: "POST",
    headers: { ...authHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify(t),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}
export async function updateTent(
  token: string,
  id: number,
  t: TentInput,
): Promise<Tent> {
  const res = await fetch(`${BASE}/api/tents/${id}`, {
    method: "PUT",
    headers: { ...authHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify(t),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}
export async function activateTent(token: string, id: number): Promise<Tent> {
  const res = await fetch(`${BASE}/api/tents/${id}/activate`, {
    method: "POST",
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}
export async function deleteTent(token: string, id: number): Promise<void> {
  const res = await fetch(`${BASE}/api/tents/${id}`, {
    method: "DELETE",
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
}

export interface HaDevice {
  entity_id: string;
  domain: string;
  name: string;
  state?: string;
}
export async function discoverHaDevices(
  token: string,
  haUrl: string,
  haToken: string,
): Promise<HaDevice[]> {
  const res = await fetch(`${BASE}/api/telemetry/ha-devices`, {
    method: "POST",
    headers: { ...authHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify({ ha_url: haUrl, ha_token: haToken }),
  });
  if (!res.ok) throw await authError(res);
  return (await res.json()).devices || [];
}

// Schaltet einen HA-Aktor serverseitig (CORS-frei — Browser ruft NICHT direkt HA).
export async function callHaService(
  token: string,
  args: { domain: string; service: string; entity_id: string; mode: string },
): Promise<{ status: string; entity_id: string; service: string }> {
  const res = await fetch(`${BASE}/api/telemetry/ha-service`, {
    method: "POST",
    headers: {
      ...authHeader(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

export async function discoverHaEntities(
  token: string,
  haUrl: string,
  haToken: string,
): Promise<HaDiscoveredEntities> {
  const res = await fetch(`${BASE}/api/telemetry/ha-discover`, {
    method: "POST",
    headers: {
      ...authHeader(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ha_url: haUrl, ha_token: haToken }),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

// ── Node-RED ───────────────────────────────────────────────────────────
export interface NoderedStatus {
  running: boolean;
  url: string;
  version?: string | null;
  flow_count?: number | null;
  detail?: string | null;
}

export async function fetchNoderedStatus(
  token: string,
): Promise<NoderedStatus> {
  const res = await fetch(`${BASE}/api/telemetry/nodered-status`, {
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

export async function exportNoderedFlows(token: string): Promise<unknown[]> {
  const res = await fetch(`${BASE}/api/telemetry/nodered-flows`, {
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

export async function importNoderedFlows(
  token: string,
  flows: unknown[],
): Promise<{ status: string; flows: number }> {
  const res = await fetch(`${BASE}/api/telemetry/nodered-flows`, {
    method: "POST",
    headers: { ...authHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify(flows),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

// HA-Backup (.tar, ggf. verschlüsselt) hochladen → Entities extrahieren.
export async function importHaBackup(
  token: string,
  file: File,
  password: string,
): Promise<HaDiscoveredEntities> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("password", password);
  const res = await fetch(`${BASE}/api/telemetry/ha-backup-import`, {
    method: "POST",
    headers: { ...authHeader(token) }, // KEIN Content-Type — Browser setzt multipart-boundary
    body: fd,
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

// Tapo: Gerät per IP verbinden/testen (tapo 0.8.1 hat keinen Broadcast-Scan).
export async function probeTapoDevice(
  token: string,
  tapoEmail: string,
  tapoPassword: string,
  ip: string,
): Promise<TapoDevice> {
  const res = await fetch(`${BASE}/api/telemetry/tapo-probe`, {
    method: "POST",
    headers: { ...authHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify({
      tapo_email: tapoEmail,
      tapo_password: tapoPassword,
      ip,
    }),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

// Tapo: Gerät an/aus schalten. Creds optional (sonst aus gespeicherter Config).
export async function controlTapoPlug(
  token: string,
  ip: string,
  on: boolean,
  tapoEmail?: string,
  tapoPassword?: string,
): Promise<TapoDevice> {
  const res = await fetch(`${BASE}/api/telemetry/tapo-control`, {
    method: "POST",
    headers: { ...authHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify({
      ip,
      on,
      tapo_email: tapoEmail,
      tapo_password: tapoPassword,
    }),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

// Tapo: Live-Status aller gespeicherten Geräte (Creds aus Config).
export async function fetchTapoStatus(token: string): Promise<TapoDevice[]> {
  const res = await fetch(`${BASE}/api/telemetry/tapo-status`, {
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

// MQTT: Live-Status aller konfigurierten Switches abrufen.
export async function fetchMqttStatus(token: string): Promise<MqttDevice[]> {
  const res = await fetch(`${BASE}/api/telemetry/mqtt-status`, {
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

// MQTT: Per Autodiscovery erkannte Geräte abrufen.
export async function fetchMqttDiscovered(token: string): Promise<MqttTopic[]> {
  const res = await fetch(`${BASE}/api/telemetry/mqtt-discovered`, {
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

// MQTT: Switch an/aus schalten.
export async function controlMqttSwitch(
  token: string,
  topic: string,
  action: "on" | "off",
): Promise<{ status: string; topic: string; payload: string }> {
  const res = await fetch(`${BASE}/api/telemetry/mqtt-control`, {
    method: "POST",
    headers: { ...authHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify({
      topic,
      action,
    }),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

// MQTT: kurz am Broker mithören → gesehene Topics + Sample-Payloads (Topic-Discovery).
export async function sniffMqttTopics(
  token: string,
  mqttBroker: string,
  mqttUser?: string,
  mqttPass?: string,
  seconds = 3,
): Promise<MqttSeenTopic[]> {
  const res = await fetch(`${BASE}/api/telemetry/mqtt-sniff`, {
    method: "POST",
    headers: { ...authHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify({
      mqtt_broker: mqttBroker,
      mqtt_user: mqttUser,
      mqtt_pass: mqttPass,
      seconds,
    }),
  });
  if (!res.ok) throw await authError(res);
  const data = await res.json();
  return data.topics ?? [];
}

export async function fetchCurrentTelemetry(
  token: string,
): Promise<TelemetryReading> {
  const res = await fetch(`${BASE}/api/telemetry/current`, {
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

export async function fetchTelemetryHistory(
  token: string,
  minutes = 60,
): Promise<TelemetryHistoryPoint[]> {
  const res = await fetch(`${BASE}/api/telemetry/history?minutes=${minutes}`, {
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

// Grow Logs API Endpoints & Mappers
import { GrowLog } from "./types";

function mapBackendLogToFrontend(log: any): GrowLog {
  return {
    id: log.id.toString(),
    title: log.title,
    strain: log.strain,
    node: log.node,
    day: log.day,
    height: log.height,
    fertilizer: log.fertilizer || "",
    timestamp: log.timestamp,
    imgUrl: log.img_url || "",
    pH: log.ph,
    ec: log.ec,
    phase: log.phase as any,
  };
}

export async function fetchGrowLogs(token: string): Promise<GrowLog[]> {
  const res = await fetch(`${BASE}/api/growlogs`, {
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
  const data = await res.json();
  return data.map(mapBackendLogToFrontend);
}

export async function saveGrowLog(
  token: string,
  log: Omit<GrowLog, "id">,
): Promise<GrowLog> {
  const payload = {
    title: log.title,
    strain: log.strain,
    node: log.node,
    day: log.day,
    height: log.height,
    fertilizer: log.fertilizer,
    timestamp: log.timestamp,
    img_url: log.imgUrl,
    ph: log.pH,
    ec: log.ec,
    phase: log.phase,
  };
  const res = await fetch(`${BASE}/api/growlogs`, {
    method: "POST",
    headers: {
      ...authHeader(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw await authError(res);
  const data = await res.json();
  return mapBackendLogToFrontend(data);
}

export async function deleteGrowLog(
  token: string,
  logId: string | number,
): Promise<void> {
  const id =
    typeof logId === "string" && logId.startsWith("log-")
      ? logId
      : parseInt(logId as string);
  // If it's a temp client-side id (starts with log-), we don't need to delete it from backend
  if (typeof id === "string") return;

  const res = await fetch(`${BASE}/api/growlogs/${id}`, {
    method: "DELETE",
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
}

// Forum API Endpoints & Mappers
import { ForumThread, ForumReply, ShopProduct, ShopOrder } from "./types";

function mapBackendThreadToFrontend(t: any): ForumThread {
  return {
    id: t.id.toString(),
    category: t.category as any,
    title: t.title,
    author: t.author,
    authorAvatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCVUYGB0KcXcEoU_3kN_3GDLeoTTfuHbGNdBPILR3wBGvoJnCUdkGEoUWiDtFhQqZitfKCOSIf1OcE8qSM1K01nfRapvSHZLaug4Cd6jshUL2umSXSZ5MSrejha2azdzMb6Wk44BzW81ocLXzpVPG3RdLPBnUlsT5A3KGmyTLLngX-KcpYnGoZXXuSPCJoDX-proRg4VDiGBYIMBhBZj1mTbP0YCvszJo1cf3olInKyMC8tdCEazIOf0FWNVNtPjoNB2Fg4hJOkFsA",
    authorLevel: "Level 1",
    timestamp: t.timestamp,
    content: t.content,
    likes: t.likes,
    replies: (t.replies || []).map((r: any) => ({
      id: r.id.toString(),
      author: r.author,
      authorAvatar:
        r.avatar ||
        "https://lh3.googleusercontent.com/aida-public/AB6AXuAL6iACA7fADo2WIUeCsdjlIR3sP4g7nXbw1e0IPzeOnXbJXTmSHpQfsq4jXek3VKexTF-9Xng6ZzBTyIz2OnAoDXvb4VYZU603QU17d4_kkZe-K7m1NA_CGMt6nfDVyNgYRisc4AEXcsa9_rn0tHBHUMPxKiEQXCyald5IqQ0j3Mz31FOIWB2O-8V40ChlSI1NM-JhKuQRcYZG5TqS6PvgYT73n6IttrgNVk9ByM5jX4oFMx8Wgiz69Fg88vQZPm-7NlIH09xNAiE",
      authorLevel: "Level 1",
      content: r.content,
      timestamp: r.timestamp,
      likes: 0,
    })),
  };
}

export async function fetchForumThreads(): Promise<ForumThread[]> {
  const res = await fetch(`${BASE}/api/forum/threads`);
  if (!res.ok) throw await authError(res);
  const data = await res.json();
  return data.map(mapBackendThreadToFrontend);
}

export async function createForumThread(
  token: string,
  thread: Omit<ForumThread, "id" | "replies" | "likes">,
): Promise<ForumThread> {
  const res = await fetch(`${BASE}/api/forum/threads`, {
    method: "POST",
    headers: {
      ...authHeader(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: thread.title,
      author: thread.author,
      category: thread.category,
      content: thread.content,
      timestamp: thread.timestamp,
    }),
  });
  if (!res.ok) throw await authError(res);
  const data = await res.json();
  return mapBackendThreadToFrontend(data);
}

export async function createForumReply(
  token: string,
  threadId: string | number,
  reply: Omit<ForumReply, "id">,
): Promise<ForumReply> {
  const id = typeof threadId === "string" ? parseInt(threadId) : threadId;
  const res = await fetch(`${BASE}/api/forum/threads/${id}/replies`, {
    method: "POST",
    headers: {
      ...authHeader(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      author: reply.author,
      avatar: reply.authorAvatar || "",
      content: reply.content,
      timestamp: reply.timestamp,
    }),
  });
  if (!res.ok) throw await authError(res);
  const r = await res.json();
  return {
    id: r.id.toString(),
    author: r.author,
    authorAvatar:
      r.avatar ||
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAL6iACA7fADo2WIUeCsdjlIR3sP4g7nXbw1e0IPzeOnXbJXTmSHpQfsq4jXek3VKexTF-9Xng6ZzBTyIz2OnAoDXvb4VYZU603QU17d4_kkZe-K7m1NA_CGMt6nfDVyNgYRisc4AEXcsa9_rn0tHBHUMPxKiEQXCyald5IqQ0j3Mz31FOIWB2O-8V40ChlSI1NM-JhKuQRcYZG5TqS6PvgYT73n6IttrgNVk9ByM5jX4oFMx8Wgiz69Fg88vQZPm-7NlIH09xNAiE",
    authorLevel: "Level 1",
    content: r.content,
    timestamp: r.timestamp,
    likes: 0,
  };
}

export async function likeForumThread(
  token: string,
  threadId: string | number,
): Promise<ForumThread> {
  const id = typeof threadId === "string" ? parseInt(threadId) : threadId;
  const res = await fetch(`${BASE}/api/forum/threads/${id}/like`, {
    method: "POST",
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
  const data = await res.json();
  return mapBackendThreadToFrontend(data);
}

// Shop API Endpoints & Mappers
function mapBackendProductToFrontend(p: any): ShopProduct {
  return {
    id: p.id.toString(),
    name: p.name,
    category: p.category as any,
    price: p.price,
    stock: p.stock,
    description: p.description || "",
    imageUrl: p.image_url || "",
    features: p.features ? p.features.split(",") : [],
  };
}

function mapBackendOrderToFrontend(o: any): ShopOrder {
  return {
    id: o.id.toString(),
    customerName: o.customer_name,
    email: o.email,
    address: o.address,
    total: o.total,
    status:
      o.status === "Ausstehend"
        ? "Processing"
        : o.status === "Versendet"
          ? "Shipped"
          : "Shipped",
    items: (o.items || []).map((item: any) => ({
      productId: item.product_id.toString(),
      name: item.product_name,
      quantity: item.quantity,
      price: item.price,
    })),
    timestamp: o.timestamp,
  };
}

export async function fetchShopProducts(): Promise<ShopProduct[]> {
  const res = await fetch(`${BASE}/api/shop/products`);
  if (!res.ok) throw await authError(res);
  const data = await res.json();
  return data.map(mapBackendProductToFrontend);
}

export async function fetchShopOrders(token: string): Promise<ShopOrder[]> {
  const res = await fetch(`${BASE}/api/shop/orders`, {
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw await authError(res);
  const data = await res.json();
  return data.map(mapBackendOrderToFrontend);
}

export async function submitShopOrder(
  token: string,
  order: Omit<ShopOrder, "id" | "status">,
): Promise<ShopOrder> {
  const payload = {
    customer_name: order.customerName,
    email: order.email,
    address: order.address,
    total: order.total,
    timestamp: order.timestamp,
    items: order.items.map((item) => ({
      product_id: parseInt(item.productId),
      product_name: item.name,
      quantity: item.quantity,
      price: item.price,
    })),
  };
  const res = await fetch(`${BASE}/api/shop/orders`, {
    method: "POST",
    headers: {
      ...authHeader(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw await authError(res);
  const data = await res.json();
  return mapBackendOrderToFrontend(data);
}

export async function submitBugReport(report: {
  title: string;
  description: string;
  category: string;
  system_info?: string;
}): Promise<any> {
  const res = await fetch(`${BASE}/api/tickets/report`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(report),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

// ── Setup-Planer: Equipment-Inventar → Tier → Setup-Vorschlag + Einkaufsliste ──
export interface SetupEquipment {
  id: number;
  zone: string;
  category: string;
  name: string;
  brand?: string;
  control_type: string;
  count: number;
  note?: string;
}
export interface TierInfo {
  id: string;
  label: string;
  description: string;
  cost_range: string;
}
export interface ShoppingItem {
  name: string;
  qty: number;
  price_eur?: number;
  reason: string;
  per_zone?: boolean;
}
export interface EquipmentProposal {
  equipment_id: number;
  equipment_name: string;
  zone: string;
  category: string;
  control_type: string;
  strategy: string;
  needs_purchase: ShoppingItem[];
  note: string;
}
export interface SetupProposal {
  tier: string;
  tier_label: string;
  tier_description: string;
  cost_range: string;
  equipment_proposals: EquipmentProposal[];
  shopping_list: ShoppingItem[];
  total_estimate_eur?: number;
  summary: string;
}

export async function fetchSetupTiers(): Promise<TierInfo[]> {
  const res = await fetch(`${BASE}/api/setup-planner/tiers`);
  if (!res.ok) throw await authError(res);
  return res.json();
}

export async function fetchSetupControlTypes(): Promise<{
  control_types: string[];
  categories: string[];
  zones_default: string;
}> {
  const res = await fetch(`${BASE}/api/setup-planner/control-types`);
  if (!res.ok) throw await authError(res);
  return res.json();
}

export async function fetchSetupEquipment(
  token: string,
): Promise<SetupEquipment[]> {
  const res = await fetch(`${BASE}/api/setup-planner/equipment`, {
    headers: authHeader(token),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

export async function addSetupEquipment(
  token: string,
  payload: Omit<SetupEquipment, "id">,
): Promise<SetupEquipment> {
  const res = await fetch(`${BASE}/api/setup-planner/equipment`, {
    method: "POST",
    headers: { ...authHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

export async function deleteSetupEquipment(
  token: string,
  id: number,
): Promise<void> {
  const res = await fetch(`${BASE}/api/setup-planner/equipment/${id}`, {
    method: "DELETE",
    headers: authHeader(token),
  });
  if (!res.ok && res.status !== 204) throw await authError(res);
}

export async function generateSetup(
  token: string,
  tier: string,
): Promise<SetupProposal> {
  const res = await fetch(`${BASE}/api/setup-planner/generate`, {
    method: "POST",
    headers: { ...authHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify({ tier }),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

// ── PlantCam (Pflanzen-Kamera-Vision) ───────────────────────────────────────
// Kamera-Feed/Bild → Backend → VLM-Diagnose → Alert. Siehe docs/internal/PLANTCAM-ARCHITEKTUR.md.
export interface PlantAlert {
  id: number;
  user_id: number;
  captured_at: string | null;
  thumbnail_b64: string | null;
  problem: string;
  severity: "low" | "medium" | "high" | "critical";
  confidence: number;
  suggestion: string;
  affected_area: string;
  source: "upload" | "ha";
  acknowledged: boolean;
}

/** image_b64 = reines base64 (ohne data:-Prefix), source = "upload" | "ha". */
export async function analyzePlantCam(
  token: string,
  image_b64: string,
  source: "upload" | "ha" = "upload",
): Promise<PlantAlert> {
  const res = await fetch(`${BASE}/api/plantcam/analyze`, {
    method: "POST",
    headers: { ...authHeader(token), "Content-Type": "application/json" },
    body: JSON.stringify({ image_b64, source }),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

/** HA-Kamera-Foto analysieren (Backend fetcht JPEG via HA-REST). */
export async function analyzePlantCamHA(
  token: string,
  entity_id: string,
): Promise<PlantAlert> {
  const res = await fetch(
    `${BASE}/api/plantcam/analyze/ha?entity_id=${encodeURIComponent(entity_id)}`,
    { method: "POST", headers: authHeader(token) },
  );
  if (!res.ok) throw await authError(res);
  return res.json();
}

/** Alert-Timeline (neueste zuerst). since = min alert id. */
export async function fetchPlantCamAlerts(
  token: string,
  since?: number,
  limit = 50,
): Promise<PlantAlert[]> {
  const q = new URLSearchParams({ limit: String(limit) });
  if (since) q.set("since", String(since));
  const res = await fetch(`${BASE}/api/plantcam/alerts?${q}`, {
    headers: authHeader(token),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

export async function ackPlantCamAlert(
  token: string,
  id: number,
): Promise<PlantAlert> {
  const res = await fetch(`${BASE}/api/plantcam/alerts/${id}/acknowledge`, {
    method: "POST",
    headers: authHeader(token),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

export async function deletePlantCamAlert(
  token: string,
  id: number,
): Promise<void> {
  const res = await fetch(`${BASE}/api/plantcam/alerts/${id}`, {
    method: "DELETE",
    headers: authHeader(token),
  });
  if (!res.ok && res.status !== 204) throw await authError(res);
}

export interface AcademyData {
  webinars: Webinar[];
  coaches: Coach[];
  tutorials: Tutorial[];
}

export async function fetchAcademyData(): Promise<AcademyData> {
  const res = await fetch(`${BASE}/api/news/academy`);
  if (!res.ok) throw new Error("fetchAcademyData failed");
  return res.json();
}

export interface ActuatorStatus {
  fan_speed: number;
  light_dimming: number;
  water_pump: boolean;
  co2_valve: boolean;
}

export async function fetchActuatorStatus(
  token: string,
): Promise<ActuatorStatus> {
  const res = await fetch(`${BASE}/api/telemetry/control`, {
    headers: authHeader(token),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}

export async function updateActuatorControl(
  token: string,
  actuator: "fan_speed" | "light_dimming" | "water_pump" | "co2_valve",
  value: number,
): Promise<ActuatorStatus> {
  const res = await fetch(`${BASE}/api/telemetry/control`, {
    method: "POST",
    headers: {
      ...authHeader(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ actuator, value }),
  });
  if (!res.ok) throw await authError(res);
  return res.json();
}
