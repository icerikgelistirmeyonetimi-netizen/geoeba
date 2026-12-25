/**
 * Olasılık Laboratuvarı — kartları yuvalara yerleştirme (saf). İlkokulun «Günlük yaşam» bölümü (imkânsız / olabilir /
 * kesin) ile 7. sınıfın ayrık olay görevi aynı durumu kullanır; çizimi YuvaliSiniflama.tsx. Kart önce seçilir, sonra
 * yuvaya konur; doğru kart yuvada kalır, yanlış kart ipucuyla geri döner.
 */
export interface SiniflamaDonutu {
  dogru: boolean;
  metin: string;
}

export interface SiniflamaDurumu {
  /** Doğru yerleşen kart → yuva */
  yerlesen: Readonly<Record<string, string>>;
  secili: string | null;
  donut: SiniflamaDonutu | null;
}

export const BOS_SINIFLAMA: SiniflamaDurumu = { yerlesen: {}, secili: null, donut: null };

/** Kartı seçer; seçili karta yeniden dokunmak seçimi kaldırır. Yerleşmiş kart seçilmez. */
export function kartiSec(d: SiniflamaDurumu, kart: string): SiniflamaDurumu {
  if (d.yerlesen[kart]) return d;
  return { ...d, secili: d.secili === kart ? null : kart, donut: null };
}

/** Kartı yuvaya koyar; dönütü çağıran verir (doğruysa kart yuvada kalır). */
export function yuvayaKoy(d: SiniflamaDurumu, kart: string | null, yuva: string, donut: (kart: string, yuva: string) => SiniflamaDonutu): SiniflamaDurumu {
  if (!kart || d.yerlesen[kart]) return d;
  const sonuc = donut(kart, yuva);
  return { yerlesen: sonuc.dogru ? { ...d.yerlesen, [kart]: yuva } : d.yerlesen, secili: null, donut: sonuc };
}

/** Bütün kartlar yerleşti mi */
export function siniflamaBitti(d: SiniflamaDurumu, kartSayisi: number): boolean {
  return Object.keys(d.yerlesen).length >= kartSayisi;
}
