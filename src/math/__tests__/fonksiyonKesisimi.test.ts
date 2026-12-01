import { describe, expect, it } from 'vitest';
import type { FunctionObject, MathObject } from '@/types/math';
import { EN_COK_KESISIM, fonksiyonKesisimleri, kesisimAraligi } from '../fonksiyonKesisimi';
import { findRoots } from '../kokBulma';
import { findRoots as komutFindRoots } from '../commands/handlers/constructions/functions';
import { kesisimMesaji, okunurAd } from '@/components/workspace/kesisimMesaji';

/*
 * TEGM geri bildirimi (Kasım 2026): Kesiştir aracı f(x) grafiklerinin eksenlerle, doğrularla ve öbür fonksiyonlarla
 * kesişimini bulamıyordu. Tuvaldeki araç artık fonksiyonKesisimleri'ni kullanır.
 */

const ARALIK: [number, number] = [-20, 20];
const yakin = (noktalar: { x: number; y: number }[], beklenen: [number, number][]) => {
  expect(noktalar).toHaveLength(beklenen.length);
  noktalar.forEach((p, i) => {
    expect(p.x).toBeCloseTo(beklenen[i][0], 6);
    expect(p.y).toBeCloseTo(beklenen[i][1], 6);
  });
};

describe('fonksiyon × eksen', () => {
  it('x² − 4 ile x ekseni: (−2; 0) ve (2; 0); y ekseni: (0; −4)', () => {
    const f = (x: number) => x * x - 4;
    yakin(fonksiyonKesisimleri(f, { tur: 'eksen', eksen: 'x' }, ARALIK).noktalar, [[-2, 0], [2, 0]]);
    yakin(fonksiyonKesisimleri(f, { tur: 'eksen', eksen: 'y' }, ARALIK).noktalar, [[0, -4]]);
  });

  it('teğet dokunan (x − 1)² tek kök verir; 1/x eksenle kesişmez (asimptot sahte kök değildir)', () => {
    yakin(fonksiyonKesisimleri((x) => (x - 1) ** 2, { tur: 'eksen', eksen: 'x' }, ARALIK).noktalar, [[1, 0]]);
    expect(fonksiyonKesisimleri((x) => 1 / x, { tur: 'eksen', eksen: 'x' }, ARALIK).noktalar).toEqual([]);
    // 0'da tanımsız: y ekseniyle kesişim yok
    expect(fonksiyonKesisimleri((x) => 1 / x, { tur: 'eksen', eksen: 'y' }, ARALIK).noktalar).toEqual([]);
  });

  it('tan(x) asimptotlarında kök uydurmaz: yalnız kπ', () => {
    const { noktalar } = fonksiyonKesisimleri(Math.tan, { tur: 'eksen', eksen: 'x' }, [-4, 4]);
    yakin(noktalar, [[-Math.PI, 0], [0, 0], [Math.PI, 0]]);
  });

  it('çok kök varsa en çok EN_COK_KESISIM nokta ve kırpıldı bilgisi', () => {
    const sonuc = fonksiyonKesisimleri((x) => Math.sin(5 * x), { tur: 'eksen', eksen: 'x' }, [-20, 20]);
    expect(sonuc.noktalar).toHaveLength(EN_COK_KESISIM);
    expect(sonuc.kirpildi).toBe(true);
  });
});

describe('fonksiyon × doğru / fonksiyon / çember / elips', () => {
  it('x² ile y = x + 2 doğrusu: (−1; 1) ve (2; 4); dikey doğru x = 3: (3; 9)', () => {
    const f = (x: number) => x * x;
    yakin(fonksiyonKesisimleri(f, { tur: 'dogru', a: { x: 0, y: 2 }, b: { x: 1, y: 3 } }, ARALIK).noktalar, [[-1, 1], [2, 4]]);
    yakin(fonksiyonKesisimleri(f, { tur: 'dogru', a: { x: 3, y: 0 }, b: { x: 3, y: 1 } }, ARALIK).noktalar, [[3, 9]]);
  });

  it('x² ile 2x + 3 fonksiyonu: (−1; 1) ve (3; 9); sin ile cos: π/4 + kπ', () => {
    yakin(fonksiyonKesisimleri((x) => x * x, { tur: 'fonksiyon', f: (x) => 2 * x + 3 }, ARALIK).noktalar, [[-1, 1], [3, 9]]);
    const sc = fonksiyonKesisimleri(Math.sin, { tur: 'fonksiyon', f: Math.cos }, [-1, 5]).noktalar;
    yakin(sc, [[Math.PI / 4, Math.SQRT1_2], [(5 * Math.PI) / 4, -Math.SQRT1_2]]);
  });

  it('y = x ile merkezi orijin, yarıçapı √2 olan çember: (−1; −1) ve (1; 1); elipste de iki nokta', () => {
    yakin(fonksiyonKesisimleri((x) => x, { tur: 'cember', merkez: { x: 0, y: 0 }, r: Math.SQRT2 }, ARALIK).noktalar, [[-1, -1], [1, 1]]);
    yakin(fonksiyonKesisimleri(() => 0, { tur: 'elips', merkez: { x: 0, y: 0 }, rx: 3, ry: 1 }, ARALIK).noktalar, [[-3, 0], [3, 0]]);
  });

  it('kesişmeyenler boş döner; hata fırlatan ifade NaN sayılır', () => {
    expect(fonksiyonKesisimleri((x) => x * x + 1, { tur: 'eksen', eksen: 'x' }, ARALIK).noktalar).toEqual([]);
    const atar = (x: number) => { if (x > 0) throw new Error('tanımsız'); return x + 1; };
    yakin(fonksiyonKesisimleri(atar, { tur: 'eksen', eksen: 'x' }, ARALIK).noktalar, [[-1, 0]]);
  });

  it('arama aralığı görünen alanın bir genişlik sağı ve solu', () => {
    expect(kesisimAraligi({ minX: -5, maxX: 5 })).toEqual([-15, 15]);
  });

  it('kök bulma taşındı; komut motorundaki eski içe aktarma aynı işlevi verir', () => {
    expect(komutFindRoots).toBe(findRoots);
  });
});

describe('kesişim bildirimi: fonksiyon ve eksen adları', () => {
  const fn = (label: string, expression: string) => ({ id: label, type: 'function', label, expression, showLabel: true, color: '#000', visible: true, createdAt: 0 }) as FunctionObject;
  const eksen = { id: 'x', type: 'line', label: 'x ekseni', showLabel: false, point1Id: '', point2Id: '', color: '#000', visible: true, createdAt: 0 } as MathObject;

  it('"f fonksiyonu ile x ekseninin kesişim noktaları …"', () => {
    expect(okunurAd(fn('f(x) = x^2 - 4', 'x^2 - 4'))).toBe('f fonksiyonu');
    expect(okunurAd(fn('y = 2*x + 1', '2*x + 1'))).toBe('y = 2x + 1 grafiği');
    expect(okunurAd(eksen)).toBe('x ekseni');
    expect(kesisimMesaji(fn('f(x) = x^2 - 4', 'x^2 - 4'), eksen, [{ ad: 'A', x: -2, y: 0 }, { ad: 'B', x: 2, y: 0 }]))
      .toBe('f fonksiyonu ile x ekseninin kesişim noktaları A(-2; 0) ve B(2; 0).');
    expect(kesisimMesaji(eksen, fn('g(x) = x', 'x'), [{ ad: 'O', x: 0, y: 0 }])).toBe('x ekseni ile g fonksiyonunun kesişim noktası O(0; 0).');
  });
});
