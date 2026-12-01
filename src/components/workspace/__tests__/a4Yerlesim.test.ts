import { describe, expect, it } from 'vitest';
import type { MathObject } from '@/types/math';
import { nesneKutusu } from '@/math/commands/viewActions';
import { a4Yuksekligi, komsuSayfa } from '../a4Sayfa';
import { a4Yerlesimi, otelemeleriUygula, sekillereAyir } from '../a4Yerlesim';

/* Kullanıcı, 2026-12-01: A4 açıkken seçili şekiller sağ tıkla 1 ya da 2 sütun hâlinde A4'e sığdırılsın. */

const nokta = (id: string, x: number, y: number): MathObject => ({ id, type: 'point', label: id, x, y, visible: true } as MathObject);
const ucgen = (on: string, x: number, y: number, k = 3): MathObject[] => [
  nokta(`${on}1`, x, y), nokta(`${on}2`, x + k, y), nokta(`${on}3`, x + k / 2, y + k),
  { id: on, type: 'polygon', label: on, pointIds: [`${on}1`, `${on}2`, `${on}3`], visible: true } as MathObject,
];
const cember = (id: string, x: number, y: number, r: number): MathObject[] => [
  nokta(`${id}m`, x, y),
  { id, type: 'circle', label: id, centerPointId: `${id}m`, fixedRadius: r, visible: true } as MathObject,
];
const SAYFA = { yon: 'dikey' as const, x: -10.5, y: 14.85, genislik: 21 }; // 1 birim = 1 cm

const kutuOf = (objs: MathObject[], ids: string[]) => nesneKutusu(objs, new Set(ids))!;

describe('A4’e sığdır', () => {
  it('şekiller ortak noktalarıyla ayrılır; seçilen şeklin noktaları şekle katılır', () => {
    const objs = [...ucgen('T', 0, 0), ...ucgen('U', 20, 20), ...cember('C', -30, 5, 2)];
    const gruplar = sekillereAyir(objs, ['T', 'U', 'C']).map((g) => [...g].sort().join(','));
    expect(gruplar.sort()).toEqual(['C,Cm', 'T,T1,T2,T3', 'U,U1,U2,U3']);
  });

  it('küçük şekiller iki sütun, sayfanın içine ve birbirine değmeden dizilir', () => {
    const objs = [...ucgen('T', 30, 40), ...ucgen('U', -50, -20), ...cember('C', 100, 0, 2), ...ucgen('V', 0, 90)];
    const yer = a4Yerlesimi(objs, ['T', 'U', 'C', 'V'], SAYFA)!;
    expect(yer.sutun).toBe(2);
    expect(yer.sayfaSayisi).toBe(1);
    expect(yer.sekilSayisi).toBe(4);
    const sonra = otelemeleriUygula(objs, yer.oteleme);
    const kutular = [['T', 'T1', 'T2', 'T3'], ['U', 'U1', 'U2', 'U3'], ['C', 'Cm'], ['V', 'V1', 'V2', 'V3']].map((ids) => kutuOf(sonra, ids));
    const h = a4Yuksekligi(SAYFA);
    for (const k of kutular) {
      expect(k.minX).toBeGreaterThanOrEqual(SAYFA.x);
      expect(k.maxX).toBeLessThanOrEqual(SAYFA.x + SAYFA.genislik);
      expect(k.maxY).toBeLessThanOrEqual(SAYFA.y);
      expect(k.minY).toBeGreaterThanOrEqual(SAYFA.y - h);
    }
    for (let i = 0; i < kutular.length; i++) for (let j = i + 1; j < kutular.length; j++) {
      const a = kutular[i], b = kutular[j];
      expect(a.maxX < b.minX || b.maxX < a.minX || a.maxY < b.minY || b.maxY < a.minY).toBe(true);
    }
    // Sıra: en yukarıdaki şekil (V) ilk hücrede (sol üst)
    const v = kutular[3];
    expect(v.minX).toBeLessThan(SAYFA.x + SAYFA.genislik / 2);
    expect(v.maxY).toBeGreaterThan(kutular[1].maxY);
  });

  it('yarım sütuna sığmayan şekil varsa tek sütun; sayfa dolunca alt sayfaya geçer', () => {
    const objs = [...ucgen('T', 0, 0, 12), ...ucgen('U', 0, 50, 12), ...ucgen('V', 0, 100, 12)];
    const yer = a4Yerlesimi(objs, ['T', 'U', 'V'], SAYFA)!;
    expect(yer.sutun).toBe(1);
    expect(yer.sayfaSayisi).toBe(2);
    const sonra = otelemeleriUygula(objs, yer.oteleme);
    const ikinci = komsuSayfa(SAYFA, 0, 1);
    const t = kutuOf(sonra, ['T', 'T1', 'T2', 'T3']); // en alttaki şekil sonda: ikinci sayfada
    expect(t.maxY).toBeLessThanOrEqual(ikinci.y);
    expect(t.minY).toBeGreaterThanOrEqual(ikinci.y - a4Yuksekligi(ikinci));
  });

  it('sayfadan büyük şekil küçültülmez: sayfanın ölçeği büyür', () => {
    const objs = [...cember('C', 0, 0, 30)];
    const yer = a4Yerlesimi(objs, ['C'], SAYFA)!;
    expect(yer.sayfa.genislik).toBeGreaterThan(60);
    expect(yer.sayfa.x).toBe(SAYFA.x);
    expect(yer.sayfa.y).toBe(SAYFA.y);
    const sonra = otelemeleriUygula(objs, yer.oteleme);
    expect((sonra.find((o) => o.id === 'C') as { fixedRadius: number }).fixedRadius).toBe(30);
  });

  it('fonksiyon grafikleri taşınmaz; seçimde şekil yoksa yerleşim yok', () => {
    const fn = { id: 'f', type: 'function', label: 'f(x) = x', expression: 'x', visible: true } as MathObject;
    expect(a4Yerlesimi([fn], ['f'], SAYFA)).toBeNull();
  });
});
