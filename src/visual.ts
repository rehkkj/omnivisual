import "./../style/visual.less";
import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import { valueFormatter } from "powerbi-visuals-utils-formattingutils";
import { VisualSettings } from "./settings";
import { buildModel, Model } from "./data/DataModel";
import { BarRenderer, Layout } from "./render/BarRenderer";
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
  private canvas: HTMLCanvasElement;
  private renderer: BarRenderer;
  private sched = new RenderScheduler();
  private diag = new Diagnostics();
  private fmtService = new FormattingSettingsService();
  private selection: ISelectionManager;

  private settings = new VisualSettings();
  private model: Model | null = null;
  private lastDataView: powerbi.DataView | undefined;
  private fmt: (n: number) => string = (n) => String(n);
  private layout: Layout | null = null;
  private selected = new Set<number>();
  private width = 0; private height = 0;
  private fg = "#333"; private bg = "#fff";

  private viewModeSkips = 0;
  private mouse: MouseEvent | null = null;
  private mouseRaf = 0;

  constructor(options: VisualConstructorOptions) {
    this.host = options.host;
    this.selection = this.host.createSelectionManager();
    this.root = document.createElement("div");
    this.root.className = "omnivisual";
    this.canvas = document.createElement("canvas");
    this.root.appendChild(this.canvas);
    options.element.appendChild(this.root);
    this.renderer = new BarRenderer(this.canvas);

    this.canvas.addEventListener("mousemove", this.onMove);
    this.canvas.addEventListener("mouseleave", this.onLeave);
    this.canvas.addEventListener("click", this.onClick);
    this.canvas.addEventListener("contextmenu", this.onContext);
  }

  public update(options: VisualUpdateOptions): void {
    const t0 = this.diag.now();
    const T = powerbi.VisualUpdateType;
    const type = options.type;
    const dv = options.dataViews?.[0];

    this.settings = this.fmtService.populateFormattingSettingsModel(VisualSettings, dv);
    this.diag.enabled = this.settings.general.debug.value;

    // Mudança só de modo de exibição: nada a redesenhar.
    if (type !== 0 && (type & ~T.ViewMode) === 0) {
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
      this.selected.clear();
      this.diag.stats.received = this.model?.rowCount ?? 0;
      this.fmt = this.makeFormatter(this.model?.format);
    }

    const w = Math.max(1, Math.floor(options.viewport.width));
    const h = Math.max(1, Math.floor(options.viewport.height));
    this.width = w; this.height = h;
    this.renderer.resize(w, h, window.devicePixelRatio || 1);

    const pal = this.host.colorPalette;
    this.fg = pal.foreground?.value ?? "#333";
    this.bg = pal.background?.value ?? "#fff";

    this.diag.stats.updates++;
    const requested = t0;
    this.sched.request(() => this.paint(requested));
  }

  private paint(startedAt: number): void {
    const t = this.diag.now();
    if (!this.model) {
      this.renderer.clear(this.bg);
      this.layout = null;
      return;
    }
    const res = this.renderer.draw(this.model.values, {
      fill: this.settings.barStyle.fill.value.value,
      fg: this.fg,
      bg: this.bg,
      selected: this.selected,
      fmt: this.fmt,
      labelOf: (i) => String(this.model!.category.values[i] ?? ""),
      debugLines: this.diag.enabled ? this.diag.lines() : null,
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
  }

  private makeFormatter(format: string | undefined): (n: number) => string {
    const f = valueFormatter.create({ format });
    return (n) => f.format(n);
  }

  // ---- interação ----

  private hit(e: MouseEvent): number {
    const L = this.layout;
    if (!L) return -1;
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left - L.left;
    if (x < 0 || x >= L.plotW) return -1;
    const pos = Math.min(L.count - 1, Math.floor(x / L.slot));
    return pos;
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
      const v = this.model.values[idx];
      if (v !== v) { this.host.tooltipService.hide({ immediately: false, isTouchEvent: false }); return; }
      this.host.tooltipService.show({
        dataItems: [{
          displayName: String(this.model.category.values[idx] ?? ""),
          value: this.fmt(v),
          header: this.model.measureName,
        }],
        identities: [this.idFor(idx)],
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
    return this.host.createSelectionIdBuilder().withCategory(this.model!.category, idx).createSelectionId();
  }

  private onClick = (e: MouseEvent): void => {
    const L = this.layout;
    if (!L || !this.model) return;
    const pos = this.hit(e);
    if (pos < 0) {
      this.selection.clear();
      this.selected.clear();
    } else {
      const idx = L.index[pos];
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

  private onContext = (e: MouseEvent): void => {
    e.preventDefault();
    const L = this.layout;
    if (!L || !this.model) return;
    const pos = this.hit(e);
    const sel = pos >= 0 ? this.idFor(L.index[pos]) : ({} as ISelectionId);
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
    this.host.tooltipService.hide({ immediately: true, isTouchEvent: false });
    this.renderer.invalidate();
    this.model = null;
    this.lastDataView = undefined;
    this.layout = null;
    this.root.remove();
  }
}
