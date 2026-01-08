/**
 * Goal-based calorie target calculations
 */

import type { GoalType, Sex } from '../types';

export interface GoalCalculationParams {
  currentWeightKg: number;
  bodyFatPercent?: number;
  tdee: number;
  bmr: number;
  goalType: GoalType;
  goalRatePercentPerWeek: number;
  goalWeightKg?: number;
  sex: Sex;
}

export interface GoalResult {
  targetCalories: number;
  dailyDelta: number;
  weeklyRateKg: number;
  weeksToGoal?: number;
  cappedReason?: string;
}

/**
 * Recommended weekly rate ranges by goal type
 */
export const RECOMMENDED_RATES = {
  loss: { min: 0.25, max: 1.0, default: 0.5 },
  gain: { min: 0.25, max: 0.5, default: 0.25 },
  maintenance: { min: 0, max: 0, default: 0 },
  recomposition: { min: -0.1, max: 0.1, default: 0 }
};

/**
 * Convert weekly weight change rate to daily calorie delta
 * 1 kg fat ≈ 7700 kcal
 */
export function weeklyRateToCalorieDelta(weeklyRateKg: number): number {
  const dailyRateKg = weeklyRateKg / 7;
  const caloriesPerKg = 7700;
  return dailyRateKg * caloriesPerKg;
}

/**
 * Calculate target calories based on goal
 */
export function calculateGoalTarget(params: GoalCalculationParams): GoalResult {
  const {
    currentWeightKg,
    bodyFatPercent,
    tdee,
    bmr,
    goalType,
    goalRatePercentPerWeek,
    goalWeightKg,
    sex
  } = params;
  
  // Calculate weekly rate in kg
  let weeklyRateKg: number;
  
  if (goalType === 'maintenance') {
    weeklyRateKg = 0;
  } else if (goalType === 'recomposition') {
    // Recomp typically maintains weight while changing body composition
    weeklyRateKg = 0;
  } else {
    weeklyRateKg = (currentWeightKg * goalRatePercentPerWeek) / 100;
    
    // Apply sign based on goal type
    if (goalType === 'loss') {
      weeklyRateKg = -Math.abs(weeklyRateKg);
    } else if (goalType === 'gain') {
      weeklyRateKg = Math.abs(weeklyRateKg);
    }
  }
  
  // Convert to daily calorie delta
  const dailyDelta = weeklyRateToCalorieDelta(weeklyRateKg);
  
  // Calculate initial target
  let targetCalories = tdee + dailyDelta;
  let cappedReason: string | undefined;
  
  // Apply safety caps
  const maxDeficitPercent = 0.30; // 30% max deficit
  const maxSurplusPercent = 0.20; // 20% max surplus
  
  if (dailyDelta < 0) {
    // Fat loss - check deficit caps
    const maxDeficit = tdee * maxDeficitPercent;
    const actualDeficit = Math.abs(dailyDelta);
    
    if (actualDeficit > maxDeficit) {
      targetCalories = tdee - maxDeficit;
      cappedReason = `Deficit capped at ${Math.round(maxDeficitPercent * 100)}% of TDEE for safety`;
    }
    
    // Check calorie floors
    const maleFloor = 1500;
    const femaleFloor = 1200;
    const floor = sex === 'male' ? maleFloor : femaleFloor;
    const bmrFloor = bmr * 1.10; // BMR + 10%
    
    const effectiveFloor = Math.max(floor, bmrFloor);
    
    if (targetCalories < effectiveFloor) {
      targetCalories = effectiveFloor;
      cappedReason = `Calories raised to minimum of ${Math.round(effectiveFloor)} kcal/day for health and metabolism`;
    }
  } else if (dailyDelta > 0) {
    // Muscle gain - check surplus caps
    const maxSurplus = tdee * maxSurplusPercent;
    
    if (dailyDelta > maxSurplus) {
      targetCalories = tdee + maxSurplus;
      cappedReason = `Surplus capped at ${Math.round(maxSurplusPercent * 100)}% of TDEE to minimize fat gain`;
    }
  }
  
  // Recalculate actual weekly rate based on capped calories
  const actualDailyDelta = targetCalories - tdee;
  const actualWeeklyRateKg = actualDailyDelta / (7700 / 7);
  
  // Calculate time to goal if goal weight provided
  let weeksToGoal: number | undefined;
  if (goalWeightKg !== undefined && actualWeeklyRateKg !== 0) {
    const weightDifference = goalWeightKg - currentWeightKg;
    weeksToGoal = Math.abs(weightDifference / actualWeeklyRateKg);
  }
  
  return {
    targetCalories: Math.round(targetCalories),
    dailyDelta: Math.round(actualDailyDelta),
    weeklyRateKg: actualWeeklyRateKg,
    weeksToGoal: weeksToGoal !== undefined ? Math.round(weeksToGoal) : undefined,
    cappedReason
  };
}

/**
 * Adjust goal rate based on body fat percentage
 * Lower body fat should use slower rates to preserve muscle
 */
export function adjustRateForBodyFat(
  goalType: GoalType,
  bodyFatPercent: number,
  sex: Sex,
  requestedRatePercent: number
): number {
  if (goalType !== 'loss') {
    return requestedRatePercent;
  }
  
  // Lean thresholds
  const maleLeanThreshold = 15;
  const femaleLeanThreshold = 25;
  const threshold = sex === 'male' ? maleLeanThreshold : femaleLeanThreshold;
  
  // If lean, recommend slower rate
  if (bodyFatPercent < threshold) {
    const recommendedMax = 0.5; // Max 0.5% per week when lean
    return Math.min(requestedRatePercent, recommendedMax);
  }
  
  return requestedRatePercent;
}
