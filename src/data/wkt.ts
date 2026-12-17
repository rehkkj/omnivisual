export interface WktPoint {
  x: number;
  y: number;
}

export type WktGeometry =
  | { type: "Point"; coordinates: WktPoint }
  | { type: "MultiPoint"; coordinates: WktPoint[] }
  | { type: "LineString"; coordinates: WktPoint[] }
  | { type: "MultiLineString"; coordinates: WktPoint[][] }
  | { type: "Polygon"; coordinates: WktPoint[][] }
  | { type: "MultiPolygon"; coordinates: WktPoint[][][] }
  | { type: "GeometryCollection"; geometries: WktGeometry[] };

export interface WktParseResult {
  geometry: WktGeometry | null;
  error: string | null;
}

function coordinate(text: string): WktPoint {
  const parts = text.trim().split(/\s+/);
  if (parts.length < 2) throw new Error("Coordenada WKT exige longitude e latitude.");
  const x = Number(parts[0]);
  const y = Number(parts[1]);
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error("Coordenada WKT contém um número inválido.");
  if (x < -180 || x > 180 || y < -90 || y > 90) {
    throw new Error("Coordenada fora do intervalo geográfico válido.");
  }
  return { x, y };
}

function pointList(body: string): WktPoint[] {
  if (!body.trim()) return [];
  return body.split(",").map((part) => coordinate(part));
}

function ringList(body: string): WktPoint[][] {
  if (!body.trim()) return [];
  return body.split(/\)\s*,\s*\(/).map((part) =>
    pointList(part.replace(/^\s*\(/, "").replace(/\)\s*$/, "")),
  );
}

export function parseWkt(input: unknown): WktParseResult {
  if (typeof input !== "string" || input.trim() === "") {
    return { geometry: null, error: "Geometria vazia." };
  }
  try {
    const match = input.trim().match(/^([A-Z]+)\s*(.*)$/i);
    if (!match) return { geometry: null, error: "Texto WKT inválido." };
    const type = match[1].toUpperCase();
    const body = match[2].replace(/^\s*\(/, "").replace(/\)\s*;?\s*$/, "").trim();
    switch (type) {
      case "POINT":
        if (!body) throw new Error("POINT vazio.");
        return { geometry: { type: "Point", coordinates: coordinate(body) }, error: null };
      case "MULTIPOINT": {
        const normalized = body.replace(/\(\s*/g, "").replace(/\s*\)/g, "");
        return { geometry: { type: "MultiPoint", coordinates: pointList(normalized) }, error: null };
      }
      case "LINESTRING":
        return { geometry: { type: "LineString", coordinates: pointList(body) }, error: null };
      case "MULTILINESTRING":
        return {
          geometry: {
            type: "MultiLineString",
            coordinates: body.split(/\)\s*,\s*\(/).map((part) =>
              pointList(part.replace(/^\s*\(/, "").replace(/\)\s*$/, "")),
            ),
          },
          error: null,
        };
      case "POLYGON":
        return { geometry: { type: "Polygon", coordinates: ringList(body) }, error: null };
      case "MULTIPOLYGON":
        return {
          geometry: {
            type: "MultiPolygon",
            coordinates: body
              .split(/\)\s*\)\s*,\s*\(\s*\(/)
              .map((polygon) => ringList(polygon)),
          },
          error: null,
        };
      case "GEOMETRYCOLLECTION": {
        if (!body) throw new Error("GEOMETRYCOLLECTION vazia.");
        const geometries: WktGeometry[] = [];
        const parts = body.split(/,\s*(?=(?:POINT|LINESTRING|POLYGON|MULTIPOINT|MULTILINESTRING|MULTIPOLYGON)\b)/i);
        for (const part of parts) {
          const parsed = parseWkt(part);
          if (!parsed.geometry) throw new Error(parsed.error ?? "Geometria inválida na coleção.");
          geometries.push(parsed.geometry);
        }
        return { geometry: { type: "GeometryCollection", geometries }, error: null };
      }
      default:
        return { geometry: null, error: `Tipo WKT não suportado: ${type}.` };
    }
  } catch (error) {
    return {
      geometry: null,
      error: error instanceof Error ? error.message : "Geometria WKT inválida.",
    };
  }
}
