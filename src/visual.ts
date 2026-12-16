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
  private galleryButton: HTMLButtonElement;
  private galleryPanel: HTMLDivElement;
  private visualHelp: HTMLSpanElement;
  private chartViewport: HTMLDivElement;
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
  private themeColorForKey: (key: string) => string = (key) => key;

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
    const typeLabel = document.createElement("div");
    typeLabel.className = "omnivisual__label";
    typeLabel.textContent = "OMNIVISUAL";
    this.galleryButton = document.createElement("button");
    this.galleryButton.className = "omnivisual__gallery-trigger";
    this.galleryButton.type = "button";
    this.galleryButton.textContent = "▦  Explorar visuais";
    this.galleryButton.setAttribute("aria-expanded", "false");
    this.galleryPanel = document.createElement("div");
    this.galleryPanel.className = "omnivisual__gallery";
    this.galleryPanel.hidden = true;
    const galleryHeading = document.createElement("div");
    galleryHeading.className = "omnivisual__gallery-heading";
    galleryHeading.textContent = "Selecionar visual";
    const galleryHint = document.createElement("div");
    galleryHint.className = "omnivisual__gallery-hint";
    galleryHint.textContent = "Selecione um visual. Os campos necessários aparecem na dica abaixo.";
    const galleryGrid = document.createElement("div");
    galleryGrid.className = "omnivisual__gallery-grid";
    for (const option of VISUAL_OPTIONS) {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "omnivisual__visual-card";
      item.dataset.visual = option.key;
      const title = document.createElement("strong");
      title.textContent = option.label;
      const fields = document.createElement("span");
      fields.textContent = option.fields;
      item.append(title, fields);
      item.addEventListener("click", () => {
        this.onVisualTypeChange(option.key);
        this.galleryPanel.hidden = true;
        this.galleryButton.setAttribute("aria-expanded", "false");
      });
      galleryGrid.appendChild(item);
    }
    this.galleryPanel.append(galleryHeading, galleryHint, galleryGrid);
    this.visualHelp = document.createElement("span");
    this.visualHelp.className = "omnivisual__help";
    this.toolbar.append(typeLabel, this.galleryButton, this.visualHelp);
    this.canvas = document.createElement("canvas");
    this.chartViewport = document.createElement("div");
    this.chartViewport.className = "omnivisual__chart-viewport";
    this.chartViewport.appendChild(this.canvas);
    this.root.append(this.toolbar, this.galleryPanel, this.chartViewport);
    this.galleryButton.addEventListener("click", () => {
      this.galleryPanel.hidden = !this.galleryPanel.hidden;
      this.galleryButton.setAttribute("aria-expanded", String(!this.galleryPanel.hidden));
    });
    options.element.appendChild(this.root);
    this.renderer = new CanvasVisualRenderer(this.canvas);
    this.root.addEventListener("mouseleave", this.onRootLeave);
    this.updateVisualHelp();
    this.galleryPanel.querySelectorAll<HTMLButtonElement>("[data-visual]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.visual === this.selectedType);
    });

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
    this.toolbar.style.display = this.settings.display.showToolbar.value ? "" : "none";
    this.visualHelp.hidden =
      !this.settings.display.showFieldGuide.value || !this.settings.display.showInfo.value;
    if (!this.settings.display.showTooltips.value) {
      this.host.tooltipService.hide({ immediately: true, isTouchEvent: false });
    }
    this.diag.enabled = this.settings.general.debug.value;
    const formattingChanged =
      (type & powerbi.VisualUpdateType.FormattingSubSelectionChange) !== 0 ||
      (type & powerbi.VisualUpdateType.FormatModeChange) !== 0;
    const dataUpdate = (type & powerbi.VisualUpdateType.Data) !== 0;
    const newDataView = dv !== undefined && dv !== this.lastDataView;
    const dataChanged = dataUpdate || newDataView;
    if (this.model && (dataChanged || formattingChanged) && this.animationEnabled()) {
      this.renderer.startTransition();
    }
    if (dataChanged) this.host.tooltipService.hide({ immediately: true, isTouchEvent: false });
    if (formattingChanged) this.animationStart = performance.now();
    if (previousVisualType !== this.settings.general.chartType.value.value) {
      this.selectedType = getVisualOption(String(this.settings.general.chartType.value.value)).key;
      this.chartViewport.scrollLeft = 0;
      this.galleryPanel.querySelectorAll<HTMLButtonElement>("[data-visual]").forEach((button) => {
        button.classList.toggle("is-active", button.dataset.visual === this.selectedType);
      });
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
    if (dataChanged) {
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
    const viewportHeight = Math.max(1, Math.floor(options.viewport.height));
    this.width = w;
    const horizontalScroll =
      this.settings.layout.horizontalScroll.value &&
      ["column", "histogram", "pareto"].includes(this.selectedType);
    this.chartViewport.style.overflowX = horizontalScroll ? "auto" : "hidden";
    this.chartViewport.style.overflowY = "hidden";
    const scrollSlots = Math.min(this.model?.rowCount ?? 1, 1400);
    const desiredBarPitch =
      Number(this.settings.layout.barWidth.value) + Number(this.settings.layout.barSpacing.value);
    const canvasWidth = horizontalScroll
      ? Math.min(32760, Math.max(w, Math.ceil(scrollSlots * desiredBarPitch + 72)))
      : w;
    this.canvas.style.width = `${canvasWidth}px`;
    this.canvas.style.height = `${viewportHeight}px`;
    this.height = Math.max(1, this.chartViewport.clientHeight || viewportHeight);
    this.renderer.resize(canvasWidth, this.height, window.devicePixelRatio || 1);
    this.root.style.setProperty("--omnivisual-width", `${w}px`);
    this.visualHelp.hidden =
      !this.settings.display.showFieldGuide.value ||
      !this.settings.display.showInfo.value ||
      w < 360;

    const pal = this.host.colorPalette;
    const useThemeColors = this.settings.visualStyle.useThemeColors.value;
    this.themeColorForKey = (key) =>
      pal.isHighContrast ? pal.foreground.value : pal.getColor(key).value;
    this.fg = useThemeColors
      ? pal.foreground?.value || "#333"
      : this.settings.visualStyle.textColor.value.value;
    this.bg = useThemeColors
      ? pal.background?.value || "#fff"
      : this.settings.visualStyle.background.value.value;
    this.root.style.setProperty("--omnivisual-foreground", this.fg);
    this.root.style.setProperty(
      "--omnivisual-background",
      this.settings.visualStyle.transparentBackground.value ? "transparent" : this.bg,
    );

    this.diag.stats.updates++;
    const requested = t0;
    this.sched.request(() => this.paint(requested));
  }

  private paint(startedAt: number): void {
    const t = this.diag.now();
    const type = this.selectedType;
    const animate = this.animationEnabled();
    const duration = Math.max(300, Number(this.settings.animation.duration.value));
    const looping = animate && this.settings.animation.loop.value;
    const elapsed = Math.max(0, performance.now() - this.animationStart);
    const cyclePosition = (elapsed % (duration * 2)) / duration;
    const linearProgress = !animate
      ? 1
      : looping
        ? cyclePosition <= 1 ? cyclePosition : 2 - cyclePosition
        : Math.min(1, elapsed / duration);
    const progress = 1 - Math.pow(1 - linearProgress, 3);
    const res = this.renderer.draw(this.model, {
      type,
      fill: this.settings.visualStyle.useThemeColors.value
        ? this.themeColorForKey(this.model?.measureName || "Default")
        : this.settings.visualStyle.fill.value.value,
      gradientEnd: this.settings.visualStyle.useThemeColors.value
        ? this.themeColorForKey(`${this.model?.measureName || "Default"} (destaque)`)
        : this.settings.visualStyle.gradientEnd.value.value,
      gradient: this.settings.visualStyle.gradient.value,
      background: this.bg,
      transparentBackground: this.settings.visualStyle.transparentBackground.value,
      animation: animate,
      progress,
      foreground: this.fg,
      themeColorForKey: this.themeColorForKey,
      useThemeColors: this.settings.visualStyle.useThemeColors.value,
      borderColor: this.settings.visualStyle.useThemeColors.value
        ? this.fg
        : this.settings.visualStyle.borderColor.value.value,
      borderWidth: Number(this.settings.visualStyle.borderWidth.value.value),
      cornerRadius: Number(this.settings.visualStyle.cornerRadius.value.value),
      lineWidth: Number(this.settings.visualStyle.lineWidth.value.value),
      markerSize: Number(this.settings.visualStyle.markerSize.value.value),
      title: this.settings.display.title.value,
      subtitle: this.settings.display.subtitle.value,
      showTitle: this.settings.display.showTitle.value,
      showSubtitle: this.settings.display.showSubtitle.value,
      titleAlignment: String(this.settings.display.titleAlignment.value.value),
      titleSize: Number(this.settings.display.titleSize.value),
      subtitleSize: Number(this.settings.display.subtitleSize.value),
      showFieldGuide: this.settings.display.showFieldGuide.value,
      showInfo: this.settings.display.showInfo.value,
      dataLabels: this.settings.dataLabels.enabled.value,
      dataLabelColor: this.settings.dataLabels.color.value.value,
      dataLabelFontSize: Number(this.settings.dataLabels.fontSize.value),
      dataLabelPosition: String(this.settings.dataLabels.position.value.value),
      dataLabelBackground: this.settings.dataLabels.showBackground.value,
      dataLabelBackgroundColor: this.settings.dataLabels.backgroundColor.value.value,
      formatDataLabel: this.makeDataLabelFormatter(),
      showLegend: this.settings.legend.showLegend.value,
      legendPosition: String(this.settings.legend.position.value.value),
      showGrid: this.settings.grid.showGrid.value,
      horizontalGrid: this.settings.grid.horizontalGrid.value,
      verticalGrid: this.settings.grid.verticalGrid.value,
      gridColor: this.settings.grid.color.value.value,
      gridWidth: Number(this.settings.grid.width.value),
      showCategoryLabels: this.settings.axes.showCategoryLabels.value,
      showValueLabels: this.settings.axes.showValueLabels.value,
      showMarkers: this.settings.axes.showMarkers.value,
      axisColor: this.settings.axes.color.value.value,
      axisFontSize: Number(this.settings.axes.fontSize.value),
      tableGrid: this.settings.table.grid.value,
      rowAlternation: this.settings.table.rowAlternation.value,
      showBorder: this.settings.visualStyle.showBorder.value,
      gaugeMin: Number(this.settings.gauge.min.value),
      gaugeMax: Number(this.settings.gauge.max.value),
      barWidth: Number(this.settings.layout.barWidth.value),
      barSpacing: Number(this.settings.layout.barSpacing.value),
      selected: this.selected,
      formatValue: this.fmt,
      labelOf: (i) => String(this.model?.category?.values[i] ?? ""),
      debugLines: this.diag.enabled ? this.diag.lines() : null,
      fontFamily: String(this.settings.typography.fontFamily.value.value),
      fontSize: Number(this.settings.typography.fontSize.value),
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
    if (looping || (animate && progress < 1)) {
      this.sched.request(() => this.paint(startedAt));
    }
  }

  private animationEnabled(): boolean {
    return this.settings.animation.enabled.value &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  private makeDataLabelFormatter(): (n: number) => string {
    const unit = String(this.settings.dataLabels.displayUnits.value.value);
    const precision = Number(this.settings.dataLabels.decimalPlaces.value);
    const formatter = valueFormatter.create({
      format: this.model?.format,
      value: 1,
      precision,
    });
    return (value) => {
      if (!Number.isFinite(value)) return "";
      const absolute = Math.abs(value);
      let scale = 1;
      let suffix = "";
      const selectedUnit = unit === "auto"
        ? absolute >= 1e12 ? "trillions"
          : absolute >= 1e9 ? "billions"
            : absolute >= 1e6 ? "millions"
              : absolute >= 1e3 ? "thousands" : "none"
        : unit;
      if (selectedUnit === "trillions") { scale = 1e12; suffix = " tri"; }
      else if (selectedUnit === "billions") { scale = 1e9; suffix = " bi"; }
      else if (selectedUnit === "millions") { scale = 1e6; suffix = " mi"; }
      else if (selectedUnit === "thousands") { scale = 1e3; suffix = " mil"; }
      return `${formatter.format(value / scale)}${suffix}`;
    };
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

  private onVisualTypeChange = (type: string): void => {
    const option = getVisualOption(type);
    if (this.animationEnabled()) this.renderer.startTransition();
    this.selectedType = option.key;
    this.chartViewport.scrollLeft = 0;
    this.galleryPanel.querySelectorAll<HTMLButtonElement>("[data-visual]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.visual === this.selectedType);
    });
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

  private onRootLeave = (): void => {
    this.root.classList.remove("omnivisual--toolbar-collapsed");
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
    if (!this.settings.display.showTooltips.value) {
      this.host.tooltipService.hide({ immediately: false, isTouchEvent: false });
      return;
    }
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
      const dataItems = [{
          displayName: category,
          value: this.fmt(v),
        }];
      const highlighted = this.model.highlights?.[idx];
      if (highlighted !== undefined && Number.isFinite(highlighted)) {
        dataItems.push({ displayName: "Valor destacado", value: this.fmt(highlighted) });
      }
      if (currentType === "scatter") {
        const x = this.model.xValues?.[idx];
        const y = this.model.yValues?.[idx];
        if (x !== undefined && Number.isFinite(x)) {
          dataItems.push({ displayName: "Eixo X", value: this.fmt(x) });
        }
        if (y !== undefined && Number.isFinite(y)) {
          dataItems.push({ displayName: "Eixo Y", value: this.fmt(y) });
        }
      }
      const latitude = this.model.latitude?.[idx];
      const longitude = this.model.longitude?.[idx];
      if (latitude !== undefined && Number.isFinite(latitude)) {
        dataItems.push({ displayName: "Latitude", value: this.fmt(latitude) });
      }
      if (longitude !== undefined && Number.isFinite(longitude)) {
        dataItems.push({ displayName: "Longitude", value: this.fmt(longitude) });
      }
      const target = this.model.targetValues?.[idx];
      if (target !== undefined && Number.isFinite(target)) {
        dataItems.push({ displayName: "Meta", value: this.fmt(target) });
      }
      this.host.tooltipService.show({
        dataItems,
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
    const canScrollHorizontally =
      this.settings.layout.horizontalScroll.value &&
      ["column", "histogram", "pareto"].includes(this.selectedType);
    if (canScrollHorizontally && (e.shiftKey || e.deltaX !== 0)) {
      e.preventDefault();
      this.chartViewport.scrollLeft += e.deltaX || e.deltaY;
      return;
    }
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
    const type = this.selectedType;
    const display = this.settings.display;
    const labels = this.settings.dataLabels;
    const axes = this.settings.axes;
    const grid = this.settings.grid;
    const legend = this.settings.legend;
    const layout = this.settings.layout;
    const style = this.settings.visualStyle;
    const displayNames = new Set([
      display.showToolbar,
      display.showFieldGuide,
      display.showInfo,
      display.showTooltips,
      display.showTitle,
      display.title,
      display.showSubtitle,
      display.subtitle,
      display.titleAlignment,
      display.titleSize,
      display.subtitleSize,
    ]);
    display.slices = [...displayNames];

    const labelTypes: VisualType[] = [
      "column", "bar", "line", "area", "heatmap", "scatter", "map",
      "funnel", "waterfall", "pareto", "histogram", "pie", "donut",
      "treemap", "bullet", "radar",
    ];
    const hasDataLabels = labelTypes.includes(type);
    labels.slices = hasDataLabels
      ? [
          labels.enabled,
          ...(labels.enabled.value
            ? [
                labels.color,
                labels.fontSize,
                labels.position,
                labels.displayUnits,
                labels.decimalPlaces,
                labels.showBackground,
                ...(labels.showBackground.value ? [labels.backgroundColor] : []),
              ]
            : []),
        ]
      : [];

    const axisTypes: VisualType[] = [
      "column", "bar", "line", "area", "heatmap", "scatter", "map",
      "funnel", "waterfall", "pareto", "histogram", "radar", "bullet",
    ];
    axes.slices = axisTypes.includes(type)
      ? [
          axes.showCategoryLabels,
          axes.showValueLabels,
          ...(type === "line" || type === "scatter" ? [axes.showMarkers] : []),
          ...(axes.showCategoryLabels.value || axes.showValueLabels.value ? [axes.color, axes.fontSize] : []),
        ]
      : [];
    grid.slices = axisTypes.includes(type)
      ? [
          grid.showGrid,
          grid.horizontalGrid,
          grid.verticalGrid,
          ...(grid.showGrid.value ? [grid.color, grid.width] : []),
        ]
      : [];

    const legendTypes: VisualType[] = ["pie", "donut", "treemap"];
    legend.slices = legendTypes.includes(type)
      ? [legend.showLegend, ...(legend.showLegend.value ? [legend.position] : [])]
      : [];

    const barTypes: VisualType[] = ["column", "histogram", "pareto"];
    layout.slices = barTypes.includes(type)
      ? [
          layout.barWidth,
          layout.barSpacing,
          ...(barTypes.includes(type) ? [layout.horizontalScroll] : []),
        ]
      : [];

    const styleSlices = [
      style.useThemeColors,
      style.transparentBackground,
      style.showBorder,
      style.fill,
      style.gradient,
      style.gradientEnd,
      style.background,
      style.textColor,
      style.borderColor,
      style.borderWidth,
      style.cornerRadius,
      style.lineWidth,
      style.markerSize,
    ];
    const styleNames = new Set(["useThemeColors", "transparentBackground", "showBorder"]);
    if (!style.useThemeColors.value) {
      ["fill", "background", "textColor", "gradientEnd"].forEach((name) => styleNames.add(name));
    }
    if (style.showBorder.value) {
      styleNames.add("borderColor");
      styleNames.add("borderWidth");
    }
    if (["column", "bar", "area", "histogram"].includes(type)) {
      styleNames.add("gradient");
      styleNames.add("cornerRadius");
      if (style.gradient.value) styleNames.add("gradientEnd");
    }
    if (["line", "area", "radar", "pareto", "waterfall"].includes(type)) styleNames.add("lineWidth");
    if ((type === "line" || type === "scatter") && axes.showMarkers.value) styleNames.add("markerSize");
    style.slices = styleSlices.filter((slice) => styleNames.has(slice.name));

    const animation = this.settings.animation;
    animation.slices = [
      animation.enabled,
      animation.loop,
      ...(animation.enabled.value && animation.loop.value ? [animation.duration] : []),
    ];
    const table = this.settings.table;
    table.slices = ["table", "matrix", "ranking"].includes(type)
      ? [table.grid, table.rowAlternation]
      : [];
    const gauge = this.settings.gauge;
    gauge.slices = type === "gauge" ? [gauge.min, gauge.max] : [];

    this.settings.cards = [
      display,
      labels,
      axes,
      grid,
      legend,
      layout,
      style,
      this.settings.typography,
      animation,
      table,
      gauge,
    ].filter((card) => card.slices.length > 0);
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
    this.root.removeEventListener("mouseleave", this.onRootLeave);
    this.host.tooltipService.hide({ immediately: true, isTouchEvent: false });
    this.renderer.invalidate();
    this.model = null;
    this.lastDataView = undefined;
    this.layout = null;
    this.root.remove();
  }
}
