/**
 * Keşfet konuları (paylaşma, kaydetme, fonksiyon yazımı, polinom, yazarak komut …). İçerik: yardım içerik ajanı (keşfet).
 *
 * Konular kategorilere göre ayrı dosyalardadır (kesfet-*.ts); arayüz yalnız buradan (KESFET_KONULARI) okur. Her konu,
 * bölüm, komut ve sağ tık açıklaması yalnız özelliğin bulunduğu kademeleri taşır (kademeDuzeyleri.ts). Komut örneklerinin
 * hepsi, kimliklerin tekliği, kademe kuralları ve görsel adları __tests__/kesfetKonulari.test.ts'te denetlenir.
 *
 * Diğer konuların bağlandığı kimlikler: kesfet-paylasma, kesfet-kaydetme-indirme, kesfet-fonksiyon-yazimi,
 * kesfet-polinom, kesfet-yazarak-komut, kesfet-yazi-formul, kesfet-olcme, kesfet-donusumler, kesfet-surgu-animasyon,
 * kesfet-3b.
 *
 * Yazım kuralları: yazılacak komut cümlesi metinde “…” (çift tırnak) içinde durur ve testte motorda çalıştırılır
 * (yeni bir “…” komut eklerken testteki METINDEKI_KOMUTLAR listesine de ekleyin); arayüz adları, iletiler ve arama
 * sözcükleri «…» içindedir. İlkokul metinleri çocuğa “sen” diye, ortaokul ve lise metinleri “siz” diye seslenir.
 * Görseller (gorsel) public/yardim/ altına 'kesfet-…' adıyla çekilecek webp dosyalarıdır; `cekim` tarifi çekeni yönlendirir.
 */
import type { YardimKonusu } from '../yardimTurleri';
import { KESFET_BASLARKEN } from './kesfet-baslarken';
import { KESFET_PAYLASMA } from './kesfet-paylasma';
import { KESFET_OLCME } from './kesfet-olcme';
import { KESFET_FONKSIYON } from './kesfet-fonksiyon';
import { KESFET_DONUSUM } from './kesfet-donusum';
import { KESFET_YAZI_GORSEL } from './kesfet-yazi-gorsel';
import { KESFET_KOMUT } from './kesfet-komut';
import { KESFET_3B } from './kesfet-3b';

/** Keşfet'teki kategorilerin sırası (arayüz kategorileri bu sırayla gösterebilir) */
export const KESFET_KATEGORILERI: readonly string[] = [
  'Başlarken',
  'Çizim ve düzenleme',
  'Ölçme',
  'Fonksiyonlar ve polinomlar',
  'Dönüşümler',
  'Sürgü ve animasyon',
  'Yazı ve formül',
  'Görseller',
  'Paylaşma, kaydetme ve indirme',
  'Yazarak ve sesle komut',
  '3B',
  'Görünüm ve ayarlar',
];

const SIRASIZ: readonly YardimKonusu[] = [
  ...KESFET_BASLARKEN,
  ...KESFET_OLCME,
  ...KESFET_FONKSIYON,
  ...KESFET_DONUSUM,
  ...KESFET_YAZI_GORSEL,
  ...KESFET_PAYLASMA,
  ...KESFET_KOMUT,
  ...KESFET_3B,
];

/** Keşfet konuları, kategori sırasıyla (kategori içinde yazıldıkları sırayla) */
export const KESFET_KONULARI: readonly YardimKonusu[] = KESFET_KATEGORILERI.flatMap((kategori) =>
  SIRASIZ.filter((konu) => konu.kategori === kategori),
);
