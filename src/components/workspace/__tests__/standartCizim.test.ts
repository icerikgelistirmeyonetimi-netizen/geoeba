import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { ViewportTransform } from '@/types/math';
import { standartKalinlik } from '@/utils/standartCizim';
import { eksenSayilariniYerlestir } from '../eksenSayilari';
import { belgeEksenEngelleri, belgeEksenleri } from '../katmanlar/izgaraVeEksenler';
import { noktaBelgeYaricapi } from '../katmanlar/noktalarVeIzler';

/* Kullanıcı, 7 Aralık 2026: Word / PDF'te çizgi ve noktalar bir geometri sorusundaki gibi olmalı (96 dpi: 1 px = 0,75 punto) */
describe('belgede standart çizgi ve nokta', () => {
  it('şekil çizgileri yarıya iner (yaklaşık 1 punto), kalın seçilen yine kalındır', () => {
    expect(standartKalinlik(2.5)).toBe(1.25);
    expect(standartKalinlik(3)).toBe(1.5);
    expect(standartKalinlik(4)).toBeGreaterThan(standartKalinlik(2.5));
  });

  it('ızgara kılcal kalır, hiçbir çizgi kaybolmaz; geniş boya değişmez', () => {
    expect(standartKalinlik(1, true)).toBe(0.6);
    expect(standartKalinlik(0.5)).toBe(0.4);
    expect(standartKalinlik(0)).toBe(0);
    expect(standartKalinlik(14)).toBe(14);
  });

  it('nokta kâğıtta yaklaşık 1,4 mm çapındadır', () => {
    const capMm = (2 * noktaBelgeYaricapi(6) * 25.4) / 96;
    expect(capMm).toBeGreaterThan(1.2);
    expect(capMm).toBeLessThan(1.6);
  });

  it('eksenler ders kitabındaki gibidir: x, y ve 0; rozet yok, 1 sayısı yazılır; sayfada olmayan eksen basılmaz', () => {
    const ciz = (orijin: { x: number; y: number }) => {
      const v = { width: 794, height: 1123, zoom: 37.8, panX: 0, panY: 0, showAxes: true } as ViewportTransform;
      const centik = (o: number, yon: 1 | -1) => [-3, -2, -1, 1, 2, 3].map((deger) => ({ deger, ekran: o + yon * deger * 37.8, metin: String(deger) }));
      const yerlesim = eksenSayilariniYerlestir({
        genislik: 794, yukseklik: 1123, orijin, xCentikleri: centik(orijin.x, 1), yCentikleri: centik(orijin.y, -1), adim: 1, yaziBoyu: 13,
        engeller: belgeEksenEngelleri(v, orijin, 13), rozetsiz: true,
      });
      const hale = { stroke: '#fff', strokeWidth: 3, strokeLinejoin: 'round' as const, paintOrder: 'stroke' };
      const svg = renderToStaticMarkup(belgeEksenleri(v, orijin, yerlesim, () => 13, hale));
      return [...svg.matchAll(/>([^<>]+)<\/text>/g)].map((m) => m[1]);
    };
    const yazilar = ciz({ x: 397, y: 561 });
    expect(yazilar).toEqual(expect.arrayContaining(['x', 'y', '0', '1', '-1', '3']));
    expect(yazilar).not.toContain('+x');
    expect(yazilar).not.toContain('(0; 0)');
    expect(yazilar.filter((t) => t === '1')).toHaveLength(2);
    expect(ciz({ x: -200, y: 2000 })).toEqual([]);
  });
});
