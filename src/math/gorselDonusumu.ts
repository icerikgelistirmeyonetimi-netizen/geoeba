// GÖRSELE DÖNÜŞÜM UYGULAMA (TEGM geri bildirimi, Kasım 2026: "Öteleme, yansıma ve örüntü çalışmalarında kullanılmak üzere
// çalışma alanına dışarıdan görsel/resim yapıştırma"). Görselin biçimi: merkez (x, y), dönme açısı (derece, saat yönünün
// tersine) ve aynalama (yerel yatay ayna, dönmeden önce). Bir doğruya göre yansıma bu biçimde kapalıdır:
//   Yansıma(φ) = Dönme(2φ + 180°) ∘ Ayna   ve   Ayna ∘ Dönme(θ) = Dönme(−θ) ∘ Ayna
// olduğundan Yansıma(φ) ∘ Dönme(θ) ∘ Ayna^m = Dönme(2φ + 180° − θ) ∘ Ayna^(m+1).

import type { ImageObject, Point2D } from '@/types/math';

/** Açıyı [0, 360) aralığına getirir; 1e-9'dan küçük artıkları atar. */
export function aciyiDuzelt(derece: number): number {
  const a = ((derece % 360) + 360) % 360;
  const yuvarlak = Math.round(a * 1e9) / 1e9;
  return yuvarlak >= 360 ? 0 : yuvarlak;
}

/** Görselin vektör kadar ötelenmiş biçimi (konum). */
export function gorseliOtele(g: Pick<ImageObject, 'x' | 'y'>, v: Point2D): { x: number; y: number } {
  return { x: g.x + v.x, y: g.y + v.y };
}

/** Merkez çevresinde α derece döndürülmüş biçim (görselin kendi merkezi pivotsa yalnız açı değişir). */
export function gorseliDondur(g: Pick<ImageObject, 'x' | 'y' | 'donme'>, derece: number, pivot: Point2D = g): { x: number; y: number; donme: number } {
  const r = (derece * Math.PI) / 180;
  const dx = g.x - pivot.x, dy = g.y - pivot.y;
  return {
    x: pivot.x + dx * Math.cos(r) - dy * Math.sin(r),
    y: pivot.y + dx * Math.sin(r) + dy * Math.cos(r),
    donme: aciyiDuzelt((g.donme ?? 0) + derece),
  };
}

/** p1–p2 doğrusuna göre yansımış biçim: merkez yansır, aynalama tersine döner, açı 2φ + 180° − θ olur. */
export function gorseliDogruyaGoreYansit(g: Pick<ImageObject, 'x' | 'y' | 'donme' | 'aynali'>, p1: Point2D, p2: Point2D): { x: number; y: number; donme: number; aynali: boolean } | null {
  const dx = p2.x - p1.x, dy = p2.y - p1.y;
  const uz2 = dx * dx + dy * dy;
  if (uz2 < 1e-18) return null;
  const t = ((g.x - p1.x) * dx + (g.y - p1.y) * dy) / uz2;
  const ayak = { x: p1.x + dx * t, y: p1.y + dy * t };
  const phi = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x: 2 * ayak.x - g.x, y: 2 * ayak.y - g.y, donme: aciyiDuzelt(2 * phi + 180 - (g.donme ?? 0)), aynali: !g.aynali };
}

/** M noktasına göre yansımış biçim (nokta simetrisi = 180° dönme): aynalama değişmez. */
export function gorseliNoktayaGoreYansit(g: Pick<ImageObject, 'x' | 'y' | 'donme'>, m: Point2D): { x: number; y: number; donme: number } {
  return { x: 2 * m.x - g.x, y: 2 * m.y - g.y, donme: aciyiDuzelt((g.donme ?? 0) + 180) };
}

/** Görselin yerel (u, v) noktasının (merkeze göre, birim) dünya konumu: test ve köşe hesabı için. */
export function gorselNoktasi(g: Pick<ImageObject, 'x' | 'y' | 'donme' | 'aynali'>, u: number, v: number): Point2D {
  const uu = g.aynali ? -u : u;
  const r = ((g.donme ?? 0) * Math.PI) / 180;
  return { x: g.x + uu * Math.cos(r) - v * Math.sin(r), y: g.y + uu * Math.sin(r) + v * Math.cos(r) };
}
