import { Model } from "../data/DataModel";
import { minMax, reduceExtremes, Reduced } from "../data/reduce";
import { VisualType, getVisualOption } from "./VisualCatalog";
import { Layout } from "./BarRenderer";

export interface CanvasVisualOptions {
  type: VisualType;
  fill: string;
  gradientEnd: string;
  gradient: boolean;
  background: string;
  foreground: string;
  selected: ReadonlySet<number>;
  formatValue: (value: number) => string;
  labelOf: (index: number) => string;
  debugLines: string[] | null;
  animation: boolean;
  fontFamily: string;
  fontSize: number;
  progress: number;
}

export interface CanvasVisualLayout extends Layout {
  mode: "category" | "row" | "point" | "none";
  pointX?: Float32Array;
  pointY?: Float32Array;
}

const LEFT = 54;
const TOP = 24;
const RIGHT = 14;
const BOTTOM = 32;
const ROW_HEIGHT = 28;
const MAX_DRAWN_POINTS = 1400;
const LAND_SHAPES: number[][][] = [
  [[-168, 70], [-145, 72], [-128, 55], [-117, 33], [-104, 22], [-98, 14], [-82, 9], [-78, 25], [-60, 48], [-82, 60], [-105, 72], [-130, 73]],
  [[-81, 12], [-68, 10], [-52, -2], [-44, -22], [-54, -55], [-70, -47], [-78, -20]],
  [[-12, 72], [30, 70], [42, 52], [30, 35], [42, 12], [30, -34], [17, -35], [4, -18], [-5, 5], [-17, 35], [-10, 52]],
  [[30, 60], [52, 72], [90, 72], [120, 55], [150, 60], [175, 48], [145, 35], [120, 20], [105, 5], [75, 8], [60, 25], [42, 35]],
  [[112, -11], [154, -10], [154, -40], [130, -45], [114, -30]],
];

export class CanvasVisualRenderer {
  private ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private dpr = 0;
  private reducedSource: Float64Array | null = null;
  private reducedBuckets = -1;
  private reduced: Reduced | null = null;
  private tableOffset = 0;

  constructor(private canvas: HTMLCanvasElement) {
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("Canvas 2D indisponível");
    this.ctx = context;
  }

  resize(width: number, height: number, dpr: number): void {
    if (width === this.width && height === this.height && dpr === this.dpr) return;
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.canvas.width = Math.max(1, Math.floor(width * dpr));
    this.canvas.height = Math.max(1, Math.floor(height * dpr));
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.tableOffset = 0;
  }

  invalidate(): void {
    this.reducedSource = null;
    this.reduced = null;
    this.tableOffset = 0;
  }

  scrollRows(delta: number, totalRows: number): void {
    const visibleRows = Math.max(1, Math.floor((this.height - TOP - BOTTOM) / ROW_HEIGHT));
    this.tableOffset = Math.max(0, Math.min(totalRows - visibleRows, this.tableOffset + delta));
  }

  draw(model: Model | null, options: CanvasVisualOptions): { layout: CanvasVisualLayout; drawn: number } {
    const { ctx } = this;
    this.clear(options.background);
    ctx.font = `${options.fontSize}px ${options.fontFamily}`;
    ctx.textBaseline = "middle";

    let result: { layout: CanvasVisualLayout; drawn: number };
    if (!model || !this.hasRequiredFields(model, options.type)) {
      result = this.drawGuide(model, options);
    } else {
      const plotWidth = Math.max(1, this.width - LEFT - RIGHT);
      const plotHeight = Math.max(1, this.height - TOP - BOTTOM);
      switch (options.type) {
        case "bar":
          result = this.drawBars(model, options, plotWidth, plotHeight, true);
          break;
        case "line":
          result = this.drawLineOrArea(model, options, plotWidth, plotHeight, false);
          break;
        case "area":
          result = this.drawLineOrArea(model, options, plotWidth, plotHeight, true);
          break;
        case "heatmap":
          result = this.drawHeatmap(model, options, plotWidth, plotHeight);
          break;
        case "scatter":
          result = this.drawPoints(model, options, plotWidth, plotHeight, false);
          break;
        case "map":
          result = this.drawPoints(model, options, plotWidth, plotHeight, true);
          break;
        case "kpi":
          result = this.drawKpi(model, options);
          break;
        case "table":
        case "matrix":
          result = this.drawTable(model, options);
          break;
        default:
          result = this.drawBars(model, options, plotWidth, plotHeight, false);
      }
      this.drawHint(options);
    }
    this.drawDebug(options);
    return result;
  }

  private hasRequiredFields(model: Model, type: VisualType): boolean {
    if (type === "scatter") return Boolean(model.xValues && model.yValues);
    if (type === "map") return Boolean(model.latitude && model.longitude);
    if (type === "kpi") return true;
    return Boolean(model.category);
  }

  private drawGuide(
    model: Model | null,
    options: CanvasVisualOptions,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const option = getVisualOption(options.type);
    const ctx = this.ctx;
    const title = option.label;
    const required = `Campos: ${option.fields}`;
    const missing =
      options.type === "scatter" && model && (!model.xValues || !model.yValues)
        ? "Arraste uma medida para Eixo X e outra para Eixo Y."
        : options.type === "map" && model && (!model.latitude || !model.longitude)
          ? "Arraste Latitude e Longitude numéricas e defina Não resumir."
          : model && !model.category && options.type !== "kpi"
            ? "Adicione uma Categoria para exibir este visual."
            : "Adicione os campos indicados no painel de Dados.";
    ctx.textAlign = "center";
    ctx.fillStyle = options.fill;
    ctx.globalAlpha = 1;
    ctx.font = `600 ${Math.max(14, options.fontSize + 4)}px ${options.fontFamily}`;
    ctx.fillText(title, this.width / 2, this.height / 2 - 26);
    ctx.fillStyle = options.foreground;
    ctx.font = `${options.fontSize}px ${options.fontFamily}`;
    ctx.fillText(required, this.width / 2, this.height / 2 + 2);
    ctx.globalAlpha = 0.72;
    ctx.fillText(missing, this.width / 2, this.height / 2 + 26);
    ctx.globalAlpha = 1;
    return { layout: this.emptyLayout(), drawn: 0 };
  }

  private drawHint(options: CanvasVisualOptions): void {
    const ctx = this.ctx;
    const option = getVisualOption(options.type);
    ctx.fillStyle = options.foreground;
    ctx.globalAlpha = 0.62;
    ctx.textAlign = "left";
    ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
    ctx.fillText(`${option.label} • Campos: ${option.fields}`, LEFT, 12);
    ctx.globalAlpha = 1;
  }

  private drawBars(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
    horizontal: boolean,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const buckets = Math.max(1, Math.min(MAX_DRAWN_POINTS, Math.floor(plotWidth / 3)));
    const reduced = this.reduce(model.values, buckets);
    const { min, max } = minMax(reduced.values, reduced.count);
    const base = horizontal
      ? this.valueX(0, min, max, plotWidth)
      : TOP + (plotHeight * max) / (max - min);
    const slot = horizontal ? plotHeight / reduced.count : plotWidth / reduced.count;
    const size = Math.max(1, slot * 0.76);
    const progress = this.progress(options);
    this.drawGrid(options, min, max, plotWidth, plotHeight, horizontal);
    this.setPaint(options, horizontal);
    const ctx = this.ctx;
    ctx.beginPath();
    for (let i = 0; i < reduced.count; i++) {
      const value = reduced.values[i];
      if (!Number.isFinite(value)) continue;
      const x = horizontal ? this.valueX(value, min, max, plotWidth) : LEFT + i * slot + (slot - size) / 2;
      const y = horizontal ? TOP + i * slot + (slot - size) / 2 : this.valueY(value, min, max, plotHeight);
      const extent = horizontal
        ? Math.max(1, Math.abs(x - base) * progress)
        : Math.max(1, (base - y) * progress);
      if (horizontal) ctx.rect(Math.min(base, x), y, extent, size);
      else ctx.rect(x, y + (base - y) * (1 - progress), size, extent);
    }
    ctx.fill();
    ctx.globalAlpha = 1;
    this.drawCategoryLabels(model, options, reduced.index, reduced.count, slot, horizontal);
    return {
      layout: {
        ...this.emptyLayout(),
        mode: horizontal ? "row" : "category",
        left: LEFT,
        top: TOP,
        plotW: plotWidth,
        plotH: plotHeight,
        count: reduced.count,
        slot,
        index: reduced.index,
        total: model.rowCount,
        reduced: reduced.reduced,
      },
      drawn: reduced.count,
    };
  }

  private drawLineOrArea(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
    area: boolean,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const reduced = this.reduce(model.values, Math.max(1, Math.floor(plotWidth / 2)));
    const { min, max } = minMax(reduced.values, reduced.count);
    const count = Math.max(1, Math.ceil(reduced.count * this.progress(options)));
    const ctx = this.ctx;
    this.drawGrid(options, min, max, plotWidth, plotHeight, false);
    this.setPaint(options, false);
    ctx.lineWidth = Math.max(1.5, options.fontSize / 7);
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const value = reduced.values[i];
      if (!Number.isFinite(value)) continue;
      const x = LEFT + (reduced.count <= 1 ? plotWidth / 2 : (i * plotWidth) / (reduced.count - 1));
      const y = this.valueY(value, min, max, plotHeight);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    if (area) {
      ctx.lineTo(LEFT + ((count - 1) * plotWidth) / Math.max(1, reduced.count - 1), TOP + plotHeight);
      ctx.lineTo(LEFT, TOP + plotHeight);
      ctx.closePath();
      ctx.globalAlpha = 0.35;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.stroke();
    this.drawCategoryLabels(model, options, reduced.index, reduced.count, plotWidth / reduced.count, false);
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "category",
        left: LEFT,
        top: TOP,
        plotW: plotWidth,
        plotH: plotHeight,
        count: reduced.count,
        slot: plotWidth / reduced.count,
        index: reduced.index,
        total: model.rowCount,
        reduced: reduced.reduced,
      },
      drawn: count,
    };
  }

  private drawHeatmap(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const reduced = this.reduce(model.values, Math.max(1, Math.floor(plotWidth / 4)));
    const { min, max } = minMax(reduced.values, reduced.count);
    const cellWidth = plotWidth / reduced.count;
    const cellHeight = Math.max(12, Math.min(34, plotHeight / 8));
    const top = TOP + (plotHeight - cellHeight) / 2;
    const ctx = this.ctx;
    for (let i = 0; i < reduced.count; i++) {
      const value = reduced.values[i];
      if (!Number.isFinite(value)) continue;
      const ratio = Math.max(0, Math.min(1, (value - min) / (max - min)));
      ctx.fillStyle = this.colorMix(options.fill, options.gradientEnd, ratio);
      ctx.fillRect(LEFT + i * cellWidth + 1, top, Math.max(1, cellWidth - 2), cellHeight);
    }
    this.drawCategoryLabels(model, options, reduced.index, reduced.count, cellWidth, false);
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "category",
        left: LEFT,
        top,
        plotW: plotWidth,
        plotH: cellHeight,
        count: reduced.count,
        slot: cellWidth,
        index: reduced.index,
        total: model.rowCount,
        reduced: reduced.reduced,
      },
      drawn: reduced.count,
    };
  }

  private drawPoints(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
    map: boolean,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const horizontalValues = map ? model.longitude : model.xValues;
    const verticalValues = map ? model.latitude : model.yValues;
    if (!horizontalValues || !verticalValues) return this.drawGuide(model, options);

    const count = Math.min(
      model.rowCount,
      horizontalValues.length,
      verticalValues.length,
      MAX_DRAWN_POINTS,
    );
    const indices = this.sampleIndices(model.rowCount, count);
    const xPositions = new Float32Array(count);
    const yPositions = new Float32Array(count);
    const ctx = this.ctx;
    let drawn = 0;

    if (map) {
      this.drawWorldGrid(options, plotWidth, plotHeight);
    } else {
      const xRange = minMax(horizontalValues, horizontalValues.length);
      const yRange = minMax(verticalValues, verticalValues.length);
      this.drawGrid(options, yRange.min, yRange.max, plotWidth, plotHeight, false);
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = options.foreground;
      ctx.textAlign = "center";
      ctx.fillText("Eixo X", LEFT + plotWidth / 2, this.height - 8);
      ctx.save();
      ctx.translate(12, TOP + plotHeight / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("Eixo Y", 0, 0);
      ctx.restore();
      ctx.globalAlpha = 1;
      for (let i = 0; i < count; i++) {
        const index = indices[i];
        const x = horizontalValues[index];
        const y = verticalValues[index];
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
        xPositions[i] = ((x - xRange.min) / (xRange.max - xRange.min)) * plotWidth;
        yPositions[i] = TOP + ((yRange.max - y) / (yRange.max - yRange.min)) * plotHeight;
        this.drawPoint(xPositions[i], yPositions[i], options, index);
        drawn++;
      }
    }

    if (map) {
      for (let i = 0; i < count; i++) {
        const index = indices[i];
        const longitude = horizontalValues[index];
        const latitude = verticalValues[index];
        if (!Number.isFinite(longitude) || !Number.isFinite(latitude) || longitude < -180 || longitude > 180 || latitude < -90 || latitude > 90) continue;
        xPositions[i] = ((longitude + 180) / 360) * plotWidth;
        yPositions[i] = TOP + ((90 - latitude) / 180) * plotHeight;
        this.drawPoint(xPositions[i], yPositions[i], options, index);
        drawn++;
      }
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = options.foreground;
      ctx.textAlign = "right";
      ctx.fillText("Pontos por coordenadas • sem mapa de ruas", this.width - RIGHT, this.height - 10);
      if (count < model.rowCount) {
        ctx.textAlign = "left";
        ctx.fillText(`${count} de ${model.rowCount} pontos exibidos`, LEFT, this.height - 10);
      }
      ctx.globalAlpha = 1;
    }

    return {
      layout: {
        ...this.emptyLayout(),
        mode: "point",
        left: LEFT,
        top: TOP,
        plotW: plotWidth,
        plotH: plotHeight,
        count,
        slot: 1,
        index: indices,
        pointX: xPositions,
        pointY: yPositions,
        total: model.rowCount,
        reduced: count < model.rowCount,
      },
      drawn,
    };
  }

  private drawKpi(
    model: Model,
    options: CanvasVisualOptions,
  ): { layout: CanvasVisualLayout; drawn: number } {
    let value = NaN;
    let index = 0;
    for (let i = 0; i < model.values.length; i++) {
      if (Number.isFinite(model.values[i])) {
        value = model.values[i];
        index = i;
        break;
      }
    }
    if (!Number.isFinite(value)) return this.drawGuide(null, options);
    const ctx = this.ctx;
    ctx.textAlign = "center";
    ctx.fillStyle = options.foreground;
    ctx.globalAlpha = 0.72;
    ctx.font = `${options.fontSize}px ${options.fontFamily}`;
    ctx.fillText(model.measureName || "Indicador", this.width / 2, this.height / 2 - 24);
    ctx.globalAlpha = 1;
    ctx.fillStyle = options.fill;
    ctx.font = `600 ${Math.min(56, Math.max(24, this.height * 0.24))}px ${options.fontFamily}`;
    ctx.fillText(options.formatValue(value), this.width / 2, this.height / 2 + 18);
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "none",
        count: 1,
        index: new Int32Array([index]),
        total: 1,
      },
      drawn: 1,
    };
  }

  private drawTable(
    model: Model,
    options: CanvasVisualOptions,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const ctx = this.ctx;
    const visibleRows = Math.max(1, Math.floor((this.height - TOP - BOTTOM) / ROW_HEIGHT));
    this.tableOffset = Math.max(0, Math.min(this.tableOffset, model.rowCount - visibleRows));
    const count = Math.max(0, Math.min(visibleRows, model.rowCount - this.tableOffset));
    const indices = new Int32Array(count);
    ctx.fillStyle = options.fill;
    ctx.globalAlpha = 0.14;
    ctx.fillRect(LEFT, TOP, this.width - LEFT - RIGHT, ROW_HEIGHT);
    ctx.globalAlpha = 1;
    ctx.fillStyle = options.foreground;
    ctx.textAlign = "left";
    ctx.font = `600 ${options.fontSize}px ${options.fontFamily}`;
    ctx.fillText(options.type === "matrix" ? "Categoria / Subcategoria" : "Categoria", LEFT + 8, TOP + ROW_HEIGHT / 2);
    ctx.textAlign = "right";
    ctx.fillText(model.measureName || "Valor", this.width - RIGHT - 8, TOP + ROW_HEIGHT / 2);
    ctx.font = `${options.fontSize}px ${options.fontFamily}`;

    for (let row = 0; row < count; row++) {
      const index = this.tableOffset + row;
      indices[row] = index;
      const y = TOP + (row + 1) * ROW_HEIGHT;
      if (options.selected.has(index) || row % 2 === 1) {
        ctx.globalAlpha = options.selected.has(index) ? 0.16 : 0.04;
        ctx.fillStyle = options.foreground;
        ctx.fillRect(LEFT, y, this.width - LEFT - RIGHT, ROW_HEIGHT);
        ctx.globalAlpha = 1;
      }
      const category = String(model.category?.values[index] ?? "");
      const subcategory =
        options.type === "matrix" && model.subcategory
          ? String(model.subcategory.values[index] ?? "")
          : "";
      ctx.fillStyle = options.foreground;
      ctx.textAlign = "left";
      const label = subcategory ? `  ${category}  ›  ${subcategory}` : category;
      ctx.fillText(label.slice(0, 48), LEFT + 8, y + ROW_HEIGHT / 2);
      ctx.textAlign = "right";
      const value = model.values[index];
      ctx.fillText(Number.isFinite(value) ? options.formatValue(value) : "—", this.width - RIGHT - 8, y + ROW_HEIGHT / 2);
    }
    if (model.rowCount > visibleRows) {
      ctx.textAlign = "right";
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = options.foreground;
      ctx.fillText(
        `${this.tableOffset + 1}–${this.tableOffset + count} de ${model.rowCount} • role para navegar`,
        this.width - RIGHT,
        this.height - 10,
      );
      ctx.globalAlpha = 1;
    }
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "row",
        left: LEFT,
        top: TOP + ROW_HEIGHT,
        plotW: this.width - LEFT - RIGHT,
        plotH: count * ROW_HEIGHT,
        count,
        slot: ROW_HEIGHT,
        index: indices,
        total: model.rowCount,
        reduced: count < model.rowCount,
      },
      drawn: count,
    };
  }

  private drawGrid(
    options: CanvasVisualOptions,
    min: number,
    max: number,
    plotWidth: number,
    plotHeight: number,
    horizontal: boolean,
  ): void {
    const ctx = this.ctx;
    ctx.strokeStyle = options.foreground;
    ctx.fillStyle = options.foreground;
    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    for (let tick = 0; tick <= 4; tick++) {
      if (horizontal) {
        const x = LEFT + (plotWidth * tick) / 4;
        ctx.moveTo(x, TOP);
        ctx.lineTo(x, TOP + plotHeight);
      } else {
        const y = TOP + (plotHeight * tick) / 4;
        ctx.moveTo(LEFT, y);
        ctx.lineTo(LEFT + plotWidth, y);
      }
    }
    ctx.stroke();
    ctx.globalAlpha = 0.75;
    ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
    ctx.textAlign = horizontal ? "center" : "right";
    for (let tick = 0; tick <= 4; tick++) {
      const value = min + ((max - min) * tick) / 4;
      const text = options.formatValue(value);
      if (horizontal) ctx.fillText(text, LEFT + (plotWidth * tick) / 4, this.height - 10);
      else ctx.fillText(text, LEFT - 8, TOP + plotHeight - (plotHeight * tick) / 4);
    }
    ctx.globalAlpha = 1;
  }

  private drawCategoryLabels(
    model: Model,
    options: CanvasVisualOptions,
    indices: Int32Array,
    count: number,
    slot: number,
    horizontal: boolean,
  ): void {
    const ctx = this.ctx;
    if (!model.category || slot < 14) return;
    const step = Math.max(1, Math.ceil(70 / slot));
    ctx.fillStyle = options.foreground;
    ctx.globalAlpha = 0.8;
    ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
    for (let i = 0; i < count; i += step) {
      const label = String(model.category.values[indices[i]] ?? "");
      if (horizontal) {
        ctx.textAlign = "right";
        ctx.fillText(label.slice(0, 10), LEFT - 8, TOP + i * slot + slot / 2);
      } else if (slot >= 22) {
        ctx.textAlign = "center";
        ctx.fillText(label.slice(0, 10), LEFT + i * slot + slot / 2, this.height - 10);
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawWorldGrid(options: CanvasVisualOptions, plotWidth: number, plotHeight: number): void {
    const ctx = this.ctx;
    ctx.strokeStyle = options.foreground;
    ctx.fillStyle = options.foreground;
    ctx.globalAlpha = 0.12;
    ctx.lineWidth = 1;
    for (let longitude = -150; longitude <= 150; longitude += 30) {
      const x = LEFT + ((longitude + 180) / 360) * plotWidth;
      ctx.beginPath();
      ctx.moveTo(x, TOP);
      ctx.lineTo(x, TOP + plotHeight);
      ctx.stroke();
    }
    for (let latitude = -60; latitude <= 60; latitude += 30) {
      const y = TOP + ((90 - latitude) / 180) * plotHeight;
      ctx.beginPath();
      ctx.moveTo(LEFT, y);
      ctx.lineTo(LEFT + plotWidth, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.15;
    for (const shape of LAND_SHAPES) {
      ctx.beginPath();
      shape.forEach(([longitude, latitude], i) => {
        const x = LEFT + ((longitude + 180) / 360) * plotWidth;
        const y = TOP + ((90 - latitude) / 180) * plotHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  private drawPoint(x: number, y: number, options: CanvasVisualOptions, index: number): void {
    const ctx = this.ctx;
    const selected = options.selected.size === 0 || options.selected.has(index);
    ctx.globalAlpha = selected ? 0.78 : 0.16;
    ctx.fillStyle = options.fill;
    ctx.beginPath();
    ctx.arc(x, y, options.type === "map" ? 4 : 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  private setPaint(options: CanvasVisualOptions, horizontal: boolean): void {
    const ctx = this.ctx;
    if (options.gradient) {
      ctx.fillStyle = horizontal
        ? ctx.createLinearGradient(LEFT, 0, this.width - RIGHT, 0)
        : ctx.createLinearGradient(0, TOP, 0, this.height - BOTTOM);
      const gradient = ctx.fillStyle as CanvasGradient;
      gradient.addColorStop(0, options.fill);
      gradient.addColorStop(1, options.gradientEnd);
    } else {
      ctx.fillStyle = options.fill;
    }
    ctx.strokeStyle = options.fill;
  }

  private reduce(values: Float64Array, buckets: number): Reduced {
    if (this.reduced && this.reducedSource === values && this.reducedBuckets === buckets) {
      return this.reduced;
    }
    this.reduced = reduceExtremes(values, buckets);
    this.reducedSource = values;
    this.reducedBuckets = buckets;
    return this.reduced;
  }

  private sampleIndices(total: number, count: number): Int32Array {
    const indices = new Int32Array(count);
    for (let i = 0; i < count; i++) indices[i] = Math.floor((i * total) / count);
    return indices;
  }

  private progress(options: CanvasVisualOptions): number {
    return options.animation ? Math.max(0.08, Math.min(1, options.progress)) : 1;
  }

  private valueX(value: number, min: number, max: number, plotWidth: number): number {
    return LEFT + ((value - min) / (max - min)) * plotWidth;
  }

  private valueY(value: number, min: number, max: number, plotHeight: number): number {
    return TOP + ((max - value) / (max - min)) * plotHeight;
  }

  private colorMix(start: string, end: string, ratio: number): string {
    const a = this.hexToRgb(start);
    const b = this.hexToRgb(end);
    if (!a || !b) return start;
    const mix = (x: number, y: number) => Math.round(x + (y - x) * ratio);
    return `rgb(${mix(a[0], b[0])}, ${mix(a[1], b[1])}, ${mix(a[2], b[2])})`;
  }

  private hexToRgb(color: string): [number, number, number] | null {
    const hex = color.replace("#", "");
    if (!/^[\da-f]{6}$/i.test(hex)) return null;
    return [
      Number.parseInt(hex.slice(0, 2), 16),
      Number.parseInt(hex.slice(2, 4), 16),
      Number.parseInt(hex.slice(4, 6), 16),
    ];
  }

  private clear(background: string): void {
    this.ctx.globalAlpha = 1;
    this.ctx.fillStyle = background;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawDebug(options: CanvasVisualOptions): void {
    if (!options.debugLines) return;
    const ctx = this.ctx;
    ctx.fillStyle = options.foreground;
    ctx.globalAlpha = 0.9;
    ctx.textAlign = "left";
    ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
    for (let i = 0; i < options.debugLines.length; i++) {
      ctx.fillText(options.debugLines[i], LEFT + 6, TOP + 12 + i * 14);
    }
    ctx.globalAlpha = 1;
  }

  private emptyLayout(): CanvasVisualLayout {
    return {
      mode: "none",
      left: LEFT,
      top: TOP,
      plotW: Math.max(1, this.width - LEFT - RIGHT),
      plotH: Math.max(1, this.height - TOP - BOTTOM),
      count: 0,
      slot: 1,
      index: new Int32Array(0),
      total: 0,
      reduced: false,
    };
  }
}
