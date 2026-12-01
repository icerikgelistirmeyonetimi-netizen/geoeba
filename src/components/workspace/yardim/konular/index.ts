/** Bütün yardım konuları: araçlar ve Keşfet. Arayüz yalnız buradan okur. */
import type { YardimKonusu } from '../yardimTurleri';
import { ARAC_KONULARI } from './araclar';
import { KESFET_KONULARI } from './kesfet';

export const YARDIM_KONULARI: readonly YardimKonusu[] = [...ARAC_KONULARI, ...KESFET_KONULARI];
