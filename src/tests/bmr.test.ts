/**
 * BMR calculation tests
 */

import { describe, it, expect } from 'vitest';
import {
  calculateBMRKatchMcArdle,
  calculateBMRMifflinStJeor,
  calculateBMR
} from '../lib/calculators/bmr';

describe('BMR Calculations', () => {
  describe('Katch-McArdle formula', () => {
    it('calculates BMR from lean body mass', () => {
      const bmr = calculateBMRKatchMcArdle(66);
      expect(bmr).toBeCloseTo(1796, 5);
    });
    
    it('increases BMR with higher lean mass', () => {
      const bmr1 = calculateBMRKatchMcArdle(60);
      const bmr2 = calculateBMRKatchMcArdle(70);
      expect(bmr2).toBeGreaterThan(bmr1);
    });
  });
  
  describe('Mifflin-St Jeor formula', () => {
    it('calculates BMR for males correctly', () => {
      // Test case A: male, 30y, 180cm, 80kg
      const bmr = calculateBMRMifflinStJeor(80, 180, 30, 'male');
      expect(bmr).toBeCloseTo(1780, 50); // Within expected range
    });
    
    it('calculates BMR for females correctly', () => {
      // Test case B: female, 28y, 165cm, 62kg
      const bmr = calculateBMRMifflinStJeor(62, 165, 28, 'female');
      expect(bmr).toBeCloseTo(1380, 50); // Within expected range
    });
    
    it('gives higher BMR for males than females with same stats', () => {
      const maleBMR = calculateBMRMifflinStJeor(70, 175, 30, 'male');
      const femaleBMR = calculateBMRMifflinStJeor(70, 175, 30, 'female');
      expect(maleBMR).toBeGreaterThan(femaleBMR);
    });
  });
  
  describe('Method selection', () => {
    it('uses Katch-McArdle when LBM is available', () => {
      const result = calculateBMR(80, 180, 30, 'male', 66);
      expect(result.method).toBe('katch-mcardle');
      expect(result.bmr).toBeCloseTo(1796, 5);
    });
    
    it('uses Mifflin-St Jeor when LBM is not available', () => {
      const result = calculateBMR(80, 180, 30, 'male');
      expect(result.method).toBe('mifflin-st-jeor');
      expect(result.bmr).toBeGreaterThan(1700);
    });
  });
});
