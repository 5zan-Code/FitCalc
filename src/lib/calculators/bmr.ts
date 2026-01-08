/**
 * Basal Metabolic Rate (BMR) calculations
 */

import type { Sex } from '../types';

/**
 * Katch-McArdle BMR formula
 * Most accurate when lean body mass is known
 * BMR = 370 + 21.6 * LBM_kg
 */
export function calculateBMRKatchMcArdle(leanBodyMassKg: number): number {
  return 370 + 21.6 * leanBodyMassKg;
}

/**
 * Mifflin-St Jeor BMR formula
 * Used when body fat percentage is not available
 * 
 * Men: BMR = 10*weight + 6.25*height - 5*age + 5
 * Women: BMR = 10*weight + 6.25*height - 5*age - 161
 */
export function calculateBMRMifflinStJeor(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: Sex
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  
  if (sex === 'male') {
    return base + 5;
  } else {
    return base - 161;
  }
}

/**
 * Calculate BMR using the best available method
 * Prefers Katch-McArdle if LBM is available, otherwise uses Mifflin-St Jeor
 */
export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: Sex,
  leanBodyMassKg?: number
): { bmr: number; method: 'katch-mcardle' | 'mifflin-st-jeor' } {
  if (leanBodyMassKg !== undefined && leanBodyMassKg > 0) {
    return {
      bmr: calculateBMRKatchMcArdle(leanBodyMassKg),
      method: 'katch-mcardle'
    };
  }
  
  return {
    bmr: calculateBMRMifflinStJeor(weightKg, heightCm, age, sex),
    method: 'mifflin-st-jeor'
  };
}
