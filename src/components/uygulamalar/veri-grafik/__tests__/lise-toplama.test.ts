import { describe, expect, it } from 'vitest';
import {
  arastirmaDogrula, arastirmaLiseSinifi, hazirSinifi, hazirSoruUygula, ikinciOlcumArastirmasi, kademeHazirSorulari, kazanimKodlari,
  olcumSatirlari, planSorunu, planTablosu, tartismaSorulari, yorumCumleleri,
} from '../arastirma';
import { baslangicDurumu, durumKurallari } from '../durum';
import { planiUygula, toplamaVerisiYaz } from '../toplamaDurumu';
import { kazanimSatirlari } from '../toplama/panelYardimcilari';

/* Lise veri toplama (alan uzmanı raporu, 02.12.2026: "sınıf seviyeleri lise düzeyine çıkarılmalı, farklı ölçümler eklenmeli"). */

const topla = (id: string, degerler: number[]) => {
  let d = planiUygula(baslangicDurumu('lise'), hazirSoruUygula(id)!).durum;
  const a = d.arastirma!;
  d = toplamaVerisiYaz(d, { ekle: olcumSatirlari(a, degerler).map((hucreler, i) => ({ kimlik: `r${i}`, hucreler })) });
  return d;
};

describe('lise hazır soruları', () => {
  it('lisede yalnız 9–11, ortaokulda yalnız 5–8. sınıf soruları; tüm araçlarda hepsi', () => {
    const siniflar = (k: Parameters<typeof kademeHazirSorulari>[0]) => [...new Set(kademeHazirSorulari(k).map(hazirSinifi))].sort((x, y) => x - y);
    expect(siniflar('lise')).toEqual([9, 10, 11]);
    expect(siniflar('ortaokul')).toEqual([5, 6, 7, 8]);
    expect(kademeHazirSorulari('tum').length).toBe(kademeHazirSorulari('lise').length + kademeHazirSorulari('ortaokul').length);
  });

  it('kazanım kodu iki basamaklı sınıfla okunur; öğretmen kartında konusu yazar', () => {
    expect(kazanimKodlari('10. sınıf · MAT.10.2.1')).toEqual(['10.2.1']);
    expect(kazanimSatirlari(hazirSoruUygula('spor-uyku')!)).toEqual([expect.objectContaining({ rozet: 'MAT.10.2.1', konu: '10. sınıf · İki kategorik değişkenli veriler' })]);
    expect(kazanimSatirlari(hazirSoruUygula('boy-kulac')!)[0].konu).toBe('11. sınıf · İki nicel değişkenli veriler');
  });

  it('toplanan tablo sorunun sınıfının kurallarını alır: 9 kutu grafiği, 10 koşullu göreli sıklık, 11 saçılım', () => {
    const kural = (id: string) => durumKurallari(planiUygula(baslangicDurumu('lise'), hazirSoruUygula(id)!).durum);
    expect(kural('bir-dakika')).toMatchObject({ sinif: 9, histogramVeKutu: true });
    expect(kural('spor-uyku')).toMatchObject({ sinif: 10, kosulluGoreliSiklik: true });
    expect(kural('boy-kulac').sekmeler).toContain('sacilim');
    expect(kural('boy').sinif).toBeNull();
    expect(arastirmaLiseSinifi(hazirSoruUygula('boy'))).toBeNull();
  });

  it('10. sınıf anketi iki kategorik değişkeni birlikte toplar', () => {
    expect(planTablosu(hazirSoruUygula('spor-uyku')!).sutunlar.map((s) => [s.ad, s.tur])).toEqual([['Uyku süresi', 'etiket'], ['Spor', 'etiket']]);
  });
});

describe('ikili ölçüm (11. sınıf)', () => {
  it('iki sayısal sütun; değerler ikişer ikişer satır olur, saçılım grafiğiyle açılır', () => {
    const d = topla('boy-kulac', [172, 170.2, 160, 158, 181, 184]);
    expect(d.tablo.sutunlar.map((s) => [s.ad, s.tur])).toEqual([['Boy (cm)', 'sayi'], ['Kulaç (cm)', 'sayi']]);
    expect(d.tablo.satirlar.map((r) => r.hucreler)).toEqual([['172', '170'], ['160', '158'], ['181', '184']]);
    expect(d).toMatchObject({ sekme: 'sacilim', degisken: d.arastirma!.sutunlar!.deger, yDegisken: d.arastirma!.sutunlar!.deger2 });
    expect(yorumCumleleri(d.tablo, d.arastirma!)).toEqual([
      '3 kişide iki ölçüm yaptık: Boy ve kulaç.',
      'Aritmetik ortalama: Boy 171 cm · Kulaç 170,67 cm.',
      expect.stringMatching(/^Korelasyon katsayısı r = [01],?\d*: İlişki güçlü\. Biri artınca öteki de artma eğiliminde\.$/),
    ]);
  });

  it('sınır dışı ikinci değer ve eksik çift yazılmaz', () => {
    const a = hazirSoruUygula('ekran-uyku')!;
    expect(olcumSatirlari(a, [3, 30, 4, 8, 5])).toEqual([['4', '8']]);
  });

  it('kayıttan değişmeden okunur; ikinci ölçümün adı yazılmadan başlanamaz', () => {
    const a = hazirSoruUygula('nabiz-hareket')!;
    expect(arastirmaDogrula(a)).toEqual(a);
    expect(ikinciOlcumArastirmasi(a)!.olcum).toMatchObject({ degiskenAdi: 'Hareket nabzı', birim: 'atım/dk' });
    expect(planSorunu({ ...a, olcum: { ...a.olcum, ikinci: { ...a.olcum.ikinci!, degiskenAdi: ' ' } } })).toBe('İkinci ölçümün adını yazın (ör. Kulaç).');
    expect(planSorunu({ ...a, olcum: { ...a.olcum, ikinci: { ...a.olcum.ikinci!, degiskenAdi: 'dinlenme nabzı' } } })).toBe('İki ölçümün adı farklı olmalı.');
  });

  it('9. sınıf ölçümünde yorum standart sapmayla, tartışma lise sorularıyla', () => {
    const d = topla('bir-dakika', [55, 60, 62, 58]);
    const c = yorumCumleleri(d.tablo, d.arastirma!);
    expect(c.some((x) => x.startsWith('Standart sapma'))).toBe(true);
    expect(c.some((x) => x.includes('mutlak sapma'))).toBe(false);
    expect(tartismaSorulari(d.arastirma!)[1]).toContain('çeyrekler açıklığı');
  });
});
