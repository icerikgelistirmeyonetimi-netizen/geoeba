/**
 * 9. sınıf ek üniteleri (TEGM, Aralık 2026: "örnek etkinlikleri çeşitlendir"): Gezi planı (MAT.9.5.1),
 * Akıllı ev mantığı (MAT.9.5.2), Üçgen kur (MAT.9.5.3). Ortak denetim, kimlikler, kalıp kartları, yardımcılar ve
 * "Hatayı bul" görevlerinde öğrencinin okuyacağı ileti.
 */
import { describe, expect, it } from 'vitest';
import { calistir } from '../yorumlayici';
import { sonucIletisi } from '../degerlendirme';
import { kalipBul } from '../kaliplar';
import { KALIPLAR_LISE_9 } from '../kaliplar9';
import { blokSayisi, programKur, type Program } from '../program';
import { cevreUcgenleri, dikUcuncuKenarlar, dogrulukTablosu, durumlar, hipotenusUcgenleri, paraAdetleri, paraUstu, SINIF9, ucuncuKenarlar } from '../sinif9';
import { uniteleriDenetle } from './uniteDenetimi';
import type { Gorev } from '../gorev';

const YENI_IDLER = ['s9-gezi', 's9-ev', 's9-ucgen'];
const YENI = SINIF9.filter((u) => YENI_IDLER.includes(u.id));
const gorev = (id: string): Gorev => YENI.flatMap((u) => u.gorevler).find((g) => g.id === id)!;
const ileti = (g: Gorev, p: Program = g.baslangic as Program) => sonucIletisi(calistir(p, g.dunya, g.hedef).sonuc, g.dunya, g.bitkiAdi);

describe('9. sınıf ek üniteleri', () => {
  it('üç ünite, her kazanıma bir tane; kardeşinin hemen ardında, no 1–6', () => {
    expect(SINIF9.map((u) => u.id)).toEqual(['s9-problem', 's9-gezi', 's9-baglac', 's9-ev', 's9-yansit', 's9-ucgen']);
    expect(SINIF9.map((u) => u.no)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(YENI.map((u) => u.id)).toEqual(YENI_IDLER);
    expect(YENI.map((u) => u.kazanimlar)).toEqual([['MAT.9.5.1'], ['MAT.9.5.2'], ['MAT.9.5.3']]);
    for (const u of YENI) {
      expect(u.sinif, u.id).toBe(9);
      expect(u.gorevler.length, u.id).toBeGreaterThanOrEqual(5);
      expect(u.gorevler.length, u.id).toBeLessThanOrEqual(7);
      expect(new Set(u.gorevler.map((g) => g.tur)).size, u.id).toBeGreaterThanOrEqual(3);
      expect(u.gorevler.filter((g) => g.zorlu).length, u.id).toBe(1);
      for (const g of u.gorevler) {
        expect(g.kazanimlar, g.id).toEqual(u.kazanimlar);
        expect(g.dunya.tezgah, g.id).toBeTruthy();
      }
    }
  });

  it('kimlikler s9- önekli ve tek; kalıp kartları kaliplar9’da', () => {
    const ids = [...YENI.map((u) => u.id), ...YENI.flatMap((u) => u.gorevler.map((g) => g.id))];
    for (const id of ids) expect(id.startsWith('s9-'), id).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(KALIPLAR_LISE_9.map((k) => k.id)).toEqual(['ilk-saglayan', 'dogruluk-tablosu', 'kurali-kodla']);
    for (const u of YENI) {
      expect(KALIPLAR_LISE_9.some((k) => k.id === u.kalip), u.id).toBe(true);
      expect(kalipBul(u.kalip)?.kazanildigiYer, u.id).toBe(`9. sınıf · ${u.ad}`);
    }
  });

  it('ortak denetim: çözümler çalışır, hazır kodlar hatalıdır, önceki çözüm bozulur, gizli sınamalar geçer', () => uniteleriDenetle(YENI));

  it('lise kuralları: çözüm en çok 14 blok; emoji yok', () => {
    for (const u of YENI) for (const g of u.gorevler) expect(blokSayisi(g.cozum), g.id).toBeLessThanOrEqual(14);
    expect(JSON.stringify(YENI)).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(JSON.stringify(KALIPLAR_LISE_9)).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});

describe('yardımcılar', () => {
  it('açgözlü para üstü ve adetler', () => {
    expect(paraUstu(87)).toEqual([50, 20, 10, 5, 1, 1]);
    expect(paraUstu(45)).toEqual([20, 20, 5]);
    expect(paraAdetleri(178)).toEqual([
      [50, 3],
      [20, 1],
      [10, 0],
      [5, 1],
      [1, 3],
    ]);
    expect(paraUstu(178).reduce((a, b) => a + b, 0)).toBe(178);
  });

  it('doğruluk tablosu: döngü sırasıyla 2ⁿ durum', () => {
    expect(durumlar(2)).toEqual([
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ]);
    expect(durumlar(3)).toHaveLength(8);
    expect(dogrulukTablosu(2, ([p, q]) => p === 0 || q === 1)).toEqual(['(0, 0, 1)', '(0, 1, 1)', '(1, 0, 0)', '(1, 1, 1)']);
  });

  it('üçgen: üçüncü kenar aralığı, dik üçgen, çevre ve hipotenüs', () => {
    expect(ucuncuKenarlar(5, 8)).toEqual([4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(ucuncuKenarlar(7, 3)).toHaveLength(5);
    expect(dikUcuncuKenarlar(5, 13)).toEqual([12]);
    expect(dikUcuncuKenarlar(6, 8)).toEqual([10]);
    expect(cevreUcgenleri(12)).toEqual([
      [2, 5, 5],
      [3, 4, 5],
      [4, 4, 4],
    ]);
    expect(cevreUcgenleri(9)).toEqual([
      [1, 4, 4],
      [2, 3, 4],
      [3, 3, 3],
    ]);
    expect(hipotenusUcgenleri(25)).toEqual([
      [7, 24],
      [15, 20],
    ]);
  });
});

describe('görevlerin sayıları ve öğrencinin okuyacağı iletiler', () => {
  const sonuc = (id: string) => {
    const g = gorev(id);
    const iz = calistir(g.cozum, g.dunya, g.hedef);
    return { g, iz };
  };

  it('tahmin cevapları ve sorular', () => {
    const k = sonuc('s9-gezi-1');
    expect(k.g.tahmin!.cevap(k.iz)).toBe(7);
    const o = sonuc('s9-gezi-4');
    expect(o.g.soru!.cevap(o.iz)).toBe(216);
    const l = sonuc('s9-ev-1');
    expect(l.g.tahmin!.cevap(l.iz)).toBe(3);
    const u = sonuc('s9-ucgen-1');
    expect(u.g.tahmin!.cevap(u.iz)).toBe(0);
    const c = sonuc('s9-ucgen-5');
    expect(c.g.soru!.cevap(c.iz)).toBe(1);
    expect(c.g.basari(c.iz)).toContain('3 üçgen');
  });

  it('hatayı bul: > ile bir hafta fazla; "hepsi aşmadı"; tek koşul', () => {
    expect(ileti(gorev('s9-gezi-2'))).toBe('hafta 4 olmalıydı; program bitince 5 oldu.');
    expect(ileti(gorev('s9-ev-4'))).toBe('temiz 0 olmalıydı; program bitince 1 oldu.');
    expect(ileti(gorev('s9-ucgen-2'))).toBe('ucgen 0 olmalıydı; program bitince 1 oldu.');
  });

  it('çeldiriciler gerçekten yanlıştır', () => {
    // Para üstünde EĞER her paradan en çok bir tane verir
    const ustu = gorev('s9-gezi-5');
    const eger = programKur([['herEleman', 'b', 'P', [['eger', ['tutar', '≥', 'b'], [['ata', 'tutar', ['tutar', '-', 'b']], ['yaz', ['b']]]]]]]);
    expect(ileti(ustu, eger)).toBe('Çıktı eksik: 5 öğe yazıldı, 6 öğe olmalıydı.');
    // Ortak kalkışta t’yi 1 artırmak 18’de durur
    const otobus = gorev('s9-gezi-4');
    const birer = programKur([['ata', 't', 'a'], ['kadar', [['t', 'mod', 'b'], '=', 0], [['ata', 't', ['t', '+', 1]]]]]);
    expect(ileti(otobus, birer)).toBe('t 36 olmalıydı; program bitince 18 oldu.');
    // Artan birikimde ek’i önce artırmak 6 hafta verir
    const artan = gorev('s9-gezi-3');
    const once = programKur([['ata', 'hafta', 0], ['kadar', ['para', '≥', 'hedef'], [['ata', 'ek', ['ek', '+', 20]], ['ata', 'para', ['para', '+', 'ek']], ['ata', 'hafta', ['hafta', '+', 1]]]]]);
    expect(ileti(artan, once)).toBe('hafta 7 olmalıydı; program bitince 6 oldu.');
    // Sayacı dış döngünün dışında sıfırlamak adetleri biriktirir
    const adet = gorev('s9-gezi-6');
    const disarida = programKur([['ata', 'adet', 0], ['herEleman', 'b', 'P', [['kadar', ['tutar', '<', 'b'], [['ata', 'tutar', ['tutar', '-', 'b']], ['ata', 'adet', ['adet', '+', 1]]]], ['yaz', ['b', 'adet']]]]]);
    expect(calistir(disarida, adet.dunya, adet.hedef).sonuc.basarili).toBe(false);
    // Hipotenüs: iç döngü 1’den başlarsa her üçgen iki kez yazılır
    const hip = gorev('s9-ucgen-6');
    const iki = programKur([['her', 'a', 1, 'c', [['her', 'b', 1, 'c', [['eger', [[['a', '×', 'a'], '+', ['b', '×', 'b']], '=', ['c', '×', 'c']], [['yaz', ['a', 'b']]]]]]]]]);
    expect(ileti(hip, iki)).toBe('Çıktı fazla: 4 öğe yazıldı, 2 öğe olmalıydı.');
    // Hipotenüs: a < b koşulu da doğru bir çözümdür
    const ve = programKur([['her', 'a', 1, 'c', [['her', 'b', 1, 'c', [['eger', ['VE', ['a', '<', 'b'], [[['a', '×', 'a'], '+', ['b', '×', 'b']], '=', ['c', '×', 'c']]], [['yaz', ['a', 'b']]]]]]]]]);
    expect(calistir(ve, hip.dunya, hip.hedef).sonuc.basarili).toBe(true);
    // Çevre 12: iç içe iki EĞER de VE ile aynı işi yapar
    const cevre = gorev('s9-ucgen-5');
    const icIce = programKur([['her', 'a', 1, 'cevre', [['her', 'b', 'a', 'cevre', [['ata', 'c', [['cevre', '-', 'a'], '-', 'b']], ['eger', ['b', '≤', 'c'], [['eger', [['a', '+', 'b'], '>', 'c'], [['yaz', ['a', 'b', 'c']]]]]]]]]]]);
    expect(calistir(icIce, cevre.dunya, cevre.hedef).sonuc.basarili).toBe(true);
    // Merdiven lambası: (p = 1 VE q = 0) VEYA (p = 0 VE q = 1) de "ya da"dır
    const merdiven = gorev('s9-ev-2');
    const uzun = programKur([['her', 'p', 0, 1, [['her', 'q', 0, 1, [['eger', ['VEYA', ['VE', ['p', '=', 1], ['q', '=', 0]], ['VE', ['p', '=', 0], ['q', '=', 1]]], [['ata', 'lamba', 1]], [['ata', 'lamba', 0]]], ['yaz', ['p', 'q', 'lamba']]]]]]]);
    expect(calistir(uzun, merdiven.dunya, merdiven.hedef).sonuc.basarili).toBe(true);
  });
});
