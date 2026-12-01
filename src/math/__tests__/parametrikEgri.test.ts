import { describe, expect, it } from 'vitest';
import type { CurveObject, MathObject, SliderObject } from '@/types/math';
import { egriAraligi, egriDegiskenleri, egriParcalari } from '../parametrikEgri';
import { validateProjectObjects } from '../projectFile';
import { sliderIsBound } from '../sliderBindings';

/* TEGM geri bildirimi (Kasım 2026): parametrik eğri; t aralığının sınırı sürgüye bağlanınca adım adım çizim. */

const egri = (ek: Partial<CurveObject> = {}): CurveObject =>
  ({ id: 'c', type: 'curve', label: 'c', showLabel: true, xIfade: 'cos(t)', yIfade: 'sin(t)', tAlt: '0', tUst: '2*pi', color: '#000', visible: true, createdAt: 0, ...ek }) as CurveObject;
const surgu = (ad: string, value: number): SliderObject =>
  ({ id: `s-${ad}`, type: 'slider', label: ad, showLabel: true, variableName: ad, min: 0, max: 10, step: 0.1, value, color: '#000', visible: true, createdAt: 0 }) as SliderObject;

describe('parametrik eğri', () => {
  it('birim çember: bütün noktalar orijinden 1 uzakta, tek parça, kapalı', () => {
    const [parca, ...fazla] = egriParcalari(egri(), {});
    expect(fazla).toEqual([]);
    for (const p of parca) expect(Math.hypot(p.x, p.y)).toBeCloseTo(1, 9);
    expect(parca[0].x).toBeCloseTo(parca[parca.length - 1].x, 9);
  });

  it('üst sınır kaydırıcıysa eğri o t\'ye kadar çizilir (adım adım)', () => {
    const sarmal = egri({ xIfade: 't*cos(t)', yIfade: 't*sin(t)', tUst: 'a' });
    const kisa = egriParcalari(sarmal, { a: 1 })[0];
    const uzun = egriParcalari(sarmal, { a: 6 })[0];
    const son = (pp: { x: number; y: number }[]) => pp[pp.length - 1];
    expect(Math.hypot(son(kisa).x, son(kisa).y)).toBeCloseTo(1, 9);
    expect(Math.hypot(son(uzun).x, son(uzun).y)).toBeCloseTo(6, 9);
    expect(egriAraligi(sarmal, { a: -1 })).toBeNull(); // alt > üst: çizilmez
  });

  it('tanımsız t\'lerde bölünür; t kaydırıcı sayılmaz, diğer adlar sayılır', () => {
    const kesik = egri({ xIfade: 't', yIfade: 'sqrt(t*t - 1)', tAlt: '-2', tUst: '2' });
    expect(egriParcalari(kesik, {}).length).toBe(2);
    expect(egriDegiskenleri(egri({ xIfade: 'r*cos(t)', yIfade: 'r*sin(t)', tUst: 'a' })).sort()).toEqual(['a', 'r']);
    const a = surgu('a', 3);
    expect(sliderIsBound([a, egri({ tUst: 'a' }) as MathObject], a.id)).toBe(true);
  });

  it('dosyaya yazılır; eksik ifade reddedilir', () => {
    expect((validateProjectObjects([egri({ tUst: 'a' })])[0] as CurveObject).tUst).toBe('a');
    expect(() => validateProjectObjects([{ ...egri(), xIfade: '' }])).toThrow();
  });
});
