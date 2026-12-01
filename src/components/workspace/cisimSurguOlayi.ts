import type { CisimOzelligi } from '@/math/cisimBaglari';

/*
 * "Sürgüye bağla" isteği (3B araç panelinin Bağlamlar kartlarından): panel çalışma alanının nesnelerine erişmez; isteği
 * pencere olayıyla gönderir, 3B tuval (Canvas3D) yeni kaydırıcıyı kurup cismin özelliğine bağlar. Tuvalin sağ tık
 * menüsü aynı işi doğrudan yapar.
 */

export const CISIM_SURGU_OLAYI = 'geoeba:cisim-surguye-bagla';

export interface CisimSurguIstegi {
  cisimId: string;
  ozellik: CisimOzelligi;
}

/** Cismin özelliği için kaydırıcı ister (Canvas3D dinler) */
export function cisimSurgusuIste(istek: CisimSurguIstegi): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<CisimSurguIstegi>(CISIM_SURGU_OLAYI, { detail: istek }));
}
