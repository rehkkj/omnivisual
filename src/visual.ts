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
  private canvasViewport: HTMLDivElement;
  private galleryButton: HTMLButtonElement;
  private matrixToggleButton: HTMLButtonElement;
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
  private dataLabelFmt: (n: number) => string = (n) => String(n);
  private hasHighlights = false;
  private layout: CanvasVisualLayout | null = null;
  private selected = new Set<number>();
  private previousSelected = new Set<number>();
  private selectedCategoryKeys = new Set<string>();
  private width = 0; private height = 0;
  private fg = "#333"; private bg = "#fff";
  private themeColorForKey: (key: string) => string = (key) => key;

  private viewModeSkips = 0;
  private mouse: MouseEvent | null = null;
  private mouseRaf = 0;
  private animationStart = 0;
  private selectionAnimationStart = 0;
  private localSelectionPending = false;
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
    this.matrixToggleButton = document.createElement("button");
    this.matrixToggleButton.className = "omnivisual__gallery-trigger";
    this.matrixToggleButton.type = "button";
    this.matrixToggleButton.textContent = "Recolher matriz";
    this.matrixToggleButton.hidden = true;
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
    this.galleryPanel.append(galleryHeading, galleryHint, galleryGrid);
    this.visualHelp = document.createElement("span");
    this.visualHelp.className = "omnivisual__help";
    this.toolbar.append(typeLabel, this.galleryButton, this.matrixToggleButton, this.visualHelp);
    this.canvasViewport = document.createElement("div");
    this.canvasViewport.className = "omnivisual__canvas-viewport";
    this.canvas = document.createElement("canvas");
    this.canvasViewport.appendChild(this.canvas);
    this.root.append(this.toolbar, this.galleryPanel, this.canvasViewport);
    this.galleryButton.addEventListener("click", () => {
      this.galleryPanel.hidden = !this.galleryPanel.hidden;
      this.galleryButton.setAttribute("aria-expanded", String(!this.galleryPanel.hidden));
    });
    this.matrixToggleButton.addEventListener("click", this.onMatrixExpansionToggle);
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
    const previousAnimation = this.settings.animation.enabled.value;
    const previousAnimationLoop = this.settings.animation.loop.value;
    const previousAnimationDuration = this.settings.animation.duration.value;

    this.settings = this.fmtService.populateFormattingSettingsModel(VisualSettings, dv);
    const formattingObjects = dv?.metadata?.objects;
    const newDataLabelsEnabled = formattingObjects?.["dataLabels"]?.["enabled"];
    const legacyDataLabelsEnabled = formattingObjects?.["display"]?.["dataLabels"];
    if (typeof newDataLabelsEnabled !== "boolean" && typeof legacyDataLabelsEnabled === "boolean") {
      this.settings.dataLabels.enabled.value = legacyDataLabelsEnabled;
    }
    this.toolbar.style.display = this.settings.display.showToolbar.value ? "" : "none";
    const viewportWidth = Math.max(1, Math.floor(options.viewport.width));
    const viewportHeight = Math.max(1, Math.floor(options.viewport.height));
    this.root.classList.toggle(
      "omnivisual--compact",
      viewportWidth < 360 || viewportHeight < 220,
    );
    this.visualHelp.hidden =
      !this.settings.display.showFieldGuide.value || !this.settings.display.showInfo.value;
    if (!this.settings.display.showTooltips.value) {
      this.host.tooltipService.hide({ immediately: true, isTouchEvent: false });
    }
    this.diag.enabled = this.settings.general.debug.value;
    const dataUpdate = (type & powerbi.VisualUpdateType.Data) !== 0;
    const newDataView = dv !== undefined && dv !== this.lastDataView;
    const dataChanged = dataUpdate || newDataView;
    if (dataChanged) this.host.tooltipService.hide({ immediately: true, isTouchEvent: false });
    const configuredType = getVisualOption(String(this.settings.general.chartType.value.value)).key;
    if (this.selectedType !== configuredType) {
      this.selectedType = configuredType;
      this.animationStart = performance.now();
      this.visualSelect.value = this.selectedType;
      this.galleryPanel.querySelectorAll<HTMLButtonElement>("[data-visual]").forEach((button) => {
        button.classList.toggle("is-active", button.dataset.visual === this.selectedType);
      });
      this.updateVisualHelp();
      this.renderer.invalidate();
    }
    if (
      previousAnimation !== this.settings.animation.enabled.value ||
      previousAnimationLoop !== this.settings.animation.loop.value ||
      previousAnimationDuration !== this.settings.animation.duration.value
    ) {
      this.animationStart = performance.now();
    }
    this.matrixToggleButton.hidden =
      this.selectedType !== "matrix" || !this.settings.table.showSubcategories.value;
    if (this.selectedType === "matrix") {
      this.matrixToggleButton.textContent = this.renderer.areAllMatrixGroupsExpanded()
        ? "Recolher matriz"
        : "Expandir matriz";
      this.matrixToggleButton.setAttribute(
        "aria-expanded",
        String(this.renderer.areAllMatrixGroupsExpanded()),
      );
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
      const previousModel = this.model;
      this.model = buildModel(dv);
      this.hasHighlights = this.model?.highlights?.some(Number.isFinite) ?? false;
      this.diag.stats.transformMs = this.diag.enabled ? performance.now() - tt : 0;
      this.renderer.invalidate();
      const visualDataSame = this.sameVisualData(previousModel, this.model);
      if (!visualDataSame) {
        this.animationStart = performance.now();
      }
      const highlightsChanged = !this.sameHighlights(previousModel, this.model);
      if (highlightsChanged) {
        this.selectionAnimationStart = performance.now();
        this.previousSelected = visualDataSame ? new Set(this.selected) : new Set();
        if (visualDataSame && previousModel?.highlights) {
          for (let index = 0; index < previousModel.highlights.length; index++) {
            if (Number.isFinite(previousModel.highlights[index])) this.previousSelected.add(index);
          }
        }
      }
      if (this.localSelectionPending) {
        this.localSelectionPending = false;
      } else if (highlightsChanged || (!this.hasHighlights && !visualDataSame)) {
        this.selectedCategoryKeys.clear();
      }
      if (this.hasHighlights) {
        this.selected.clear();
      } else {
        this.syncSelectedCategories();
      }
      this.diag.stats.received = this.model?.rowCount ?? 0;
      this.fmt = this.makeFormatter(this.model?.format);
    }

    const w = viewportWidth;
    this.width = w;
    this.height = Math.max(
      1,
      Math.floor(
        this.canvasViewport.clientHeight ||
          options.viewport.height - (this.toolbar.style.display === "none" ? 0 : this.toolbar.offsetHeight),
      ),
    );
    const horizontalScroll =
      this.selectedType === "column" && this.settings.layout.horizontalScroll.value;
    this.canvasViewport.classList.toggle("omnivisual__canvas-viewport--scroll", horizontalScroll);
    const contentWidth = horizontalScroll && this.model
      ? Math.min(
          8192,
          Math.max(w, this.model.rowCount * Math.max(12, Number(this.settings.layout.barSpacing.value) + 18) + 72),
        )
      : w;
    this.renderer.resize(contentWidth, this.height, window.devicePixelRatio || 1);
    this.root.style.setProperty("--omnivisual-width", `${w}px`);
    this.visualHelp.hidden =
      !this.settings.display.showFieldGuide.value ||
      !this.settings.display.showInfo.value ||
      w < 360;

    const pal = this.host.colorPalette;
    const useThemeColors = this.settings.visualStyle.useThemeColors.value;
    this.themeColorForKey = (key) =>
      pal.isHighContrast ? pal.foreground.value : pal.getColor(key).value;
    this.fg = this.settings.visualStyle.textColor.value.value || "#000000";
    this.bg = useThemeColors
      ? pal.background?.value || "#fff"
      : this.settings.visualStyle.background.value.value;
    this.root.style.setProperty("--omnivisual-foreground", this.fg);
    this.dataLabelFmt = this.makeDataLabelFormatter();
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
    const tableType = type === "table" || type === "matrix" || type === "ranking";
    const animate = !tableType && this.animationEnabled();
    const loop = animate && this.settings.animation.loop.value;
    const duration = Math.max(200, Number(this.settings.animation.duration.value));
    const elapsed = Math.max(0, performance.now() - this.animationStart);
    const cycle = loop ? (elapsed % (duration * 2)) / duration : Math.min(1, elapsed / duration);
    const phase = loop && cycle > 1 ? 2 - cycle : cycle;
    const progress = 1 - Math.pow(1 - Math.min(1, phase), 3);
    const selectionProgress = animate && this.selectionAnimationStart
      ? Math.min(1, (performance.now() - this.selectionAnimationStart) / 220)
      : 1;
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
      animationEasing: String(this.settings.animation.easing.value.value),
      animationStagger: Number(this.settings.animation.stagger.value),
      foreground: this.fg,
      themeColorForKey: this.themeColorForKey,
      useThemeColors: this.settings.visualStyle.useThemeColors.value,
      borderColor: this.settings.visualStyle.useThemeColors.value
        ? this.fg
        : this.settings.visualStyle.borderColor.value.value,
      borderWidth: Number(this.settings.visualStyle.borderWidth.value.value),
      cornerRadius: Number(this.settings.visualStyle.cornerRadius.value.value),
      lineWidth: Number(this.settings.visualStyle.lineWidth.value.value),
      lineStyle: String(this.settings.visualStyle.lineStyle.value.value),
      markerSize: Number(this.settings.visualStyle.markerSize.value.value),
      markerShape: String(this.settings.lines.markerShape.value.value),
      markerBorderWidth: Number(this.settings.lines.markerBorderWidth.value),
      markerOpacity: Number(this.settings.lines.markerOpacity.value),
      lineOpacity: Number(this.settings.lines.lineOpacity.value),
      lineInterpolation: String(this.settings.lines.interpolation.value.value),
      temporalComparison: String(this.settings.temporal.comparison.value.value),
      temporalShowArrow: this.settings.temporal.showArrow.value,
      temporalShowPercent: this.settings.temporal.showPercent.value,
      title: this.settings.display.title.value.trim() || this.defaultTitle(),
      subtitle: this.settings.display.subtitle.value,
      showTitle: this.settings.display.showTitle.value,
      showSubtitle: this.settings.display.showSubtitle.value,
      titleAlignment: String(this.settings.display.titleAlignment.value.value),
      titleSize: Number(this.settings.display.titleSize.value),
      titleColor: this.settings.display.titleColor.value.value || "#000000",
      titleBold: this.settings.display.titleBold.value,
      titleItalic: this.settings.display.titleItalic.value,
      titleUnderline: this.settings.display.titleUnderline.value,
      titleBackground: this.settings.display.titleBackground.value,
      titleBackgroundColor: this.settings.display.titleBackgroundColor.value.value,
      subtitleSize: Number(this.settings.display.subtitleSize.value),
      showFieldGuide: this.settings.display.showFieldGuide.value,
      showInfo: this.settings.display.showInfo.value,
      dataLabels: this.settings.dataLabels.enabled.value,
      formatDataLabel: this.dataLabelFmt,
      dataLabelColor: this.settings.dataLabels.color.value.value,
      dataLabelPosition: String(this.settings.dataLabels.position.value.value),
      dataLabelShowBackground: this.settings.dataLabels.showBackground.value,
      dataLabelBackground: this.settings.dataLabels.background.value.value,
      dataLabelFontSize: Number(this.settings.dataLabels.fontSize.value),
      dataLabelBold: this.settings.dataLabels.bold.value,
      dataLabelItalic: this.settings.dataLabels.italic.value,
      dataLabelUnderline: this.settings.dataLabels.underline.value,
      dataLabelRotation: Number(this.settings.dataLabels.rotation.value),
      dataLabelOpacity: Number(this.settings.dataLabels.opacity.value),
      dataLabelBackgroundOpacity: Number(this.settings.dataLabels.backgroundOpacity.value),
      barWidth: Number(this.settings.layout.barWidth.value),
      barSpacing: Number(this.settings.layout.barSpacing.value),
      categorySpacing: Number(this.settings.layout.categorySpacing.value),
      seriesSpacing: Number(this.settings.layout.seriesSpacing.value),
      barOrientation: String(this.settings.layout.orientation.value.value),
      barGrouping: String(this.settings.layout.grouping.value.value),
      selectionProgress,
      tableRowHeight: Number(this.settings.table.rowHeight.value),
      tableCategoryWidth: Number(this.settings.table.categoryWidth.value),
      tableSortBy: String(this.settings.table.sortBy.value.value),
      tableSortOrder: String(this.settings.table.sortOrder.value.value),
      tableShowHeader: this.settings.table.showHeader.value,
      tableShowRank: this.settings.table.showRank.value,
      tableShowValues: this.settings.table.showValues.value,
      tableShowSubcategories: this.settings.table.showSubcategories.value,
      tableShowGroupTotals: this.settings.table.showGroupTotals.value,
      tableShowVerticalGrid: this.settings.table.showVerticalGrid.value,
      tableCategoryHeader: this.settings.table.categoryHeader.value,
      tableValueHeader: this.settings.table.valueHeader.value,
      tableHeaderBackground: this.settings.table.headerBackground.value.value,
      tableHeaderTextColor: this.settings.table.headerTextColor.value.value,
      tableRowBackground: this.settings.table.rowBackground.value.value,
      tableAlternateRowBackground: this.settings.table.alternateRowBackground.value.value,
      tableGroupBackground: this.settings.table.groupBackground.value.value,
      tableCategoryTextColor: this.settings.table.categoryTextColor.value.value,
      tableSubcategoryTextColor: this.settings.table.subcategoryTextColor.value.value,
      tableGroupTextColor: this.settings.table.groupTextColor.value.value,
      tableGridColor: this.settings.table.gridColor.value.value,
      tableHeaderFontSize: Number(this.settings.table.headerFontSize.value),
      tableCategoryFontSize: Number(this.settings.table.categoryFontSize.value),
      tableSubcategoryFontSize: Number(this.settings.table.subcategoryFontSize.value),
      tableShowGrandTotals: this.settings.table.showGrandTotals.value,
      tableGrandTotalText: this.settings.table.grandTotalText.value,
      tableSubtotalText: this.settings.table.subtotalText.value,
      tableHierarchyIndent: Number(this.settings.table.hierarchyIndent.value),
      tableTotalFontSize: Number(this.settings.table.totalFontSize.value),
      showLegend: this.settings.display.showLegend.value,
      legendPosition: String(this.settings.legend.position.value.value),
      legendAlignment: String(this.settings.legend.alignment.value.value),
      legendFontSize: Number(this.settings.legend.fontSize.value),
      legendTextColor: this.settings.legend.textColor.value.value,
      legendBackground: this.settings.legend.background.value.value,
      legendBackgroundOpacity: Number(this.settings.legend.backgroundOpacity.value),
      legendItemSize: Number(this.settings.legend.itemSize.value),
      legendColumns: Number(this.settings.legend.columns.value),
      showGrid: this.settings.display.showGrid.value,
      horizontalGrid: this.settings.display.horizontalGrid.value,
      verticalGrid: this.settings.display.verticalGrid.value,
      showCategoryLabels: this.settings.display.showCategoryLabels.value,
      showValueLabels: this.settings.display.showValueLabels.value,
      showMarkers: this.settings.display.showMarkers.value,
      xAxisTitle: this.settings.axes.xAxisTitle.value.trim() ||
        (type === "bar"
          ? this.model?.measureName ?? ""
          : type === "scatter"
            ? this.model?.xMeasureName ?? ""
            : this.model?.categoryLevels.map((column) => column.source.displayName).join(" / ") ??
              String(this.model?.category?.source.displayName ?? "")),
      yAxisTitle: this.settings.axes.yAxisTitle.value.trim() ||
        (type === "bar"
          ? this.model?.categoryLevels.map((column) => column.source.displayName).join(" / ") ??
            String(this.model?.category?.source.displayName ?? "")
          : type === "scatter"
            ? this.model?.yMeasureName ?? ""
            : this.model?.measureName ?? ""),
      showXAxis: this.settings.axes.showXAxis.value,
      showXAxisValues: this.settings.axes.showXAxisValues.value,
      showXAxisTitle: this.settings.axes.showXAxisTitle.value,
      showYAxis: this.settings.axes.showYAxis.value,
      showYAxisValues: this.settings.axes.showYAxisValues.value,
      showYAxisTitle: this.settings.axes.showYAxisTitle.value,
      axisLabelColor: this.settings.axes.labelColor.value.value || "#000000",
      axisLabelFontSize: Number(this.settings.axes.labelFontSize.value),
      categoryLabelRotation: String(this.settings.axes.categoryLabelRotation.value.value),
      axisTitleFontSize: Number(this.settings.axes.titleFontSize.value),
      axisLabelBold: this.settings.axes.labelBold.value,
      axisLabelItalic: this.settings.axes.labelItalic.value,
      axisTitleBold: this.settings.axes.titleBold.value,
      axisTitleItalic: this.settings.axes.titleItalic.value,
      xFontFamily: String(this.settings.axes.xFontFamily.value.value),
      yFontFamily: String(this.settings.axes.yFontFamily.value.value),
      xAlignment: String(this.settings.axes.xAlignment.value.value),
      yAlignment: String(this.settings.axes.yAlignment.value.value),
      xSpacing: Number(this.settings.axes.xSpacing.value),
      ySpacing: Number(this.settings.axes.ySpacing.value),
      pieLabelMode: String(this.settings.pie.labelMode.value.value),
      pieHoleSize: Number(this.settings.pie.holeSize.value),
      pieLegendPosition: String(this.settings.pie.legendPosition.value.value),
      pieLegendColor: this.settings.pie.legendColor.value.value,
      pieLegendFontSize: Number(this.settings.pie.legendFontSize.value),
      tableGrid: this.settings.display.tableGrid.value,
      rowAlternation: this.settings.display.rowAlternation.value,
      showBorder: this.settings.display.showBorder.value,
      gaugeMin: this.settings.display.gaugeMin.value,
      gaugeMax: this.settings.display.gaugeMax.value,
      selected: this.selected,
      previousSelected: this.previousSelected,
      hasHighlights: this.hasHighlights,
      formatValue: this.fmt,
      labelOf: (i) => String(this.model?.category?.values[i] ?? ""),
      debugLines: this.diag.enabled ? this.diag.lines() : null,
      fontFamily: String(this.settings.visualStyle.fontFamily.value.value),
      fontSize: Number(this.settings.visualStyle.fontSize.value),
    });
    this.layout = res.layout;
    if (selectionProgress >= 1) this.previousSelected.clear();
    if (this.diag.enabled) {
      const now = performance.now();
      this.diag.stats.rendered = res.drawn;
      this.diag.stats.renderMs = now - t;
      this.diag.stats.totalMs = now - startedAt;
      this.diag.stats.skippedRenders = this.sched.coalesced + this.viewModeSkips;
      this.diag.sampleHeap();
    }
    if ((animate && (loop || progress < 1)) || selectionProgress < 1) {
      this.sched.request(() => this.paint(startedAt));
    }
  }

  private sameVisualData(previous: Model | null, next: Model | null): boolean {
    if (!previous || !next || previous.rowCount !== next.rowCount) return false;
    const equalArray = (
      left: Float64Array | null,
      right: Float64Array | null,
    ): boolean => {
      if (left === right) return true;
      if (!left || !right || left.length !== right.length) return false;
      for (let index = 0; index < left.length; index++) {
        if (!Object.is(left[index], right[index])) return false;
      }
      return true;
    };
    const equalCategory = (
      left: powerbi.DataViewCategoryColumn | null,
      right: powerbi.DataViewCategoryColumn | null,
    ): boolean => {
      if (left === right) return true;
      if (!left || !right || left.values.length !== right.values.length) return false;
      for (let index = 0; index < left.values.length; index++) {
        if (!Object.is(left.values[index], right.values[index])) return false;
      }
      return true;
    };
    const equalCategoryLevels = (
      left: powerbi.DataViewCategoryColumn[],
      right: powerbi.DataViewCategoryColumn[],
    ): boolean => left.length === right.length &&
      left.every((column, index) => equalCategory(column, right[index]));
    return equalArray(previous.values, next.values) &&
      equalArray(previous.xValues, next.xValues) &&
      equalArray(previous.yValues, next.yValues) &&
      equalArray(previous.latitude, next.latitude) &&
      equalArray(previous.longitude, next.longitude) &&
      equalArray(previous.targetValues, next.targetValues) &&
      equalCategory(previous.category, next.category) &&
      equalCategoryLevels(previous.categoryLevels, next.categoryLevels) &&
      equalCategory(previous.subcategory, next.subcategory);
  }

  private sameHighlights(previous: Model | null, next: Model | null): boolean {
    const previousHighlights = previous?.highlights;
    const nextHighlights = next?.highlights;
    const left = previousHighlights?.some(Number.isFinite) ? previousHighlights : null;
    const right = nextHighlights?.some(Number.isFinite) ? nextHighlights : null;
    if (left === right) return true;
    if (!left || !right || left.length !== right.length) return false;
    for (let index = 0; index < left.length; index++) {
      if (!Object.is(left[index], right[index])) return false;
    }
    return true;
  }

  private categoryKey(index: number): string {
    const value = this.model?.category?.values[index];
    const categoryLevels = this.model?.categoryLevels ?? [];
    const categoryKey = categoryLevels.length > 0
      ? categoryLevels.map((column) => {
          const levelValue = column.values[index];
          return `${typeof levelValue}:${String(levelValue ?? "")}`;
        }).join("\u001f")
      : `${typeof value}:${String(value ?? "")}`;
    const subcategory = this.selectedType === "matrix" ? this.model?.subcategory?.values[index] : undefined;
    return subcategory === undefined
      ? categoryKey
      : `${categoryKey}\u001f${typeof subcategory}:${String(subcategory ?? "")}`;
  }

  private syncSelectedCategories(): void {
    this.selected.clear();
    if (!this.model?.category || this.selectedCategoryKeys.size === 0) return;
    for (let index = 0; index < this.model.category.values.length; index++) {
      if (this.selectedCategoryKeys.has(this.categoryKey(index))) this.selected.add(index);
    }
  }

  private makeDataLabelFormatter(): (n: number) => string {
    const unit = String(this.settings.dataLabels.displayUnits.value.value);
    const precision = Math.max(0, Math.min(10, Number(this.settings.dataLabels.decimalPlaces.value)));
    const formatter = valueFormatter.create({
      format: this.model?.format,
      value: 1,
      precision,
    });
    return (value) => {
      if (!Number.isFinite(value)) return "";
      const absolute = Math.abs(value);
      const selectedUnit = unit === "auto"
        ? absolute >= 1e12 ? "trillions"
          : absolute >= 1e9 ? "billions"
            : absolute >= 1e6 ? "millions"
              : absolute >= 1e3 ? "thousands" : "none"
        : unit;
      const scales: Record<string, { scale: number; suffix: string }> = {
        trillions: { scale: 1e12, suffix: " tri" },
        billions: { scale: 1e9, suffix: " bi" },
        millions: { scale: 1e6, suffix: " mi" },
        thousands: { scale: 1e3, suffix: " mil" },
      };
      const { scale, suffix } = scales[selectedUnit] ?? { scale: 1, suffix: "" };
      return `${formatter.format(value / scale)}${suffix}`;
    };
  }

  private animationEnabled(): boolean {
    return this.settings.animation.enabled.value &&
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

  private defaultTitle(): string {
    const model = this.model;
    const measure = model?.measureName.trim();
    const categoryNames = model?.categoryLevels
      .map((column) => column.source.displayName)
      .filter(Boolean);
    if (measure && categoryNames?.length) return `${measure} por ${categoryNames.join(" / ")}`;
    if (measure) return measure;
    return getVisualOption(this.selectedType).label;
  }

  private onVisualTypeChange = (): void => {
    const option = getVisualOption(this.visualSelect.value);
    this.selectedType = option.key;
    this.matrixToggleButton.hidden =
      this.selectedType !== "matrix" || !this.settings.table.showSubcategories.value;
    if (this.selectedType === "matrix") {
      const expanded = this.renderer.areAllMatrixGroupsExpanded();
      this.matrixToggleButton.textContent = expanded
        ? "Recolher matriz"
        : "Expandir matriz";
      this.matrixToggleButton.setAttribute("aria-expanded", String(expanded));
    }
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

  private onMatrixExpansionToggle = (): void => {
    const expanded = this.renderer.toggleMatrixExpansion();
    this.matrixToggleButton.textContent = expanded ? "Recolher matriz" : "Expandir matriz";
    this.matrixToggleButton.setAttribute("aria-expanded", String(expanded));
    this.sched.request(() => this.paint(this.diag.now()));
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
      const category = this.model.categoryLevels
        .map((column) => String(column.values[idx] ?? ""))
        .filter(Boolean)
        .join(" / ") || String(this.model.category?.values[idx] ?? this.model.measureName);
      const dataItems = [{
          displayName: category,
          value: this.fmt(v),
        }];
      for (const tooltipLevel of this.model.tooltipLevels) {
        const tooltipValue = tooltipLevel.values[idx];
        if (tooltipValue !== undefined && tooltipValue !== null) {
          dataItems.push({
            displayName: String(tooltipLevel.source.displayName ?? "Campo adicional"),
            value: String(tooltipValue),
          });
        }
      }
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
    const builder = this.host.createSelectionIdBuilder();
    const categories = this.model.categoryLevels.length > 0
      ? this.model.categoryLevels
      : [this.model.category];
    categories.forEach((column) => builder.withCategory(column, idx));
    if (this.selectedType === "matrix" && this.model.subcategory) {
      builder.withCategory(this.model.subcategory, idx);
    }
    return builder.createSelectionId();
  }

  private onClick = (e: MouseEvent): void => {
    const L = this.layout;
    if (!L || !this.model) return;
    const pos = this.hit(e);
    if (pos < 0) {
      this.localSelectionPending = true;
      this.selection.clear();
      this.previousSelected = new Set(this.selected);
      this.selected.clear();
      this.selectedCategoryKeys.clear();
    } else if (this.model.category) {
      const idx = L.index[pos];
      if (idx === undefined) return;
      if (this.selectedType === "matrix" && L.matrixRowKinds?.[pos] === 1) {
        const groupKey = L.matrixGroupKeys?.[pos];
        if (groupKey) {
          const allExpanded = this.renderer.toggleMatrixGroup(groupKey);
          this.matrixToggleButton.textContent = allExpanded ? "Recolher matriz" : "Expandir matriz";
          this.matrixToggleButton.setAttribute("aria-expanded", String(allExpanded));
          this.sched.request(() => this.paint(this.diag.now()));
          return;
        }
      }
      this.previousSelected = new Set(this.selected);
      const key = this.categoryKey(idx);
      const multiSelect = e.ctrlKey || e.metaKey;
      const onlySelected = !multiSelect &&
        this.selectedCategoryKeys.size === 1 &&
        this.selectedCategoryKeys.has(key);
      this.localSelectionPending = true;
      if (onlySelected) {
        this.selection.clear();
      } else {
        this.selection.select(this.idFor(idx), multiSelect);
      }
      if (multiSelect) {
        if (this.selectedCategoryKeys.has(key)) this.selectedCategoryKeys.delete(key);
        else this.selectedCategoryKeys.add(key);
      } else {
        this.selectedCategoryKeys.clear();
        if (!onlySelected) this.selectedCategoryKeys.add(key);
      }
      this.syncSelectedCategories();
    }
    this.selectionAnimationStart = performance.now();
    this.sched.request(() => this.paint(this.diag.now()));
  };

  private onWheel = (e: WheelEvent): void => {
    if (this.selectedType !== "table" &&
        this.selectedType !== "matrix" &&
        this.selectedType !== "ranking" &&
        this.selectedType !== "bullet") return;
    if (!this.model || !this.layout || this.layout.total <= this.layout.count) return;
    e.preventDefault();
    this.renderer.scrollRows(e.deltaY > 0 ? 3 : -3, this.layout.total);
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
      "titleBold",
      "titleItalic",
      "titleUnderline",
      "titleBackground",
      "subtitleSize",
      "showBorder",
    ]);
    if (!style.useThemeColors.value) displayNames.add("titleColor");
    if (display.titleBackground.value) displayNames.add("titleBackgroundColor");
    const axisTypes: VisualType[] = [
      "column", "bar", "line", "area", "heatmap", "scatter",
      "funnel", "waterfall", "pareto", "histogram", "radar",
    ];
    const categoryRotationTypes: VisualType[] = ["column", "line", "area", "histogram"];
    if (axisTypes.includes(type)) {
      [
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
    if (type === "pie" || type === "donut") {
      displayNames.add("showLegend");
    }
    if (type === "pie" || type === "donut" || type === "treemap") {
      displayNames.add("showCategoryLabels");
    }
    if (type === "table" || type === "matrix" || type === "ranking") {
      ["showCategoryLabels", "tableGrid", "rowAlternation"].forEach((name) => displayNames.add(name));
    }
    if (type === "gauge") {
      ["gaugeMin", "gaugeMax"].forEach((name) => displayNames.add(name));
    }
    if (type === "bullet") {
      ["showCategoryLabels", "showValueLabels"].forEach((name) => displayNames.add(name));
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
      display.titleColor,
      display.titleBold,
      display.titleItalic,
      display.titleUnderline,
      display.titleBackground,
      display.titleBackgroundColor,
      display.subtitleSize,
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

    this.settings.axes.slices = axisTypes.includes(type)
      ? [
          this.settings.axes.xAxisTitle,
          this.settings.axes.yAxisTitle,
          ...(!style.useThemeColors.value ? [this.settings.axes.labelColor] : []),
          this.settings.axes.labelFontSize,
          ...(categoryRotationTypes.includes(type) ? [this.settings.axes.categoryLabelRotation] : []),
          this.settings.axes.titleFontSize,
          this.settings.axes.labelBold,
          this.settings.axes.labelItalic,
          this.settings.axes.titleBold,
          this.settings.axes.titleItalic,
        ]
      : [];
    this.settings.pie.slices = type === "pie" || type === "donut"
      ? [
          this.settings.pie.labelMode,
          ...(display.showLegend.value
            ? [
                this.settings.pie.legendPosition,
                this.settings.pie.legendColor,
                this.settings.pie.legendFontSize,
              ]
            : []),
          ...(type === "donut" ? [this.settings.pie.holeSize] : []),
        ]
      : [];

    const dataLabelNames = new Set([
      "enabled",
      "color",
      "displayUnits",
      "decimalPlaces",
      "showBackground",
      "fontSize",
      "bold",
      "italic",
    ]);
    if (["column", "bar", "line", "area", "waterfall", "pareto", "bullet"].includes(type)) {
      dataLabelNames.add("position");
    }
    if (this.settings.dataLabels.showBackground.value) dataLabelNames.add("background");
    this.settings.dataLabels.slices = this.settings.dataLabels.slices.filter((slice) =>
      dataLabelNames.has(slice.name),
    );

    const layoutNames = new Set<string>();
    if (type === "column" || type === "bar") {
      ["barWidth", "barSpacing"].forEach((name) => layoutNames.add(name));
    }
    if (type === "column") {
      layoutNames.add("horizontalScroll");
    }
    this.settings.layout.slices = this.settings.layout.slices.filter((slice) =>
      layoutNames.has(slice.name),
    );

    this.settings.animation.slices = [
      this.settings.animation.enabled,
      ...(this.settings.animation.enabled.value
        ? [this.settings.animation.loop, this.settings.animation.duration]
        : []),
    ];

    const tableTypes: VisualType[] = ["table", "matrix", "ranking"];
    const tableNames = new Set([
      "rowHeight",
      "categoryWidth",
      "sortBy",
      "sortOrder",
      "showHeader",
      "showValues",
      "showVerticalGrid",
      "categoryHeader",
      "valueHeader",
      "headerBackground",
      "headerTextColor",
      "rowBackground",
      "alternateRowBackground",
      "categoryTextColor",
      "gridColor",
      "headerFontSize",
      "categoryFontSize",
    ]);
    if (type === "matrix") {
      [
        "showSubcategories",
        "showGroupTotals",
        "groupBackground",
        "subcategoryTextColor",
        "groupTextColor",
        "subcategoryFontSize",
      ].forEach((name) => tableNames.add(name));
    }
    if (type === "ranking") tableNames.add("showRank");
    this.settings.table.slices = this.settings.table.slices.filter((slice) =>
      tableNames.has(slice.name),
    );

    const styleNames = new Set([
      "useThemeColors",
      "transparentBackground",
      "fontFamily",
      "fontSize",
    ]);
    if (!style.useThemeColors.value) {
      ["fill", "background", "textColor"].forEach((name) => styleNames.add(name));
    }
    if (!style.useThemeColors.value && display.showBorder.value) styleNames.add("borderColor");
    if (type === "column" || type === "bar" || type === "area" || type === "histogram") {
      ["gradient", "cornerRadius"].forEach((name) => styleNames.add(name));
    }
    if (type === "line" || type === "area") {
      styleNames.add("lineWidth");
      styleNames.add("lineStyle");
    }
    if (type === "radar" || type === "pareto") styleNames.add("lineWidth");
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
      style.lineStyle,
      style.markerSize,
    ].filter((slice) => styleNames.has(slice.name));
    this.settings.cards = [
      this.settings.general,
      display,
      ...(axisTypes.includes(type) ? [this.settings.axes] : []),
      ...(type === "pie" || type === "donut" ? [this.settings.pie] : []),
      ...(["column", "bar", "line", "area", "heatmap", "scatter", "map", "pie", "donut", "treemap", "funnel", "waterfall", "pareto", "histogram", "bullet", "radar"].includes(type)
        ? [this.settings.dataLabels]
        : []),
      this.settings.layout,
      ...(["table", "matrix", "ranking"].includes(type) ? [] : [this.settings.animation]),
      ...(tableTypes.includes(type) ? [this.settings.table] : []),
      style,
    ];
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
