export type DataMode = "demo" | "live";
export type Role = "user" | "admin";

export interface AuthUser {
  id: number;
  email: string;
  display_name: string;
  role: Role;
  created_at: string;
}

export interface Session {
  user: AuthUser;
  mode: DataMode;
}

export interface Strain {
  id: number;
  name: string;
  breeder: string | null;
  type: "indica" | "sativa" | "hybrid" | "ruderalis" | (string & {});
  genetics: string | null;
  thc: number | null;
  cbd: number | null;
  terpenes: string | null;
  flowering_days: number | null;
  yield_info: string | null;
  effects: string | null;
  source_url: string | null;
  scraped_at: string | null;
  license_note: string | null;
  genetic_ratio: string | null;
  parent_male: string | null;
  parent_female: string | null;
  grow_difficulty: string | null;
  height_indoor_cm: number | null;
  height_outdoor_cm: number | null;
  aroma_profile: string | null;
  thc_cbd_ratio: string | null;
}

export interface StrainResponse {
  total: number;
  items: Strain[];
}

export type StrainType = "indica" | "sativa" | "hybrid" | "ruderalis";
export type StrainSort = "name" | "thc_desc";

export interface StrainQuery {
  q?: string;
  type?: StrainType | "";
  thcMin?: number | null;
  thcMax?: number | null;
  sort?: StrainSort;
  offset?: number;
  limit?: number;
}

export interface Concentrate {
  id: number;
  name: string;
  type: string | null;
  strain_name: string | null;
  producer: string | null;
  thc: number | null;
  cbd: number | null;
  terpenes: string | null;
  extraction_method: string | null;
  description: string | null;
  source_url: string | null;
  scraped_at: string | null;
  license_note: string | null;
  micron_size: string | null;
  solvent_used: string | null;
  press_temp_c: number | null;
  consistency: string | null;
  cure_time_days: number | null;
}

export interface Club {
  id: number;
  name: string;
  type: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  source_url: string | null;
  scraped_at: string | null;
  description: string | null;
  license_note: string | null;
  membership_status: string | null;
  membership_fee: string | null;
  joining_requirements: string | null;
  amenities: string | null;
}

export interface EventItem {
  id: number;
  name: string;
  date_start: string | null;
  date_end: string | null;
  location: string | null;
  scope: string | null;
  description: string | null;
  source_url: string | null;
  scraped_at: string | null;
  license_note: string | null;
  category: string | null;
  ticket_price_range: string | null;
  expected_visitors: number | null;
  exhibitors_count: number | null;
}

export interface NewsItem {
  id: number;
  title: string;
  summary: string | null;
  url: string | null;
  source: string | null;
  category: string | null;
  image_url: string | null;
  published_at: string | null;
  created_at: string | null;
}

export interface CuratedLink {
  name: string;
  url: string;
  description?: string | null;
}

export interface LinkCategory {
  category: string;
  links: CuratedLink[];
}

export interface ShopProduct {
  id: number;
  name: string;
  category: string;
  price: number | null;
  stock: number | null;
  description: string | null;
  image_url: string | null;
  features: string | null;
}

export interface ForumReply {
  id: number;
  thread_id?: number;
  author: string;
  content: string;
  timestamp: string;
  avatar?: string | null;
  avatar_url?: string | null;
}

export interface ForumThread {
  id: number;
  title: string;
  author: string;
  category: string;
  content: string;
  timestamp: string;
  likes: number | null;
  replies: ForumReply[];
}

export interface TentSensors {
  temp?: string[];
  rh?: string[];
  co2?: string[];
  vpd?: string[];
}

export interface TentDevice {
  id: string;
  name: string;
  kind: string;
}

export interface Tent {
  id: number;
  name: string;
  active: boolean;
  source_mode: string | null;
  sensors: TentSensors;
  devices: TentDevice[];
}

export interface DeviceState {
  id: string;
  name: string;
  kind: string;
  on: boolean | null;
  lastReadAt: string | null;
}

export interface TelemetryCurrent {
  temp: number | null;
  rh: number | null;
  vpd: number | null;
  co2: number | null;
  lux: number | null;
  par: number | null;
  soil: number | null;
  timestamp: string | null;
}

export interface TelemetryPoint {
  timestamp: string;
  temp: number | null;
  rh: number | null;
  vpd: number | null;
  co2: number | null;
}

export interface TargetRange {
  min: number;
  max: number;
  unit: string;
  digits: number;
}

export interface TargetProfile {
  phase: string;
  temp: TargetRange;
  rh: TargetRange;
  vpd: TargetRange;
  co2: TargetRange;
}

export interface GrowLog {
  id: string;
  title: string;
  strain: string | null;
  node: string | null;
  day: number | null;
  height: number | null;
  fertilizer: string | null;
  timestamp: string;
  imgUrl: string | null;
  pH: number | null;
  ec: number | null;
  phase: string | null;
}

export type DifficultyLevel = "easy" | "medium" | "hard";
export type RecipeCategory = "base" | "sweet" | "savory" | "candy";

export interface RecipeIngredient {
  item: string;
  amount: number;
  unit: string;
  note?: string;
  isInfusedOil?: boolean;
}

export interface RecipeStepTimer {
  duration: number;
  unit: "minutes" | "seconds" | "hours";
  label: string;
  alert: string;
}

export interface RecipeStep {
  stepNumber: number;
  title: string;
  description: string;
  timer?: RecipeStepTimer | null;
  temperature?: number | null;
  tips?: string;
}

export interface Recipe {
  id: string;
  name: string;
  difficulty: DifficultyLevel;
  prepTime: number;
  cookTime: number;
  totalTime: number;
  servings: number;
  category: RecipeCategory;
  tags: string[];
  ingredients: RecipeIngredient[];
  equipment: string[];
  steps: RecipeStep[];
  storage?: {
    fridge?: string;
    freezer?: string;
    pantry?: string;
    note?: string;
  };
  warnings?: string[];
  dosageCalculation?: {
    formula: string;
    example: string;
    precision?: string;
    warning?: string;
  };
  variations?: string[];
  troubleshooting?: string[];
  veganAlternative?: {
    replace: string;
    amount: string;
    note: string;
  };
  isCustom?: boolean;
  baseOilAmountMl?: number;
}

export type InfusionSolvent =
  | "cannabutter"
  | "mct_oil"
  | "coconut_oil"
  | "olive_oil"
  | "other";

export interface UserInfusion {
  id: string;
  name: string;
  solventType: InfusionSolvent;
  weightG: number;
  thcPercent: number;
  solventAmountMl: number;
  decarbFactor: number;
  extractionEfficiency: number;
  thcPerMlMg: number;
  totalThcMg: number;
  createdAt: string;
}

export interface DosageResult {
  rawThcMg: number;
  activatedThcMg: number;
  totalInfusedThcMg: number;
  thcPerMlMg: number;
  thcPerServingMg: number;
  level: "mild" | "medium" | "strong";
  levelLabel: string;
}

export interface AdminOverview {
  strainTotal: number;
  strainSample: number;
  clubs: number;
  events: number;
  news: number;
  threads: number;
  tents: number;
  growlogs: number;
  demoDataDate: string | null;
}

export type AsyncStatus = "loading" | "error" | "success";
