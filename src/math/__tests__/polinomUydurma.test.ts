import { describe, expect, it } from 'vitest';
import type { FunctionObject, MathObject, PointObject } from '@/types/math';
import { compileMathExpression } from '@/math/parser';
import { runCommand } from '@/math/commands/engine';
import { baglariYonlendir } from '@/math/noktaBirlestir';
import { copyObjects, pasteObjects } from '@/math/objectClipboard';
import { validateProjectObjects } from '@/math/projectFile';
import { fitPolynomial, polynomialToExpression } from '@/math/regression';
import { noktalaraBagliMi, uydurmaBagi, uydurmalariGuncelle, uydurmayiCoz } from '@/math/polinomUydurma';

/*
 * TEGM geri bildirimi (Kasım 2026): "polinom çiz var … ancak polinom çizildikten sonra nokta oynatıldığında fonksiyon
 * güncellenmiyor, bu yapılmalı". Noktalara uydurulan fonksiyon artık noktalarına bağlıdır.
 */

const nokta = (id: string, x: number, y: number): PointObject =>
  ({ id, type: 'point', label: id.toUpperCase(), showLabel: true, x, y, color: '#000', visible: true, isIndependent: true, createdAt: 0 }) as PointObject;

function uydur(noktalar: PointObject[], derece: number, ad = 'f'): FunctionObject {
  const ifade = polynomialToExpression(fitPolynomial(noktalar, derece)!);
  return {
    id: 'fn', type: 'function', label: `${ad}(x) = ${ifade}`, showLabel: true, expression: ifade, color: '#00f', visible: true, createdAt: 0,
    uydurma: uydurmaBagi(noktalar.map((p) => p.id), derece, ifade),
  } as FunctionObject;
}

const fn = (objects: MathObject[]) => objects.find((o): o is FunctionObject => o.type === 'function')!;
/** Fonksiyonun x'teki değeri. İfadede katsayılar 4 basamağa yuvarlanır (polynomialToExpression); karşılaştırmalar 2 basamakladır. */
const deger = (f: FunctionObject, x: number) => compileMathExpression(f.expression)!(x);
const tasi = (objects: MathObject[], id: string, x: number, y: number) => objects.map((o) => (o.id === id ? { ...o, x, y } : o)) as MathObject[];
/** (-1; 1), (0; 0), (1; 1) noktalarından geçen parabolün ifadesi (y = x²), uydurmanın yazdığı biçimde */
const KARE = polynomialToExpression([0, 0, 1]);

describe('noktalara uydurulmuş polinom noktalarıyla birlikte değişir', () => {
  const A = nokta('a', -1, 1);
  const B = nokta('b', 0, 0);
  const C = nokta('c', 1, 1);
  const sahne = (): MathObject[] => [A, B, C, uydur([A, B, C], 2)];

  it('hiçbir nokta oynamadıysa aynı diziyi döndürür (boş geçmiş adımı yazılmasın)', () => {
    const s = sahne();
    expect(fn(s).expression).toBe(KARE);
    expect(uydurmalariGuncelle(s)).toBe(s);
    const bagsizSahne: MathObject[] = [A, B];
    expect(uydurmalariGuncelle(bagsizSahne)).toBe(bagsizSahne);
  });

  it('nokta taşınınca ifade yeniden uydurulur; fonksiyon yeni noktalardan geçer ve adı korunur', () => {
    const s = uydurmalariGuncelle(tasi(sahne(), 'c', 2, 6));
    const f = fn(s);
    expect(f.expression).not.toBe(KARE);
    expect(deger(f, -1)).toBeCloseTo(1, 2);
    expect(deger(f, 0)).toBeCloseTo(0, 2);
    expect(deger(f, 2)).toBeCloseTo(6, 2);
    expect(f.label).toBe(`f(x) = ${f.expression}`);
    expect(f.uydurma).toEqual({ pointIds: ['a', 'b', 'c'], derece: 2, ifade: f.expression });
    expect(noktalaraBagliMi(f)).toBe(true);
    // Diğer nesneler aynı başvuruyla kalır
    expect(s[0]).toBe(A);
  });

  it('art arda taşımalarda her seferinde güncellenir (sürükleme)', () => {
    let s = sahne();
    for (const y of [2, 3, 4, 5]) {
      s = uydurmalariGuncelle(tasi(s, 'b', 0, y));
      expect(deger(fn(s), 0)).toBeCloseTo(y, 2);
    }
  });

  it('en uygun doğru (1. derece, 4 nokta): noktalar doğrunun dışındayken de en küçük karelerle yenilenir', () => {
    const P = [nokta('p', 0, 0), nokta('q', 1, 1.2), nokta('r', 2, 1.9), nokta('s', 3, 3.1)];
    const s = uydurmalariGuncelle(tasi([...P, uydur(P, 1)], 's', 3, 9));
    const beklenen = fitPolynomial([{ x: 0, y: 0 }, { x: 1, y: 1.2 }, { x: 2, y: 1.9 }, { x: 3, y: 9 }], 1)!;
    expect(fn(s).expression).toBe(polynomialToExpression(beklenen));
  });

  it('iki nokta aynı x değerine gelirse son ifade korunur; ayrılınca uydurma sürer', () => {
    const ayniX = uydurmalariGuncelle(tasi(sahne(), 'c', 0, 5));
    expect(fn(ayniX).expression).toBe(KARE);
    expect(fn(ayniX).uydurma).toBeDefined();
    const ayrildi = uydurmalariGuncelle(tasi(ayniX, 'c', 2, 4));
    expect(deger(fn(ayrildi), 2)).toBeCloseTo(4, 2);
  });

  it('formül elle değiştirilirse bağ çözülür: noktalar kullanıcının yazdığı fonksiyonu ezmez', () => {
    const elle = sahne().map((o) => (o.type === 'function' ? { ...o, expression: 'x^3', label: 'f(x) = x^3' } : o)) as MathObject[];
    const s = uydurmalariGuncelle(elle);
    expect(fn(s).expression).toBe('x^3');
    expect(fn(s).uydurma).toBeUndefined();
    expect(noktalaraBagliMi(fn(s))).toBe(false);
    expect(fn(uydurmalariGuncelle(tasi(s, 'c', 5, 5))).expression).toBe('x^3');
  });

  it('nokta silinince: kalanlar dereceye yetiyorsa onlarla sürer, yetmiyorsa fonksiyon son hâliyle sabitlenir', () => {
    const D = nokta('d', 2, 4);
    const dort: MathObject[] = [A, B, C, D, uydur([A, B, C, D], 2)];
    const ucKaldi = uydurmalariGuncelle(dort.filter((o) => o.id !== 'd'));
    expect(fn(ucKaldi).uydurma!.pointIds).toEqual(['a', 'b', 'c']);
    expect(fn(ucKaldi).expression).toBe(KARE);

    const ikiKaldi = uydurmalariGuncelle(ucKaldi.filter((o) => o.id !== 'c'));
    expect(fn(ikiKaldi).expression).toBe(KARE);
    expect(fn(ikiKaldi).uydurma).toBeUndefined();
  });

  it('"Noktalardan ayır": bağ çözülür, sonraki taşımalar fonksiyonu değiştirmez', () => {
    const s = uydurmayiCoz(sahne(), 'fn');
    expect(fn(s).uydurma).toBeUndefined();
    expect(uydurmalariGuncelle(tasi(s, 'c', 3, 3))[3]).toBe(s[3]);
  });

  it('"y = …" etiketli ve özel adlı fonksiyonlarda etiket biçimi korunur', () => {
    const P = [nokta('p', 0, 1), nokta('q', 1, 3)];
    const y = { ...uydur(P, 1), label: 'y = 2*x + 1' } as FunctionObject;
    const s = uydurmalariGuncelle(tasi([...P, y], 'q', 1, 4));
    expect(fn(s).label).toBe(`y = ${fn(s).expression}`);
    const g = uydurmalariGuncelle(tasi([...P, uydur(P, 1, 'g')], 'q', 1, 4));
    expect(fn(g).label.startsWith('g(x) = ')).toBe(true);
  });
});

describe('bağ; birleştirme, kopyalama ve proje dosyasında korunur', () => {
  const A = nokta('a', -1, 1);
  const B = nokta('b', 0, 0);
  const C = nokta('c', 1, 1);
  const D = nokta('d', 2, 4);

  it('nokta birleşince bağdaki kimlik yönlenir ve yinelenmez', () => {
    const f = uydur([A, B, C, D], 2);
    const yonlenen = baglariYonlendir(f, 'd', 'c') as FunctionObject;
    expect(yonlenen.uydurma!.pointIds).toEqual(['a', 'b', 'c']);
    expect(baglariYonlendir({ ...f, uydurma: undefined } as FunctionObject, 'd', 'c')).toEqual({ ...f, uydurma: undefined });
  });

  it('noktalarıyla birlikte kopyalanan fonksiyon KOPYA noktalara bağlanır', () => {
    const sahne: MathObject[] = [A, B, C, uydur([A, B, C], 2)];
    const pano = copyObjects(sahne, ['a', 'b', 'c', 'fn']);
    const { objects } = pasteObjects(pano, sahne, { x: 5, y: 5 });
    const kopya = objects.find((o): o is FunctionObject => o.type === 'function')!;
    const kopyaNoktalar = objects.filter((o) => o.type === 'point').map((o) => o.id);
    expect(kopya.id).not.toBe('fn');
    expect(kopyaNoktalar).toHaveLength(3);
    expect(kopya.uydurma!.pointIds).toEqual(kopyaNoktalar);
    expect(kopya.uydurma!.pointIds).not.toContain('a');
  });

  it('proje dosyasına yazılır, geri okunur; bozuk bağ reddedilir', () => {
    const sahne: MathObject[] = [A, B, C, uydur([A, B, C], 2)];
    const metin = JSON.stringify(sahne);
    const okunan = validateProjectObjects(JSON.parse(metin));
    expect(fn(okunan).uydurma).toEqual({ pointIds: ['a', 'b', 'c'], derece: 2, ifade: KARE });
    for (const [eski, yeni] of [['"derece":2', '"derece":2.5'], ['"pointIds":["a","b","c"]', '"pointIds":["a"]'], [`"ifade":${JSON.stringify(KARE)}`, '"ifade":7']]) {
      const bozuk = metin.replace(eski, yeni);
      expect(bozuk, eski).not.toBe(metin);
      expect(() => validateProjectObjects(JSON.parse(bozuk)), eski).toThrow();
    }
  });
});

describe('yazılı komut yolu', () => {
  const basla = (): MathObject[] => {
    let s: MathObject[] = [];
    for (const komut of ['A(-1; 1) noktası oluştur', 'B(0; 0) noktası oluştur', 'C(1; 1) noktası oluştur']) {
      const r = runCommand(komut, s);
      if (!r.ok) throw new Error(r.message);
      s = r.objects;
    }
    return s;
  };

  it('"… noktalarına polinom uydur" bağlı fonksiyon üretir; "C noktasını … konumuna taşı" fonksiyonu günceller', () => {
    const uyduruldu = runCommand('A, B, C noktalarına 2. dereceden polinom uydur', basla());
    if (!uyduruldu.ok) throw new Error(uyduruldu.message);
    const f = fn(uyduruldu.objects);
    expect(f.expression).toBe(KARE);
    expect(f.uydurma?.derece).toBe(2);
    expect(f.uydurma?.pointIds).toHaveLength(3);

    const tasindi = runCommand('C noktasını (2; 6) konumuna taşı', uyduruldu.objects);
    if (!tasindi.ok) throw new Error(tasindi.message);
    const g = fn(tasindi.objects);
    expect(g.id).toBe(f.id);
    expect(deger(g, 2)).toBeCloseTo(6, 2);
    expect(deger(g, -1)).toBeCloseTo(1, 2);
    expect(g.label.startsWith('f(x) = ')).toBe(true);
  });
});
