export interface Reduced {
  /** Valor de cada posição desenhada (NaN = nulo). */
  values: Float64Array;
  /** Índice original (na categoria) do ponto representado. */
  index: Int32Array;
  count: number;
  reduced: boolean;
}

/**
 * Reduz n valores a no máximo maxBuckets posições, mantendo em cada balde o
 * valor de maior magnitude (preserva extremos). Complexidade O(n), sem objetos temporários.
 */
export function reduceExtremes(values: Float64Array, maxBuckets: number): Reduced {
  const n = values.length;
  if (maxBuckets < 1) maxBuckets = 1;
  if (n <= maxBuckets) {
    const idx = new Int32Array(n);
    for (let i = 0; i < n; i++) idx[i] = i;
    return { values, index: idx, count: n, reduced: false };
  }
  const out = new Float64Array(maxBuckets);
  const idx = new Int32Array(maxBuckets);
  for (let b = 0; b < maxBuckets; b++) {
    const start = Math.floor((b * n) / maxBuckets);
    const end = Math.floor(((b + 1) * n) / maxBuckets);
    let best = -1;
    let bestAbs = -1;
    for (let i = start; i < end; i++) {
      const v = values[i];
      if (v !== v) continue; // NaN
      const a = v < 0 ? -v : v;
      if (a > bestAbs) { bestAbs = a; best = i; }
    }
    if (best < 0) { out[b] = NaN; idx[b] = start; }
    else { out[b] = values[best]; idx[b] = best; }
  }
  return { values: out, index: idx, count: maxBuckets, reduced: true };
}

export function minMax(values: Float64Array, count: number): { min: number; max: number } {
  let min = 0, max = 0; // inclui zero como linha de base
  for (let i = 0; i < count; i++) {
    const v = values[i];
    if (v !== v) continue;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  if (min === max) max = min + 1;
  return { min, max };
}
