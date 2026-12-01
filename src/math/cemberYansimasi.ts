// ÇEMBERE GÖRE YANSIMA (evirtim) — TEGM geri bildirimi (Kasım 2026): "Yansıtma Seçenekleri: … bir doğruya göre, bir noktaya
// göre ve bir çembere göre yansıtma özellikleri eklenmelidir."
//
// O merkezli, r yarıçaplı çembere göre P'nin yansıması O'dan çıkan OP ışını üzerindeki P' noktasıdır: |OP| · |OP'| = r².
// Çemberin üzerindeki noktalar yerinde kalır, içi dışa, dışı içe geçer; O'nun görüntüsü yoktur (sonsuzda). Bir doğru
// parçasının görüntüsü genelde bir çember yayıdır: kenarlar sık örneklenip eğri olarak çizilir.

import type { Point2D } from '@/types/math';

/** P'nin O merkezli r yarıçaplı çembere göre yansıması; P = O ise null. */
export function noktayiCembereGoreYansit(p: Point2D, o: Point2D, r: number): Point2D | null {
  const dx = p.x - o.x, dy = p.y - o.y;
  const d2 = dx * dx + dy * dy;
  if (!(r > 0) || d2 < 1e-18) return null;
  const k = (r * r) / d2;
  return { x: o.x + dx * k, y: o.y + dy * k };
}

/**
 * AB kenarının görüntüsü: kenar `adet` parçaya bölünüp her nokta yansıtılır. Merkeze çok yakın (görüntüsü `sinir`
 * uzaklığı aşan) noktalarda eğri bölünür; parçalar en az iki noktalıdır.
 */
export function kenarGoruntusu(a: Point2D, b: Point2D, o: Point2D, r: number, adet = 96, sinir = 1e4): Point2D[][] {
  const parcalar: Point2D[][] = [];
  let parca: Point2D[] = [];
  for (let i = 0; i <= adet; i++) {
    const t = i / adet;
    const q = noktayiCembereGoreYansit({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, o, r);
    if (!q || Math.hypot(q.x - o.x, q.y - o.y) > sinir) {
      if (parca.length >= 2) parcalar.push(parca);
      parca = [];
      continue;
    }
    parca.push({ x: Math.round(q.x * 1e4) / 1e4, y: Math.round(q.y * 1e4) / 1e4 });
  }
  if (parca.length >= 2) parcalar.push(parca);
  return parcalar;
}
