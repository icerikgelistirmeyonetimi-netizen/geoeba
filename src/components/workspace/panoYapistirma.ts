/**
 * Ctrl+V ile DIŞARIDAN GÖRSEL yapıştırma (TEGM geri bildirimi, Kasım 2026: "Öteleme, yansıma ve örüntü çalışmalarında
 * kullanılmak üzere çalışma alanına dışarıdan görsel/resim yapıştırma").
 *
 * Kısayol dinleyicisi (WorkspaceMenuBar) Ctrl+V'de tarayıcının yapıştırmasını eskiden engelliyordu; panodaki resim
 * hiç okunamıyordu. Şimdi iç yapıştırmayı (kopyalanan çizim nesneleri) KISA BİR SÜRE bekletir: tarayıcının `paste`
 * olayı panoda resim taşırsa tuval (Canvas) onu görsel olarak ekler ve iç yapıştırma iptal olur; resim yoksa iç
 * yapıştırma hemen yapılır; olay hiç gelmezse (bazı tarayıcılar) süre dolunca yapılır.
 */

/** Tarayıcının `paste` olayı en geç bu kadar sonra gelir; gelmezse iç yapıştırma kendiliğinden yapılır. */
export const YAPISTIRMA_BEKLEMESI_MS = 120;

let bekleyen: { zamanlayici: ReturnType<typeof setTimeout>; icYapistir: () => void } | null = null;

/** Ctrl+V basıldı: iç yapıştırmayı `paste` olayına kadar bekletir. */
export function yapistirmayiBeklet(icYapistir: () => void, bekleme = YAPISTIRMA_BEKLEMESI_MS): void {
  if (bekleyen) clearTimeout(bekleyen.zamanlayici);
  const zamanlayici = setTimeout(() => {
    bekleyen = null;
    icYapistir();
  }, bekleme);
  bekleyen = { zamanlayici, icYapistir };
}

/**
 * `paste` olayı geldi: bekleyen iç yapıştırmayı alır ve zamanlayıcısını durdurur. Ctrl+V çalışma alanında
 * basılmadıysa (başka pencerede, metin kutusunda) null döner: olay çalışma alanına ait değildir.
 */
export function bekleyenYapistirmayiAl(): (() => void) | null {
  if (!bekleyen) return null;
  clearTimeout(bekleyen.zamanlayici);
  const { icYapistir } = bekleyen;
  bekleyen = null;
  return icYapistir;
}

/** Panodaki ilk resim dosyası (ekran görüntüsü, kopyalanan resim); yoksa null. */
export function panodakiGorsel(veri: Pick<DataTransfer, 'items' | 'files'> | null | undefined): File | null {
  if (!veri) return null;
  for (const oge of Array.from(veri.items ?? [])) {
    if (oge.kind === 'file' && oge.type.startsWith('image/')) {
      const dosya = oge.getAsFile();
      if (dosya) return dosya;
    }
  }
  for (const dosya of Array.from(veri.files ?? [])) if (dosya.type.startsWith('image/')) return dosya;
  return null;
}
