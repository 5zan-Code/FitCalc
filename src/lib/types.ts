/**
 * Type definitions for FitCalc application
 */

export type Sex = 'male' | 'female';

export type ActivityLevel = 
  | 'sedentary'       // 1.20
  | 'lightly'         // 1.375
  | 'moderately'      // 1.55
  | 'very'            // 1.725
  | 'extra';          // 1.90

export type GoalType = 
  | 'loss'            // Fat loss
  | 'gain'            // Muscle gain
  | 'maintenance'     // Maintenance
  | 'recomposition';  // Body recomposition

export type MacroPreset = 
  | 'balanced'        // Balanced macros
  | 'lower-carb'      // Lower carb, higher fat
  | 'endurance';      // Higher carb for endurance

export type BodyFatMethod = 
  | 'skinfold'        // Jackson-Pollock 3-site
  | 'navy'            // US Navy circumference
  | 'bmi-estimate'    // BMI-derived fallback
  | 'none';           // No method available

export interface UserInputs {
  // Basic inputs
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goalType: GoalType;
  goalRatePercentPerWeek: number;

  // Optional measurements for body fat
  neckCm?: number;
  waistCm?: number;
  hipCm?: number;

  // Optional skinfold measurements (mm)
  // Men: chest, abdomen, thigh
  // Women: triceps, suprailiac, thigh
  skinfold1?: number;
  skinfold2?: number;
  skinfold3?: number;

  // Optional goal weight
  goalWeightKg?: number;

  // Optional activity details
  stepsPerDay?: number;
  exerciseCalories?: number;
}

export interface BodyComposition {
  bmi: number;
  bodyFatPercent?: number;
  bodyFatMethod: BodyFatMethod;
  leanBodyMassKg?: number;
}

export interface EnergyExpenditure {
  bmr: number;
  bmrMethod: 'katch-mcardle' | 'mifflin-st-jeor';
  tdee: number;
  tdeeRange: { min: number; max: number };
}

export interface CalorieTarget {
  targetCalories: number;
  dailyDelta: number;
  weeklyRateKg: number;
  weeksToGoal?: number;
  cappedReason?: string;
}

export interface Macros {
  proteinG: number;
  fatG: number;
  carbsG: number;
  proteinPercent: number;
  fatPercent: number;
  carbsPercent: number;
  fiberG: number;
}

export interface Results {
  composition: BodyComposition;
  expenditure: EnergyExpenditure;
  target: CalorieTarget;
  macros: Macros;
}

export interface ValidationError {
  field: string;
  message: string;
}
