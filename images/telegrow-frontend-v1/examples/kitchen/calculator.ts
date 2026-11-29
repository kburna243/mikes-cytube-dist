import { DosageResult, CostCalculation } from '../types';

export function calculateDosage(
  weightG: number,
  thcPercent: number,
  solventAmountMl: number,
  recipeSolventUsedMl: number = 50,
  servingsCount: number = 10,
  decarbFactor: number = 0.75,
  extractionEfficiency: number = 0.93
): DosageResult {
  const w = Math.max(0, weightG || 0);
  const thc = Math.max(0, thcPercent || 0);
  const solvent = Math.max(1, solventAmountMl || 1);
  const usedSolvent = Math.max(0, recipeSolventUsedMl || 0);
  const servings = Math.max(1, servingsCount || 1);

  const rawThcMg = w * 1000 * (thc / 100);
  const activatedThcMg = rawThcMg * decarbFactor;
  const totalInfusedThcMg = activatedThcMg * extractionEfficiency;
  const thcPerMlMg = totalInfusedThcMg / solvent;

  const targetRecipeThcMg = thcPerMlMg * usedSolvent;
  const thcPerServingMg = targetRecipeThcMg / servings;

  let dosageLevel: 'mild' | 'medium' | 'strong' = 'mild';
  let dosageLabel = '🟢 Mild (Anfänger)';
  let dosageDescription = 'Subtile Wirkung, ideal für Einsteiger oder Mikrodosierung (2-5 mg).';

  if (thcPerServingMg >= 15) {
    dosageLevel = 'strong';
    dosageLabel = '🔴 Stark (Profi)';
    dosageDescription = 'Sehr intensive psychoaktive Wirkung. Nur für erfahrene Konsumenten (15+ mg)!';
  } else if (thcPerServingMg >= 5) {
    dosageLevel = 'medium';
    dosageLabel = '🟡 Mittel (Fortgeschritten)';
    dosageDescription = 'Spürbare Entspannung und körperliches Wohlbefinden (5-15 mg).';
  }

  const requiredInfusionMl = (10 * servings) / (thcPerMlMg || 1);

  return {
    rawThcMg,
    activatedThcMg,
    totalInfusedThcMg,
    thcPerMlMg,
    targetRecipeThcMg,
    thcPerServingMg,
    dosageLevel,
    dosageLabel,
    dosageDescription,
    requiredInfusionMl
  };
}

export function calculateCostComparison(
  flowerWeightG: number,
  flowerPricePerGramEur: number,
  solventCostEur: number,
  extraIngredientsCostEur: number,
  servingsCount: number,
  thcPerServingMg: number
): CostCalculation {
  const fg = Math.max(0, flowerWeightG || 0);
  const fp = Math.max(0, flowerPricePerGramEur || 0);
  const sc = Math.max(0, solventCostEur || 0);
  const ec = Math.max(0, extraIngredientsCostEur || 0);
  const servings = Math.max(1, servingsCount || 1);
  const thcServing = Math.max(0.1, thcPerServingMg || 0);

  const flowerTotalCost = fg * fp;
  const totalBatchCostEur = flowerTotalCost + sc + ec;
  const costPerServingEur = totalBatchCostEur / servings;
  
  const totalBatchThcMg = servings * thcServing;
  const costPerMgThcEur = totalBatchThcMg > 0 ? totalBatchCostEur / totalBatchThcMg : 0;

  // Commercial dispensary/store edibles typically cost around ~0.25€ to 0.40€ per mg THC in legal markets
  const commercialPricePerMgEur = 0.28;
  const commercialEquivalentCostEur = totalBatchThcMg * commercialPricePerMgEur;
  
  const savingsEur = Math.max(0, commercialEquivalentCostEur - totalBatchCostEur);
  const savingsPercent = commercialEquivalentCostEur > 0 ? (savingsEur / commercialEquivalentCostEur) * 100 : 0;

  return {
    flowerWeightG: fg,
    flowerPricePerGramEur: fp,
    solventCostEur: sc,
    extraIngredientsCostEur: ec,
    servingsCount: servings,
    thcPerServingMg: thcServing,
    totalBatchThcMg,
    totalBatchCostEur,
    costPerServingEur,
    costPerMgThcEur,
    commercialEquivalentCostEur,
    savingsEur,
    savingsPercent
  };
}
