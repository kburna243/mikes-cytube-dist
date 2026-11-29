export type ActiveTab =
  | "landing"
  | "growing"
  | "legal"
  | "research"
  | "wiki"
  | "coach"
  | "data"
  | "shop"
  | "support"
  | "admin"
  | "guide"
  | "planner"
  | "plantcam"
  | "settings"
  | "profile"
  | "hub"
  | "klima"
  | "system"
  | "assistent"
  | "wissen"
  | "mehr"
  | "butter";

export interface ShopProduct {
  id: string;
  name: string;
  category: "Seeds" | "LED & Tech" | "Nutrients" | "Mediums";
  price: number;
  stock: number;
  description: string;
  imageUrl: string;
  features: string[];
}

export interface SupportTicket {
  id: string;
  category: "Shop" | "App" | "Cultivation" | "General";
  title: string;
  message: string;
  priority: "Low" | "Medium" | "High";
  status: "Open" | "In Progress" | "Resolved";
  timestamp: string;
  replies: Array<{
    id: string;
    sender: "User" | "Support Agent" | "AI Support";
    content: string;
    timestamp: string;
  }>;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  status: "Active" | "Inactive" | "Onboarding";
  joinDate: string;
  totalSpent: number;
}

export interface ShopOrder {
  id: string;
  customerName: string;
  email: string;
  address: string;
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  status: "Pending" | "Processing" | "Shipped" | "Cancelled";
  timestamp: string;
}

export interface ForumReply {
  id: string;
  author: string;
  authorAvatar: string;
  authorLevel: string;
  isVerifiedExpert?: boolean;
  content: string;
  timestamp: string;
  likes: number;
}

export interface ForumThread {
  id: string;
  category: string;
  title: string;
  author: string;
  authorAvatar?: string;
  authorLevel?: string;
  timestamp: string;
  content: string;
  codeSnippet?: {
    filename: string;
    code: string;
  };
  attachment?: {
    name: string;
    size: string;
    type: string;
    imgUrl?: string;
  };
  replies: ForumReply[];
  likes: number;
  isHot?: boolean;
}

export enum GrowthPhase {
  Germination = "Germination",
  Seedling = "Seedling",
  Vegetative = "Vegetative",
  Flowering = "Flowering",
}

export interface GrowLog {
  id: string;
  title: string;
  strain: string;
  node: string;
  day: number;
  height: number;
  fertilizer: string;
  timestamp: string;
  imgUrl: string;
  pH: number;
  ec: number;
  phase: GrowthPhase;
}

export interface Webinar {
  id: string;
  title: string;
  imageUrl: string;
  time: string;
  statusText: string;
}

export interface Coach {
  id: string;
  name: string;
  avatarUrl: string;
  specialty: string;
  description: string;
}

export interface Tutorial {
  id: string;
  title: string;
  description: string;
  type: "Video" | "Text";
  duration: string;
  icon: string;
}

export interface NewsItem {
  id: string;
  category: "Legal" | "Tech" | "Research" | "DevBlog" | (string & {});
  title: string;
  description: string;
  time: string;
  readTime: string;
  imageUrl: string;
}

// Shape returned by the backend /api/news endpoint (API contract).
export interface NewsApiItem {
  id: number;
  title: string;
  summary: string;
  url: string;
  source: string;
  category: string;
  image_url: string | null;
  published_at: string;
  created_at: string;
}

// Shape returned by the backend /api/links endpoint (API contract).
export interface LinkCategory {
  category: string;
  links: Array<{ name: string; url: string; description?: string | null }>;
}

export interface ReferralRecord {
  id: string;
  friendEmail: string;
  status: "Invited" | "Joined" | "Purchased";
  timestamp: string;
  rewardEarned: number;
}

export interface TargetProfile {
  id: string;
  name: string;
  phase: GrowthPhase;
  tempMin: number;
  tempMax: number;
  vpdMin: number;
  vpdMax: number;
  description: string;
  lightIntensity?: number; // Optional light intensity target (PPFD)
}

export interface GrowthRecipe {
  id: string;
  strain: string;
  creator: string;
  vpdMin: number;
  vpdMax: number;
  tempMin: number;
  tempMax: number;
  lightIntensity: number; // Target light intensity in PPFD (µmol/m²/s)
  phase: GrowthPhase;
  description: string;
  isPredefined?: boolean;
}

export interface TapoDevice {
  ip: string;
  model?: string;
  nickname?: string;
  kind?: "plug" | "plug_energy" | "hub" | "bulb" | "other";
  device_on?: boolean | null;
  power_w?: number | null;
  error?: string | null;
}

export interface TapoRule {
  ip: string;
  metric: "rh" | "temp" | "vpd";
  op: "gt" | "lt";
  threshold: number;
  action: string;
}

export interface MqttTopic {
  topic: string;
  field: "temp" | "rh" | "co2" | "lux" | "par" | "soil" | "vpd" | "switch";
  json_path?: string;
  nickname?: string;
  on_payload?: string;
  off_payload?: string;
  state_topic?: string;
  power_topic?: string;
  power_json_path?: string;
}

export interface MqttSeenTopic {
  topic: string;
  sample: string;
}

export interface MqttDevice {
  topic: string;
  nickname: string;
  device_on: boolean;
  power_w?: number;
  last_seen?: number;
  on_payload?: string;
  off_payload?: string;
  state_topic?: string;
}

export interface IntegrationConfig {
  mode: "local" | "ha" | "ogb" | "tapo" | "mqtt";
  haUrl: string;
  haToken: string;
  haVpdEntity: string;
  haTempEntity: string;
  haHumEntity: string;
  haCo2Entity: string;
  haLuxEntity: string;
  haParEntity: string;
  haSoilEntity: string;
  ogbUrl: string;
  ogbApiKey: string;
  remoteSyncEnabled: number;
  remoteUrl: string;
  remoteGrowKey: string;
  growKey?: string;
  leafTempOffset: number;
  haLeafTempEntity: string;
  ledType: string;
  lightHours: number;
  notificationType?: string;
  discordWebhook?: string;
  telegramBotToken?: string;
  telegramChatId?: string;
  tapoEmail?: string;
  tapoPassword?: string;
  tapoDevices?: TapoDevice[];
  tapoSensorIp?: string;
  tapoRules?: TapoRule[];
  mqttBroker?: string;
  mqttUser?: string;
  mqttPass?: string;
  mqttTopics?: MqttTopic[];
}

export interface HaDiscoveredEntity {
  entity_id: string;
  name: string;
  unit: string;
  state: string;
}

export interface HaDiscoveredEntities {
  temperature: HaDiscoveredEntity[];
  humidity: HaDiscoveredEntity[];
  vpd: HaDiscoveredEntity[];
  co2: HaDiscoveredEntity[];
  lux: HaDiscoveredEntity[];
  par: HaDiscoveredEntity[];
  soil: HaDiscoveredEntity[];
  leaf_temp: HaDiscoveredEntity[];
}
