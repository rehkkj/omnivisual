import { describe, expect, it } from "vitest";
import { calculateHistogram } from "../src/data/histogram";

describe("calculateHistogram", () => {
  it("counts finite samples and includes the maximum in the last bin", () => {
    const result = calculateHistogram(new Float64Array([0, 1, 2, 3, NaN]), 3);

    expect(Array.from(result.counts)).toEqual([1, 1, 2]);
    expect(Array.from(result.edges)).toEqual([0, 1, 2, 3]);
    expect(result.sampleCount).toBe(4);
  });

  it("uses one bin for a constant series", () => {
    const result = calculateHistogram(new Float64Array([5, 5, NaN]));

    expect(Array.from(result.counts)).toEqual([2]);
    expect(result.sampleCount).toBe(2);
  });

  it("returns empty bins when there are no finite samples", () => {
    const result = calculateHistogram(new Float64Array([NaN, Infinity]));

    expect(result.counts.length).toBe(0);
    expect(result.edges.length).toBe(0);
    expect(result.sampleCount).toBe(0);
  });
});
