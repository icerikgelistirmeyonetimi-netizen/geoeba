/**
 * Araç yardım konuları (her araç için bir 'arac' konusu). İçerik: yardım içerik ajanı (araçlar).
 *
 *  - 2B: araç panelindeki her araç (toolDefinitions.ARAC_GRUPLARI) için kimliği 'arac-<araç>' olan bir konu; `arac`
 *    alanı araç kipidir ve konunun `kademeler`i aracın panelde bulunduğu kademelerdir (aracGorunurMu). Hiçbir kademenin
 *    panelinde olmayan araçların (Elips, İşaret Kutusu, Düğme) `kademeler`i boştur: yalnız «Tüm araçlar»da görünürler.
 *    Tuval şeridindeki El aracı ('arac-pan') panel aracı olmadığı için `arac` taşımaz ve her kademede görünür.
 *  - 3B: 3B paneldeki her satır (treeToolDefinitions3D.TUM_3B_ARACLAR) için kimliği 'arac-3b-<satır>' olan bir konu;
 *    `arac` taşımaz (sözleşmedeki `arac` 2B kipidir), kademeleri kademeDuzeyleri3B.arac3BGorunurMu'dan gelir.
 *
 * Başlık: `baslik` aracın ortak adıdır. Kademeye göre adı değişen araçlarda (ilkokulda «Şekli Döndür», «Yansıt»;
 * lisede «Uzunluk Ölç (cm)») arayüz aracKonusuBasligi ile paneldeki adı göstermelidir.
 */
import type { ToolMode } from '@/types/workspace';
import { KADEME_ARAC_ADLARI, type KademeDuzeyi } from '../../kademeDuzeyleri';
import { aracAdi } from '../../toolDefinitions';
import type { YardimKonusu } from '../yardimTurleri';
import { TEMEL_CIZIM_KONULARI } from './araclar2dTemel';
import { DUZENLEME_KONULARI } from './araclar2dDuzenleme';
import { OLCME_KONULARI } from './araclar2dOlcme';
import { CEMBER_COKGEN_KONULARI } from './araclar2dCemberCokgen';
import { CEBIR_INSA_KONULARI } from './araclar2dCebirInsa';
import { DONUSUM_MEDYA_KONULARI } from './araclar2dDonusumMedya';
import { ARAC_KONULARI_3B, arac3BKonuKimligi, konuKimligi3BSatiri } from './araclar3d';

export { ARAC_KONULARI_3B, arac3BKonuKimligi, konuKimligi3BSatiri };

/** 2B araç konuları (panel sırasıyla gruplanmış) */
export const ARAC_KONULARI_2B: readonly YardimKonusu[] = [
  ...TEMEL_CIZIM_KONULARI,
  ...DUZENLEME_KONULARI,
  ...OLCME_KONULARI,
  ...CEMBER_COKGEN_KONULARI,
  ...CEBIR_INSA_KONULARI,
  ...DONUSUM_MEDYA_KONULARI,
];

export const ARAC_KONULARI: readonly YardimKonusu[] = [...ARAC_KONULARI_2B, ...ARAC_KONULARI_3B];

/** 2B aracın konu kimliği ('point' → 'arac-point') */
export const aracKonuKimligi = (arac: ToolMode): string => `arac-${arac}`;

/**
 * Konunun kademede gösterilecek başlığı: 2B araç konusunda aracın o kademenin panelindeki adı (KADEME_ARAC_ADLARI;
 * ör. ilkokulda «Şekli Döndür», lisede «Uzunluk Ölç (cm)»), «Tüm araçlar»da paneldeki ad; öteki konularda `baslik`.
 */
export function aracKonusuBasligi(konu: YardimKonusu, kademe: KademeDuzeyi): string {
  if (konu.tur !== 'arac' || !konu.arac) return konu.baslik;
  const kademeAdi = kademe === 'tum' ? undefined : KADEME_ARAC_ADLARI[kademe]?.[konu.arac];
  return kademeAdi ?? aracAdi(konu.arac);
}
