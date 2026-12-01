import type { Point2D } from '@/types/math';
import { formatTurkishNumber } from './coordinates';

/**
 * ÇEMBER VE ELİPS DENKLEMİ (kullanıcı, 2026-12-01: "denklem çemberi çiz diyorum ama o denklemi tekrar göremiyorum").
 * Merkez ve yarıçaptan MEB yazımıyla denklem: (x − a)² + (y − b)² = r², eksenlere paralel elipste
 * (x − h)²/a² + (y − k)²/b² = 1. Ondalık virgülle, eksi işareti "−". Denklem her karede geometriden yeniden yazılır:
 * merkez ya da yarıçap değişince denklem de değişir.
 */

const temiz = (n: number) => {
  const yuvarlak = Math.round(n);
  if (Math.abs(n - yuvarlak) < 1e-9) return yuvarlak === 0 ? 0 : yuvarlak;
  return n;
};
const sayi = (n: number) => formatTurkishNumber(temiz(n));

/** "x²", "(x − 2)²", "(y + 1,5)²" */
function kareTerimi(degisken: 'x' | 'y', merkez: number): string {
  const c = temiz(merkez);
  if (Math.abs(c) < 1e-9) return `${degisken}²`;
  return `(${degisken} ${c > 0 ? '−' : '+'} ${sayi(Math.abs(c))})²`;
}

/** Çemberin merkez-yarıçap denklemi: "(x − 1)² + (y − 2)² = 9", merkez orijindeyse "x² + y² = 16" */
export function cemberDenklemi(merkez: Point2D, yaricap: number): string {
  return `${kareTerimi('x', merkez.x)} + ${kareTerimi('y', merkez.y)} = ${sayi(yaricap * yaricap)}`;
}

/** Eksenlere paralel elipsin denklemi: "x²/16 + y²/9 = 1", "(x − 1)²/4 + (y + 2)²/9 = 1" */
export function elipsDenklemi(merkez: Point2D, yaricapX: number, yaricapY: number): string {
  return `${kareTerimi('x', merkez.x)}/${sayi(yaricapX * yaricapX)} + ${kareTerimi('y', merkez.y)}/${sayi(yaricapY * yaricapY)} = 1`;
}
