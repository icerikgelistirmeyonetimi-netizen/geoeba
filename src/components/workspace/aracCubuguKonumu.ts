'use client';

/**
 * 2B araç çubuğunun yeri: SOLDA (dikey sekme şeridi + açılır içerik paneli) ya da ÜSTTE (GeoGebra'daki gibi tuvalin
 * üstünde tek sıra grup düğmeleri; UstAracCubugu.tsx).
 *
 * TEGM geri bildirimi, Kasım 2026: "Cebir penceresi ile araçlar panelinin aynı anda açık kullanıldığı durumlarda çizim
 * alanı daralmaktadır. Çalışma alanından tasarruf sağlamak amacıyla araçlar çubuğunun üst bölüme konumlandırılması
 * talep edilmektedir."
 *
 * KURAL (varsayılan):
 *  - Kullanıcı Görünüm menüsünden ya da Görünümler sekmesinden "Solda" / "Üstte" seçtiyse o yer kullanılır. Seçim
 *    tarayıcıya özgü bir arayüz tercihidir: localStorage'da ARAC_CUBUGU_KONUMU_ANAHTARI ile saklanır (proje dosyasına
 *    girmez) ve bütün düzenlerde geçerlidir.
 *  - Seçim yoksa: düzende Cebir paneli varsa ("Cebir", "2D + Cebir", "2D + 3D + Cebir") üstte, diğer düzenlerde solda.
 *  - Yalnız 2B araç paneli taşınır: 3B araç paneli (Toolbar3D) her zaman soldadır.
 *
 * Kademe süzgeci iki yerde de aynıdır: üst çubuk da araç paneliyle aynı süzülmüş grup listesini (gruplariSuz) kullanır.
 */
import { useSyncExternalStore } from 'react';
import type { LayoutMode } from '@/types/workspace';

export type AracCubuguKonumu = 'sol' | 'ust';

/** Tercihin saklandığı localStorage anahtarı ('sol' | 'ust'; yoksa kural) */
export const ARAC_CUBUGU_KONUMU_ANAHTARI = 'geoeba_arac_cubugu_konumu_v1';

export interface AracCubuguSecenegi {
  konum: AracCubuguKonumu;
  /** Menüde ve Görünümler sekmesinde görünen ad */
  ad: string;
  /** Üzerine gelince çıkan açıklama */
  aciklama: string;
}

/** Menüdeki sıra: Solda, Üstte */
export const ARAC_CUBUGU_SECENEKLERI: readonly AracCubuguSecenegi[] = [
  { konum: 'sol', ad: 'Solda', aciklama: 'Araçlar soldaki panelde, gruplar alt alta' },
  { konum: 'ust', ad: 'Üstte', aciklama: 'Araçlar tuvalin üstünde tek sırada; çizim alanı genişler' },
];

/** Cebir paneli olan düzenler (eski üç bölmeli 'default' da "2D + 3D + Cebir" sayılır) */
const CEBIRLI_DUZENLER: ReadonlySet<LayoutMode> = new Set<LayoutMode>(['algebra_only', 'algebra_2d', 'algebra_3d', 'three_col', 'default']);

/** Düzende Cebir paneli var mı? */
export function cebirPaneliVarMi(duzen: LayoutMode): boolean {
  return CEBIRLI_DUZENLER.has(duzen);
}

/** Saklanan değeri okur: 'sol' ya da 'ust'; başka her şey (yok, bozuk) null, yani "seçim yapılmadı". */
export function aracCubuguTercihiniCoz(ham: unknown): AracCubuguKonumu | null {
  if (typeof ham !== 'string') return null;
  const metin = ham.trim().toLocaleLowerCase('tr');
  if (metin === 'sol' || metin === 'ust') return metin;
  return null;
}

/** Etkin yer: seçim varsa o, yoksa Cebir paneli olan düzende üstte, diğerlerinde solda. */
export function aracCubuguKonumu(tercih: AracCubuguKonumu | null, duzen: LayoutMode): AracCubuguKonumu {
  return tercih ?? (cebirPaneliVarMi(duzen) ? 'ust' : 'sol');
}

/* ------------------------------ Tercih deposu (menü çubuğu ile araç paneli ayrı ağaçlarda) ------------------------------ */

/** undefined: henüz okunmadı; null: seçim yok (kural) */
let tercih: AracCubuguKonumu | null | undefined;
const dinleyiciler = new Set<() => void>();

function depodanOku(): AracCubuguKonumu | null {
  if (typeof window === 'undefined') return null;
  try {
    return aracCubuguTercihiniCoz(window.localStorage.getItem(ARAC_CUBUGU_KONUMU_ANAHTARI));
  } catch {
    // Gizli sekme, engellenmiş site verisi: seçim yok sayılır
    return null;
  }
}

/** Şu anki tercih (React dışı okuma) */
export function aracCubuguTercihiniOku(): AracCubuguKonumu | null {
  if (tercih === undefined) tercih = depodanOku();
  return tercih;
}

/** Tercihi uygular ve saklar; null seçimi siler (kurala döner). Depolama kapalıysa yalnız bu oturumda geçerli olur. */
export function aracCubuguTercihiniAyarla(yeni: AracCubuguKonumu | null): void {
  tercih = yeni;
  try {
    if (yeni === null) window.localStorage.removeItem(ARAC_CUBUGU_KONUMU_ANAHTARI);
    else window.localStorage.setItem(ARAC_CUBUGU_KONUMU_ANAHTARI, yeni);
  } catch {
    /* depolama kapalı ya da dolu: seçim bellekte kalır */
  }
  dinleyiciler.forEach((dinleyici) => dinleyici());
}

function abone(dinleyici: () => void): () => void {
  dinleyiciler.add(dinleyici);
  const baskaSekme = (olay: StorageEvent) => {
    if (olay.key !== null && olay.key !== ARAC_CUBUGU_KONUMU_ANAHTARI) return;
    tercih = aracCubuguTercihiniCoz(olay.newValue);
    dinleyici();
  };
  window.addEventListener('storage', baskaSekme);
  return () => {
    dinleyiciler.delete(dinleyici);
    window.removeEventListener('storage', baskaSekme);
  };
}

const sunucuDegeri = (): AracCubuguKonumu | null => null;

/** [seçim (yoksa null), seçimi değiştir] */
export function useAracCubuguTercihi(): [AracCubuguKonumu | null, (yeni: AracCubuguKonumu | null) => void] {
  const deger = useSyncExternalStore(abone, aracCubuguTercihiniOku, sunucuDegeri);
  return [deger, aracCubuguTercihiniAyarla];
}

/** Etkin yer ve seçim: [etkin yer, seçimi değiştir] */
export function useAracCubuguKonumu(duzen: LayoutMode): [AracCubuguKonumu, (yeni: AracCubuguKonumu | null) => void] {
  const [secim, ayarla] = useAracCubuguTercihi();
  return [aracCubuguKonumu(secim, duzen), ayarla];
}

/* ------------------------------ Üst çubuğun grup düğmeleri (saf yardımcılar) ------------------------------ */

interface GrupAraci {
  id: string;
  /** Aynı aracın başka gruptaki ikinci satırı (toolDefinitions.AracKaydi.ikinciGorunum) */
  ikinciGorunum?: true;
}

/**
 * Etkin aracın üst çubukta hangi grubun düğmesinde vurgulanacağı. Bir araç iki grupta durabilir (Çember: Temel'de ve
 * Çember Araçları'nda "Merkez ve Nokta ile Çember"): kullanıcı aracı hangi grubun listesinden seçtiyse (oncekiGrup)
 * o grup kalır; yoksa aracın asıl satırının (ikinci görünüm olmayan) grubu, o da yoksa aracı içeren ilk grup.
 * Araç hiçbir grupta yoksa (ör. El / kaydırma) null.
 */
export function etkinGrubuBul(
  gruplar: readonly { id: string; tools: readonly GrupAraci[] }[],
  etkinArac: string,
  oncekiGrup: string | null = null,
): string | null {
  if (oncekiGrup && gruplar.some((g) => g.id === oncekiGrup && g.tools.some((t) => t.id === etkinArac))) return oncekiGrup;
  const asil = gruplar.find((g) => g.tools.some((t) => t.id === etkinArac && !t.ikinciGorunum));
  if (asil) return asil.id;
  return gruplar.find((g) => g.tools.some((t) => t.id === etkinArac))?.id ?? null;
}

/**
 * Grup düğmesinde gösterilen araç (grubun temsilcisi): grup etkinse etkin araç; değilse grupta son seçilen araç
 * (kademe süzgeci onu gizlediyse sayılmaz); o da yoksa grubun ilk aracı.
 */
export function grupTemsilcisi<T extends GrupAraci>(
  grup: { id: string; tools: readonly T[] },
  etkinArac: string,
  etkinGrup: string | null,
  sonSecilen: Readonly<Record<string, string>>,
): T | undefined {
  const bul = (id: string | undefined) => (id ? grup.tools.find((t) => t.id === id) : undefined);
  if (etkinGrup === grup.id) {
    const etkin = bul(etkinArac);
    if (etkin) return etkin;
  }
  return bul(sonSecilen[grup.id]) ?? grup.tools[0];
}
