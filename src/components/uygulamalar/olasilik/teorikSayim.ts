/**
 * Olasılık Laboratuvarı — öğrencinin teorik değeri kendisinin bulması (saf; Atölye raporu No 8 ve No 16).
 *
 * 7. sınıfta üç kutu vardır: olaya ait çıktı sayısı, tüm olası çıktı sayısı ve tümleyenin olasılığı. 10. sınıfın koşullu
 * olasılık görevinde tek yanıt kutusu vardır. Olasılık kesir, ondalık ya da yüzde olarak yazılabilir; eş değer yazımlar
 * (1/2 = 2/4 = 0,5 = %50) aynı sayılır.
 */
import { teorikOlasilik, type Kesir, type Sablon } from './olasilik';

/** Adet kutusu: yalnız rakam ("3"); okunamazsa null */
export function adetOku(metin: string): number | null {
  const s = metin.trim();
  return /^\d{1,4}$/.test(s) ? Number(s) : null;
}

export interface OkunanOran extends Kesir {
  /** Ondalık ya da yüzde yazımında oranın ondalık basamak sayısı ("0,83" → 2, "%83" → 2); kesir ve tam sayıda null */
  basamak: number | null;
}

/** Olasılık kutusu: "1/2", "2 / 4", "0,5", "0.5", "%50", "50%", "1"; okunamazsa null */
export function oranOku(metin: string): OkunanOran | null {
  const s = metin.replace(/\s+/g, '').replace('.', ',');
  const kesir = /^(\d{1,4})\/(\d{1,4})$/.exec(s);
  if (kesir) return Number(kesir[2]) === 0 ? null : { pay: Number(kesir[1]), payda: Number(kesir[2]), basamak: null };
  const sayi = /^(%?)(\d{1,3})(?:,(\d{1,6}))?(%?)$/.exec(s);
  if (!sayi || (sayi[1] && sayi[4])) return null;
  const ondalik = sayi[3] ?? '';
  const basamak = ondalik.length + (sayi[1] || sayi[4] ? 2 : 0);
  return { pay: Number(sayi[2] + ondalik), payda: 10 ** basamak, basamak: basamak || null };
}

/** Oranın ondalık açılımı sonlu mu (sadeleşmiş paydanın asal çarpanları yalnız 2 ve 5) */
function sonluOndalik(k: Kesir): boolean {
  let p = k.payda;
  for (const c of [2, 5]) while (p % c === 0) p /= c;
  return p === 1;
}

/**
 * Yazılan oran değere eş mi? Kesirler çapraz çarpımla karşılaştırılır. Ondalık açılımı sonsuz olan değerde (1/3) en az
 * iki basamağa doğru yuvarlanmış yazım da doğrudur ("0,33", "%33,3").
 */
export function oranEsit(o: OkunanOran, k: Kesir): boolean {
  if (o.pay * k.payda === k.pay * o.payda) return true;
  if (o.basamak === null || o.basamak < 2 || sonluOndalik(k)) return false;
  return o.pay === Math.floor((2 * k.pay * o.payda + k.payda) / (2 * k.payda));
}

export interface SayimGirisi {
  olay: string;
  tum: string;
  tumleyen: string;
}

export const BOS_SAYIM_GIRISI: SayimGirisi = { olay: '', tum: '', tumleyen: '' };

export type SayimKutusu = keyof SayimGirisi;

/** Yanlış kutunun ipucu */
export const SAYIM_IPUCLARI: Record<SayimKutusu, string> = {
  olay: 'İstenen çıktıları tek tek say.',
  tum: 'Bütün olası çıktıları say.',
  tumleyen: 'İki olasılığın toplamı 1 olmalı.',
};

/** Yanlış kutular (sırasıyla); boş dizi: hepsi doğru */
export function sayimKontrol(sablon: Sablon, g: SayimGirisi): SayimKutusu[] {
  const t = teorikOlasilik(sablon);
  const tumleyen = oranOku(g.tumleyen);
  const dogru: Record<SayimKutusu, boolean> = {
    olay: adetOku(g.olay) === t.istenen,
    tum: adetOku(g.tum) === t.tum,
    tumleyen: tumleyen !== null && t.tum > 0 && oranEsit(tumleyen, { pay: t.kesir.payda - t.kesir.pay, payda: t.kesir.payda }),
  };
  return (Object.keys(dogru) as SayimKutusu[]).filter((k) => !dogru[k]);
}

/** Koşullu olasılık yanıtı: doğru, koşul göz ardı edilmiş (1/36) ya da başka bir yanlış */
export function kosulluKontrol(sablon: Sablon, metin: string): 'dogru' | 'kosulsuz' | 'yanlis' {
  const o = oranOku(metin);
  if (!o) return 'yanlis';
  if (oranEsit(o, teorikOlasilik(sablon).kesir)) return 'dogru';
  return oranEsit(o, { pay: 1, payda: 36 }) ? 'kosulsuz' : 'yanlis';
}

export const KOSULLU_IPUCLARI = {
  kosulsuz: 'Artık 36 çıktı değil, toplamı 6 olan çıktılar olası.',
  yanlis: 'Tabloda öne çıkan çıktıları say. Kaçında iki sayı aynı?',
} as const;
