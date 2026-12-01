import { describe, expect, it } from 'vitest';
import type { MathObject, PointObject, SliderObject, TextObject } from '@/types/math';
import { constructionDependencies, resolveCommandBindings } from '../commandBindings';
import { validateProjectObjects } from '../projectFile';
import { baglariYonlendir, bozukMu } from '../noktaBirlestir';
import { bagimliZleriHesapla } from '../zEkseni';
import { detachSliderBindings, sliderIsBound } from '../sliderBindings';
import { sliderDisplay } from '../sliderDisplay';
import { copyObjects, pasteObjects } from '../objectClipboard';

/*
 * Sürgülü kurulumlar (TEGM, Aralık 2026): polar ve asaVertex köşeleri; kaydırıcılı rotate (sliderSign), translate
 * (xSliderId / ySliderId / lengthSliderId) ve dilate (sliderId); K-K-K üçgeninin eşitsizliği bozan değerde reddedilmemesi;
 * canlı ilişki yazısının çözümde güncellenmesi. Kurulumun dokunduğu her yer: dosya doğrulama, nokta birleştirme,
 * 3B z, kaydırıcı silme, pano, kaydırıcı adı.
 */

const base = { showLabel: true, color: '#2563eb', visible: true, createdAt: 0 };
const pt = (id: string, x: number, y: number, construction?: PointObject['construction'], extra: Partial<PointObject> = {}): PointObject =>
  ({ ...base, id, type: 'point', label: id, x, y, isIndependent: !construction, ...(construction ? { construction } : {}), ...extra });
const sl = (id: string, value: number, min = -360, max = 360): SliderObject =>
  ({ ...base, id, type: 'slider', label: id, variableName: id, value, min, max, step: 0.1 });
const get = (objects: MathObject[], id: string) => objects.find(o => o.id === id) as PointObject;
const set = (objects: MathObject[], id: string, value: number) => resolveCommandBindings(objects.map(o => o.id === id ? { ...o, value } as SliderObject : o));
const close = (p: { x: number; y: number }, x: number, y: number) => { expect(p.x).toBeCloseTo(x, 9); expect(p.y).toBeCloseTo(y, 9); };

/** Bütün yeni kuralları içeren sahne. */
function scene(): MathObject[] {
  return resolveCommandBindings([
    pt('A', 0, 0), pt('B', 5, 0, { kind: 'polar', anchorId: 'A', distance: 5, distanceSliderId: 'c', degrees: 0 }),
    sl('c', 5), sl('b', 4), sl('al', 60), sl('be', 50), sl('k', 2), sl('x', 3), sl('y', 2), sl('t', 10), sl('r', 90),
    pt('C', 0, 0, { kind: 'polar', anchorId: 'A', referenceId: 'B', distance: 4, distanceSliderId: 'b', degrees: 60, angleSliderId: 'al' }),
    pt('E', 0, 0, { kind: 'asaVertex', firstId: 'A', secondId: 'B', firstDegrees: 60, firstSliderId: 'al', secondDegrees: 50, secondSliderId: 'be', orientation: 1 }),
    pt('O', 1, 1), pt('P', 3, 2),
    pt('K', 0, 0, { kind: 'dilate', sourceId: 'P', centerId: 'O', factor: 2, sliderId: 'k' }),
    pt('T', 0, 0, { kind: 'translate', sourceId: 'P', vector: { x: 1, y: -1 }, xSliderId: 'x', ySliderId: 'y' }),
    pt('L', 0, 0, { kind: 'translate', sourceId: 'P', vectorPointIds: ['A', 'B'], lengthSliderId: 't' }),
    pt('R', 0, 0, { kind: 'rotate', sourceId: 'P', centerId: 'O', degrees: -90, sliderId: 'r', sliderVariableName: 'r', sliderSign: -1 }),
    { ...base, id: 'poly', type: 'polygon', label: 'ABC', pointIds: ['A', 'B', 'C'] },
    { ...base, id: 'yazi', type: 'text', label: 'yazi', text: '…', x: 0, y: -2, canliIliski: { tur: 'kosinusTeoremi', pointIds: ['A', 'B', 'C'] } },
  ]);
}

describe('çözüm: kutupsal ve A-K-A köşeleri', () => {
  it('kutupsal nokta uzaklığı ve açıyı kaydırıcıdan, doğrultuyu referanstan alır', () => {
    const s = scene();
    close(get(s, 'B'), 5, 0);
    close(get(s, 'C'), 2, 2 * Math.sqrt(3));
    const dik = set(s, 'al', 90);
    close(get(dik, 'C'), 0, 4);
    const uzun = set(set(s, 'c', 8), 'b', 2);
    close(get(uzun, 'B'), 8, 0);
    close(get(uzun, 'C'), 1, Math.sqrt(3));
    // Referans köşeyi döndürünce açı ona göre ölçülür
    const donmus = resolveCommandBindings(s.map(o => o.id === 'A' ? o : o.id === 'B' ? { ...o, construction: { kind: 'polar', anchorId: 'A', distance: 5, degrees: 90 } } as PointObject : o));
    close(get(donmus, 'B'), 0, 5);
    close(get(donmus, 'C'), -2 * Math.sqrt(3), 2);
  });

  it('sayıyla kurulmuş kutupsal nokta ve ters yön', () => {
    const s = resolveCommandBindings([pt('A', 1, 1), pt('P', 0, 0, { kind: 'polar', anchorId: 'A', distance: 2, degrees: 90 }), pt('Q', 0, 0, { kind: 'polar', anchorId: 'A', distance: 2, degrees: 90, orientation: -1 })]);
    close(get(s, 'P'), 1, 3);
    close(get(s, 'Q'), 1, -1);
  });

  it('eksi uzaklıkta ve çakışan referansta nokta son konumunda bekler; kaydırıcı yoksa açıklayıcı hata', () => {
    const s = scene();
    const eksi = set(s, 'b', -1);
    expect(get(eksi, 'C')).toEqual(get(s, 'C'));
    const cakisik = set(s, 'c', 0);
    expect(get(cakisik, 'B').x).toBeCloseTo(0, 12);
    expect(get(cakisik, 'C')).toEqual(get(s, 'C'));
    expect(() => resolveCommandBindings(s.filter(o => o.id !== 'b'))).toThrow('Uzunluk kaydırıcısı bulunamadı');
  });

  it('A-K-A köşesi iki açıdan kurulur; toplam 180°\'ye ulaşınca son geçerli konumda bekler', () => {
    const s = scene();
    const E = get(s, 'E');
    const r = Math.PI / 180;
    const ac = 5 * Math.sin(50 * r) / Math.sin(110 * r);
    close(E, ac * Math.cos(60 * r), ac * Math.sin(60 * r));
    const bozuk = set(s, 'al', 130);
    expect(get(bozuk, 'E')).toEqual(E);
    const geri = set(bozuk, 'al', 60);
    close(get(geri, 'E'), E.x, E.y);
  });
});

describe('çözüm: sürgülü dönüşümler', () => {
  it('homotete oranı kaydırıcıdan okunur (eksi ve sıfır dahil)', () => {
    const s = scene();
    close(get(s, 'K'), 5, 3);
    close(get(set(s, 'k', -1), 'K'), -1, 0);
    close(get(set(s, 'k', 0), 'K'), 1, 1);
    close(get(set(s, 'k', 0.5), 'K'), 2, 1.5);
  });

  it('öteleme bileşenleri katsayı × kaydırıcıdır; uzunluk kaydırıcısı doğrultuyu korur', () => {
    const s = scene();
    close(get(s, 'T'), 6, 0);
    close(get(set(s, 'x', -2), 'T'), 1, 0);
    close(get(s, 'L'), 13, 2);
    close(get(set(s, 't', 2.5), 'L'), 5.5, 2);
    // Doğrultu kaybolursa (A = B) öteleme sıfırdır
    const sifir = set(s, 'c', 0);
    close(get(sifir, 'L'), 3, 2);
  });

  it('saat yönünde sürgülü döndürme (sliderSign -1); kaydırıcı yoksa yedek açı kullanılır', () => {
    const s = scene();
    close(get(s, 'R'), 2, -1);
    close(get(set(s, 'r', 180), 'R'), -1, 0);
    const kaydiricisiz = resolveCommandBindings(s.filter(o => o.id !== 'r'));
    close(get(kaydiricisiz, 'R'), 2, -1);
  });

  it('bağımlılıklar kaydırıcıları da içerir', () => {
    const s = scene();
    expect(constructionDependencies(get(s, 'C'))).toEqual(['A', 'B', 'b', 'al']);
    expect(constructionDependencies(get(s, 'E'))).toEqual(['A', 'B', 'al', 'be']);
    expect(constructionDependencies(get(s, 'K'))).toEqual(['P', 'O', 'k']);
    expect(constructionDependencies(get(s, 'T'))).toEqual(['P', 'x', 'y']);
    expect(constructionDependencies(get(s, 'L'))).toEqual(['P', 'A', 'B', 't']);
    expect(constructionDependencies(get(s, 'R'))).toEqual(['P', 'O', 'r']);
    for (const id of ['c', 'b', 'al', 'be', 'k', 'x', 'y', 't', 'r']) expect(sliderIsBound(s, id)).toBe(true);
  });
});

describe('K-K-K üçgeni ve canlı yazı', () => {
  const kkk = () => {
    const kural = { kind: 'triangleVertex' as const, anchorId: 'A', sliderIds: ['ab', 'bc', 'ca'] as [string, string, string], rotation: 0, orientation: 1 as const };
    return resolveCommandBindings([pt('A', 0, 0), sl('ab', 6, 0.1, 20), sl('bc', 5, 0.1, 20), sl('ca', 4, 0.1, 20),
      pt('B', 0, 0, { ...kural, vertex: 1 }), pt('C', 0, 0, { ...kural, vertex: 2 }),
      { ...base, id: 'y', type: 'text', label: 'y', text: '', x: 0, y: -2, canliIliski: { tur: 'ucgenEsitsizligi', pointIds: ['A', 'B', 'C'], sliderIds: ['ab', 'bc', 'ca'] } }]);
  };

  it('eşitsizliği bozan değer reddedilmez: köşeler son geçerli konumda, yazı nedenini söyler', () => {
    const s = kkk();
    expect((s.find(o => o.id === 'y') as TextObject).text).toContain('üçgen oluşur');
    const bozuk = set(s, 'ab', 12);
    expect(get(bozuk, 'B')).toEqual(get(s, 'B'));
    expect(get(bozuk, 'C')).toEqual(get(s, 'C'));
    expect((bozuk.find(o => o.id === 'y') as TextObject).text).toBe('Üçgen eşitsizliği: |BC| + |CA| = 5 + 4 = 9 < 12 = |AB|; üçgen oluşmaz. Son geçerli üçgen gösteriliyor.');
    const dogrusal = set(s, 'ab', 9);
    expect(get(dogrusal, 'B')).toEqual(get(s, 'B'));
    const geri = set(bozuk, 'ab', 7);
    expect(Math.hypot(get(geri, 'B').x - get(geri, 'A').x, get(geri, 'B').y - get(geri, 'A').y)).toBeCloseTo(7, 9);
    expect(() => set(s, 'ab', NaN)).toThrow('sonlu');
  });

  it('serbest noktalı sahnede de canlı yazı güncellenir (kurulumsuz çözüm)', () => {
    const s = resolveCommandBindings([pt('A', 0, 0), pt('B', 3, 0), pt('C', 0, 4),
      { ...base, id: 'y', type: 'text', label: 'y', text: '', x: 0, y: -2, canliIliski: { tur: 'pisagor', pointIds: ['A', 'B', 'C'] } }]);
    expect((s.find(o => o.id === 'y') as TextObject).text).toContain('bağıntı sağlanıyor');
    const tasindi = resolveCommandBindings(s.map(o => o.id === 'C' ? { ...o, x: 1 } as PointObject : o));
    expect((tasindi.find(o => o.id === 'y') as TextObject).text).toContain('dar açılı');
  });
});

describe('kayıt, birleştirme, 3B, silme, pano, ad', () => {
  it('dosyaya yazılıp okunur ve aynı çözülür', () => {
    const s = scene();
    const okunan = validateProjectObjects(JSON.parse(JSON.stringify(s)));
    expect(okunan).toEqual(JSON.parse(JSON.stringify(s)));
    const cozulen = resolveCommandBindings(okunan);
    for (const id of ['B', 'C', 'E', 'K', 'T', 'L', 'R']) close(get(cozulen, id), get(s, id).x, get(s, id).y);
    expect((cozulen.find(o => o.id === 'yazi') as TextObject).text).toContain('Kosinüs teoremi');
  });

  it.each([
    ['polar yönü', (o: MathObject[]) => o.map(x => x.id === 'C' ? { ...x, construction: { ...(x as PointObject).construction, orientation: 2 } } : x), 'yönü geçersiz'],
    ['A-K-A yönü', (o: MathObject[]) => o.map(x => x.id === 'E' ? { ...x, construction: { ...(x as PointObject).construction, orientation: undefined } } : x), 'yönü geçersiz'],
    ['nokta olan kaydırıcı', (o: MathObject[]) => o.map(x => x.id === 'T' ? { ...x, construction: { ...(x as PointObject).construction, xSliderId: 'A' } } : x), 'kaydırıcı başvurusu geçersiz'],
    ['silinmiş kaydırıcı', (o: MathObject[]) => o.filter(x => x.id !== 'k'), 'bulunamayan nesne başvurusu'],
    ['dilate kaydırıcısı nokta', (o: MathObject[]) => o.map(x => x.id === 'K' ? { ...x, construction: { ...(x as PointObject).construction, sliderId: 'O' } } : x), 'kaydırıcı başvurusu geçersiz'],
    ['A-K-A açısı eksik', (o: MathObject[]) => o.map(x => x.id === 'E' ? { ...x, construction: { ...(x as PointObject).construction, firstDegrees: 'a' } } : x), 'firstDegrees geçersiz'],
    ['döndürme işareti', (o: MathObject[]) => o.map(x => x.id === 'R' ? { ...x, construction: { ...(x as PointObject).construction, sliderSign: 3 } } : x), 'yönü geçersiz'],
    ['canlı yazı kaydırıcıya nokta', (o: MathObject[]) => o.map(x => x.id === 'yazi' ? { ...x, canliIliski: { tur: 'pisagor', pointIds: ['A', 'B', 'k'] } } : x), 'nokta başvurusu'],
  ] as const)('bozuk kayıt reddedilir: %s', (_ad, boz, ileti) => {
    expect(() => validateProjectObjects(JSON.parse(JSON.stringify(boz(scene()))))).toThrow(ileti);
  });

  it('nokta birleştirme başvuruları yönlendirir; çöken kurulum bozuk sayılır', () => {
    const s = scene();
    const C = baglariYonlendir(get(s, 'C'), 'B', 'Z') as PointObject;
    expect(C.construction).toMatchObject({ kind: 'polar', anchorId: 'A', referenceId: 'Z', distanceSliderId: 'b' });
    const E = baglariYonlendir(get(s, 'E'), 'A', 'Z') as PointObject;
    expect(E.construction).toMatchObject({ kind: 'asaVertex', firstId: 'Z', secondId: 'B', firstSliderId: 'al' });
    const yazi = baglariYonlendir(s.find(o => o.id === 'yazi')!, 'C', 'Z') as TextObject;
    expect(yazi.canliIliski?.pointIds).toEqual(['A', 'B', 'Z']);
    expect(bozukMu(baglariYonlendir(get(s, 'C'), 'B', 'A'))).toBe(true);
    expect(bozukMu(baglariYonlendir(get(s, 'E'), 'B', 'A'))).toBe(true);
    expect(bozukMu(get(s, 'C'))).toBe(false);
  });

  it('3B yükseklik: kutupsal köşe çapasını, A-K-A köşesi kenarın ortalamasını izler; sürgülü homotete oranı kaydırıcıdan', () => {
    const s = bagimliZleriHesapla(scene().map(o => o.id === 'A' ? { ...o, z: 2 } as PointObject : o.id === 'O' ? { ...o, z: 1 } as PointObject : o.id === 'P' ? { ...o, z: 3 } as PointObject : o));
    expect(get(s, 'B').z).toBe(2);
    expect(get(s, 'C').z).toBe(2);
    expect(get(s, 'E').z).toBe(2);
    expect(get(s, 'K').z).toBeCloseTo(1 + (3 - 1) * 2, 9);
  });

  it('kaydırıcı silinince değeri sabitlenir, noktalar yerinden oynamaz', () => {
    const s = scene();
    const kaydiricilar = ['c', 'b', 'al', 'be', 'k', 'x', 't', 'r'];
    const sabit = detachSliderBindings(s, kaydiricilar).filter(o => !kaydiricilar.includes(o.id));
    const cozulen = resolveCommandBindings(sabit);
    for (const id of ['B', 'C', 'E', 'K', 'T', 'L', 'R']) close(get(cozulen, id), get(s, id).x, get(s, id).y);
    expect(get(cozulen, 'C').construction).toEqual({ kind: 'polar', anchorId: 'A', referenceId: 'B', distance: 4, degrees: 60 });
    expect(get(cozulen, 'E').construction).toEqual({ kind: 'asaVertex', firstId: 'A', secondId: 'B', firstDegrees: 60, secondDegrees: 50, orientation: 1 });
    expect(get(cozulen, 'K').construction).toEqual({ kind: 'dilate', sourceId: 'P', centerId: 'O', factor: 2 });
    // y kaydırıcısı kalır: yalnız x bileşeni sabitlenir
    expect(get(cozulen, 'T').construction).toEqual({ kind: 'translate', sourceId: 'P', vector: { x: 3, y: -1 }, ySliderId: 'y' });
    expect(get(cozulen, 'L').construction).toEqual({ kind: 'translate', sourceId: 'P', vector: { x: 10, y: 0 } });
    expect(get(cozulen, 'R').construction).toEqual({ kind: 'rotate', sourceId: 'P', centerId: 'O', degrees: -90 });
    expect(validateProjectObjects(JSON.parse(JSON.stringify(cozulen))).length).toBe(cozulen.length);
  });

  it('kaydırıcı silinince canlı yazı köşelerden ölçmeye döner', () => {
    const kural = { kind: 'triangleVertex' as const, anchorId: 'A', sliderIds: ['ab', 'bc', 'ca'] as [string, string, string], rotation: 0, orientation: 1 as const };
    const s = resolveCommandBindings([pt('A', 0, 0), sl('ab', 6), sl('bc', 5), sl('ca', 4), pt('B', 0, 0, { ...kural, vertex: 1 }), pt('C', 0, 0, { ...kural, vertex: 2 }),
      { ...base, id: 'y', type: 'text', label: 'y', text: '', x: 0, y: -2, canliIliski: { tur: 'ucgenEsitsizligi', pointIds: ['A', 'B', 'C'], sliderIds: ['ab', 'bc', 'ca'] } }]);
    const kalan = resolveCommandBindings(detachSliderBindings(s, ['ab']).filter(o => o.id !== 'ab'));
    const yazi = kalan.find(o => o.id === 'y') as TextObject;
    expect(yazi.canliIliski).toEqual({ tur: 'ucgenEsitsizligi', pointIds: ['A', 'B', 'C'] });
    expect(yazi.text).toContain('üçgen oluşur');
  });

  it('pano: şekil kaydırıcılarıyla kopyalanır, yeni kimliklere bağlanır', () => {
    const s = scene();
    const pano = copyObjects(s, ['poly']);
    const ids = new Set(pano.objects.map(o => o.id));
    for (const id of ['A', 'B', 'C', 'c', 'b', 'al']) expect(ids.has(id)).toBe(true);
    const yapisan = pasteObjects(pano, s, { x: 20, y: 20 });
    const yeni = new Map(yapisan.objects.map(o => [o.label, o]));
    const C = [...yeni.values()].find(o => o.type === 'point' && o.construction?.kind === 'polar' && 'referenceId' in o.construction && !!o.construction.referenceId) as PointObject;
    const kural = C.construction as Extract<PointObject['construction'], { kind: 'polar' }>;
    expect(yapisan.objects.some(o => o.id === kural.anchorId)).toBe(true);
    expect(yapisan.objects.some(o => o.id === kural.distanceSliderId && o.type === 'slider')).toBe(true);
    expect(yapisan.objects.some(o => o.id === kural.angleSliderId && o.type === 'slider')).toBe(true);
    expect(() => resolveCommandBindings([...s, ...yapisan.objects])).not.toThrow();
  });

  it('kaydırıcının görünen adı bağlı ölçüdür', () => {
    const s = scene();
    const ad = (id: string) => sliderDisplay(s, s.find(o => o.id === id) as SliderObject).name;
    expect(ad('c')).toContain('AB');
    expect(ad('al')).toContain('BAC');
    expect(ad('k')).toBe('Benzerlik oranı');
    expect(ad('t')).toBe('Öteleme uzunluğu');
    expect(ad('x')).toBe('Öteleme vektörünün x bileşeni');
    expect(ad('be')).toContain('ABE');
  });
});
