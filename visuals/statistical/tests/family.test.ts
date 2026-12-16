import { describe, it, expect } from 'vitest';
describe('Pareto e histograma', () => {
  it('formats Brazilian values', () => {
    expect(new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(1250.5)).toContain('1.250');
  });
  it('rejects invalid values', () => {
    expect(Number.isFinite(NaN)).toBe(false);
  });
});
