/**
 * Unit conversion tests
 */

import { describe, it, expect } from 'vitest';
import { 
  kgToLb, 
  lbToKg, 
  cmToIn, 
  inToCm, 
  cmToM, 
  calculateBMI 
} from '../lib/calculators/units';

describe('Unit Conversions', () => {
  describe('Weight conversions', () => {
    it('converts kg to lb correctly', () => {
      expect(kgToLb(80)).toBeCloseTo(176.37, 1);
      expect(kgToLb(70)).toBeCloseTo(154.32, 1);
    });
    
    it('converts lb to kg correctly', () => {
      expect(lbToKg(176)).toBeCloseTo(79.83, 1);
      expect(lbToKg(154)).toBeCloseTo(69.85, 1);
    });
    
    it('round-trips weight conversions', () => {
      const originalKg = 75;
      const lb = kgToLb(originalKg);
      const backToKg = lbToKg(lb);
      expect(backToKg).toBeCloseTo(originalKg, 2);
    });
  });
  
  describe('Height conversions', () => {
    it('converts cm to inches correctly', () => {
      expect(cmToIn(180)).toBeCloseTo(70.87, 1);
      expect(cmToIn(165)).toBeCloseTo(64.96, 1);
    });
    
    it('converts inches to cm correctly', () => {
      expect(inToCm(70)).toBeCloseTo(177.8, 1);
      expect(inToCm(65)).toBeCloseTo(165.1, 1);
    });
    
    it('converts cm to meters correctly', () => {
      expect(cmToM(180)).toBe(1.8);
      expect(cmToM(165)).toBe(1.65);
    });
  });
  
  describe('BMI calculation', () => {
    it('calculates BMI correctly', () => {
      expect(calculateBMI(80, 180)).toBeCloseTo(24.69, 1);
      expect(calculateBMI(62, 165)).toBeCloseTo(22.77, 1);
      expect(calculateBMI(72, 178)).toBeCloseTo(22.72, 1);
    });
  });
});
