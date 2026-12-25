/**
 * DAR EKRAN (dikey telefon, TEGM, Aralık 2026): 320–390 px genişlikte yeni eklenen şeklin köşe adları tuvalin dışına
 * taşıyordu. Eklenen şekil ya da köşe adları görünmüyorsa görünüm şekle sığdırılır; hiç yakınlaştırılmaz, görünen
 * şekilde görünüm yerinden oynamaz. Geniş ekranda çağrılmaz.
 */
import type { MathObject, ViewportTransform } from '@/types/math';
import { clampZoom } from '@/math/commands/viewActions';
import { nesneKutulari } from './a4Sayfa';

/** Pencere bundan darsa "dar ekran" (Canvas'taki durum satırı da bu genişliğin altında gizlenir) */
export const DAR_EKRAN = 480;
/** Şekil ve köşe adları ile tuvalin kenarı arasındaki boşluk (piksel) */
export const DAR_EKRAN_PAYI = 24;
/** Köşe adının noktadan uzanabildiği yer: 10 px boşluk + tek harfin boyu (etiketCakismasi.noktaAdiBolgesi) */
const AD_PAYI = 24;
/** Tuvalin üstündeki düğme satırı (top-3, 36 px) */
const UST_SATIR = 48;

/** Tek hamlede eklenen, sınırları belli şekiller. Nokta, yazı ve kalem çizgisi kullanıcının dokunduğu yerdedir. */
const SEKILLER = new Set<MathObject['type']>(['segment', 'polygon', 'circle', 'ellipse', 'arc', 'sector', 'fraction', 'image']);

export const darEkranMi = (): boolean => typeof window !== 'undefined' && window.innerWidth < DAR_EKRAN;

export function yeniSekliSigdir(vp: ViewportTransform, onceki: readonly MathObject[], sonraki: readonly MathObject[]): ViewportTransform {
  if (!(vp.width > 0 && vp.height > 0)) return vp;
  const eskiler = new Set(onceki.map((o) => o.id));
  const yeniler = sonraki.filter((o) => !eskiler.has(o.id) && SEKILLER.has(o.type));
  if (yeniler.length === 0) return vp;
  // Noktalar yalnız şekillerin köşelerini okumak için: kendileri kutuya girmez
  const noktalar = sonraki.filter((o) => o.type === 'point').map((o) => ({ ...o, visible: false }));
  const kutular = nesneKutulari([...noktalar, ...yeniler]);
  if (kutular.length === 0) return vp;
  const minX = Math.min(...kutular.map((k) => k.minX)), maxX = Math.max(...kutular.map((k) => k.maxX));
  const minY = Math.min(...kutular.map((k) => k.minY)), maxY = Math.max(...kutular.map((k) => k.maxY));

  const ekranX = (x: number) => vp.width / 2 + vp.panX + x * vp.zoom;
  const ekranY = (y: number) => vp.height / 2 + vp.panY - y * vp.zoom;
  const gorunuyor = ekranX(minX) >= AD_PAYI && ekranX(maxX) <= vp.width - AD_PAYI
    && ekranY(maxY) >= UST_SATIR + AD_PAYI && ekranY(minY) <= vp.height - AD_PAYI;
  if (gorunuyor) return vp;

  const pay = DAR_EKRAN_PAYI + AD_PAYI;
  const w = Math.max(1, vp.width - 2 * pay), h = Math.max(1, vp.height - UST_SATIR - 2 * pay);
  const zoom = clampZoom(Math.min(vp.zoom, w / Math.max(maxX - minX, 1e-9), h / Math.max(maxY - minY, 1e-9)));
  return {
    ...vp,
    zoom,
    panX: (-(minX + maxX) / 2) * zoom,
    panY: ((minY + maxY) / 2) * zoom + UST_SATIR / 2,
  };
}
