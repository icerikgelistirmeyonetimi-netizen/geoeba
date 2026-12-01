import { describe, expect, it } from 'vitest';
import type { ViewportTransform } from '@/types/math';
import { validateProjectObjects, parseProjectFile } from '@/math/projectFile';
import { a4EkranDikdortgeni, a4Yuksekligi, birimMilimetresi, gorunumeSigdir, olcekYazisi, santimetreOlcegi, yonuDegistir } from '../a4Sayfa';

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
