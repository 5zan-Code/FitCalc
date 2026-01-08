/**
 * Macro calculation tests
 */

import { describe, it, expect } from 'vitest';
import {
  calculateProteinRequirement,
  calculateFatRequirement,
  calculateCarbRequirement,
  calculateFiberTarget,
  calculateMacros
} from '../lib/calculators/macros';

describe('Macro Calculations', () => {
  describe('Protein requirement', () => {
    it('calculates higher protein for cutting', () => {
      const protein = calculateProteinRequirement(80, 66, 'loss');
      expect(protein).toBeGreaterThan(140);
      expect(protein).toBeLessThan(200);
    });
    
    it('calculates protein for muscle gain', () => {
      const protein = calculateProteinRequirement(72, undefined, 'gain');
      expect(protein).toBeCloseTo(144, 5);
    });
    
    it('calculates moderate protein for maintenance', () => {
      const protein = calculateProteinRequirement(70, undefined, 'maintenance');
      expect(protein).toBeCloseTo(126, 5);
    });
  });
  
  describe('Fat requirement', () => {
    it('respects minimum fat per kg body weight', () => {
      const fat = calculateFatRequirement(80, 2000, 'balanced');
      expect(fat).toBeGreaterThanOrEqual(48); // 0.6 g/kg minimum
    });
    
    it('calculates balanced preset fat', () => {
      const fat = calculateFatRequirement(80, 2400, 'balanced');
      // 30% of 2400 = 720 kcal / 9 = 80g
      expect(fat).toBeCloseTo(80, 10);
    });
    
    it('calculates higher fat for lower-carb preset', () => {
      const fat = calculateFatRequirement(80, 2400, 'lower-carb');
      // 40% of 2400 = 960 kcal / 9 = 107g
      expect(fat).toBeCloseTo(107, 10);
    });
  });
  
  describe('Carb requirement', () => {
    it('fills remaining calories after protein and fat', () => {
      const carbs = calculateCarbRequirement(2400, 160, 80);
      // 2400 - (160*4 + 80*9) = 2400 - 1360 = 1040 / 4 = 260g
      expect(carbs).toBeCloseTo(260, 5);
    });
    
    it('returns zero if protein and fat exceed calories', () => {
      const carbs = calculateCarbRequirement(1500, 200, 100);
      expect(carbs).toBe(0);
    });
  });
  
  describe('Fiber target', () => {
    it('calculates 14g per 1000 kcal', () => {
      const fiber = calculateFiberTarget(2000, 'male');
      expect(fiber).toBeCloseTo(30, 5);
    });
    
    it('enforces minimum values', () => {
      const fiberMale = calculateFiberTarget(1500, 'male');
      expect(fiberMale).toBeGreaterThanOrEqual(30);
      
      const fiberFemale = calculateFiberTarget(1500, 'female');
      expect(fiberFemale).toBeGreaterThanOrEqual(25);
    });
  });
  
  describe('Complete macro calculation', () => {
    it('calculates balanced macros correctly', () => {
      const macros = calculateMacros({
        targetCalories: 2400,
        weightKg: 80,
        leanBodyMassKg: 66,
        goalType: 'loss',
        preset: 'balanced',
        sex: 'male'
      });
      
      expect(macros.proteinG).toBeGreaterThan(140);
      expect(macros.fatG).toBeGreaterThan(60);
      expect(macros.carbsG).toBeGreaterThan(0);
      expect(macros.fiberG).toBeGreaterThan(25);
      
      // Check percentages sum to ~100
      const totalPercent = macros.proteinPercent + macros.fatPercent + macros.carbsPercent;
      expect(totalPercent).toBeCloseTo(100, 0);
    });
    
    it('calculates lower-carb preset correctly', () => {
      const balanced = calculateMacros({
        targetCalories: 2400,
        weightKg: 80,
        goalType: 'maintenance',
        preset: 'balanced',
        sex: 'male'
      });
      
      const lowerCarb = calculateMacros({
        targetCalories: 2400,
        weightKg: 80,
        goalType: 'maintenance',
        preset: 'lower-carb',
        sex: 'male'
      });
      
      expect(lowerCarb.fatG).toBeGreaterThan(balanced.fatG);
      expect(lowerCarb.carbsG).toBeLessThan(balanced.carbsG);
    });
    
    it('calculates endurance preset correctly', () => {
      const balanced = calculateMacros({
        targetCalories: 2800,
        weightKg: 75,
        goalType: 'maintenance',
        preset: 'balanced',
        sex: 'male'
      });
      
      const endurance = calculateMacros({
        targetCalories: 2800,
        weightKg: 75,
        goalType: 'maintenance',
        preset: 'endurance',
        sex: 'male'
      });
      
      expect(endurance.carbsG).toBeGreaterThan(balanced.carbsG);
      expect(endurance.fatG).toBeLessThan(balanced.fatG);
    });
  });
});
