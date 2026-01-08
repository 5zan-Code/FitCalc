/**
 * Integration tests for the main calculator
 */

import { describe, it, expect } from 'vitest';
import { calculateResults } from '../lib';
import type { UserInputs } from '../lib/types';

describe('Integration Tests', () => {
  describe('Test Case A: Male with Navy method', () => {
    const inputs: UserInputs = {
      age: 30,
      sex: 'male',
      heightCm: 180,
      weightKg: 80,
      waistCm: 85,
      neckCm: 38,
      activityLevel: 'moderately',
      goalType: 'loss',
      goalRatePercentPerWeek: 0.5
    };
    
    it('calculates body composition correctly', () => {
      const results = calculateResults(inputs);
      
      expect(results.composition.bmi).toBeCloseTo(24.69, 1);
      expect(results.composition.bodyFatMethod).toBe('navy');
      expect(results.composition.bodyFatPercent).toBeGreaterThan(15);
      expect(results.composition.bodyFatPercent).toBeLessThan(20);
      expect(results.composition.leanBodyMassKg).toBeGreaterThan(64);
      expect(results.composition.leanBodyMassKg).toBeLessThan(69);
    });
    
    it('uses Katch-McArdle for BMR', () => {
      const results = calculateResults(inputs);
      
      expect(results.expenditure.bmrMethod).toBe('katch-mcardle');
      expect(results.expenditure.bmr).toBeGreaterThan(1750);
      expect(results.expenditure.bmr).toBeLessThan(1850);
    });
    
    it('calculates TDEE in expected range', () => {
      const results = calculateResults(inputs);
      
      expect(results.expenditure.tdee).toBeGreaterThan(2700);
      expect(results.expenditure.tdee).toBeLessThan(2900);
      expect(results.expenditure.tdeeRange.min).toBeLessThan(results.expenditure.tdee);
      expect(results.expenditure.tdeeRange.max).toBeGreaterThan(results.expenditure.tdee);
    });
    
    it('calculates fat loss target correctly', () => {
      const results = calculateResults(inputs);
      
      expect(results.target.dailyDelta).toBeLessThan(0);
      expect(results.target.targetCalories).toBeLessThan(results.expenditure.tdee);
      expect(results.target.targetCalories).toBeGreaterThan(1500);
    });
    
    it('calculates macros appropriately', () => {
      const results = calculateResults(inputs, 'balanced');
      
      expect(results.macros.proteinG).toBeGreaterThan(140);
      expect(results.macros.fatG).toBeGreaterThan(60);
      expect(results.macros.carbsG).toBeGreaterThan(0);
      expect(results.macros.fiberG).toBeGreaterThan(25);
    });
  });
  
  describe('Test Case B: Female with BMI estimate', () => {
    const inputs: UserInputs = {
      age: 28,
      sex: 'female',
      heightCm: 165,
      weightKg: 62,
      activityLevel: 'lightly',
      goalType: 'maintenance',
      goalRatePercentPerWeek: 0
    };
    
    it('calculates body composition with BMI fallback', () => {
      const results = calculateResults(inputs);
      
      expect(results.composition.bmi).toBeCloseTo(22.8, 1);
      expect(results.composition.bodyFatMethod).toBe('bmi-estimate');
      expect(results.composition.bodyFatPercent).toBeGreaterThan(20);
      expect(results.composition.bodyFatPercent).toBeLessThan(35);
    });
    
    it('uses Mifflin-St Jeor for BMR', () => {
      const results = calculateResults(inputs);
      
      expect(results.expenditure.bmrMethod).toBe('mifflin-st-jeor');
      expect(results.expenditure.bmr).toBeGreaterThan(1350);
      expect(results.expenditure.bmr).toBeLessThan(1500);
    });
    
    it('calculates TDEE for light activity', () => {
      const results = calculateResults(inputs);
      
      expect(results.expenditure.tdee).toBeGreaterThan(1800);
      expect(results.expenditure.tdee).toBeLessThan(2100);
    });
    
    it('maintains calories for maintenance goal', () => {
      const results = calculateResults(inputs);
      
      expect(results.target.dailyDelta).toBe(0);
      expect(results.target.targetCalories).toBe(results.expenditure.tdee);
    });
  });
  
  describe('Test Case C: Muscle gain', () => {
    const inputs: UserInputs = {
      age: 25,
      sex: 'male',
      heightCm: 178,
      weightKg: 72,
      activityLevel: 'moderately',
      goalType: 'gain',
      goalRatePercentPerWeek: 0.25
    };
    
    it('calculates surplus correctly', () => {
      const results = calculateResults(inputs);
      
      expect(results.target.dailyDelta).toBeGreaterThan(0);
      expect(results.target.dailyDelta).toBeGreaterThan(150);
      expect(results.target.dailyDelta).toBeLessThan(250);
    });
    
    it('caps surplus appropriately', () => {
      const results = calculateResults(inputs);
      const maxSurplus = results.expenditure.tdee * 0.20;
      
      expect(results.target.targetCalories - results.expenditure.tdee).toBeLessThanOrEqual(maxSurplus);
    });
  });
  
  describe('Skinfold method preference', () => {
    it('uses skinfold when available over Navy', () => {
      const inputs: UserInputs = {
        age: 30,
        sex: 'male',
        heightCm: 180,
        weightKg: 80,
        waistCm: 85,
        neckCm: 38,
        skinfold1: 10,
        skinfold2: 15,
        skinfold3: 12,
        activityLevel: 'moderately',
        goalType: 'loss',
        goalRatePercentPerWeek: 0.5
      };
      
      const results = calculateResults(inputs);
      expect(results.composition.bodyFatMethod).toBe('skinfold');
    });
  });
  
  describe('Safety guardrails', () => {
    it('enforces calorie floors for aggressive deficits', () => {
      const inputs: UserInputs = {
        age: 25,
        sex: 'female',
        heightCm: 160,
        weightKg: 55,
        activityLevel: 'sedentary',
        goalType: 'loss',
        goalRatePercentPerWeek: 2.0 // Very aggressive
      };
      
      const results = calculateResults(inputs);
      expect(results.target.targetCalories).toBeGreaterThanOrEqual(1200);
      expect(results.target.cappedReason).toBeDefined();
    });
    
    it('caps deficits at 30% of TDEE', () => {
      const inputs: UserInputs = {
        age: 30,
        sex: 'male',
        heightCm: 180,
        weightKg: 90,
        activityLevel: 'very',
        goalType: 'loss',
        goalRatePercentPerWeek: 3.0 // Extremely aggressive
      };
      
      const results = calculateResults(inputs);
      const maxDeficit = results.expenditure.tdee * 0.30;
      const actualDeficit = results.expenditure.tdee - results.target.targetCalories;
      
      expect(actualDeficit).toBeLessThanOrEqual(maxDeficit + 10); // Allow small rounding
    });
  });
});
