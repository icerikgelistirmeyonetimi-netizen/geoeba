import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Kullanıcı, 7 Aralık 2026: "A4 sayfa görünümünde değilken Word / PDF indir dediğimde önizleme ızgara ayarlarını
 * değiştiriyor … sayfa görünümü A4 yaptığımdan farklı çalışıyor önizlemede". A4 düğmesi, Görünüm menüsü ve önizleme aynı
 * sayfayı açar (sayfaGorunumunuAc); ızgaranın adımı sayfada değişmez; kapatınca görünüm eski hâline döner.
 */
vi.mock('react', async (gercekModul) => {
  const gercek = await gercekModul<typeof import('react')>();
  const { kancalar } = await import('./kancaKosumu');
  return { ...gercek, ...kancalar, default: { ...gercek, ...kancalar } };
});
vi.mock('@/state/CurriculumContext', async (gercekModul) => ({
  ...(await gercekModul<typeof import('@/state/CurriculumContext')>()),
  useCurriculum: () => ({ selectedActivity: null, selectedLevel: null, selectedGrade: null, isFreeSandbox: true }),
}));
vi.mock('@/state/ThemeContext', async (gercekModul) => ({
  ...(await gercekModul<typeof import('@/state/ThemeContext')>()),
  useTheme: () => ({ theme: 'light', isDark: false, setTheme: () => {}, toggleTheme: () => {} }),
}));

import type { MathObject, PointObject, ViewportTransform } from '@/types/math';
import { visibleGridStep } from '@/math/coordinates';
import { acilacakSayfa, birimMilimetresi, icerigeGoreSayfa, yonuDegistir } from '../a4Sayfa';
import { donukKopya } from '../tuvalOrtusu';
import { tarayiciOrtamiKur } from './kancaKosumu';
import { SABIT_AN, calismaKur } from './temelCizimKosumu';

const nk = (id: string, x: number, y: number): PointObject => ({
  id, type: 'point', label: id, showLabel: true, x, y, color: '#000000', visible: true, isIndependent: true, createdAt: SABIT_AN,
});
const ucgen: MathObject[] = [nk('A', -3, -2), nk('B', 3, -2), nk('C', 0, 3)];
const gorunum = { zoom: 44, panX: 0, panY: 0, width: 920, height: 620, gridStep: 1, gridStepAuto: true } as ViewportTransform;

describe('sayfadaki ızgara', () => {
  const sayfa = icerigeGoreSayfa([{ minX: -3, maxX: 3, minY: -2, maxY: 3 }]);

  it('ekrana sığsın diye uzaklaşınca da kâğıttaki adımdadır: 1 birim', () => {
    expect(visibleGridStep({ ...gorunum, zoom: 16 }).step).toBe(2);
    for (const zoom of [10, 16, 44, 100]) expect(visibleGridStep({ ...gorunum, zoom, a4Sayfa: sayfa }).step).toBe(1);
  });

  it('çizgiler birbirine yapışacaksa seyrelir; elle verilen aralık korunur', () => {
    expect(visibleGridStep({ ...gorunum, zoom: 5, a4Sayfa: sayfa }).step).toBe(2);
    expect(visibleGridStep({ ...gorunum, zoom: 16, a4Sayfa: sayfa, gridStepAuto: false, gridStep: 0.5 }).step).toBe(0.5);
  });
});

describe('açılacak sayfa', () => {
  const ilk = acilacakSayfa(ucgen, gorunum);

  it('çizime göre kurulur; istenen yönde açılır', () => {
    expect(ilk).toMatchObject({ yon: 'dikey', genislik: 21 });
    const yatay = acilacakSayfa(ucgen, gorunum, null, 'yatay');
    expect(yatay.yon).toBe('yatay');
    expect(birimMilimetresi(yatay)).toBeCloseTo(10, 9);
  });

  it('kapatılan sayfa aynı yerinde açılır; çizim taştıysa yeniden kurulur', () => {
    const kaydirilmis = { ...ilk, x: ilk.x + 2 };
    const kapanan = { sayfa: kaydirilmis, sayfaSayisi: 1 };
    expect(acilacakSayfa(ucgen, gorunum, kapanan)).toEqual(kaydirilmis);
    expect(acilacakSayfa(ucgen, gorunum, kapanan, 'yatay')).toEqual(yonuDegistir(kaydirilmis, 'yatay'));
    const tasan = [...ucgen, nk('D', 14, 0)];
    expect(acilacakSayfa(tasan, gorunum, kapanan)).toEqual(acilacakSayfa(tasan, gorunum));
    // Çok sayfalı düzen bilerek kurulmuştu: korunur
    expect(acilacakSayfa(tasan, gorunum, { ...kapanan, sayfaSayisi: 2 })).toEqual(kaydirilmis);
    expect(acilacakSayfa([nk('U', 100, 100)], gorunum, kapanan).x).toBeCloseTo(89.5, 6);
  });
});

describe('aç ve kapat', () => {
  let ortamiGeriAl: () => void;
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(SABIT_AN);
    ortamiGeriAl = tarayiciOrtamiKur();
  });
  afterEach(() => {
    ortamiGeriAl();
    vi.useRealTimers();
  });

  it('kapatınca yakınlık, konum ve ızgara eskisi gibidir; yeniden açınca aynı sayfadır', () => {
    const k = calismaKur();
    k.yap((d) => d.addObjects(ucgen, 'hazır'));
    k.yap((d) => d.setViewport((v) => ({ ...v, zoom: 60, panX: 35, panY: -12 })));
    k.yap((d) => d.sayfaGorunumunuAc());
    const sayfa = k.d.viewport.a4Sayfa;
    expect(sayfa).toBeDefined();
    expect(k.d.viewport.zoom).toBeLessThan(60);
    expect(visibleGridStep(k.d.viewport).step).toBe(1);
    expect([k.d.viewport.showGrid, k.d.viewport.showAxes]).toEqual([true, true]);
    k.yap((d) => d.sayfaGorunumunuKapat());
    expect(k.d.viewport).toMatchObject({ zoom: 60, panX: 35, panY: -12 });
    expect(k.d.viewport.a4Sayfa).toBeUndefined();
    k.yap((d) => d.sayfaGorunumunuAc());
    expect(k.d.viewport.a4Sayfa).toEqual(sayfa);
  });

  it('açık sayfada yön değişince görünüm kaymaz; kapatınca yine sayfadan önceki görünüme dönülür', () => {
    const k = calismaKur();
    k.yap((d) => d.addObjects(ucgen, 'hazır'));
    const once = k.d.viewport.zoom;
    k.yap((d) => d.sayfaGorunumunuAc('dikey'));
    const sayfada = k.d.viewport.zoom;
    k.yap((d) => d.sayfaGorunumunuAc('yatay'));
    expect(k.d.viewport.a4Sayfa?.yon).toBe('yatay');
    expect(k.d.viewport.zoom).toBe(sayfada);
    k.yap((d) => d.sayfaGorunumunuKapat());
    expect(k.d.viewport.zoom).toBe(once);
  });
});

it('yakalama sırasında tuvalin üstünde duran görüntü, asıl tuvalin kimlikleriyle karışmaz', () => {
  const svg = '<svg data-workspace-canvas="2d"><pattern id="p"></pattern><rect fill="url(#p)" style="fill: url(&quot;#p&quot;)"></rect><use href="#p"></use></svg>';
  expect(donukKopya(svg)).toBe('<svg><pattern id="donuk-p"></pattern><rect fill="url(#donuk-p)" style="fill: url(&quot;#donuk-p&quot;)"></rect><use href="#donuk-p"></use></svg>');
});
