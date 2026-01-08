/**
 * Macronutrient calculations
 */

import type { MacroPreset, Sex } from '../types';

export interface MacroCalculationParams {
  targetCalories: number;
  weightKg: number;
  leanBodyMassKg?: number;
  goalType: 'loss' | 'gain' | 'maintenance' | 'recomposition';
  preset: MacroPreset;
  sex: Sex;
}

export interface MacroResult {
  proteinG: number;
  fatG: number;
  carbsG: number;
  proteinPercent: number;
  fatPercent: number;
  carbsPercent: number;
  fiberG: number;
}

/**
 * Calories per gram of macronutrients
 */
const CALORIES_PER_GRAM = {
  protein: 4,
  carbs: 4,
  fat: 9
};

/**
 * Calculate protein requirement based on goal and body composition
 */
export function calculateProteinRequirement(
  weightKg: number,
  leanBodyMassKg: number | undefined,
  goalType: string
): number {
  let proteinGPerKg: number;
  
  if (goalType === 'loss' || goalType === 'recomposition') {
    // Higher protein during cutting to preserve muscle
    // Use LBM if available, otherwise body weight
    const referenceWeight = leanBodyMassKg || weightKg;
    proteinGPerKg = leanBodyMassKg ? 2.3 : 2.0; // Higher if using LBM
    return referenceWeight * proteinGPerKg;
  } else if (goalType === 'gain') {
    // Muscle building
    proteinGPerKg = 2.0;
    return weightKg * proteinGPerKg;
  } else {
    // Maintenance
    proteinGPerKg = 1.8;
    return weightKg * proteinGPerKg;
  }
}

/**
 * Calculate fat requirement
 * Minimum 0.6-0.8 g/kg body weight
 */
export function calculateFatRequirement(
  weightKg: number,
  targetCalories: number,
  preset: MacroPreset
): number {
  const minFatGPerKg = 0.6;
  const minFatG = weightKg * minFatGPerKg;
  
  let fatPercent: number;
  
  switch (preset) {
    case 'balanced':
      fatPercent = 0.30; // 30% of calories
      break;
    case 'lower-carb':
      fatPercent = 0.40; // 40% of calories
      break;
    case 'endurance':
      fatPercent = 0.25; // 25% of calories
      break;
  }
  
  const fatFromCalories = (targetCalories * fatPercent) / CALORIES_PER_GRAM.fat;
  
  // Ensure minimum fat intake
  return Math.max(minFatG, fatFromCalories);
}

/**
 * Calculate carbohydrate requirement
 * Carbs fill remaining calories after protein and fat
 */
export function calculateCarbRequirement(
  targetCalories: number,
  proteinG: number,
  fatG: number
): number {
  const proteinCalories = proteinG * CALORIES_PER_GRAM.protein;
  const fatCalories = fatG * CALORIES_PER_GRAM.fat;
  const remainingCalories = targetCalories - proteinCalories - fatCalories;
  
  const carbsG = remainingCalories / CALORIES_PER_GRAM.carbs;
  
  // Ensure non-negative
  return Math.max(0, carbsG);
}

/**
 * Calculate fiber target
 * 14g per 1000 kcal or 25-38g per day
 */
export function calculateFiberTarget(targetCalories: number, sex: Sex): number {
  const fiberPer1000Kcal = 14;
  const calculatedFiber = (targetCalories / 1000) * fiberPer1000Kcal;
  
  // Apply min/max ranges
  const minFiber = sex === 'male' ? 30 : 25;
  const maxFiber = sex === 'male' ? 38 : 32;
  
  return Math.max(minFiber, Math.min(maxFiber, calculatedFiber));
}

/**
 * Calculate all macronutrients
 */
export function calculateMacros(params: MacroCalculationParams): MacroResult {
  const {
    targetCalories,
    weightKg,
    leanBodyMassKg,
    goalType,
    preset,
    sex
  } = params;
  
  // Calculate protein
  const proteinG = calculateProteinRequirement(weightKg, leanBodyMassKg, goalType);
  
  // Calculate fat
  const fatG = calculateFatRequirement(weightKg, targetCalories, preset);
  
  // Calculate carbs
  const carbsG = calculateCarbRequirement(targetCalories, proteinG, fatG);
  
  // Calculate fiber
  const fiberG = calculateFiberTarget(targetCalories, sex);
  
  // Calculate percentages
  const proteinCalories = proteinG * CALORIES_PER_GRAM.protein;
  const fatCalories = fatG * CALORIES_PER_GRAM.fat;
  const carbsCalories = carbsG * CALORIES_PER_GRAM.carbs;
  const totalCalories = proteinCalories + fatCalories + carbsCalories;
  
  return {
    proteinG: Math.round(proteinG),
    fatG: Math.round(fatG),
    carbsG: Math.round(carbsG),
    proteinPercent: Math.round((proteinCalories / totalCalories) * 100),
    fatPercent: Math.round((fatCalories / totalCalories) * 100),
    carbsPercent: Math.round((carbsCalories / totalCalories) * 100),
    fiberG: Math.round(fiberG)
  };
}

/**
 * Get preset description
 */
export function getPresetDescription(preset: MacroPreset): string {
  switch (preset) {
    case 'balanced':
      return 'Balanced macros: ~30% fat, adequate protein, remaining carbs. Good for general fitness.';
    case 'lower-carb':
      return 'Lower carb: ~40% fat, higher protein, moderate carbs. May help with satiety.';
    case 'endurance':
      return 'Endurance: ~25% fat, moderate protein, higher carbs for training fuel.';
  }
}
