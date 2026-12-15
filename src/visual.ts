import "./../style/visual.less";
import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import { valueFormatter } from "powerbi-visuals-utils-formattingutils";
import { VisualSettings } from "./settings";
import { buildModel, Model } from "./data/DataModel";
import { CanvasVisualLayout, CanvasVisualRenderer } from "./render/CanvasVisualRenderer";
import { getVisualOption, VISUAL_OPTIONS, VisualType } from "./render/VisualCatalog";
import { RenderScheduler } from "./core/Scheduler";
import { Diagnostics } from "./core/Diagnostics";

import IVisual = powerbi.extensibility.visual.IVisual;
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import ISelectionManager = powerbi.extensibility.ISelectionManager;
import ISelectionId = powerbi.visuals.ISelectionId;

const MAX_ROWS = 100_000; // teto de linhas acumuladas via fetchMoreData

export class Visual implements IVisual {
  private host: IVisualHost;
  private root: HTMLElement;
  private toolbar: HTMLDivElement;
  private visualSelect: HTMLSelectElement;
  private visualHelp: HTMLSpanElement;
  private canvas: HTMLCanvasElement;
  private renderer: CanvasVisualRenderer;
  private sched = new RenderScheduler();
  private diag = new Diagnostics();
  private fmtService = new FormattingSettingsService();
  private selection: ISelectionManager;

  private settings = new VisualSettings();
  private model: Model | null = null;
  private lastDataView: powerbi.DataView | undefined;
  private fmt: (n: number) => string = (n) => String(n);
  private layout: CanvasVisualLayout | null = null;
  private selected = new Set<number>();
  private width = 0; private height = 0;
  private fg = "#333"; private bg = "#fff";

  private viewModeSkips = 0;
  private mouse: MouseEvent | null = null;
  private mouseRaf = 0;
  private animationStart = 0;
  private selectedType: VisualType = "column";

  constructor(options: VisualConstructorOptions) {
    this.host = options.host;
    this.selection = this.host.createSelectionManager();
    this.root = document.createElement("div");
    this.root.className = "omnivisual";
    this.toolbar = document.createElement("div");
    this.toolbar.className = "omnivisual__toolbar";
    const typeLabel = document.createElement("label");
    typeLabel.className = "omnivisual__label";
    typeLabel.textContent = "Visual";
    this.visualSelect = document.createElement("select");
    this.visualSelect.className = "omnivisual__select";
    this.visualSelect.setAttribute("aria-label", "Selecionar tipo de visual");
    for (const option of VISUAL_OPTIONS) {
      const item = document.createElement("option");
      item.value = option.key;
      item.textContent = option.label;
      this.visualSelect.appendChild(item);
    }
    typeLabel.appendChild(this.visualSelect);
    this.visualHelp = document.createElement("span");
    this.visualHelp.className = "omnivisual__help";
    this.toolbar.append(typeLabel, this.visualHelp);
    this.canvas = document.createElement("canvas");
    this.root.append(this.toolbar, this.canvas);
    options.element.appendChild(this.root);
    this.renderer = new CanvasVisualRenderer(this.canvas);
    this.visualSelect.addEventListener("change", this.onVisualTypeChange);
    this.updateVisualHelp();

    this.canvas.addEventListener("mousemove", this.onMove);
    this.canvas.addEventListener("mouseleave", this.onLeave);
    this.canvas.addEventListener("click", this.onClick);
    this.canvas.addEventListener("contextmenu", this.onContext);
    this.canvas.addEventListener("wheel", this.onWheel, { passive: false });
  }

  public update(options: VisualUpdateOptions): void {
    const t0 = this.diag.now();
    const type = options.type;
    const dv = options.dataViews?.[0];
    const previousVisualType = this.settings.general.chartType.value.value;

    this.settings = this.fmtService.populateFormattingSettingsModel(VisualSettings, dv);
    this.diag.enabled = this.settings.general.debug.value;
    const formattingChanged =
      (type & powerbi.VisualUpdateType.FormattingSubSelectionChange) !== 0 ||
      (type & powerbi.VisualUpdateType.FormatModeChange) !== 0;
    if (formattingChanged) this.animationStart = performance.now();
    if (previousVisualType !== this.settings.general.chartType.value.value) {
      this.selectedType = getVisualOption(String(this.settings.general.chartType.value.value)).key;
      this.visualSelect.value = this.selectedType;
      this.updateVisualHelp();
      this.animationStart = performance.now();
      this.renderer.invalidate();
    }

    // Mudança só de modo de exibição: nada a redesenhar.
    if ((type & ~powerbi.VisualUpdateType.ViewMode) === 0) {
      this.viewModeSkips++;
      this.diag.stats.skippedRenders = this.sched.coalesced + this.viewModeSkips;
      return;
    }

    // Dados novos (ou primeira carga): refaz o modelo; demais casos reutilizam o cache.
    if (dv !== this.lastDataView) {
      // Paginação: busca o restante dos dados até o teto, sem renderizar parcial.
      const seg = dv?.metadata?.segment;
      const rows = dv?.categorical?.categories?.[0]?.values?.length ?? 0;
      if (seg && rows < MAX_ROWS && this.host.fetchMoreData(true)) {
        this.lastDataView = dv;
        return;
      }
      this.lastDataView = dv;
      const tt = this.diag.now();
      this.model = buildModel(dv);
      this.diag.stats.transformMs = this.diag.enabled ? performance.now() - tt : 0;
      this.renderer.invalidate();
      this.animationStart = performance.now();
      this.selected.clear();
      this.diag.stats.received = this.model?.rowCount ?? 0;
      this.fmt = this.makeFormatter(this.model?.format);
    }

    const w = Math.max(1, Math.floor(options.viewport.width));
    const h = Math.max(1, Math.floor(options.viewport.height));
    this.width = w;
    this.height = Math.max(1, h - this.toolbar.offsetHeight);
    this.renderer.resize(w, this.height, window.devicePixelRatio || 1);

    const pal = this.host.colorPalette;
    this.fg = this.settings.visualStyle.textColor.value.value || pal.foreground?.value || "#333";
    this.bg = this.settings.visualStyle.background.value.value || pal.background?.value || "#fff";

    this.diag.stats.updates++;
    const requested = t0;
    this.sched.request(() => this.paint(requested));
  }

  private paint(startedAt: number): void {
    const t = this.diag.now();
    const type = this.selectedType;
    const animate = this.animationEnabled();
    const progress = animate
      ? Math.min(1, (performance.now() - this.animationStart) / 240)
      : 1;
    const res = this.renderer.draw(this.model, {
      type,
      fill: this.settings.visualStyle.fill.value.value,
      gradientEnd: this.settings.visualStyle.gradientEnd.value.value,
      gradient: this.settings.visualStyle.gradient.value,
      background: this.bg,
      animation: animate,
      progress,
      foreground: this.fg,
      borderColor: this.settings.visualStyle.borderColor.value.value,
      borderWidth: Number(this.settings.visualStyle.borderWidth.value.value),
      title: this.settings.display.title.value,
      dataLabels: this.settings.display.dataLabels.value,
      showGrid: this.settings.display.showGrid.value,
      showBorder: this.settings.display.showBorder.value,
      gaugeMin: this.settings.display.gaugeMin.value,
      gaugeMax: this.settings.display.gaugeMax.value,
      selected: this.selected,
      formatValue: this.fmt,
      labelOf: (i) => String(this.model?.category?.values[i] ?? ""),
      debugLines: this.diag.enabled ? this.diag.lines() : null,
      fontFamily: String(this.settings.visualStyle.fontFamily.value.value),
      fontSize: Number(this.settings.visualStyle.fontSize.value.value),
    });
    this.layout = res.layout;
    if (this.diag.enabled) {
      const now = performance.now();
      this.diag.stats.rendered = res.drawn;
      this.diag.stats.renderMs = now - t;
      this.diag.stats.totalMs = now - startedAt;
      this.diag.stats.skippedRenders = this.sched.coalesced + this.viewModeSkips;
      this.diag.sampleHeap();
    }
    if (animate && progress < 1) {
      this.sched.request(() => this.paint(startedAt));
    }
  }

  private animationEnabled(): boolean {
    const type = this.selectedType;
    const supported = type === "column" || type === "bar" || type === "line" || type === "area";
    return supported &&
      this.settings.visualStyle.animation.value &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  private makeFormatter(format: string | undefined): (n: number) => string {
    const f = valueFormatter.create({ format });
    return (n) => f.format(n);
  }

  private updateVisualHelp(): void {
    const option = getVisualOption(this.selectedType);
    this.visualHelp.textContent = `Campos: ${option.fields}`;
    this.visualHelp.title = `Para usar ${option.label}: ${option.fields}`;
  }

  private onVisualTypeChange = (): void => {
    const option = getVisualOption(this.visualSelect.value);
    this.selectedType = option.key;
    this.updateVisualHelp();
    this.animationStart = performance.now();
    this.renderer.invalidate();
    this.sched.request(() => this.paint(this.diag.now()));
    this.host.persistProperties({
      merge: [{
        objectName: "general",
        selector: null,
        properties: { chartType: option.key },
      }],
    });
  };

  // ---- interação ----

  private hit(e: MouseEvent): number {
    const L = this.layout;
    if (!L) return -1;
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left - L.left;
    const y = e.clientY - rect.top;
    if (L.mode === "row") {
      if (x < 0 || x >= L.plotW || y < L.top || y >= L.top + L.plotH) return -1;
      return Math.min(L.count - 1, Math.floor((y - L.top) / L.slot));
    }
    if (L.mode === "sector" && L.sectorStart && L.sectorEnd &&
        L.centerX !== undefined && L.centerY !== undefined &&
        L.innerRadius !== undefined && L.outerRadius !== undefined) {
      const canvasX = e.clientX - rect.left;
      const canvasY = e.clientY - rect.top;
      const dx = canvasX - L.centerX;
      const dy = canvasY - L.centerY;
      const radius = Math.sqrt(dx * dx + dy * dy);
      if (radius < L.innerRadius || radius > L.outerRadius) return -1;
      let angle = Math.atan2(dy, dx);
      if (angle < -Math.PI / 2) angle += Math.PI * 2;
      for (let i = 0; i < L.count; i++) {
        if (angle >= L.sectorStart[i] && angle < L.sectorEnd[i]) return i;
      }
      return -1;
    }
    if (L.mode === "point" && L.pointX && L.pointY) {
      let nearest = -1;
      let nearestDistance = 100;
      for (let i = 0; i < L.count; i++) {
        const dx = x - L.pointX[i];
        const dy = y - L.pointY[i];
        const distance = dx * dx + dy * dy;
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = i;
        }
      }
      return nearest;
    }
    if (L.mode !== "category" || x < 0 || x >= L.plotW) return -1;
    return Math.min(L.count - 1, Math.floor(x / L.slot));
  }

  /** Tooltip limitado a 1 cálculo por frame, sem redesenhar o canvas. */
  private onMove = (e: MouseEvent): void => {
    this.mouse = e;
    if (this.mouseRaf) return;
    this.mouseRaf = requestAnimationFrame(() => {
      this.mouseRaf = 0;
      const ev = this.mouse;
      const L = this.layout;
      if (!ev || !L || !this.model) return;
      const pos = this.hit(ev);
      if (pos < 0) { this.host.tooltipService.hide({ immediately: false, isTouchEvent: false }); return; }
      const idx = L.index[pos];
      const currentType = this.selectedType;
      const v = currentType === "scatter"
        ? this.model.yValues?.[idx] ?? NaN
        : this.model.values[idx];
      if (v !== v) { this.host.tooltipService.hide({ immediately: false, isTouchEvent: false }); return; }
      const category = String(this.model.category?.values[idx] ?? this.model.measureName);
      this.host.tooltipService.show({
        dataItems: [{
          displayName: category,
          value: this.fmt(v),
          header: this.model.measureName,
        }],
        identities: this.model.category ? [this.idFor(idx)] : [],
        coordinates: [ev.clientX, ev.clientY],
        isTouchEvent: false,
      });
    });
  };

  private onLeave = (): void => {
    this.host.tooltipService.hide({ immediately: true, isTouchEvent: false });
  };

  private idFor(idx: number): ISelectionId {
    // criado sob demanda: não gera um SelectionId por linha
    if (!this.model?.category) throw new Error("Uma categoria é necessária para criar uma seleção.");
    return this.host.createSelectionIdBuilder().withCategory(this.model.category, idx).createSelectionId();
  }

  private onClick = (e: MouseEvent): void => {
    const L = this.layout;
    if (!L || !this.model) return;
    const pos = this.hit(e);
    if (pos < 0) {
      this.selection.clear();
      this.selected.clear();
    } else if (this.model.category) {
      const idx = L.index[pos];
      if (idx === undefined) return;
      this.selection.select(this.idFor(idx), e.ctrlKey || e.metaKey);
      if (e.ctrlKey || e.metaKey) {
        if (!this.selected.delete(idx)) this.selected.add(idx);
      } else {
        const only = this.selected.size === 1 && this.selected.has(idx);
        this.selected.clear();
        if (!only) this.selected.add(idx);
      }
    }
    this.sched.request(() => this.paint(this.diag.now()));
  };

  private onWheel = (e: WheelEvent): void => {
    if (this.selectedType !== "table" &&
        this.selectedType !== "matrix" &&
        this.selectedType !== "ranking" &&
        this.selectedType !== "bullet") return;
    if (!this.model || !this.layout || this.model.rowCount <= this.layout.count) return;
    e.preventDefault();
    this.renderer.scrollRows(e.deltaY > 0 ? 3 : -3, this.model.rowCount);
    this.sched.request(() => this.paint(this.diag.now()));
  };

  private onContext = (e: MouseEvent): void => {
    e.preventDefault();
    const L = this.layout;
    if (!L || !this.model) return;
    const pos = this.hit(e);
    const sel = pos >= 0 && this.model.category
      ? this.idFor(L.index[pos])
      : ({} as ISelectionId);
    this.selection.showContextMenu(sel, { x: e.clientX, y: e.clientY });
  };

  public getFormattingModel(): powerbi.visuals.FormattingModel {
    return this.fmtService.buildFormattingModel(this.settings);
  }

  public destroy(): void {
    this.sched.cancel();
    if (this.mouseRaf) cancelAnimationFrame(this.mouseRaf);
    this.canvas.removeEventListener("mousemove", this.onMove);
    this.canvas.removeEventListener("mouseleave", this.onLeave);
    this.canvas.removeEventListener("click", this.onClick);
    this.canvas.removeEventListener("contextmenu", this.onContext);
    this.canvas.removeEventListener("wheel", this.onWheel);
    this.visualSelect.removeEventListener("change", this.onVisualTypeChange);
    this.host.tooltipService.hide({ immediately: true, isTouchEvent: false });
    this.renderer.invalidate();
    this.model = null;
    this.lastDataView = undefined;
    this.layout = null;
    this.root.remove();
  }
}
