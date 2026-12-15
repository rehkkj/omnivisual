import { bench, describe } from "vitest";
import { reduceExtremes } from "../src/data/reduce";

function make(n: number): Float64Array {
  const a = new Float64Array(n);
  for (let i = 0; i < n; i++) a[i] = Math.sin(i / 50) * 1000 + (i % 97);
  return a;
}
describe("reduceExtremes -> 1000 baldes", () => {
  for (const n of [1_000, 10_000, 50_000, 100_000]) {
    const data = make(n);
    bench(`${n} registros`, () => { reduceExtremes(data, 1000); });
  }
});
