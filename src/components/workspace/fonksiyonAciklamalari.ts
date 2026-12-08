// FONKSİYON LİSTESİ (kullanıcı, 7 Aralık 2026: "fonksiyonlar renklerine göre sağ altta legend olabilir. formülü orada
// yazsın"): tuvaldeki her grafik için rengi ve formülü. Grafiğin yanındaki etiket ayrıca durur; kutu ekran içindir,
// Word/PDF ve resim çıktısına girmez. Görünüm menüsündeki "Fonksiyon Listesi" ile kapatılır (viewport.showFunctionList).

import type { CurveObject, FunctionObject, MathObject } from '@/types/math';
import { degerliFonksiyon, degerliIfade } from '@/math/degerliYazim';
import { egriGoruntusuYazimi } from '@/math/grafikGoruntusu';
import { fonksiyonAdiYazimi, fonksiyonEtiketiYazimi, ifadeYazimi } from '@/math/fonksiyonYazimi';
import { NESNE_RENGI } from '@/utils/nesneRenkleri';

export interface FonksiyonAciklamasi {
  id: string;
  renk: string;
  metin: string;
}

/** Özel adlı fonksiyonda ("Parabol") ad formülü söylemez: "Parabol: y = x²". */
function fonksiyonMetni(fn: FunctionObject, kapsam: Record<string, number>): string {
  const degerli = degerliFonksiyon(fn, kapsam);
  const etiket = (fn.label ?? '').trim();
  const ozelAd = etiket !== '' && fonksiyonAdiYazimi(fn) === null && !/^y\s*=/i.test(etiket);
  return ozelAd ? `${etiket}: ${fonksiyonEtiketiYazimi({ ...degerli, label: '' })}` : fonksiyonEtiketiYazimi(degerli);
}

/**
 * Parametrik eğri: "k(t) = (3cos t; 3sin t)". Eğrinin kendi t'si aynı adlı sürgünün değeriyle değişmez. Fonksiyon
 * grafiğinin görüntüsü olan eğri (grafikGoruntusu.ts): "x = y²" ya da "c: f(x) grafiğinin yansıması".
 */
function egriMetni(egri: CurveObject, kapsam: Record<string, number>, nesneler: readonly MathObject[]): string {
  const goruntu = egriGoruntusuYazimi(egri, nesneler, kapsam);
  if (goruntu) return 'denklem' in goruntu ? `x = ${ifadeYazimi(degerliIfade(goruntu.denklem, kapsam))}` : `${egri.label}: ${goruntu.aciklama}`;
  const { t: _t, ...digerleri } = kapsam;
  const yaz = (ifade: string) => ifadeYazimi(degerliIfade(ifade, digerleri));
  return `${egri.label}(t) = (${yaz(egri.xIfade)}; ${yaz(egri.yIfade)})`;
}

/** Çok küçük tuvalde (telefonda yan panel ya da palet açıkken) kutu çizimi örterdi: orada yalnız grafik etiketleri kalır. */
export function listeSigarMi(genislik: number, yukseklik: number): boolean {
  return genislik >= 320 && yukseklik >= 260;
}

/** Görünen fonksiyonlar ve eğriler, çizilme sırasıyla. */
export function fonksiyonAciklamalari(nesneler: readonly MathObject[], kapsam: Record<string, number>): FonksiyonAciklamasi[] {
  return nesneler.flatMap((o) => {
    if (!o.visible) return [];
    if (o.type === 'function') return [{ id: o.id, renk: o.color || NESNE_RENGI.mavi, metin: fonksiyonMetni(o, kapsam) }];
    if (o.type === 'curve') return [{ id: o.id, renk: o.color || NESNE_RENGI.mavi, metin: egriMetni(o, kapsam, nesneler) }];
    return [];
  });
}
