import { UserInfusion, Recipe, ToleranceLevel, ActiveTimer } from '../types';
import { INITIAL_RECIPES } from '../data/recipes';

const STORAGE_KEYS = {
  LEGAL_ACCEPTED: 'telegrow_legal_accepted',
  TOLERANCE: 'telegrow_user_tolerance',
  INFUSIONS: 'telegrow_user_infusions',
  CUSTOM_RECIPES: 'telegrow_custom_recipes',
  ACTIVE_TIMERS: 'telegrow_active_timers',
  LAST_SYNC: 'telegrow_last_sync'
};

export const DEFAULT_INFUSIONS: UserInfusion[] = [
  {
    id: 'infusion_default_01',
    name: 'Meine Haus-Cannabutter',
    solventType: 'cannabutter',
    weightG: 7,
    thcPercent: 20,
    solventAmountMl: 250,
    decarbFactor: 0.75,
    extractionEfficiency: 0.93,
    thcPerMlMg: 19.5,
    totalThcMg: 4882.5,
    createdAt: new Date().toISOString().split('T')[0],
    costEstimateEur: 55
  },
  {
    id: 'infusion_default_02',
    name: 'MCT-Öl Drops (20% THC)',
    solventType: 'mct_oil',
    weightG: 5,
    thcPercent: 20,
    solventAmountMl: 100,
    decarbFactor: 0.75,
    extractionEfficiency: 0.93,
    thcPerMlMg: 34.8,
    totalThcMg: 3487.5,
    createdAt: new Date().toISOString().split('T')[0],
    costEstimateEur: 42
  }
];

export function isLegalAccepted(): boolean {
  return localStorage.getItem(STORAGE_KEYS.LEGAL_ACCEPTED) === 'true';
}

export function setLegalAccepted(accepted: boolean): void {
  localStorage.setItem(STORAGE_KEYS.LEGAL_ACCEPTED, accepted ? 'true' : 'false');
}

export function getUserTolerance(): ToleranceLevel {
  const t = localStorage.getItem(STORAGE_KEYS.TOLERANCE);
  if (t === 'beginner' || t === 'medium' || t === 'pro') return t;
  return 'medium';
}

export function setUserTolerance(tolerance: ToleranceLevel): void {
  localStorage.setItem(STORAGE_KEYS.TOLERANCE, tolerance);
}

export function getUserInfusions(): UserInfusion[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.INFUSIONS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Failed to parse user infusions', e);
  }
  return DEFAULT_INFUSIONS;
}

export function saveUserInfusion(infusion: UserInfusion): UserInfusion[] {
  const current = getUserInfusions();
  const existingIndex = current.findIndex(i => i.id === infusion.id);
  let updated: UserInfusion[];
  if (existingIndex >= 0) {
    updated = [...current];
    updated[existingIndex] = infusion;
  } else {
    updated = [infusion, ...current];
  }
  localStorage.setItem(STORAGE_KEYS.INFUSIONS, JSON.stringify(updated));
  return updated;
}

export function deleteUserInfusion(id: string): UserInfusion[] {
  const current = getUserInfusions();
  const updated = current.filter(i => i.id !== id);
  localStorage.setItem(STORAGE_KEYS.INFUSIONS, JSON.stringify(updated));
  return updated;
}

export function getAllRecipes(): Recipe[] {
  let custom: Recipe[] = [];
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CUSTOM_RECIPES);
    if (data) custom = JSON.parse(data);
  } catch (e) {
    console.error('Failed to parse custom recipes', e);
  }
  return [...custom, ...INITIAL_RECIPES];
}

export function saveCustomRecipe(recipe: Recipe): Recipe[] {
  let custom: Recipe[] = [];
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CUSTOM_RECIPES);
    if (data) custom = JSON.parse(data);
  } catch (e) {}

  const existingIndex = custom.findIndex(r => r.id === recipe.id);
  if (existingIndex >= 0) {
    custom[existingIndex] = recipe;
  } else {
    custom.unshift(recipe);
  }
  localStorage.setItem(STORAGE_KEYS.CUSTOM_RECIPES, JSON.stringify(custom));
  return getAllRecipes();
}

export function getActiveTimers(): ActiveTimer[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ACTIVE_TIMERS);
    if (data) return JSON.parse(data);
  } catch (e) {}
  return [];
}

export function saveActiveTimers(timers: ActiveTimer[]): void {
  localStorage.setItem(STORAGE_KEYS.ACTIVE_TIMERS, JSON.stringify(timers));
}
