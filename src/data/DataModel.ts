import powerbi from "powerbi-visuals-api";
import DataView = powerbi.DataView;
import DataViewCategoryColumn = powerbi.DataViewCategoryColumn;
import DataViewValueColumn = powerbi.DataViewValueColumn;

export interface Model {
  category: DataViewCategoryColumn | null;
  categoryLevels: DataViewCategoryColumn[];
  subcategory: DataViewCategoryColumn | null;
  subcategoryLevels: DataViewCategoryColumn[];
  hierarchyLevels: DataViewCategoryColumn[];
  tooltipLevels: DataViewCategoryColumn[];
  measureColumns: DataViewValueColumn[];
  wkt: DataViewCategoryColumn | null;
  values: Float64Array;
  highlights: Float64Array | null;
  measureName: string;
  xMeasureName: string;
  yMeasureName: string;
  format: string | undefined;
  xValues: Float64Array | null;
  yValues: Float64Array | null;
  latitude: Float64Array | null;
  longitude: Float64Array | null;
  targetValues: Float64Array | null;
  wktValues: powerbi.PrimitiveValue[] | null;
  rowCount: number;
}

function findCategory(
  categories: DataViewCategoryColumn[],
  role: string,
): DataViewCategoryColumn | null {
  return categories.find((column) => column.source.roles?.[role]) ?? null;
}

function findValueColumn(
  values: powerbi.DataViewValueColumns,
  role: string,
): DataViewValueColumn | null {
  return values.find((column) => column.source.roles?.[role]) ?? null;
}

function toNumbers(column: DataViewValueColumn | null): Float64Array | null {
  if (!column) return null;
  const source = column.values;
  const result = new Float64Array(source.length);
  for (let i = 0; i < source.length; i++) {
    const value = source[i];
    result[i] = typeof value === "number" ? value : NaN;
  }
  return result;
}

function toNumbersFromValues(values: powerbi.PrimitiveValue[] | undefined): Float64Array | null {
  if (!values) return null;
  const result = new Float64Array(values.length);
  for (let i = 0; i < values.length; i++) {
    const value = values[i];
    result[i] = typeof value === "number" ? value : NaN;
  }
  return result;
}

/** Converte o dataView categórico em Float64Array (nulo -> NaN). Categorias não são copiadas. */
export function buildModel(dv: DataView | undefined): Model | null {
  const categorical = dv?.categorical;
  const categories = categorical?.categories ?? [];
  const valueColumns = categorical?.values;
  if (!valueColumns) return null;

  const matchingCategoryLevels = categories.filter((column) => column.source.roles?.category);
  const category = matchingCategoryLevels[0] ?? categories[0] ?? null;
  const categoryLevels = matchingCategoryLevels.length > 0
    ? matchingCategoryLevels
    : category ? [category] : [];
  const subcategory = findCategory(categories, "subcategory");
  const subcategoryLevels = categories.filter((column) => column.source.roles?.subcategory);
  const wkt = findCategory(categories, "wkt");
  const tooltipLevels = categories.filter((column) => column.source.roles?.tooltip);
  const hierarchyLevels = [...categoryLevels, ...subcategoryLevels.filter((column) =>
    !categoryLevels.includes(column),
  )];
  const measure = findValueColumn(valueColumns, "measure") ?? valueColumns[0] ?? null;
  const measureColumns = Array.from(valueColumns).filter((column) =>
    column.source.roles?.measure,
  );
  const xColumn = findValueColumn(valueColumns, "xMeasure");
  const yColumn = findValueColumn(valueColumns, "yMeasure");
  const xValues = toNumbers(xColumn);
  const yValues = toNumbers(yColumn);
  const valueColumn = measure ?? yColumn ?? xColumn;
  if (!valueColumn) return null;
  const outputValues = toNumbers(valueColumn);
  if (!outputValues) return null;

  return {
    category,
    categoryLevels,
    subcategory,
    subcategoryLevels,
    hierarchyLevels,
    tooltipLevels,
    measureColumns,
    wkt,
    values: outputValues,
    highlights: toNumbersFromValues(valueColumn.highlights),
    measureName: String(valueColumn.source.displayName ?? ""),
    xMeasureName: String(xColumn?.source.displayName ?? ""),
    yMeasureName: String(yColumn?.source.displayName ?? ""),
    format: valueColumn.source.format,
    xValues,
    yValues,
    latitude: toNumbers(findValueColumn(valueColumns, "latitude")),
    longitude: toNumbers(findValueColumn(valueColumns, "longitude")),
    targetValues: toNumbers(findValueColumn(valueColumns, "target")),
    wktValues: wkt?.values ?? null,
    rowCount: outputValues.length,
  };
}
