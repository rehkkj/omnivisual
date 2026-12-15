import { describe, it, expect } from "vitest";
import { reduceExtremes, minMax } from "../src/data/reduce";

describe("reduceExtremes", () => {
  it("não reduz quando cabe", () => {
    const v = new Float64Array([1, 2, 3]);
    const r = reduceExtremes(v, 10);
    expect(r.reduced).toBe(false);
    expect(Array.from(r.index)).toEqual([0, 1, 2]);
  });
  it("preserva o maior valor absoluto de cada balde", () => {
    const v = new Float64Array(1000).fill(1);
    v[437] = 999; v[12] = -500;
    const r = reduceExtremes(v, 10);
    expect(r.reduced).toBe(true);
    expect(r.count).toBe(10);
    expect(Array.from(r.values)).toContain(999);
    expect(Array.from(r.values)).toContain(-500);
    expect(Array.from(r.index)).toContain(437);
  });
  it("mantém NaN quando o balde é todo nulo", () => {
    const v = new Float64Array(100).fill(NaN);
    const r = reduceExtremes(v, 5);
    expect(Number.isNaN(r.values[0])).toBe(true);
  });
  it("min/max inclui zero e evita intervalo nulo", () => {
    expect(minMax(new Float64Array([5, 8]), 2)).toEqual({ min: 0, max: 8 });
    expect(minMax(new Float64Array([0, 0]), 2).max).toBe(1);
  });
});
