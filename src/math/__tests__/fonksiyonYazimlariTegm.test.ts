import { afterEach, describe, expect, it } from 'vitest';
import type { MathObject } from '@/types/math';
import { compileMathExpression, extractVariableNames, setUserFunctions, splitCoefficientX, validateMathExpression } from '@/math/parser';
import { FONKSIYON_RENK_SIRASI, katsayilariAc, nextFunctionColor } from '@/math/functionNames';
import { NESNE_RENGI } from '@/utils/nesneRenkleri';
import { ifadeYazimi } from '@/math/fonksiyonYazimi';
import { runCommand } from '@/math/commands/engine';

/*
 * TEGM geri bildirimi (Kasım 2026), "Desteklenen Fonksiyon Türleri": parametreli, mutlak değerli ve derece gösterimli;
 * karesel, karekök, rasyonel, üstel, logaritmik, polinom ve trigonometrik (sin, cos, tan, cot, arcsin, arccos, arctan,
 * arccot) fonksiyonlar yazılabilmeli. Sürgü örnekleri: f(x) = a·x² + b·x + c, f(x) = a·sin(b·x + c) + d, y = mx + n.
 */

const deger = (ifade: string, x = 0, kapsam: Record<string, number> = {}) => {
  const f = compileMathExpression(ifade);
  if (!f) throw new Error(`${ifade} ayrıştırılamadı: ${(validateMathExpression(ifade) as { error?: string }).error}`);
  return f(x, kapsam);
};

afterEach(() => setUserFunctions([]));

describe('ters trigonometri: ders kitabı adları', () => {
  it.each([
    ['arcsin(1)', Math.PI / 2], ['arccos(0)', Math.PI / 2], ['arctan(1)', Math.PI / 4],
    ['arccot(1)', Math.PI / 4], ['arccot(-1)', (3 * Math.PI) / 4], ['arccot(0)', Math.PI / 2], ['acot(1)', Math.PI / 4],
  ])('%s', (ifade, beklenen) => {
    expect(deger(ifade)).toBeCloseTo(beklenen, 12);
  });

  it('arccot değer kümesi (0, π) ve 0 çevresinde sürekli; arctan tektir', () => {
    for (const x of [-1e6, -10, -1e-9, 0, 1e-9, 10, 1e6]) {
      const y = deger('arccot(x)', x);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(Math.PI);
    }
    expect(Math.abs(deger('arccot(x)', 1e-9) - deger('arccot(x)', -1e-9))).toBeLessThan(1e-8);
    expect(deger('arctan(x)', -2)).toBeCloseTo(-deger('arctan(x)', 2), 12);
  });

  it('asin(…) eskisi gibi arcsin kalır (kayıtlı çizimler bozulmaz)', () => {
    expect(deger('asin(1)')).toBeCloseTo(Math.PI / 2, 12);
    expect(deger('acos(x)', 1)).toBe(0);
  });
});

describe('öbür trigonometrik adlar ve derece işareti', () => {
  it.each([
    ['sec(0)', 1], ['csc(pi/2)', 1], ['cosec(pi/2)', 1], ['tg(pi/4)', 1], ['ctg(pi/4)', 1], ['cotg(pi/4)', 1],
    ['sin(30°)', 0.5], ['cos(60°)', 0.5], ['tan(45°)', 1], ['sin(30º)', 0.5], ['sind(30)', 0.5],
  ])('%s = %s', (ifade, beklenen) => {
    expect(deger(ifade)).toBeCloseTo(beklenen, 12);
  });

  it('x° ve (a + b)° dereceyi radyana çevirir; 180° = π', () => {
    expect(deger('180°')).toBeCloseTo(Math.PI, 12);
    expect(deger('cos(x°)', 60)).toBeCloseTo(0.5, 12);
    expect(deger('sin((a + b)°)', 0, { a: 20, b: 10 })).toBeCloseTo(0.5, 12);
  });

  it('sec ve csc tanımsız noktalarda NaN (dikey asimptot)', () => {
    expect(deger('sec(x)', Math.PI / 2)).toBeNaN();
    expect(deger('csc(x)', 0)).toBeNaN();
  });

  it('parantezsiz "tg" ve "lg" eskisi gibi değişkendir (bu adlı kaydırıcısı olan çizimler)', () => {
    expect(extractVariableNames('tg*x + lg')).toEqual(expect.arrayContaining(['tg', 'lg']));
    // extractVariableNames yalnız kaydırıcı adlarını verir (x sayılmaz)
    expect(extractVariableNames('tg(x) + lg(x)')).toEqual([]);
  });
});

describe('logaritma, kök, işaret', () => {
  it.each([
    ['log_2(8)', 3], ['log2(8)', 3], ['log₂(8)', 3], ['log(2; 8)', 3], ['log(100)', 2], ['lg(1000)', 3],
    ['log_10(1000)', 3], ['log_3(81)', 4], ['ln(e)', 1], ['log_0,5(4)', -2],
    ['∛27', 3], ['∛(-8)', -2], ['√16', 4], ['sgn(-3)', -1], ['sgn(0)', 0], ['sign(5)', 1],
  ])('%s = %s', (ifade, beklenen) => {
    expect(deger(ifade)).toBeCloseTo(beklenen, 12);
  });

  it('log_a(x): taban bir kaydırıcı olabilir; geçersiz taban NaN', () => {
    expect(deger('log_a(x)', 9, { a: 3 })).toBeCloseTo(2, 12);
    expect(extractVariableNames('log_a(x)')).toEqual(['a']);
    expect(deger('log_1(5)')).toBeNaN();
    expect(deger('log(2; x)', -1)).toBeNaN();
  });
});

describe('Yunan harfleri ve çarpma noktası', () => {
  it('α, β, θ kaydırıcı adı olarak ifadede kullanılır (Açı kaydırıcısı)', () => {
    expect(deger('sin(α)', 0, { α: Math.PI / 2 })).toBeCloseTo(1, 12);
    expect(extractVariableNames('α*x + β').sort()).toEqual(['α', 'β']);
    expect(validateMathExpression('cos(θ) + φ').ok).toBe(true);
  });

  it('a·x, a⋅x, a∙x çarpımdır', () => {
    const k = { a: 1, b: 2, c: 3, d: 1 };
    expect(deger('a·x^2 + b·x + c', 2, k)).toBe(11);
    expect(deger('a⋅sin(b⋅x + c) + d', 0, { ...k, c: 0 })).toBeCloseTo(1, 12);
    expect(deger('2∙x', 3)).toBe(6);
  });
});

describe('katsayı yazımı: "ax² + bx + c", "mx + n"', () => {
  it.each([
    ['ax^2+bx+c', 'a*x^2+b*x+c', ['a', 'b', 'c']],
    ['mx+n', 'm*x+n', ['m', 'n']],
    ['a sin(bx+c)+d', 'a sin(b*x+c)+d', ['a', 'b', 'c', 'd']],
    ['αx+β', 'α*x+β', ['α', 'β']],
  ])('%s → %s', (yazilan, beklenen, kaydiricilar) => {
    const acik = splitCoefficientX(yazilan);
    expect(acik).toBe(beklenen);
    expect(extractVariableNames(acik).filter((v) => v !== 'x').sort()).toEqual([...kaydiricilar].sort());
  });

  it('fonksiyon adları ve uzun adlar bölünmez; sahnedeki "ax" kaydırıcısı korunur', () => {
    for (const e of ['max(x, 1)', 'exp(x)', 'asin(x)', '2x + 1', 'x^2']) expect(splitCoefficientX(e)).toBe(e);
    expect(splitCoefficientX('ax + 1', ['ax'])).toBe('ax + 1');
    const sahne = [{ id: 's', type: 'slider', label: 'ax', variableName: 'ax', min: 0, max: 1, step: 1, value: 1, color: '#000', visible: true, createdAt: 0, showLabel: true }] as unknown as MathObject[];
    expect(katsayilariAc('ax + bx', sahne)).toBe('ax + b*x');
  });

  it('yazılı komut "f(x) = ax^2 + bx + c" a, b, c kaydırıcıları açar (eskisiyle aynı)', () => {
    const r = runCommand('f(x) = ax^2 + bx + c', []);
    if (!r.ok) throw new Error(r.message);
    const adlar = r.objects.filter((o) => o.type === 'slider').map((o) => (o as { variableName: string }).variableName).sort();
    expect(adlar).toEqual(['a', 'b', 'c']);
  });
});

describe('eski yazımların anlamı değişmez', () => {
  it.each([
    ['2x^2+3x-1', 1, 4], ['x(x+1)', 2, 6], ['2pi x', 1, 2 * Math.PI], ['2πx', 1, 2 * Math.PI], ['0,5x', 4, 2],
    ['|x-2|', 0, 2], ['sqrt(x)', 9, 3], ['√x', 9, 3], ['(x^2-1)/(x-1)', 3, 4], ['e^x', 0, 1], ['max(0,5; x)', 0, 0.5],
  ])('%s (x = %s) = %s', (ifade, x, beklenen) => {
    expect(deger(ifade, x)).toBeCloseTo(beklenen, 12);
  });
});

describe('okunur yazım (Nesneler, Cebir, tuval etiketi)', () => {
  it.each([
    ['asin(x)', 'arcsin(x)'], ['acot(x) + 1', 'arccot(x) + 1'], ['log_2(x)', 'log₂(x)'], ['log2(x - 1)', 'log₂(x − 1)'],
    ['tg(x)', 'tan(x)'], ['α*x + β', 'αx + β'], ['a*x^2 + b*x + c', 'ax² + bx + c'], ['log(2; x)', 'log(2; x)'],
  ])('%s → %s', (ifade, beklenen) => {
    expect(ifadeYazimi(ifade)).toBe(beklenen);
  });
});

describe('her yeni fonksiyon ayrı renk alır', () => {
  it('yazılı komutla art arda çizilen fonksiyonların renkleri farklı; ilki eskisi gibi mavi', () => {
    let sahne: MathObject[] = [];
    for (const komut of ['f(x) = x^2', 'g(x) = 2x + 1', 'h(x) = sin(x)']) {
      const r = runCommand(komut, sahne);
      if (!r.ok) throw new Error(r.message);
      sahne = r.objects;
    }
    const renkler = sahne.filter((o) => o.type === 'function').map((o) => (o as { color: string }).color);
    expect(renkler[0]).toBe(FONKSIYON_RENK_SIRASI[0]);
    expect(new Set(renkler).size).toBe(3);
  });

  it('silinen fonksiyonun rengi yeniden kullanılır; bütün renkler doluysa sıra başa döner', () => {
    const fn = (color: string) => ({ id: color, type: 'function', label: '', expression: 'x', color, visible: true, createdAt: 0, showLabel: true }) as unknown as MathObject;
    expect(nextFunctionColor([fn(FONKSIYON_RENK_SIRASI[1])])).toBe(FONKSIYON_RENK_SIRASI[0]);
    expect(nextFunctionColor(FONKSIYON_RENK_SIRASI.map(fn))).toBe(FONKSIYON_RENK_SIRASI[0]);
    expect(FONKSIYON_RENK_SIRASI).not.toContain(NESNE_RENGI.camgobegi);
  });
});
