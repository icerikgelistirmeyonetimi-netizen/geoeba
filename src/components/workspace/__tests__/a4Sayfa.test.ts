import { describe, expect, it } from 'vitest';
import type { MathObject, ViewportTransform } from '@/types/math';
import { validateProjectObjects, parseProjectFile } from '@/math/projectFile';
import { a4EkranDikdortgeni, a4Sayfalari, a4Yuksekligi, belgeKutulari, belgeSayfasiGorunumu, birimMilimetresi, gorunumeSigdir, icerigeGoreSayfa, olcekYazisi, santimetreOlcegi, yonuDegistir, type A4Sayfa } from '../a4Sayfa';

/* A4 sayfa görünümü (kullanıcı, Aralık 2026). */

const gorunum = { zoom: 40, panX: 0, panY: 0, width: 1000, height: 700 } as ViewportTransform;

describe('A4 sayfa görünümü', () => {
  it('görünen alana A4 oranında sığar ve ortalanır', () => {
    const s = gorunumeSigdir(gorunum, 'dikey');
    expect(a4Yuksekligi(s) / s.genislik).toBeCloseTo(297 / 210, 9);
    const r = a4EkranDikdortgeni(s, gorunum);
    expect(r.x + r.w / 2).toBeCloseTo(500, 6);
    expect(r.y + r.h / 2).toBeCloseTo(350, 6);
    expect(r.h).toBeLessThanOrEqual(700);
    const y = gorunumeSigdir(gorunum, 'yatay');
    expect(a4Yuksekligi(y) / y.genislik).toBeCloseTo(210 / 297, 9);
  });

  it('1 birim = 1 cm: sayfa 21 × 29,7 birim, merkez korunur; yön değişince ölçek korunur', () => {
    const s = santimetreOlcegi(gorunumeSigdir(gorunum, 'dikey'));
    expect(s.genislik).toBeCloseTo(21, 9);
    expect(a4Yuksekligi(s)).toBeCloseTo(29.7, 9);
    expect(birimMilimetresi(s)).toBeCloseTo(10, 9);
    expect(olcekYazisi(s)).toBe('1 birim = 1 cm');
    const y = yonuDegistir(s, 'yatay');
    expect(y.genislik).toBeCloseTo(29.7, 9);
    expect(birimMilimetresi(y)).toBeCloseTo(10, 9);
    expect(y.x + y.genislik / 2).toBeCloseTo(s.x + s.genislik / 2, 9);
  });

  it('proje dosyasına ve paylaşım bağlantısına yazılır; bozuk değer reddedilir', () => {
    const p = parseProjectFile({ version: '2.0', objects: [], solids: [], viewport: { zoom: 40, a4Sayfa: { yon: 'yatay', x: -14.85, y: 10.5, genislik: 29.7 } } });
    expect(p.viewport?.a4Sayfa).toEqual({ yon: 'yatay', x: -14.85, y: 10.5, genislik: 29.7 });
    expect(() => parseProjectFile({ version: '2.0', objects: [], solids: [], viewport: { a4Sayfa: { yon: 'çapraz', x: 0, y: 0, genislik: 2 } } })).toThrow();
    expect(validateProjectObjects([])).toEqual([]);
  });
});

describe('A4 sayfasına odaklanma', () => {
  it('1 birim = 1 cm sayfa görünüme sığar ve ortalanır', async () => {
    const { sayfayaOdakla } = await import('../a4Sayfa');
    const s = santimetreOlcegi(gorunumeSigdir(gorunum, 'yatay'));
    const v = { ...gorunum, ...sayfayaOdakla(gorunum, s) };
    const r = a4EkranDikdortgeni(s, v);
    expect(r.w).toBeLessThanOrEqual(1000 * 0.88 + 1e-6);
    expect(r.h).toBeLessThanOrEqual(700 * 0.88 + 1e-6);
    expect(r.x + r.w / 2).toBeCloseTo(500, 6);
    expect(r.y + r.h / 2).toBeCloseTo(350, 6);
  });
});

describe('Excel gibi A4 sayfa düzeni (çok sayfa)', () => {
  const ana = { yon: 'dikey' as const, x: 0, y: 29.7, genislik: 21 }; // 1 birim = 1 cm, sol üst (0; 29,7)

  it('çizim ana sayfadaysa tek sayfa', async () => {
    const { a4Sayfalari } = await import('../a4Sayfa');
    const h = a4Sayfalari(ana, [{ minX: 2, minY: 2, maxX: 10, maxY: 20 }]);
    expect(h.map((x) => [x.sutun, x.satir, x.no, x.ana])).toEqual([[0, 0, 1, true]]);
  });

  it('sağa ve aşağı taşan bölüm komşu sayfalara geçer; boş köşe sayfası atlanır; sıra satır satır', async () => {
    const { a4Sayfalari } = await import('../a4Sayfa');
    const h = a4Sayfalari(ana, [
      { minX: 15, minY: 10, maxX: 30, maxY: 12 }, // sağa taşıyor → (1, 0)
      { minX: 5, minY: -8, maxX: 6, maxY: 3 }, // aşağı taşıyor → (0, 1)
    ]);
    expect(h.map((x) => `${x.sutun},${x.satir}`)).toEqual(['0,0', '1,0', '0,1']);
    expect(h.map((x) => x.no)).toEqual([1, 2, 3]);
    // Komşu sayfa kenar kenara: aynı ölçek ve yön
    expect(h[1].sayfa).toEqual({ ...ana, x: 21 });
    expect(h[2].sayfa.y).toBeCloseTo(0, 9);
  });

  it('sola ve yukarı taşma da sayfa açar; numara sol üstten başlar', async () => {
    const { a4Sayfalari } = await import('../a4Sayfa');
    const h = a4Sayfalari(ana, [{ minX: -3, minY: 28, maxX: 1, maxY: 31 }]);
    expect(h.map((x) => `${x.sutun},${x.satir}`)).toEqual(['-1,-1', '0,-1', '-1,0', '0,0']);
    expect(h.find((x) => x.ana)?.no).toBe(4);
  });

  it('kenara tam değen kutu komşu sayfa açmaz; çok uzak nesne ızgarayı sınırsız büyütmez', async () => {
    const { a4Sayfalari } = await import('../a4Sayfa');
    expect(a4Sayfalari(ana, [{ minX: 0, minY: 0, maxX: 21, maxY: 29.7 }])).toHaveLength(1);
    const uzak = a4Sayfalari(ana, [{ minX: 5000, minY: 5, maxX: 5001, maxY: 6 }], 12);
    expect(uzak).toHaveLength(2);
    expect(Math.max(...uzak.map((x) => x.sutun))).toBe(12);
  });

  it('belge görünümü kâğıdın 96 dpi boyudur: sayfa tam dolar, 1 birim = 1 cm sayfada 1 birim 37,8 px', () => {
    const v = { ...gorunum, ...belgeSayfasiGorunumu(ana) };
    expect([v.width, v.height]).toEqual([794, 1123]);
    expect(v.zoom).toBeCloseTo(37.81, 2);
    const r = a4EkranDikdortgeni(ana, v);
    expect(r.x).toBeCloseTo(0, 6);
    expect(r.w).toBeCloseTo(794, 6);
    expect(Math.abs(r.y)).toBeLessThan(0.1);
    expect(Math.abs(r.h - 1123)).toBeLessThan(0.2);
    const y = { ...gorunum, ...belgeSayfasiGorunumu(yonuDegistir(ana, 'yatay')) };
    expect([y.width, y.height]).toEqual([1123, 794]);
    expect(y.zoom).toBeCloseTo(v.zoom, 1);
  });
});

/* Kullanıcı, 7 Aralık 2026: "pdf word ön izleme açıldığında görünüm otomatik olarak sayfa görünüme geçmeli" */
describe('önizleme açılınca kurulan sayfa (icerigeGoreSayfa)', () => {
  const merkez = (s: A4Sayfa) => [s.x + s.genislik / 2, s.y - a4Yuksekligi(s) / 2];

  it('şekil dikey sayfanın ortasında, 1 birim = 1 cm', () => {
    const s = icerigeGoreSayfa([{ minX: 1, minY: 2, maxX: 7, maxY: 6 }]);
    expect(s.yon).toBe('dikey');
    expect(birimMilimetresi(s)).toBeCloseTo(10, 6);
    expect(merkez(s)[0]).toBeCloseTo(4, 6);
    expect(merkez(s)[1]).toBeCloseTo(4, 6);
  });

  it('geniş çizim yatay sayfaya, çok büyük çizim küçülerek tek sayfaya sığar', () => {
    const genis = icerigeGoreSayfa([{ minX: -12, minY: -5, maxX: 12, maxY: 5 }]);
    expect(genis.yon).toBe('yatay');
    expect(birimMilimetresi(genis)).toBeCloseTo(10, 6);
    const kutu = { minX: -40, minY: -30, maxX: 40, maxY: 30 };
    const buyuk = icerigeGoreSayfa([kutu]);
    expect(a4Sayfalari(buyuk, [kutu])).toHaveLength(1);
    expect(birimMilimetresi(buyuk)).toBeLessThan(5);
  });

  it('çok küçük çizim büyür; tek nokta 1 cm ölçeğinde kalır', () => {
    expect(birimMilimetresi(icerigeGoreSayfa([{ minX: 0, minY: 0, maxX: 1, maxY: 0.8 }]))).toBeCloseTo(50, 6);
    expect(birimMilimetresi(icerigeGoreSayfa([{ minX: 3, minY: 3, maxX: 3, maxY: 3 }]))).toBeCloseTo(10, 6);
  });

  it('boş tuvalde ve fonksiyon grafiğinde görünen alanın ortası alınır; gizli nesne sayılmaz', () => {
    expect(icerigeGoreSayfa(belgeKutulari([], gorunum))).toMatchObject({ yon: 'dikey', genislik: 21 });
    const f = { id: 'f', type: 'function', visible: true, label: 'f', color: '#000', expression: 'x' } as unknown as MathObject;
    const nokta = (visible: boolean) => ({ id: 'p', type: 'point', x: 100, y: 0, visible, label: 'A', color: '#000' }) as unknown as MathObject;
    expect(belgeKutulari([f], { ...gorunum, panX: -400 })).toEqual([{ minX: 10 - 8.5, maxX: 10 + 8.5, minY: -8.5, maxY: 8.5 }]);
    expect(icerigeGoreSayfa(belgeKutulari([nokta(false)], gorunum)).x).toBeCloseTo(-10.5, 6);
    expect(icerigeGoreSayfa(belgeKutulari([nokta(true)], gorunum)).x).toBeCloseTo(89.5, 6);
  });

  it('not yazısının sağa uzanan boyu da sayfaya girer', () => {
    const not = { id: 't', type: 'text', x: 0, y: 0, visible: true, label: '', color: '#000', text: 'Şekildeki üçgenin alanını bulunuz.', fontSize: 14 } as unknown as MathObject;
    const enSag = Math.max(...belgeKutulari([not], gorunum).map((k) => k.maxX));
    expect(enSag).toBeGreaterThan(6);
  });
});
