export interface HistogramBins {
  counts: Float64Array;
  edges: Float64Array;
  sampleCount: number;
}

export function calculateHistogram(values: Float64Array, requestedBins = 10): HistogramBins {
  let min = Infinity;
  let max = -Infinity;
  let sampleCount = 0;
  for (const value of values) {
    if (!Number.isFinite(value)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
    sampleCount++;
  }

  if (sampleCount === 0) {
    return { counts: new Float64Array(0), edges: new Float64Array(0), sampleCount };
  }

  const binCount = min === max
    ? 1
    : Math.max(1, Math.min(Math.floor(requestedBins), sampleCount));
  const range = max === min ? 1 : max - min;
  const edges = new Float64Array(binCount + 1);
  const counts = new Float64Array(binCount);
  for (let i = 0; i <= binCount; i++) edges[i] = min + (range * i) / binCount;

  for (const value of values) {
    if (!Number.isFinite(value)) continue;
    const index = value === max
      ? binCount - 1
      : Math.min(binCount - 1, Math.floor(((value - min) / range) * binCount));
    counts[index]++;
  }

  return { counts, edges, sampleCount };
}
