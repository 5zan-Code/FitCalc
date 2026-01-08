/**
 * Validation tests
 */

import { describe, it, expect } from 'vitest';
import {
  validateInputs,
  hasMinimumInputs,
  sanitizeNumericInput,
  VALIDATION_RANGES
} from '../lib/calculators/validation';
import type { UserInputs } from '../lib/types';

describe('Input Validation', () => {
  const validInputs: UserInputs = {
    age: 30,
    sex: 'male',
    heightCm: 180,
    weightKg: 80,
    activityLevel: 'moderately',
    goalType: 'loss',
    goalRatePercentPerWeek: 0.5
  };
  
  describe('Required fields validation', () => {
    it('passes with all required fields', () => {
      const errors = validateInputs(validInputs);
      expect(errors).toHaveLength(0);
    });
    
    it('fails when age is missing', () => {
      const inputs = { ...validInputs, age: undefined as any };
      const errors = validateInputs(inputs);
      expect(errors.some(e => e.field === 'age')).toBe(true);
    });
  });
  
  describe('Range validations', () => {
    it('rejects age out of range', () => {
      const tooYoung = { ...validInputs, age: 10 };
      const errors1 = validateInputs(tooYoung);
      expect(errors1.some(e => e.field === 'age')).toBe(true);
      
      const tooOld = { ...validInputs, age: 100 };
      const errors2 = validateInputs(tooOld);
      expect(errors2.some(e => e.field === 'age')).toBe(true);
    });
    
    it('rejects height out of range', () => {
      const tooShort = { ...validInputs, heightCm: 100 };
      const errors = validateInputs(tooShort);
      expect(errors.some(e => e.field === 'height')).toBe(true);
    });
    
    it('rejects weight out of range', () => {
      const tooLight = { ...validInputs, weightKg: 30 };
      const errors = validateInputs(tooLight);
      expect(errors.some(e => e.field === 'weight')).toBe(true);
    });
  });
  
  describe('Navy method domain validation', () => {
    it('rejects when waist <= neck for males', () => {
      const inputs = {
        ...validInputs,
        waistCm: 80,
        neckCm: 85
      };
      const errors = validateInputs(inputs);
      expect(errors.some(e => e.field === 'waistCm')).toBe(true);
    });
    
    it('validates female measurements', () => {
      const inputs: UserInputs = {
        ...validInputs,
        sex: 'female',
        waistCm: 70,
        neckCm: 32,
        hipCm: 95
      };
      const errors = validateInputs(inputs);
      // Should pass if waist + hip > neck
      expect(errors.some(e => e.field === 'circumferences')).toBe(false);
    });
  });
  
  describe('Skinfold validation', () => {
    it('requires all three skinfolds', () => {
      const inputs = {
        ...validInputs,
        skinfold1: 10,
        skinfold2: 12
        // skinfold3 missing
      };
      const errors = validateInputs(inputs);
      expect(errors.some(e => e.field === 'skinfolds')).toBe(true);
    });
    
    it('passes when all skinfolds provided', () => {
      const inputs = {
        ...validInputs,
        skinfold1: 10,
        skinfold2: 12,
        skinfold3: 11
      };
      const errors = validateInputs(inputs);
      expect(errors.some(e => e.field === 'skinfolds')).toBe(false);
    });
  });
  
  describe('Goal weight validation', () => {
    it('rejects goal weight higher than current for loss', () => {
      const inputs = {
        ...validInputs,
        goalType: 'loss' as const,
        goalWeightKg: 85
      };
      const errors = validateInputs(inputs);
      expect(errors.some(e => e.field === 'goalWeightKg')).toBe(true);
    });
    
    it('rejects goal weight lower than current for gain', () => {
      const inputs = {
        ...validInputs,
        goalType: 'gain' as const,
        goalWeightKg: 75
      };
      const errors = validateInputs(inputs);
      expect(errors.some(e => e.field === 'goalWeightKg')).toBe(true);
    });
  });
  
  describe('Minimum inputs check', () => {
    it('returns true when minimum inputs present', () => {
      expect(hasMinimumInputs(validInputs)).toBe(true);
    });
    
    it('returns false when required fields missing', () => {
      const incomplete = { age: 30, sex: 'male' };
      expect(hasMinimumInputs(incomplete)).toBe(false);
    });
  });
  
  describe('Numeric input sanitization', () => {
    it('parses valid numbers', () => {
      expect(sanitizeNumericInput('123')).toBe(123);
      expect(sanitizeNumericInput('45.5')).toBe(45.5);
    });
    
    it('returns undefined for empty string', () => {
      expect(sanitizeNumericInput('')).toBeUndefined();
      expect(sanitizeNumericInput('  ')).toBeUndefined();
    });
    
    it('returns undefined for invalid input', () => {
      expect(sanitizeNumericInput('abc')).toBeUndefined();
      expect(sanitizeNumericInput('12.34.56')).toBeUndefined();
    });
  });
});
