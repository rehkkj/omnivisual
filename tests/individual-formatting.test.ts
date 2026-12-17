import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const individualRoot = join(process.cwd(), "visuals", "individual");
const kinds = readdirSync(individualRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const commonProperties = [
  "showTitle",
  "titleText",
  "subtitle",
  "titleAlignment",
  "titleSize",
  "titleColor",
  "titleBold",
  "titleItalic",
  "titleUnderline",
  "titleBackground",
  "titleBackgroundColor",
  "subtitleSize",
  "showLegend",
  "showGrid",
  "horizontalGrid",
  "verticalGrid",
  "showCategoryLabels",
  "showValueLabels",
  "showMarkers",
  "xAxisTitle",
  "yAxisTitle",
  "axisLabelColor",
  "axisLabelSize",
  "axisTitleSize",
  "dataLabelEnabled",
  "dataLabelColor",
  "dataLabelPosition",
  "dataLabelUnits",
  "dataLabelDecimals",
  "dataLabelBackground",
  "dataLabelBackgroundColor",
  "dataLabelSize",
  "dataLabelBold",
  "dataLabelItalic",
  "borderWidth",
  "borderColor",
  "fontFamily",
  "fontSize",
  "transparentBackground",
  "useThemeColors",
  "animate",
  "duration",
];

describe("formatação dos 21 visuais individuais", () => {
  it("possui exatamente um pacote por tipo esperado", () => {
    expect(kinds).toEqual([
      "area", "bar", "bullet", "column", "donut", "funnel", "gauge", "heatmap",
      "histogram", "kpi", "line", "map-points", "matrix", "pareto", "pie",
      "radar", "ranking", "scatter", "table", "treemap", "waterfall",
    ]);
  });

  it.each(kinds)("declara todas as propriedades comuns em %s", (kind) => {
    const dir = join(individualRoot, kind);
    const capabilities = JSON.parse(readFileSync(join(dir, "capabilities.json"), "utf8"));
    const properties = capabilities.objects?.chart?.properties ?? {};
    for (const property of commonProperties) {
      expect(properties[property], `${kind}.${property}`).toBeDefined();
    }
  });

  it.each(kinds)("conecta a formatação ao visual em %s", (kind) => {
    const dir = join(individualRoot, kind);
    const source = readFileSync(join(dir, "src", "visual.ts"), "utf8");
    expect(source).toContain("showTitle");
    expect(source).toContain("titleText");
    expect(source).toContain("dataLabelEnabled");
    expect(source).toContain("borderWidth");
    expect(source).toContain("fontFamily");
  });

  it("mantém tipos específicos somente nos visuais apropriados", () => {
    const scatterCapabilities = JSON.parse(readFileSync(join(individualRoot, "scatter", "capabilities.json"), "utf8"));
    const tableCapabilities = JSON.parse(readFileSync(join(individualRoot, "table", "capabilities.json"), "utf8"));
    const pieCapabilities = JSON.parse(readFileSync(join(individualRoot, "pie", "capabilities.json"), "utf8"));
    expect(scatterCapabilities.objects.chart.properties.quadrants).toBeDefined();
    expect(tableCapabilities.objects.chart.properties.rowHeight).toBeDefined();
    expect(pieCapabilities.objects.chart.properties.holeSize).toBeDefined();
  });
});
