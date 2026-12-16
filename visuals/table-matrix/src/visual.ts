import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import { FamilySettings } from "./settings";
import IVisual = powerbi.extensibility.visual.IVisual;
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;

export class Visual implements IVisual {
  private host: powerbi.extensibility.visual.IVisualHost;
  private root: HTMLDivElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private selection: powerbi.extensibility.ISelectionManager;
  private fmt = new FormattingSettingsService();
  private settings = new FamilySettings();
  private category: powerbi.DataViewCategoryColumn | null = null;
  private categories: string[] = [];
  private values: number[] = [];
  private latitude: number[] = [];
  private longitude: number[] = [];
  private xValues: number[] = [];
  private yValues: number[] = [];
  private target = NaN;
  private selected = new Set<number>();
  private raf = 0;
  private started = 0;
  private progress = 1;

  constructor(options: VisualConstructorOptions) {
    this.host = options.host;
    this.selection = this.host.createSelectionManager();
    this.root = document.createElement("div");
    this.root.className = "omni-table-matrix";
    this.canvas = document.createElement("canvas");
    this.canvas.tabIndex = 0;
    this.canvas.setAttribute("role", "img");
    this.canvas.setAttribute("aria-label", "Tabelas e matrizes");
    this.root.appendChild(this.canvas);
    options.element.appendChild(this.root);
    const ctx = this.canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D indisponivel");
    this.ctx = ctx;
    this.canvas.addEventListener("click", this.onClick);
    this.canvas.addEventListener("keydown", this.onKeyDown);
  }

  public update(options: VisualUpdateOptions): void {
    const dv = options.dataViews?.[0];
    this.settings = this.fmt.populateFormattingSettingsModel(FamilySettings, dv);
    const categorical = dv?.categorical;
    this.category = categorical?.categories?.[0] ?? null;
    this.categories = this.category?.values.map(v => String(v ?? "")) ?? [];
    const columns = categorical?.values ? Array.from(categorical.values) : [];
    this.values = columns.find(c => c.source.roles?.value)?.values.map(v => typeof v === "number" ? v : NaN) ?? [];
    if (this.values.length === 0 && columns[0]) {
      this.values = columns[0].values.map(v => typeof v === "number" ? v : NaN);
    }
    this.latitude = [];
    this.longitude = [];
    this.xValues = [];
    this.yValues = [];
    for (const column of columns) {
      if (column.source.roles?.latitude) this.latitude = column.values.map(v => typeof v === "number" ? v : NaN);
      if (column.source.roles?.longitude) this.longitude = column.values.map(v => typeof v === "number" ? v : NaN);
      if (column.source.roles?.xMeasure) this.xValues = column.values.map(v => typeof v === "number" ? v : NaN);
      if (column.source.roles?.yMeasure) this.yValues = column.values.map(v => typeof v === "number" ? v : NaN);
      if (column.source.roles?.target) this.target = typeof column.values[0] === "number" ? column.values[0] : NaN;
    }
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.floor(options.viewport.width));
    const h = Math.max(1, Math.floor(options.viewport.height));
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.canvas.style.width = w + "px";
    this.canvas.style.height = h + "px";
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.started = performance.now();
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.render();
  }

  private render = (): void => {
    const duration = 700;
    this.progress = this.settings.chart.animate.value &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? Math.min(1, (performance.now() - this.started) / duration)
      : 1;
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    const categories = this.categories;
    const values = this.values;
    const latitude = this.latitude;
    const longitude = this.longitude;
    const xValues = this.xValues;
    const yValues = this.yValues;
    const target = this.target;
    const foreground = this.settings.chart.foreground.value.value;
    const font = String(this.settings.chart.fontFamily.value.value);
    const title = this.settings.chart.title.value;
    const showLabels = this.settings.chart.showLabels.value;
    const progress = this.progress;
    const format = (v: number) => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 }).format(v);
    this.ctx.clearRect(0, 0, w, h);
    this.ctx.fillStyle = this.settings.chart.background.value.value;
    this.ctx.fillRect(0, 0, w, h);
    this.ctx.font = "600 15px " + font;
    this.ctx.fillStyle = foreground;
    this.ctx.textAlign = "left";
    this.ctx.fillText(title || "Tabelas e matrizes", 12, 20);
    
    const left = 14;
    const rowHeight = Math.max(28, Math.min(44, (h - 48) / Math.max(1, values.length)));
    this.ctx.fillStyle = "#e8eef5";
    this.ctx.fillRect(left, 14, w - left * 2, rowHeight);
    this.ctx.fillStyle = "#17365d";
    this.ctx.textAlign = "left";
    this.ctx.fillText("Categoria", left + 8, 14 + rowHeight / 2);
    this.ctx.textAlign = "right";
    this.ctx.fillText("Valor", w - left - 8, 14 + rowHeight / 2);
    for (let i = 0; i < values.length && 14 + (i + 1) * rowHeight < h; i++) {
      const y = 14 + (i + 1) * rowHeight;
      this.ctx.fillStyle = i % 2 ? "#f4f7fa" : "#ffffff";
      this.ctx.fillRect(left, y, w - left * 2, rowHeight);
      this.ctx.fillStyle = "#26384a";
      this.ctx.textAlign = "left";
      this.ctx.fillText(categories[i] || "", left + 8, y + rowHeight / 2);
      this.ctx.textAlign = "right";
      this.ctx.fillText(format(values[i]), w - left - 8, y + rowHeight / 2);
    }

    if (this.settings.chart.animate.value && this.progress < 1) {
      this.raf = requestAnimationFrame(this.render);
    } else {
      this.raf = 0;
    }
  };

  private onClick = (event: MouseEvent): void => {
    if (!this.category || this.categories.length === 0) return;
    const rect = this.canvas.getBoundingClientRect();
    const pos = Math.max(0, Math.min(this.categories.length - 1,
      Math.floor(((event.clientX - rect.left) / (rect.width || 1)) * this.categories.length)));
    const id = this.host.createSelectionIdBuilder().withCategory(this.category, pos).createSelectionId();
    const multi = event.ctrlKey || event.metaKey;
    if (multi && this.selected.has(pos)) this.selected.delete(pos);
    else if (multi) this.selected.add(pos);
    else if (this.selected.size === 1 && this.selected.has(pos)) {
      this.selected.clear();
      this.selection.clear();
      this.render();
      return;
    } else {
      this.selected.clear();
      this.selected.add(pos);
    }
    this.selection.select(id, multi);
    this.render();
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (!this.category || !["Enter", " "].includes(event.key)) return;
    event.preventDefault();
    const pos = this.selected.size ? Array.from(this.selected)[0] : 0;
    this.selected.clear();
    this.selected.add(pos);
    this.selection.select(
      this.host.createSelectionIdBuilder().withCategory(this.category, pos).createSelectionId(),
      false,
    );
    this.render();
  };

  public getFormattingModel(): powerbi.visuals.FormattingModel {
    return this.fmt.buildFormattingModel(this.settings);
  }

  public destroy(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener("click", this.onClick);
    this.canvas.removeEventListener("keydown", this.onKeyDown);
  }
}
