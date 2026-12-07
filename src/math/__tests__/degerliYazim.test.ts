import { describe, expect, it } from 'vitest';
import { degerliFonksiyon, degerliIfade } from '../degerliYazim';
import { fonksiyonEtiketiYazimi, ifadeYazimi } from '../fonksiyonYazimi';
import { compileMathExpression } from '../parser';

const yaz = (ifade: string, kapsam: Record<string, number>) => ifadeYazimi(degerliIfade(ifade, kapsam));

describe('denklem sürgü değerleriyle yazılır (TEGM, 2 Aralık 2026)', () => {
  it.each([
    ['a*x^2 + b*x + c', { a: 2, b: 3, c: 4 }, '2x² + 3x + 4'],
    ['a*x^2 + b*x + c', { a: 1, b: 1, c: 1 }, 'x² + x + 1'],
    ['a*x^2 + b*x + c', { a: -1, b: -1, c: -1 }, '−x² − x − 1'],
    ['a*x^2 + b*x + c', { a: 2, b: -3, c: 0 }, '2x² − 3x'],
    ['a*x^2 + b*x + c', { a: 0, b: 0, c: 5 }, '5'],
    ['a*x^2 + b*x + c', { a: 0, b: 0, c: 0 }, '0'],
    ['a*x^2 + b*x + c', { a: 0, b: -2, c: 0 }, '−2x'],
    ['m*x + n', { m: 0.5, n: -1.5 }, '0,5x − 1,5'],
    ['a*x - b', { a: 3, b: -2 }, '3x + 2'],
    ['a*(x - r)^2 + k', { a: 2, r: 3, k: -1 }, '2(x − 3)² − 1'],
    ['a*(x - r)^2 + k', { a: 1, r: -3, k: 0 }, '(x + 3)²'],
    ['a*(x - r)^2 + k', { a: 2, r: 0, k: 0 }, '2x²'],
    ['a*abs(x - r) + k', { a: 2, r: 1, k: 3 }, '2|x − 1| + 3'],
    ['a*|x - r| + k', { a: 1, r: 0, k: 0 }, '|x|'],
    ['a*sqrt(x - r) + k', { a: 1, r: 2, k: 0 }, '√(x − 2)'],
    ['a/(x - r) + k', { a: 3, r: 0, k: 1 }, '3/x + 1'],
    ['a*sin(b*x + c) + d', { a: 1, b: 1, c: 0, d: 0 }, 'sin(x)'],
    ['a*sin(b*x + c) + d', { a: -2, b: 3, c: 1, d: 4 }, '−2sin(3x + 1) + 4'],
    ['a*log_2(x - r) + k', { a: 1, r: 0, k: 2 }, 'log₂(x) + 2'],
    ['x^n', { n: 3 }, 'x³'],
    ['x^n', { n: 1 }, 'x'],
    ['x^n', { n: -2 }, 'x⁻²'],
    ['2a + x', { a: 3 }, '2·3 + x'],
    ['a(x - 1)', { a: 4 }, '4(x − 1)'],
  ])('%s, %j → %s', (ifade, kapsam, beklenen) => {
    expect(yaz(ifade, kapsam as unknown as Record<string, number>)).toBe(beklenen);
  });

  it('eksi taban ayraçla yazılır; tanımsızlık taşıyan sıfır terim silinmez', () => {
    expect(degerliIfade('a^x', { a: -2 })).toBe('(-2)^x');
    expect(degerliIfade('a*ln(x) + x', { a: 0 })).toBe('0*ln(x)+x');
    expect(degerliIfade('x/a', { a: 0 })).toBe('x/0');
  });

  it('silinen sürgüden kalan ayraçlı sayı sadeleşir (kullanıcı, 7 Aralık 2026: "(1)·x² + bx + c")', () => {
    expect(yaz('(1)*x^2 + b*x + c', { b: 2, c: -3 })).toBe('x² + 2x − 3');
    // Sağ tık menüsünün başlığı: sürgü adları kalır
    expect(yaz('(1)*x^2 + b*x + c', {})).toBe('x² + bx + c');
    expect(yaz('(-2.5)*x^2 + b*x + (0)', {})).toBe('−2,5x² + bx');
    expect(yaz('x^2 + b*x + (-4)', {})).toBe('x² + bx − 4');
    expect(yaz('2(3) + x', {})).toBe('2·3 + x');
    expect(yaz('(x - 1)*(x + 2)', {})).toBe('(x − 1)(x + 2)');
  });

  it('sürgüsüz, çözümlenemeyen ya da sürgü adı geçmeyen ifade olduğu gibi kalır', () => {
    expect(degerliIfade('2*x + 1', { a: 3 })).toBe('2*x + 1');
    expect(degerliIfade('a*(x', { a: 3 })).toBe('a*(x');
    expect(degerliIfade('a*x', {})).toBe('a*x');
  });

  it('yazılan ifade saklanan ifadeyle aynı değerleri verir', () => {
    const ifadeler = ['a*x^2 + b*x + c', 'a*(x - b)^2 + c', 'a*sin(b*x + c) - b', 'a*|x - b| + c', 'x^3 - a*x^2 + b*x - c', 'a*2^x - b*x + c', '(a*x + b)*(x - c)', 'a*b*x - c'];
    for (const ifade of ifadeler) {
      for (const a of [-2, -1, 0, 1, 2.5]) for (const b of [-1, 0, 1, 3]) for (const c of [-2, 0, 1]) {
        const kapsam = { a, b, c };
        const asil = compileMathExpression(ifade)!, yazilan = compileMathExpression(degerliIfade(ifade, kapsam))!;
        expect(yazilan, `${ifade} ${JSON.stringify(kapsam)} → ${degerliIfade(ifade, kapsam)}`).toBeTruthy();
        for (const x of [-2, -0.5, 0, 1, 3]) expect(yazilan(x, {}), `${ifade} ${JSON.stringify(kapsam)} x=${x} → ${degerliIfade(ifade, kapsam)}`).toBeCloseTo(asil(x, kapsam), 6);
      }
    }
  });

  it('etiket: ad korunur, gövde değerlerle yazılır; nesne değişmez', () => {
    const fn = { label: 'g(x) = a*x^2 + b*x + c', expression: 'a*x^2 + b*x + c', tanimAraligi: { alt: '0', ust: 'b' } };
    expect(fonksiyonEtiketiYazimi(degerliFonksiyon(fn, { a: 2, b: 3, c: -1 }))).toBe('g(x) = 2x² + 3x − 1, x ∈ [0; 3]');
    expect(fn.expression).toBe('a*x^2 + b*x + c');
    expect(degerliFonksiyon(fn, { t: 1 })).toBe(fn);
  });
});
