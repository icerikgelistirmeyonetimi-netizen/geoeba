'use client';

/**
 * YAZI ARAÇLARI (kullanıcı, 7 Aralık 2026: "sayfa görünümüne geçildiğinde yukarıda yazı araçları da çıksa … temel yazı
 * ayarlaması, hizalama seçenekleri, renk vs."). Sayfa görünümü (A4) açıkken tuvalin üstünde çıkan çubuğun
 * (YaziAracCubugu.tsx) kuralları ve deposu.
 *
 * KURALLAR
 *  - Seçili yazı varsa araçlar onu değiştirir; yoksa bundan sonra eklenecek yazının biçimini belirler.
 *  - Boy punto ile seçilir ve kâğıttaki boydur: 12 punto yazı Word'de de 12 puntodur. Sayfa görünümünde yazılar kâğıtla
 *    birlikte büyüyüp küçülür (a4Sayfa.sayfaOlcegi); uzaklaşınca okunur kalsın diye yazı alt sınırının altına inmez.
 *  - Hizalama Word'deki gibidir: yazı sayfanın sol kenarına, ortasına ya da sağ kenarına gider. Genişliği elle ayarlanmış
 *    yazı (metin kutusu) yerinde kalır, satırları kutunun içinde hizalanır.
 *  - Yeni yazının biçimi tarayıcıda saklanır (hiza saklanmaz: her açılışta soldan başlanır).
 */
import { useSyncExternalStore } from 'react';
import type { TextObject, YaziHizasi } from '@/types/math';
import { sayfaKenarlari, type A4Sayfa } from './a4Sayfa';

export interface YaziBicimi {
  punto: number;
  kalin: boolean;
  egik: boolean;
  altiCizili: boolean;
  hiza: YaziHizasi;
  renk: string;
}

export const YAZI_ARACLARI_ANAHTARI = 'geoeba_yazi_araclari_v1';

export const VARSAYILAN_YAZI: YaziBicimi = { punto: 12, kalin: false, egik: false, altiCizili: false, hiza: 'sol', renk: '#0f172a' };

/** Yazı renkleri (not penceresinde de bunlar vardır): beyaz kâğıtta okunan koyu tonlar */
export const YAZI_RENKLERI = [
  { id: 'slate', name: 'Koyu', text: '#0f172a', border: '#cbd5e1' },
  { id: 'blue', name: 'Mavi', text: '#1d4ed8', border: '#93c5fd' },
  { id: 'emerald', name: 'Yeşil', text: '#047857', border: '#a7f3d0' },
  { id: 'amber', name: 'Sarı / Not', text: '#b45309', border: '#fde047' },
  { id: 'rose', name: 'Kırmızı', text: '#be123c', border: '#fecdd3' },
  { id: 'purple', name: 'Mor', text: '#6d28d9', border: '#d8b4fe' },
] as const;

/* ------------------------------------------------------------------------------------------------ boy */

export const PUNTOLAR: readonly number[] = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 36, 48, 72];

/** 96 dpi kâğıtta 1 punto = 4/3 px */
export const puntodanPx = (punto: number): number => (punto * 4) / 3;
export const pxtenPunto = (px: number): number => Math.round(px * 0.75 * 10) / 10;

/** Büyüt / küçült: listedeki bir sonraki punto (uçta olduğu gibi kalır) */
export function komsuPunto(punto: number, yon: 1 | -1): number {
  return (yon > 0 ? PUNTOLAR.find((p) => p > punto + 1e-6) : [...PUNTOLAR].reverse().find((p) => p < punto - 1e-6)) ?? punto;
}

/* ---------------------------------------------------------------------------------------------- biçim */

/** Notun biçimi (eski notlarda kalınlık yazmaz: kalındır) */
export function notunBicimi(not: TextObject): YaziBicimi {
  return {
    punto: pxtenPunto(not.fontSize || 14),
    kalin: not.kalin !== false,
    egik: !!not.egik,
    altiCizili: !!not.altiCizili,
    hiza: not.hiza ?? 'sol',
    renk: not.color || VARSAYILAN_YAZI.renk,
  };
}

/** Biçim değişikliğinin nota yazılacak karşılığı; hizalanan not sayfanın o kenarına gider (genişliği ayarlanmışsa yerinde kalır) */
export function notYamasi(not: Pick<TextObject, 'x' | 'genislik'>, yama: Partial<YaziBicimi>, sayfa?: A4Sayfa): Partial<TextObject> {
  return {
    ...(yama.punto !== undefined ? { fontSize: puntodanPx(yama.punto) } : {}),
    ...(yama.kalin !== undefined ? { kalin: yama.kalin } : {}),
    ...(yama.egik !== undefined ? { egik: yama.egik } : {}),
    ...(yama.altiCizili !== undefined ? { altiCizili: yama.altiCizili } : {}),
    ...(yama.renk !== undefined ? { color: yama.renk } : {}),
    ...(yama.hiza !== undefined ? { hiza: yama.hiza, ...(sayfa && not.genislik === undefined ? { x: sayfaKenarlari(sayfa, not.x)[yama.hiza] } : {}) } : {}),
  };
}

/**
 * Sayfaya yeni eklenen notun biçimi. Renk ve boy not penceresinde seçilmiştir. Sola hizalı yazı tıklanan yerde durur;
 * ortalı ve sağa dayalı yazı sayfanın ortasına, sağ kenarına gider.
 */
export function yeniNotBicimi(not: TextObject, bicim: YaziBicimi, sayfa: A4Sayfa): TextObject {
  const { kalin, egik, altiCizili, hiza } = bicim;
  return { ...not, ...notYamasi(not, { kalin, egik, altiCizili, ...(hiza === 'sol' ? {} : { hiza }) }, sayfa) };
}

/* ----------------------------------------------------------------------------------------------- depo */

let durum: YaziBicimi | null = null;
const dinleyenler = new Set<() => void>();

/** Saklanan kaydı okur; bozuk alanlar varsayılana döner */
export function yaziBicimiCoz(ham: string | null): YaziBicimi {
  let kayit: Record<string, unknown> = {};
  try {
    const cozulen: unknown = ham ? JSON.parse(ham) : null;
    if (cozulen && typeof cozulen === 'object') kayit = cozulen as Record<string, unknown>;
  } catch {
    // bozuk kayıt: varsayılan
  }
  const v = VARSAYILAN_YAZI;
  const ikili = (k: 'kalin' | 'egik' | 'altiCizili') => (typeof kayit[k] === 'boolean' ? (kayit[k] as boolean) : v[k]);
  return {
    punto: typeof kayit.punto === 'number' && kayit.punto >= 4 && kayit.punto <= 200 ? kayit.punto : v.punto,
    kalin: ikili('kalin'),
    egik: ikili('egik'),
    altiCizili: ikili('altiCizili'),
    hiza: 'sol',
    renk: typeof kayit.renk === 'string' && /^#[0-9a-f]{6}$/i.test(kayit.renk) ? kayit.renk : v.renk,
  };
}

export function yaziBicimiOku(): YaziBicimi {
  if (durum === null) {
    try {
      durum = yaziBicimiCoz(window.localStorage.getItem(YAZI_ARACLARI_ANAHTARI));
    } catch {
      durum = VARSAYILAN_YAZI;
    }
  }
  return durum;
}

/** Yeni yazının biçimini değiştirir ve saklar (depolama kapalıysa yalnız bu oturumda kalır) */
export function yaziBicimiYaz(yama: Partial<YaziBicimi>): void {
  durum = { ...yaziBicimiOku(), ...yama };
  try {
    const { punto, kalin, egik, altiCizili, renk } = durum;
    window.localStorage.setItem(YAZI_ARACLARI_ANAHTARI, JSON.stringify({ punto, kalin, egik, altiCizili, renk }));
  } catch {
    // depolama kapalı
  }
  dinleyenler.forEach((d) => d());
}

const abone = (d: () => void) => {
  dinleyenler.add(d);
  return () => { dinleyenler.delete(d); };
};

export const useYaziBicimi = (): YaziBicimi => useSyncExternalStore(abone, yaziBicimiOku, () => VARSAYILAN_YAZI);
