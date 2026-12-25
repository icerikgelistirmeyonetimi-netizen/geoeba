import { describe, expect, it } from 'vitest';
import { calistir } from '../yorumlayici';
import { sonucIletisi } from '../degerlendirme';
import { izgara } from '../dunya';
import { adimAnlatimi } from '../anlatici';
import { sinifAtolyeleri } from '../atolyeler';
import { dogalDilSatirlari } from '../dogalDil';
import { kalipBul } from '../kaliplar';
import { bloklar, blokSayisi, kullanilanlar, programKur, sozdeKod, type Program } from '../program';
import type { Gorev } from '../gorev';
import { SINIF5 } from '../sinif5';
import { uniteleriDenetle } from './uniteDenetimi';

const gorev = (id: string): Gorev => {
  for (const u of SINIF5) {
    const g = u.gorevler.find((x) => x.id === id);
    if (g) return g;
  }
  throw new Error(`görev yok: ${id}`);
};
/** Hazır (hatalı) kodu çalıştırınca çocuğun okuyacağı cümle */
const hazirIleti = (id: string) => {
  const g = gorev(id);
  return sonucIletisi(calistir(g.baslangic as Program, g.dunya, g.hedef).sonuc, g.dunya, g.bitkiAdi);
};
/** Önceki görevin çözümü bu görevin dünyasında */
const oncekiIleti = (id: string) => {
  for (const u of SINIF5) {
    const i = u.gorevler.findIndex((x) => x.id === id);
    if (i > 0) {
      const g = u.gorevler[i];
      return sonucIletisi(calistir(u.gorevler[i - 1].cozum, g.dunya, g.hedef).sonuc, g.dunya, g.bitkiAdi);
    }
  }
  throw new Error(id);
};
const cozumIzi = (id: string) => {
  const g = gorev(id);
  return calistir(g.cozum, g.dunya, g.hedef);
};
const basari = (id: string) => gorev(id).basari(cozumIzi(id));

describe('5. sınıf', () => {
  it('ortak denetim: bütün görevler kurallara uyar', () => uniteleriDenetle(SINIF5));

  // Sayaç, toplayıcı ve örüntünün kuralı 6. sınıfa taşındı (atama kullanan üniteler; sinif6.test.ts)
  it('iki ünite; Mühendis adası, blok görünümü, sesli yönerge kapalı; kimlikler tek', () => {
    expect(SINIF5.map((u) => u.id)).toEqual(['s5-islem', 's5-tarla']);
    expect(SINIF5.map((u) => u.no)).toEqual([1, 2]);
    expect(SINIF5.map((u) => u.kalip)).toEqual(['islem-adimlari', 'yilan']);
    for (const u of SINIF5) {
      expect(u.sinif).toBe(5);
      expect(u.kademe).toBe('Mühendis adası');
      expect(u.gorunum).toBe('blok');
      expect(u.sesliYonerge).toBe(false);
      expect(u.gorevler.length, u.id).toBeGreaterThanOrEqual(3);
      expect(u.gorevler.length, u.id).toBeLessThanOrEqual(6);
      expect(u.gorevler.filter((g) => g.zorlu).length, u.id).toBeLessThanOrEqual(1);
      expect(u.ogretmenNotu.yanilgilar.length, u.id).toBeGreaterThanOrEqual(2);
      expect(u.ogretmenNotu.sorular.length, u.id).toBeGreaterThanOrEqual(3);
      for (const g of u.gorevler) {
        expect(g.id.startsWith(`${u.id}-`), g.id).toBe(true);
        expect(g.ipuclari.length, g.id).toBeGreaterThanOrEqual(1);
        expect(g.ipuclari.length, g.id).toBeLessThanOrEqual(3);
        if (g.tur === 'tahmin') expect(g.baslangic, g.id).toBe(g.cozum);
      }
    }
    const ids = SINIF5.flatMap((u) => u.gorevler.map((g) => g.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('5. sınıfta değişken ve atama (←) yok: görevler, araç kutuları, atölyeler, metinler', () => {
    const bes = [...SINIF5.flatMap((u) => u.gorevler), ...sinifAtolyeleri(5)];
    for (const g of bes) {
      expect(g.aracKutusu.some((s) => s.tur === 'ata' || (s.tur === 'tekrarlaKez' && !!s.kezIfade)), g.id).toBe(false);
      expect(g.degiskenler, g.id).toBeUndefined();
      const programlar = [g.cozum, ...('cozumler' in g ? g.cozumler ?? [] : []), ...('baslangic' in g && Array.isArray(g.baslangic) ? [g.baslangic] : [])];
      for (const p of programlar) {
        expect([...bloklar(p)].some((b) => b.tur === 'ata'), g.id).toBe(false);
        expect(kullanilanlar(p).degiskenler.size, g.id).toBe(0);
      }
    }
    expect(JSON.stringify([SINIF5, sinifAtolyeleri(5), kalipBul('islem-adimlari')])).not.toMatch(/←|değişken|sayaç/i);
    expect(sinifAtolyeleri(5).map((a) => a.id)).toEqual(['a5-hasattan-tohuma', 'a5-gokdelen']);
  });

  it('kırtasiye tutarı: raporun adımları; kalem ile defter yer değiştirir, toplama ve sonuç değiştirmez', () => {
    const g = gorev('s5-islem-1');
    const satirlar = ['BAŞLA', '    Kalem tutarını bul: 3 × 15', '    Defter tutarını bul: 2 × 40', '    İki tutarı topla: 45 + 80', '    Sonucu yaz: 125', 'BİTİR'];
    expect(sozdeKod(g.cozum).split('\n')).toEqual(satirlar);
    expect(dogalDilSatirlari(g.cozum).map((s) => s.metin)).toEqual(['Kalem tutarını bul: 3 × 15.', 'Defter tutarını bul: 2 × 40.', 'İki tutarı topla: 45 + 80.', 'Sonucu yaz: 125.']);
    const [kalem, defter, tutarlar, sonuc] = g.cozum;
    const ileti = (p: Program) => sonucIletisi(calistir(p, g.dunya, g.hedef).sonuc, g.dunya, g.bitkiAdi);
    expect(cozumIzi(g.id).son.cikti.map((o) => o.parcalar[0])).toEqual(['45', '80', '125', '125']);
    expect(ileti([defter, kalem, tutarlar, sonuc])).toBe('Program doğru çalıştı.');
    expect(ileti([kalem, defter, sonuc, tutarlar])).toBe('Adımların sırası doğru değil: 3. adımı bir daha düşün.');
    expect(ileti([defter, tutarlar, kalem, sonuc])).toBe('Adımların sırası doğru değil: 2. adımı bir daha düşün.');
    expect(ileti([kalem, defter])).toBe('Adımlar eksik: 2 adım var, 4 adım olmalı.');
    expect(ileti([kalem, kalem, defter, tutarlar, sonuc])).toBe('Fazla adım var: 4 adım yeter, 5 adım dizilmiş.');
    // Adım anlatımı işlemin sonucunu söyler
    const iz = cozumIzi(g.id);
    expect(iz.adimlar.map((a) => adimAnlatimi(a, iz.baslangic, g.cozum, g.dunya, g.bitkiAdi))).toEqual(['Kalem tutarını bul: 3 × 15 = 45.', 'Defter tutarını bul: 2 × 40 = 80.', 'İki tutarı topla: 45 + 80 = 125.', 'Sonuç yazıldı: 125.']);
  });

  it('ekrana sığar: ızgara ≤ 9 × 6, sıra ≤ 12 bitki, kule ≤ 6; bahçede adım izi kapalı', () => {
    for (const u of SINIF5) {
      for (const g of u.gorevler) {
        const z = izgara(g.dunya);
        if (z.tur === 'sera') expect(g.dunya.bitkiler.length, g.id).toBeLessThanOrEqual(12);
        else {
          expect(z.en, g.id).toBeLessThanOrEqual(9);
          expect(z.boy, g.id).toBeLessThanOrEqual(6);
        }
        expect(Math.max(0, ...z.yapiHedef), g.id).toBeLessThanOrEqual(6);
        if (z.tur === 'bahce') expect(g.dunya.adimIzi, g.id).toBe(false);
      }
    }
  });

  it('her programda kimlikler tek; farklı programlar kimlik paylaşmaz', () => {
    const programlar = new Set<Program>();
    for (const u of SINIF5) for (const g of u.gorevler) for (const p of [g.cozum, g.baslangic]) if (Array.isArray(p)) programlar.add(p);
    const hepsi: string[] = [];
    for (const p of programlar) hepsi.push(...[...bloklar(p)].map((b) => b.id));
    expect(new Set(hepsi).size).toBe(hepsi.length);
  });

  it('emoji yok', () => {
    const metin = JSON.stringify(SINIF5);
    expect(metin).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it('hatayı bul: çocuğun okuyacağı ileti (her hata görevi)', () => {
    const iletiler: Record<string, string> = {
      's5-islem-2': 'Adımların sırası doğru değil: 2. adımı bir daha düşün.',
      's5-tarla-3': 'Robot tarlanın dışına tohum ekti.',
      's5-tarla-4': 'Robot tarlanın çitine çarptı.',
    };
    const hataGorevleri = SINIF5.flatMap((u) => u.gorevler.filter((g) => g.tur === 'hata').map((g) => g.id));
    expect(Object.keys(iletiler).sort()).toEqual([...hataGorevleri].sort());
    for (const [id, ileti] of Object.entries(iletiler)) expect(hazirIleti(id), id).toBe(ileti);
  });

  it('başlangıç iskeletleri ve yeni kurgular ne söyler', () => {
    expect(oncekiIleti('s5-islem-3')).toBe('Adımların sırası doğru değil: 1. adımı bir daha düşün.');
    expect(oncekiIleti('s5-tarla-2')).toBe('Tarlada 10 kare boş kaldı.');
  });

  it('dört sıralık tarla: blokları kopyalamak iş görür ama blok sınırını aşar', () => {
    const g = gorev('s5-tarla-2');
    const birSira = ['ek', 'ileri', 'ek', 'ileri', 'ek', 'ileri', 'ek', 'ileri', 'ek'] as const;
    const kopya = programKur([...birSira, 'sagaDon', 'ileri', 'sagaDon', ...birSira, 'solaDon', 'ileri', 'solaDon', ...birSira, 'sagaDon', 'ileri', 'sagaDon', ...birSira], 't-');
    expect(calistir(kopya, g.dunya, g.hedef).sonuc.basarili).toBe(true);
    expect(blokSayisi(kopya)).toBeGreaterThan(g.enCokBlok!);
    expect(blokSayisi(g.cozum)).toBe(15);
  });

  it('başarı cümleleri matematiği izden gösterir', () => {
    expect(basari('s5-islem-1')).toBe('Oldu! 3 × 15 = 45 lira, 2 × 40 = 80 lira; 45 + 80 = 125 lira.');
    expect(basari('s5-tarla-1')).toBe('Oldu! Robot 10 kareye tohum ekti: 5 × 2 = 10.');
    expect(basari('s5-tarla-2')).toBe('Oldu! İki sıralık parça 2 kez tekrarlandı: 5 × 4 = 20 kare ekildi.');
    expect(basari('s5-tarla-4')).toBe('Buldun! 6 kare için 5 adım yeter. 6 × 4 = 24 kare ekildi.');
  });

  it('tahmin ve soru cevapları', () => {
    const tahmin = (id: string) => gorev(id).tahmin!.cevap(calistir(gorev(id).baslangic as Program, gorev(id).dunya, gorev(id).hedef));
    const soru = (id: string) => gorev(id).soru!.cevap(cozumIzi(id));
    expect(tahmin('s5-tarla-5')).toBe(28);
    expect(soru('s5-tarla-1')).toBe(10);
    expect(soru('s5-tarla-2')).toBe(25);
    expect(soru('s5-tarla-5')).toBe(22);
    // Soru ve tahmin girişleri yalnız doğal sayı kabul eder
    for (const u of SINIF5) {
      for (const g of u.gorevler) {
        const iz = Array.isArray(g.baslangic) && g.tur === 'tahmin' ? calistir(g.baslangic, g.dunya, g.hedef) : cozumIzi(g.id);
        for (const s of [g.soru, g.tahmin]) if (s) expect(Number.isInteger(s.cevap(iz)) && s.cevap(iz) >= 0, g.id).toBe(true);
      }
    }
  });
});
