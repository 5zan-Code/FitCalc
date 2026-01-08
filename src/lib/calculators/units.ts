/**
 * Unit conversion utilities
 */

/**
 * Convert kilograms to pounds
 */
export function kgToLb(kg: number): number {
  return kg / 0.45359237;
}

/**
 * Convert pounds to kilograms
 */
export function lbToKg(lb: number): number {
  return lb * 0.45359237;
}

/**
 * Convert centimeters to inches
 */
export function cmToIn(cm: number): number {
  return cm / 2.54;
}

/**
 * Convert inches to centimeters
 */
export function inToCm(inches: number): number {
  return inches * 2.54;
}

/**
 * Convert centimeters to meters
 */
export function cmToM(cm: number): number {
  return cm / 100;
}

/**
 * Calculate BMI from weight (kg) and height (cm)
 */
export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = cmToM(heightCm);
  return weightKg / (heightM * heightM);
}
