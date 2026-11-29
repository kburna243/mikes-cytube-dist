export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type RecipeCategory = 'base' | 'sweet' | 'savory' | 'candy';
export type ToleranceLevel = 'beginner' | 'medium' | 'pro';

export interface Ingredient {
  item: string;
  amount: number;
  unit: string;
  note?: string;
  isInfusedOil?: boolean;
}

export interface StepTimer {
  duration: number; // in minutes
  unit: 'minutes' | 'seconds' | 'hours';
  label: string;
  alert: string;
}

export interface Step {
  stepNumber: number;
  title: string;
  description: string;
  timer?: StepTimer | null;
  temperature?: number | null; // in °C
  tips?: string;
}

export interface StorageInfo {
  fridge?: string;
  freezer?: string;
  pantry?: string;
  note?: string;
}

export interface Recipe {
  id: string;
  name: string;
  difficulty: DifficultyLevel;
  prepTime: number; // in mins
  cookTime: number; // in mins
  totalTime: number; // in mins
  servings: number;
  category: RecipeCategory;
  tags: string[];
  ingredients: Ingredient[];
  equipment: string[];
  steps: Step[];
  storage?: StorageInfo;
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
  baseOilAmountMl?: number; // Base amount of infused oil/butter if applicable
}

export interface UserInfusion {
  id: string;
  name: string;
  solventType: 'cannabutter' | 'mct_oil' | 'coconut_oil' | 'olive_oil' | 'other';
  weightG: number;
  thcPercent: number;
  solventAmountMl: number;
  decarbFactor: number; // e.g. 0.75
  extractionEfficiency: number; // e.g. 0.93
  thcPerMlMg: number;
  totalThcMg: number;
  createdAt: string;
  costEstimateEur?: number;
}

export interface DosageResult {
  rawThcMg: number;
  activatedThcMg: number;
  totalInfusedThcMg: number;
  thcPerMlMg: number;
  targetRecipeThcMg: number;
  thcPerServingMg: number;
  dosageLevel: 'mild' | 'medium' | 'strong';
  dosageLabel: string;
  dosageDescription: string;
  requiredInfusionMl: number;
}

export interface CostCalculation {
  flowerWeightG: number;
  flowerPricePerGramEur: number;
  solventCostEur: number;
  extraIngredientsCostEur: number;
  servingsCount: number;
  thcPerServingMg: number;
  totalBatchThcMg: number;
  totalBatchCostEur: number;
  costPerServingEur: number;
  costPerMgThcEur: number;
  commercialEquivalentCostEur: number; // Store estimated cost
  savingsEur: number;
  savingsPercent: number;
}

export interface ActiveTimer {
  recipeId: string;
  stepNumber: number;
  label: string;
  durationSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  isPaused: boolean;
  alertText: string;
  targetEndTime?: number;
}

export type MainTab = 
  | 'dashboard'
  | 'calculator'
  | 'infusions'
  | 'recipes'
  | 'recipe-detail'
  | 'cooking-mode'
  | 'ai-generator'
  | 'cost-calculator'
  | 'sql-schema';
