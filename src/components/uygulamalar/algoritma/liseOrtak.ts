/**
 * Algoritma Laboratuvarı — lise ünitelerinin (hazırlık, 9, 10) ortak yardımcıları: araç kutusu şablonları,
 * tezgâh dünyaları, şifre ve çıktı hesapları. Görev verisi bunlarla kısa ve okunur kalır.
 *
 * Lise görevleri tezgâhta çalışır (robot yok): kod paneli çalıştırılabilir Türkçe sözde kod ve salt okunur
 * Python görünümüdür (kullanıcı kararı 2026-09-24). Hedefler çıktı (YAZDIR) ya da değişken değeridir.
 */
import { bloklar, ifadeKur, kosulKur, programKur, sayiMetni, type BlokSablonu, type IfadeKisa, type KisaBlok, type KosulKisa, type Program } from './program';
import { ALFABE, HARF_SAYISI, harfSirasi, siradakiHarf } from './dunya';
import { izOzeti, type Iz } from './yorumlayici';
import type { Gorev } from './gorev';

/** Lise ünitelerinin ortak alanları */
export const LISE_ORTAK = { kademe: 'Mantık adası', gorunum: 'ifade' as const, sesliYonerge: false };

export const ATA = (degisken: string, ifade: IfadeKisa): BlokSablonu => ({ tur: 'ata', degisken, ifade: ifadeKur(ifade) });
export const EGER = (kosul: KosulKisa, degilse = false): BlokSablonu => (degilse ? { tur: 'eger', kosul: kosulKur(kosul), degilse: true } : { tur: 'eger', kosul: kosulKur(kosul) });
export const KADAR = (kosul: KosulKisa): BlokSablonu => ({ tur: 'tekrarlaKadar', kosul: kosulKur(kosul) });
export const KEZ = (n: number): BlokSablonu => ({ tur: 'tekrarlaKez', kez: n });
/** HER i İÇİN bas ≤ i ≤ son */
export const HER = (degisken: string, bas: IfadeKisa, son: IfadeKisa): BlokSablonu => ({ tur: 'icin', degisken, bas: ifadeKur(bas), son: ifadeKur(son) });
/** HER x ∈ L İÇİN */
export const HER_ELEMAN = (degisken: string, liste: string): BlokSablonu => ({ tur: 'icin', degisken, liste });
export const YAZDIR = (...ifadeler: IfadeKisa[]): BlokSablonu => ({ tur: 'yaz', ifadeler: ifadeler.map(ifadeKur) });

/** Kısa yazımdan program (kimlikler öneke göre) */
export const k = (liste: KisaBlok[], onek: string): Program => programKur(liste, onek);

/**
 * Programın bloklarından araç kutusu (her blok türünden bir şablon). Tahmin görevlerinde kod salt okunurdur ve
 * kutu ekranda görünmez; ama kutu çözümü kurmaya yeter kuralı (uniteDenetimi) bütün görevlerde geçerlidir.
 */
export function kutusu(p: Program): BlokSablonu[] {
  const sonuc: BlokSablonu[] = [];
  const gorulen = new Set<string>();
  for (const b of bloklar(p)) {
    let s: BlokSablonu;
    switch (b.tur) {
      case 'eylem':
        s = { tur: 'eylem', eylem: b.eylem };
        break;
      case 'ata':
        s = { tur: 'ata', degisken: b.degisken, ifade: b.ifade };
        break;
      case 'eger':
        s = b.degilse ? { tur: 'eger', kosul: b.kosul, degilse: true } : { tur: 'eger', kosul: b.kosul };
        break;
      case 'tekrarlaKadar':
        s = { tur: 'tekrarlaKadar', kosul: b.kosul };
        break;
      case 'tekrarlaKez':
        s = { tur: 'tekrarlaKez', kez: b.kez, ...(b.kezIfade ? { kezIfade: b.kezIfade } : {}) };
        break;
      case 'icin':
        s = b.liste ? { tur: 'icin', degisken: b.degisken, liste: b.liste } : { tur: 'icin', degisken: b.degisken, bas: b.bas, son: b.son };
        break;
      case 'yaz':
        s = { tur: 'yaz', ifadeler: b.ifadeler, ...(b.etiket ? { etiket: b.etiket } : {}) };
        break;
      case 'tanim':
        s = { tur: 'tanim', ad: b.ad };
        break;
      case 'cagir':
        s = { tur: 'cagir', ad: b.ad };
        break;
    }
    const anahtar = JSON.stringify(s);
    if (!gorulen.has(anahtar)) {
      gorulen.add(anahtar);
      sonuc.push(s);
    }
  }
  return sonuc;
}

/**
 * Görev listesinin son dokunuşu: araç kutusu boş bırakılmış tahmin görevlerine kodlarının şablonları verilir;
 * HER … İÇİN döngülerinin değişkenleri (h, x, i …) seçim listesindeki değişkenlere eklenir (şablondan gelirler).
 */
export function tahminKutulari(gorevler: Gorev[]): Gorev[] {
  return gorevler.map((g) => {
    const aracKutusu = g.tur === 'tahmin' && !g.aracKutusu.length ? kutusu(g.cozum) : g.aracKutusu;
    const donguDegiskenleri = [...bloklar(g.cozum), ...aracKutusu].flatMap((b) => (b.tur === 'icin' ? [b.degisken] : []));
    const degiskenler = [...new Set([...(g.degiskenler ?? []), ...donguDegiskenleri])];
    return { ...g, aracKutusu, degiskenler };
  });
}

/** Programın bitişindeki değişken değeri (yoksa 0) */
export const sonDeger = (iz: Iz, ad: string): number => izOzeti(iz).degiskenler[ad] ?? 0;
/** Çıktının öğeleri (yazımlarıyla) */
export const cikti = (iz: Iz): string[] => izOzeti(iz).cikti;
/** Çıktının bitişik / virgüllü yazımı */
export const ciktiYazisi = (iz: Iz): string => {
  const c = cikti(iz);
  return c.every((x) => x.length === 1 && ALFABE.includes(x)) ? c.join('') : c.join(', ');
};

/** Sayıların çıktı öğeleri ("−2" eksi işaretiyle) */
export const sayilar = (l: number[]): string[] => l.map(sayiMetni);
/** Sıralı ikililerin çıktı öğeleri: "(−2, −1)" */
export const ikililer = (l: [number, number][]): string[] => l.map(([a, b]) => `(${sayiMetni(a)}, ${sayiMetni(b)})`);
/** Metnin harfleri (çıktı öğeleri) */
export const harfler = (s: string): string[] => [...s];

/** Alfabede k kaydırma (A = 1; Z'den sonra A): Sezar şifresi. k eksiyse geri kaydırır. */
export function kaydir(metin: string, kaydirma: number): string {
  return [...metin].map((h) => siradakiHarf((((harfSirasi(h) - 1 + kaydirma) % HARF_SAYISI) + HARF_SAYISI) % HARF_SAYISI + 1)).join('');
}

/** Her harf, metindeki sırası kadar kaydırılır (1. harf ilk + 0, 2. harf ilk + 1 …): kayan anahtar */
export function kayanKaydir(metin: string, ilk: number): string {
  return [...metin].map((h, i) => kaydir(h, ilk + i)).join('');
}

/** Ayna şifresi: x → 30 − x (A ile Z, B ile Y yer değiştirir) */
export function aynala(metin: string): string {
  return [...metin].map((h) => siradakiHarf(HARF_SAYISI + 1 - harfSirasi(h))).join('');
}

/** Çarpımlı şifre: x → (c · x) mod 29, 0 yerine 29 */
export function carp(metin: string, c: number): string {
  return [...metin].map((h) => siradakiHarf(((c * harfSirasi(h) - 1) % HARF_SAYISI) + 1)).join('');
}

/** Çıktının ilk öğesindeki harfin sırası (tahmin cevapları için) */
export const ciktidakiSira = (iz: Iz, i: number): number => harfSirasi(cikti(iz)[i] ?? '');
