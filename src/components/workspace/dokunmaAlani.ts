/**
 * Dokunmatik ekranda (pointer: coarse) araç panelindeki küçük düğmelerin dokunma alanı en az 44 × 44 px (TEGM, Aralık 2026).
 * Fareyle kullanılan ekranda görünüm değişmez. Başlıktaki düğmelerde eksi dikey pay satırın yüksekliğini korur.
 */
/** Grup başlığı (satır boyu düğme) */
export const DOKUNMA_SATIRI = '[@media(pointer:coarse)]:min-h-11';
/** Panel başlığındaki simge düğmesi ve «Tümünü Sil» */
export const DOKUNMA_BASLIK_DUGMESI =
  '[@media(pointer:coarse)]:-my-2 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11 justify-center';
/** «Tümünü Sil» yazısı: dar dokunmatik ekranda (panel 256 px) yalnız simge kalır, başlık iki satıra bölünmez */
export const DOKUNMA_DAR_YAZI = '[@media(pointer:coarse)_and_(max-width:639px)]:hidden';
/** Seçili satırdaki 24 px'lik "?": simge aynı kalır, kenarlığın içinden 11 px'lik halka (44 px) da düğmeye aittir */
export const DOKUNMA_HALKASI = "[@media(pointer:coarse)]:after:absolute [@media(pointer:coarse)]:after:-inset-[11px] [@media(pointer:coarse)]:after:content-['']";
/** "?"nin halkası solundaki «Palete ekle» düğmesine değmesin */
export const DOKUNMA_YAN_PAYI = '[@media(pointer:coarse)]:ml-1.5';
