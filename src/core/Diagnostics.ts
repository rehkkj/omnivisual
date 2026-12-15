export interface Stats {
  updates: number;
  received: number;
  rendered: number;
  transformMs: number;
  renderMs: number;
  totalMs: number;
  skippedRenders: number;
  heapMB: number | null;
}

/** Sem overhead quando desativado: now() devolve 0 sem chamar performance. */
export class Diagnostics {
  enabled = false;
  readonly stats: Stats = {
    updates: 0, received: 0, rendered: 0,
    transformMs: 0, renderMs: 0, totalMs: 0,
    skippedRenders: 0, heapMB: null,
  };

  now(): number {
    return this.enabled ? performance.now() : 0;
  }

  sampleHeap(): void {
    if (!this.enabled) return;
    const m = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
    this.stats.heapMB = m ? Math.round(m.usedJSHeapSize / 1048576) : null;
  }

  lines(): string[] {
    const s = this.stats;
    return [
      `updates ${s.updates} | recebidos ${s.received} | desenhados ${s.rendered} | renders evitados ${s.skippedRenders}`,
      `transform ${s.transformMs.toFixed(1)} ms | render ${s.renderMs.toFixed(1)} ms | total ${s.totalMs.toFixed(1)} ms` +
        (s.heapMB !== null ? ` | heap ~${s.heapMB} MB` : ""),
    ];
  }
}
