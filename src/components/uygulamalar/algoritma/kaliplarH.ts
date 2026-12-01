/**
 * Algoritma Laboratuvarı — lise (H) ek ünitelerinin kalıp kartları (TEGM, Aralık 2026: lisede etkinlikler çeşitlendirildi).
 * kaliplar.ts bu diziyi KALIPLAR'ın sonuna ekler.
 *
 *   sani-sina        Sanı ve sınama (MAT.H.3.1): birkaç terimden sanı, kodla çok terimde sınama, karşı örnek
 *   anahtar-dene     Gizli notlar (MAT.H.3.2): bilinmeyen anahtarı bütün adaylarla denemek (kaba kuvvet)
 *   yerini-degistir  Harflerin yeri (MAT.H.3.3): yer değiştirme (çit, ikili takas) şifresi; sayaç ve kalan
 */
import { programKur } from './program';
import type { KalipKarti } from './kaliplar';

export const KALIPLAR_LISE_H: readonly KalipKarti[] = [
  {
    id: 'sani-sina',
    ad: 'Sanıyı sına',
    neIseYarar: 'Birkaç terime bakıp bir sanı (kural) kurarsın; kod sanıyı çok sayıda terimde sınar. Uyan her terim sanıyı güçlendirir ama kanıtlamaz; tek bir karşı örnek onu çürütür.',
    ornek: programKur([['ata', 'toplam', 0], ['her', 'n', 1, 5, [['ata', 'toplam', ['toplam', '+', [[2, '×', 'n'], '-', 1]]], ['yaz', ['n', 'toplam', ['n', '×', 'n']]]]]], 'khs-'),
    ornekAciklama: '1, 4, 9, 16, 25: İlk n tek sayının toplamı her satırda n × n’ye eşit.',
    yineKarsinaCikacak: ['Matematiksel tümevarımla ispat (12. sınıf)', 'Diziler ve seriler', 'Karşı örnekle çürütme (9. sınıf)'],
    bicimselAd: 'Tümevarımsal akıl yürütme: sanı kurma ve sınama',
    kazanildigiYer: 'Hazırlık · Sanı ve sınama',
  },
  {
    id: 'anahtar-dene',
    ad: 'Bütün anahtarları dene',
    neIseYarar: 'Anahtarı bilmiyorsan her olası anahtarla çözersin; her adayı anahtarıyla birlikte yazdırıp anlamlı olanı seçersin. Kaydırma şifresinde yalnız 28 anahtar var: Şifre böyle kırılır.',
    ornek: programKur(
      [['her', 'k', 1, 3, [['herEleman', 'h', 'M', [['ata', 'y', [['SIRA', 'h'], '-', 'k']], ['eger', ['y', '<', 1], [['ata', 'y', ['y', '+', 29]]]], ['yaz', ['k', ['HARF', 'y']]]]]]]],
      'kha-'
    ),
    ornekAciklama: 'CFC için üç aday: k = 1 BEB, k = 2 ADA, k = 3 ZÇZ. Anlamlı olan ADA: Anahtar 2.',
    yineKarsinaCikacak: ['Olasılıkları saymak (10. sınıf)', 'Parola güvenliği', 'Sıklık analiziyle şifre kırma'],
    bicimselAd: 'Kaba kuvvet (bütün olasılıkları deneme) ile anahtar bulma',
    kazanildigiYer: 'Hazırlık · Gizli notlar',
  },
  {
    id: 'yerini-degistir',
    ad: 'Yerini değiştir',
    neIseYarar: 'Harfleri değiştirmeden yerlerini karıştırırsın. Sayaç her harfin sırasını tutar; sıranın 2’ye (ya da ray sayısına) bölümünden kalan, harfin hangi raya ya da ikiliye düştüğünü söyler.',
    ornek: programKur([['her', 'r', 0, 1, [['ata', 'i', 0], ['herEleman', 'h', 'M', [['eger', [['i', 'mod', 2], '=', 'r'], [['yaz', ['h']]]], ['ata', 'i', ['i', '+', 1]]]]]]], 'khy-'),
    ornekAciklama: 'İki raylı çit: KANTİNDE önce KNİD, sonra ATNE olur: KNİDATNE.',
    yineKarsinaCikacak: ['Permütasyon (11. sınıf)', 'Modüler aritmetik: kalan sınıfları', 'Sıralama ve karıştırma algoritmaları'],
    bicimselAd: 'Yer değiştirme (transpozisyon) şifresi; analojiyle genelleme',
    kazanildigiYer: 'Hazırlık · Harflerin yeri',
  },
];
