import { describe, expect, it } from 'vitest';
import type { MathObject, PointObject, PolygonObject } from '@/types/math';
import { resolveCommandBindings } from '../commandBindings';
import { nesneyeGoreDonusturulebilir, nesneyeGoreGoruntu } from '../nesneyeGoreDonusum';

/*
 * Nesneye göre dönüşüm (TEGM, Aralık 2026: "yansıtma vb. nesneye göre yapılmamış"): görüntü ayna doğrusuna, merkez
 * noktasına ya da vektörün uçlarına BAĞLIDIR; onlar sürüklenince görüntü canlı değişir.
 */

const base = { showLabel: true, color: '#2563eb', visible: true, createdAt: 0 };
const pt = (id: string, x: number, y: number): PointObject => ({ ...base, id, type: 'point', label: id, x, y, isIndependent: true });
const sahne = (): MathObject[] => [
  pt('A', 1, 1), pt('B', 3, 1), pt('C', 1, 3),
  { ...base, id: 'abc', type: 'polygon', label: 'ABC', pointIds: ['A', 'B', 'C'] } as PolygonObject,
  pt('P', 5, 0), pt('Q', 5, 2), // x = 5 doğrusu
  { ...base, id: 'd', type: 'line', label: 'd', point1Id: 'P', point2Id: 'Q' } as MathObject,
  pt('M', 0, 0), pt('U', 0, 0), pt('V', 2, -1),
];
const nokta = (nesneler: MathObject[], id: string) => nesneler.find((o) => o.id === id) as PointObject;
const goruntuKoseleri = (nesneler: MathObject[], id: string) =>
  (nesneler.find((o) => o.id === id) as PolygonObject).pointIds.map((k) => nokta(nesneler, k));
const tasi = (nesneler: MathObject[], id: string, x: number, y: number) =>
  resolveCommandBindings(nesneler.map((o) => (o.id === id ? { ...o, x, y } as PointObject : o)));
const yakin = (p: { x: number; y: number }, x: number, y: number) => { expect(p.x).toBeCloseTo(x, 9); expect(p.y).toBeCloseTo(y, 9); };

describe('nesneye göre dönüşüm', () => {
  it('doğruya göre yansıma ayna doğrusuna bağlıdır: doğru kayınca görüntü de kayar', () => {
    const s = nesneyeGoreGoruntu(sahne(), ['abc'], { tur: 'yansitDogru', noktaIds: ['P', 'Q'], ad: 'd doğrusuna' });
    expect(s.ileti).toContain('d doğrusuna göre yansıtıldı');
    const [a1] = goruntuKoseleri(s.nesneler, s.goruntuIds[0]);
    yakin(a1, 9, 1);
    expect(a1.construction).toEqual({ kind: 'reflect', sourceId: 'A', axisPointIds: ['P', 'Q'] });
    // Ayna x = 6'ya taşınınca A' = (11; 1)
    const kaydi = tasi(tasi(s.nesneler, 'P', 6, 0), 'Q', 6, 2);
    yakin(goruntuKoseleri(kaydi, s.goruntuIds[0])[0], 11, 1);
  });

  it('noktaya göre yansıma ve nokta etrafında döndürme merkez noktasına bağlıdır', () => {
    const y = nesneyeGoreGoruntu(sahne(), ['abc'], { tur: 'yansitNokta', merkezId: 'M' });
    expect(y.ileti).toContain('M noktasına göre yansıtıldı');
    yakin(goruntuKoseleri(y.nesneler, y.goruntuIds[0])[1], -3, -1);
    yakin(goruntuKoseleri(tasi(y.nesneler, 'M', 1, 0), y.goruntuIds[0])[1], -1, -1);

    const d = nesneyeGoreGoruntu(sahne(), ['abc'], { tur: 'dondur', merkezId: 'A', derece: 90 });
    expect(d.ileti).toContain('A noktası etrafında saat yönünün tersine 90° döndürüldü');
    yakin(goruntuKoseleri(d.nesneler, d.goruntuIds[0])[1], 1, 3); // B(3; 1) → (1; 3)
    expect(() => nesneyeGoreGoruntu(sahne(), ['abc'], { tur: 'dondur', merkezId: 'A', derece: 0 })).toThrow();
  });

  it('vektörle öteleme vektörün uçlarına bağlıdır; eksen ve orijin düğmeleri de görüntü kurar', () => {
    const o = nesneyeGoreGoruntu(sahne(), ['abc'], { tur: 'otele', vektorNoktalari: ['U', 'V'] });
    expect(o.ileti).toContain('UV vektörüyle (2; -1) ötelendi');
    yakin(goruntuKoseleri(o.nesneler, o.goruntuIds[0])[0], 3, 0);
    yakin(goruntuKoseleri(tasi(o.nesneler, 'V', 0, 4), o.goruntuIds[0])[0], 1, 5);

    const x = nesneyeGoreGoruntu(sahne(), ['abc'], { tur: 'yansitEksen', eksen: 'x' });
    expect(x.ileti).toContain('x eksenine göre yansıtıldı');
    yakin(goruntuKoseleri(x.nesneler, x.goruntuIds[0])[2], 1, -3);
    const orj = nesneyeGoreGoruntu(sahne(), ['abc'], { tur: 'yansitNokta', merkez: { x: 0, y: 0 } });
    expect(orj.ileti).toContain('orijine göre yansıtıldı');
  });

  it('çokgen dışındaki nesneler de dönüşür; aynı görüntü ikinci kez eklenmez', () => {
    const s = nesneyeGoreGoruntu(sahne(), ['A', 'd'], { tur: 'yansitNokta', merkezId: 'M' });
    expect(s.goruntuIds).toHaveLength(2);
    yakin(nokta(s.nesneler, s.goruntuIds[0]), -1, -1);
    expect(s.nesneler.find((o) => o.id === s.goruntuIds[1])?.type).toBe('line');
    const tekrar = nesneyeGoreGoruntu(s.nesneler, ['A'], { tur: 'yansitNokta', merkezId: 'M' });
    expect(tekrar.zatenVardi).toBe(true);
    expect(tekrar.nesneler).toHaveLength(s.nesneler.length);
    expect(nesneyeGoreDonusturulebilir(sahne()[3])).toBe(true);
    expect(() => nesneyeGoreGoruntu(sahne(), ['M'], { tur: 'yansitNokta', merkezId: 'M' })).toThrow(/kendisine/);
  });
});
