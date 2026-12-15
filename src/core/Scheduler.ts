/** Agrupa pedidos de render em no máximo um por frame; o último pedido vence. */
export class RenderScheduler {
  private raf = 0;
  private pending: (() => void) | null = null;
  coalesced = 0;

  request(fn: () => void): void {
    if (this.pending) this.coalesced++;
    this.pending = fn;
    if (this.raf) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      const f = this.pending;
      this.pending = null;
      if (f) f();
    });
  }

  cancel(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.pending = null;
  }
}
