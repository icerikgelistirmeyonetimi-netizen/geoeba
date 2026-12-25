/**
 * Algoritma Laboratuvarı — lise (10) ek ünitelerinin kalıp kartları (TEGM, Aralık 2026: lisede etkinlikler çeşitlendirildi).
 * kaliplar.ts bu diziyi KALIPLAR'ın sonuna ekler.
 *
 *   sirasiz-secim   Seçim, tekrar, kesişim (MAT.10.5.1): iç döngü dıştakinin bir fazlasından başlar
 *   onceki-deger    Cebir algoritmaları (MAT.10.5.2): işaret değişimi, ortalama alarak yaklaşma; eski değer saklanır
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
    yineKarsinaCikacak: ['Sıralama ve seçme sayısı (10. sınıf)', 'Olasılıkta örnek uzay ve tümleyen olay', 'Kümelerde birleşimin eleman sayısı'],
    bicimselAd: 'Sayma stratejileri: sırasız seçim, tekrarlı seçim, tümleyenle sayma, içerme ve dışarma',
    kazanildigiYer: '10. sınıf · Seçim, tekrar, kesişim',
  },
  {
    id: 'onceki-deger',
    ad: 'Önceki değeri sakla',
    neIseYarar:
      'Yeni değeri hesaplarken gerekecek eski değeri bir değişkende tutarsın. Atamalar sırayla çalışır: y’ye yeni değer yazılınca eskisi silinir. İşaret aramada önceki y, ortalama alarak yaklaşırken aralığın iki ucu saklanır.',
    ornek: programKur([['ata', 'oy', 0], ['herEleman', 'x', 'X', [['ata', 'y', [['x', '×', 'x'], '-', 2]], ['eger', [['oy', '×', 'y'], '<', 0], [['yaz', [['x', '-', 1], 'x']]]], ['ata', 'oy', 'y']]]], 'k10b-'),
    ornekAciklama: 'x² − 2, x = −3 … 3: Önceki y, oy’da saklanır. İşaret −2 ile −1 ve 1 ile 2 arasında değişir.',
    yineKarsinaCikacak: ['Diziler ve seriler (12. sınıf)', 'Sayısal yöntemlerle kök bulma'],
    bicimselAd: 'Durum güncelleme: yinelemeli hesap, işaret değişimiyle kök arama',
    kazanildigiYer: '10. sınıf · Cebir algoritmaları',
  },
];
