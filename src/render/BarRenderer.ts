import { Reduced, reduceExtremes, minMax } from "../data/reduce";

export interface DrawOpts {
  fill: string;
  fg: string;
  bg: string;
  selected: ReadonlySet<number>;
  fmt: (n: number) => string;
  labelOf: (originalIndex: number) => string;
  debugLines: string[] | null;
}

export interface Layout {
  left: number; top: number; plotW: number; plotH: number;
  count: number; slot: number; index: Int32Array;
  total: number; reduced: boolean;
}

const M_LEFT = 52, M_TOP = 18, M_BOTTOM = 22, M_RIGHT = 8, MIN_SLOT_PX = 3;

export class BarRenderer {
  private ctx: CanvasRenderingContext2D;
  private w = 0; private h = 0; private dpr = 0;
  private cacheSrc: Float64Array | null = null;
  private cacheBuckets = -1;
  private cache: Reduced | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas 2D indisponível");
    this.ctx = ctx;
  }

  /** Só mexe no canvas se o tamanho mudou (evita realocar o buffer). */
  resize(w: number, h: number, dpr: number): void {
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    this.w = w; this.h = h; this.dpr = dpr;
    this.canvas.width = Math.max(1, Math.floor(w * dpr));
    this.canvas.height = Math.max(1, Math.floor(h * dpr));
    this.canvas.style.width = w + "px";
    this.canvas.style.height = h + "px";
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Reutiliza a redução enquanto dados e largura de baldes não mudarem. */
  private reduce(values: Float64Array, buckets: number): Reduced {
    if (this.cache && this.cacheSrc === values && this.cacheBuckets === buckets) return this.cache;
    this.cache = reduceExtremes(values, buckets);
    this.cacheSrc = values;
    this.cacheBuckets = buckets;
    return this.cache;
  }

  invalidate(): void { this.cache = null; this.cacheSrc = null; }

  clear(bg: string): void {
    this.ctx.fillStyle = bg;
    this.ctx.fillRect(0, 0, this.w, this.h);
  }

  draw(values: Float64Array, o: DrawOpts): { layout: Layout; drawn: number } {
    const { ctx, w, h } = this;
    const plotW = Math.max(1, w - M_LEFT - M_RIGHT);
    const plotH = Math.max(1, h - M_TOP - M_BOTTOM);
    const r = this.reduce(values, Math.max(1, Math.floor(plotW / MIN_SLOT_PX)));
    const { min, max } = minMax(r.values, r.count);
    const yOf = (v: number) => M_TOP + (plotH * (max - v)) / (max - min);
    const slot = plotW / r.count;
    const barW = Math.max(1, slot * 0.8);
    const y0 = yOf(0);

    this.clear(o.bg);
    ctx.font = "11px Segoe UI, sans-serif";
    ctx.textBaseline = "middle";

    // eixo Y: 4 divisões
    ctx.strokeStyle = o.fg; ctx.globalAlpha = 0.15; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let t = 0; t <= 4; t++) {
      const y = Math.round(M_TOP + (plotH * t) / 4) + 0.5;
      ctx.moveTo(M_LEFT, y); ctx.lineTo(M_LEFT + plotW, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 0.75; ctx.fillStyle = o.fg; ctx.textAlign = "right";
    for (let t = 0; t <= 4; t++) {
      ctx.fillText(o.fmt(max - ((max - min) * t) / 4), M_LEFT - 6, M_TOP + (plotH * t) / 4);
    }

    // barras: dois caminhos (normal / esmaecido) = 2 fills no total
    const hasSel = o.selected.size > 0;
    let drawn = 0;
    ctx.globalAlpha = 1;
    ctx.fillStyle = o.fill;
    ctx.beginPath();
    const dimmed: number[] = [];
    for (let i = 0; i < r.count; i++) {
      const v = r.values[i];
      if (v !== v) continue;
      if (hasSel && !o.selected.has(r.index[i])) { dimmed.push(i); continue; }
      const x = M_LEFT + i * slot + (slot - barW) / 2;
      const y = yOf(v);
      ctx.rect(x, Math.min(y, y0), barW, Math.max(1, Math.abs(y0 - y)));
      drawn++;
    }
    ctx.fill();
    if (dimmed.length) {
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      for (let k = 0; k < dimmed.length; k++) {
        const i = dimmed[k];
        const v = r.values[i];
        const x = M_LEFT + i * slot + (slot - barW) / 2;
        const y = yOf(v);
        ctx.rect(x, Math.min(y, y0), barW, Math.max(1, Math.abs(y0 - y)));
        drawn++;
      }
      ctx.fill();
    }

    // linha de base
    ctx.globalAlpha = 0.5; ctx.strokeStyle = o.fg;
    ctx.beginPath(); ctx.moveTo(M_LEFT, Math.round(y0) + 0.5); ctx.lineTo(M_LEFT + plotW, Math.round(y0) + 0.5); ctx.stroke();

    // rótulos de categoria: só os que cabem, calculados sob demanda
    ctx.globalAlpha = 0.75; ctx.fillStyle = o.fg; ctx.textAlign = "center";
    const step = Math.max(1, Math.ceil(56 / slot));
    for (let i = 0; i < r.count; i += step) {
      const s = o.labelOf(r.index[i]);
      ctx.fillText(s.length > 9 ? s.slice(0, 8) + "…" : s, M_LEFT + i * slot + slot / 2, h - M_BOTTOM / 2);
    }

    // aviso explícito quando há redução (nada é descartado em silêncio)
    ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.globalAlpha = 0.7;
    if (r.reduced) {
      ctx.fillText(`${values.length} categorias → ${r.count} barras (maior valor absoluto por grupo)`, w - M_RIGHT, 8);
    }
    if (o.debugLines) {
      ctx.textAlign = "left"; ctx.globalAlpha = 0.9;
      for (let k = 0; k < o.debugLines.length; k++) ctx.fillText(o.debugLines[k], M_LEFT + 4, M_TOP + 10 + k * 14);
    }
    ctx.globalAlpha = 1;

    return {
      drawn,
      layout: { left: M_LEFT, top: M_TOP, plotW, plotH, count: r.count, slot, index: r.index, total: values.length, reduced: r.reduced },
    };
  }
}
