// DOĞRUSAL FONKSİYON: grafiği doğru olan fonksiyon (f(x) = 2x + 1, f(x) = 3, f(x) = a·x + b …).
//
// Yansıma aracında doğrusal fonksiyonun grafiği ayna doğrusu olarak seçilebilir; fonksiyon görüntülerinde de doğrunun
// görüntüsü yine doğru olduğundan denklemi yazılır (grafikGoruntusu.ts). İfade metnine değil değerlerine bakılır:
// "(x^2 - 1)/(x - 1)" gibi delikli ya da sürgülü ifadeler de sürgülerin şimdiki değeriyle doğru sınanır.

import type { MathObject, Point2D } from '@/types/math';
import { withUserFunctions } from './functionNames';
import { compileMathExpression } from './parser';
import { surguKapsami } from './surguKapsami';

const SINAMA = [-7.3, -3.1, -1, 2.7, 6.1, 11.4];

/** y = m·x + n katsayıları; grafik doğru değilse (ya da ifade hesaplanamıyorsa) null. */
export function dogruKatsayilari(ifade: string, kapsam: Record<string, number>): { m: number; n: number } | null {
  const f = compileMathExpression(ifade);
  if (!f) return null;
  try {
    const n = f(0, kapsam), m = f(1, kapsam) - n;
    if (!Number.isFinite(n) || !Number.isFinite(m)) return null;
    const olcek = 1 + Math.abs(n) + Math.abs(m);
    return SINAMA.every((x) => Math.abs(f(x, kapsam) - (m * x + n)) <= 1e-9 * olcek * (1 + Math.abs(x))) ? { m, n } : null;
  } catch {
    return null;
  }
}

/** Doğrusal fonksiyonun grafiği üzerinde iki nokta (x = 0 ve x = 1); fonksiyon yoksa ya da doğrusal değilse null. */
export function fonksiyonDogrusu(objects: readonly MathObject[], fonksiyonId: string): [Point2D, Point2D] | null {
  const fn = objects.find((o) => o.id === fonksiyonId);
  if (fn?.type !== 'function') return null;
  const k = withUserFunctions(objects, () => dogruKatsayilari(fn.expression, surguKapsami(objects)));
  return k ? [{ x: 0, y: k.n }, { x: 1, y: k.m + k.n }] : null;
}
