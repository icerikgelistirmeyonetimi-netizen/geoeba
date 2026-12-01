// SAYISAL KÖK BULMA: h(t) = 0 çözümleri (işaret değişimi ve teğet dokunma).
//
// Komut motorunun fonksiyon kesişimleri (commands/handlers/constructions/functions.ts) ve tuvaldeki Kesiştir aracı
// (fonksiyonKesisimi.ts) aynı yöntemi kullanır; bu yüzden React'e ve sahneye bağlı olmayan ayrı bir modüldedir.

function bisect(h: (x: number) => number, lo: number, hi: number): number {
  let flo = h(lo);
  for (let i = 0; i < 200 && hi - lo > 1e-14 * (1 + Math.abs(lo)); i++) {
    const mid = (lo + hi) / 2, fm = h(mid);
    if (fm === 0) return mid;
    if (Math.sign(fm) === Math.sign(flo)) { lo = mid; flo = fm; } else hi = mid;
  }
  return (lo + hi) / 2;
}

function minimizeAbs(h: (x: number) => number, lo: number, hi: number): number {
  const g = (Math.sqrt(5) - 1) / 2;
  let a = lo, b = hi, x1 = b - g * (b - a), x2 = a + g * (b - a), f1 = Math.abs(h(x1)), f2 = Math.abs(h(x2));
  for (let i = 0; i < 120; i++) {
    if (f1 < f2) { b = x2; x2 = x1; f2 = f1; x1 = b - g * (b - a); f1 = Math.abs(h(x1)); }
    else { a = x1; x1 = x2; f1 = f2; x2 = a + g * (b - a); f2 = Math.abs(h(x2)); }
  }
  return (a + b) / 2;
}

/** h(t) = 0 çözümleri: işaret değişimi (ikiye bölme) ve teğet dokunma (|h| yerel en küçüğü). */
export function findRoots(h: (t: number) => number, lo: number, hi: number, samples = 8000): number[] {
  const step = (hi - lo) / samples;
  const ts = Array.from({ length: samples + 1 }, (_, i) => lo + i * step);
  const ys = ts.map(h);
  const tolerance = (t: number, value: number) => Math.abs(value) <= 1e-7 * (1 + Math.abs(t));
  const roots: number[] = [];
  const accept = (t: number) => {
    let best = t, value = h(t);
    if (!Number.isFinite(value)) return;
    const snapped = Math.round(t * 1e6) / 1e6, snappedValue = h(snapped);
    if (Number.isFinite(snappedValue) && Math.abs(snappedValue) <= Math.abs(value) + 1e-12) { best = snapped; value = snappedValue; }
    if (tolerance(best, value)) roots.push(best === 0 ? 0 : best);
  };
  for (let i = 0; i <= samples; i++) {
    const y = ys[i];
    if (!Number.isFinite(y)) continue;
    if (y === 0) { accept(ts[i]); continue; }
    const prev = ys[i - 1];
    if (i > 0 && Number.isFinite(prev) && prev !== 0 && Math.sign(prev) !== Math.sign(y)) accept(bisect(h, ts[i - 1], ts[i]));
    const next = ys[i + 1];
    if (i > 0 && i < samples && Number.isFinite(prev) && Number.isFinite(next) && Math.sign(prev) === Math.sign(y) && Math.sign(next) === Math.sign(y)
      && Math.abs(y) <= Math.abs(prev) && Math.abs(y) <= Math.abs(next)) {
      const t = minimizeAbs(h, ts[i - 1], ts[i + 1]);
      if (Math.abs(h(t)) < 1e-9) accept(t);
    }
  }
  roots.sort((x, y) => x - y);
  return roots.filter((t, i) => i === 0 || Math.abs(t - roots[i - 1]) > Math.max(1e-6, step / 4));
}
