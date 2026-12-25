/**
 * 10. sınıf ek üniteleri (TEGM, Aralık 2026: lisede etkinlikler çeşitlendirildi). Her kazanımın ikinci ünitesi
 * kardeşinden farklı bağlam ve algoritmik fikirle çalışır:
 *   s10-secim  Seçim, tekrar, kesişim   MAT.10.5.1   (s10-sayma’nın kardeşi)
 *   s10-cebir  Cebir algoritmaları      MAT.10.5.2   (s10-fonksiyon’un kardeşi)
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { calistir, type Iz } from '../yorumlayici';
import { sonucIletisi } from '../degerlendirme';
import { pythonKodu } from '../python';
import { programKur, sayiMetni, sozdeKod, type Program } from '../program';
import { KALIPLAR, kalipBul } from '../kaliplar';
import { KALIPLAR_LISE_10 } from '../kaliplar10';
import { UNITELER } from '../mufredat';
import { SINIF10 } from '../sinif10';
import { KalipKarti } from '../KalipKarti';
import { TezgahAlani } from '../TezgahAlani';
import { uniteleriDenetle } from './uniteDenetimi';
import type { Gorev } from '../gorev';

const YENI = SINIF10.filter((u) => u.id === 's10-secim' || u.id === 's10-cebir');
const gorev = (id: string): Gorev => {
  for (const u of SINIF10) {
    const g = u.gorevler.find((x) => x.id === id);
    if (g) return g;
  }
  throw new Error(id);
};
/** Görevin hazır (hatalı) kodunun çocuğa gösterilen iletisi */
const hazirIleti = (id: string) => {
  const g = gorev(id);
  return sonucIletisi(calistir(g.baslangic as Program, g.dunya, g.hedef).sonuc, g.dunya, g.bitkiAdi);
};

/** Programın yazdırdıkları */
const yazdiklari = (iz: Iz) => iz.son.cikti.map((o) => o.parcalar.join(''));

describe('10. sınıf ek üniteleri', () => {
  it('dört ünite: her yeni ünite kardeşinin hemen ardında, no 1–4', () => {
    expect(SINIF10.map((u) => u.id)).toEqual(['s10-sayma', 's10-secim', 's10-fonksiyon', 's10-cebir']);
    expect(SINIF10.map((u) => u.no)).toEqual([1, 2, 3, 4]);
    expect(YENI).toHaveLength(2);
    expect(SINIF10[1].kazanimlar).toEqual(SINIF10[0].kazanimlar);
    expect(SINIF10[3].kazanimlar).toEqual(SINIF10[2].kazanimlar);
    expect(SINIF10[1].kazanimlar).toEqual(['MAT.10.5.1']);
    expect(SINIF10[3].kazanimlar).toEqual(['MAT.10.5.2']);
  });

  it('ortak denetim: çözümler çalışır, hazır kodlar hatalıdır, önceki çözüm bozulur, gizli sınamalar geçer', () => uniteleriDenetle(YENI));

  it('her yeni ünitede 5–7 görev, dört görev türünden karışım, en az bir zorlu; yalnız MAT.10.5.x', () => {
    for (const u of YENI) {
      expect(u.gorevler.length, u.id).toBeGreaterThanOrEqual(5);
      expect(u.gorevler.length, u.id).toBeLessThanOrEqual(7);
      expect(new Set(u.gorevler.map((g) => g.tur)).size, u.id).toBeGreaterThanOrEqual(3);
      expect(u.gorevler.some((g) => g.tur === 'hata'), u.id).toBe(true);
      expect(u.gorevler.some((g) => g.tur === 'tahmin'), u.id).toBe(true);
      expect(u.gorevler.some((g) => g.zorlu), u.id).toBe(true);
      for (const g of u.gorevler) {
        expect(g.dunya.tezgah, g.id).toBeTruthy();
        expect(g.kazanimlar.every((k) => /^MAT\.10\.5\.[12]$/.test(k)), g.id).toBe(true);
      }
    }
  });

  it('kimlikler tek ve s10- önekli; dünya kimlikleri de tek', () => {
    const uniteIds = UNITELER.map((u) => u.id);
    expect(new Set(uniteIds).size).toBe(uniteIds.length);
    const gorevIds = UNITELER.flatMap((u) => u.gorevler.map((g) => g.id));
    expect(new Set(gorevIds).size).toBe(gorevIds.length);
    for (const u of YENI) {
      expect(u.id.startsWith('s10-'), u.id).toBe(true);
      for (const g of u.gorevler) expect(g.id.startsWith(`${u.id}-`), g.id).toBe(true);
    }
    const dunyalar = SINIF10.flatMap((u) => u.gorevler.flatMap((g) => [g.dunya.id, ...(g.ekSinamalar ?? []).map((s) => s.dunya.id)]));
    expect(new Set(dunyalar).size).toBe(dunyalar.length);
  });

  it('kardeş üniteler aynı bağlamı tekrarlamaz: görev başlıkları ve kalıp kartları farklı', () => {
    expect(SINIF10[1].kalip).not.toBe(SINIF10[0].kalip);
    expect(SINIF10[3].kalip).not.toBe(SINIF10[2].kalip);
    const basliklar = SINIF10.flatMap((u) => u.gorevler.map((g) => g.baslik));
    expect(new Set(basliklar).size).toBe(basliklar.length);
  });

  it('kalıp kartları KALIPLAR_LISE_10’da, KALIPLAR’a bağlı ve kimlikleri tek', () => {
    expect(KALIPLAR_LISE_10.map((k) => k.id)).toEqual(['sirasiz-secim', 'onceki-deger']);
    for (const u of YENI) {
      const kart = kalipBul(u.kalip);
      expect(kart, u.id).toBeTruthy();
      expect(KALIPLAR_LISE_10).toContain(kart);
      expect(kart!.kazanildigiYer).toBe(`10. sınıf · ${u.ad}`);
    }
    const ids = KALIPLAR.map((k) => k.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(sozdeKod(kalipBul('sirasiz-secim')!.ornek)).toContain('HER j İÇİN i + 1 ≤ j ≤ 5 TEKRARLA');
  });

  it('kalıp kartları ve tezgâhlar çizilir (sözde kod örneği, liste, ağaç, çıktı şeridi)', () => {
    const yazi = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, ' ');
    for (const kart of KALIPLAR_LISE_10) {
      const h = yazi(renderToStaticMarkup(createElement(KalipKarti, { kart, yeni: true, sozde: true })));
      expect(h, kart.id).toContain(kart.ad);
      expect(h, kart.id).toContain('YAZDIR');
    }
    for (const u of YENI) {
      for (const g of u.gorevler) {
        const iz = calistir(g.cozum, g.dunya, g.hedef);
        const h = renderToStaticMarkup(createElement(TezgahAlani, { dunya: g.dunya, hedef: g.hedef, iz, konum: iz.adimlar.length - 1, azHareket: true }));
        expect(h, g.id).toContain('data-tezgah');
        if (g.dunya.tezgah?.cikti === 'agac') expect(h, g.id).toContain('data-agac-semasi');
      }
    }
  });

  it('hatayı bul görevlerinin iletileri: çocuk ne okuyacak', () => {
    expect(hazirIleti('s10-secim-2')).toBe('sayac 15 olmalıydı; program bitince 30 oldu.');
    expect(hazirIleti('s10-secim-5')).toBe('sayac 14 olmalıydı; program bitince 16 oldu.');
    expect(hazirIleti('s10-cebir-2')).toBe('Çıktının 1. öğesi yanlış: (20, −11) yazıldı. O turu adım adım izle.');
    expect(hazirIleti('s10-cebir-6')).toBe('basamak 4 olmalıydı; program bitince 3 oldu.');
  });

  it('sayılar ve başarı cümleleri: tokalaşma 10, kilit 27, en az bir 3 → 19, kurul 20, f(2) = 6', () => {
    const son = (id: string, ad: string) => {
      const g = gorev(id);
      return calistir(g.cozum, g.dunya, g.hedef).son.degiskenler[ad];
    };
    expect(son('s10-secim-1', 'sayac')).toBe(10);
    expect(son('s10-secim-3', 'sayac')).toBe(27);
    expect(son('s10-secim-4', 'sonuc')).toBe(19);
    expect(son('s10-secim-6', 'sayac')).toBe(20);
    expect(son('s10-cebir-1', 'y')).toBe(6);
    // Tahmin görevlerinin hazır kodu doğrudur ve tahmin cevabı ondan hesaplanır
    for (const id of ['s10-secim-1', 's10-cebir-1']) {
      const g = gorev(id);
      expect(g.tahmin!.cevap(calistir(g.baslangic as Program, g.dunya, g.hedef)), id).toBe(id === 's10-secim-1' ? 10 : 6);
    }
  });

  it('3’e ya da 5’e: hatalı kodun çıktısında 15 ve 30 iki kez görünür', () => {
    const g = gorev('s10-secim-5');
    const cikti = calistir(g.baslangic as Program, g.dunya, g.hedef).son.cikti.map((o) => o.parcalar.join(''));
    expect(cikti.filter((x) => x === '15')).toHaveLength(2);
    expect(cikti.filter((x) => x === '30')).toHaveLength(2);
    expect(cikti).toHaveLength(16);
  });

  it('gizli sınamalar yakalar: sonucu ezbere yazan kod', () => {
    const g = gorev('s10-cebir-3');
    const sabit = programKur([['yaz', [3]]]);
    expect(calistir(sabit, g.dunya, g.hedef).sonuc.basarili).toBe(true);
    expect(g.ekSinamalar!.some((s) => !calistir(sabit, s.dunya, s.hedef).sonuc.basarili)).toBe(true);
    const b = gorev('s10-secim-5');
    const ezber = programKur([['ata', 'sayac', 14]]);
    expect(calistir(ezber, b.dunya, b.hedef).sonuc.basarili).toBe(true);
    expect(b.ekSinamalar!.some((s) => !calistir(ezber, s.dunya, s.hedef).sonuc.basarili)).toBe(true);
  });

  it('doğrusal fonksiyonun sıfırı: −b ÷ a; a = 2, b = −6 → 3 ve a = −4, b = 2 → 0,5', () => {
    const g = gorev('s10-cebir-3');
    const [ek] = g.ekSinamalar!;
    expect(sozdeKod(g.cozum)).toContain('x0 ← (0 − b) ÷ a');
    expect(yazdiklari(calistir(g.cozum, g.dunya, g.hedef))).toEqual(['3']);
    expect(ek.dunya.degiskenler).toEqual({ a: -4, b: 2 });
    expect(yazdiklari(calistir(g.cozum, ek.dunya, ek.hedef))).toEqual(['0,5']);
  });

  it('ortalama alarak yaklaşma: 1 ile 2 arasında beş yarılama 1,40625 verir; her değer tam yazılır', () => {
    const g = gorev('s10-cebir-4');
    const iz = calistir(g.cozum, g.dunya, g.hedef);
    expect(yazdiklari(iz)).toEqual(['1,5', '1,25', '1,375', '1,4375', '1,40625']);
    expect(g.basari(iz)).toContain('1,5 · 1,25 · 1,375 · 1,4375 · 1,40625');
    // Bitmeyen ondalık kısaltılır
    expect([1 / 3, 2 / 3, 0.125, -1.5, 12].map(sayiMetni)).toEqual(['0,33', '0,67', '0,125', '−1,5', '12']);
  });

  it('basamak sayma: 1000 → 4, 10 → 2, 7 → 1; tam bölüm n − n mod 10 ile', () => {
    const g = gorev('s10-cebir-6');
    const basamak = (p: Program, d = g.dunya) => calistir(p, d, g.hedef).son.degiskenler.basamak;
    expect(basamak(g.cozum)).toBe(4);
    expect(g.ekSinamalar!.map((s) => [s.dunya.degiskenler!.n, basamak(g.cozum, s.dunya)])).toEqual([[10, 2], [7, 1]]);
    expect(sozdeKod(g.cozum)).toContain('n < 10 OLANA KADAR TEKRARLA');
    expect(sozdeKod(g.cozum)).toContain('n ← (n − n mod 10) ÷ 10');
  });

  it('10. sınıf programının dışındaki konular geçmez: Horner, diskriminant, bileşke, Fibonacci', () => {
    const metin = JSON.stringify([SINIF10.map((u) => ({ ...u, gorevler: u.gorevler.map((g) => ({ ...g, basari: g.basari(calistir(g.cozum, g.dunya, g.hedef)) })) })), KALIPLAR_LISE_10, kalipBul('fonksiyon')]);
    expect(metin).not.toMatch(/Horner|Fibonacci|diskriminant|delta|Δ|bileşke|∘/i);
  });

  it('Python görünümü: iç döngü range(i + 1, …), yarılama ve while', () => {
    const t = gorev('s10-secim-1');
    expect(pythonKodu(t.cozum, t.dunya)).toContain('for j in range(i + 1, 6):');
    const py = (id: string) => pythonKodu(gorev(id).cozum, gorev(id).dunya);
    expect(py('s10-cebir-1')).toContain('y = 2 * x * x - 3 * x + 4');
    expect(py('s10-cebir-3')).toContain('x0 = (0 - b) / a');
    expect(py('s10-cebir-4')).toContain('orta = (sol + sağ) / 2');
    expect(py('s10-cebir-4')).toContain('if orta * orta > 2:');
    expect(py('s10-cebir-6')).toContain('while n >= 10:');
    expect(py('s10-cebir-6')).toContain('n = (n - n % 10) / 10');
  });

  it('emoji yok; kurgusal veri; yalnız 10. sınıf kodları', () => {
    expect(JSON.stringify(YENI)).not.toMatch(/\p{Extended_Pictographic}/u);
    for (const d of ['sinif10.ts', 'kaliplar10.ts']) expect(readFileSync(join(__dirname, '..', d), 'utf8'), d).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(JSON.stringify(YENI)).not.toMatch(/MAT\.(?!10\.5\.)/);
  });
});
