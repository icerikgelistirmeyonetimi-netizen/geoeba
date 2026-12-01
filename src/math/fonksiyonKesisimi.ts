// FONKSİYON GRAFİĞİNİN KESİŞİMLERİ (tuvaldeki Kesiştir aracı)
//
// TEGM geri bildirimi (Kasım 2026): "Kesiştir aracı: f(x) formatında tanımlanan fonksiyon grafiklerinin koordinat
// eksenleriyle, doğrularla ve diğer fonksiyon grafikleriyle kesişim noktalarının bulunmasında yaşanan sorunun
// giderilmesi." Araç yalnız doğru / çember / elips tanıyordu; fonksiyon seçilince "kesişim hesaplanamıyor" diyordu.
// Yazılı komut ("f ile g nin kesişim noktalarını bul") aynı sayısal yöntemi kullanır (kokBulma.findRoots).
//
// Noktalar sayısal olarak bulunur ve SABİTTİR: fonksiyon ya da şekil değişirse yeniden kesiştirilir (bildirim söyler).

import type { Point2D } from '@/types/math';
import { findRoots } from './kokBulma';

/** Fonksiyonun kesiştirildiği öbür taraf. Doğru parçası ve ışın, Kesiştir aracındaki gibi uzantısıyla alınır. */
export type FonksiyonKarsisi =
  | { tur: 'fonksiyon'; f: (x: number) => number }
  | { tur: 'eksen'; eksen: 'x' | 'y' }
  | { tur: 'dogru'; a: Point2D; b: Point2D }
  | { tur: 'cember'; merkez: Point2D; r: number }
  | { tur: 'elips'; merkez: Point2D; rx: number; ry: number };

/** Bir kesiştirmede en çok bu kadar nokta eklenir (ör. sin(x) ile x ekseni geniş aralıkta onlarca kez kesişir). */
export const EN_COK_KESISIM = 20;

const guvenli = (f: (x: number) => number) => (x: number) => {
  try {
    const y = f(x);
    return Number.isFinite(y) ? y : NaN;
  } catch {
    return NaN;
  }
};

/** Tanımsızlık (asimptot) yanında bulunan sahte "kök"leri ayıklar: gerçek kökte fark gerçekten sıfıra yakındır. */
const gercekKok = (h: (x: number) => number, x: number) => {
  const v = h(x);
  return Number.isFinite(v) && Math.abs(v) <= 1e-6 * (1 + Math.abs(x));
};

/**
 * Fonksiyon ile karşı tarafın kesişim noktaları, `aralik` = [alt, üst] x aralığında (çember ve elipste şeklin
 * kendisinde). Noktalar x'e göre sıralı ve yinelenmesizdir; en çok EN_COK_KESISIM nokta döner (`kirpildi` ile bildirilir).
 */
export function fonksiyonKesisimleri(
  fHam: (x: number) => number,
  karsi: FonksiyonKarsisi,
  aralik: readonly [number, number],
): { noktalar: Point2D[]; kirpildi: boolean } {
  const f = guvenli(fHam);
  const [alt, ust] = aralik;
  const uzerinde = (xs: number[]) =>
    xs.map((x) => ({ x, y: f(x) })).filter((p) => Number.isFinite(p.y));

  let noktalar: Point2D[];
  if (karsi.tur === 'eksen') {
    noktalar = karsi.eksen === 'y' ? uzerinde([0]) : findRoots(f, alt, ust).filter((x) => gercekKok(f, x)).map((x) => ({ x, y: 0 }));
  } else if (karsi.tur === 'fonksiyon') {
    const g = guvenli(karsi.f);
    const h = (x: number) => f(x) - g(x);
    noktalar = uzerinde(findRoots(h, alt, ust).filter((x) => gercekKok(h, x)));
  } else if (karsi.tur === 'dogru') {
    const { a, b } = karsi;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (Math.abs(dx) < 1e-12) {
      // Dikey doğru: x = a.x noktasındaki değer
      noktalar = uzerinde([a.x]);
    } else {
      const egim = dy / dx;
      const h = (x: number) => f(x) - (a.y + (x - a.x) * egim);
      noktalar = uzerinde(findRoots(h, alt, ust).filter((x) => gercekKok(h, x)));
    }
  } else {
    const rx = karsi.tur === 'cember' ? karsi.r : karsi.rx;
    const ry = karsi.tur === 'cember' ? karsi.r : karsi.ry;
    if (!(rx > 0) || !(ry > 0)) return { noktalar: [], kirpildi: false };
    const at = (t: number) => ({ x: karsi.merkez.x + rx * Math.cos(t), y: karsi.merkez.y + ry * Math.sin(t) });
    const h = (t: number) => {
      const p = at(t);
      return f(p.x) - p.y;
    };
    noktalar = findRoots(h, 0, 2 * Math.PI, 4000).filter((t) => gercekKok(h, t)).map(at);
  }

  // Yinelenenleri ayıkla (çemberde 0 ile 2π aynı noktadır), x'e göre sırala
  const tekil = noktalar.filter((p, i) => noktalar.findIndex((q) => Math.hypot(q.x - p.x, q.y - p.y) < 1e-6) === i);
  tekil.sort((p, q) => p.x - q.x || p.y - q.y);
  const temiz = tekil.map((p) => ({ x: Math.abs(p.x) < 1e-12 ? 0 : p.x, y: Math.abs(p.y) < 1e-12 ? 0 : p.y }));
  return { noktalar: temiz.slice(0, EN_COK_KESISIM), kirpildi: temiz.length > EN_COK_KESISIM };
}

/** Kökleri ararken bakılacak x aralığı: görünen alanın bir genişlik sağı ve solu (komut motoruyla aynı kural). */
export function kesisimAraligi(gorunen: { minX: number; maxX: number }): [number, number] {
  const genislik = Math.max(1, gorunen.maxX - gorunen.minX);
  return [gorunen.minX - genislik, gorunen.maxX + genislik];
}

/** İki eksenin kesişimi: orijin. */
export const EKSENLERIN_KESISIMI: Point2D = { x: 0, y: 0 };
