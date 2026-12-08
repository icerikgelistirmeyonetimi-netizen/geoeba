import { describe, expect, it } from 'vitest';
import type { CurveObject, FunctionObject, MathObject, PointObject, SliderObject } from '@/types/math';
import { collectDependentIds, objectDependencies } from '@/state/WorkspaceContext';
import { resolveCommandBindings } from '../commandBindings';
import { dogruKatsayilari, fonksiyonDogrusu } from '../dogrusalFonksiyon';
import { egriGoruntusuYazimi, goruntuParcalari, grafikGoruntuleriniGuncelle } from '../grafikGoruntusu';
import { donusmusIfade } from '../ifadeDonusumu';
import { type NesneyeGoreDonusum, nesneyeGoreDonusturulebilir, nesneyeGoreGoruntu } from '../nesneyeGoreDonusum';
import { bagimliliklar } from '../noktaBirlestir';
import { validateProjectObjects } from '../projectFile';
import { detachSliderBindings } from '../sliderBindings';
import { surguluDonusumGoruntusu } from '../surguluDonusum';

/*
 * Dönüşüm araçları fonksiyon grafiklerinde de çalışır (kullanıcı, 8 Aralık 2026: "dönüşüm araçları fonksiyon çizgileri ile
 * çalışmıyor, nesne olarak o da seçilebilmeliydi").
 */

const ortak = { showLabel: true, color: '#2563eb', visible: true, createdAt: 0 };
const pt = (id: string, x: number, y: number): PointObject => ({ ...ortak, id, type: 'point', label: id, x, y, isIndependent: true });
const fn = (id: string, ifade: string, ek: Partial<FunctionObject> = {}): FunctionObject => ({ ...ortak, id, type: 'function', label: `${id}(x) = ${ifade}`, expression: ifade, ...ek });
const coz = (o: MathObject[]) => grafikGoruntuleriniGuncelle(resolveCommandBindings(o));
const goruntu = (sahne: MathObject[], donusum: NesneyeGoreDonusum, id = 'f') => {
  const s = nesneyeGoreGoruntu(sahne, [id], donusum);
  return { ...s, nesne: s.nesneler.find((o) => o.id === s.goruntuIds[0]) as FunctionObject | CurveObject };
};
const ifadesi = (ifade: string, donusum: NesneyeGoreDonusum, ek: MathObject[] = []) => {
  const { nesne } = goruntu([fn('f', ifade), ...ek], donusum);
  return nesne.type === 'function' ? nesne.expression : nesne.type;
};
const X: NesneyeGoreDonusum = { tur: 'yansitEksen', eksen: 'x' };
const Y: NesneyeGoreDonusum = { tur: 'yansitEksen', eksen: 'y' };
const YX: NesneyeGoreDonusum = { tur: 'yansitEksen', eksen: 'y=x' };
const ORIJIN: NesneyeGoreDonusum = { tur: 'yansitNokta', merkez: { x: 0, y: 0 } };
const OTELE: NesneyeGoreDonusum = { tur: 'otele', vektorNoktalari: ['U', 'V'] };
const UV = [pt('U', 0, 0), pt('V', 2, 3)];

describe('fonksiyon grafiğinin görüntüsü: denklem', () => {
  it('fonksiyon dönüşüm araçlarının hedefidir', () => {
    expect(nesneyeGoreDonusturulebilir(fn('f', 'x^2'))).toBe(true);
  });

  it.each([
    ['x^2 - 4', X, '-x^2 + 4'],
    ['2x + 1', X, '-2x - 1'],
    ['2x + 1', Y, '-2x + 1'],
    ['x^2 - 4x', Y, 'x^2 + 4x'],
    ['x^3 + 1', ORIJIN, 'x^3 - 1'],
    ['(x - 2)^2 + 3', Y, '(x + 2)^2 + 3'],
    ['sin(x)', X, '-sin(x)'],
    ['sin(x)', Y, 'sin(-x)'],
    ['sqrt(x)', Y, 'sqrt(-x)'],
    ['|x - 1|', X, '-|x - 1|'],
  ] as const)('%s, %j → %s', (ifade, donusum, beklenen) => {
    expect(ifadesi(ifade, donusum)).toBe(beklenen);
  });

  it.each([
    ['x^2', '(x - 2)^2 + 3'],
    ['2x + 1', '2x'],
    ['x^2 - 4x', 'x^2 - 8x + 15'],
    ['(x - 2)^2 + 3', '(x - 4)^2 + 6'],
    ['(x + 2)^2', 'x^2 + 3'],
    ['sin(x)', 'sin(x - 2) + 3'],
    ['2^x', '2^(x - 2) + 3'],
    ['1/x', '1/(x - 2) + 3'],
    ['sqrt(x + 2)', 'sqrt(x) + 3'],
    ['5', '8'],
  ])('(2; 3) ötelemesi: %s → %s', (ifade, beklenen) => {
    expect(ifadesi(ifade, OTELE, UV)).toBe(beklenen);
  });

  it('sürgülü ifade harfleriyle kalır', () => {
    const a = { ...ortak, id: 's', type: 'slider', label: 'a', variableName: 'a', min: -5, max: 5, step: 1, value: 2 } as SliderObject;
    expect(ifadesi('a*x^2 + 1', X, [a])).toBe('-a*x^2 - 1');
    expect(ifadesi('a*x^2', OTELE, [a, ...UV])).toBe('a*(x - 2)^2 + 3');
  });

  it('doğrunun görüntüsü her aynada doğrudur; düşey olursa eğri nesnesidir', () => {
    expect(ifadesi('2x + 1', YX)).toBe('0.5x - 0.5');
    expect(ifadesi('x', { tur: 'dondur', merkez: { x: 0, y: 0 }, derece: 45 })).toBe('curve');
    expect(ifadesi('3', { tur: 'dondur', merkez: { x: 0, y: 0 }, derece: 180 })).toBe('-3');
    expect(ifadesi('0', { tur: 'dondur', merkez: { x: 0, y: 0 }, derece: 45 })).toBe('x');
  });

  it('görüntü sıradaki adı ve başka bir rengi alır; kaynak yerinde kalır', () => {
    const { nesne, nesneler, ileti } = goruntu([fn('f', 'x^2')], X);
    expect(nesne.label).toBe('g(x) = -x^2');
    expect(nesne.color).not.toBe('#2563eb');
    expect((nesneler[0] as FunctionObject).expression).toBe('x^2');
    expect(ileti).toContain('f fonksiyonu x eksenine göre yansıtıldı: g(x) = -x^2');
    // Aynısı ikinci kez istenince yenisi eklenmez
    expect(nesneyeGoreGoruntu(nesneler, ['f'], X).zatenVardi).toBe(true);
  });

  it('tanım aralığı da taşınır: y eksenine göre yansımada uçlar yer değiştirir', () => {
    const { nesne } = goruntu([fn('f', 'x^2', { tanimAraligi: { alt: '1', ust: '3', ustKapali: false } })], Y);
    expect((nesne as FunctionObject).tanimAraligi).toEqual({ alt: '-3', ust: '-1', altKapali: false });
  });

  it('yazılan ifade gerçekten dönüşmüş grafiktir (tutmayan yazım kabul edilmez)', () => {
    expect(donusmusIfade('tanımsız(x', { a: 1, e: 2, d: 1, f: 0 }, {})).toBeNull();
    expect(donusmusIfade('x*(x - 1)', { a: -1, e: 4, d: 2, f: 1 }, {})).not.toBeNull();
    expect(donusmusIfade('e^x', { a: 1, e: 1, d: 1, f: 0 }, {})).toBe('e^(x - 1)');
  });
});

describe('fonksiyon grafiğinin görüntüsü: eğri', () => {
  it('y = x doğrusuna göre yansıyan parabol x = y² eğrisidir', () => {
    const { nesne, nesneler } = goruntu([fn('f', 'x^2')], YX);
    expect(nesne.type).toBe('curve');
    expect(nesne.label).toBe('c');
    expect(egriGoruntusuYazimi(nesne as CurveObject, nesneler, {})).toEqual({ denklem: 'y^2' });
    const noktalar = goruntuParcalari(nesne as CurveObject, nesneler, {}, { minX: -10, maxX: 10, minY: -10, maxY: 10 }, 400).flat();
    expect(noktalar.length).toBeGreaterThan(100);
    for (const p of noktalar.filter((q) => Math.abs(q.x) < 9)) expect(p.x).toBeCloseTo(p.y ** 2, 6);
  });

  it('30° dönmüş parabol: her nokta kaynağın dönmüş noktasıdır', () => {
    const { nesne, nesneler } = goruntu([fn('f', 'x^2')], { tur: 'dondur', merkez: { x: 0, y: 0 }, derece: 30 });
    expect(egriGoruntusuYazimi(nesne as CurveObject, nesneler, {})).toEqual({ aciklama: 'f(x) grafiğinin dönmüş hâli' });
    const c = Math.cos(Math.PI / 6), s = Math.sin(Math.PI / 6);
    for (const p of goruntuParcalari(nesne as CurveObject, nesneler, {}, { minX: -5, maxX: 5, minY: -5, maxY: 5 }, 300).flat()) {
      const x = p.x * c + p.y * s, y = -p.x * s + p.y * c;
      if (Math.abs(p.x) < 5 && Math.abs(p.y) < 5) expect(y).toBeCloseTo(x * x, 6);
    }
  });

  it('iki kez yansıyan grafik yeniden fonksiyondur', () => {
    const bir = goruntu([fn('f', 'x^2')], YX);
    const iki = goruntu(bir.nesneler, YX, bir.nesne.id);
    expect(iki.nesne.type).toBe('function');
    expect((iki.nesne as FunctionObject).expression).toBe('x^2');
  });
});

describe('fonksiyon grafiğinin görüntüsü: canlı bağ', () => {
  it('vektörün ucu sürüklenince ve kaynağın formülü değişince görüntü yenilenir', () => {
    const { nesneler, nesne } = goruntu([fn('f', 'x^2'), ...UV], OTELE);
    const tasinan = coz(nesneler.map((o) => (o.id === 'V' ? { ...o, x: -1, y: 0 } as MathObject : o)));
    expect((tasinan.find((o) => o.id === nesne.id) as FunctionObject).label).toBe('g(x) = (x + 1)^2');
    const degisen = coz(tasinan.map((o) => (o.id === 'f' ? fn('f', '2x') : o)));
    expect((degisen.find((o) => o.id === nesne.id) as FunctionObject).expression).toBe('2x + 2');
    expect(coz(degisen)).toEqual(degisen);
    expect(grafikGoruntuleriniGuncelle(degisen)).toBe(degisen);
  });

  it('ayna doğrusu eğilince görüntü eğriye, yatay olunca yeniden fonksiyona döner (kimlik aynı)', () => {
    const { nesneler, nesne } = goruntu([fn('f', 'x^2'), pt('P', 0, 1), pt('Q', 4, 1)], { tur: 'yansitDogru', noktaIds: ['P', 'Q'] });
    expect((nesne as FunctionObject).expression).toBe('-x^2 + 2');
    const egik = coz(nesneler.map((o) => (o.id === 'Q' ? { ...o, y: 3 } as MathObject : o)));
    expect(egik.find((o) => o.id === nesne.id)!.type).toBe('curve');
    const yatay = coz(egik.map((o) => (o.id === 'Q' ? { ...o, y: 1 } as MathObject : o)));
    expect((yatay.find((o) => o.id === nesne.id) as FunctionObject).label).toBe('g(x) = -x^2 + 2');
  });

  it('görüntünün formülü elle değiştirilince bağ çözülür', () => {
    const { nesneler, nesne } = goruntu([fn('f', 'x^2'), ...UV], OTELE);
    const elle = coz(nesneler.map((o) => (o.id === nesne.id ? { ...o, expression: 'x + 1' } as MathObject : o)));
    expect((elle.find((o) => o.id === nesne.id) as FunctionObject).goruntu).toBeUndefined();
  });

  it('kaynak ya da vektör silinince görüntü de silinir; iki bağımlılık listesi aynıdır', () => {
    const { nesneler, nesne } = goruntu([fn('f', 'x^2'), ...UV], OTELE);
    expect(objectDependencies(nesne)).toEqual(['f', 'U', 'V']);
    expect(bagimliliklar(nesne)).toEqual(objectDependencies(nesne));
    expect(collectDependentIds(nesneler, ['f']).has(nesne.id)).toBe(true);
    expect(collectDependentIds(nesneler, ['V']).has(nesne.id)).toBe(true);
  });

  it('kaydedilip yeniden açılır', () => {
    const bir = goruntu([fn('f', 'x^2'), ...UV], OTELE);
    const iki = goruntu(bir.nesneler, YX);
    expect(validateProjectObjects(JSON.parse(JSON.stringify(iki.nesneler)))).toEqual(JSON.parse(JSON.stringify(iki.nesneler)));
  });

  it('sürgüye bağlı döner; sürgü silinince son hâlinde kalır', () => {
    const sonuc = surguluDonusumGoruntusu([fn('f', 'x')], ['f'], { tur: 'dondur', merkez: { x: 0, y: 0 }, aci: { ad: 'α', value: 45 } });
    const id = sonuc.goruntuIds[0], surgu = sonuc.surguIds[0];
    const cevrilen = coz(sonuc.nesneler.map((o) => (o.id === surgu ? { ...o, value: 90 } as MathObject : o)));
    expect((cevrilen.find((o) => o.id === id) as FunctionObject).expression).toBe('-x');
    const ayrik = coz(detachSliderBindings(cevrilen, [surgu]).filter((o) => o.id !== surgu));
    const kalan = ayrik.find((o) => o.id === id) as FunctionObject;
    expect(kalan.expression).toBe('-x');
    expect(objectDependencies(kalan)).toEqual(['f']);
  });
});

describe('doğrusal fonksiyon ayna olur', () => {
  it('yalnız doğrusal grafik aynadır', () => {
    expect(dogruKatsayilari('2x + 1', {})).toEqual({ m: 2, n: 1 });
    expect(dogruKatsayilari('3', {})).toEqual({ m: 0, n: 3 });
    expect(dogruKatsayilari('x^2', {})).toBeNull();
    expect(fonksiyonDogrusu([fn('f', 'x + 1')], 'f')).toEqual([{ x: 0, y: 1 }, { x: 1, y: 2 }]);
  });

  it('nokta doğrusal fonksiyona göre yansır; formül değişince görüntü de değişir', () => {
    const s = nesneyeGoreGoruntu([pt('A', 3, 1), fn('f', 'x')], ['A'], { tur: 'yansitFonksiyon', fonksiyonId: 'f' });
    const g = () => s.nesneler.find((o) => o.id === s.goruntuIds[0]) as PointObject;
    expect([g().x, g().y]).toEqual([1, 3]);
    const y = coz(s.nesneler.map((o) => (o.id === 'f' ? fn('f', '0') : o))).find((o) => o.id === s.goruntuIds[0]) as PointObject;
    expect([y.x, y.y]).toEqual([3, -1]);
    // Doğrusal olmaktan çıkınca nokta yerinde bekler
    const bekleyen = coz(s.nesneler.map((o) => (o.id === 'f' ? fn('f', 'x^2') : o))).find((o) => o.id === s.goruntuIds[0]) as PointObject;
    expect([bekleyen.x, bekleyen.y]).toEqual([1, 3]);
  });

  it('fonksiyon fonksiyona göre yansır; kendisine ya da parabole göre yansımaz', () => {
    const sahne = [fn('f', 'x^2'), fn('g', '1')];
    expect((goruntu(sahne, { tur: 'yansitFonksiyon', fonksiyonId: 'g' }).nesne as FunctionObject).expression).toBe('-x^2 + 2');
    expect(() => goruntu(sahne, { tur: 'yansitFonksiyon', fonksiyonId: 'f' })).toThrow('kendisine göre');
    expect(() => goruntu(sahne, { tur: 'yansitFonksiyon', fonksiyonId: 'f' }, 'g')).toThrow('doğrusal');
  });
});
