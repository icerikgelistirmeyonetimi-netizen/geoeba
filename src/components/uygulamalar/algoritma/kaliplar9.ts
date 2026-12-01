/**
 * Algoritma Laboratuvarı — lise (9) ek ünitelerinin kalıp kartları (TEGM, Aralık 2026: lisede etkinlikler çeşitlendirildi).
 * kaliplar.ts bu diziyi KALIPLAR'ın sonuna ekler.
 *
 *   ilk-saglayan      Gezi planı (MAT.9.5.1): adayları sırayla dene, koşulu sağlayan ilk aday cevaptır
 *   dogruluk-tablosu  Akıllı ev mantığı (MAT.9.5.2): iç içe döngüyle bütün doğruluk durumları
 *   kurali-kodla      Üçgen kur (MAT.9.5.3): matematik kuralını VE / VEYA ile koşula çevir, adaylara uygula
 */
import { programKur } from './program';
import type { KalipKarti } from './kaliplar';

export const KALIPLAR_LISE_9: readonly KalipKarti[] = [
  {
    id: 'ilk-saglayan',
    ad: 'İlk sağlayanı bul',
    neIseYarar: 'Cevabı bilmiyorsan adayları sırayla denersin: hafta hafta, kat kat. Koşulu sağlayan ilk aday cevaptır. Döngünün koşulu problemin eşitsizliğidir: "en az" ise ≥.',
    ornek: programKur([['ata', 't', 'a'], ['kadar', [['t', 'mod', 'b'], '=', 0], [['ata', 't', ['t', '+', 'a']]]]], 'k9a-'),
    ornekAciklama: '12’nin katları 12, 24, 36: 18’e bölünen ilk kat 36 = EKOK(12, 18).',
    yineKarsinaCikacak: ['Birikim ve taksit problemleri', 'Eşitsizliğin en küçük tam sayı çözümü', 'Açgözlü yaklaşım: para üstü'],
    bicimselAd: 'Deneyerek arama (koşulu sağlayan ilk değer)',
    kazanildigiYer: '9. sınıf · Gezi planı',
  },
  {
    id: 'dogruluk-tablosu',
    ad: 'Bütün durumları dene',
    neIseYarar: 'Her önermeye 0 ve 1’i veren iç içe döngüler kurarsın; en içte bileşik önermenin değerini yazdırırsın. n önerme için 2ⁿ durum çıkar. Aynı tabloyu veren iki önerme denktir.',
    ornek: programKur([['her', 'p', 0, 1, [['her', 'q', 0, 1, [['eger', ['VE', ['p', '=', 1], ['q', '=', 1]], [['ata', 'r', 1]], [['ata', 'r', 0]]], ['yaz', ['p', 'q', 'r']]]]]]], 'k9b-'),
    ornekAciklama: 'p VE q: 4 durumun yalnız birinde, p = 1 ve q = 1 iken doğru.',
    yineKarsinaCikacak: ['Koşullu önerme ve karşıtı', 'Sayma: iç içe döngü ve çarpma kuralı (10. sınıf)', 'Bilgisayarın mantık devreleri'],
    bicimselAd: 'Doğruluk tablosu (bileşik önermenin bütün durumları)',
    kazanildigiYer: '9. sınıf · Akıllı ev mantığı',
  },
  {
    id: 'kurali-kodla',
    ad: 'Kuralı koşula çevir',
    neIseYarar: 'Bir matematik kuralının her parçasını bir karşılaştırmayla yazarsın; hepsi gerekiyorsa VE, biri yetiyorsa VEYA ile bağlarsın. Sonra koşulu bir döngüyle bütün adaylara uygularsın.',
    ornek: programKur([['her', 'c', 1, 20, [['eger', ['VE', ['VE', [['a', '+', 'b'], '>', 'c'], [['a', '+', 'c'], '>', 'b']], [['b', '+', 'c'], '>', 'a']], [['yaz', ['c']]]]]]], 'k9c-'),
    ornekAciklama: 'a = 5, b = 8: Üçüncü kenar 4, 5, …, 12 olabilir; yani |a − b| < c < a + b.',
    yineKarsinaCikacak: ['Mutlak değerli eşitsizlikler', 'Pisagor bağıntısı ve dik üçgen', 'Kümelerde kesişim (VE) ve birleşim (VEYA)'],
    bicimselAd: 'Matematiksel kuralın bileşik önermeyle modellenmesi',
    kazanildigiYer: '9. sınıf · Üçgen kur',
  },
];
