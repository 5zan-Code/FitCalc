/**
 * TDEE calculation tests
 */

import { describe, it, expect } from 'vitest';
import {
  PAL_MULTIPLIERS,
  calculateTDEE,
  calculateTDEERange,
  estimateCaloriesFromSteps
} from '../lib/calculators/tdee';

describe('TDEE Calculations', () => {
  describe('PAL multipliers', () => {
    it('has correct multiplier values', () => {
      expect(PAL_MULTIPLIERS.sedentary).toBe(1.20);
      expect(PAL_MULTIPLIERS.lightly).toBe(1.375);
      expect(PAL_MULTIPLIERS.moderately).toBe(1.55);
      expect(PAL_MULTIPLIERS.very).toBe(1.725);
      expect(PAL_MULTIPLIERS.extra).toBe(1.90);
    });
  });
  
  describe('TDEE calculation', () => {
    it('calculates TDEE correctly for moderate activity', () => {
      // Test case A: BMR ~1800, moderate activity (1.55)
      const tdee = calculateTDEE(1800, 'moderately');
      expect(tdee).toBeCloseTo(2790, 10);
    });
    
    it('calculates TDEE correctly for light activity', () => {
      // Test case B: BMR ~1400, lightly active (1.375)
      const tdee = calculateTDEE(1400, 'lightly');
      expect(tdee).toBeCloseTo(1925, 10);
    });
    
    it('adds additional exercise calories', () => {
      const tdeeWithout = calculateTDEE(1800, 'moderately');
      const tdeeWith = calculateTDEE(1800, 'moderately', 300);
      expect(tdeeWith).toBe(tdeeWithout + 300);
    });
  });
  
  describe('TDEE range', () => {
    it('calculates ±12.5% range by default', () => {
      const range = calculateTDEERange(2800);
      expect(range.min).toBeCloseTo(2450, 10);
      expect(range.max).toBeCloseTo(3150, 10);
    });
    
    it('allows custom variation percentage', () => {
      const range = calculateTDEERange(2800, 10);
      expect(range.min).toBe(2800 - 280);
      expect(range.max).toBe(2800 + 280);
    });
  });
  
  describe('Steps to calories estimation', () => {
    it('estimates calories from steps', () => {
      const calories = estimateCaloriesFromSteps(10000, 80);
      expect(calories).toBeGreaterThan(200);
      expect(calories).toBeLessThan(400);
    });
    
    it('scales with body weight', () => {
      const calories1 = estimateCaloriesFromSteps(10000, 60);
      const calories2 = estimateCaloriesFromSteps(10000, 90);
      expect(calories2).toBeGreaterThan(calories1);
    });
  });
});
