import { describe, expect, it } from "vitest";
import {
  BarColumnSeries,
  getValueDomain,
  selectRepresentativeIndices,
} from "../src/BarColumnModel";

const series = (values: number[], highlights: number[] | null = null): BarColumnSeries => ({
  name: "series",
  values: new Float64Array(values),
  highlights: highlights ? new Float64Array(highlights) : null,
  format: undefined,
});

describe("bar-column value domain", () => {
  it("includes zero and negative values", () => {
    expect(getValueDomain([series([-8, 3])])).toEqual({ min: -8, max: 3 });
  });

  it("includes finite highlights without allowing missing values to affect the scale", () => {
    expect(getValueDomain([series([2, NaN], [NaN, 15])])).toEqual({ min: 0, max: 15 });
  });

  it("provides a non-zero domain for empty and constant series", () => {
    expect(getValueDomain([])).toEqual({ min: 0, max: 1 });
    expect(getValueDomain([series([5, 5])])).toEqual({ min: 0, max: 5 });
  });

  it("samples categories in order and preserves the strongest value in each interval", () => {
    const values = new Float64Array([1, 2, -40, 4, 5, 6, 70, 8]);
    const model = {
      series: [series(Array.from(values))],
      rowCount: values.length,
    };

    expect(Array.from(selectRepresentativeIndices(model, 2))).toEqual([2, 6]);
  });
});
