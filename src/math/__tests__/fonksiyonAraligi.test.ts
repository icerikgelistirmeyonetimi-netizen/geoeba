import { describe, expect, it } from 'vitest';
import type { FunctionObject, MathObject, PointObject, SliderObject } from '@/types/math';
import {
  araligiCoz, araliktaMi, ifadeliNoktalariGuncelle, kisitliFonksiyon, koordinatIfadeleri, nesneDegiskenleri, ucNoktalari,
} from '../fonksiyonAraligi';
import { validateProjectObjects } from '../projectFile';
import { sliderIsBound } from '../sliderBindings';
import { fonksiyonEtiketiYazimi } from '../fonksiyonYazimi';
import { runCommand } from '../commands/engine';
import { bagliNoktalariOturt, hostBicimi } from '@/state/WorkspaceContext';
import { closestPointOnFunction, projectOntoHost } from '../geometry';

/*
 * TEGM geri bildirimi (Kasım 2026): fonksiyon üzerinde hareketli nokta, uç değerler (sınır noktaları), tanım aralığı
 * sınırları sürgüye bağlı adım adım çizim, x = a ± h ile limit benzetimi.
 */

const fn = (expression: string, ek: Partial<FunctionObject> = {}): FunctionObject =>
  ({ id: 'f', type: 'function', label: `f(x) = ${expression}`, showLabel: true, expression, color: '#000', visible: true, createdAt: 0, ...ek }) as FunctionObject;
const surgu = (ad: string, value: number, id = `s-${ad}`): SliderObject =>
  ({ id, type: 'slider', label: ad, showLabel: true, variableName: ad, min: -10, max: 10, step: 0.01, value, color: '#000', visible: true, createdAt: 0 }) as SliderObject;
const nokta = (id: string, x: number, y: number, ek: Partial<PointObject> = {}): PointObject =>
  ({ id, type: 'point', label: id.toUpperCase(), showLabel: true, x, y, color: '#000', visible: true, isIndependent: true, createdAt: 0, ...ek }) as PointObject;

describe('tanım aralığı', () => {
  it('sınırlar sayı ya da kaydırıcı ifadesi; boş sınır sonsuz; uçlar varsayılan kapalı', () => {
    expect(araligiCoz(fn('x^2'), {})).toBeNull();
    expect(araligiCoz(fn('x^2', { tanimAraligi: { alt: '0', ust: 't' } }), { t: 2.5 })).toEqual({ alt: 0, ust: 2.5, altKapali: true, ustKapali: true });
    expect(araligiCoz(fn('x', { tanimAraligi: { ust: 'a + 1', ustKapali: false } }), { a: 1 })).toEqual({ alt: -Infinity, ust: 2, altKapali: true, ustKapali: false });
    // Hesaplanamayan sınır yok sayılır
    expect(araligiCoz(fn('x', { tanimAraligi: { alt: 'q', ust: '3' } }), {})!.alt).toBe(-Infinity);
    expect(araligiCoz(fn('x', { tanimAraligi: { alt: '0,5' } }), {})!.alt).toBe(0.5);
  });

  it('aralık dışı NaN; açık uç dahil değil', () => {
    const a = { alt: 0, ust: 2, altKapali: true, ustKapali: false };
    const g = kisitliFonksiyon((x) => x * x, a);
    expect(g(-1)).toBeNaN();
    expect(g(1)).toBe(1);
    expect(g(3)).toBeNaN();
    expect(araliktaMi(0, a)).toBe(true);
    expect(araliktaMi(2, a)).toBe(false);
  });

  it('uç noktaları: kapalı dolu, açık boş; delikli uçta içeriden yaklaşılır', () => {
    expect(ucNoktalari((x) => x * x, { alt: -1, ust: 2, altKapali: true, ustKapali: false }))
      .toEqual([{ x: -1, y: 1, kapali: true }, { x: 2, y: 4, kapali: false }]);
    const delikli = ucNoktalari((x) => (x * x - 1) / (x - 1), { alt: 1, ust: 3, altKapali: true, ustKapali: true });
    expect(delikli[0].x).toBe(1);
    expect(delikli[0].y).toBeCloseTo(2, 6);
    expect(delikli[0].kapali).toBe(false); // f(1) tanımsız: kapalı yazılsa da boş daire
    expect(ucNoktalari((x) => x, { alt: -Infinity, ust: Infinity, altKapali: true, ustKapali: true })).toEqual([]);
  });

  it('okunur etiket aralığı yazar', () => {
    expect(fonksiyonEtiketiYazimi(fn('x^2', { tanimAraligi: { alt: '0', ust: 't', ustKapali: false } }))).toBe('f(x) = x², x ∈ [0; t)');
    expect(fonksiyonEtiketiYazimi(fn('x^2', { tanimAraligi: { ust: '2' } }))).toBe('f(x) = x², x ∈ (−∞; 2]');
  });

  it('sınırdaki kaydırıcı "bağlı" sayılır (sürüklenince değer değişir, ayarlar açılmaz)', () => {
    const t = surgu('t', 1);
    expect(sliderIsBound([t, fn('x^2', { tanimAraligi: { alt: '0', ust: 't' } })], t.id)).toBe(true);
    expect(sliderIsBound([t, fn('x^2')], t.id)).toBe(false);
    expect(nesneDegiskenleri(fn('a*x^2', { tanimAraligi: { alt: 'b', ust: 't' } })).sort()).toEqual(['a', 'b', 't']);
  });

  it('dosyaya yazılır ve okunur; bozuk değer reddedilir', () => {
    const f = fn('x^2', { tanimAraligi: { alt: '0', ust: 't', ustKapali: false } });
    expect((validateProjectObjects(JSON.parse(JSON.stringify([f])))[0] as FunctionObject).tanimAraligi).toEqual({ alt: '0', ust: 't', ustKapali: false });
    expect(() => validateProjectObjects([{ ...f, tanimAraligi: { alt: 3 } }])).toThrow();
  });
});

describe('fonksiyon üzerinde nokta', () => {
  it('en yakın grafik noktası; dik grafikte dikey izdüşümden yakın', () => {
    const p = closestPointOnFunction((x) => 10 * x, { x: 1, y: 0 })!;
    expect(Math.hypot(p.x - 1, p.y)).toBeLessThan(Math.abs(10 * 1));
    expect(p.y).toBeCloseTo(10 * p.x, 9);
  });

  it('taşıyıcı biçimi kaydırıcılı ve aralıklı fonksiyonu tanır; izdüşüm grafikte kalır', () => {
    const sahne: MathObject[] = [surgu('a', 2), fn('a*x', { tanimAraligi: { alt: '0', ust: '3' } })];
    const sekil = hostBicimi(sahne[1], sahne)!;
    expect(sekil.kind).toBe('function');
    const q = projectOntoHost({ x: 5, y: 0 }, sekil)!;
    expect(q.x).toBeLessThanOrEqual(3);
    expect(q.y).toBeCloseTo(2 * q.x, 9);
  });

  it('kaydırıcı değişince grafikteki nokta x\'ini koruyup dikey izler; sürüklenince grafiğe oturur', () => {
    const a = surgu('a', 1);
    const p = nokta('p', 2, 4, { onObjectId: 'f' });
    const once: MathObject[] = [a, fn('a*x^2'), p];
    const sonra = once.map((o) => (o.id === a.id ? { ...a, value: 3 } : o)) as MathObject[];
    const oturdu = bagliNoktalariOturt(sonra, once).find((o) => o.id === 'p') as PointObject;
    expect(oturdu.x).toBe(2);
    expect(oturdu.y).toBeCloseTo(12, 9);
    const surukle = once.map((o) => (o.id === 'p' ? { ...p, x: 1.1, y: 5 } : o)) as MathObject[];
    const q = bagliNoktalariOturt(surukle, once).find((o) => o.id === 'p') as PointObject;
    expect(q.y).toBeCloseTo(q.x * q.x, 9);
  });
});

describe('ifadeli nokta (limit benzetimi)', () => {
  it('"(a + h; f(a + h))" ayrışır; virgül de ayırıcıdır', () => {
    expect(koordinatIfadeleri('(a + h; f(a + h))')).toEqual(['a + h', 'f(a + h)']);
    expect(koordinatIfadeleri('(a - h, f(a - h))')).toEqual(['a - h', 'f(a - h)']);
    expect(koordinatIfadeleri('(1)')).toBeNull();
  });

  it('kaydırıcı değişince nokta yeniden hesaplanır; değişiklik yoksa aynı dizi', () => {
    const sahne: MathObject[] = [surgu('a', 2), surgu('h', 0.5), fn('x^2'), nokta('p', 0, 0, { ifadeKonumu: { x: 'a + h', y: 'f(a + h)' }, isIndependent: false })];
    const ilk = ifadeliNoktalariGuncelle(sahne);
    const p = ilk.find((o) => o.id === 'p') as PointObject;
    expect(p.x).toBe(2.5);
    expect(p.y).toBeCloseTo(6.25, 12);
    expect(ifadeliNoktalariGuncelle(ilk)).toBe(ilk);
    const kucuk = ilk.map((o) => (o.id === 's-h' ? { ...o, value: 0.01 } : o)) as MathObject[];
    const q = ifadeliNoktalariGuncelle(kucuk).find((o) => o.id === 'p') as PointObject;
    expect(q.y).toBeCloseTo(2.01 * 2.01, 12);
  });

  it('yazılı komut "P = (a + h; f(a + h))" canlı nokta kurar; "h = 0,1" sonrası P yaklaşır', () => {
    let s: MathObject[] = [];
    for (const k of ['a = 2', 'h = 1', 'f(x) = x^2', 'P = (a + h; f(a + h))', 'h = 0,1']) {
      const r = runCommand(k, s);
      if (!r.ok) throw new Error(`${k}: ${r.message}`);
      s = r.objects;
    }
    const p = s.find((o) => o.type === 'point' && o.label === 'P') as PointObject;
    expect(p.ifadeKonumu).toEqual({ x: 'a + h', y: 'f(a + h)' });
    expect(p.x).toBeCloseTo(2.1, 12);
    expect(p.y).toBeCloseTo(4.41, 12);
    // Düz koordinatlı nokta ifadeli olmaz
    const r = runCommand('B(1; 2) noktası oluştur', s);
    if (!r.ok) throw new Error(r.message);
    expect((r.objects.find((o) => o.label === 'B') as PointObject).ifadeKonumu).toBeUndefined();
  });

  it('dosyaya yazılır; bozuk ifadeKonumu reddedilir', () => {
    const p = nokta('p', 1, 1, { ifadeKonumu: { x: 'a', y: 'f(a)' } });
    expect((validateProjectObjects([p])[0] as PointObject).ifadeKonumu).toEqual({ x: 'a', y: 'f(a)' });
    expect(() => validateProjectObjects([{ ...p, ifadeKonumu: { x: '', y: 'f(a)' } }])).toThrow();
  });
});
