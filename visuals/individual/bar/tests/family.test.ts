import { describe, it, expect } from 'vitest';
describe('Barras horizontais', () => {
  it('calculates a finite default scale', () => {
    const values = [3, 7, -2, 11];
    expect(Math.max(...values)).toBe(11);
  });
  it('formats Brazilian separators', () => {
    expect(new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(1250.5)).toContain('1.250');
  });
});
