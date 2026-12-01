/**
 * A4 SAYFA GÖRÜNÜMÜ (kullanıcı, Aralık 2026: "görünüm menüsüne A4 görünüm modu da eklenebilir mi").
 *
 * Sayfa DÜNYA koordinatında bir dikdörtgendir (ViewportTransform.a4Sayfa): çizimle birlikte kayar ve yakınlaşır, yani
 * sayfanın içinde ne varsa kâğıda o çıkar. Açılınca görünen alana sığdırılır; "1 birim = 1 cm" seçilince sayfa 21 × 29,7
 * birim olur (yatayda 29,7 × 21): ızgara kâğıtta gerçek santimetredir. Sayfa açıkken PNG, PDF, Word ve yazdırma yalnız
 * sayfayı verir (exportCanvas.ts `data-a4-kirp`).
 */
import type { Point2D, ViewportTransform } from '@/types/math';
import { getVisibleWorldBounds, worldToScreen } from '@/math/coordinates';

export type A4Yonu = 'dikey' | 'yatay';
export type A4Sayfa = NonNullable<ViewportTransform['a4Sayfa']>;

/** A4 kâğıdın milimetre ölçüleri */
export const A4_MM = { kisa: 210, uzun: 297 } as const;
/** Baskı güvenli alanı: kenardan 10 mm */
export const A4_KENAR_MM = 10;

/** Sayfanın dünya yüksekliği (genişlikten, yöne göre) */
export function a4Yuksekligi(s: Pick<A4Sayfa, 'yon' | 'genislik'>): number {
  return s.yon === 'dikey' ? (s.genislik * A4_MM.uzun) / A4_MM.kisa : (s.genislik * A4_MM.kisa) / A4_MM.uzun;
}

/** Bir dünya biriminin kâğıttaki milimetresi */
export function birimMilimetresi(s: Pick<A4Sayfa, 'yon' | 'genislik'>): number {
  return (s.yon === 'dikey' ? A4_MM.kisa : A4_MM.uzun) / s.genislik;
}

/** Görünen alana sığan, ortalanmış sayfa (kenarlarda %6 boşluk) */
export function gorunumeSigdir(viewport: ViewportTransform, yon: A4Yonu): A4Sayfa {
  const b = getVisibleWorldBounds(viewport);
  const gw = (b.maxX - b.minX) * 0.88, gh = (b.maxY - b.minY) * 0.88;
  const oran = yon === 'dikey' ? A4_MM.kisa / A4_MM.uzun : A4_MM.uzun / A4_MM.kisa; // genişlik / yükseklik
  const genislik = Math.min(gw, gh * oran);
  const yukseklik = genislik / oran;
  const cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2;
  return { yon, x: cx - genislik / 2, y: cy + yukseklik / 2, genislik };
}

/** "1 birim = 1 cm": sayfanın merkezi korunur, genişliği 21 (yatayda 29,7) birim olur */
export function santimetreOlcegi(s: A4Sayfa): A4Sayfa {
  const cx = s.x + s.genislik / 2, cy = s.y - a4Yuksekligi(s) / 2;
  const genislik = (s.yon === 'dikey' ? A4_MM.kisa : A4_MM.uzun) / 10;
  const yeni = { ...s, genislik };
  return { ...yeni, x: cx - genislik / 2, y: cy + a4Yuksekligi(yeni) / 2 };
}

/** Yön değişince merkez ve ölçek (birim başına mm) korunur */
export function yonuDegistir(s: A4Sayfa, yon: A4Yonu): A4Sayfa {
  if (s.yon === yon) return s;
  const mm = birimMilimetresi(s);
  const genislik = (yon === 'dikey' ? A4_MM.kisa : A4_MM.uzun) / mm;
  const cx = s.x + s.genislik / 2, cy = s.y - a4Yuksekligi(s) / 2;
  const yeni = { yon, genislik } as const;
  return { yon, genislik, x: cx - genislik / 2, y: cy + a4Yuksekligi(yeni) / 2 };
}

/**
 * Görünümü sayfaya odakla: sayfa görünen alanın %88'ine sığar ve ortalanır; sayfanın ölçeği (birim başına mm)
 * değişmez. "1 birim = 1 cm" seçilince sayfa görünümden taşmasın diye kullanılır. Yakınlık 5…300 arasında kalır.
 */
export function sayfayaOdakla(viewport: ViewportTransform, s: A4Sayfa): Pick<ViewportTransform, 'zoom' | 'panX' | 'panY'> {
  const h = a4Yuksekligi(s);
  const zoom = Math.max(5, Math.min(300, Math.min((viewport.width * 0.88) / s.genislik, (viewport.height * 0.88) / h)));
  const cx = s.x + s.genislik / 2, cy = s.y - h / 2;
  return { zoom, panX: -cx * zoom, panY: cy * zoom };
}

/** Sayfanın ekran dikdörtgeni (piksel) */
export function a4EkranDikdortgeni(s: A4Sayfa, viewport: ViewportTransform): { x: number; y: number; w: number; h: number } {
  const ust: Point2D = worldToScreen({ x: s.x, y: s.y }, viewport);
  const alt: Point2D = worldToScreen({ x: s.x + s.genislik, y: s.y - a4Yuksekligi(s) }, viewport);
  return { x: ust.x, y: ust.y, w: alt.x - ust.x, h: alt.y - ust.y };
}

/** Ölçek yazısı: "1 birim = 1 cm" ya da "1 birim ≈ 7,5 mm" */
export function olcekYazisi(s: A4Sayfa): string {
  const mm = birimMilimetresi(s);
  if (Math.abs(mm - 10) < 0.05) return '1 birim = 1 cm';
  return `1 birim ≈ ${mm >= 10 ? `${(mm / 10).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} cm` : `${mm.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} mm`}`;
}
