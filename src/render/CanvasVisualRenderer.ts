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
  borderColor: string;
  borderWidth: number;
  title: string;
  dataLabels: boolean;
  showGrid: boolean;
  showBorder: boolean;
  gaugeMin: number;
  gaugeMax: number;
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
  mode: "category" | "row" | "point" | "sector" | "none";
  pointX?: Float32Array;
  pointY?: Float32Array;
  sectorStart?: Float32Array;
  sectorEnd?: Float32Array;
  centerX?: number;
  centerY?: number;
  innerRadius?: number;
  outerRadius?: number;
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
  private rankingSource: Float64Array | null = null;
  private rankingIndices: Int32Array | null = null;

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
    this.rankingSource = null;
    this.rankingIndices = null;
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
        case "column":
          result = this.drawBars(model, options, plotWidth, plotHeight, false);
          break;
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
        case "gauge":
          result = this.drawGauge(model, options);
          break;
        case "lollipop":
          result = this.drawLollipop(model, options, plotWidth, plotHeight);
          break;
        case "funnel":
          result = this.drawFunnel(model, options, plotWidth, plotHeight);
          break;
        case "waterfall":
          result = this.drawWaterfall(model, options, plotWidth, plotHeight);
          break;
        case "pareto":
          result = this.drawPareto(model, options, plotWidth, plotHeight);
          break;
        case "donut":
          result = this.drawDonut(model, options);
          break;
        case "treemap":
          result = this.drawTreemap(model, options, plotWidth, plotHeight);
          break;
        case "bullet":
          result = this.drawBullet(model, options, plotWidth);
          break;
        case "radar":
          result = this.drawRadar(model, options, plotWidth, plotHeight);
          break;
        case "table":
        case "matrix":
        case "ranking":
          result = this.drawTable(model, options);
          break;
        default:
          result = this.drawGuide(model, options);
      }
    }
    this.drawTitle(options);
    this.drawBorder(options);
    this.drawDebug(options);
    return result;
  }

  private hasRequiredFields(model: Model, type: VisualType): boolean {
    if (type === "scatter") return Boolean(model.xValues && model.yValues);
    if (type === "map") return Boolean(model.latitude && model.longitude);
    if (type === "bullet") return Boolean(model.category && model.targetValues);
    if (type === "kpi" || type === "gauge") return true;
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
          : options.type === "bullet" && model && !model.targetValues
            ? "Arraste uma medida de meta para o campo Meta."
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
    if (options.dataLabels && reduced.count <= 40) {
      ctx.fillStyle = options.foreground;
      ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
      ctx.textAlign = horizontal ? "left" : "center";
      for (let i = 0; i < reduced.count; i++) {
        const value = reduced.values[i];
        if (!Number.isFinite(value)) continue;
        const x = horizontal ? this.valueX(value, min, max, plotWidth) : LEFT + i * slot + slot / 2;
        const y = horizontal ? TOP + i * slot + slot / 2 : this.valueY(value, min, max, plotHeight);
        ctx.fillText(options.formatValue(value), horizontal ? x + 5 : x, horizontal ? y : y - 8);
      }
    }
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
    if (options.dataLabels && reduced.count <= 25) {
      ctx.fillStyle = options.foreground;
      ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
      ctx.textAlign = "center";
      for (let i = 0; i < count; i++) {
        const value = reduced.values[i];
        if (!Number.isFinite(value)) continue;
        const x = LEFT + (reduced.count <= 1 ? plotWidth / 2 : (i * plotWidth) / (reduced.count - 1));
        ctx.fillText(options.formatValue(value), x, this.valueY(value, min, max, plotHeight) - 8);
      }
    }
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
    const ranking = options.type === "ranking" ? this.getRankingIndices(model.values) : null;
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
      const position = this.tableOffset + row;
      const index = ranking ? ranking[position] : position;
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

  private drawLollipop(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const reduced = this.reduce(model.values, Math.max(1, Math.floor(plotWidth / 4)));
    const { min, max } = minMax(reduced.values, reduced.count);
    const slot = plotWidth / reduced.count;
    const base = this.valueY(0, min, max, plotHeight);
    const ctx = this.ctx;
    this.drawGrid(options, min, max, plotWidth, plotHeight, false);
    ctx.strokeStyle = options.fill;
    ctx.fillStyle = options.fill;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < reduced.count; i++) {
      const value = reduced.values[i];
      if (!Number.isFinite(value)) continue;
      const x = LEFT + i * slot + slot / 2;
      ctx.moveTo(x, base);
      ctx.lineTo(x, this.valueY(value, min, max, plotHeight));
    }
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < reduced.count; i++) {
      const value = reduced.values[i];
      if (!Number.isFinite(value)) continue;
      const x = LEFT + i * slot + slot / 2;
      const y = this.valueY(value, min, max, plotHeight);
      ctx.moveTo(x + 4, y);
      ctx.arc(x, y, 4, 0, Math.PI * 2);
    }
    ctx.fill();
    this.drawCategoryLabels(model, options, reduced.index, reduced.count, slot, false);
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "category",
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

  private drawFunnel(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const rowHeight = Math.max(18, Math.min(32, plotHeight / Math.max(1, model.rowCount)));
    const count = Math.max(1, Math.min(model.rowCount, Math.floor(plotHeight / rowHeight)));
    const indices = this.sampleIndices(model.rowCount, count);
    let max = 0;
    for (let i = 0; i < model.rowCount; i++) {
      if (Number.isFinite(model.values[i]) && model.values[i] > max) max = model.values[i];
    }
    if (max <= 0) return this.drawGuide(model, options);
    const ctx = this.ctx;
    ctx.textAlign = "center";
    ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
    for (let row = 0; row < count; row++) {
      const index = indices[row];
      const value = model.values[index];
      if (!Number.isFinite(value) || value <= 0) continue;
      const width = Math.max(2, (plotWidth * value) / max);
      const x = LEFT + (plotWidth - width) / 2;
      const y = TOP + row * rowHeight;
      ctx.fillStyle = options.fill;
      ctx.globalAlpha = 0.9 - (row / Math.max(1, count)) * 0.3;
      ctx.fillRect(x, y, width, Math.max(2, rowHeight - 3));
      ctx.globalAlpha = 1;
      if (rowHeight >= 23) {
        ctx.fillStyle = options.foreground;
        const label = String(model.category?.values[index] ?? "");
        ctx.fillText(`${label.slice(0, 18)}  ${options.formatValue(value)}`, this.width / 2, y + rowHeight / 2);
      }
    }
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "row",
        left: LEFT,
        top: TOP,
        plotW: plotWidth,
        plotH: count * rowHeight,
        count,
        slot: rowHeight,
        index: indices,
        total: model.rowCount,
        reduced: count < model.rowCount,
      },
      drawn: count,
    };
  }

  private drawWaterfall(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const count = Math.min(model.rowCount, Math.max(1, Math.floor(plotWidth / 5)), 600);
    const indices = new Int32Array(count);
    const cumulative = new Float64Array(count);
    let running = 0;
    for (let i = 0; i < count; i++) {
      indices[i] = i;
      const delta = Number.isFinite(model.values[i]) ? model.values[i] : 0;
      running += delta;
      cumulative[i] = running;
    }
    const { min, max } = minMax(cumulative, count);
    const slot = plotWidth / count;
    const barWidth = Math.max(1, slot * 0.72);
    const ctx = this.ctx;
    this.drawGrid(options, min, max, plotWidth, plotHeight, false);
    for (let i = 0; i < count; i++) {
      const delta = Number.isFinite(model.values[i]) ? model.values[i] : 0;
      const previous = i === 0 ? 0 : cumulative[i - 1];
      const y1 = this.valueY(previous, min, max, plotHeight);
      const y2 = this.valueY(cumulative[i], min, max, plotHeight);
      const x = LEFT + i * slot + (slot - barWidth) / 2;
      ctx.fillStyle = delta < 0 ? options.gradientEnd : options.fill;
      ctx.fillRect(x, Math.min(y1, y2), barWidth, Math.max(1, Math.abs(y2 - y1)));
    }
    if (count < model.rowCount) {
      ctx.fillStyle = options.foreground;
      ctx.textAlign = "right";
      ctx.globalAlpha = 0.7;
      ctx.fillText(`${count} de ${model.rowCount} etapas exibidas`, this.width - RIGHT, this.height - 10);
      ctx.globalAlpha = 1;
    }
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "category",
        left: LEFT,
        top: TOP,
        plotW: plotWidth,
        plotH: plotHeight,
        count,
        slot,
        index: indices,
        total: model.rowCount,
        reduced: count < model.rowCount,
      },
      drawn: count,
    };
  }

  private drawPareto(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const sorted = this.getRankingIndices(model.values);
    let total = 0;
    for (let i = 0; i < model.rowCount; i++) {
      if (Number.isFinite(model.values[i]) && model.values[i] > 0) total += model.values[i];
    }
    if (total <= 0) return this.drawGuide(model, options);
    const count = Math.min(model.rowCount, Math.max(1, Math.floor(plotWidth / 5)), 500);
    const indices = new Int32Array(count);
    const shown = new Float64Array(count);
    let max = 0;
    for (let i = 0; i < count; i++) {
      indices[i] = sorted[i];
      shown[i] = Number.isFinite(model.values[sorted[i]]) ? Math.max(0, model.values[sorted[i]]) : 0;
      if (shown[i] > max) max = shown[i];
    }
    const { min, max: axisMax } = minMax(shown, count);
    const slot = plotWidth / count;
    const barWidth = Math.max(1, slot * 0.72);
    const ctx = this.ctx;
    this.drawGrid(options, min, Math.max(axisMax, max), plotWidth, plotHeight, false);
    ctx.fillStyle = options.fill;
    ctx.beginPath();
    let cumulative = 0;
    const points = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const value = shown[i];
      const x = LEFT + i * slot + (slot - barWidth) / 2;
      const y = this.valueY(value, min, Math.max(axisMax, max), plotHeight);
      ctx.rect(x, y, barWidth, Math.max(1, TOP + plotHeight - y));
      cumulative += value;
      points[i] = TOP + plotHeight - (cumulative / total) * plotHeight;
    }
    ctx.fill();
    ctx.strokeStyle = options.gradientEnd;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const x = LEFT + (i * plotWidth) / Math.max(1, count - 1);
      if (i === 0) ctx.moveTo(x, points[i]);
      else ctx.lineTo(x, points[i]);
    }
    ctx.stroke();
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "category",
        left: LEFT,
        top: TOP,
        plotW: plotWidth,
        plotH: plotHeight,
        count,
        slot,
        index: indices,
        total: model.rowCount,
        reduced: count < model.rowCount,
      },
      drawn: count,
    };
  }

  private drawDonut(
    model: Model,
    options: CanvasVisualOptions,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const sorted = this.getRankingIndices(model.values);
    let total = 0;
    for (let i = 0; i < model.rowCount; i++) {
      if (Number.isFinite(model.values[i]) && model.values[i] > 0) total += model.values[i];
    }
    if (total <= 0) return this.drawGuide(model, options);
    const count = Math.min(model.rowCount, 16);
    const indices = new Int32Array(count);
    const starts = new Float32Array(count);
    const ends = new Float32Array(count);
    const centerX = this.width / 2;
    const centerY = this.height / 2;
    const outerRadius = Math.max(12, Math.min(this.width, this.height) * 0.38);
    const innerRadius = outerRadius * 0.56;
    const ctx = this.ctx;
    let angle = -Math.PI / 2;
    for (let i = 0; i < count; i++) {
      const index = sorted[i];
      const value = Number.isFinite(model.values[index]) ? Math.max(0, model.values[index]) : 0;
      const nextAngle = angle + (value / total) * Math.PI * 2;
      indices[i] = index;
      starts[i] = angle;
      ends[i] = nextAngle;
      ctx.beginPath();
      ctx.arc(centerX, centerY, outerRadius, angle, nextAngle);
      ctx.arc(centerX, centerY, innerRadius, nextAngle, angle, true);
      ctx.closePath();
      ctx.fillStyle = this.paletteColor(i);
      ctx.fill();
      if (options.dataLabels && nextAngle - angle > 0.32) {
        const labelAngle = (angle + nextAngle) / 2;
        ctx.fillStyle = options.foreground;
        ctx.textAlign = "center";
        ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
        ctx.fillText(
          String(model.category?.values[index] ?? "").slice(0, 12),
          centerX + Math.cos(labelAngle) * (innerRadius + (outerRadius - innerRadius) * 0.52),
          centerY + Math.sin(labelAngle) * (innerRadius + (outerRadius - innerRadius) * 0.52),
        );
      }
      angle = nextAngle;
    }
    ctx.fillStyle = options.foreground;
    ctx.textAlign = "center";
    ctx.font = `${options.fontSize}px ${options.fontFamily}`;
    ctx.fillText(`${count} fatias`, centerX, centerY);
    if (count < model.rowCount) {
      ctx.globalAlpha = 0.65;
      ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
      ctx.fillText(`${count} maiores categorias • ${model.rowCount} no total`, centerX, this.height - 10);
      ctx.globalAlpha = 1;
    }
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "sector",
        count,
        index: indices,
        sectorStart: starts,
        sectorEnd: ends,
        centerX,
        centerY,
        innerRadius,
        outerRadius,
        total: model.rowCount,
        reduced: count < model.rowCount,
      },
      drawn: count,
    };
  }

  private drawTreemap(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const sorted = this.getRankingIndices(model.values);
    let total = 0;
    for (let i = 0; i < model.rowCount; i++) {
      if (Number.isFinite(model.values[i]) && model.values[i] > 0) total += model.values[i];
    }
    if (total <= 0) return this.drawGuide(model, options);
    const count = Math.min(model.rowCount, 60);
    const indices = new Int32Array(count);
    const xPositions = new Float32Array(count);
    const yPositions = new Float32Array(count);
    let x = LEFT;
    const ctx = this.ctx;
    for (let i = 0; i < count; i++) {
      const index = sorted[i];
      const value = Number.isFinite(model.values[index]) ? Math.max(0, model.values[index]) : 0;
      const width = Math.max(1, (value / total) * plotWidth);
      indices[i] = index;
      xPositions[i] = x + width / 2 - LEFT;
      yPositions[i] = TOP + plotHeight / 2;
      ctx.fillStyle = this.paletteColor(i);
      ctx.fillRect(x + 1, TOP + 1, Math.max(1, width - 2), plotHeight - 2);
      if (width > 54) {
        ctx.fillStyle = options.foreground;
        ctx.textAlign = "center";
        ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
        ctx.fillText(String(model.category?.values[index] ?? "").slice(0, 12), x + width / 2, TOP + plotHeight / 2);
      }
      x += width;
    }
    if (count < model.rowCount) {
      ctx.fillStyle = options.foreground;
      ctx.textAlign = "right";
      ctx.globalAlpha = 0.65;
      ctx.fillText(`${count} maiores de ${model.rowCount} categorias`, this.width - RIGHT, this.height - 10);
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
      drawn: count,
    };
  }

  private drawGauge(
    model: Model,
    options: CanvasVisualOptions,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const value = model.values.find((item) => Number.isFinite(item));
    if (value === undefined) return this.drawGuide(null, options);
    const range = options.gaugeMax - options.gaugeMin;
    if (range <= 0) return this.drawGuide(model, options);
    const ratio = Math.max(0, Math.min(1, (value - options.gaugeMin) / range));
    const cx = this.width / 2;
    const cy = this.height * 0.78;
    const radius = Math.max(10, Math.min(this.width * 0.36, this.height * 0.62));
    const ctx = this.ctx;
    ctx.lineWidth = Math.max(12, radius * 0.13);
    ctx.lineCap = "round";
    ctx.strokeStyle = options.foreground;
    ctx.globalAlpha = 0.13;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = options.fill;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, Math.PI, Math.PI + ratio * Math.PI);
    ctx.stroke();
    ctx.fillStyle = options.foreground;
    ctx.textAlign = "center";
    ctx.font = `600 ${Math.max(20, options.fontSize * 2.4)}px ${options.fontFamily}`;
    ctx.fillText(options.formatValue(value), cx, cy - radius * 0.22);
    ctx.font = `${options.fontSize}px ${options.fontFamily}`;
    ctx.fillText(`${options.formatValue(options.gaugeMin)} — ${options.formatValue(options.gaugeMax)}`, cx, cy + 10);
    return { layout: this.emptyLayout(), drawn: 1 };
  }

  private drawBullet(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const targets = model.targetValues;
    if (!targets) return this.drawGuide(model, options);
    const visibleRows = Math.max(1, Math.floor((this.height - TOP - BOTTOM) / ROW_HEIGHT));
    this.tableOffset = Math.max(0, Math.min(this.tableOffset, model.rowCount - visibleRows));
    const count = Math.max(0, Math.min(visibleRows, model.rowCount - this.tableOffset, targets.length));
    const indices = new Int32Array(count);
    let max = 0;
    for (let i = 0; i < model.rowCount; i++) {
      const value = Math.max(model.values[i] || 0, targets[i] || 0);
      if (Number.isFinite(value) && value > max) max = value;
    }
    if (max <= 0) return this.drawGuide(model, options);
    const ctx = this.ctx;
    for (let row = 0; row < count; row++) {
      const index = this.tableOffset + row;
      indices[row] = index;
      const y = TOP + row * ROW_HEIGHT + 7;
      const barWidth = (Math.max(0, model.values[index]) / max) * (plotWidth - 80);
      const targetX = LEFT + (Math.max(0, targets[index]) / max) * (plotWidth - 80);
      ctx.fillStyle = options.fill;
      ctx.globalAlpha = 0.28;
      ctx.fillRect(LEFT, y, plotWidth - 80, 14);
      ctx.globalAlpha = 1;
      ctx.fillRect(LEFT, y, barWidth, 14);
      ctx.strokeStyle = options.foreground;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(targetX, y - 3);
      ctx.lineTo(targetX, y + 17);
      ctx.stroke();
      ctx.fillStyle = options.foreground;
      ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
      ctx.textAlign = "left";
      ctx.fillText(String(model.category?.values[index] ?? ""), 4, y + 7);
      ctx.textAlign = "right";
      ctx.fillText(options.formatValue(model.values[index]), this.width - RIGHT, y + 7);
    }
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "row",
        left: 0,
        top: TOP,
        plotW: this.width,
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

  private drawRadar(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const count = Math.min(model.rowCount, 20);
    if (count < 3) return this.drawGuide(model, options);
    const indices = this.sampleIndices(model.rowCount, count);
    const values = new Float64Array(count);
    for (let i = 0; i < count; i++) values[i] = model.values[indices[i]];
    const { min, max } = minMax(values, count);
    const cx = LEFT + plotWidth / 2;
    const cy = TOP + plotHeight / 2;
    const radius = Math.max(8, Math.min(plotWidth, plotHeight) * 0.42);
    const xPositions = new Float32Array(count);
    const yPositions = new Float32Array(count);
    const ctx = this.ctx;
    ctx.strokeStyle = options.foreground;
    ctx.globalAlpha = options.showGrid ? 0.18 : 0;
    for (let ring = 1; ring <= 4; ring++) {
      ctx.beginPath();
      ctx.arc(cx, cy, (radius * ring) / 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / count;
      const value = Number.isFinite(values[i]) ? Math.max(0, values[i]) : 0;
      const r = (Math.max(0, value - min) / (max - min)) * radius;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      xPositions[i] = x - LEFT;
      yPositions[i] = y;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = options.fill;
    ctx.globalAlpha = 0.22;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = options.fill;
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = options.fill;
      ctx.beginPath();
      ctx.arc(xPositions[i] + LEFT, yPositions[i], 3.5, 0, Math.PI * 2);
      ctx.fill();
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
      drawn: count,
    };
  }

  private getRankingIndices(values: Float64Array): Int32Array {
    if (this.rankingIndices && this.rankingSource === values) return this.rankingIndices;
    const sorted = new Array<number>(values.length);
    for (let i = 0; i < values.length; i++) sorted[i] = i;
    sorted.sort((a, b) => {
      const left = Number.isFinite(values[a]) ? values[a] : -Infinity;
      const right = Number.isFinite(values[b]) ? values[b] : -Infinity;
      return right - left;
    });
    this.rankingIndices = Int32Array.from(sorted);
    this.rankingSource = values;
    return this.rankingIndices;
  }

  private paletteColor(index: number): string {
    const colors = ["#2f6fed", "#e76f51", "#2a9d8f", "#e9c46a", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316"];
    return colors[index % colors.length];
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
    if (options.showGrid) {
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
    }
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
    if (options.showGrid) {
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

  private drawTitle(options: CanvasVisualOptions): void {
    const title = options.title.trim();
    if (!title) return;
    const ctx = this.ctx;
    ctx.fillStyle = options.foreground;
    ctx.globalAlpha = 0.92;
    ctx.textAlign = "left";
    ctx.font = `600 ${options.fontSize + 2}px ${options.fontFamily}`;
    ctx.fillText(title, LEFT, 12, Math.max(1, this.width - LEFT - RIGHT));
    ctx.globalAlpha = 1;
  }

  private drawBorder(options: CanvasVisualOptions): void {
    if (!options.showBorder) return;
    const ctx = this.ctx;
    ctx.strokeStyle = options.borderColor;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = options.borderWidth;
    ctx.strokeRect(0.5, 0.5, Math.max(0, this.width - 1), Math.max(0, this.height - 1));
    ctx.globalAlpha = 1;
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
