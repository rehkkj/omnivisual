import powerbi from "powerbi-visuals-api";

type ValueColumn = powerbi.DataViewValueColumn;
type ValueGroup = powerbi.DataViewValueColumnGroup;

export interface BarColumnSeries {
  name: string;
  values: Float64Array;
  highlights: Float64Array | null;
  format: string | undefined;
}

export interface BarColumnModel {
  category: powerbi.DataViewCategoryColumn;
  series: BarColumnSeries[];
  rowCount: number;
}

export function formatCategoryValue(
  category: powerbi.DataViewCategoryColumn,
  value: powerbi.PrimitiveValue | undefined,
): string {
  if (value == null) return "";
  if (category.source.type?.dateTime && value instanceof Date) {
    return new Intl.DateTimeFormat("pt-BR", {
      month: "short",
      year: "numeric",
    }).format(value);
  }
  return String(value);
}

function numbers(values: powerbi.PrimitiveValue[] | undefined): Float64Array {
  const result = new Float64Array(values?.length ?? 0);
  for (let index = 0; index < result.length; index++) {
    const value = values?.[index];
    result[index] = typeof value === "number" && Number.isFinite(value) ? value : NaN;
  }
  return result;
}

function makeSeries(column: ValueColumn, groupName: string): BarColumnSeries {
  const fieldName = String(column.source.displayName ?? "Valor");
  return {
    name: groupName && groupName !== fieldName ? `${groupName} — ${fieldName}` : fieldName,
    values: numbers(column.values),
    highlights: column.highlights ? numbers(column.highlights) : null,
    format: column.source.format,
  };
}

export function buildBarColumnModel(dataView: powerbi.DataView | undefined): BarColumnModel | null {
  const categorical = dataView?.categorical;
  const category = categorical?.categories?.find((column) => column.source.roles?.category);
  const valueColumns = categorical?.values;
  if (!category || !valueColumns) return null;

  const groups = valueColumns.grouped?.() ?? [];
  const series: BarColumnSeries[] = [];
  const sourceGroups: ValueGroup[] = groups.length > 0
    ? groups
    : [{ name: undefined, values: Array.from(valueColumns) }];

  for (const group of sourceGroups) {
    const groupName = group.name == null ? "" : String(group.name);
    for (const column of group.values ?? []) {
      if (column.source.roles?.value) series.push(makeSeries(column, groupName));
    }
  }

  if (series.length === 0) return null;
  return {
    category,
    series,
    rowCount: category.values.length,
  };
}

export function getValueDomain(series: BarColumnSeries[]): { min: number; max: number } {
  let min = 0;
  let max = 0;
  for (const item of series) {
    for (const value of item.values) {
      if (!Number.isFinite(value)) continue;
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
    for (const value of item.highlights ?? []) {
      if (!Number.isFinite(value)) continue;
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
  }
  if (min === max) return { min: Math.min(0, min), max: Math.max(1, max) };
  return { min, max };
}

export function selectRepresentativeIndices(
  model: Pick<BarColumnModel, "rowCount" | "series">,
  maxCount: number,
): Int32Array {
  const count = Math.min(model.rowCount, Math.max(1, maxCount));
  if (count === model.rowCount) return Int32Array.from({ length: count }, (_value, index) => index);
  const indices = new Int32Array(count);
  for (let bucket = 0; bucket < count; bucket++) {
    const start = Math.floor((bucket * model.rowCount) / count);
    const end = Math.max(start + 1, Math.floor(((bucket + 1) * model.rowCount) / count));
    let bestIndex = start;
    let greatestMagnitude = -1;
    for (let index = start; index < end; index++) {
      for (const item of model.series) {
        const value = item.values[index];
        if (Number.isFinite(value) && Math.abs(value) > greatestMagnitude) {
          greatestMagnitude = Math.abs(value);
          bestIndex = index;
        }
        const highlight = item.highlights?.[index];
        if (
          typeof highlight === "number" &&
          Number.isFinite(highlight) &&
          Math.abs(highlight) > greatestMagnitude
        ) {
          greatestMagnitude = Math.abs(highlight);
          bestIndex = index;
        }
      }
    }
    indices[bucket] = bestIndex;
  }
  return indices;
}
