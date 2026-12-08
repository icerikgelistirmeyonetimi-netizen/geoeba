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
import { MIN_ZOOM, clampZoom } from '@/math/commands/viewActions';
import { a4EkranDikdortgeni, a4Sayfalari, acilacakSayfa, belgeSayfasiGorunumu, birimMilimetresi, bosSayfaninYerine, gorunenSayfaOrani, icerigeGoreSayfa, nesneKutulari, sayfayaOdakla, yonuDegistir, type A4Sayfa } from '../a4Sayfa';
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

  it('sayfa ekrana sığsın diye uzaklaşınca kareler 1 birim kalır', () => {
    expect(visibleGridStep({ ...gorunum, zoom: 16 }).step).toBe(2);
    for (const zoom of [10, 16, 25, 44]) expect(visibleGridStep({ ...gorunum, zoom, a4Sayfa: sayfa }).step).toBe(1);
  });

  it('yakınlaşınca sıklaşır, çok uzaklaşınca seyrelir; elle verilen aralık korunur', () => {
    const adim = (zoom: number) => visibleGridStep({ ...gorunum, zoom, a4Sayfa: sayfa }).step;
    expect([100, 7, 3, 1.5, 0.5, 0.2].map(adim)).toEqual([0.5, 2, 5, 10, 20, 50]);
    // Kâğıtta da ekrandaki sayfayla aynı adım basılır
    expect(adim(belgeSayfasiGorunumu(sayfa).zoom)).toBe(1);
    expect(visibleGridStep({ ...gorunum, zoom: 16, a4Sayfa: sayfa, gridStepAuto: false, gridStep: 0.5 }).step).toBe(0.5);
  });
});

/* Kullanıcı, 7 Aralık 2026: "eskiden istediğim kadar uzaklaşabiliyordum, şimdi kısıtlı". */
describe('uzaklaşma', () => {
  it('yakınlık 5 pikselde durmaz; çok uzakta kareler 26 pikselden küçülmez', () => {
    expect(clampZoom(1)).toBe(1);
    for (const zoom of [3, 2.9, 1, 0.5, MIN_ZOOM]) expect(visibleGridStep({ ...gorunum, zoom }).step * zoom).toBeGreaterThanOrEqual(26);
    expect([2, 1, 0.5, 0.2].map((zoom) => visibleGridStep({ ...gorunum, zoom }).step)).toEqual([20, 50, 100, 200]);
  });

  it('büyük çizimin sayfası da bütünüyle görünür', () => {
    const buyuk = icerigeGoreSayfa([{ minX: -300, maxX: 300, minY: -400, maxY: 400 }]);
    const r = a4EkranDikdortgeni(buyuk, { ...gorunum, ...sayfayaOdakla(gorunum, buyuk) });
    expect(r.h).toBeLessThanOrEqual(gorunum.height);
    expect(r.w).toBeLessThanOrEqual(gorunum.width);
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

/* Kullanıcı, 8 Aralık 2026: "sayfa boşaldığında sayfa kaldırılmıyor, boş kalmaya devam ediyor". */
describe('boşalan sayfa', () => {
  const sayfa: A4Sayfa = { yon: 'dikey', x: 0, y: 29.7, genislik: 21 };
  const sayfalari = (nesneler: MathObject[], s = sayfa) => a4Sayfalari(s, nesneKutulari(nesneler)).map((h) => `${h.sutun},${h.satir}`);
  const uc = (id: string, dx: number): MathObject[] => [nk(`${id}1`, dx + 3, 10), nk(`${id}2`, dx + 8, 10), nk(`${id}3`, dx + 5, 14)];

  it('ana sayfa boşalınca dolu sayfa ana sayfa olur, yeri değişmez', () => {
    expect(bosSayfaninYerine(sayfa, [...uc('a', 0), ...uc('b', 21)])).toBeNull();
    const yeni = bosSayfaninYerine(sayfa, uc('b', 21))!;
    expect(yeni).toEqual({ ...sayfa, x: 21 });
    expect(sayfalari(uc('b', 21), yeni)).toEqual(['0,0']);
    // Geri alınca eski sayfa yine aynı yerde
    expect(sayfalari([...uc('a', 0), ...uc('b', 21)], yeni)).toEqual(['-1,0', '0,0']);
  });

  it('hiç çizim yoksa sayfa durur', () => {
    expect(bosSayfaninYerine(sayfa, [])).toBeNull();
    expect(bosSayfaninYerine(sayfa, [nk('U', 5000, 5000)])).toBeNull();
  });

  it('sayfada grafik, doğru ya da sürgü kaldıysa sayfa kalkmaz', () => {
    const dolu = (o: object) => bosSayfaninYerine(sayfa, [...uc('b', 21), { id: 'o', visible: true, label: 'o', ...o } as MathObject]) === null;
    expect(dolu({ type: 'function', expression: 'x' })).toBe(true);
    expect(dolu({ type: 'line', point1Id: 'b1', point2Id: 'b2' })).toBe(true); // yatay doğru ana sayfadan geçer
    expect(dolu({ type: 'ray', startPointId: 'b1', throughPointId: 'b2' })).toBe(false); // sağa giden ışın geçmez
    expect(dolu({ type: 'ray', startPointId: 'b2', throughPointId: 'b1' })).toBe(true);
    expect(dolu({ type: 'slider', x: 4, y: 20, length: 4 })).toBe(true);
    expect(dolu({ type: 'slider', x: 30, y: 20, length: 4 })).toBe(false);
    expect(dolu({ type: 'function', expression: 'x', visible: false })).toBe(false);
  });

  it('çizimin değmediği komşu sayfa açılmaz: çemberin köşesi, görselin üstü, eğik kenarın yanı', () => {
    const gizli = (id: string, x: number, y: number) => ({ ...nk(id, x, y), visible: false });
    const cember = [gizli('O', 18, 4), { id: 'c', type: 'circle', label: 'c', visible: true, centerPointId: 'O', fixedRadius: 4.5 } as MathObject];
    expect(sayfalari(cember)).toEqual(['0,0', '1,0', '0,1']);
    const gorsel = [{ id: 'g', type: 'image', label: 'g', visible: true, x: 10, y: 27, width: 18, height: 4 } as MathObject];
    expect(sayfalari(gorsel)).toEqual(['0,0']);
    const parca = [gizli('A', 18, 2), gizli('B', 24, -5), { id: 'p', type: 'segment', label: 'p', visible: true, startPointId: 'A', endPointId: 'B' } as MathObject];
    expect(sayfalari(parca)).not.toContain('1,0');
    // Uçları dışarıda olsa da kenarın geçtiği sayfa açılır
    const uzun = [gizli('A', 5, 10), gizli('B', 58, 10), { id: 'p', type: 'segment', label: 'p', visible: true, startPointId: 'A', endPointId: 'B' } as MathObject];
    expect(sayfalari(uzun)).toEqual(['0,0', '1,0', '2,0']);
  });

  it('sayfanın ekranda görünen oranı', () => {
    expect(gorunenSayfaOrani(sayfa, { ...gorunum, ...sayfayaOdakla(gorunum, sayfa) })).toBeCloseTo(1, 6);
    expect(gorunenSayfaOrani({ ...sayfa, x: 400 }, { ...gorunum, ...sayfayaOdakla(gorunum, sayfa) })).toBe(0);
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

  it('ana sayfadaki çizim silinince sayfa kalkar, görünüm kalan sayfaya gider; geri alınca sayfa geri gelir', () => {
    const k = calismaKur();
    k.yap((d) => d.addObjects(ucgen, 'hazır'));
    k.yap((d) => d.sayfaGorunumunuAc());
    const ana = k.d.viewport.a4Sayfa!;
    const sayfaSayisi = () => a4Sayfalari(k.d.viewport.a4Sayfa!, nesneKutulari(k.d.objects)).length;
    k.yap((d) => d.addObjects([nk('D', 0, -60), nk('E', 3, -60)], 'uzakta'));
    expect([k.d.viewport.a4Sayfa, sayfaSayisi()]).toEqual([ana, 2]);
    k.yap((d) => d.deleteObjects(['A', 'B', 'C']));
    expect(sayfaSayisi()).toBe(1);
    expect(k.d.viewport.a4Sayfa!.y).toBeCloseTo(ana.y - 2 * 29.7, 6);
    expect(gorunenSayfaOrani(k.d.viewport.a4Sayfa!, k.d.viewport)).toBeCloseTo(1, 6);
    k.yap((d) => d.undo());
    expect(sayfaSayisi()).toBe(2);
    // Her şey silinince bir sayfa kalır
    k.yap((d) => d.deleteObjects(['A', 'B', 'C', 'D', 'E']));
    expect([k.d.objects.length, sayfaSayisi()]).toEqual([0, 1]);
  });
});

it('yakalama sırasında tuvalin üstünde duran görüntü, asıl tuvalin kimlikleriyle karışmaz', () => {
  const svg = '<svg data-workspace-canvas="2d"><pattern id="p"></pattern><rect fill="url(#p)" style="fill: url(&quot;#p&quot;)"></rect><use href="#p"></use></svg>';
  expect(donukKopya(svg)).toBe('<svg><pattern id="donuk-p"></pattern><rect fill="url(#donuk-p)" style="fill: url(&quot;#donuk-p&quot;)"></rect><use href="#donuk-p"></use></svg>');
});
