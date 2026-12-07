'use client';

/**
 * PALETLERİM (kullanıcı, 7 Aralık 2026: "araç çubuğunda palet oluştur ve paletlerim … panel altta açılacak, göründüğünde
 * araçlardan istediğimi ekleyebileceğim, düzenleme modunda yerlerini değiştirip çıkarabileceğim"; "tarayıcıda ayarlarım
 * kayıtlı olacak").
 *
 * Palet, kullanıcının seçtiği araçların adlandırılmış ve sıralı listesidir; tuvalin altındaki panelde (PaletPaneli.tsx)
 * durur. Bu dosya paletin kurallarını (saf işlevler) ve deposunu tutar.
 *
 * KURALLAR
 *  - Paletler, seçili palet ve panelin açıklığı tarayıcıda saklanır (PALETLER_ANAHTARI); proje dosyasına girmez ve
 *    oturumdan (ilkokul / ortaokul / lise) bağımsızdır.
 *  - Bir palette hem 2B hem 3B araç olabilir: araç '2D:segment' ya da '3D:kare_prizma' anahtarıyla yazılır. Panel, o an
 *    görünen araç çubuğunun (2B / 3B) ve kademenin araçlarını gösterir; gösterilmeyenler palette yerinde kalır.
 *  - Bir araç bir palette bir kez bulunur.
 */
import { useSyncExternalStore } from 'react';
import { createId } from '@/state/ids';

export const PALETLER_ANAHTARI = 'geoeba_paletler_v1';

export type PaletBoyutu = '2D' | '3D';

export interface Palet {
  id: string;
  ad: string;
  /** Sıralı araç anahtarları ('2D:segment') */
  araclar: string[];
}

export interface PaletDurumu {
  /** Alttaki panel açık mı */
  acik: boolean;
  seciliId: string | null;
  paletler: Palet[];
  /** Düzenleme modu (araçların yeri, çıkarma, ad); saklanmaz: panel hep kullanıma hazır açılır */
  duzenleme: boolean;
}

export const PALET_ADI_SINIRI = 30;
export const PALET_SINIRI = 20;

export const BOS_PALET_DURUMU: PaletDurumu = { acik: false, seciliId: null, paletler: [], duzenleme: false };

/* ------------------------------ Araç anahtarı ------------------------------ */

const ANAHTAR_DESENI = /^(2D|3D):[a-z0-9_]+$/;

export const paletAnahtari = (boyut: PaletBoyutu, aracId: string): string => `${boyut}:${aracId}`;

/* ------------------------------ Saf kurallar ------------------------------ */

const adiDuzelt = (ad: string): string => ad.replace(/\s+/g, ' ').trim().slice(0, PALET_ADI_SINIRI).trim();

export function seciliPalet(durum: PaletDurumu): Palet | null {
  return durum.paletler.find((p) => p.id === durum.seciliId) ?? null;
}

/** Yeni paletin adı: "Palet 1", "Palet 2" … (kullanılmayan ilk sayı) */
export function yeniPaletAdi(paletler: readonly Palet[]): string {
  const adlar = new Set(paletler.map((p) => p.ad));
  for (let i = 1; ; i++) if (!adlar.has(`Palet ${i}`)) return `Palet ${i}`;
}

/** Boş bir palet ekler, seçer; panel düzenleme modunda açılır (araçlar hemen eklensin) */
export function paletOlustur(durum: PaletDurumu, id: string): PaletDurumu {
  if (durum.paletler.length >= PALET_SINIRI) return durum;
  const palet: Palet = { id, ad: yeniPaletAdi(durum.paletler), araclar: [] };
  return { acik: true, seciliId: id, paletler: [...durum.paletler, palet], duzenleme: true };
}

/** Paleti siler; silinen seçiliyse yerine gelen (yoksa önceki) seçilir. Düzenleme biter. */
export function paletSil(durum: PaletDurumu, id: string): PaletDurumu {
  const sira = durum.paletler.findIndex((p) => p.id === id);
  if (sira < 0) return durum;
  const paletler = durum.paletler.filter((p) => p.id !== id);
  const seciliId = durum.seciliId === id ? (paletler[sira] ?? paletler[sira - 1])?.id ?? null : durum.seciliId;
  return { ...durum, seciliId, paletler, duzenleme: false };
}

/** Paneli açar / kapatır; kapanınca düzenleme de biter */
export function paneliAcKapat(durum: PaletDurumu): PaletDurumu {
  return { ...durum, acik: !durum.acik, duzenleme: false };
}

export function duzenlemeAyarla(durum: PaletDurumu, duzenleme: boolean): PaletDurumu {
  return durum.duzenleme === duzenleme ? durum : { ...durum, duzenleme };
}

export function paletSec(durum: PaletDurumu, id: string): PaletDurumu {
  return durum.paletler.some((p) => p.id === id) ? { ...durum, seciliId: id } : durum;
}

function paletiDegistir(durum: PaletDurumu, id: string, islem: (palet: Palet) => Palet): PaletDurumu {
  let degisti = false;
  const paletler = durum.paletler.map((p) => {
    if (p.id !== id) return p;
    const yeni = islem(p);
    if (yeni !== p) degisti = true;
    return yeni;
  });
  return degisti ? { ...durum, paletler } : durum;
}

/** Paletin adını değiştirir; boş ad yok sayılır */
export function paletAdlandir(durum: PaletDurumu, id: string, ad: string): PaletDurumu {
  const yeni = adiDuzelt(ad);
  return paletiDegistir(durum, id, (p) => (yeni && yeni !== p.ad ? { ...p, ad: yeni } : p));
}

/**
 * Aracı palete ekler (zaten varsa değişmez). `once` verilirse o aracın önüne, yoksa sona. Araç listesinden sürükleyip
 * bırakınca bırakılan yere girer.
 */
export function paleteEkle(durum: PaletDurumu, id: string, anahtar: string, once: string | null = null): PaletDurumu {
  return paletiDegistir(durum, id, (p) => {
    if (!ANAHTAR_DESENI.test(anahtar) || p.araclar.includes(anahtar)) return p;
    const sira = once === null ? -1 : p.araclar.indexOf(once);
    if (sira < 0) return { ...p, araclar: [...p.araclar, anahtar] };
    return { ...p, araclar: [...p.araclar.slice(0, sira), anahtar, ...p.araclar.slice(sira)] };
  });
}

export function palettenCikar(durum: PaletDurumu, id: string, anahtar: string): PaletDurumu {
  return paletiDegistir(durum, id, (p) =>
    p.araclar.includes(anahtar) ? { ...p, araclar: p.araclar.filter((a) => a !== anahtar) } : p
  );
}

/**
 * Aracı, GÖRÜNEN araçlar arasında `yeniSira`ya taşır. Görünmeyenler (öbür boyutun ya da kademenin araçları) kendi
 * yerlerinde kalır: görünenlerin yerleri yeni sırayla doldurulur.
 */
export function paletteTasi(durum: PaletDurumu, id: string, gorunenler: readonly string[], anahtar: string, yeniSira: number): PaletDurumu {
  return paletiDegistir(durum, id, (p) => {
    const gorunen = p.araclar.filter((a) => gorunenler.includes(a));
    const eski = gorunen.indexOf(anahtar);
    const hedef = Math.max(0, Math.min(gorunen.length - 1, yeniSira));
    if (eski < 0 || eski === hedef) return p;
    const sirali = siraDegistir(gorunen, eski, hedef);
    let i = 0;
    return { ...p, araclar: p.araclar.map((a) => (gorunenler.includes(a) ? sirali[i++] : a)) };
  });
}

/** Dizide `eski` sıradaki ögeyi `yeni` sıraya alır */
export function siraDegistir<T>(dizi: readonly T[], eski: number, yeni: number): T[] {
  const sonuc = [...dizi];
  const [oge] = sonuc.splice(eski, 1);
  sonuc.splice(yeni, 0, oge);
  return sonuc;
}

export interface Kutu {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** İşaretçinin en yakın olduğu düğmenin sırası (sürükleyerek sıralama); düğme yoksa -1 */
export function enYakinKutu(kutular: readonly Kutu[], x: number, y: number): number {
  let sira = -1;
  let enAz = Infinity;
  kutular.forEach((k, i) => {
    const uzaklik = Math.hypot(x - (k.left + k.width / 2), y - (k.top + k.height / 2));
    if (uzaklik < enAz) {
      enAz = uzaklik;
      sira = i;
    }
  });
  return sira;
}

/** Araç listesinden bırakılan aracın gireceği sıra: en yakın düğmenin sol yarısındaysa önü, sağ yarısındaysa arkası */
export function birakmaSirasi(kutular: readonly Kutu[], x: number, y: number): number {
  const sira = enYakinKutu(kutular, x, y);
  if (sira < 0) return 0;
  return x > kutular[sira].left + kutular[sira].width / 2 ? sira + 1 : sira;
}

/** Saklanan kaydı çözer; bozuk ya da eski kayıt hiçbir zaman hata vermez */
export function paletDurumunuCoz(ham: string | null): PaletDurumu {
  if (!ham) return BOS_PALET_DURUMU;
  try {
    const veri = JSON.parse(ham) as { acik?: unknown; seciliId?: unknown; paletler?: unknown } | null;
    if (!veri || typeof veri !== 'object' || !Array.isArray(veri.paletler)) return BOS_PALET_DURUMU;
    const kimlikler = new Set<string>();
    const paletler: Palet[] = [];
    for (const aday of veri.paletler as Partial<Palet>[]) {
      if (!aday || typeof aday.id !== 'string' || !aday.id || kimlikler.has(aday.id)) continue;
      if (paletler.length >= PALET_SINIRI) break;
      kimlikler.add(aday.id);
      const araclar = Array.isArray(aday.araclar)
        ? [...new Set(aday.araclar.filter((a): a is string => typeof a === 'string' && ANAHTAR_DESENI.test(a)))]
        : [];
      const ad = typeof aday.ad === 'string' ? adiDuzelt(aday.ad) : '';
      paletler.push({ id: aday.id, ad: ad || yeniPaletAdi(paletler), araclar });
    }
    const seciliId = paletler.some((p) => p.id === veri.seciliId) ? (veri.seciliId as string) : paletler[0]?.id ?? null;
    return { acik: veri.acik === true, seciliId, paletler, duzenleme: false };
  } catch {
    return BOS_PALET_DURUMU;
  }
}

/* ------------------------------ Depo (menü çubuğu, araç panelleri ve alt panel ayrı ağaçlarda) ------------------------------ */

/** null: henüz okunmadı */
let durum: PaletDurumu | null = null;
const dinleyiciler = new Set<() => void>();

function depodanOku(): PaletDurumu {
  if (typeof window === 'undefined') return BOS_PALET_DURUMU;
  try {
    return paletDurumunuCoz(window.localStorage.getItem(PALETLER_ANAHTARI));
  } catch {
    // Gizli sekme, engellenmiş site verisi: paletler yalnız bu oturumda yaşar
    return BOS_PALET_DURUMU;
  }
}

/** Şu anki palet durumu (React dışı okuma; bileşenler usePaletler kullanır) */
export function paletleriOku(): PaletDurumu {
  if (durum === null) durum = depodanOku();
  return durum;
}

/** Durumu bir kuralla değiştirir ve saklar. Depolama kapalıysa değişiklik yalnız bu oturumda kalır. */
export function paletleriGuncelle(islem: (onceki: PaletDurumu) => PaletDurumu): void {
  const onceki = paletleriOku();
  const yeni = islem(onceki);
  if (yeni === onceki) return;
  durum = yeni;
  try {
    const { acik, seciliId, paletler } = yeni;
    window.localStorage.setItem(PALETLER_ANAHTARI, JSON.stringify({ acik, seciliId, paletler }));
  } catch {
    /* depolama kapalı ya da dolu: paletler bellekte kalır */
  }
  dinleyiciler.forEach((dinleyici) => dinleyici());
}

/** Boş palet oluşturur ve seçer */
export function yeniPaletEkle(): void {
  paletleriGuncelle((d) => paletOlustur(d, createId('palet')));
}

/** Alttaki paneli açar / kapatır */
export function paletPaneliniAcKapat(): void {
  paletleriGuncelle(paneliAcKapat);
}

/** Araç seçili palette yoksa ekler, varsa çıkarır */
export function palettekiniDegistir(anahtar: string): void {
  paletleriGuncelle((d) => {
    const palet = seciliPalet(d);
    if (!palet) return d;
    return palet.araclar.includes(anahtar) ? palettenCikar(d, palet.id, anahtar) : paleteEkle(d, palet.id, anahtar);
  });
}

function abone(dinleyici: () => void): () => void {
  dinleyiciler.add(dinleyici);
  // Başka sekmede yapılan değişiklik buraya da yansır (key null: localStorage.clear())
  const baskaSekme = (olay: StorageEvent) => {
    if (olay.key !== null && olay.key !== PALETLER_ANAHTARI) return;
    durum = paletDurumunuCoz(olay.newValue);
    dinleyici();
  };
  window.addEventListener('storage', baskaSekme);
  return () => {
    dinleyiciler.delete(dinleyici);
    window.removeEventListener('storage', baskaSekme);
  };
}

const sunucuDegeri = (): PaletDurumu => BOS_PALET_DURUMU;

export function usePaletler(): PaletDurumu {
  return useSyncExternalStore(abone, paletleriOku, sunucuDegeri);
}

/* ------------------------------ Araç listesinden sürükleme ------------------------------ */

/** Araç satırının sürüklenirken taşıdığı veri türü (bırakınca palete eklenir) */
export const PALET_SURUKLEME_TURU = 'application/x-geoeba-arac';
