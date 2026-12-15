import powerbi from "powerbi-visuals-api";
import DataView = powerbi.DataView;
import DataViewCategoryColumn = powerbi.DataViewCategoryColumn;

export interface Model {
  category: DataViewCategoryColumn;
  values: Float64Array;
  measureName: string;
  format: string | undefined;
  rowCount: number;
}

/** Converte o dataView categórico em Float64Array (nulo -> NaN). Categorias não são copiadas. */
export function buildModel(dv: DataView | undefined): Model | null {
  const cat = dv?.categorical?.categories?.[0];
  const val = dv?.categorical?.values?.[0];
  if (!cat || !val) return null;
  const src = val.values as ArrayLike<powerbi.PrimitiveValue>;
  const n = src.length;
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const v = src[i];
    out[i] = typeof v === "number" ? v : NaN;
  }
  return {
    category: cat,
    values: out,
    measureName: String(val.source.displayName ?? ""),
    format: val.source.format,
    rowCount: n,
  };
}
