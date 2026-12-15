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
  | "matrix"
  | "funnel"
  | "waterfall"
  | "pareto"
  | "pie"
  | "donut"
  | "histogram"
  | "treemap"
  | "gauge"
  | "bullet"
  | "radar"
  | "ranking";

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
  { key: "kpi", label: "Indicador KPI", fields: "Valor" },
  { key: "table", label: "Tabela", fields: "Categoria + Valor" },
  { key: "matrix", label: "Matriz", fields: "Categoria + Subcategoria opcional + Valor" },
  { key: "funnel", label: "Funil", fields: "Etapa (Categoria) + Valor positivo" },
  { key: "waterfall", label: "Cascata (Waterfall)", fields: "Etapa (Categoria) + Variação" },
  { key: "pareto", label: "Pareto", fields: "Categoria + Valor positivo" },
  { key: "pie", label: "Pizza", fields: "Categoria + Valor positivo" },
  { key: "donut", label: "Rosca", fields: "Categoria + Valor positivo" },
  { key: "histogram", label: "Histograma", fields: "Categoria (uma observação por categoria) + Valor numérico" },
  { key: "treemap", label: "Treemap", fields: "Categoria + Valor positivo" },
  { key: "gauge", label: "Medidor (Gauge)", fields: "Valor + escala configurável" },
  { key: "bullet", label: "Bullet com meta", fields: "Categoria + Valor + Meta" },
  { key: "radar", label: "Radar", fields: "Categoria + Valor (até 20 categorias)" },
  { key: "ranking", label: "Ranking", fields: "Categoria + Valor" },
];

export function getVisualOption(type: string): VisualOption {
  return VISUAL_OPTIONS.find((option) => option.key === type) ?? VISUAL_OPTIONS[0];
}
