// Atölye hata raporu (Aralık 2026), saf parçalar: teorik değerin sayılması (No 8), 7. sınıf görevleri (No 11), eş parçalı
// çark (No 10), koşullu olasılık (No 16), günlük yaşam olayları (No 4), sayı ve renk yazımı (No 40), 8. sınıf kilidi (No 12).
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SvgDeney } from '../DeneyAlani';
import { SonucTablosu } from '../SonucTablosu';
import { YakinsamaGrafigi } from '../YakinsamaGrafigi';
import { BOS_YEDI_GOREVLERI, GorevlerSekmesi } from '../GorevlerSekmesi';
import { esParcaAcilari, dilimAraliklari } from '../deneySahnesi';
import { bosDurum, durumuCoz, durumuSerilestir, oznelKilidiDegistir, sablonTuruSec, sifirla, sinifSec, sonuclariEkle, teorikBul, teorikGorunur } from '../durum';
import { GUNLUK_OLAYLAR, gunlukDonut } from '../olayKartlari';
import { frekansSatirlari, istenenMi, iyelikEkli, sayiMetni, sonucRengi, teorikOlasilik, ustYaziRengi, varsayilanSablon, type Sablon } from '../olasilik';
import { BOS_SINIFLAMA, kartiSec, siniflamaBitti, yuvayaKoy } from '../siniflama';
import { mulberry32, topluDeneme } from '../simulasyon';
import { HAZIR_CARKLAR, SINIF_AYARLARI } from '../sinifAyarlari';
import { kosulluKontrol, oranOku, oranEsit, sayimKontrol } from '../teorikSayim';
import { AYRIK_KARTLARI, ayrikDonutu, esitDonutu, ortakCiktilar } from '../yediGorevleri';

const zar = (istenen: Extract<Sablon, { tur: 'zar' }>['istenen']): Sablon => ({ tur: 'zar', ikiZar: false, istenen });
const cark = (genislikler: number[]): Extract<Sablon, { tur: 'cark' }> => ({
  tur: 'cark',
  dilimler: genislikler.map((genislik, i) => ({ ad: `D${i}`, renk: ['#a33', '#36a', '#3a6'][i % 3], genislik })),
  istenenRenk: 'D0',
});

describe('No 8: olasılığın eş yazımları ve üç kutu', () => {
  it('1/2 = 2/4 = 0,5 = 0.5 = %50 = 50%; 1/3 en az iki basamağa yuvarlanabilir', () => {
    const esit = (m: string, pay: number, payda: number) => {
      const o = oranOku(m);
      return o !== null && oranEsit(o, { pay, payda });
    };
    for (const m of ['1/2', '2 / 4', '0,5', '0.5', '0,50', '%50', '50%', '% 50,0']) expect(esit(m, 1, 2), m).toBe(true);
    for (const m of ['1/3', '0,4', '%5', '5', '0,51']) expect(esit(m, 1, 2), m).toBe(false);
    for (const m of ['1/3', '2/6', '0,33', '0,333', '%33', '%33,3']) expect(esit(m, 1, 3), m).toBe(true);
    for (const m of ['0,3', '%30', '0,34']) expect(esit(m, 1, 3), m).toBe(false);
    expect(esit('1', 1, 1)).toBe(true);
    for (const m of ['', 'yarım', '1/0', '%50%', '-1/2']) expect(oranOku(m), m).toBeNull();
  });

  it('yanlış kutular ayrı ayrı bulunur (sayı küpünde 4’ten büyük olmayan: en fazla 4)', () => {
    const s = zar({ tip: 'enFazla', deger: 4 });
    expect(sayimKontrol(s, { olay: '4', tum: '6', tumleyen: '2/6' })).toEqual([]);
    expect(sayimKontrol(s, { olay: '4', tum: '6', tumleyen: '1/3' })).toEqual([]);
    expect(sayimKontrol(s, { olay: '3', tum: '6', tumleyen: '2/3' })).toEqual(['olay', 'tumleyen']);
    expect(sayimKontrol(s, { olay: '4', tum: '5', tumleyen: '0,33' })).toEqual(['tum']);
  });
});

describe('No 8, 12: teorik değerin tek kapısı (teorikGorunur)', () => {
  const [yedi, sekiz] = [SINIF_AYARLARI[7], SINIF_AYARLARI[8]];
  it('7. sınıf: deney ve Sıfırla kapıyı değiştirmez; bulunan değer kayıttan geri gelir, eski kayıtta kapalıdır', () => {
    let d = sinifSec(bosDurum('zar'), 7);
    d = sonuclariEkle(d, [{ tur: 'zar', zarlar: [6] }]);
    expect(teorikGorunur(d, yedi)).toBe(false);
    d = teorikBul(d);
    expect(teorikGorunur(d, yedi)).toBe(true);
    expect(teorikGorunur(sifirla(d), yedi)).toBe(true);
    expect(teorikGorunur(durumuCoz(durumuSerilestir(d))!, yedi)).toBe(true);
    const eski = JSON.parse(durumuSerilestir(d));
    delete eski.teorikBulundu;
    expect(teorikGorunur(durumuCoz(JSON.stringify(eski))!, yedi)).toBe(false);
  });

  it('8. sınıf: deneme yapmak tahmini kilitlemez, değer yalnız "Kilitle" ile açılır; "Sıfırla" yeniden kapatır', () => {
    let d = sinifSec(bosDurum('zar'), 8);
    d = sonuclariEkle(d, [{ tur: 'zar', zarlar: [6] }]);
    expect(d.oznelKilitli).toBe(false);
    expect(teorikGorunur(d, sekiz)).toBe(false);
    d = oznelKilidiDegistir(d);
    expect(teorikGorunur(d, sekiz)).toBe(true);
    expect(teorikGorunur(sifirla(d), sekiz)).toBe(false);
  });
});

describe('No 10: çarkta eş parçalar', () => {
  it('genişliği k olan dilimin içinde k − 1 ayraç; toplam parça = toplam genişlik; ayraç kendi diliminin içinde', () => {
    for (const g of [[3, 2, 1], [1, 1], [7, 3], [10, 1, 4]]) {
      const { dilimler } = cark(g);
      const acilar = esParcaAcilari(dilimler);
      const toplam = g.reduce((t, x) => t + x, 0);
      expect(acilar.length + g.length).toBe(toplam);
      const parca = (2 * Math.PI) / toplam;
      const aralar = dilimAraliklari(dilimler);
      for (const a of acilar) {
        expect(aralar.some((d) => a > d.baslangic + 1e-9 && a < d.baslangic + d.uzunluk - 1e-9)).toBe(true);
        expect(a / parca).toBeCloseTo(Math.round(a / parca), 9);
      }
    }
  });

  it('düz görünüm aynı ayraçları yalnız istenince çizer; olasılık değişmez', () => {
    const s = cark([3, 2, 1]);
    const ciz = (esParca: boolean) => renderToStaticMarkup(<SvgDeney sablon={s} sonuc={null} azHareket birikim={[]} esParca={esParca} />);
    expect(ciz(false)).not.toContain('data-es-parca');
    expect(ciz(true).match(/data-es-parca/g)).toHaveLength(3);
    expect(teorikOlasilik(s)).toMatchObject({ istenen: 3, tum: 6 });
  });
});

describe('No 11: 7. sınıf görevleri', () => {
  it('eşit olasılık: Hayır; 3/6 ve 2/6', () => {
    expect(esitDonutu('evet').dogru).toBe(false);
    expect(esitDonutu('hayir')).toEqual({ dogru: true, metin: 'Doğru. Çift sayı: 2, 4, 6 → 3/6. 4’ten büyük sayı: 5, 6 → 2/6.' });
  });

  it('ayrık olaylar: ortak çıktılar sayı küpünden hesaplanır (2 ve 3)', () => {
    expect(AYRIK_KARTLARI.map((k) => [k.metin, ortakCiktilar(k.olaylar)])).toEqual([
      ['Tek sayı – çift sayı', []],
      ['Asal sayı – çift sayı', [2]],
      ['3’ten küçük – 4’ten büyük', []],
      ['3’ün katı – tek sayı', [3]],
    ]);
    expect(ayrikDonutu('asal-cift', 'ayrik')).toEqual({ dogru: false, metin: 'İki olayın çıktılarını yaz, ortak olan var mı bak.' });
    expect(ayrikDonutu('asal-cift', 'ayrik-degil')).toEqual({ dogru: true, metin: 'Doğru. Ortak çıktı: 2.' });
  });

  it('görev panosu çizilir: iki kart, Evet / Hayır, iki yuva, dört olay çifti', () => {
    const html = renderToStaticMarkup(<GorevlerSekmesi durum={BOS_YEDI_GOREVLERI} onDurum={() => undefined} />);
    expect(html.match(/data-gorev-karti=/g)).toHaveLength(2);
    expect(html.match(/data-esit-yanit=/g)).toHaveLength(2);
    expect(html.match(/data-siniflama-yuva=/g)).toHaveLength(2);
    expect(html.match(/data-siniflama-kart=/g)).toHaveLength(4);
  });
});

describe('No 16: koşullu olasılık', () => {
  const s = varsayilanSablon('kosullu');
  it('toplamı 6 olan beş çıktı; eş gelme yalnız (3, 3): 1/5; sıklık satırları beş', () => {
    const t = teorikOlasilik(s);
    expect([t.istenen, t.tum]).toEqual([1, 5]);
    expect(frekansSatirlari(s).map((r) => [r.etiket, r.istenen])).toEqual([['(1, 5)', false], ['(2, 4)', false], ['(3, 3)', true], ['(4, 2)', false], ['(5, 1)', false]]);
  });

  it('yanıt: 1/5 ve eşleri doğru; 1/36 koşulsuz ipucu, ötekiler yanlış', () => {
    for (const y of ['1/5', '2/10', '0,2', '%20']) expect(kosulluKontrol(s, y), y).toBe('dogru');
    expect(kosulluKontrol(s, '1/36')).toBe('kosulsuz');
    for (const y of ['1/6', '5/36', 'beş']) expect(kosulluKontrol(s, y), y).toBe('yanlis');
  });

  it('deney yalnız koşulu sağlayan atışlardan oluşur; göreli sıklık 1/5’e yaklaşır', () => {
    const sonuclar = topluDeneme(s, 20000, mulberry32(7));
    for (const x of sonuclar) expect(x.tur === 'kosullu' && x.zarlar[0] + x.zarlar[1]).toBe(6);
    expect(sonuclar.filter((x) => istenenMi(s, x)).length / sonuclar.length).toBeCloseTo(0.2, 1);
  });

  it('kaydedilir ve geri okunur; koşulu sağlamayan sonuç reddedilir', () => {
    const d = sonuclariEkle(sablonTuruSec(sinifSec(bosDurum(), 10), 'kosullu'), [{ tur: 'kosullu', zarlar: [3, 3] }]);
    const c = durumuCoz(durumuSerilestir(d))!;
    expect(c.sablonTuru).toBe('kosullu');
    expect([c.deneme, c.gerceklesen]).toEqual([1, 1]);
    const bozuk = JSON.parse(durumuSerilestir(d));
    bozuk.son = [{ tur: 'kosullu', zarlar: [6, 6] }];
    expect(durumuCoz(JSON.stringify(bozuk))!.son).toEqual([]);
  });
});

describe('No 4: günlük yaşam olayları', () => {
  it('altı olay, her sınıftan ikisi; yanlışta düşündüren soru, doğruda karar', () => {
    for (const s of ['imkansiz', 'olabilir', 'kesin'] as const) expect(GUNLUK_OLAYLAR.filter((o) => o.sinif === s)).toHaveLength(2);
    const soru = 'Bu olayın gerçekleşmediği bir gün düşünebiliyor musun?';
    expect(gunlukDonut('yagmur', 'kesin')).toEqual({ dogru: false, metin: soru });
    expect(gunlukDonut('sali', 'olabilir')).toEqual({ dogru: false, metin: soru });
    expect(gunlukDonut('gun', 'olabilir').metin).toBe('Bu olayın gerçekleştiği bir gün düşünebiliyor musun?');
    expect(gunlukDonut('buz', 'kesin')).toEqual({ dogru: true, metin: 'Doğru. Bu olay kesin.' });
  });

  it('yerleştirme: yanlış kart geri döner, doğru kart yuvada kalır ve yeniden seçilmez', () => {
    let d = yuvayaKoy(kartiSec(BOS_SINIFLAMA, 'gun'), 'gun', 'kesin', gunlukDonut);
    expect(d.yerlesen).toEqual({});
    expect(d.donut!.dogru).toBe(false);
    for (const o of GUNLUK_OLAYLAR) d = yuvayaKoy(d, o.id, o.sinif, gunlukDonut);
    expect(siniflamaBitti(d, GUNLUK_OLAYLAR.length)).toBe(true);
    expect(kartiSec(d, 'gun')).toBe(d);
  });
});

describe('No 9, 34, 40: yazım ve renk', () => {
  it('sayı: 1000, 10 000 (bölünmez boşluk); iyelik eki okunuşa uyar', () => {
    expect([10, 1000, 10000, 1234567].map(sayiMetni)).toEqual(['10', '1000', '10\u00a0000', '1\u00a0234\u00a0567']);
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80].map(iyelikEkli)).toEqual([
      '1’i', '2’si', '3’ü', '4’ü', '5’i', '6’sı', '7’si', '8’i', '9’u', '10’u', '20’si', '30’u', '40’ı', '50’si', '60’ı', '70’i', '80’i',
    ]);
  });

  it('eksen etiketleri: "1k" yok; 9. ve 10. sınıfta logaritmik ölçek seçeneği yok', () => {
    const html = renderToStaticMarkup(<YakinsamaGrafigi seri={[{ n: 1, basari: 0, p: 0 }, { n: 10000, basari: 5000, p: 0.5 }]} teorik={0.5} oznel={null} />);
    const etiketler = Array.from(html.matchAll(/data-eksen-n="\d+"[^>]*>([^<]*)</g), (m) => m[1]);
    expect(etiketler).toContain('10\u00a0000');
    expect(etiketler.join('|')).not.toMatch(/k/);
    expect(html).not.toContain('Logaritmik');
    expect(html).toContain('Büyük sayılar yasası');
  });

  it('sonuç çipi dilimin / bilyenin kendi renginde; yazı zeminle en az 3:1 karşıtlıkta', () => {
    const s = varsayilanSablon('torba');
    if (s.tur !== 'torba') throw new Error('torba');
    const sonuc = { tur: 'torba' as const, renk: s.istenenRenk };
    const renk = sonucRengi(s, sonuc)!;
    expect(renk).toBe(s.bilyeler.find((b) => b.ad === s.istenenRenk)!.renk);
    const html = renderToStaticMarkup(<SonucTablosu sablon={s} son={[sonuc]} sayimlar={{}} deneme={1} />);
    expect(html).toContain(`background:${renk};color:${ustYaziRengi(renk)}`);
    const parlaklik = (hex: string) =>
      [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((t, c, i) => t + c * [0.2126, 0.7152, 0.0722][i], 0);
    const renkler = [...s.bilyeler.map((b) => b.renk), ...HAZIR_CARKLAR.flatMap((h) => h.dilimler.map((d) => d.renk))];
    for (const r of renkler) {
      const [a, b] = [parlaklik(r), parlaklik(ustYaziRengi(r))].sort((x, y) => y - x);
      expect((a + 0.05) / (b + 0.05), r).toBeGreaterThanOrEqual(3);
    }
  });
});
