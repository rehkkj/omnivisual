import { Model } from "../data/DataModel";
import { calculateHistogram } from "../data/histogram";
import { minMax, reduceExtremes, Reduced } from "../data/reduce";
import { VisualType, getVisualOption } from "./VisualCatalog";
import { Layout } from "./BarRenderer";
import { parseWkt, WktGeometry, WktPoint } from "../data/wkt";

export interface CanvasVisualOptions {
  type: VisualType;
  fill: string;
  gradientEnd: string;
  gradient: boolean;
  background: string;
  foreground: string;
  themeColorForKey: (key: string) => string;
  useThemeColors: boolean;
  borderColor: string;
  borderWidth: number;
  cornerRadius: number;
  lineWidth: number;
  lineStyle: string;
  markerSize: number;
  title: string;
  subtitle: string;
  showTitle: boolean;
  showSubtitle: boolean;
  titleAlignment: string;
  titleSize: number;
  titleColor: string;
  titleBold: boolean;
  titleItalic: boolean;
  titleUnderline: boolean;
  titleBackground: boolean;
  titleBackgroundColor: string;
  subtitleSize: number;
  showFieldGuide: boolean;
  showInfo: boolean;
  dataLabels: boolean;
  showLegend: boolean;
  showGrid: boolean;
  horizontalGrid: boolean;
  verticalGrid: boolean;
  showCategoryLabels: boolean;
  showValueLabels: boolean;
  showMarkers: boolean;
  xAxisTitle: string;
  yAxisTitle: string;
  showXAxis: boolean;
  showXAxisValues: boolean;
  showXAxisTitle: boolean;
  showYAxis: boolean;
  showYAxisValues: boolean;
  showYAxisTitle: boolean;
  xFontFamily: string;
  yFontFamily: string;
  xAlignment: string;
  yAlignment: string;
  xSpacing: number;
  ySpacing: number;
  axisLabelColor: string;
  axisLabelFontSize: number;
  categoryLabelRotation: string;
  axisTitleFontSize: number;
  axisLabelBold: boolean;
  axisLabelItalic: boolean;
  axisTitleBold: boolean;
  axisTitleItalic: boolean;
  pieLabelMode: string;
  pieHoleSize: number;
  pieLegendPosition: string;
  pieLegendColor: string;
  pieLegendFontSize: number;
  tableGrid: boolean;
  rowAlternation: boolean;
  showBorder: boolean;
  transparentBackground: boolean;
  gaugeMin: number;
  gaugeMax: number;
  selected: ReadonlySet<number>;
  previousSelected: ReadonlySet<number>;
  hasHighlights: boolean;
  formatValue: (value: number) => string;
  formatDataLabel: (value: number) => string;
  dataLabelColor: string;
  dataLabelPosition: string;
  dataLabelShowBackground: boolean;
  dataLabelBackground: string;
  dataLabelFontSize: number;
  dataLabelBold: boolean;
  dataLabelItalic: boolean;
  dataLabelUnderline?: boolean;
  dataLabelRotation?: number;
  dataLabelOpacity?: number;
  dataLabelBackgroundOpacity?: number;
  barWidth: number;
  barSpacing: number;
  categorySpacing?: number;
  seriesSpacing?: number;
  barOrientation?: string;
  barGrouping?: string;
  selectionProgress: number;
  tableRowHeight: number;
  tableCategoryWidth: number;
  tableSortBy: string;
  tableSortOrder: string;
  tableShowHeader: boolean;
  tableShowRank: boolean;
  tableShowValues: boolean;
  tableShowSubcategories: boolean;
  tableShowGroupTotals: boolean;
  tableShowVerticalGrid: boolean;
  tableCategoryHeader: string;
  tableValueHeader: string;
  tableHeaderBackground: string;
  tableHeaderTextColor: string;
  tableRowBackground: string;
  tableAlternateRowBackground: string;
  tableGroupBackground: string;
  tableCategoryTextColor: string;
  tableSubcategoryTextColor: string;
  tableGroupTextColor: string;
  tableGridColor: string;
  tableHeaderFontSize: number;
  tableCategoryFontSize: number;
  tableSubcategoryFontSize: number;
  tableShowGrandTotals?: boolean;
  tableGrandTotalText?: string;
  tableSubtotalText?: string;
  tableHierarchyIndent?: number;
  tableTotalFontSize?: number;
  markerShape?: string;
  markerBorderWidth?: number;
  markerOpacity?: number;
  lineOpacity?: number;
  lineInterpolation?: string;
  legendPosition?: string;
  legendAlignment?: string;
  legendFontSize?: number;
  legendTextColor?: string;
  legendBackground?: string;
  legendBackgroundOpacity?: number;
  legendItemSize?: number;
  legendColumns?: number;
  temporalComparison?: string;
  temporalShowArrow?: boolean;
  temporalShowPercent?: boolean;
  labelOf: (index: number) => string;
  debugLines: string[] | null;
  animation: boolean;
  fontFamily: string;
  fontSize: number;
  progress: number;
  animationEasing?: string;
  animationStagger?: number;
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
  matrixRowKinds?: Uint8Array;
  matrixGroupKeys?: string[];
}

interface MatrixTableRow {
  index: number;
  category: string;
  subcategory: string;
  value: number;
  groupKey: string;
  isGroup: boolean;
  depth: number;
}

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
  private topInset = 24;
  private categoryLabelRotation = 0;
  private rowHeight = 28;
  private tableHeaderVisible = true;
  private reducedSource: Float64Array | null = null;
  private reducedBuckets = -1;
  private reduced: Reduced | null = null;
  private tableOffset = 0;
  private plotBottomOverride: number | null = null;
  private plotLeftOverride: number | null = null;
  private matrixCollapsed = new Set<string>();
  private matrixGroupKeys = new Set<string>();
  private matrixExpanded = true;
  private rankingSource: Float64Array | null = null;
  private rankingIndices: Int32Array | null = null;
  private tableSortSource: Float64Array | null = null;
  private tableSortCategory: Model["category"] = null;
  private tableSortKey = "";
  private tableSortIndices: Int32Array | null = null;

  private get plotLeft(): number {
    if (this.plotLeftOverride !== null) return this.plotLeftOverride;
    const desired = this.width < 300
      ? Math.min(40, this.width * 0.15)
      : Math.min(96, Math.max(64, this.width * 0.2));
    return Math.max(0, Math.min(desired, this.width - this.plotRight - 1));
  }

  private get plotRight(): number {
    return this.width < 280 ? 8 : 14;
  }

  private get plotBottom(): number {
    if (this.plotBottomOverride !== null) return this.plotBottomOverride;
    const base = Math.min(this.height < 150 ? 18 : 32, Math.max(6, this.height * 0.12));
    return this.categoryLabelRotation === 0
      ? base
      : Math.min(Math.max(base + 28, 42), Math.max(8, this.height * 0.28));
  }

  constructor(private canvas: HTMLCanvasElement) {
    const context = canvas.getContext("2d", { alpha: true });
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
    this.tableSortSource = null;
    this.tableSortCategory = null;
    this.tableSortKey = "";
    this.tableSortIndices = null;
  }

  toggleMatrixExpansion(): boolean {
    this.matrixExpanded = !this.matrixExpanded;
    this.matrixCollapsed.clear();
    if (!this.matrixExpanded) {
      this.matrixGroupKeys.forEach((key) => this.matrixCollapsed.add(key));
    }
    this.tableOffset = 0;
    return this.matrixExpanded;
  }

  toggleMatrixGroup(key: string): boolean {
    if (this.matrixCollapsed.has(key)) this.matrixCollapsed.delete(key);
    else this.matrixCollapsed.add(key);
    this.matrixExpanded = this.matrixCollapsed.size === 0;
    this.tableOffset = 0;
    return this.matrixExpanded;
  }

  areAllMatrixGroupsExpanded(): boolean {
    return this.matrixExpanded;
  }

  scrollRows(delta: number, totalRows: number): void {
    const headerHeight = this.tableHeaderVisible ? this.rowHeight : 0;
    const visibleRows = Math.max(
      1,
      Math.floor((this.height - this.topInset - this.plotBottom - headerHeight) / this.rowHeight),
    );
    this.tableOffset = Math.max(0, Math.min(totalRows - visibleRows, this.tableOffset + delta));
  }

  draw(model: Model | null, options: CanvasVisualOptions): { layout: CanvasVisualLayout; drawn: number } {
    const { ctx } = this;
    const requestedRotation = options.categoryLabelRotation;
    const canRotateCategoryAxis = ["column", "line", "area", "heatmap", "waterfall", "pareto", "histogram"].includes(options.type);
    if (!canRotateCategoryAxis) {
      this.categoryLabelRotation = 0;
    } else if (requestedRotation === "auto") {
      const approximateSlot = (this.width - this.plotLeft - this.plotRight) / Math.max(1, model?.rowCount ?? 1);
      this.categoryLabelRotation = approximateSlot < 42 ? 45 : 0;
    } else {
      this.categoryLabelRotation = Math.max(0, Math.min(90, Number(requestedRotation) || 0));
    }
    const hasTitle = options.showTitle && options.title.trim().length > 0;
    const hasSubtitle = options.showSubtitle && options.subtitle.trim().length > 0;
    this.topInset = hasTitle ? (hasSubtitle && this.height >= 120 ? 56 : 36) : 24;
    if (this.height < 100) this.topInset = Math.min(this.topInset, Math.max(8, this.height * 0.18));
    this.plotBottomOverride = options.showXAxis
      ? (options.showXAxisTitle ? options.axisTitleFontSize + 22 : options.showXAxisValues ? options.axisLabelFontSize + 12 : 8)
      : 8;
    this.plotLeftOverride = options.showYAxis
      ? (options.showYAxisTitle ? options.axisTitleFontSize + 30 : options.showYAxisValues ? options.axisLabelFontSize + 18 : 8)
      : 8;
    this.tableHeaderVisible =
      (options.type === "table" || options.type === "matrix" || options.type === "ranking") &&
      options.tableShowHeader &&
      this.height >= 76;
    if (options.type === "table" || options.type === "matrix" || options.type === "ranking") {
      const requestedRowHeight = Math.max(20, Math.min(56, options.tableRowHeight));
      const rowsToFit = this.tableHeaderVisible ? 2 : 1;
      const availableHeight = Math.max(1, this.height - this.topInset - this.plotBottom);
      this.rowHeight = Math.min(requestedRowHeight, Math.max(12, availableHeight / rowsToFit));
    } else {
      this.rowHeight = Math.max(14, Math.min(48, options.fontSize + 14));
    }
    this.clear(options.background, options.transparentBackground);
    ctx.font = `${options.fontSize}px ${options.fontFamily}`;
    ctx.textBaseline = "middle";

    let result: { layout: CanvasVisualLayout; drawn: number };
    if (!model || model.rowCount === 0 || !this.hasRenderableData(model, options.type)) {
      result = this.drawPreview(options);
    } else if (!this.hasRequiredFields(model, options.type)) {
      result = options.showFieldGuide ? this.drawGuide(model, options) : this.drawPreview(options);
    } else {
      const plotWidth = Math.max(1, this.width - this.plotLeft - this.plotRight);
      const plotHeight = Math.max(1, this.height - this.topInset - this.plotBottom);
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
        case "funnel":
          result = this.drawFunnel(model, options, plotWidth, plotHeight);
          break;
        case "waterfall":
          result = this.drawWaterfall(model, options, plotWidth, plotHeight);
          break;
        case "pareto":
          result = this.drawPareto(model, options, plotWidth, plotHeight);
          break;
        case "pie":
          result = this.drawDonut(model, options, true);
          break;
        case "donut":
          result = this.drawDonut(model, options);
          break;
        case "histogram":
          result = this.drawHistogram(model, options, plotWidth, plotHeight);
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
      if (
        options.type !== "column" &&
        options.type !== "bar" &&
        options.type !== "table" &&
        options.type !== "matrix" &&
        options.type !== "ranking" &&
        !(options.hasHighlights && (options.type === "line" || options.type === "area"))
      ) {
        this.drawSelectionIndicator(model, options, result.layout);
      }
    }
    if (options.showLegend && model) this.drawGenericLegend(model, options);
    this.drawTitle(options);
    this.drawBorder(options);
    this.drawDebug(options);
    return result;
  }

  private drawSelectionIndicator(
    model: Model,
    options: CanvasVisualOptions,
    layout: CanvasVisualLayout,
  ): void {
    if (!options.hasHighlights && options.selected.size === 0) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = options.useThemeColors
      ? options.themeColorForKey(`${model.measureName || "Default"} (destaque)`)
      : options.gradientEnd;
    ctx.globalAlpha = 0.24 * options.selectionProgress;

    if (layout.mode === "category") {
      for (let position = 0; position < layout.count; position++) {
        const index = layout.index[position];
        if (
          !options.selected.has(index) &&
          !Number.isFinite(model.highlights?.[index])
        ) continue;
        ctx.fillRect(
          this.plotLeft + position * layout.slot,
          layout.top,
          Math.max(1, layout.slot),
          layout.plotH,
        );
      }
    } else if (layout.mode === "row") {
      for (let position = 0; position < layout.count; position++) {
        const index = layout.index[position];
        if (
          !options.selected.has(index) &&
          !Number.isFinite(model.highlights?.[index])
        ) continue;
        ctx.fillRect(
          this.plotLeft,
          layout.top + position * layout.slot,
          layout.plotW,
          layout.slot,
        );
      }
    } else if (
      layout.mode === "point" &&
      layout.pointX &&
      layout.pointY
    ) {
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 2;
      for (let position = 0; position < layout.count; position++) {
        const index = layout.index[position];
        if (
          !options.selected.has(index) &&
          !Number.isFinite(model.highlights?.[index])
        ) continue;
        ctx.beginPath();
        ctx.arc(
          this.plotLeft + layout.pointX[position],
          layout.pointY[position],
          options.markerSize + 3,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
    } else if (
      layout.mode === "sector" &&
      layout.sectorStart &&
      layout.sectorEnd &&
      layout.centerX !== undefined &&
      layout.centerY !== undefined &&
      layout.innerRadius !== undefined &&
      layout.outerRadius !== undefined
    ) {
      for (let position = 0; position < layout.count; position++) {
        const index = layout.index[position];
        if (
          !options.selected.has(index) &&
          !Number.isFinite(model.highlights?.[index])
        ) continue;
        ctx.beginPath();
        ctx.arc(
          layout.centerX,
          layout.centerY,
          layout.outerRadius,
          layout.sectorStart[position],
          layout.sectorEnd[position],
        );
        if (layout.innerRadius > 0) {
          ctx.arc(
            layout.centerX,
            layout.centerY,
            layout.innerRadius,
            layout.sectorEnd[position],
            layout.sectorStart[position],
            true,
          );
        } else {
          ctx.lineTo(layout.centerX, layout.centerY);
        }
        ctx.closePath();
        ctx.fill();
      }
    } else if (layout.mode === "none" && layout.count > 0) {
      const index = layout.index[0];
      if (options.selected.has(index) || Number.isFinite(model.highlights?.[index])) {
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 2;
        ctx.strokeRect(
          this.plotLeft + 2,
          this.topInset + 2,
          Math.max(1, this.width - this.plotLeft - this.plotRight - 4),
          Math.max(1, this.height - this.topInset - this.plotBottom - 4),
        );
      }
    }

    ctx.restore();
  }

  private hasRequiredFields(model: Model, type: VisualType): boolean {
    if (type === "histogram") return model.values.length > 0;
    if (type === "scatter") return Boolean(model.xValues && model.yValues);
    if (type === "map") return Boolean(model.latitude && model.longitude);
    if (type === "bullet") return Boolean(model.category && model.targetValues);
    if (type === "kpi" || type === "gauge") return true;
    return Boolean(model.category);
  }

  private hasRenderableData(model: Model, type: VisualType): boolean {
    if (type === "scatter") {
      return this.hasCoordinatePair(model.xValues, model.yValues, model.rowCount);
    }
    if (type === "map") {
      return this.hasCoordinatePair(model.longitude, model.latitude, model.rowCount);
    }
    return model.values.some(Number.isFinite);
  }

  private hasCoordinatePair(
    horizontal: Float64Array | null,
    vertical: Float64Array | null,
    count: number,
  ): boolean {
    if (!horizontal || !vertical) return false;
    for (let i = 0; i < Math.min(count, horizontal.length, vertical.length); i++) {
      if (Number.isFinite(horizontal[i]) && Number.isFinite(vertical[i])) return true;
    }
    return false;
  }

  private drawGuide(
    model: Model | null,
    options: CanvasVisualOptions,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const option = getVisualOption(options.type);
    if (!options.showFieldGuide || !options.showInfo) return this.drawPreview(options);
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
    ctx.fillText(title, this.width / 2, this.height / 2 - 26, this.width - 24);
    ctx.fillStyle = options.foreground;
    ctx.font = `${options.fontSize}px ${options.fontFamily}`;
    ctx.fillText(required, this.width / 2, this.height / 2 + 2, this.width - 24);
    ctx.globalAlpha = 0.72;
    ctx.fillText(missing, this.width / 2, this.height / 2 + 26, this.width - 24);
    ctx.globalAlpha = 1;
    return { layout: this.emptyLayout(), drawn: 0 };
  }

  private drawPreview(options: CanvasVisualOptions): { layout: CanvasVisualLayout; drawn: number } {
    const ctx = this.ctx;
    const left = Math.max(12, Math.min(this.plotLeft, this.width * 0.15));
    const width = Math.max(16, this.width - left * 2);
    const top = this.topInset + 8;
    const height = Math.max(16, this.height - top - 28);
    const bottom = top + height;
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    const muted = options.foreground;
    ctx.save();
    ctx.strokeStyle = muted;
    ctx.fillStyle = options.fill;
    ctx.lineWidth = Math.max(1, options.lineWidth);
    ctx.globalAlpha = 0.22;

    switch (options.type) {
      case "column":
      case "bar":
      case "histogram": {
        const horizontal = options.type === "bar";
        const count = 6;
        const gap = Math.max(3, width * 0.018);
        const slot = horizontal ? height / count : width / count;
        const thickness = Math.max(3, slot - gap);
        for (let i = 0; i < count; i++) {
          const ratio = [0.46, 0.72, 0.54, 0.88, 0.62, 0.78][i];
          if (horizontal) {
            ctx.fillRect(left, top + i * slot + gap / 2, width * ratio, thickness);
          } else {
            const barHeight = height * ratio;
            ctx.fillRect(left + i * slot + gap / 2, bottom - barHeight, thickness, barHeight);
          }
        }
        break;
      }
      case "line":
      case "area":
      case "pareto": {
        const points = [0.72, 0.42, 0.58, 0.25, 0.44, 0.18];
        ctx.beginPath();
        points.forEach((value, i) => {
          const x = left + (i * width) / (points.length - 1);
          const y = top + value * height;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        if (options.type === "area") {
          ctx.lineTo(left + width, bottom);
          ctx.lineTo(left, bottom);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.stroke();
        }
        break;
      }
      case "pie":
      case "donut": {
        const radius = Math.max(8, Math.min(width, height) * 0.36);
        let angle = -Math.PI / 2;
        for (let i = 0; i < 5; i++) {
          const next = angle + (Math.PI * 2 * [0.3, 0.24, 0.2, 0.16, 0.1][i]);
          ctx.beginPath();
          ctx.arc(centerX, centerY, radius, angle, next);
          if (options.type === "donut") {
            ctx.arc(centerX, centerY, radius * 0.56, next, angle, true);
          } else {
            ctx.lineTo(centerX, centerY);
          }
          ctx.closePath();
          ctx.fillStyle = this.paletteColor(i, options);
          ctx.fill();
          angle = next;
        }
        break;
      }
      case "scatter":
      case "map":
        for (let i = 0; i < 16; i++) {
          const x = left + (((i * 37) % 97) / 100) * width;
          const y = top + (((i * 61) % 89) / 100) * height;
          ctx.beginPath();
          ctx.arc(x, y, Math.max(2, options.markerSize), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      case "gauge":
        ctx.lineWidth = Math.max(6, height * 0.08);
        ctx.beginPath();
        ctx.arc(centerX, bottom - height * 0.08, Math.min(width * 0.36, height * 0.76), Math.PI, Math.PI * 2);
        ctx.stroke();
        break;
      case "kpi":
        ctx.strokeRect(left + width * 0.18, top + height * 0.2, width * 0.64, height * 0.6);
        ctx.fillRect(centerX - width * 0.16, centerY - 5, width * 0.32, 10);
        break;
      case "radar": {
        const radius = Math.max(8, Math.min(width, height) * 0.38);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = -Math.PI / 2 + (i * Math.PI * 2) / 6;
          const pointX = centerX + Math.cos(angle) * radius * [0.8, 0.55, 0.75, 0.48, 0.68, 0.62][i];
          const pointY = centerY + Math.sin(angle) * radius * [0.8, 0.55, 0.75, 0.48, 0.68, 0.62][i];
          if (i === 0) ctx.moveTo(pointX, pointY);
          else ctx.lineTo(pointX, pointY);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "heatmap":
        for (let row = 0; row < 4; row++) {
          for (let column = 0; column < 8; column++) {
            ctx.fillStyle = this.colorMix(options.fill, options.gradientEnd, column / 7);
            ctx.fillRect(left + column * width / 8 + 1, top + row * height / 4 + 1, width / 8 - 2, height / 4 - 2);
          }
        }
        break;
      case "funnel":
        for (let row = 0; row < 5; row++) {
          const barWidth = width * (0.92 - row * 0.15);
          ctx.fillRect(centerX - barWidth / 2, top + row * height / 5 + 2, barWidth, height / 5 - 4);
        }
        break;
      case "waterfall":
        for (let i = 0; i < 6; i++) {
          const barHeight = height * [0.34, 0.24, 0.4, 0.2, 0.32, 0.27][i];
          ctx.fillRect(left + i * width / 6 + 2, bottom - barHeight - (i % 2) * height * 0.12, width / 6 - 4, barHeight);
        }
        break;
      case "treemap":
        for (let i = 0, x = left; i < 5; i++) {
          const cellWidth = width * [0.31, 0.24, 0.18, 0.15, 0.12][i];
          ctx.fillStyle = this.paletteColor(i, options);
          ctx.fillRect(x + 1, top + 1, cellWidth - 2, height - 2);
          x += cellWidth;
        }
        break;
      case "bullet":
        for (let i = 0; i < 4; i++) {
          const y = top + (i + 0.5) * height / 4;
          ctx.fillRect(left, y - 5, width * (0.4 + i * 0.1), 10);
          ctx.beginPath();
          ctx.moveTo(left + width * (0.66 + (i % 2) * 0.1), y - 9);
          ctx.lineTo(left + width * (0.66 + (i % 2) * 0.1), y + 9);
          ctx.stroke();
        }
        break;
      case "table":
      case "matrix":
      case "ranking":
        for (let row = 0; row < 5; row++) {
          const y = top + row * height / 5;
          ctx.fillRect(left, y + 2, width * (row === 0 ? 0.95 : 0.72 + (row % 2) * 0.12), Math.max(2, height / 5 - 5));
          if (options.tableGrid) {
            ctx.beginPath();
            ctx.moveTo(left, y + height / 5);
            ctx.lineTo(left + width, y + height / 5);
            ctx.stroke();
          }
        }
        break;
      default:
        ctx.fillRect(left + width * 0.12, top + height * 0.2, width * 0.76, height * 0.6);
    }

    ctx.restore();
    if (options.showInfo) {
      ctx.fillStyle = options.foreground;
      ctx.globalAlpha = 0.58;
      ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
      ctx.textAlign = "center";
      ctx.fillText("Prévia ilustrativa — sem dados", this.width / 2, this.height - 10);
      ctx.globalAlpha = 1;
    }
    return { layout: this.emptyLayout(), drawn: 0 };
  }

  private drawBars(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
    horizontal: boolean,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const availableLength = horizontal ? plotHeight : plotWidth;
    const buckets = Math.max(
      1,
      Math.min(MAX_DRAWN_POINTS, Math.floor(availableLength / Math.max(3, options.fontSize * 1.5))),
    );
    const reduced = this.reduce(model.values, buckets);
    const { min, max } = minMax(reduced.values, reduced.count);
    const base = horizontal
      ? this.valueX(0, min, max, plotWidth)
      : this.topInset + (plotHeight * max) / (max - min);
    const slot = horizontal ? plotHeight / reduced.count : plotWidth / reduced.count;
    const size = Math.max(1, Math.min(
      slot,
      (slot - Math.max(0, options.barSpacing)) * Math.max(20, Math.min(100, options.barWidth)) / 100,
    ));
    const progress = this.progress(options);
    const stagger = reduced.count <= 1 ? 0 : Math.min(0.03, 0.65 / reduced.count);
    const growthSpan = 1 - stagger * Math.max(0, reduced.count - 1);
    const progressForBar = (index: number): number => {
      if (!options.animation) return 1;
      const local = Math.max(0, Math.min(1, (progress - index * stagger) / growthSpan));
      return 1 - Math.pow(1 - local, 3);
    };
    this.drawGrid(options, min, max, plotWidth, plotHeight, horizontal);
    this.setPaint(options, horizontal);
    const ctx = this.ctx;
    const highlights = model.highlights;
    const hasHighlights = options.hasHighlights;
    const hasSelection = options.selected.size > 0;
    ctx.globalAlpha = hasHighlights || hasSelection ? 0.2 : 1;
    ctx.beginPath();
    for (let i = 0; i < reduced.count; i++) {
      const value = reduced.values[i];
      if (!Number.isFinite(value)) continue;
      const barProgress = progressForBar(i);
      if (barProgress <= 0) continue;
      const x = horizontal ? this.valueX(value, min, max, plotWidth) : this.plotLeft + i * slot + (slot - size) / 2;
      const y = horizontal ? this.topInset + i * slot + (slot - size) / 2 : this.valueY(value, min, max, plotHeight);
      const extent = Math.max(1, Math.abs((horizontal ? x : y) - base) * barProgress);
      if (horizontal) {
        this.addBarPath(value < 0 ? base - extent : base, y, extent, size, options.cornerRadius);
      } else {
        this.addBarPath(x, value < 0 ? base : base - extent, size, extent, options.cornerRadius);
      }
    }
    ctx.fill();
    ctx.globalAlpha = 1;
    if (hasHighlights || hasSelection) {
      ctx.fillStyle = options.useThemeColors
        ? options.themeColorForKey(`${model.measureName || "Default"} (destaque)`)
        : options.gradientEnd;
      const addOverlayBar = (indexInReduced: number, value: number): void => {
        const x = horizontal
          ? this.valueX(value, min, max, plotWidth)
          : this.plotLeft + indexInReduced * slot + (slot - size) / 2;
        const y = horizontal
          ? this.topInset + indexInReduced * slot + (slot - size) / 2
          : this.valueY(value, min, max, plotHeight);
        const extent = Math.max(1, Math.abs((horizontal ? x : y) - base) * progressForBar(indexInReduced));
        if (horizontal) this.addBarPath(value < 0 ? base - extent : base, y, extent, size, options.cornerRadius);
        else this.addBarPath(x, value < 0 ? base : base - extent, size, extent, options.cornerRadius);
      };
      ctx.beginPath();
      for (let i = 0; i < reduced.count; i++) {
        const index = reduced.index[i];
        const localSelected = options.selected.has(index);
        const highlightedValue = highlights?.[index];
        if (!localSelected && !Number.isFinite(highlightedValue)) continue;
        const value = Number.isFinite(highlightedValue) ? highlightedValue : reduced.values[i];
        if (progressForBar(i) > 0) addOverlayBar(i, value);
      }
      const currentSelectionAlpha = options.selected.size > 0 || hasHighlights
        ? options.selectionProgress
        : 1;
      ctx.globalAlpha = hasSelection && currentSelectionAlpha < 1 ? currentSelectionAlpha : 1;
      ctx.fill();
      ctx.globalAlpha = 1;
      if (options.previousSelected.size > 0) {
        ctx.beginPath();
        for (let i = 0; i < reduced.count; i++) {
          const index = reduced.index[i];
          if (
            !options.previousSelected.has(index) ||
            options.selected.has(index) ||
            Number.isFinite(highlights?.[index]) ||
            progressForBar(i) <= 0
          ) continue;
          addOverlayBar(i, reduced.values[i]);
        }
        ctx.globalAlpha = 1 - options.selectionProgress;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    if (options.dataLabels && reduced.count <= 40 && slot >= (horizontal ? 18 : 32)) {
      for (let i = 0; i < reduced.count; i++) {
        const value = reduced.values[i];
        if (!Number.isFinite(value) || progressForBar(i) < 0.85) continue;
        const endpoint = horizontal ? this.valueX(value, min, max, plotWidth) : this.valueY(value, min, max, plotHeight);
        const x = horizontal ? endpoint : this.plotLeft + i * slot + slot / 2;
        const y = horizontal ? this.topInset + i * slot + slot / 2 : endpoint;
        let labelX = x;
        let labelY = y;
        let align: CanvasTextAlign = "center";
        if (horizontal) {
          const rightOfBar = value >= 0;
          if (options.dataLabelPosition === "center") {
            labelX = (base + endpoint) / 2;
          } else if (options.dataLabelPosition === "insideEnd") {
            labelX = endpoint + (rightOfBar ? -5 : 5);
            align = rightOfBar ? "right" : "left";
          } else {
            labelX = endpoint + (rightOfBar ? 5 : -5);
            align = rightOfBar ? "left" : "right";
          }
        } else if (options.dataLabelPosition === "center") {
          labelY = (base + endpoint) / 2;
        } else if (options.dataLabelPosition === "insideEnd") {
          labelY = endpoint + (value >= 0 ? 8 : -8);
        } else {
          labelY = endpoint + (value >= 0 ? -8 : 8);
        }
        this.drawDataLabel(options.formatDataLabel(value), labelX, labelY, options, align);
      }
    }
    this.drawCategoryLabels(model, options, reduced.index, reduced.count, slot, horizontal);
    return {
      layout: {
        ...this.emptyLayout(),
        mode: horizontal ? "row" : "category",
        left: this.plotLeft,
        top: this.topInset,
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
    const lineValues = options.hasHighlights && model.highlights ? model.highlights : model.values;
    const filteredByHighlight = lineValues !== model.values;
    const reduced = this.reduce(lineValues, Math.max(1, Math.floor(plotWidth / 2)));
    const { min, max } = minMax(reduced.values, reduced.count);
    const count = Math.max(1, Math.ceil(reduced.count * this.progress(options)));
    const ctx = this.ctx;
    this.drawGrid(options, min, max, plotWidth, plotHeight, false);
    this.setPaint(options, false);
    ctx.lineWidth = options.lineWidth;
    ctx.strokeStyle = filteredByHighlight
      ? options.useThemeColors
        ? options.themeColorForKey(`${model.measureName || "Default"} (destaque)`)
        : options.gradientEnd
      : options.fill;
    ctx.globalAlpha = (options.lineOpacity ?? 100) / 100;
    ctx.beginPath();
    let hasLinePoint = false;
    for (let i = 0; i < count; i++) {
      const value = reduced.values[i];
      if (!Number.isFinite(value)) {
        hasLinePoint = false;
        continue;
      }
      const x = this.plotLeft + (reduced.count <= 1 ? plotWidth / 2 : (i * plotWidth) / (reduced.count - 1));
      const y = this.valueY(value, min, max, plotHeight);
      if (!hasLinePoint) { ctx.moveTo(x, y); hasLinePoint = true; }
      else ctx.lineTo(x, y);
    }
    if (area && hasLinePoint) {
      ctx.lineTo(this.plotLeft + ((count - 1) * plotWidth) / Math.max(1, reduced.count - 1), this.topInset + plotHeight);
      ctx.lineTo(this.plotLeft, this.topInset + plotHeight);
      ctx.closePath();
      ctx.globalAlpha = filteredByHighlight ? 0.2 : 0.35;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    this.setLineStyle(options.lineStyle);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    if (options.showMarkers) {
      ctx.fillStyle = filteredByHighlight ? ctx.strokeStyle : options.fill;
      for (let i = 0; i < count; i++) {
        const value = reduced.values[i];
        if (!Number.isFinite(value)) continue;
        const x = this.plotLeft + (reduced.count <= 1 ? plotWidth / 2 : (i * plotWidth) / (reduced.count - 1));
        const y = this.valueY(value, min, max, plotHeight);
        this.drawPoint(x, y, options, reduced.index[i], false, undefined, 1);
      }
    }
    if (options.selected.size > 0) {
      ctx.fillStyle = options.gradientEnd;
      ctx.globalAlpha = options.selectionProgress;
      for (let i = 0; i < count; i++) {
        if (!options.selected.has(reduced.index[i])) continue;
        const value = reduced.values[i];
        if (!Number.isFinite(value)) continue;
        const x = this.plotLeft + (reduced.count <= 1 ? plotWidth / 2 : (i * plotWidth) / (reduced.count - 1));
        const y = this.valueY(value, min, max, plotHeight);
        ctx.beginPath();
        ctx.arc(x, y, options.markerSize + 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (options.dataLabels && reduced.count <= 12 && plotWidth / reduced.count >= 36) {
      for (let i = 0; i < count; i++) {
        const value = reduced.values[i];
        if (!Number.isFinite(value)) continue;
        const x = this.plotLeft + (reduced.count <= 1 ? plotWidth / 2 : (i * plotWidth) / (reduced.count - 1));
        const y = this.valueY(value, min, max, plotHeight) + (options.dataLabelPosition === "center" ? 0 : options.dataLabelPosition === "insideEnd" ? 8 : -8);
        this.drawDataLabel(options.formatDataLabel(value), x, y, options);
      }
    }
    this.drawCategoryLabels(model, options, reduced.index, reduced.count, plotWidth / reduced.count, false);
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "category",
        left: this.plotLeft,
        top: this.topInset,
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
    const top = this.topInset + (plotHeight - cellHeight) / 2;
    const ctx = this.ctx;
    for (let i = 0; i < reduced.count; i++) {
      const value = reduced.values[i];
      if (!Number.isFinite(value)) continue;
      const itemProgress = this.itemProgress(options, i, reduced.count);
      if (itemProgress <= 0) continue;
      const ratio = Math.max(0, Math.min(1, (value - min) / (max - min)));
      ctx.globalAlpha = itemProgress;
      ctx.fillStyle = this.colorMix(options.fill, options.gradientEnd, ratio);
      ctx.fillRect(this.plotLeft + i * cellWidth + 1, top, Math.max(1, cellWidth - 2), cellHeight);
      ctx.globalAlpha = 1;
      if (itemProgress >= 0.9 && options.dataLabels && reduced.count <= 30 && cellWidth >= 48) {
        this.drawDataLabel(
          options.formatDataLabel(value),
          this.plotLeft + i * cellWidth + cellWidth / 2,
          top + cellHeight / 2,
          options,
          "center",
          cellWidth - 4,
        );
      }
    }
    this.drawCategoryLabels(model, options, reduced.index, reduced.count, cellWidth, false);
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "category",
        left: this.plotLeft,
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

  private drawWktGeometries(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
  ): { layout: CanvasVisualLayout; drawn: number } {
    this.drawWorldGrid(options, plotWidth, plotHeight);
    const ctx = this.ctx;
    let drawn = 0;
    let invalid = 0;
    const project = (point: WktPoint): [number, number] => [
      this.plotLeft + ((point.x + 180) / 360) * plotWidth,
      this.topInset + ((90 - point.y) / 180) * plotHeight,
    ];
    const tracePoints = (points: WktPoint[], close: boolean): void => {
      if (points.length === 0) return;
      ctx.beginPath();
      points.forEach((point, index) => {
        const [x, y] = project(point);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      if (close) ctx.closePath();
    };
    const trace = (geometry: WktGeometry): void => {
      if (geometry.type === "Point") {
        const [x, y] = project(geometry.coordinates);
        this.drawPoint(x, y, options, drawn, options.hasHighlights, null, this.progress(options));
      } else if (geometry.type === "MultiPoint") {
        geometry.coordinates.forEach((point) => {
          const [x, y] = project(point);
          this.drawPoint(x, y, options, drawn, options.hasHighlights, null, this.progress(options));
        });
      } else if (geometry.type === "LineString") {
        tracePoints(geometry.coordinates, false);
        ctx.stroke();
      } else if (geometry.type === "MultiLineString") {
        geometry.coordinates.forEach((line) => {
          tracePoints(line, false);
          ctx.stroke();
        });
      } else if (geometry.type === "Polygon") {
        geometry.coordinates.forEach((ring, ringIndex) => {
          tracePoints(ring, true);
          if (ringIndex === 0) ctx.fill();
          ctx.stroke();
        });
      } else if (geometry.type === "MultiPolygon") {
        geometry.coordinates.forEach((polygon) => {
          polygon.forEach((ring, ringIndex) => {
            tracePoints(ring, true);
            if (ringIndex === 0) ctx.fill();
            ctx.stroke();
          });
        });
      } else if (geometry.type === "GeometryCollection") {
        geometry.geometries.forEach((nested) => trace(nested));
      }
    };
    ctx.strokeStyle = options.borderColor;
    ctx.lineWidth = Math.max(1, options.borderWidth);
    ctx.fillStyle = options.fill;
    ctx.globalAlpha = 0.72;
    for (let index = 0; index < model.rowCount; index++) {
      const result = parseWkt(model.wktValues?.[index]);
      if (!result.geometry) {
        invalid++;
        continue;
      }
      trace(result.geometry);
      drawn++;
    }
    ctx.globalAlpha = 1;
    if (options.showInfo) {
      ctx.fillStyle = options.foreground;
      ctx.textAlign = "right";
      ctx.globalAlpha = 0.7;
      ctx.fillText(
        invalid > 0 ? `${drawn} geometrias válidas • ${invalid} inválidas` : `${drawn} geometrias WKT`,
        this.width - this.plotRight,
        this.height - 10,
      );
      ctx.globalAlpha = 1;
    }
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "point",
        left: this.plotLeft,
        top: this.topInset,
        plotW: plotWidth,
        plotH: plotHeight,
        count: drawn,
        slot: 1,
        index: Int32Array.from(Array.from({ length: drawn }, (_, index) => index)),
        total: model.rowCount,
        reduced: drawn < model.rowCount,
      },
      drawn,
    };
  }

  private drawPoints(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
    map: boolean,
  ): { layout: CanvasVisualLayout; drawn: number } {
    if (map && model.wkt && model.wktValues) {
      return this.drawWktGeometries(model, options, plotWidth, plotHeight);
    }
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
    const progress = this.progress(options);
    let drawn = 0;
    const hasHighlights = options.hasHighlights;

    if (map) {
      this.drawWorldGrid(options, plotWidth, plotHeight);
    } else {
      const xRange = minMax(horizontalValues, horizontalValues.length);
      const yRange = minMax(verticalValues, verticalValues.length);
      this.drawGrid(options, yRange.min, yRange.max, plotWidth, plotHeight, false);
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = options.foreground;
      if (options.showCategoryLabels) {
        ctx.textAlign = "center";
        ctx.fillText("Eixo X", this.plotLeft + plotWidth / 2, this.height - 8);
        ctx.save();
        ctx.translate(12, this.topInset + plotHeight / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText("Eixo Y", 0, 0);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < count; i++) {
        const index = indices[i];
        const x = horizontalValues[index];
        const y = verticalValues[index];
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
        const itemProgress = this.itemProgress(options, i, count);
        if (itemProgress <= 0) continue;
        xPositions[i] = ((x - xRange.min) / (xRange.max - xRange.min)) * plotWidth;
        yPositions[i] = this.topInset + ((yRange.max - y) / (yRange.max - yRange.min)) * plotHeight;
        this.drawPoint(
          this.plotLeft + xPositions[i],
          yPositions[i],
          options,
          index,
          hasHighlights,
          model.highlights?.[index],
          itemProgress,
        );
        if (itemProgress >= 0.9 && options.dataLabels && count <= 12 && Number.isFinite(model.values[index])) {
          this.drawDataLabel(options.formatDataLabel(y), this.plotLeft + xPositions[i] + 5, yPositions[i] - 5, options, "left");
        }
        drawn++;
      }
    }

    if (map) {
      for (let i = 0; i < count; i++) {
        const index = indices[i];
        const longitude = horizontalValues[index];
        const latitude = verticalValues[index];
        if (!Number.isFinite(longitude) || !Number.isFinite(latitude) || longitude < -180 || longitude > 180 || latitude < -90 || latitude > 90) continue;
        const itemProgress = this.itemProgress(options, i, count);
        if (itemProgress <= 0) continue;
        xPositions[i] = ((longitude + 180) / 360) * plotWidth;
        yPositions[i] = this.topInset + ((90 - latitude) / 180) * plotHeight;
        this.drawPoint(
          this.plotLeft + xPositions[i],
          yPositions[i],
          options,
          index,
          hasHighlights,
          model.highlights?.[index],
          itemProgress,
        );
        if (itemProgress >= 0.9 && options.dataLabels && count <= 12 && Number.isFinite(model.values[index])) {
          this.drawDataLabel(
            options.formatDataLabel(model.values[index]),
            this.plotLeft + xPositions[i] + 5,
            yPositions[i] - 5,
            options,
            "left",
          );
        }
        drawn++;
      }
      if (options.showInfo) {
        ctx.globalAlpha = 0.65;
        ctx.fillStyle = options.foreground;
        ctx.textAlign = "right";
        ctx.fillText("Pontos por coordenadas • sem mapa de ruas", this.width - this.plotRight, this.height - 10);
        if (count < model.rowCount) {
          ctx.textAlign = "left";
          ctx.fillText(`${count} de ${model.rowCount} pontos exibidos`, this.plotLeft, this.height - 10);
        }
        ctx.globalAlpha = 1;
      }
    }

    return {
      layout: {
        ...this.emptyLayout(),
        mode: "point",
        left: this.plotLeft,
        top: this.topInset,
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
    const progress = this.progress(options);
    ctx.textAlign = "center";
    ctx.fillStyle = options.foreground;
    ctx.globalAlpha = 0.72 * progress;
    ctx.font = `${options.fontSize}px ${options.fontFamily}`;
    ctx.fillText(model.measureName || "Indicador", this.width / 2, this.height / 2 - 24);
    ctx.globalAlpha = 1;
    ctx.fillStyle = options.fill;
    const valueFontSize = Math.min(56, Math.max(16, this.height * 0.24));
    ctx.font = `600 ${valueFontSize}px ${options.fontFamily}`;
    ctx.globalAlpha = progress;
    ctx.fillText(options.formatValue(value * progress), this.width / 2, this.height / 2 + 18);
    ctx.globalAlpha = 1;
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
    this.tableHeaderVisible = options.tableShowHeader && this.height >= 76;
    const headerHeight = this.tableHeaderVisible ? this.rowHeight : 0;
    const visibleRows = Math.max(
      1,
      Math.floor((this.height - this.topInset - this.plotBottom - headerHeight) / this.rowHeight),
    );
    const matrixRows = options.type === "matrix" ? this.buildMatrixRows(model, options) : null;
    const sortedIndices = matrixRows ? null : this.getTableSortIndices(model, options);
    const totalRows = matrixRows?.length ?? model.rowCount;
    this.tableOffset = Math.max(0, Math.min(this.tableOffset, totalRows - visibleRows));
    const count = Math.max(0, Math.min(visibleRows, totalRows - this.tableOffset));
    const indices = new Int32Array(count);
    const matrixRowKinds = matrixRows ? new Uint8Array(count) : undefined;
    const matrixGroupKeys = matrixRows ? new Array<string>(count) : undefined;
    const hasHighlights = options.hasHighlights;
    const tableLeft = Math.min(10, this.width * 0.04);
    const tableRight = Math.min(10, this.width * 0.04);
    const plotWidth = Math.max(1, this.width - tableLeft - tableRight);
    const categoryWidth = plotWidth * Math.max(30, Math.min(80, options.tableCategoryWidth)) / 100;
    const headerTop = this.topInset;
    const rowsTop = this.topInset + headerHeight;
    if (this.tableHeaderVisible) {
      ctx.fillStyle = options.tableHeaderBackground;
      ctx.globalAlpha = 1;
      ctx.fillRect(tableLeft, headerTop, plotWidth, this.rowHeight);
      ctx.fillStyle = options.tableHeaderTextColor;
      ctx.font = `600 ${Math.min(options.tableHeaderFontSize, this.rowHeight * 0.62)}px ${options.fontFamily}`;
      if (options.showCategoryLabels) {
        ctx.textAlign = "left";
        const categoryHeader = options.tableCategoryHeader.trim() ||
          (options.type === "matrix" ? "Categoria / Subcategoria" : "Categoria");
        ctx.fillText(
          this.fitText(categoryHeader, Math.max(1, categoryWidth - 16)),
          tableLeft + 8,
          headerTop + this.rowHeight / 2,
        );
      }
      if (options.tableShowValues) {
        ctx.textAlign = "right";
        const valueHeader = options.tableValueHeader.trim() || model.measureName || "Valor";
        ctx.fillText(
          this.fitText(
            options.type === "ranking" && options.tableShowRank ? `Posição / ${valueHeader}` : valueHeader,
            Math.max(1, plotWidth - categoryWidth - 16),
          ),
          this.width - tableRight - 8,
          headerTop + this.rowHeight / 2,
        );
      }
    }

    for (let row = 0; row < count; row++) {
      const position = this.tableOffset + row;
      const matrixRow = matrixRows?.[position];
      const index = matrixRow?.index ?? sortedIndices?.[position] ?? position;
      indices[row] = index;
      if (matrixRowKinds && matrixGroupKeys && matrixRow) {
        matrixRowKinds[row] = matrixRow.isGroup && options.tableShowSubcategories ? 1 : 0;
        matrixGroupKeys[row] = matrixRow.groupKey;
      }
      const y = rowsTop + row * this.rowHeight;
      const isGroup = matrixRow?.isGroup ?? false;
      const isHighlighted = Number.isFinite(model.highlights?.[index]);
      const isSelected = options.selected.has(index) || isHighlighted;
      ctx.fillStyle = isGroup
        ? options.tableGroupBackground
        : options.rowAlternation && row % 2 === 1
          ? options.tableAlternateRowBackground
          : options.tableRowBackground;
      ctx.fillRect(tableLeft, y, plotWidth, this.rowHeight);
      if (isSelected || (options.rowAlternation && row % 2 === 1)) {
        ctx.globalAlpha = isSelected
          ? 0.16 * options.selectionProgress
          : 0;
        ctx.fillStyle = isSelected ? options.gradientEnd : options.foreground;
        ctx.fillRect(tableLeft, y, plotWidth, this.rowHeight);
        ctx.globalAlpha = 1;
      }
      const category = matrixRow?.category ?? this.categoryLabel(model, index);
      const subcategory = matrixRow?.subcategory ??
        (options.type === "matrix" && model.subcategory
          ? String(model.subcategory.values[index] ?? "")
          : "");
      ctx.globalAlpha = hasHighlights && !isHighlighted
        ? 1 - 0.7 * options.selectionProgress
        : 1;
      ctx.fillStyle = options.foreground;
      ctx.textAlign = "left";
      const rankPrefix = options.type === "ranking" && options.tableShowRank
        ? `${position + 1}. `
        : "";
      const label = matrixRow
        ? matrixRow.isGroup
          ? `${options.tableShowSubcategories ? `${this.matrixCollapsed.has(matrixRow.groupKey) ? "▸" : "▾"}  ` : ""}${category}`
          : `${" ".repeat(Math.max(0, Math.floor((options.tableHierarchyIndent ?? 16) / 4) * matrixRow.depth))}${category}`
        : `${rankPrefix}${subcategory ? `${category}  ›  ${subcategory}` : category}`;
      if (options.showCategoryLabels) {
        ctx.fillStyle = isGroup
          ? options.tableGroupTextColor
          : matrixRow && !matrixRow.isGroup
            ? options.tableSubcategoryTextColor
            : options.tableCategoryTextColor;
        ctx.font = `${isGroup ? "600 " : ""}${Math.min(
          isGroup ? (options.tableTotalFontSize ?? options.tableCategoryFontSize) : matrixRow ? options.tableSubcategoryFontSize : options.tableCategoryFontSize,
          this.rowHeight * 0.62,
        )}px ${options.fontFamily}`;
        ctx.fillText(
          this.fitText(label, Math.max(1, categoryWidth - 16)),
          tableLeft + 8,
          y + this.rowHeight / 2,
        );
      }
      if (options.tableShowValues) {
        ctx.fillStyle = isGroup ? options.tableGroupTextColor : options.tableCategoryTextColor;
        ctx.font = `${isGroup ? "600 " : ""}${Math.min(options.tableCategoryFontSize, this.rowHeight * 0.62)}px ${options.fontFamily}`;
        ctx.textAlign = "right";
        const value = matrixRow?.value ?? model.values[index];
        const showGroupValue = !isGroup || options.tableShowGroupTotals;
        ctx.fillText(
          this.fitText(showGroupValue && Number.isFinite(value) ? options.formatValue(value) : "", Math.max(1, plotWidth - categoryWidth - 16)),
          this.width - tableRight - 8,
          y + this.rowHeight / 2,
        );
      }
      ctx.globalAlpha = 1;
      if (options.tableGrid) {
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = options.tableGridColor;
        ctx.beginPath();
        ctx.moveTo(tableLeft, y + this.rowHeight);
        ctx.lineTo(this.width - tableRight, y + this.rowHeight);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    if (options.tableShowVerticalGrid && options.tableShowValues) {
      ctx.strokeStyle = options.tableGridColor;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      const divider = tableLeft + categoryWidth;
      ctx.moveTo(divider, headerTop);
      ctx.lineTo(divider, rowsTop + count * this.rowHeight);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (options.showInfo && totalRows > visibleRows) {
      ctx.textAlign = "right";
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = options.foreground;
      ctx.fillText(
        `${this.tableOffset + 1}–${this.tableOffset + count} de ${totalRows} • role para navegar`,
        this.width - tableRight,
        this.height - 10,
      );
      ctx.globalAlpha = 1;
    }
    if (totalRows > visibleRows) {
      const trackX = this.width - tableRight - 3;
      const trackY = rowsTop;
      const trackHeight = count * this.rowHeight;
      const thumbHeight = Math.max(18, trackHeight * (visibleRows / totalRows));
      const scrollRange = Math.max(1, totalRows - visibleRows);
      const thumbY = trackY + (this.tableOffset / scrollRange) * Math.max(0, trackHeight - thumbHeight);
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = options.foreground;
      ctx.fillRect(trackX, trackY, 2, trackHeight);
      ctx.globalAlpha = 0.62;
      ctx.fillRect(trackX - 1, thumbY, 4, thumbHeight);
      ctx.globalAlpha = 1;
    }
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "row",
        left: tableLeft,
        top: rowsTop,
        plotW: plotWidth,
        plotH: count * this.rowHeight,
        count,
        slot: this.rowHeight,
        index: indices,
        total: totalRows,
        reduced: count < totalRows,
        matrixRowKinds,
        matrixGroupKeys,
      },
      drawn: count,
    };
  }

  private getTableSortIndices(model: Model, options: CanvasVisualOptions): Int32Array {
    const sortBy = options.tableSortBy === "auto"
      ? options.type === "ranking" ? "value" : "category"
      : options.tableSortBy;
    const descending = options.tableSortOrder === "descending" ||
      (options.tableSortOrder === "auto" && options.type === "ranking");
    const sortKey = `${sortBy}:${descending}`;
    if (
      this.tableSortIndices &&
      this.tableSortSource === model.values &&
      this.tableSortCategory === model.category &&
      this.tableSortKey === sortKey
    ) {
      return this.tableSortIndices;
    }
    const indices = Array.from({ length: model.rowCount }, (_, index) => index);
    const direction = descending ? -1 : 1;
    indices.sort((leftIndex, rightIndex) => {
      if (sortBy === "value") {
        const leftValue = model.values[leftIndex];
        const rightValue = model.values[rightIndex];
        const leftFinite = Number.isFinite(leftValue);
        const rightFinite = Number.isFinite(rightValue);
        if (leftFinite !== rightFinite) return leftFinite ? -1 : 1;
        if (leftFinite && leftValue !== rightValue) {
          return (leftValue < rightValue ? -1 : 1) * direction;
        }
      } else {
        const comparison = String(model.category?.values[leftIndex] ?? "").localeCompare(
          String(model.category?.values[rightIndex] ?? ""),
        );
        if (comparison !== 0) return comparison * direction;
      }
      return leftIndex - rightIndex;
    });
    this.tableSortSource = model.values;
    this.tableSortCategory = model.category;
    this.tableSortKey = sortKey;
    this.tableSortIndices = Int32Array.from(indices);
    return this.tableSortIndices;
  }

  private buildMatrixRows(model: Model, options: CanvasVisualOptions): MatrixTableRow[] {
    const levels = model.hierarchyLevels.length > 0
      ? model.hierarchyLevels
      : model.category ? [model.category] : [];
    if (levels.length === 0) {
      this.matrixGroupKeys.clear();
      return Array.from(this.getTableSortIndices(model, options), (index) => ({
        index,
        category: String(model.category?.values[index] ?? ""),
        subcategory: "",
        value: model.values[index],
        groupKey: "",
        isGroup: false,
        depth: 0,
      }));
    }
    interface HierarchyNode {
      key: string;
      label: string;
      depth: number;
      indices: number[];
      value: number;
      children: Map<string, HierarchyNode>;
      firstIndex: number;
    }
    const root = new Map<string, HierarchyNode>();
    for (let index = 0; index < model.rowCount; index++) {
      let parent = root;
      let parentKey = "";
      for (let depth = 0; depth < levels.length; depth++) {
        const raw = levels[depth].values[index];
        const label = String(raw ?? "");
        parentKey = `${parentKey}/${depth}:${typeof raw}:${label}`;
        let node = parent.get(parentKey);
        if (!node) {
          node = {
            key: parentKey,
            label,
            depth,
            indices: [],
            value: 0,
            children: new Map(),
            firstIndex: index,
          };
          parent.set(parentKey, node);
        }
        node.indices.push(index);
        if (Number.isFinite(model.values[index])) node.value += model.values[index];
        parent = node.children;
      }
    }
    const currentKeys = new Set<string>();
    const descending = options.tableSortOrder === "descending";
    const direction = descending ? -1 : 1;
    const compareNodes = (left: HierarchyNode, right: HierarchyNode): number => {
      if (options.tableSortBy === "value") {
        if (left.value !== right.value) return (left.value < right.value ? -1 : 1) * direction;
      }
      return left.label.localeCompare(right.label) * direction;
    };
    const rows: MatrixTableRow[] = [];
    const walk = (nodes: Map<string, HierarchyNode>, depth: number): void => {
      const sorted = Array.from(nodes.values()).sort(compareNodes);
      for (const node of sorted) {
        currentKeys.add(node.key);
        const isLeaf = depth === levels.length - 1;
        rows.push({
          index: node.firstIndex,
          category: node.label,
          subcategory: "",
          value: node.value,
          groupKey: node.key,
          isGroup: !isLeaf,
          depth: node.depth,
        });
        if (!options.tableShowSubcategories) continue;
        if (!isLeaf && options.tableShowSubcategories && !this.matrixCollapsed.has(node.key)) {
          walk(node.children, depth + 1);
        }
        if (isLeaf && !options.tableShowSubcategories) {
          continue;
        }
      }
    };
    walk(root, 0);
    if (options.tableShowGrandTotals) {
      let grandTotal = 0;
      for (let index = 0; index < model.rowCount; index++) {
        if (Number.isFinite(model.values[index])) grandTotal += model.values[index];
      }
      rows.push({
        index: 0,
        category: options.tableGrandTotalText?.trim() || "Total",
        subcategory: "",
        value: grandTotal,
        groupKey: "__grand_total__",
        isGroup: true,
        depth: 0,
      });
    }
    this.matrixGroupKeys = currentKeys;
    this.matrixCollapsed.forEach((key) => {
      if (!currentKeys.has(key)) this.matrixCollapsed.delete(key);
    });
    this.matrixExpanded = this.matrixCollapsed.size === 0;
    return rows;
  }

  private drawHistogram(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const histogram = calculateHistogram(model.values, Math.max(1, Math.min(20, Math.floor(plotWidth / 42))));
    if (histogram.sampleCount === 0) {
      return options.showFieldGuide ? this.drawGuide(model, options) : this.drawPreview(options);
    }
    let max = 1;
    for (const count of histogram.counts) max = Math.max(max, count);
    const slot = plotWidth / histogram.counts.length;
    const barWidth = Math.max(1, slot * 0.82);
    this.drawGrid(options, 0, max, plotWidth, plotHeight, false);
    this.setPaint(options, false);
    const ctx = this.ctx;
    for (let i = 0; i < histogram.counts.length; i++) {
      const progress = this.itemProgress(options, i, histogram.counts.length);
      if (progress <= 0) continue;
      const barHeight = (histogram.counts[i] / max) * plotHeight * progress;
      ctx.globalAlpha = progress;
      this.addBarPath(
        this.plotLeft + i * slot + (slot - barWidth) / 2,
        this.topInset + plotHeight - barHeight,
        barWidth,
        barHeight,
        options.cornerRadius,
      );
      ctx.fill();
      ctx.beginPath();
      ctx.globalAlpha = 1;
    }
    if (options.dataLabels) {
      histogram.counts.forEach((count, i) => {
        if (this.itemProgress(options, i, histogram.counts.length) < 0.9) return;
        const x = this.plotLeft + i * slot + slot / 2;
        const y = this.topInset + plotHeight - (count / max) * plotHeight;
        this.drawDataLabel(String(count), x, y - 8, options);
      });
    }
    if (options.showCategoryLabels && slot >= 48) {
      ctx.fillStyle = options.foreground;
      ctx.globalAlpha = 0.8;
      ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
      ctx.textAlign = "center";
      for (let i = 0; i < histogram.counts.length; i++) {
        ctx.fillText(
          `${options.formatValue(histogram.edges[i])}–${options.formatValue(histogram.edges[i + 1])}`,
          this.plotLeft + i * slot + slot / 2,
          this.height - 10,
          slot - 2,
        );
      }
      ctx.globalAlpha = 1;
    }
    return { layout: this.emptyLayout(), drawn: histogram.counts.length };
  }

  private drawFunnel(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
    plotHeight: number,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const count = Math.max(1, Math.min(model.rowCount, Math.floor(plotHeight / 24) || 1));
    const rowHeight = Math.max(1, plotHeight / count);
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
      const value = Number.isFinite(model.values[index]) ? Math.max(0, model.values[index]) : 0;
      if (!Number.isFinite(value) || value <= 0) continue;
      const progress = this.itemProgress(options, row, count);
      if (progress <= 0) continue;
      const width = Math.max(1, (plotWidth * value) / max * progress);
      const x = this.plotLeft + (plotWidth - width) / 2;
      const y = this.topInset + row * rowHeight;
      ctx.fillStyle = options.fill;
      ctx.globalAlpha = progress * (0.9 - (row / Math.max(1, count)) * 0.3);
      ctx.fillRect(x, y + (rowHeight - Math.max(1, rowHeight - 3)) / 2, width, Math.max(1, rowHeight - 3));
      ctx.globalAlpha = 1;
      if (progress >= 0.9 && rowHeight >= 23 && (options.showCategoryLabels || options.dataLabels)) {
        const category = options.showCategoryLabels ? String(model.category?.values[index] ?? "") : "";
        const valueLabel = options.dataLabels ? ` ${options.formatDataLabel(model.values[index])}` : "";
        const label = `${category}${valueLabel}`;
        this.drawDataLabel(label.slice(0, 28), this.width / 2, y + rowHeight / 2, options);
      }
    }
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "row",
        left: this.plotLeft,
        top: this.topInset,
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
      const x = this.plotLeft + i * slot + (slot - barWidth) / 2;
      const progress = this.itemProgress(options, i, count);
      if (progress <= 0) continue;
      const animatedY = y1 + (y2 - y1) * progress;
      ctx.fillStyle = delta < 0 ? options.gradientEnd : options.fill;
      ctx.globalAlpha = progress;
      ctx.fillRect(x, Math.min(y1, animatedY), barWidth, Math.max(1, Math.abs(animatedY - y1)));
      ctx.globalAlpha = 1;
      if (progress >= 0.9 && options.showCategoryLabels && count <= 20) {
        ctx.fillStyle = options.foreground;
        ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
        ctx.textAlign = "center";
        ctx.fillText(String(model.category?.values[i] ?? "").slice(0, 9), x + barWidth / 2, this.height - 10);
      }
      if (progress >= 0.9 && options.dataLabels && count <= 24 && slot >= 24) {
        this.drawDataLabel(options.formatDataLabel(delta), x + barWidth / 2, Math.min(y1, y2) - 8, options);
      }
    }
    if (options.showInfo && count < model.rowCount) {
      ctx.fillStyle = options.foreground;
      ctx.textAlign = "right";
      ctx.globalAlpha = 0.7;
      ctx.fillText(`${count} de ${model.rowCount} etapas exibidas`, this.width - this.plotRight, this.height - 10);
      ctx.globalAlpha = 1;
    }
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "category",
        left: this.plotLeft,
        top: this.topInset,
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
    let cumulative = 0;
    const points = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const value = shown[i];
      const x = this.plotLeft + i * slot + (slot - barWidth) / 2;
      const y = this.valueY(value, min, Math.max(axisMax, max), plotHeight);
      const progress = this.itemProgress(options, i, count);
      if (progress > 0) {
        const base = this.topInset + plotHeight;
        const height = Math.max(1, (base - y) * progress);
        ctx.globalAlpha = progress;
        ctx.fillRect(x, base - height, barWidth, height);
      }
      cumulative += value;
      points[i] = this.topInset + plotHeight - (cumulative / total) * plotHeight;
    }
    ctx.strokeStyle = options.gradientEnd;
    ctx.lineWidth = options.lineWidth;
    ctx.beginPath();
    const lineCount = Math.max(1, Math.ceil(count * this.progress(options)));
    for (let i = 0; i < lineCount; i++) {
      const x = this.plotLeft + (i * plotWidth) / Math.max(1, count - 1);
      if (i === 0) ctx.moveTo(x, points[i]);
      else ctx.lineTo(x, points[i]);
    }
    ctx.globalAlpha = this.progress(options);
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (options.dataLabels && count <= 24 && slot >= 32) {
      for (let i = 0; i < count; i++) {
        if (this.itemProgress(options, i, count) < 0.9) continue;
        const x = this.plotLeft + i * slot + slot / 2;
        const y = this.valueY(shown[i], min, Math.max(axisMax, max), plotHeight);
        this.drawDataLabel(options.formatDataLabel(shown[i]), x, y - 8, options);
      }
    }
    if (options.showCategoryLabels && count <= 20) {
      ctx.fillStyle = options.foreground;
      ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
      ctx.textAlign = "center";
      for (let i = 0; i < count; i++) {
        ctx.fillText(
          String(model.category?.values[indices[i]] ?? "").slice(0, 9),
          this.plotLeft + i * slot + slot / 2,
          this.height - 10,
        );
      }
    }
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "category",
        left: this.plotLeft,
        top: this.topInset,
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
    pie = false,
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
    const hasLegend = options.showLegend && this.width >= 320;
    const legendOnLeft = options.pieLegendPosition === "left";
    const centerX = hasLegend ? this.width * (legendOnLeft ? 0.68 : 0.32) : this.width / 2;
    const centerY = (this.height + this.topInset) / 2;
    const outerRadius = Math.max(12, Math.min(
      hasLegend ? this.width * 0.26 : this.width * 0.38,
      (this.height - this.topInset - this.plotBottom) * 0.42,
    ));
    const innerRadius = pie ? 0 : outerRadius * Math.max(30, Math.min(80, options.pieHoleSize)) / 100;
    const ctx = this.ctx;
    const progress = this.progress(options);
    const sweepEnd = -Math.PI / 2 + progress * Math.PI * 2;
    let angle = -Math.PI / 2;
    for (let i = 0; i < count; i++) {
      const index = sorted[i];
      const value = Number.isFinite(model.values[index]) ? Math.max(0, model.values[index]) : 0;
      const nextAngle = angle + (value / total) * Math.PI * 2;
      indices[i] = index;
      starts[i] = angle;
      ends[i] = nextAngle;
      const categoryLabel = this.categoryLabel(model, index).slice(0, 18);
      const percentLabel = `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format((value / total) * 100)}%`;
      const valueLabel = options.formatDataLabel(value);
      const selectedLabel = options.dataLabels
        ? options.pieLabelMode === "category"
          ? categoryLabel
          : options.pieLabelMode === "value"
            ? valueLabel
            : options.pieLabelMode === "percent"
              ? percentLabel
              : options.pieLabelMode === "categoryPercent"
                ? `${categoryLabel} ${percentLabel}`
                : `${categoryLabel} ${valueLabel}`
        : options.showCategoryLabels ? categoryLabel : "";
      const visibleEnd = Math.min(nextAngle, sweepEnd);
      if (visibleEnd > angle) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, outerRadius, angle, visibleEnd);
        if (!pie) ctx.arc(centerX, centerY, innerRadius, visibleEnd, angle, true);
        else ctx.lineTo(centerX, centerY);
        ctx.closePath();
        ctx.fillStyle = this.paletteColor(index, options, model);
        ctx.fill();
      }
      if (
        visibleEnd >= nextAngle &&
        selectedLabel &&
        nextAngle - angle > 0.32
      ) {
        const labelAngle = (angle + nextAngle) / 2;
        ctx.fillStyle = options.foreground;
        ctx.textAlign = "center";
        ctx.font = `${Math.max(11, options.fontSize)}px ${options.fontFamily}`;
        this.drawDataLabel(
          selectedLabel,
          centerX + Math.cos(labelAngle) * (innerRadius + (outerRadius - innerRadius) * 0.52),
          centerY + Math.sin(labelAngle) * (innerRadius + (outerRadius - innerRadius) * 0.52),
          options,
        );
      }
      angle = nextAngle;
    }
    if (!pie && progress >= 1) {
      ctx.fillStyle = options.foreground;
      ctx.textAlign = "center";
      ctx.font = `600 ${Math.max(12, options.fontSize)}px ${options.fontFamily}`;
      ctx.fillText("Total", centerX, centerY - 9);
      ctx.font = `${Math.max(11, options.fontSize)}px ${options.fontFamily}`;
      ctx.fillText(this.fitText(options.formatDataLabel(total), innerRadius * 1.65), centerX, centerY + 9);
    }
    if (hasLegend) {
      const legendX = legendOnLeft ? this.plotLeft + 8 : centerX + outerRadius + 18;
      const legendWidth = legendOnLeft
        ? Math.max(1, centerX - outerRadius - legendX - 10)
        : Math.max(1, this.width - legendX - this.plotRight);
      const legendRowHeight = Math.max(24, options.pieLegendFontSize + 12);
      const legendCount = Math.min(count, Math.max(3, Math.floor((this.height - this.topInset - this.plotBottom) / legendRowHeight)));
      ctx.font = `${options.pieLegendFontSize}px ${options.fontFamily}`;
      ctx.textAlign = "left";
      ctx.globalAlpha = progress;
      for (let i = 0; i < legendCount; i++) {
        const index = indices[i];
        const y = centerY - ((legendCount - 1) * legendRowHeight) / 2 + i * legendRowHeight;
        ctx.fillStyle = this.paletteColor(index, options, model);
        ctx.fillRect(legendX, y - 5, 10, 10);
        ctx.fillStyle = options.pieLegendColor;
        const value = Number.isFinite(model.values[index]) ? Math.max(0, model.values[index]) : 0;
        const label = options.dataLabels
          ? options.pieLabelMode === "category"
            ? this.categoryLabel(model, index)
            : options.pieLabelMode === "value"
              ? options.formatDataLabel(value)
              : options.pieLabelMode === "percent"
                ? `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format((value / total) * 100)}%`
                : options.pieLabelMode === "categoryPercent"
                  ? `${this.categoryLabel(model, index)} ${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format((value / total) * 100)}%`
                  : `${this.categoryLabel(model, index)} ${options.formatDataLabel(value)}`
          : this.categoryLabel(model, index);
        this.drawDataLabel(label, legendX + 16, y, options, "left", legendWidth - 16);
      }
      ctx.globalAlpha = 1;
    }
    if (options.showInfo && count < model.rowCount) {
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
    let x = this.plotLeft;
    const ctx = this.ctx;
    for (let i = 0; i < count; i++) {
      const index = sorted[i];
      const value = Number.isFinite(model.values[index]) ? Math.max(0, model.values[index]) : 0;
      const width = Math.max(0, (value / total) * plotWidth);
      indices[i] = index;
      xPositions[i] = x + width / 2 - this.plotLeft;
      yPositions[i] = this.topInset + plotHeight / 2;
      const progress = this.itemProgress(options, i, count);
      if (progress > 0) {
        const shownWidth = width * progress;
        ctx.globalAlpha = progress;
        ctx.fillStyle = this.paletteColor(index, options, model);
        ctx.fillRect(
          x + (width - shownWidth) / 2 + 1,
          this.topInset + 1,
          Math.max(1, shownWidth - 2),
          Math.max(1, plotHeight - 2),
        );
        ctx.globalAlpha = 1;
      }
      if (progress >= 0.9 && width > 54 && (options.showCategoryLabels || options.dataLabels)) {
        const category = options.showCategoryLabels ? String(model.category?.values[index] ?? "") : "";
        const valueLabel = options.dataLabels ? options.formatDataLabel(value) : "";
        this.drawDataLabel(
          `${category || valueLabel}`.slice(0, 12),
          x + width / 2,
          this.topInset + plotHeight / 2,
          options,
        );
      }
      x += width;
    }
    if (options.showInfo && count < model.rowCount) {
      ctx.fillStyle = options.foreground;
      ctx.textAlign = "right";
      ctx.globalAlpha = 0.65;
      ctx.fillText(`${count} maiores de ${model.rowCount} categorias`, this.width - this.plotRight, this.height - 10);
      ctx.globalAlpha = 1;
    }
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "point",
        left: this.plotLeft,
        top: this.topInset,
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
    const progress = this.progress(options);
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
    ctx.arc(cx, cy, radius, Math.PI, Math.PI + ratio * progress * Math.PI);
    ctx.stroke();
    ctx.fillStyle = options.foreground;
    ctx.textAlign = "center";
    ctx.font = `600 ${Math.max(20, options.fontSize * 2.4)}px ${options.fontFamily}`;
    ctx.globalAlpha = progress;
    ctx.fillText(options.formatValue(options.gaugeMin + (value - options.gaugeMin) * progress), cx, cy - radius * 0.22);
    ctx.font = `${options.fontSize}px ${options.fontFamily}`;
    ctx.fillText(`${options.formatValue(options.gaugeMin)} — ${options.formatValue(options.gaugeMax)}`, cx, cy + 10);
    ctx.globalAlpha = 1;
    return { layout: this.emptyLayout(), drawn: 1 };
  }

  private drawBullet(
    model: Model,
    options: CanvasVisualOptions,
    plotWidth: number,
  ): { layout: CanvasVisualLayout; drawn: number } {
    const targets = model.targetValues;
    if (!targets) return this.drawGuide(model, options);
    const visibleRows = Math.max(1, Math.floor((this.height - this.topInset - this.plotBottom) / this.rowHeight));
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
      const y = this.topInset + row * this.rowHeight + 7;
      const barWidth = (Math.max(0, model.values[index]) / max) * (plotWidth - 80);
      const targetX = this.plotLeft + (Math.max(0, targets[index]) / max) * (plotWidth - 80);
      const progress = this.itemProgress(options, row, count);
      if (progress <= 0) continue;
      ctx.fillStyle = options.fill;
      ctx.globalAlpha = 0.28 * progress;
      ctx.fillRect(this.plotLeft, y, plotWidth - 80, 14);
      ctx.globalAlpha = progress;
      ctx.fillRect(this.plotLeft, y, barWidth * progress, 14);
      ctx.strokeStyle = options.foreground;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(targetX, y - 3);
      ctx.lineTo(targetX, y + 17);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = options.foreground;
      ctx.font = `${Math.max(9, options.fontSize - 1)}px ${options.fontFamily}`;
      ctx.textAlign = "left";
      if (progress >= 0.9 && options.showCategoryLabels) ctx.fillText(String(model.category?.values[index] ?? ""), 4, y + 7);
      ctx.textAlign = "right";
      if (progress >= 0.9 && options.dataLabels) {
        this.drawDataLabel(
          options.formatDataLabel(model.values[index]),
          this.width - this.plotRight,
          y + 7,
          options,
          "right",
        );
      }
    }
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "row",
        left: 0,
        top: this.topInset,
        plotW: this.width,
        plotH: count * this.rowHeight,
        count,
        slot: this.rowHeight,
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
    const cx = this.plotLeft + plotWidth / 2;
    const cy = this.topInset + plotHeight / 2;
    const radius = Math.max(8, Math.min(plotWidth, plotHeight) * 0.42);
    const xPositions = new Float32Array(count);
    const yPositions = new Float32Array(count);
    const ctx = this.ctx;
    const progress = this.progress(options);
    ctx.strokeStyle = options.foreground;
    ctx.globalAlpha = options.showGrid && (options.horizontalGrid || options.verticalGrid) ? 0.18 : 0;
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
      const r = (Math.max(0, value - min) / (max - min)) * radius * progress;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      xPositions[i] = x - this.plotLeft;
      yPositions[i] = y;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = options.fill;
    ctx.globalAlpha = 0.22;
    ctx.fill();
    ctx.globalAlpha = progress;
    ctx.strokeStyle = options.fill;
    ctx.lineWidth = options.lineWidth;
    ctx.stroke();
    for (let i = 0; i < count; i++) {
      const pointProgress = this.itemProgress(options, i, count);
      if (pointProgress <= 0) continue;
      ctx.fillStyle = options.fill;
      ctx.globalAlpha = pointProgress;
      ctx.beginPath();
      ctx.arc(
        xPositions[i] + this.plotLeft,
        yPositions[i],
        options.markerSize * pointProgress,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.globalAlpha = 1;
      if (pointProgress >= 0.9 && (options.showCategoryLabels || options.dataLabels) && count <= 12) {
        const index = indices[i];
        const category = options.showCategoryLabels
          ? String(model.category?.values[index] ?? "").slice(0, 9)
          : "";
        const value = options.dataLabels ? options.formatDataLabel(values[i]) : "";
        this.drawDataLabel(
          `${category}${category && value ? " " : ""}${value}`,
          xPositions[i] + this.plotLeft,
          yPositions[i] - 10,
          options,
        );
      }
    }
    return {
      layout: {
        ...this.emptyLayout(),
        mode: "point",
        left: this.plotLeft,
        top: this.topInset,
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

  private paletteColor(index: number, options: CanvasVisualOptions, model?: Model): string {
    if (options.useThemeColors) {
      const key = model?.category
        ? String(model.category.values[index] ?? "")
        : String(index);
      return options.themeColorForKey(key);
    }
    if (!options.useThemeColors) {
      return this.colorMix(options.fill, options.gradientEnd, (index % 8) / 7);
    }
    const colors = ["#2f6fed", "#e76f51", "#2a9d8f", "#e9c46a", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316"];
    return colors[index % colors.length];
  }

  private formatAxisValue(value: number): string {
    const absolute = Math.abs(value);
    const compact = (divisor: number, suffix: string): string =>
      `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(value / divisor)} ${suffix}`;
    if (absolute >= 1_000_000_000) return compact(1_000_000_000, "bi");
    if (absolute >= 1_000_000) return compact(1_000_000, "mi");
    if (absolute >= 10_000) return compact(1_000, "mil");
    return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(value);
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
    ctx.fillStyle = options.axisLabelColor;
    const showXValues = options.showXAxis && options.showXAxisValues;
    const showYValues = options.showYAxis && options.showYAxisValues;
    const showXTitle = options.showXAxis && options.showXAxisTitle;
    const showYTitle = options.showYAxis && options.showYAxisTitle;
    if (options.showGrid && (options.horizontalGrid || options.verticalGrid)) {
      ctx.globalAlpha = 0.14;
      ctx.beginPath();
      for (let tick = 0; tick <= 4; tick++) {
        if (options.verticalGrid) {
          const x = this.plotLeft + (plotWidth * tick) / 4;
          ctx.moveTo(x, this.topInset);
          ctx.lineTo(x, this.topInset + plotHeight);
        }
        if (options.horizontalGrid) {
          const y = this.topInset + (plotHeight * tick) / 4;
          ctx.moveTo(this.plotLeft, y);
          ctx.lineTo(this.plotLeft + plotWidth, y);
        }
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 0.75;
    ctx.font = `${options.axisLabelItalic ? "italic " : ""}${options.axisLabelBold ? "700 " : ""}${options.axisLabelFontSize}px ${options.fontFamily}`;
    ctx.textAlign = horizontal ? "center" : "right";
    const compact = this.width < 250 || this.height < 130;
    if (options.showValueLabels && !compact) {
      for (let tick = 0; tick <= 4; tick++) {
        const value = min + ((max - min) * tick) / 4;
        const maxLabelWidth = horizontal ? Math.max(1, plotWidth / 4) : Math.max(1, this.plotLeft - 12);
        const text = this.fitText(this.formatAxisValue(value), maxLabelWidth);
        if (horizontal) {
          if (!showXValues) continue;
          const halfLabelWidth = ctx.measureText(text).width / 2;
          const position = this.plotLeft + (plotWidth * tick) / 4;
          const boundedPosition = Math.max(
            this.plotLeft + halfLabelWidth,
            Math.min(this.plotLeft + plotWidth - halfLabelWidth, position),
          );
          ctx.fillText(text, boundedPosition, this.height - (options.xAxisTitle.trim() ? 20 : 10));
        } else {
          if (!showYValues) continue;
          ctx.fillText(text, Math.max(1, this.plotLeft - 8), this.topInset + plotHeight - (plotHeight * tick) / 4);
        }
      }
    }
    if (showXTitle && options.xAxisTitle.trim()) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = options.axisLabelColor;
      ctx.font = `${options.axisTitleItalic ? "italic " : ""}${options.axisTitleBold ? "700 " : "400 "}${options.axisTitleFontSize}px ${options.fontFamily}`;
      ctx.textAlign = "center";
      ctx.fillText(
        this.fitText(options.xAxisTitle.trim(), Math.max(1, plotWidth)),
        this.plotLeft + plotWidth / 2,
        this.height - options.axisTitleFontSize / 2 - 2,
      );
    }
    if (showYTitle && options.yAxisTitle.trim()) {
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.fillStyle = options.axisLabelColor;
      ctx.font = `${options.axisTitleItalic ? "italic " : ""}${options.axisTitleBold ? "700 " : "400 "}${options.axisTitleFontSize}px ${options.fontFamily}`;
      ctx.textAlign = "center";
      ctx.translate(Math.max(8, options.axisTitleFontSize), this.topInset + plotHeight / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(
        this.fitText(options.yAxisTitle.trim(), Math.max(1, plotHeight)),
        0,
        0,
      );
      ctx.restore();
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
    if (
      !options.showCategoryLabels ||
      (!options.showXAxis && !horizontal) ||
      (!options.showYAxis && horizontal) ||
      (!options.showXAxisValues && !horizontal) ||
      (!options.showYAxisValues && horizontal) ||
      !model.category ||
      (horizontal && slot < 14) ||
      this.height < 90
    ) return;
    const step = Math.max(1, Math.ceil((this.categoryLabelRotation === 0 ? 70 : 36) / slot));
    const maxChars = horizontal
      ? Math.max(2, Math.min(24, Math.floor((this.plotLeft - 12) / Math.max(1, options.axisLabelFontSize * 0.58))))
      : Math.max(2, Math.min(24, Math.floor(slot / Math.max(1, options.axisLabelFontSize * 0.58))));
    ctx.fillStyle = options.axisLabelColor;
    ctx.globalAlpha = 0.8;
    ctx.font = `${options.axisLabelItalic ? "italic " : ""}${options.axisLabelBold ? "700 " : ""}${options.axisLabelFontSize}px ${options.fontFamily}`;
    for (let i = 0; i < count; i += step) {
      const label = this.categoryLabel(model, indices[i]);
      if (horizontal) {
        ctx.textAlign = "right";
        const truncated = label.length > maxChars ? `${label.slice(0, maxChars - 1)}…` : label;
        ctx.fillText(truncated, this.plotLeft - 8, this.topInset + i * slot + slot / 2);
      } else {
        ctx.textAlign = "center";
        const available = Math.max(this.categoryLabelRotation > 0 ? 52 : 1, slot * step);
        const y = this.categoryLabelRotation > 0
          ? this.height - this.plotBottom + options.axisLabelFontSize
          : this.height - (options.xAxisTitle.trim() ? 20 : 10);
        const x = this.plotLeft + i * slot + slot / 2;
        if (this.categoryLabelRotation > 0) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate((this.categoryLabelRotation * Math.PI) / 180);
          ctx.fillText(this.fitText(label, available), 0, 0);
          ctx.restore();
          continue;
        }
        ctx.fillText(
          this.fitText(label, available),
          x,
          y,
        );
      }
    }
    ctx.globalAlpha = 1;
  }

  private fitText(text: string, maxWidth: number): string {
    const ctx = this.ctx;
    if (maxWidth <= 0 || !text) return "";
    if (ctx.measureText(text).width <= maxWidth) return text;
    let shortened = text;
    while (shortened.length > 1 && ctx.measureText(`${shortened}…`).width > maxWidth) {
      shortened = shortened.slice(0, -1);
    }
    return ctx.measureText(`${shortened}…`).width <= maxWidth ? `${shortened}…` : "";
  }

  private categoryLabel(model: Model, index: number): string {
    const levels = model.categoryLevels.length > 0
      ? model.categoryLevels
      : model.category ? [model.category] : [];
    return levels.map((column) => {
      const value = column.values[index];
      if (column.source.type?.dateTime) {
        const date = value instanceof Date
          ? value
          : typeof value === "number" || typeof value === "string"
            ? new Date(value)
            : null;
        if (date && Number.isFinite(date.getTime())) {
          const month = new Intl.DateTimeFormat("pt-BR", { month: "short" })
            .format(date)
            .replace(/\.$/, "");
          return `${month}/${String(date.getFullYear()).slice(-2)}`;
        }
      }
      return String(value ?? "");
    }).filter(Boolean).join(" ");
  }

  private drawDataLabel(
    text: string,
    x: number,
    y: number,
    options: CanvasVisualOptions,
    align: CanvasTextAlign = "center",
    maxWidth?: number,
  ): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = Math.max(0.1, Math.min(1, (options.dataLabelOpacity ?? 100) / 100));
    ctx.font = `${options.dataLabelItalic ? "italic " : ""}${options.dataLabelBold ? "700 " : "400 "}${options.dataLabelFontSize}px ${options.fontFamily}`;
    ctx.textBaseline = "middle";
    const measuredWidth = ctx.measureText(text).width;
    const textMaxWidth = Math.max(1, Math.min(maxWidth ?? measuredWidth, this.width - 8));
    const labelWidth = Math.min(measuredWidth, textMaxWidth);
    const leftBound = 4;
    const rightBound = Math.max(leftBound, this.width - 4);
    let boundedX = x;
    let boundedAlign = align;
    if (boundedAlign === "left" && boundedX + labelWidth > rightBound) {
      boundedX = rightBound;
      boundedAlign = "right";
    } else if (boundedAlign === "right" && boundedX - labelWidth < leftBound) {
      boundedX = leftBound;
      boundedAlign = "left";
    } else if (boundedAlign === "center") {
      boundedX = Math.max(
        leftBound + labelWidth / 2,
        Math.min(rightBound - labelWidth / 2, boundedX),
      );
    }
    const availableWidth = boundedAlign === "left"
      ? rightBound - boundedX
      : boundedAlign === "right"
        ? boundedX - leftBound
        : Math.min(boundedX - leftBound, rightBound - boundedX) * 2;
    const boundedMaxWidth = Math.max(1, Math.min(textMaxWidth, availableWidth));
    const fittedText = this.fitText(text, boundedMaxWidth);
    if (!fittedText) {
      ctx.restore();
      return;
    }
    const boundedLabelWidth = ctx.measureText(fittedText).width;
    ctx.textAlign = boundedAlign;
    if (options.dataLabelShowBackground) {
      const padding = 3;
      const left = boundedAlign === "right"
        ? boundedX - boundedLabelWidth - padding
        : boundedAlign === "center"
          ? boundedX - boundedLabelWidth / 2 - padding
          : boundedX - padding;
      ctx.fillStyle = options.dataLabelBackground;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, (options.dataLabelBackgroundOpacity ?? 100) / 100));
      ctx.fillRect(left, y - options.dataLabelFontSize / 2 - 2, boundedLabelWidth + padding * 2, options.dataLabelFontSize + 4);
      ctx.restore();
    }
    ctx.fillStyle = options.dataLabelColor;
    ctx.translate(boundedX, y);
    ctx.rotate(((options.dataLabelRotation ?? 0) * Math.PI) / 180);
    ctx.textAlign = boundedAlign;
    ctx.fillText(fittedText, 0, 0);
    if (options.dataLabelUnderline) {
      ctx.strokeStyle = options.dataLabelColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-boundedLabelWidth / 2, options.dataLabelFontSize / 2);
      ctx.lineTo(boundedLabelWidth / 2, options.dataLabelFontSize / 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawWorldGrid(options: CanvasVisualOptions, plotWidth: number, plotHeight: number): void {
    const ctx = this.ctx;
    ctx.strokeStyle = options.foreground;
    ctx.fillStyle = options.foreground;
    ctx.globalAlpha = 0.12;
    ctx.lineWidth = 1;
    if (options.showGrid && (options.horizontalGrid || options.verticalGrid)) {
      for (let longitude = -150; longitude <= 150; longitude += 30) {
        if (!options.verticalGrid) break;
        const x = this.plotLeft + ((longitude + 180) / 360) * plotWidth;
        ctx.beginPath();
        ctx.moveTo(x, this.topInset);
        ctx.lineTo(x, this.topInset + plotHeight);
        ctx.stroke();
      }
      for (let latitude = -60; latitude <= 60; latitude += 30) {
        if (!options.horizontalGrid) break;
        const y = this.topInset + ((90 - latitude) / 180) * plotHeight;
        ctx.beginPath();
        ctx.moveTo(this.plotLeft, y);
        ctx.lineTo(this.plotLeft + plotWidth, y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 0.15;
    for (const shape of LAND_SHAPES) {
      ctx.beginPath();
      shape.forEach(([longitude, latitude], i) => {
        const x = this.plotLeft + ((longitude + 180) / 360) * plotWidth;
        const y = this.topInset + ((90 - latitude) / 180) * plotHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  private drawPoint(
    x: number,
    y: number,
    options: CanvasVisualOptions,
    index: number,
    hasHighlights: boolean,
    highlightedValue?: number,
    itemProgress = 1,
  ): void {
    const ctx = this.ctx;
    const isHighlighted = hasHighlights && Number.isFinite(highlightedValue);
    const isSelected = options.selected.has(index) || isHighlighted;
    ctx.globalAlpha = itemProgress * (hasHighlights
      ? isHighlighted ? 0.12 + 0.83 * options.selectionProgress : 0.12
      : options.selected.size > 0 ? isSelected ? options.selectionProgress : 0.16 : 0.78);
    ctx.fillStyle = isSelected ? options.gradientEnd : options.fill;
    ctx.globalAlpha *= (options.markerOpacity ?? 100) / 100;
    const radius = isSelected ? 5 : options.type === "map" ? 4 : Math.max(2, options.markerSize);
    ctx.beginPath();
    const shape = options.markerShape ?? "circle";
    if (shape === "square") {
      ctx.rect(x - radius, y - radius, radius * 2, radius * 2);
    } else if (shape === "diamond") {
      ctx.moveTo(x, y - radius);
      ctx.lineTo(x + radius, y);
      ctx.lineTo(x, y + radius);
      ctx.lineTo(x - radius, y);
      ctx.closePath();
    } else if (shape === "triangle") {
      ctx.moveTo(x, y - radius);
      ctx.lineTo(x + radius, y + radius);
      ctx.lineTo(x - radius, y + radius);
      ctx.closePath();
    } else if (shape === "cross") {
      ctx.moveTo(x - radius, y);
      ctx.lineTo(x + radius, y);
      ctx.moveTo(x, y - radius);
      ctx.lineTo(x, y + radius);
    } else {
      ctx.arc(x, y, radius, 0, Math.PI * 2);
    }
    if (shape === "cross") {
      ctx.strokeStyle = options.borderColor;
      ctx.lineWidth = options.markerBorderWidth ?? 1;
      ctx.stroke();
    } else {
      ctx.fill();
      if ((options.markerBorderWidth ?? 0) > 0) {
        ctx.strokeStyle = options.borderColor;
        ctx.lineWidth = options.markerBorderWidth ?? 1;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  private setPaint(options: CanvasVisualOptions, horizontal: boolean): void {
    const ctx = this.ctx;
    if (options.gradient) {
      ctx.fillStyle = horizontal
        ? ctx.createLinearGradient(this.plotLeft, 0, this.width - this.plotRight, 0)
        : ctx.createLinearGradient(0, this.topInset, 0, this.height - this.plotBottom);
      const gradient = ctx.fillStyle as CanvasGradient;
      gradient.addColorStop(0, options.fill);
      gradient.addColorStop(1, options.gradientEnd);
    } else {
      ctx.fillStyle = options.fill;
    }
    ctx.strokeStyle = options.fill;
  }

  private addBarPath(x: number, y: number, width: number, height: number, radius: number): void {
    if (radius > 0 && typeof this.ctx.roundRect === "function") {
      this.ctx.roundRect(x, y, width, height, Math.min(radius, Math.abs(height) / 2, Math.abs(width) / 2));
    } else {
      this.ctx.rect(x, y, width, height);
    }
  }

  private setLineStyle(style: string): void {
    this.ctx.setLineDash(style === "dashed" ? [6, 4] : style === "dotted" ? [2, 4] : []);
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
    return options.animation ? Math.max(0, Math.min(1, options.progress)) : 1;
  }

  private itemProgress(options: CanvasVisualOptions, index: number, count: number): number {
    if (!options.animation) return 1;
    if (count <= 1) return this.progress(options);
    const stagger = 0.82;
    const itemStart = (index / count) * stagger;
    const itemDuration = 1 - stagger;
    const local = Math.max(0, Math.min(1, (this.progress(options) - itemStart) / itemDuration));
    return 1 - Math.pow(1 - local, 3);
  }

  private valueX(value: number, min: number, max: number, plotWidth: number): number {
    return this.plotLeft + ((value - min) / (max - min)) * plotWidth;
  }

  private valueY(value: number, min: number, max: number, plotHeight: number): number {
    return this.topInset + ((max - value) / (max - min)) * plotHeight;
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

  private clear(background: string, transparent: boolean): void {
    this.ctx.globalAlpha = 1;
    if (transparent) {
      this.ctx.clearRect(0, 0, this.width, this.height);
      return;
    }
    this.ctx.fillStyle = background;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawGenericLegend(model: Model, options: CanvasVisualOptions): void {
    const labels = new Set<string>();
    for (let index = 0; index < Math.min(model.rowCount, 40); index++) {
      labels.add(this.categoryLabel(model, index));
    }
    if (labels.size === 0) return;
    const items = Array.from(labels).filter(Boolean);
    const ctx = this.ctx;
    const position = options.legendPosition ?? "right";
    const fontSize = options.legendFontSize ?? 12;
    const itemSize = options.legendItemSize ?? 12;
    const columns = Math.max(1, options.legendColumns ?? 1);
    ctx.save();
    ctx.fillStyle = options.legendTextColor ?? "#000000";
    ctx.font = `${fontSize}px ${options.fontFamily}`;
    ctx.textBaseline = "middle";
    ctx.globalAlpha = (options.legendBackgroundOpacity ?? 100) / 100;
    const rowCount = Math.ceil(items.length / columns);
    const boxWidth = position === "left" || position === "right"
      ? Math.min(180, Math.max(90, this.width * 0.22))
      : this.width;
    const boxHeight = position === "top" || position === "bottom"
      ? Math.min(44, rowCount * (fontSize + 8))
      : rowCount * (fontSize + 8);
    let x = position === "left" ? 8 : position === "right" ? this.width - boxWidth - 8 : 8;
    let y = position === "top" ? this.topInset - boxHeight : position === "bottom" ? this.height - boxHeight - 4 : this.topInset;
    ctx.fillStyle = options.legendBackground ?? "#ffffff";
    ctx.fillRect(x, y, boxWidth, boxHeight);
    ctx.globalAlpha = 1;
    ctx.fillStyle = options.legendTextColor ?? "#000000";
    for (let index = 0; index < items.length; index++) {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const itemX = x + 8 + column * (boxWidth / columns);
      const itemY = y + 10 + row * (fontSize + 8);
      ctx.fillStyle = options.themeColorForKey(items[index]);
      ctx.fillRect(itemX, itemY - itemSize / 2, itemSize, itemSize);
      ctx.fillStyle = options.legendTextColor ?? "#000000";
      ctx.textAlign = "left";
      ctx.fillText(this.fitText(items[index], Math.max(20, boxWidth / columns - itemSize - 16)), itemX + itemSize + 6, itemY);
    }
    ctx.restore();
  }

  private drawTitle(options: CanvasVisualOptions): void {
    const ctx = this.ctx;
    ctx.fillStyle = options.titleColor;
    ctx.globalAlpha = 0.92;
    const alignment = options.titleAlignment === "center" || options.titleAlignment === "right"
      ? options.titleAlignment
      : "left";
    const x = alignment === "center" ? this.width / 2 : alignment === "right" ? this.width - this.plotRight : this.plotLeft;
    ctx.textAlign = alignment;
    if (options.showTitle && options.title.trim()) {
      ctx.font = `${options.titleItalic ? "italic " : ""}${options.titleBold ? "700 " : "400 "}${options.titleSize}px ${options.fontFamily}`;
      const titleText = this.fitText(options.title.trim(), Math.max(1, this.width - this.plotLeft - this.plotRight));
      if (options.titleBackground) {
        ctx.fillStyle = options.titleBackgroundColor;
        ctx.fillRect(this.plotLeft, 4, Math.max(1, this.width - this.plotLeft - this.plotRight), options.titleSize + 12);
        ctx.fillStyle = options.titleColor;
      }
      ctx.fillText(titleText, x, 20);
      if (options.titleUnderline) {
        const titleWidth = ctx.measureText(titleText).width;
        const lineLeft = alignment === "center"
          ? x - titleWidth / 2
          : alignment === "right" ? x - titleWidth : x;
        ctx.strokeStyle = options.titleColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(lineLeft, 20 + options.titleSize * 0.62);
        ctx.lineTo(lineLeft + titleWidth, 20 + options.titleSize * 0.62);
        ctx.stroke();
      }
    }
    if (options.showSubtitle && options.subtitle.trim()) {
      ctx.globalAlpha = 0.72;
      ctx.font = `${options.subtitleSize}px ${options.fontFamily}`;
      ctx.fillText(
        this.fitText(options.subtitle.trim(), Math.max(1, this.width - this.plotLeft - this.plotRight)),
        x,
        43,
      );
    }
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
      ctx.fillText(options.debugLines[i], this.plotLeft + 6, this.topInset + 12 + i * 14);
    }
    ctx.globalAlpha = 1;
  }

  private emptyLayout(): CanvasVisualLayout {
    return {
      mode: "none",
      left: this.plotLeft,
      top: this.topInset,
      plotW: Math.max(1, this.width - this.plotLeft - this.plotRight),
      plotH: Math.max(1, this.height - this.topInset - this.plotBottom),
      count: 0,
      slot: 1,
      index: new Int32Array(0),
      total: 0,
      reduced: false,
    };
  }
}
