import { describe, expect, it } from 'vitest';
import type { MathObject } from '@/types/math';
import { sekilGruplari } from '../sekilGruplari';

/* Kullanıcı, 7 Aralık 2026: "ona bağlı nokta adları vs. ile gruplandır ki birlikte taşındığında hareket etsin". */
const nesne = (id: string, type: MathObject['type'], ek: Record<string, unknown> = {}) =>
  ({ id, type, label: id, showLabel: true, visible: true, color: '#000', createdAt: 0, ...ek }) as unknown as MathObject;
const nokta = (id: string, ek: Record<string, unknown> = {}) => nesne(id, 'point', { x: 0, y: 0, isIndependent: true, ...ek });
const grubu = (objects: MathObject[]) => {
  const g = sekilGruplari(objects);
  return (id: string) => g.get(id)!.anahtar;
};

const ucgen = [nokta('A'), nokta('B'), nokta('C'), nesne('ABC', 'polygon', { pointIds: ['A', 'B', 'C'] })];

describe('birlikte taşınan şekiller', () => {
  it('şekil, köşeleri, açısı, yüksekliği ve yükseklik ayağıyla tek gruptur', () => {
    const g = grubu([
      ...ucgen,
      nesne('aci', 'angle', { point1Id: 'B', vertexPointId: 'A', point3Id: 'C' }),
      nokta('H', { construction: { kind: 'foot', sourceId: 'C', linePointIds: ['A', 'B'] } }),
      nesne('CH', 'segment', { startPointId: 'C', endPointId: 'H' }),
      nesne('olcu', 'measurement', { kind: 'slope', pointIds: ['A', 'B'] }),
    ]);
    expect(new Set(['A', 'B', 'C', 'ABC', 'aci', 'H', 'CH', 'olcu'].map(g)).size).toBe(1);
  });

  it('ilgisiz şekiller ayrı gruplardır', () => {
    const g = grubu([...ucgen, nokta('O'), nesne('cember', 'circle', { centerPointId: 'O', fixedRadius: 2 }), nesne('f', 'function', { expression: 'x' })]);
    expect(g('O')).toBe(g('cember'));
    expect(new Set([g('ABC'), g('cember'), g('f')]).size).toBe(3);
  });

  it('şeklin üzerindeki nokta şekille birlikte gider', () => {
    const g = grubu([...ucgen, nokta('P', { onObjectId: 'ABC' }), nokta('M', { construction: { kind: 'midpoint', pointIds: ['A', 'B'] } })]);
    expect(g('P')).toBe(g('ABC'));
    expect(g('M')).toBe(g('ABC'));
  });

  it('ortak sürgüye bağlı iki şekil birleşmez, sürgü ve not ayrı durur', () => {
    const g = grubu([
      nesne('s', 'slider', { variableName: 's', min: 0, max: 5, step: 1, value: 2 }),
      nokta('O1'), nesne('e1', 'ellipse', { centerPointId: 'O1', radiusX: 2, radiusY: 1, sliderBindings: { radiusX: 's' } }),
      nokta('O2'), nesne('e2', 'ellipse', { centerPointId: 'O2', radiusX: 2, radiusY: 1, sliderBindings: { radiusX: 's' } }),
      nesne('not', 'text', { text: '', x: 0, y: 0, canliIliski: { tur: 'pisagor', pointIds: ['O1'] } }),
    ]);
    expect(new Set(['s', 'e1', 'e2', 'not'].map(g)).size).toBe(4);
    expect(g('e1')).toBe(g('O1'));
  });

  it('yansıma görüntüsü aslından ayrı taşınır', () => {
    const yansi = (id: string, sourceId: string) => nokta(id, { construction: { kind: 'reflect', sourceId, axis: 'x' } });
    const g = grubu([...ucgen, yansi('A2', 'A'), yansi('B2', 'B'), yansi('C2', 'C'), nesne('goruntu', 'polygon', { pointIds: ['A2', 'B2', 'C2'] })]);
    expect(g('A2')).toBe(g('goruntu'));
    expect(g('goruntu')).not.toBe(g('ABC'));
  });

  it('grup, noktanın değil şeklin adını alır', () => {
    expect(sekilGruplari(ucgen).get('A')!.ad).toBe('ABC');
    expect(sekilGruplari([nokta('Z')]).get('Z')!.ad).toBe('Z');
  });
});
