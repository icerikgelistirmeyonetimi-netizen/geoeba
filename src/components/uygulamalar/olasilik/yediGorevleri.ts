/**
 * Olasılık Laboratuvarı — 7. sınıfın iki görevi (saf; Atölye raporu No 11). İkisi de tek sayı küpünün çıktılarıyla çözülür;
 * çıktılar koşullardan hesaplanır, elle yazılmaz.
 * - MAT.7.7.2: iki olay eşit olasılıklı mı? (çift sayı: 3 çıktı, 4’ten büyük sayı: 2 çıktı)
 * - MAT.7.7.3: iki olay ayrık mı? (ortak çıktıları var mı)
 */
import type { SiniflamaDonutu } from './siniflama';

const YUZLER = [1, 2, 3, 4, 5, 6] as const;

export interface KupOlayi {
  ad: string;
  kosul: (n: number) => boolean;
}

const CIFT: KupOlayi = { ad: 'Çift sayı', kosul: (n) => n % 2 === 0 };
const TEK: KupOlayi = { ad: 'Tek sayı', kosul: (n) => n % 2 === 1 };
const DORTTEN_BUYUK: KupOlayi = { ad: '4’ten büyük', kosul: (n) => n > 4 };

/** Olayın sayı küpündeki çıktıları */
export function kupCiktilari(o: KupOlayi): number[] {
  return YUZLER.filter((n) => o.kosul(n));
}

// ── Görev 1: eşit olasılıklı mı? ──

export const ESIT_GOREVI = {
  soru: 'Çift sayı gelmesi ile 4’ten büyük sayı gelmesi eşit olasılıklı mı?',
  olaylar: [CIFT, { ...DORTTEN_BUYUK, ad: '4’ten büyük sayı' }] as const,
} as const;

/** Görev 1'in yanıtı: çıktı sayıları eşitse olaylar eşit olasılıklıdır */
export function esitOlasilikliMi(): boolean {
  const [a, b] = ESIT_GOREVI.olaylar;
  return kupCiktilari(a).length === kupCiktilari(b).length;
}

export function esitDonutu(yanit: 'evet' | 'hayir'): SiniflamaDonutu {
  const dogru = (yanit === 'evet') === esitOlasilikliMi();
  if (!dogru) return { dogru, metin: 'İki olayın çıktılarını yaz ve say. Sayıları aynı mı?' };
  const yaz = (o: KupOlayi) => {
    const c = kupCiktilari(o);
    return `${o.ad}: ${c.join(', ')} → ${c.length}/${YUZLER.length}.`;
  };
  return { dogru, metin: `Doğru. ${ESIT_GOREVI.olaylar.map(yaz).join(' ')}` };
}

// ── Görev 2: ayrık mı? ──

export type AyrikYuvasi = 'ayrik' | 'ayrik-degil';

export const AYRIK_YUVALARI: readonly { id: AyrikYuvasi; ad: string }[] = [
  { id: 'ayrik', ad: 'Ayrık' },
  { id: 'ayrik-degil', ad: 'Ayrık değil' },
];

export const AYRIK_KARTLARI: readonly { id: string; metin: string; olaylar: readonly [KupOlayi, KupOlayi] }[] = [
  { id: 'tek-cift', metin: 'Tek sayı – çift sayı', olaylar: [TEK, CIFT] },
  { id: 'asal-cift', metin: 'Asal sayı – çift sayı', olaylar: [{ ad: 'Asal sayı', kosul: (n) => n === 2 || n === 3 || n === 5 }, CIFT] },
  { id: 'kucuk-buyuk', metin: '3’ten küçük – 4’ten büyük', olaylar: [{ ad: '3’ten küçük', kosul: (n) => n < 3 }, DORTTEN_BUYUK] },
  { id: 'uckat-tek', metin: '3’ün katı – tek sayı', olaylar: [{ ad: '3’ün katı', kosul: (n) => n % 3 === 0 }, TEK] },
];

/** İki olayın ortak çıktıları */
export function ortakCiktilar([a, b]: readonly [KupOlayi, KupOlayi]): number[] {
  return kupCiktilari(a).filter((n) => b.kosul(n));
}

export function ayrikDonutu(kart: string, yuva: string): SiniflamaDonutu {
  const k = AYRIK_KARTLARI.find((x) => x.id === kart);
  if (!k) return { dogru: false, metin: '' };
  const ortak = ortakCiktilar(k.olaylar);
  const dogru = yuva === (ortak.length ? 'ayrik-degil' : 'ayrik');
  if (!dogru) return { dogru, metin: 'İki olayın çıktılarını yaz, ortak olan var mı bak.' };
  return { dogru, metin: ortak.length ? `Doğru. Ortak çıktı: ${ortak.join(', ')}.` : 'Doğru. Ortak çıktı yok.' };
}
