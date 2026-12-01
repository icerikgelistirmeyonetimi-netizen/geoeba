// PARAMETRİK EĞRİ: (x(t), y(t)), t ∈ [tAlt, tUst]
//
// TEGM geri bildirimi (Kasım 2026): "Parçalı ve Parametrik Fonksiyonlar: Tanım aralığı sınırları sürgüye bağlanarak
// fonksiyonun grafiğinin adım adım çizilmesi sağlanabilmelidir." İfadeler ve sınırlar kaydırıcı içerebilir; üst sınır bir
// kaydırıcıysa ("a") kaydırıcı oynatıldıkça eğri adım adım çizilir. t eğrinin kendi değişkenidir, kaydırıcı sayılmaz.

import type { CurveObject, Point2D } from '@/types/math';
import { compileMathExpression, extractVariableNames } from './parser';
import { sinirDegeri } from './fonksiyonAraligi';

/** Bir çizimde en çok bu kadar örnek (t aralığı çok genişse adım büyür). */
export const EGRI_ORNEK_SAYISI = 480;

/** Eğrinin ifadelerinde geçen kaydırıcı adları (t hariç). */
export function egriDegiskenleri(c: Pick<CurveObject, 'xIfade' | 'yIfade' | 'tAlt' | 'tUst'>): string[] {
  return [...new Set([c.xIfade, c.yIfade, c.tAlt, c.tUst].flatMap((e) => extractVariableNames(e)))].filter((ad) => ad !== 't');
}

/** t aralığı kaydırıcıların şimdiki değerleriyle; hesaplanamıyorsa ya da alt > üst ise null. */
export function egriAraligi(c: Pick<CurveObject, 'tAlt' | 'tUst'>, kapsam: Record<string, number>): [number, number] | null {
  const alt = sinirDegeri(c.tAlt, kapsam);
  const ust = sinirDegeri(c.tUst, kapsam);
  if (alt === undefined || ust === undefined || !Number.isFinite(alt) || !Number.isFinite(ust) || alt > ust) return null;
  return [alt, ust];
}

/** Eğrinin t'deki noktası; tanımsızsa null. */
export function egriNoktasiOlusturucu(c: Pick<CurveObject, 'xIfade' | 'yIfade'>, kapsam: Record<string, number>): ((t: number) => Point2D | null) | null {
  const fx = compileMathExpression(c.xIfade);
  const fy = compileMathExpression(c.yIfade);
  if (!fx || !fy) return null;
  return (t: number) => {
    try {
      const k = { ...kapsam, t };
      const x = fx(0, k), y = fy(0, k);
      return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
    } catch {
      return null;
    }
  };
}

/**
 * Eğrinin dünya koordinatlı parçaları: tanımsız t'lerde ve görünen bölgeyi aşan sıçramalarda (asimptot) bölünür.
 * `sicrama`: iki ardışık örnek arasında bundan uzun adım kopma sayılır (görünür bölgenin boyu kadar önerilir).
 */
export function egriParcalari(c: CurveObject, kapsam: Record<string, number>, sicrama = Infinity, adet = EGRI_ORNEK_SAYISI): Point2D[][] {
  const aralik = egriAraligi(c, kapsam);
  const nokta = egriNoktasiOlusturucu(c, kapsam);
  if (!aralik || !nokta) return [];
  const [alt, ust] = aralik;
  const n = alt === ust ? 0 : Math.max(2, adet);
  const parcalar: Point2D[][] = [];
  let parca: Point2D[] = [];
  let onceki: Point2D | null = null;
  for (let i = 0; i <= n; i++) {
    const p = nokta(n === 0 ? alt : alt + ((ust - alt) * i) / n);
    if (!p || (onceki && Math.hypot(p.x - onceki.x, p.y - onceki.y) > sicrama)) {
      if (parca.length >= 2) parcalar.push(parca);
      parca = p ? [p] : [];
      onceki = p;
      continue;
    }
    parca.push(p);
    onceki = p;
  }
  if (parca.length >= 2) parcalar.push(parca);
  return parcalar;
}
