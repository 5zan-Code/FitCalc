/**
 * Total Daily Energy Expenditure (TDEE) calculations
 */

import type { ActivityLevel } from '../types';

/**
 * Physical Activity Level (PAL) multipliers
 */
export const PAL_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.20,
  lightly: 1.375,
  moderately: 1.55,
  very: 1.725,
  extra: 1.90,
};

/**
 * Calculate TDEE from BMR and activity level
 */
export function calculateTDEE(
  bmr: number,
  activityLevel: ActivityLevel,
  additionalCalories?: number
): number {
  const baseTDEE = bmr * PAL_MULTIPLIERS[activityLevel];
  
  // Add any additional exercise calories if provided
  const tdee = baseTDEE + (additionalCalories || 0);
  
  return Math.round(tdee);
}

/**
 * Calculate TDEE range accounting for individual variation
 * Typically ±10-15% variation
 */
export function calculateTDEERange(
  tdee: number,
  variationPercent: number = 12.5
): { min: number; max: number } {
  const variation = tdee * (variationPercent / 100);
  
  return {
    min: Math.round(tdee - variation),
    max: Math.round(tdee + variation)
  };
}

/**
 * Estimate calories from steps
 * Simple approximation: kcal ≈ steps * body_mass_kg * 0.0005 * stride_m
 */
export function estimateCaloriesFromSteps(
  steps: number,
  weightKg: number,
  strideM: number = 0.75
): number {
  return steps * weightKg * 0.0005 * strideM;
}
