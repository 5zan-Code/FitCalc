/**
 * Body fat percentage calculation methods
 */

import type { Sex, BodyFatMethod } from '../types';

/**
 * Jackson-Pollock 3-site skinfold method
 * Returns body fat percentage
 * 
 * Men: chest, abdomen, thigh
 * Women: triceps, suprailiac, thigh
 */
export function calculateBodyFatSkinfold(
  skinfold1: number,
  skinfold2: number,
  skinfold3: number,
  age: number,
  sex: Sex
): number {
  const sumSkinfolds = skinfold1 + skinfold2 + skinfold3;
  
  let bodyDensity: number;
  
  if (sex === 'male') {
    // Men: D = 1.10938 - 0.0008267*S + 0.0000016*S^2 - 0.0002574*age
    bodyDensity = 1.10938 
      - 0.0008267 * sumSkinfolds 
      + 0.0000016 * sumSkinfolds * sumSkinfolds 
      - 0.0002574 * age;
  } else {
    // Women: D = 1.0994921 - 0.0009929*S + 0.0000023*S^2 - 0.0001392*age
    bodyDensity = 1.0994921 
      - 0.0009929 * sumSkinfolds 
      + 0.0000023 * sumSkinfolds * sumSkinfolds 
      - 0.0001392 * age;
  }
  
  // BF% = 495 / D - 450
  const bodyFat = (495 / bodyDensity) - 450;
  
  return Math.max(3, Math.min(70, bodyFat)); // Clamp to reasonable range
}

/**
 * US Navy circumference method (metric version using cm)
 * Returns body fat percentage
 * 
 * Men: waist, neck, height
 * Women: waist, hip, neck, height
 */
export function calculateBodyFatNavy(
  waistCm: number,
  neckCm: number,
  heightCm: number,
  sex: Sex,
  hipCm?: number
): number {
  if (sex === 'male') {
    // Validate domain
    const diff = waistCm - neckCm;
    if (diff <= 0) {
      throw new Error('Waist circumference must be greater than neck circumference');
    }
    
    // Men: BF% = 495 / (1.0324 - 0.19077*log10(waist - neck) + 0.15456*log10(height)) - 450
    const bodyDensity = 1.0324 
      - 0.19077 * Math.log10(diff) 
      + 0.15456 * Math.log10(heightCm);
    
    const bodyFat = (495 / bodyDensity) - 450;
    return Math.max(3, Math.min(70, bodyFat));
  } else {
    // Women require hip measurement
    if (hipCm === undefined) {
      throw new Error('Hip circumference is required for women');
    }
    
    // Validate domain
    const sum = waistCm + hipCm - neckCm;
    if (sum <= 0) {
      throw new Error('Invalid measurements: (waist + hip - neck) must be positive');
    }
    
    // Women: BF% = 495 / (1.29579 - 0.35004*log10(waist + hip - neck) + 0.22100*log10(height)) - 450
    const bodyDensity = 1.29579 
      - 0.35004 * Math.log10(sum) 
      + 0.22100 * Math.log10(heightCm);
    
    const bodyFat = (495 / bodyDensity) - 450;
    return Math.max(3, Math.min(70, bodyFat));
  }
}

/**
 * BMI-derived body fat estimate (Deurenberg formula)
 * Fallback method when no measurements available
 * 
 * Note: This is less accurate than direct measurements
 */
export function calculateBodyFatFromBMI(
  bmi: number,
  age: number,
  sex: Sex
): number {
  // Deurenberg: BF% = 1.20*BMI + 0.23*age - 10.8*sex - 5.4
  // sex: 1 = male, 0 = female
  const sexValue = sex === 'male' ? 1 : 0;
  const bodyFat = 1.20 * bmi + 0.23 * age - 10.8 * sexValue - 5.4;
  
  return Math.max(3, Math.min(70, bodyFat));
}

/**
 * Determine which body fat method to use and calculate
 * Priority: Skinfold > Navy > BMI estimate
 */
export function calculateBodyFat(
  age: number,
  sex: Sex,
  bmi: number,
  heightCm: number,
  skinfolds?: { sf1: number; sf2: number; sf3: number },
  circumferences?: { neck: number; waist: number; hip?: number }
): { bodyFat: number; method: BodyFatMethod } {
  // Try skinfold method first
  if (skinfolds && 
      skinfolds.sf1 > 0 && 
      skinfolds.sf2 > 0 && 
      skinfolds.sf3 > 0) {
    const bodyFat = calculateBodyFatSkinfold(
      skinfolds.sf1,
      skinfolds.sf2,
      skinfolds.sf3,
      age,
      sex
    );
    return { bodyFat, method: 'skinfold' };
  }
  
  // Try Navy method second
  if (circumferences && 
      circumferences.neck > 0 && 
      circumferences.waist > 0) {
    try {
      const bodyFat = calculateBodyFatNavy(
        circumferences.waist,
        circumferences.neck,
        heightCm,
        sex,
        circumferences.hip
      );
      return { bodyFat, method: 'navy' };
    } catch (error) {
      // Fall through to BMI estimate if Navy method fails validation
    }
  }
  
  // Fallback to BMI estimate
  const bodyFat = calculateBodyFatFromBMI(bmi, age, sex);
  return { bodyFat, method: 'bmi-estimate' };
}

/**
 * Calculate lean body mass from weight and body fat percentage
 */
export function calculateLeanBodyMass(
  weightKg: number,
  bodyFatPercent: number
): number {
  return weightKg * (1 - bodyFatPercent / 100);
}
