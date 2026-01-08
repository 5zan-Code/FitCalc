/**
 * Main calculator that orchestrates all calculations
 */

import type { UserInputs, Results, MacroPreset } from './types';
import { calculateBMI } from './calculators/units';
import { calculateBodyFat, calculateLeanBodyMass } from './calculators/bodyFat';
import { calculateBMR } from './calculators/bmr';
import { calculateTDEE, calculateTDEERange, estimateCaloriesFromSteps } from './calculators/tdee';
import { calculateGoalTarget } from './calculators/goals';
import { calculateMacros } from './calculators/macros';

/**
 * Calculate all results from user inputs
 */
export function calculateResults(
  inputs: UserInputs,
  macroPreset: MacroPreset = 'balanced'
): Results {
  // Calculate BMI
  const bmi = calculateBMI(inputs.weightKg, inputs.heightCm);
  
  // Calculate body fat percentage
  const skinfolds = (inputs.skinfold1 && inputs.skinfold2 && inputs.skinfold3)
    ? { sf1: inputs.skinfold1, sf2: inputs.skinfold2, sf3: inputs.skinfold3 }
    : undefined;
  
  const circumferences = (inputs.neckCm && inputs.waistCm)
    ? { neck: inputs.neckCm, waist: inputs.waistCm, hip: inputs.hipCm }
    : undefined;
  
  const { bodyFat: bodyFatPercent, method: bodyFatMethod } = calculateBodyFat(
    inputs.age,
    inputs.sex,
    bmi,
    inputs.heightCm,
    skinfolds,
    circumferences
  );
  
  // Calculate lean body mass
  const leanBodyMassKg = calculateLeanBodyMass(inputs.weightKg, bodyFatPercent);
  
  // Calculate BMR
  const { bmr, method: bmrMethod } = calculateBMR(
    inputs.weightKg,
    inputs.heightCm,
    inputs.age,
    inputs.sex,
    bodyFatMethod !== 'none' ? leanBodyMassKg : undefined
  );
  
  // Calculate additional calories from steps if provided
  let additionalCalories = inputs.exerciseCalories || 0;
  if (inputs.stepsPerDay) {
    additionalCalories += estimateCaloriesFromSteps(inputs.stepsPerDay, inputs.weightKg);
  }
  
  // Calculate TDEE
  const tdee = calculateTDEE(bmr, inputs.activityLevel, additionalCalories);
  const tdeeRange = calculateTDEERange(tdee);
  
  // Calculate goal target
  const target = calculateGoalTarget({
    currentWeightKg: inputs.weightKg,
    bodyFatPercent,
    tdee,
    bmr,
    goalType: inputs.goalType,
    goalRatePercentPerWeek: inputs.goalRatePercentPerWeek,
    goalWeightKg: inputs.goalWeightKg,
    sex: inputs.sex
  });
  
  // Calculate macros
  const macros = calculateMacros({
    targetCalories: target.targetCalories,
    weightKg: inputs.weightKg,
    leanBodyMassKg: bodyFatMethod !== 'none' ? leanBodyMassKg : undefined,
    goalType: inputs.goalType,
    preset: macroPreset,
    sex: inputs.sex
  });
  
  return {
    composition: {
      bmi,
      bodyFatPercent,
      bodyFatMethod,
      leanBodyMassKg
    },
    expenditure: {
      bmr,
      bmrMethod,
      tdee,
      tdeeRange
    },
    target,
    macros
  };
}

export * from './types';
export * from './calculators/units';
export * from './calculators/bodyFat';
export * from './calculators/bmr';
export * from './calculators/tdee';
export * from './calculators/goals';
export * from './calculators/macros';
export * from './calculators/validation';
