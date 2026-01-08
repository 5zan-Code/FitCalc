/**
 * Body fat calculation tests
 */

import { describe, it, expect } from 'vitest';
import {
  calculateBodyFatSkinfold,
  calculateBodyFatNavy,
  calculateBodyFatFromBMI,
  calculateBodyFat,
  calculateLeanBodyMass
} from '../lib/calculators/bodyFat';

describe('Body Fat Calculations', () => {
  describe('Jackson-Pollock 3-site skinfold', () => {
    it('calculates body fat for males correctly', () => {
      const bf = calculateBodyFatSkinfold(10, 15, 12, 30, 'male');
      expect(bf).toBeGreaterThan(5);
      expect(bf).toBeLessThan(20);
    });
    
    it('calculates body fat for females correctly', () => {
      const bf = calculateBodyFatSkinfold(15, 18, 20, 28, 'female');
      expect(bf).toBeGreaterThan(15);
      expect(bf).toBeLessThan(35);
    });
    
    it('clamps values to reasonable range', () => {
      const lowBf = calculateBodyFatSkinfold(1, 1, 1, 25, 'male');
      expect(lowBf).toBeGreaterThanOrEqual(3);
      
      const highBf = calculateBodyFatSkinfold(60, 60, 60, 25, 'male');
      expect(highBf).toBeLessThanOrEqual(70);
    });
  });
  
  describe('US Navy circumference method', () => {
    it('calculates body fat for males correctly', () => {
      // Test case A from requirements: male, 180cm, waist 85cm, neck 38cm
      const bf = calculateBodyFatNavy(85, 38, 180, 'male');
      expect(bf).toBeGreaterThan(15);
      expect(bf).toBeLessThan(20);
    });
    
    it('calculates body fat for females correctly', () => {
      const bf = calculateBodyFatNavy(75, 32, 165, 'female', 95);
      expect(bf).toBeGreaterThan(20);
      expect(bf).toBeLessThan(35);
    });
    
    it('throws error when waist <= neck for males', () => {
      expect(() => {
        calculateBodyFatNavy(80, 85, 180, 'male');
      }).toThrow('Waist circumference must be greater than neck');
    });
    
    it('throws error when hip is missing for females', () => {
      expect(() => {
        calculateBodyFatNavy(75, 32, 165, 'female');
      }).toThrow('Hip circumference is required');
    });
    
    it('throws error for invalid measurements', () => {
      expect(() => {
        calculateBodyFatNavy(75, 80, 165, 'female', 70);
      }).toThrow('Invalid measurements');
    });
  });
  
  describe('BMI-derived estimate', () => {
    it('estimates body fat from BMI for males', () => {
      const bf = calculateBodyFatFromBMI(24.69, 30, 'male');
      expect(bf).toBeGreaterThan(15);
      expect(bf).toBeLessThan(30);
    });
    
    it('estimates body fat from BMI for females', () => {
      const bf = calculateBodyFatFromBMI(22.77, 28, 'female');
      expect(bf).toBeGreaterThan(20);
      expect(bf).toBeLessThan(35);
    });
  });
  
  describe('Method selection', () => {
    it('prefers skinfold method when available', () => {
      const result = calculateBodyFat(
        30,
        'male',
        24.69,
        180,
        { sf1: 10, sf2: 15, sf3: 12 },
        { neck: 38, waist: 85 }
      );
      expect(result.method).toBe('skinfold');
    });
    
    it('uses Navy method when skinfolds not available', () => {
      const result = calculateBodyFat(
        30,
        'male',
        24.69,
        180,
        undefined,
        { neck: 38, waist: 85 }
      );
      expect(result.method).toBe('navy');
    });
    
    it('falls back to BMI estimate when no measurements', () => {
      const result = calculateBodyFat(30, 'male', 24.69, 180);
      expect(result.method).toBe('bmi-estimate');
    });
  });
  
  describe('Lean body mass calculation', () => {
    it('calculates LBM correctly', () => {
      const lbm = calculateLeanBodyMass(80, 17);
      expect(lbm).toBeCloseTo(66.4, 1);
    });
    
    it('handles high body fat percentage', () => {
      const lbm = calculateLeanBodyMass(100, 35);
      expect(lbm).toBeCloseTo(65, 1);
    });
  });
});
