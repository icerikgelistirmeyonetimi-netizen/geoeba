import { describe, expect, it } from 'vitest';
import type { MathObject, ViewportTransform } from '@/types/math';
import { worldToScreen } from '@/math/coordinates';
import { DAR_EKRAN_PAYI, yeniSekliSigdir } from '../darEkran';

/** Dikey telefon (TEGM, Aralık 2026, No 46): 320 px genişlikte eklenen şeklin köşe adları tuvalin dışına taşıyordu. */
const gorunum = (yama: Partial<ViewportTransform> = {}): ViewportTransform =>
  ({ width: 320, height: 480, zoom: 44, panX: 0, panY: 0, ...yama }) as ViewportTransform;
const nokta = (id: string, x: number, y: number) =>
  ({ id, type: 'point', x, y, label: id, visible: true, color: '#000', createdAt: 0 }) as unknown as MathObject;
const ucgen = (a: number) => [
  nokta('A', 0, 0), nokta('B', a, 0), nokta('C', a / 2, (a * Math.sqrt(3)) / 2),
  { id: 'u', type: 'polygon', pointIds: ['A', 'B', 'C'], visible: true, createdAt: 0 } as unknown as MathObject,
];
const ekranda = (nesneler: MathObject[], vp: ViewportTransform) =>
  nesneler.filter((o) => o.type === 'point').map((o) => worldToScreen(o as unknown as { x: number; y: number }, vp));

describe('yeniSekliSigdir', () => {
  it('kenarı 5 birim üçgen 320 px genişlikte köşe adlarıyla görünür; yakınlık gerekmedikçe değişmez', () => {
    const vp = gorunum();
    const nesneler = ucgen(5); // B(5, 0) ekranda 160 + 220 = 380 px: tuvalin dışında
    const yeni = yeniSekliSigdir(vp, [], nesneler);
    expect(yeni.zoom).toBe(44); // 5 × 44 = 220 px ≤ 320 − 2 × (24 + 24) = 224 px
    for (const p of ekranda(nesneler, yeni)) {
      expect(p.x).toBeGreaterThanOrEqual(2 * DAR_EKRAN_PAYI);
      expect(p.x).toBeLessThanOrEqual(320 - 2 * DAR_EKRAN_PAYI);
      expect(p.y).toBeGreaterThanOrEqual(48 + 2 * DAR_EKRAN_PAYI);
      expect(p.y).toBeLessThanOrEqual(480 - 2 * DAR_EKRAN_PAYI);
    }
  });

  it('sığmayan şekilde yalnız uzaklaşır', () => {
    const nesneler = ucgen(10);
    const yeni = yeniSekliSigdir(gorunum(), [], nesneler);
    expect(yeni.zoom).toBeCloseTo(22.4, 6);
    const [a, b] = ekranda(nesneler, yeni);
    expect(a.x).toBeCloseTo(48, 6);
    expect(b.x).toBeCloseTo(272, 6);
  });

  it('görünen şekilde, tek noktada ve silmede görünüm yerinden oynamaz', () => {
    const vp = gorunum();
    expect(yeniSekliSigdir(vp, [], ucgen(2))).toBe(vp);
    expect(yeniSekliSigdir(vp, [], [nokta('A', 3.5, 0)])).toBe(vp);
    expect(yeniSekliSigdir(vp, ucgen(5), ucgen(5).slice(0, 3))).toBe(vp);
  });

  it('eski noktalardan geçen yeni çokgenin de bütün köşeleri görünür', () => {
    const hepsi = ucgen(5);
    const yeni = yeniSekliSigdir(gorunum(), hepsi.slice(0, 3), hepsi);
    expect(ekranda(hepsi, yeni).every((p) => p.x >= 48 && p.x <= 272)).toBe(true);
  });
});
