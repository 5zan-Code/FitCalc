/**
 * Goal calculation tests
 */

import { describe, it, expect } from 'vitest';
import {
  RECOMMENDED_RATES,
  weeklyRateToCalorieDelta,
  calculateGoalTarget,
  adjustRateForBodyFat
} from '../lib/calculators/goals';

describe('Goal Calculations', () => {
  describe('Weekly rate to calorie delta', () => {
    it('converts weekly kg loss to daily calorie deficit', () => {
      const delta = weeklyRateToCalorieDelta(-0.5);
      expect(delta).toBeCloseTo(-550, 10);
    });
    
    it('converts weekly kg gain to daily calorie surplus', () => {
      const delta = weeklyRateToCalorieDelta(0.25);
      expect(delta).toBeCloseTo(275, 10);
    });
  });
  
  describe('Goal target calculation', () => {
    it('calculates fat loss target correctly', () => {
      // Test case A variant
      const result = calculateGoalTarget({
        currentWeightKg: 80,
        bodyFatPercent: 17,
        tdee: 2800,
        bmr: 1800,
        goalType: 'loss',
        goalRatePercentPerWeek: 0.5,
        sex: 'male'
      });
      
      expect(result.weeklyRateKg).toBeCloseTo(-0.4, 1);
      expect(result.dailyDelta).toBeLessThan(0);
      expect(result.targetCalories).toBeLessThan(2800);
      expect(result.targetCalories).toBeGreaterThan(1500); // Above male floor
    });
    
    it('calculates muscle gain target correctly', () => {
      const result = calculateGoalTarget({
        currentWeightKg: 72,
        bodyFatPercent: 12,
        tdee: 2600,
        bmr: 1700,
        goalType: 'gain',
        goalRatePercentPerWeek: 0.25,
        sex: 'male'
      });
      
      expect(result.weeklyRateKg).toBeGreaterThan(0);
      expect(result.dailyDelta).toBeGreaterThan(0);
      expect(result.targetCalories).toBeGreaterThan(2600);
    });
    
    it('maintains calories for maintenance goal', () => {
      const result = calculateGoalTarget({
        currentWeightKg: 70,
        tdee: 2400,
        bmr: 1600,
        goalType: 'maintenance',
        goalRatePercentPerWeek: 0,
        sex: 'male'
      });
      
      expect(result.targetCalories).toBe(2400);
      expect(result.dailyDelta).toBe(0);
    });
    
    it('applies deficit caps for safety', () => {
      const result = calculateGoalTarget({
        currentWeightKg: 80,
        tdee: 2400,
        bmr: 1600,
        goalType: 'loss',
        goalRatePercentPerWeek: 2.0, // Aggressive rate
        sex: 'male'
      });
      
      // Should cap at 30% deficit
      expect(result.targetCalories).toBeGreaterThanOrEqual(2400 * 0.7);
      expect(result.cappedReason).toBeDefined();
    });
    
    it('applies surplus caps', () => {
      const result = calculateGoalTarget({
        currentWeightKg: 70,
        tdee: 2500,
        bmr: 1650,
        goalType: 'gain',
        goalRatePercentPerWeek: 1.5, // Very aggressive
        sex: 'male'
      });
      
      // Should cap at 20% surplus
      expect(result.targetCalories).toBeLessThanOrEqual(2500 * 1.2);
      expect(result.cappedReason).toBeDefined();
    });
    
    it('enforces calorie floors for males', () => {
      const result = calculateGoalTarget({
        currentWeightKg: 60,
        tdee: 1800,
        bmr: 1400,
        goalType: 'loss',
        goalRatePercentPerWeek: 1.0,
        sex: 'male'
      });
      
      expect(result.targetCalories).toBeGreaterThanOrEqual(1500);
    });
    
    it('enforces calorie floors for females', () => {
      const result = calculateGoalTarget({
        currentWeightKg: 50,
        tdee: 1600,
        bmr: 1200,
        goalType: 'loss',
        goalRatePercentPerWeek: 1.0,
        sex: 'female'
      });
      
      expect(result.targetCalories).toBeGreaterThanOrEqual(1200);
    });
    
    it('calculates weeks to goal when goal weight provided', () => {
      const result = calculateGoalTarget({
        currentWeightKg: 80,
        tdee: 2400,
        bmr: 1600,
        goalType: 'loss',
        goalRatePercentPerWeek: 0.5,
        goalWeightKg: 75,
        sex: 'male'
      });
      
      expect(result.weeksToGoal).toBeDefined();
      expect(result.weeksToGoal).toBeGreaterThan(0);
    });
  });
  
  describe('Rate adjustment for body fat', () => {
    it('limits rate when male is lean', () => {
      const adjusted = adjustRateForBodyFat('loss', 12, 'male', 1.0);
      expect(adjusted).toBeLessThanOrEqual(0.5);
    });
    
    it('limits rate when female is lean', () => {
      const adjusted = adjustRateForBodyFat('loss', 22, 'female', 1.0);
      expect(adjusted).toBeLessThanOrEqual(0.5);
    });
    
    it('allows full rate when not lean', () => {
      const adjusted = adjustRateForBodyFat('loss', 25, 'male', 1.0);
      expect(adjusted).toBe(1.0);
    });
    
    it('does not adjust for non-loss goals', () => {
      const adjusted = adjustRateForBodyFat('gain', 12, 'male', 0.5);
      expect(adjusted).toBe(0.5);
    });
  });
});
