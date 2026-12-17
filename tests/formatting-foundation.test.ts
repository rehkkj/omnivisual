import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseWkt } from "../src/data/wkt";
import { compareTemporal } from "../src/data/temporal";

describe("base de formatação e geometrias", () => {
  it("declara controles independentes dos eixos X e Y", () => {
    const capabilities = JSON.parse(
      readFileSync(join(process.cwd(), "capabilities.json"), "utf8"),
    );
    const properties = capabilities.objects.axes.properties;
    for (const name of [
      "showXAxis",
      "showXAxisValues",
      "showXAxisTitle",
      "showYAxis",
      "showYAxisValues",
      "showYAxisTitle",
    ]) {
      expect(properties[name], name).toBeDefined();
    }
  });

  it("mantém a hierarquia de categorias no modelo", () => {
    const modelSource = readFileSync(
      join(process.cwd(), "src", "data", "DataModel.ts"),
      "utf8",
    );
    expect(modelSource).toContain("subcategoryLevels");
    expect(modelSource).toContain("hierarchyLevels");
  });

  it("interpreta POINT, LINESTRING e POLYGON válidos", () => {
    expect(parseWkt("POINT (-46.6333 -23.5505)").geometry?.type).toBe("Point");
    expect(parseWkt("LINESTRING (-46.63 -23.55, -46.62 -23.54)").geometry?.type).toBe("LineString");
    expect(parseWkt("POLYGON ((-46.63 -23.55, -46.62 -23.55, -46.62 -23.54, -46.63 -23.55))").geometry?.type).toBe("Polygon");
  });

  it("rejeita coordenadas inválidas sem lançar exceção", () => {
    expect(parseWkt("POINT (181 -23)").error).toContain("fora do intervalo");
    expect(parseWkt("POINT (x -23)").error).toBeTruthy();
  });

  it("calcula comparação temporal sem inventar período anterior", () => {
    const values = new Float64Array([10, 12, 15]);
    expect(compareTemporal(values, 2, "previous").direction).toBe("up");
    expect(compareTemporal(values, 0, "previous").previous).toBeNull();
  });

  it("aceita coleção de geometrias WKT", () => {
    const result = parseWkt("GEOMETRYCOLLECTION (POINT (-46 -23), LINESTRING (-46 -23, -45 -22))");
    expect(result.geometry?.type).toBe("GeometryCollection");
  });
});
