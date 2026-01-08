/**
 * Input validation utilities
 */

import type { UserInputs, ValidationError, Sex } from '../types';

/**
 * Valid ranges for inputs
 */
export const VALIDATION_RANGES = {
  age: { min: 13, max: 90 },
  heightCm: { min: 120, max: 220 },
  weightKg: { min: 35, max: 250 },
  bodyFatPercent: { min: 3, max: 70 },
  stepsPerDay: { min: 0, max: 40000 },
  circumferenceCm: { min: 10, max: 200 },
  skinfoldMm: { min: 1, max: 60 }
};

/**
 * Validate a single numeric input against range
 */
function validateRange(
  value: number | undefined,
  min: number,
  max: number,
  fieldName: string
): ValidationError | null {
  if (value === undefined) return null;
  
  if (isNaN(value)) {
    return { field: fieldName, message: `${fieldName} must be a number` };
  }
  
  if (value < min || value > max) {
    return { 
      field: fieldName, 
      message: `${fieldName} must be between ${min} and ${max}` 
    };
  }
  
  return null;
}

/**
 * Validate required fields
 */
function validateRequired(
  value: any,
  fieldName: string
): ValidationError | null {
  if (value === undefined || value === null || value === '') {
    return { field: fieldName, message: `${fieldName} is required` };
  }
  return null;
}

/**
 * Validate Navy method domain constraints
 */
function validateNavyMethod(
  waistCm: number | undefined,
  neckCm: number | undefined,
  hipCm: number | undefined,
  sex: Sex
): ValidationError | null {
  if (!waistCm || !neckCm) return null; // Not using Navy method
  
  if (sex === 'male') {
    if (waistCm <= neckCm) {
      return {
        field: 'waistCm',
        message: 'Waist circumference must be greater than neck circumference'
      };
    }
  } else {
    if (!hipCm) return null; // Hip not provided, can't validate
    
    const sum = waistCm + hipCm - neckCm;
    if (sum <= 0) {
      return {
        field: 'circumferences',
        message: 'Invalid measurements: waist + hip must be greater than neck'
      };
    }
  }
  
  return null;
}

/**
 * Validate all skinfolds are provided together
 */
function validateSkinfolds(
  sf1: number | undefined,
  sf2: number | undefined,
  sf3: number | undefined
): ValidationError | null {
  const provided = [sf1, sf2, sf3].filter(v => v !== undefined && v > 0);
  
  if (provided.length > 0 && provided.length < 3) {
    return {
      field: 'skinfolds',
      message: 'All three skinfold measurements are required'
    };
  }
  
  return null;
}

/**
 * Validate goal weight makes sense
 */
function validateGoalWeight(
  currentWeight: number,
  goalWeight: number | undefined,
  goalType: string
): ValidationError | null {
  if (!goalWeight) return null;
  
  if (goalType === 'loss' && goalWeight >= currentWeight) {
    return {
      field: 'goalWeightKg',
      message: 'Goal weight must be less than current weight for fat loss'
    };
  }
  
  if (goalType === 'gain' && goalWeight <= currentWeight) {
    return {
      field: 'goalWeightKg',
      message: 'Goal weight must be greater than current weight for muscle gain'
    };
  }
  
  return null;
}

/**
 * Validate all user inputs
 */
export function validateInputs(inputs: UserInputs): ValidationError[] {
  const errors: ValidationError[] = [];
  
  // Required fields
  const requiredChecks = [
    validateRequired(inputs.age, 'age'),
    validateRequired(inputs.sex, 'sex'),
    validateRequired(inputs.heightCm, 'height'),
    validateRequired(inputs.weightKg, 'weight'),
    validateRequired(inputs.activityLevel, 'activityLevel'),
    validateRequired(inputs.goalType, 'goalType'),
    validateRequired(inputs.goalRatePercentPerWeek, 'goalRate')
  ];
  
  errors.push(...requiredChecks.filter((e): e is ValidationError => e !== null));
  
  // Range validations
  const rangeChecks = [
    validateRange(inputs.age, VALIDATION_RANGES.age.min, VALIDATION_RANGES.age.max, 'age'),
    validateRange(inputs.heightCm, VALIDATION_RANGES.heightCm.min, VALIDATION_RANGES.heightCm.max, 'height'),
    validateRange(inputs.weightKg, VALIDATION_RANGES.weightKg.min, VALIDATION_RANGES.weightKg.max, 'weight'),
    validateRange(inputs.neckCm, VALIDATION_RANGES.circumferenceCm.min, VALIDATION_RANGES.circumferenceCm.max, 'neck'),
    validateRange(inputs.waistCm, VALIDATION_RANGES.circumferenceCm.min, VALIDATION_RANGES.circumferenceCm.max, 'waist'),
    validateRange(inputs.hipCm, VALIDATION_RANGES.circumferenceCm.min, VALIDATION_RANGES.circumferenceCm.max, 'hip'),
    validateRange(inputs.skinfold1, VALIDATION_RANGES.skinfoldMm.min, VALIDATION_RANGES.skinfoldMm.max, 'skinfold1'),
    validateRange(inputs.skinfold2, VALIDATION_RANGES.skinfoldMm.min, VALIDATION_RANGES.skinfoldMm.max, 'skinfold2'),
    validateRange(inputs.skinfold3, VALIDATION_RANGES.skinfoldMm.min, VALIDATION_RANGES.skinfoldMm.max, 'skinfold3'),
    validateRange(inputs.stepsPerDay, VALIDATION_RANGES.stepsPerDay.min, VALIDATION_RANGES.stepsPerDay.max, 'stepsPerDay'),
    validateRange(inputs.goalWeightKg, VALIDATION_RANGES.weightKg.min, VALIDATION_RANGES.weightKg.max, 'goalWeight')
  ];
  
  errors.push(...rangeChecks.filter((e): e is ValidationError => e !== null));
  
  // Domain-specific validations
  const domainChecks = [
    validateNavyMethod(inputs.waistCm, inputs.neckCm, inputs.hipCm, inputs.sex),
    validateSkinfolds(inputs.skinfold1, inputs.skinfold2, inputs.skinfold3),
    validateGoalWeight(inputs.weightKg, inputs.goalWeightKg, inputs.goalType)
  ];
  
  errors.push(...domainChecks.filter((e): e is ValidationError => e !== null));
  
  return errors;
}

/**
 * Check if inputs are sufficient for calculation
 */
export function hasMinimumInputs(inputs: Partial<UserInputs>): boolean {
  return !!(
    inputs.age &&
    inputs.sex &&
    inputs.heightCm &&
    inputs.weightKg &&
    inputs.activityLevel &&
    inputs.goalType
  );
}

/**
 * Sanitize numeric input
 */
export function sanitizeNumericInput(value: string): number | undefined {
  const trimmed = value.trim();
  if (trimmed === '') return undefined;
  
  const parsed = parseFloat(trimmed);
  return isNaN(parsed) ? undefined : parsed;
}
