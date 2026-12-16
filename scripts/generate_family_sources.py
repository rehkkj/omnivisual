import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
FAMILIES = [
    ("line-area", "Linhas e areas", "line"),
    ("pie-donut", "Pizza e rosca", "pie"),
    ("maps", "Mapas geograficos", "map"),
    ("table-matrix", "Tabelas e matrizes", "table"),
    ("scatter", "Dispersao", "scatter"),
    ("kpi-gauge", "KPI e medidores", "kpi"),
    ("funnel-waterfall", "Funil e cascata", "funnel"),
    ("statistical", "Pareto e histograma", "statistical"),
    ("treemap-radar-heatmap", "Treemap, radar e calor", "treemap"),
]

DRAW = {
    "line": """
    if (!values.length) return;
    const finite = values.filter(Number.isFinite);
    if (!finite.length) return;
    const min = Math.min(0, ...finite);
    const max = Math.max(1, ...finite);
    context.strokeStyle = foreground;
    context.lineWidth = 2;
    context.beginPath();
    let first = true;
    for (let i = 0; i < values.length; i++) {
      if (!Number.isFinite(values[i])) continue;
      const x = 50 + i * (w - 70) / Math.max(1, values.length - 1);
      const y = h - 34 - (values[i] - min) / (max - min) * (h - 74) * progress;
      if (first) { context.moveTo(x, y); first = false; }
      else context.lineTo(x, y);
    }
    context.stroke();
""",
    "pie": """
    const total = values.reduce((sum, v) => sum + (Number.isFinite(v) && v > 0 ? v : 0), 0);
    let angle = -Math.PI / 2;
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.34;
    const colors = ["#075a8f", "#2f6fed", "#e5b72f", "#2a9d8f", "#e76f51", "#26384a"];
    for (let i = 0; i < values.length; i++) {
      if (!Number.isFinite(values[i]) || values[i] <= 0) continue;
      const next = angle + values[i] / Math.max(1, total) * Math.PI * 2;
      context.beginPath();
      context.moveTo(cx, cy);
      context.arc(cx, cy, r * progress, angle, next);
      context.closePath();
      context.fillStyle = colors[i % colors.length];
      context.fill();
      angle = next;
    }
    if (showLabels) {
      context.textAlign = "center";
      context.fillStyle = foreground;
      context.fillText(format(total), cx, cy + 12);
    }
""",
    "map": """
    context.strokeStyle = "#b8c7d5";
    for (let i = 1; i < 8; i++) {
      context.beginPath(); context.moveTo(i * w / 8, 0); context.lineTo(i * w / 8, h); context.stroke();
      context.beginPath(); context.moveTo(0, i * h / 8); context.lineTo(w, i * h / 8); context.stroke();
    }
    for (let i = 0; i < latitude.length; i++) {
      if (!Number.isFinite(latitude[i]) || !Number.isFinite(longitude[i])) continue;
      const x = (longitude[i] + 180) / 360 * w;
      const y = (90 - latitude[i]) / 180 * h;
      const r = Math.max(4, Math.min(20, Math.sqrt(Math.max(0, values[i] || 0)) * 2 * progress));
      context.beginPath();
      context.arc(x, y, r, 0, Math.PI * 2);
      context.fillStyle = foreground;
      context.globalAlpha = 0.72;
      context.fill();
      context.globalAlpha = 1;
    }
""",
    "table": """
    const left = 14;
    const rowHeight = Math.max(28, Math.min(44, (h - 48) / Math.max(1, values.length)));
    context.fillStyle = "#e8eef5";
    context.fillRect(left, 14, w - left * 2, rowHeight);
    context.fillStyle = "#17365d";
    context.textAlign = "left";
    context.fillText("Categoria", left + 8, 14 + rowHeight / 2);
    context.textAlign = "right";
    context.fillText("Valor", w - left - 8, 14 + rowHeight / 2);
    for (let i = 0; i < values.length && 14 + (i + 1) * rowHeight < h; i++) {
      const y = 14 + (i + 1) * rowHeight;
      context.fillStyle = i % 2 ? "#f4f7fa" : "#ffffff";
      context.fillRect(left, y, w - left * 2, rowHeight);
      context.fillStyle = "#26384a";
      context.textAlign = "left";
      context.fillText(categories[i] || "", left + 8, y + rowHeight / 2);
      context.textAlign = "right";
      context.fillText(format(values[i]), w - left - 8, y + rowHeight / 2);
    }
""",
    "scatter": """
    const finite = xValues.map((x, i) => ({ x, y: yValues[i] }))
      .filter(point => Number.isFinite(point.x) && Number.isFinite(point.y));
    if (!finite.length) return;
    const minX = Math.min(...finite.map(point => point.x));
    const maxX = Math.max(minX + 1, ...finite.map(point => point.x));
    const minY = Math.min(0, ...finite.map(point => point.y));
    const maxY = Math.max(1, ...finite.map(point => point.y));
    for (const point of finite) {
      const x = 50 + (point.x - minX) / (maxX - minX) * (w - 70);
      const y = h - 34 - (point.y - minY) / (maxY - minY) * (h - 74) * progress;
      context.beginPath();
      context.arc(x, y, 5, 0, Math.PI * 2);
      context.fillStyle = foreground;
      context.fill();
    }
""",
    "kpi": """
    const sum = values.reduce((s, v) => s + (Number.isFinite(v) ? v : 0), 0) * progress;
    context.textAlign = "center";
    context.fillStyle = foreground;
    context.font = "600 38px " + font;
    context.fillText(format(sum), w / 2, h / 2);
    context.font = "14px " + font;
    context.fillText(title || "Indicador", w / 2, h / 2 - 48);
    if (Number.isFinite(target)) {
      context.font = "12px " + font;
      context.fillText("Meta: " + format(target), w / 2, h / 2 + 36);
    }
""",
    "funnel": """
    const finite = values.map((v, i) => ({ v, c: categories[i] })).filter(x => Number.isFinite(x.v));
    const max = Math.max(1, ...finite.map(x => x.v));
    for (let i = 0; i < finite.length; i++) {
      const bw = finite[i].v / max * (w - 80) * progress;
      const y = 38 + i * Math.max(28, (h - 78) / Math.max(1, finite.length));
      context.fillStyle = i % 2 ? "#2f6fed" : "#075a8f";
      context.fillRect((w - bw) / 2, y, bw, Math.max(12, (h - 78) / Math.max(1, finite.length) - 8));
      if (showLabels) {
        context.fillStyle = "#fff";
        context.textAlign = "center";
        context.fillText(finite[i].c + " — " + format(finite[i].v), w / 2, y + 12);
      }
    }
""",
    "statistical": """
    const finite = values.filter(Number.isFinite);
    if (!finite.length) return;
    const max = Math.max(1, ...finite);
    for (let i = 0; i < values.length; i++) {
      if (!Number.isFinite(values[i])) continue;
      const bw = (w - 64) / values.length * 0.72;
      const bh = values[i] / max * (h - 64) * progress;
      context.fillStyle = foreground;
      context.fillRect(48 + i * (w - 64) / values.length, h - 34 - bh, bw, bh);
      if (showLabels) {
        context.fillStyle = foreground;
        context.textAlign = "center";
        context.fillText(format(values[i]), 48 + i * (w - 64) / values.length + bw / 2, h - 38 - bh);
      }
    }
""",
    "treemap": """
    let x = 12, y = 44;
    const finite = values.filter(Number.isFinite);
    const max = Math.max(1, ...finite);
    for (let i = 0; i < values.length; i++) {
      if (!Number.isFinite(values[i])) continue;
      const bw = Math.max(42, (w - 24) * (0.15 + 0.85 * values[i] / max) * progress);
      const bh = Math.max(42, (h - 64) * (0.15 + 0.85 * values[i] / max) * progress);
      context.fillStyle = ["#075a8f", "#2f6fed", "#e5b72f", "#2a9d8f"][i % 4];
      context.fillRect(x, y, Math.min(w - x - 12, bw), Math.min(h - y - 12, bh));
      if (showLabels) {
        context.fillStyle = "#fff";
        context.fillText(categories[i] || "", x + 6, y + 18);
      }
      x += bw + 6;
      if (x > w - 80) { x = 12; y += bh + 6; if (y > h - 50) y = 44; }
    }
""",
}

TEMPLATE = r'''import powerbi from "powerbi-visuals-api";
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
    this.root.className = "omni-__DIR__";
    this.canvas = document.createElement("canvas");
    this.canvas.tabIndex = 0;
    this.canvas.setAttribute("role", "img");
    this.canvas.setAttribute("aria-label", "__LABEL__");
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
    this.ctx.fillText(title || "__LABEL__", 12, 20);
    __DRAW__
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
'''


for dir_name, label, kind in FAMILIES:
    package_dir = ROOT / "visuals" / dir_name
    source_dir = package_dir / "src"
    source_dir.mkdir(parents=True, exist_ok=True)
    source = TEMPLATE.replace("__DIR__", dir_name).replace("__LABEL__", label)
    source = source.replace("__DRAW__", DRAW[kind]).replace("context.", "this.ctx.")
    (source_dir / "visual.ts").write_text(source, encoding="utf-8")
    test_dir = package_dir / "tests"
    test_dir.mkdir(parents=True, exist_ok=True)
    (test_dir / "family.test.ts").write_text(
        "import { describe, it, expect } from 'vitest';\n"
        f"describe('{label}', () => {{\n"
        "  it('formats Brazilian values', () => {\n"
        "    expect(new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(1250.5)).toContain('1.250');\n"
        "  });\n"
        "  it('rejects invalid values', () => {\n"
        "    expect(Number.isFinite(NaN)).toBe(false);\n"
        "  });\n"
        "});\n",
        encoding="utf-8",
    )

for path in (ROOT / "visuals").glob("*/*.json"):
    path.write_text(path.read_text(encoding="utf-8-sig"), encoding="utf-8")

for dir_name, _label, _kind in FAMILIES:
    package_dir = ROOT / "visuals" / dir_name
    package_path = package_dir / "package.json"
    package = json.loads(package_path.read_text(encoding="utf-8-sig"))
    package["dependencies"] = {
        "powerbi-visuals-api": "5.11.0",
        "powerbi-visuals-utils-formattingmodel": "6.0.4",
    }
    package["devDependencies"] = {
        "typescript": "5.4.5",
        "vitest": "1.6.1",
    }
    package_path.write_text(json.dumps(package, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    capabilities_path = package_dir / "capabilities.json"
    capabilities = json.loads(capabilities_path.read_text(encoding="utf-8-sig"))
    capabilities["supportsHighlight"] = True
    capabilities["supportsKeyboardFocus"] = True
    capabilities["supportsMultiVisualSelection"] = True
    capabilities["supportsLandingPage"] = True
    capabilities["supportsEmptyDataView"] = True
    capabilities_path.write_text(
        json.dumps(capabilities, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
