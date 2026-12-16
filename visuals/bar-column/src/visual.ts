import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import {
  buildBarColumnModel,
  BarColumnModel,
  formatCategoryValue,
} from "./BarColumnModel";
import { drawBarColumn, BarColumnLayout } from "./BarColumnRenderer";
import { BarColumnSettings } from "./settings";

import IVisual = powerbi.extensibility.visual.IVisual;
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import ISelectionManager = powerbi.extensibility.ISelectionManager;
import ISelectionId = powerbi.visuals.ISelectionId;

const MAX_FETCHED_ROWS = 100000;

export class Visual implements IVisual {
  private readonly host: IVisualHost;
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;
  private readonly viewport: HTMLDivElement;
  private readonly selection: ISelectionManager;
  private readonly formattingService = new FormattingSettingsService();
  private settings = new BarColumnSettings();
  private model: BarColumnModel | null = null;
  private layout: BarColumnLayout | null = null;
  private selected = new Set<number>();
  private frame = 0;
  private animationStart = 0;
  private tooltipFrame = 0;
  private pointerEvent: MouseEvent | null = null;
  private width = 0;
  private height = 0;
  private contentWidth = 0;
  private contentHeight = 0;
  private dataLimited = false;
  private readonly palette = ["#2f6fed", "#e76f51", "#2a9d8f", "#e9c46a", "#8b5cf6", "#ec4899"];

  constructor(options: VisualConstructorOptions) {
    this.host = options.host;
    this.selection = this.host.createSelectionManager();
    this.viewport = document.createElement("div");
    this.viewport.className = "omni-bar-column";
    this.canvas = document.createElement("canvas");
    this.canvas.tabIndex = 0;
    this.canvas.setAttribute("role", "img");
    this.canvas.setAttribute("aria-label", "Gráfico de colunas e barras");
    this.viewport.appendChild(this.canvas);
    options.element.appendChild(this.viewport);
    const context = this.canvas.getContext("2d");
    if (!context) throw new Error("Canvas 2D indisponível para o visual de colunas e barras.");
    this.context = context;
    this.canvas.addEventListener("click", this.onClick);
    this.canvas.addEventListener("mousemove", this.onMouseMove);
    this.canvas.addEventListener("mouseleave", this.onMouseLeave);
    this.canvas.addEventListener("keydown", this.onKeyDown);
  }

  public update(options: VisualUpdateOptions): void {
    const dataView = options.dataViews?.[0];
    this.settings = this.formattingService.populateFormattingSettingsModel(BarColumnSettings, dataView);
    const categoryColumn = dataView?.categorical?.categories?.find(
      (column) => column.source.roles?.category,
    );
    const receivedRows = categoryColumn?.values.length ?? 0;
    if (
      dataView?.metadata?.segment &&
      receivedRows < MAX_FETCHED_ROWS &&
      this.host.fetchMoreData(true)
    ) return;
    this.dataLimited = Boolean(
      dataView?.metadata?.segment && receivedRows >= MAX_FETCHED_ROWS,
    );
    this.model = buildBarColumnModel(dataView);
    if (this.model) {
      const measures = this.model.series.map((series) => series.name).join(", ");
      this.canvas.setAttribute(
        "aria-label",
        `Gráfico de colunas e barras: ${measures} por ${this.model.category.source.displayName}.`,
      );
    }
    this.width = Math.max(1, Math.floor(options.viewport.width));
    this.height = Math.max(1, Math.floor(options.viewport.height));
    const orientation = this.settings.chart.orientation.value.value === "bar" ? "bar" : "column";
    const categoryCount = this.model?.rowCount ?? 0;
    const barGap = Math.max(0, Number(this.settings.chart.barGap.value));
    const canScroll = this.settings.chart.scrollOverflow.value;
    this.contentWidth = orientation === "column" && canScroll && categoryCount > 0
      ? Math.min(8192, Math.max(this.width, categoryCount * Math.max(14, barGap + 18) + 72))
      : this.width;
    this.contentHeight = orientation === "bar" && canScroll && categoryCount > 0
      ? Math.min(8192, Math.max(this.height, categoryCount * Math.max(14, barGap + 18) + 72))
      : this.height;
    this.viewport.style.overflowX = orientation === "column" && canScroll ? "auto" : "hidden";
    this.viewport.style.overflowY = orientation === "bar" && canScroll ? "auto" : "hidden";
    this.canvas.width = Math.max(1, Math.floor(this.contentWidth * (window.devicePixelRatio || 1)));
    this.canvas.height = Math.max(1, Math.floor(this.contentHeight * (window.devicePixelRatio || 1)));
    this.canvas.style.width = `${this.contentWidth}px`;
    this.canvas.style.height = `${this.contentHeight}px`;
    this.context.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.animationStart = performance.now();
    this.render();
  }

  private render = (): void => {
    const elapsed = performance.now() - this.animationStart;
    const duration = Math.max(100, Number(this.settings.chart.animationDuration.value));
    const animate = this.settings.chart.animate.value &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = animate ? Math.min(1, elapsed / duration) : 1;
    const primary = this.settings.chart.seriesColor.value.value;
    const colors = [primary, ...this.palette.filter((color) => color.toLowerCase() !== primary.toLowerCase())];
    this.layout = drawBarColumn(this.context, this.model, this.contentWidth, this.contentHeight, {
      orientation: this.settings.chart.orientation.value.value === "bar" ? "bar" : "column",
      title: this.settings.chart.title.value,
      showDataLabels: this.settings.chart.showDataLabels.value,
      showGrid: this.settings.chart.showGrid.value,
      showLegend: this.settings.chart.showLegend.value,
      dataLimited: this.dataLimited,
      barWidth: Number(this.settings.chart.barWidth.value),
      barGap: Number(this.settings.chart.barGap.value),
      dataLabelColor: this.settings.chart.dataLabelColor.value.value,
      dataLabelPosition: String(this.settings.chart.dataLabelPosition.value.value),
      dataLabelFontSize: Number(this.settings.chart.dataLabelFontSize.value),
      dataLabelBackground: this.settings.chart.dataLabelBackground.value,
      dataLabelBackgroundColor: this.settings.chart.dataLabelBackgroundColor.value.value,
      fontFamily: String(this.settings.chart.fontFamily.value.value),
      colors,
      foreground: this.host.colorPalette.foreground.value,
      highlightColor: this.host.colorPalette.getColor("Omni highlight").value,
      selected: this.selected,
      hasHighlights: this.model?.series.some((series) => series.highlights?.some(Number.isFinite)) ?? false,
      progress,
      formatValue: this.formatValue,
    });
    if (animate && progress < 1) this.frame = requestAnimationFrame(this.render);
    else this.frame = 0;
  };

  private formatValue = (value: number): string => {
    const units = String(this.settings.chart.dataLabelUnits.value.value);
    const decimals = Math.max(0, Math.min(8, Number(this.settings.chart.dataLabelDecimals.value)));
    const absolute = Math.abs(value);
    const scales: Record<string, { divisor: number; suffix: string }> = {
      thousands: { divisor: 1e3, suffix: " mil" },
      millions: { divisor: 1e6, suffix: " mi" },
      billions: { divisor: 1e9, suffix: " bi" },
    };
    const unit = units === "auto"
      ? absolute >= 1e9 ? "billions" : absolute >= 1e6 ? "millions" : absolute >= 1e3 ? "thousands" : "none"
      : units;
    const { divisor, suffix } = scales[unit] ?? { divisor: 1, suffix: "" };
    const formatted = new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value / divisor);
    return `${formatted}${suffix}`;
  };

  private selectionId(index: number): ISelectionId {
    if (!this.model) throw new Error("Não há dados para selecionar.");
    return this.host.createSelectionIdBuilder()
      .withCategory(this.model.category, index)
      .createSelectionId();
  }

  private onClick = (event: MouseEvent): void => {
    if (!this.model || !this.layout || this.model.rowCount === 0) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const horizontal = this.layout.orientation === "bar";
    const position = horizontal
      ? Math.floor((y - this.layout.plotTop) / this.layout.slot)
      : Math.floor((x - this.layout.plotLeft) / this.layout.slot);
    const index = this.layout.indices[position];
    if (index === undefined) {
      this.selected.clear();
      this.selection.clear();
      this.render();
      return;
    }
    const multiSelect = event.ctrlKey || event.metaKey;
    if (multiSelect && this.selected.has(index)) this.selected.delete(index);
    else if (multiSelect) this.selected.add(index);
    else if (this.selected.size === 1 && this.selected.has(index)) {
      this.selected.clear();
      this.selection.clear();
      this.render();
      return;
    }
    else {
      this.selected.clear();
      this.selected.add(index);
    }
    this.selection.select(this.selectionId(index), multiSelect);
    this.render();
  };

  private onMouseMove = (event: MouseEvent): void => {
    this.pointerEvent = event;
    if (this.tooltipFrame) return;
    this.tooltipFrame = requestAnimationFrame(() => {
      this.tooltipFrame = 0;
      const pointer = this.pointerEvent;
      if (!pointer) return;
      this.showTooltip(pointer);
    });
  };

  private showTooltip(event: MouseEvent): void {
    if (!this.model || !this.layout) {
      this.host.tooltipService.hide({ immediately: false, isTouchEvent: false });
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const position = this.layout.orientation === "bar"
      ? Math.floor((y - this.layout.plotTop) / this.layout.slot)
      : Math.floor((x - this.layout.plotLeft) / this.layout.slot);
    const index = this.layout.indices[position];
    if (index === undefined) {
      this.host.tooltipService.hide({ immediately: false, isTouchEvent: false });
      return;
    }
    const dataItems = [{
      displayName: String(this.model.category.source.displayName ?? "Categoria"),
      value: formatCategoryValue(this.model.category, this.model.category.values[index]),
    }];
    for (const series of this.model.series) {
      const value = series.values[index];
      if (Number.isFinite(value)) {
        dataItems.push({
          displayName: series.name,
          value: new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 }).format(value),
        });
      }
    }
    this.host.tooltipService.show({
      dataItems,
      identities: [this.selectionId(index)],
      coordinates: [event.clientX, event.clientY],
      isTouchEvent: false,
    });
  }

  private onMouseLeave = (): void => {
    this.pointerEvent = null;
    if (this.tooltipFrame) cancelAnimationFrame(this.tooltipFrame);
    this.tooltipFrame = 0;
    this.host.tooltipService.hide({ immediately: true, isTouchEvent: false });
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (!this.model || this.model.rowCount === 0) return;
    if (!["Enter", " ", "ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    const current = this.selected.values().next().value ?? 0;
    const index = event.key === "ArrowRight" || event.key === "ArrowDown"
      ? Math.min(this.model.rowCount - 1, current + 1)
      : event.key === "ArrowLeft" || event.key === "ArrowUp"
        ? Math.max(0, current - 1)
        : current;
    this.selected.clear();
    this.selected.add(index);
    this.selection.select(this.selectionId(index), false);
    this.render();
  };

  public getFormattingModel(): powerbi.visuals.FormattingModel {
    return this.formattingService.buildFormattingModel(this.settings);
  }

  public destroy(): void {
    if (this.frame) cancelAnimationFrame(this.frame);
    if (this.tooltipFrame) cancelAnimationFrame(this.tooltipFrame);
    this.canvas.removeEventListener("click", this.onClick);
    this.canvas.removeEventListener("mousemove", this.onMouseMove);
    this.canvas.removeEventListener("mouseleave", this.onMouseLeave);
    this.canvas.removeEventListener("keydown", this.onKeyDown);
  }
}
