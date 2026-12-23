import { formatChange, formatNumber, formatWeight, fromKg, toKg, weightLimits } from './units';

describe('weight units', () => {
  it('keeps kg as typed and converts lb, to one decimal', () => {
    expect(fromKg(98.6, 'kg')).toBe(98.6);
    expect(fromKg(98.6, 'lb')).toBe(217.4);
    expect(toKg(217.4, 'lb')).toBe(98.6);
    expect(toKg(98.64, 'kg')).toBe(98.6);
  });

  it('formats weights and signed changes', () => {
    expect(formatNumber(105, 'kg')).toBe('105.0');
    expect(formatWeight(98.6, 'kg')).toBe('98.6 kg');
    expect(formatChange(-0.7, 'kg')).toBe('−0.7');
    expect(formatChange(0.4, 'kg')).toBe('+0.4');
    expect(formatChange(0, 'kg')).toBe('0.0');
    expect(formatChange(-1, 'lb')).toBe('−2.2');
  });

  it("gives the API's limits in the member's unit", () => {
    expect(weightLimits('kg')).toEqual({ min: 25, max: 400 });
    expect(weightLimits('lb')).toEqual({ min: 56, max: 881 });
  });
});
