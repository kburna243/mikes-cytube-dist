import { config } from "@/config";
import { ApiError, fetchLive, getDataMode, loadDemoText } from "@/api/client";
import type { DosageResult, Recipe, UserInfusion } from "@/api/types";
import JSON5 from "json5";

const INFUSION_KEY = "telegrow_infusions";
let recipeCache: Recipe[] | null = null;

function isRecipeArray(value: unknown): value is Recipe[] {
  return (
    Array.isArray(value) &&
    value.every((item) => item && typeof item === "object" && "id" in item)
  );
}

function parseRecipeSource(source: string): Recipe[] {
  const marker = source.indexOf("INITIAL_RECIPES");
  const assignment = marker >= 0 ? source.indexOf("=", marker) : -1;
  const start = assignment >= 0 ? source.indexOf("[", assignment) : -1;
  const end = source.lastIndexOf("];");
  if (start < 0 || end <= start)
    throw new ApiError(502, "Die Rezeptdatei hat ein unbekanntes Format.");
  const literal = source.slice(start, end + 1);
  try {
    // Parse literals only. Remote fixture content must never execute as JavaScript.
    const parsed: unknown = JSON5.parse(literal);
    if (!isRecipeArray(parsed)) throw new Error("not an array");
    return parsed;
  } catch {
    throw new ApiError(502, "Die Rezepte konnten nicht gelesen werden.");
  }
}

export async function getRecipes(): Promise<Recipe[]> {
  if (recipeCache) return recipeCache;
  if (getDataMode() === "demo") {
    const kitchenPath = `${config.dataBase.replace(/\/fixtures\/?$/, "")}/examples/kitchen/recipes.ts`;
    const source = await loadDemoText(kitchenPath);
    recipeCache = parseRecipeSource(source);
    return recipeCache;
  }
  const recipes = await fetchLive<Recipe[]>("/api/kitchen/recipes/");
  recipeCache = recipes;
  return recipes;
}

export async function getRecipe(id: string): Promise<Recipe> {
  const recipes = await getRecipes();
  const found = recipes.find((recipe) => recipe.id === id);
  if (!found) throw new ApiError(404, "Dieses Rezept wurde nicht gefunden.");
  return found;
}

export interface DosageInput {
  gramm: number;
  thcProzent: number;
  fettMl: number;
  rezeptFettMl: number;
  portionen: number;
}

export function calculateDosage(input: DosageInput): DosageResult | null {
  const { gramm, thcProzent, fettMl, rezeptFettMl, portionen } = input;
  if (
    !Number.isFinite(gramm) ||
    !Number.isFinite(thcProzent) ||
    !Number.isFinite(fettMl) ||
    !Number.isFinite(rezeptFettMl) ||
    !Number.isFinite(portionen) ||
    gramm <= 0 ||
    thcProzent <= 0 ||
    thcProzent > 100 ||
    fettMl <= 0 ||
    rezeptFettMl < 0 ||
    portionen <= 0
  ) {
    return null;
  }

  const rawThcMg = gramm * 1000 * (thcProzent / 100);
  const activatedThcMg = rawThcMg * 0.75;
  const totalInfusedThcMg = activatedThcMg * 0.93;
  const thcPerMlMg = totalInfusedThcMg / fettMl;
  const thcPerServingMg = (thcPerMlMg * rezeptFettMl) / portionen;

  if (
    ![
      rawThcMg,
      activatedThcMg,
      totalInfusedThcMg,
      thcPerMlMg,
      thcPerServingMg,
    ].every(Number.isFinite)
  ) {
    return null;
  }

  let level: DosageResult["level"] = "mild";
  let levelLabel = "mild";
  if (thcPerServingMg >= 15) {
    level = "strong";
    levelLabel = "stark";
  } else if (thcPerServingMg >= 5) {
    level = "medium";
    levelLabel = "mittel";
  }

  return {
    rawThcMg,
    activatedThcMg,
    totalInfusedThcMg,
    thcPerMlMg,
    thcPerServingMg,
    level,
    levelLabel,
  };
}

function isInfusion(value: unknown): value is UserInfusion {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.solventType === "string" &&
    typeof item.weightG === "number" &&
    typeof item.thcPercent === "number" &&
    typeof item.solventAmountMl === "number" &&
    typeof item.thcPerMlMg === "number" &&
    typeof item.totalThcMg === "number" &&
    typeof item.createdAt === "string"
  );
}

export function getInfusions(): UserInfusion[] {
  try {
    const raw = localStorage.getItem(INFUSION_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isInfusion) : [];
  } catch {
    return [];
  }
}

function saveInfusions(infusions: UserInfusion[]): void {
  try {
    localStorage.setItem(INFUSION_KEY, JSON.stringify(infusions));
  } catch {
    throw new ApiError(507, "Der Browser konnte die Infusion nicht speichern.");
  }
}

export interface NewInfusionInput {
  name: string;
  solventType: UserInfusion["solventType"];
  weightG: number;
  thcPercent: number;
  solventAmountMl: number;
}

export function addInfusion(input: NewInfusionInput): UserInfusion {
  if (input.name.trim().length < 2)
    throw new ApiError(422, "Gib der Infusion einen Namen.");
  if (
    input.weightG <= 0 ||
    input.thcPercent <= 0 ||
    input.thcPercent > 100 ||
    input.solventAmountMl <= 0
  ) {
    throw new ApiError(422, "Bitte prüfe Menge, THC-Anteil und Fettmenge.");
  }
  const rawThcMg = input.weightG * 1000 * (input.thcPercent / 100);
  const activatedThcMg = rawThcMg * 0.75;
  const totalThcMg = activatedThcMg * 0.93;
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `infusion-${Date.now().toString(36)}`;
  const infusion: UserInfusion = {
    id,
    name: input.name.trim(),
    solventType: input.solventType,
    weightG: input.weightG,
    thcPercent: input.thcPercent,
    solventAmountMl: input.solventAmountMl,
    decarbFactor: 0.75,
    extractionEfficiency: 0.93,
    thcPerMlMg: totalThcMg / input.solventAmountMl,
    totalThcMg,
    createdAt: new Date().toISOString(),
  };
  saveInfusions([infusion, ...getInfusions()]);
  return infusion;
}

export function deleteInfusion(id: string): void {
  saveInfusions(getInfusions().filter((item) => item.id !== id));
}

export const SOLVENT_LABELS: Record<UserInfusion["solventType"], string> = {
  cannabutter: "Cannabutter",
  mct_oil: "MCT-Öl",
  coconut_oil: "Kokosöl",
  olive_oil: "Olivenöl",
  other: "Anderes Fett",
};

export function difficultyLabel(value: Recipe["difficulty"]): string {
  return value === "easy"
    ? "einfach"
    : value === "medium"
      ? "mittel"
      : "anspruchsvoll";
}

export function categoryLabel(value: Recipe["category"]): string {
  return value === "base"
    ? "Basis"
    : value === "sweet"
      ? "Süß"
      : value === "savory"
        ? "Herzhaft"
        : "Süßware";
}
