/**
 * Algoritma Laboratuvarı — lise (10) ek ünitelerinin kalıp kartları (TEGM, Aralık 2026: lisede etkinlikler çeşitlendirildi).
 * kaliplar.ts bu diziyi KALIPLAR'ın sonuna ekler.
 *
 *   sirasiz-secim   Seçim, tekrar, kesişim (MAT.10.5.1): iç döngü dıştakinin bir fazlasından başlar
 *   onceki-deger    Cebir algoritmaları (MAT.10.5.2): Horner, işaret değişimi, Fibonacci; eski değer saklanır
 */
import type { KalipKarti } from './kaliplar';
import { programKur } from './program';

export const KALIPLAR_LISE_10: readonly KalipKarti[] = [
  {
    id: 'sirasiz-secim',
    ad: 'Sırasız seç, akıllı say',
    neIseYarar:
      'Sıra önemsizse iç döngüyü dıştakinin bir fazlasından başlatırsın (HER j İÇİN i + 1 ≤ j ≤ n): Her grup bir kez sayılır. "En az bir" için tümünden "hiç"i çıkarır, kesişen kümeleri tek koşulda VEYA ile sayarsın.',
    ornek: programKur([['ata', 'sayac', 0], ['her', 'i', 1, 5, [['her', 'j', ['i', '+', 1], 5, [['ata', 'sayac', ['sayac', '+', 1]], ['yaz', ['i', 'j']]]]]]], 'k10a-'),
    ornekAciklama: '5 kişi tokalaşıyor: 4 + 3 + 2 + 1 = 10. (1, 2) var, (2, 1) yok.',
    yineKarsinaCikacak: ['Permütasyon ve kombinasyon (11. sınıf)', 'Olasılıkta örnek uzay ve tümleyen olay', 'Kümelerde birleşimin eleman sayısı'],
    bicimselAd: 'Sayma stratejileri: sırasız seçim, tekrarlı seçim, tümleyenle sayma, içerme ve dışarma',
    kazanildigiYer: '10. sınıf · Seçim, tekrar, kesişim',
  },
  {
    id: 'onceki-deger',
    ad: 'Önceki değeri sakla',
    neIseYarar:
      'Yeni değeri hesaplarken gerekecek eski değeri bir değişkende tutarsın. Atamalar sırayla çalışır: a ← b’den sonra a’nın eski değeri yoktur. Horner’da s, işaret aramada önceki y, dizide önceki iki terim saklanır.',
    ornek: programKur([['ata', 'a', 1], ['ata', 'b', 1], ['her', 'i', 1, 8, [['yaz', ['a']], ['ata', 'g', ['a', '+', 'b']], ['ata', 'a', 'b'], ['ata', 'b', 'g']]]], 'k10b-'),
    ornekAciklama: 'Fibonacci: 1, 1, 2, 3, 5, 8, 13, 21. Toplam önce g’de saklanır, sonra a ve b birer terim kayar.',
    yineKarsinaCikacak: ['Diziler ve seriler (12. sınıf)', 'Polinom bölmesi (Horner tablosu)', 'Sayısal yöntemlerle kök bulma'],
    bicimselAd: 'Durum güncelleme: yinelemeli hesap, Horner yöntemi, işaret değişimiyle kök arama',
    kazanildigiYer: '10. sınıf · Cebir algoritmaları',
  },
];
