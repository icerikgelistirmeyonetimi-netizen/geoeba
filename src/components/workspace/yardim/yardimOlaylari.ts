/**
 * Yardım arayüzünün pencere olayları. Keşfet'i açan yerler (Yardım menüsü, araç yardım paneli, yazarak "polinom nasıl
 * çizilir") ayrı ağaçlarda durur; Keşfet penceresi çalışma alanında (WorkspaceView) tek yerde kuruludur ve bu olayı
 * dinler. Komut örneğinin "Dene" düğmesi de komut kutusuna (CommandAssistant) olayla gider.
 */

/** Keşfet'i açar: `sorgu` arama kutusuna yazılır, `konuId` o konuyu açar (ikisi de verilmezse son durum korunur). */
export const KESFET_AC_OLAYI = 'geoeba:kesfet-ac';
/** Komut örneğini komut kutusuna yazar ve uygular (CommandAssistant dinler) */
export const KOMUT_DENE_OLAYI = 'geoeba:komut-dene';

export interface KesfetIstegi {
  sorgu?: string;
  konuId?: string;
}

export interface KomutDenemesi {
  metin: string;
  /** Dinleyici (komut kutusu) olayı aldığında true yapar; kutu yoksa (ör. yalnız 3D düzen) false kalır */
  alindi?: boolean;
}

export function kesfetiAc(istek: KesfetIstegi = {}): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<KesfetIstegi>(KESFET_AC_OLAYI, { detail: istek }));
}

/** Komut kutusu varsa örneği ona gönderir ve true döner; yoksa false (çağıran panoya kopyalar). */
export function komutuDene(metin: string): boolean {
  if (typeof window === 'undefined') return false;
  const detail: KomutDenemesi = { metin, alindi: false };
  window.dispatchEvent(new CustomEvent<KomutDenemesi>(KOMUT_DENE_OLAYI, { detail }));
  return detail.alindi === true;
}

/** Araç satırındaki "?" düğmesi aracın yardım panelini açar (AracYardimi dinler; AracYardimDugmesi gönderir) */
export const ARAC_YARDIMI_AC_OLAYI = 'geoeba:arac-yardimi-ac';

export interface AracYardimIstegi {
  arac: string;
  boyut: '2D' | '3D';
  /** Panel kapanınca odak bu düğmeye döner */
  tetikleyen?: HTMLElement | null;
}

export function aracYardiminiAc(istek: AracYardimIstegi): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<AracYardimIstegi>(ARAC_YARDIMI_AC_OLAYI, { detail: istek }));
}

/** Panoya yazar: önce Clipboard API, olmazsa geçici metin alanıyla execCommand. */
export async function panoyaYaz(metin: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(metin);
      return true;
    }
  } catch {
    /* izin yok: eski yola düşülür */
  }
  try {
    const alan = document.createElement('textarea');
    alan.value = metin;
    alan.setAttribute('readonly', '');
    alan.style.position = 'fixed';
    alan.style.opacity = '0';
    document.body.appendChild(alan);
    alan.select();
    const tamam = document.execCommand('copy');
    alan.remove();
    return tamam;
  } catch {
    return false;
  }
}
