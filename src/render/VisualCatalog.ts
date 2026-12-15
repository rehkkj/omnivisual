export type VisualType =
  | "column"
  | "bar"
  | "line"
  | "area"
  | "heatmap"
  | "scatter"
  | "map"
  | "kpi"
  | "table"
  | "matrix";

export interface VisualOption {
  key: VisualType;
  label: string;
  fields: string;
}

export const VISUAL_OPTIONS: VisualOption[] = [
  { key: "column", label: "Colunas", fields: "Categoria + Valor" },
  { key: "bar", label: "Barras horizontais", fields: "Categoria + Valor" },
  { key: "line", label: "Linhas", fields: "Categoria + Valor (datas funcionam bem)" },
  { key: "area", label: "Áreas", fields: "Categoria + Valor" },
  { key: "heatmap", label: "Mapa de calor", fields: "Categoria + Valor" },
  { key: "scatter", label: "Dispersão", fields: "Eixo X + Eixo Y (medidas numéricas)" },
  { key: "map", label: "Mapa de pontos", fields: "Latitude + Longitude sem resumir + Valor" },
  { key: "kpi", label: "Indicador KPI", fields: "Valor (meta opcional no futuro)" },
  { key: "table", label: "Tabela", fields: "Categoria + Valor" },
  { key: "matrix", label: "Matriz", fields: "Categoria + Subcategoria opcional + Valor" },
];

export function getVisualOption(type: string): VisualOption {
  return VISUAL_OPTIONS.find((option) => option.key === type) ?? VISUAL_OPTIONS[0];
}
