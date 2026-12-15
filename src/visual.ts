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
  private galleryButton: HTMLButtonElement;
  private galleryPanel: HTMLDivElement;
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
    typeLabel.textContent = "OMNI STUDIO";
    this.visualSelect = document.createElement("select");
    this.visualSelect.className = "omnivisual__select";
    this.visualSelect.setAttribute("aria-label", "Selecionar tipo de visual");
    for (const option of VISUAL_OPTIONS) {
      const item = document.createElement("option");
      item.value = option.key;
      item.textContent = option.label;
      this.visualSelect.appendChild(item);
    }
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
    galleryHeading.textContent = "Biblioteca de visuais executivos";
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
        this.visualSelect.value = option.key;
        this.onVisualTypeChange();
        this.galleryPanel.hidden = true;
        this.galleryButton.setAttribute("aria-expanded", "false");
      });
      galleryGrid.appendChild(item);
    }
    const templateHeading = document.createElement("div");
    templateHeading.className = "omnivisual__gallery-heading omnivisual__template-heading";
    templateHeading.textContent = "Temas prontos";
    const templateRow = document.createElement("div");
    templateRow.className = "omnivisual__templates";
    for (const preset of [
      { id: "executive", name: "Executive", fill: "#17365D", accent: "#2F75B5", bg: "#FFFFFF", fg: "#263445" },
      { id: "cassi", name: "Institucional", fill: "#075A8F", accent: "#F2C230", bg: "#FFFFFF", fg: "#183247" },
      { id: "dark", name: "Dark premium", fill: "#58A6FF", accent: "#7EE0D3", bg: "#101B2A", fg: "#E7EEF7" },
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "omnivisual__template";
      button.textContent = preset.name;
      button.addEventListener("click", () => {
        this.host.persistProperties({ merge: [{ objectName: "visualStyle", selector: null, properties: {
          useThemeColors: false, fill: { solid: { color: preset.fill } }, gradientEnd: { solid: { color: preset.accent } },
          background: { solid: { color: preset.bg } }, textColor: { solid: { color: preset.fg } }, gradient: false,
        }}] });
        this.galleryPanel.hidden = true;
        this.galleryButton.setAttribute("aria-expanded", "false");
      });
      templateRow.appendChild(button);
    }
    this.galleryPanel.append(galleryHeading, galleryHint, galleryGrid, templateHeading, templateRow);
    this.visualHelp = document.createElement("span");
    this.visualHelp.className = "omnivisual__help";
    this.toolbar.append(typeLabel, this.galleryButton, this.visualHelp);
    this.canvas = document.createElement("canvas");
    this.root.append(this.toolbar, this.galleryPanel, this.canvas);
    this.galleryButton.addEventListener("click", () => {
      this.galleryPanel.hidden = !this.galleryPanel.hidden;
      this.galleryButton.setAttribute("aria-expanded", String(!this.galleryPanel.hidden));
    });
    options.element.appendChild(this.root);
    this.renderer = new CanvasVisualRenderer(this.canvas);
    this.visualSelect.addEventListener("change", this.onVisualTypeChange);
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
      this.visualSelect.value = this.selectedType;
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
    const h = Math.max(1, Math.floor(options.viewport.height));
    this.width = w;
    this.height = h;
    this.renderer.resize(w, this.height, window.devicePixelRatio || 1);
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
    const linearProgress = animate
      ? Math.min(1, (performance.now() - this.animationStart) / 400)
      : 1;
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
      dataLabels: this.settings.display.dataLabels.value,
      showLegend: this.settings.display.showLegend.value,
      showGrid: this.settings.display.showGrid.value,
      horizontalGrid: this.settings.display.horizontalGrid.value,
      verticalGrid: this.settings.display.verticalGrid.value,
      showCategoryLabels: this.settings.display.showCategoryLabels.value,
      showValueLabels: this.settings.display.showValueLabels.value,
      showMarkers: this.settings.display.showMarkers.value,
      tableGrid: this.settings.display.tableGrid.value,
      rowAlternation: this.settings.display.rowAlternation.value,
      showBorder: this.settings.display.showBorder.value,
      gaugeMin: this.settings.display.gaugeMin.value,
      gaugeMax: this.settings.display.gaugeMax.value,
      selected: this.selected,
      formatValue: this.fmt,
      labelOf: (i) => String(this.model?.category?.values[i] ?? ""),
      debugLines: this.diag.enabled ? this.diag.lines() : null,
      fontFamily: String(this.settings.visualStyle.fontFamily.value),
      fontSize: Number(this.settings.visualStyle.fontSize.value),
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
    return this.settings.visualStyle.animation.value &&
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
    if (this.animationEnabled()) this.renderer.startTransition();
    this.selectedType = option.key;
    this.galleryPanel.querySelectorAll<HTMLButtonElement>("[data-visual]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.visual === this.selectedType);
    });
    this.updateVisualHelp();
    this.animationStart = performance.now();
    this.renderer.invalidate();
    this.sched.request(() => this.paint(this.diag.now()));
    this.root.classList.add("omnivisual--toolbar-collapsed");
    this.visualSelect.blur();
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
    const style = this.settings.visualStyle;
    const displayNames = new Set([
      "showToolbar",
      "showFieldGuide",
      "showInfo",
      "showTooltips",
      "showTitle",
      "title",
      "showSubtitle",
      "subtitle",
      "titleAlignment",
      "titleSize",
      "subtitleSize",
      "showBorder",
    ]);
    const axisTypes: VisualType[] = [
      "column", "bar", "line", "area", "heatmap", "scatter",
      "map", "funnel", "waterfall", "pareto", "histogram", "radar",
    ];
    if (axisTypes.includes(type)) {
      [
        "dataLabels",
        "showGrid",
        "horizontalGrid",
        "verticalGrid",
        "showCategoryLabels",
        "showValueLabels",
      ].forEach((name) => displayNames.add(name));
    }
    if (type === "line" || type === "scatter") {
      displayNames.add("showMarkers");
    }
    if (type === "pie" || type === "donut" || type === "treemap") {
      displayNames.add("showLegend");
      displayNames.add("dataLabels");
      displayNames.add("showCategoryLabels");
    }
    if (type === "table" || type === "matrix" || type === "ranking") {
      ["dataLabels", "showCategoryLabels", "tableGrid", "rowAlternation"].forEach((name) => displayNames.add(name));
    }
    if (type === "gauge") {
      ["gaugeMin", "gaugeMax"].forEach((name) => displayNames.add(name));
    }
    if (type === "bullet") {
      ["dataLabels", "showCategoryLabels", "showValueLabels"].forEach((name) => displayNames.add(name));
    }
    display.slices = [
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
      display.dataLabels,
      display.showLegend,
      display.showGrid,
      display.horizontalGrid,
      display.verticalGrid,
      display.showCategoryLabels,
      display.showValueLabels,
      display.showMarkers,
      display.tableGrid,
      display.rowAlternation,
      display.showBorder,
      display.gaugeMin,
      display.gaugeMax,
    ].filter((slice) => displayNames.has(slice.name));

    const styleNames = new Set([
      "useThemeColors",
      "transparentBackground",
      "fontFamily",
      "fontSize",
      "animation",
    ]);
    if (!style.useThemeColors.value) {
      ["fill", "background", "textColor"].forEach((name) => styleNames.add(name));
    }
    if (!style.useThemeColors.value && display.showBorder.value) styleNames.add("borderColor");
    if (type === "column" || type === "bar" || type === "area" || type === "histogram") {
      ["gradient", "cornerRadius"].forEach((name) => styleNames.add(name));
    }
    if (type === "line" || type === "area" || type === "radar" || type === "pareto") styleNames.add("lineWidth");
    if ((type === "line" || type === "scatter") && display.showMarkers.value) styleNames.add("markerSize");
    if (display.showBorder.value) styleNames.add("borderWidth");
    if (style.gradient.value || type === "waterfall") styleNames.add("gradientEnd");
    style.slices = [
      style.useThemeColors,
      style.transparentBackground,
      style.fill,
      style.gradient,
      style.gradientEnd,
      style.background,
      style.textColor,
      style.borderColor,
      style.borderWidth,
      style.cornerRadius,
      style.fontFamily,
      style.fontSize,
      style.lineWidth,
      style.markerSize,
      style.animation,
    ].filter((slice) => styleNames.has(slice.name));
    this.settings.cards = [display, style];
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
    this.root.removeEventListener("mouseleave", this.onRootLeave);
    this.host.tooltipService.hide({ immediately: true, isTouchEvent: false });
    this.renderer.invalidate();
    this.model = null;
    this.lastDataView = undefined;
    this.layout = null;
    this.root.remove();
  }
}
