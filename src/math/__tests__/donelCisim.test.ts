import { describe, expect, it } from 'vitest';
import type { MathObject } from '@/types/math';
import type { DonelTanim, Solid3DObject } from '@/types/workspace3d';
import {
  bolgeOlculeri,
  cokgenUcgenle,
  donelAgi,
  donelBolgeHatasi,
  donelCapasi,
  donelCisimleriniYenile,
  donelCisimOlustur,
  donelHacmi,
  donelMeridyenleri,
  donelOlcuMetni,
  donelTamHacmi,
  donelTanimiKur,
  donelYanalAlani,
  donelYuzeyAlani,
  fonksiyonDonelHacmi,
  fonksiyonProfili,
  hacimDegerYazisi,
  piKesri,
  piYazisi,
} from '../donelCisim';
import { calculate3DSurfaceArea, calculate3DVolume, generateSolidMesh } from '../geometry3d';
import { cismiDondur, cismiOlcekle, cismiYansit, cisimMerkezi } from '../donusum3d';
import { parseProjectFile } from '../projectFile';
import { paylasimVerisiniCoz, paylasimVerisiOlustur } from '../cizimPaylasimi';

/*
 * Dönel cisim (donelCisim.ts): bölgenin x / y ekseni etrafında döndürülmesi. Hacim çokgende Pappus ile kesin (π'li),
 * fonksiyonda Simpson; ağ, canlı kaynak, dönüşümler, proje dosyası ve paylaşım bağlantısı.
 */

const tanim = (profil: { x: number; y: number }[], eksen: 'x' | 'y' = 'x', aci = 360): DonelTanim => ({ kaynak: 'cokgen', profil, eksen, aci });
const yakin = (a: number, b: number, hassasiyet = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(hassasiyet * Math.max(1, Math.abs(b)));

// Dik üçgen (0,0)-(3,0)-(0,2) x ekseni etrafında: yarıçapı 2, yüksekliği 3 olan koni → V = (1/3)·π·4·3 = 4π
const UCGEN = [{ x: 0, y: 0 }, { x: 3, y: 0 }, { x: 0, y: 2 }];
// Dikdörtgen [1, 4] × [0, 2] x ekseni etrafında: silindir r = 2, h = 3 → V = 12π, yüzey = 2πrh + 2πr² = 20π
const DIKDORTGEN = [{ x: 1, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 2 }, { x: 1, y: 2 }];

const nokta = (id: string, x: number, y: number) => ({ id, type: 'point', label: id, x, y, color: '#2563eb', visible: true, showLabel: true, createdAt: 0, isIndependent: true });
const cokgenNesneleri = (koseler: [number, number][]): MathObject[] =>
  [
    ...koseler.map(([x, y], i) => nokta(`p${i}`, x, y)),
    { id: 'cokgen-1', type: 'polygon', label: 'ABC', pointIds: koseler.map((_, i) => `p${i}`), color: '#2563eb', visible: true, showLabel: true, createdAt: 0 },
  ] as unknown as MathObject[];
const fonksiyon = (id: string, expression: string, ek: Record<string, unknown> = {}) =>
  ({ id, type: 'function', label: `f(x) = ${expression}`, expression, color: '#2563eb', visible: true, showLabel: true, createdAt: 0, ...ek }) as unknown as MathObject;
const surgu = (ad: string, value: number) =>
  ({ id: `s-${ad}`, type: 'slider', label: ad, variableName: ad, min: -5, max: 5, step: 0.5, value, color: '#7c3aed', visible: true, showLabel: true, createdAt: 0 }) as unknown as MathObject;

describe('hacim ve yüzey alanı', () => {
  it('üçgen x ekseni etrafında koni olur: V = 4π (Pappus, kesin), π katı kesir olarak yazılır', () => {
    const t = tanim(UCGEN);
    yakin(donelTamHacmi(t), 4 * Math.PI);
    expect(piKesri(donelTamHacmi(t) / Math.PI)).toEqual({ pay: 4, payda: 1 });
    expect(hacimDegerYazisi(donelTamHacmi(t), true)).toBe('4π ≈ 12,57');
    expect(donelOlcuMetni(t)).toBe('V = 4π ≈ 12,57 br³');
  });

  it('dikdörtgen silindir olur: V = 12π, yüzey alanı 2πrh + 2πr² = 20π', () => {
    const t = tanim(DIKDORTGEN);
    yakin(donelTamHacmi(t), 12 * Math.PI);
    yakin(donelYanalAlani(t), 20 * Math.PI);
    yakin(donelYuzeyAlani(t), 20 * Math.PI);
  });

  it('y ekseni etrafında: kare [1, 2] × [0, 1] halka biçimli cisim olur, V = π(2² − 1²)·1 = 3π', () => {
    yakin(donelTamHacmi(tanim([{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 1 }, { x: 1, y: 1 }], 'y')), 3 * Math.PI);
  });

  it('köşelerin sırası (saat yönü ya da tersi) sonucu değiştirmez; bölge eksenin altında da olabilir', () => {
    const ters = [...UCGEN].reverse();
    yakin(donelTamHacmi(tanim(ters)), 4 * Math.PI);
    const alt = UCGEN.map((p) => ({ x: p.x, y: -p.y }));
    yakin(donelTamHacmi(tanim(alt)), 4 * Math.PI);
    expect(donelBolgeHatasi(tanim(alt))).toBeNull();
  });

  it('θ derecelik dönme tam dönüşün θ/360’ıdır; yüzey alanına iki bölge kopyası eklenir', () => {
    const yarim = tanim(DIKDORTGEN, 'x', 180);
    yakin(donelHacmi(yarim), 6 * Math.PI);
    yakin(donelYuzeyAlani(yarim), 10 * Math.PI + 2 * 6);
    expect(donelHacmi(tanim(DIKDORTGEN, 'x', 0))).toBe(0);
    expect(donelOlcuMetni(yarim)).toBe('V = 6π ≈ 18,85 br³ (180°; tam dönüşte 12π ≈ 37,7 br³)');
    expect(donelOlcuMetni(yarim, { hacim: true, alan: true })).toContain('A ≈ 43,42 birim kare');
  });

  it('fonksiyon bölgesi: x² [0, 2]’de x ekseni etrafında π∫x⁴ = 32π/5, y ekseni etrafında 2π∫x³ = 8π (Simpson)', () => {
    yakin(fonksiyonDonelHacmi('x^2', 0, 2, 'x', {})!, (32 * Math.PI) / 5, 1e-9);
    yakin(fonksiyonDonelHacmi('x^2', 0, 2, 'y', {})!, 8 * Math.PI, 1e-9);
    yakin(fonksiyonDonelHacmi('sqrt(x)', 0, 4, 'x', {})!, 8 * Math.PI, 1e-9);
    expect(piYazisi(piKesri(32 / 5)!)).toBe('32π/5');
    // sin x [0, π]: π²/2 — π'li kesir değildir, yaklaşık yazılır
    const V = fonksiyonDonelHacmi('sin(x)', 0, Math.PI, 'x', {})!;
    yakin(V, (Math.PI * Math.PI) / 2, 1e-8);
    expect(hacimDegerYazisi(V, false)).toBe('≈ 4,93');
  });

  it('sürgülü fonksiyon kapsamla hesaplanır (a·x, a = 2 → π∫4x² [0, 3] = 36π)', () => {
    yakin(fonksiyonDonelHacmi('a*x', 0, 3, 'x', { a: 2 })!, 36 * Math.PI, 1e-9);
  });

  it('fonksiyon tanımsızsa ya da aralık geçersizse hacim ve profil yok', () => {
    expect(fonksiyonProfili('1/x', -1, 1, {})).toBeNull();
    expect(fonksiyonProfili('x^2', 2, 1, {})).toBeNull();
    expect(fonksiyonDonelHacmi('sqrt(x)', -1, 1, 'x', {})).toBeNull();
  });

  it('fonksiyon profilinin bölgesi şeritlerden: x − 1 [0, 2] ekseni keser, alan 1 (iki üçgen), moment iki yanda sıfırlanır', () => {
    const profil = fonksiyonProfili('x - 1', 0, 2, {})!;
    const o = bolgeOlculeri({ kaynak: 'fonksiyon', profil, eksen: 'x' });
    yakin(o.alan, 1, 1e-9);
    yakin(o.moment, 0, 1e-9);
    // x ekseni etrafında her dilim eksene dayanır: geçerli. Hacim π∫(x−1)² = 2π/3
    expect(donelBolgeHatasi({ kaynak: 'fonksiyon', profil, eksen: 'x' })).toBeNull();
    yakin(fonksiyonDonelHacmi('x - 1', 0, 2, 'x', {})!, (2 * Math.PI) / 3, 1e-9);
  });
});

describe('bölge denetimi', () => {
  it('çokgen dönme eksenini kesemez (eksene değebilir)', () => {
    expect(donelBolgeHatasi(tanim([{ x: 0, y: -1 }, { x: 2, y: -1 }, { x: 2, y: 1 }, { x: 0, y: 1 }]))).toMatch(/x eksenini kesiyor/);
    expect(donelBolgeHatasi(tanim([{ x: -1, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 2 }], 'y'))).toMatch(/y eksenini kesiyor/);
    expect(donelBolgeHatasi(tanim(UCGEN))).toBeNull();
  });

  it('alanı sıfır olan ya da üçten az köşeli bölge reddedilir', () => {
    expect(donelBolgeHatasi(tanim([{ x: 0, y: 1 }, { x: 1, y: 1 }]))).toMatch(/üç köşeli/);
    expect(donelBolgeHatasi(tanim([{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }]))).toMatch(/alanı sıfır/);
  });

  it('fonksiyon bölgesi y ekseni etrafında: [a, b] y eksenini kesmemeli', () => {
    const nesneler = [fonksiyon('f1', 'x^2')];
    const sonuc = donelTanimiKur(nesneler, { kaynakId: 'f1', eksen: 'y', a: -1, b: 1 }, 360);
    expect('hata' in sonuc && sonuc.hata).toMatch(/a ≥ 0 ya da b ≤ 0/);
    expect('tanim' in donelTanimiKur(nesneler, { kaynakId: 'f1', eksen: 'y', a: 0, b: 1 }, 360)).toBe(true);
  });

  it('kulak kesme içbükey çokgeni doğru üçgenler (alan korunur)', () => {
    const L = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 3 }, { x: 0, y: 3 }];
    const ucgenler = cokgenUcgenle(L);
    expect(ucgenler).toHaveLength(4);
    const alan = ucgenler.reduce((t, [a, b, c]) => t + Math.abs((L[b].x - L[a].x) * (L[c].y - L[a].y) - (L[b].y - L[a].y) * (L[c].x - L[a].x)) / 2, 0);
    yakin(alan, 6);
  });
});

describe('ağ (generateSolidMesh)', () => {
  const cisim = (t: DonelTanim) => donelCisimOlustur({ id: 'd1', name: 'Dönel Cisim 1', color: '#3b82f6', tanim: t });

  it('0°: yalnız bölge (ilk konum) vardır ve 2B bölgenin tam üstündedir (z = 0)', () => {
    const ag = generateSolidMesh(cisim(tanim(UCGEN, 'x', 0)));
    expect(ag.faces.every((f) => f.faceIndex === 1)).toBe(true);
    expect(ag.edges).toHaveLength(0);
    for (const v of ag.vertices) yakin(v.z, 0, 1e-12);
    const kumesi = new Set(ag.vertices.map((v) => `${v.x.toFixed(6)}|${v.y.toFixed(6)}`));
    for (const p of UCGEN) expect(kumesi.has(`${p.x.toFixed(6)}|${p.y.toFixed(6)}`)).toBe(true);
  });

  it('360°: yanal yüzey kapalıdır (bölge kopyası yok); her köşe eksene en çok R uzaklıkta', () => {
    const ag = generateSolidMesh(cisim(tanim(UCGEN)));
    expect(ag.faces.length).toBeGreaterThan(0);
    expect(ag.faces.every((f) => f.faceIndex === 0)).toBe(true);
    for (const v of ag.vertices) expect(Math.hypot(v.y, v.z)).toBeLessThanOrEqual(2 + 1e-9);
    // Köşelerin çizdiği çember: tabandaki (0, 2) köşesi 64 dilimlik çember
    expect(ag.edges).toHaveLength(64);
  });

  it('90°: bölge zeminden yukarı kalkar (eksenin altındaki bölge de)', () => {
    const ust = generateSolidMesh(cisim(tanim(UCGEN, 'x', 90)));
    const sonKonum = ust.faces.filter((f) => f.faceIndex === 2).flatMap((f) => f.vertexIndices.map((i) => ust.vertices[i]));
    expect(Math.max(...sonKonum.map((v) => v.z))).toBeCloseTo(2, 9);
    expect(Math.max(...sonKonum.map((v) => Math.abs(v.y)))).toBeLessThan(1e-9);
    const alt = generateSolidMesh(cisim(tanim(UCGEN.map((p) => ({ x: p.x, y: -p.y })), 'x', 90)));
    expect(Math.min(...alt.vertices.map((v) => v.z))).toBeGreaterThan(-1e-9);
    // y ekseni etrafında: x > 0 bölgesi de yukarı
    const y = generateSolidMesh(cisim(tanim([{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 1 }], 'y', 90)));
    expect(Math.min(...y.vertices.map((v) => v.z))).toBeGreaterThan(-1e-9);
  });

  it('kısmi dönmede iki bölge kopyası (ilk ve son konum) ve yaylar; meridyenler kapalı çizgidir', () => {
    const t = tanim(DIKDORTGEN, 'x', 120);
    const ag = donelAgi(t);
    expect(new Set(ag.faces.map((f) => f.faceIndex))).toEqual(new Set([0, 1, 2]));
    const m = donelMeridyenleri(t);
    expect(m).toHaveLength(2);
    expect(m[0][0]).toEqual(m[0][m[0].length - 1]);
    expect(donelMeridyenleri(tanim(DIKDORTGEN))).toHaveLength(1);
  });

  it('cisim bölgenin çapasında doğar; hacim ve yüzey alanı calculate3D* ile aynı', () => {
    const c = cisim(tanim(DIKDORTGEN, 'x', 270));
    expect(c.position).toEqual({ x: 2.5, y: 0, z: 0 });
    expect(c.dimensions).toEqual({ width: 3, height: 4, depth: 4, radius: 2 });
    yakin(calculate3DVolume(c), 9 * Math.PI);
    yakin(calculate3DSurfaceArea(c), 15 * Math.PI + 12);
  });
});

describe('dönüşümler (donusum3d)', () => {
  const c = donelCisimOlustur({ id: 'd1', name: 'D', color: '#3b82f6', tanim: { ...tanim(UCGEN), kaynakId: 'cokgen-1' } });

  it('merkez dönme ekseninin üstündeki çapadır; merkez etrafında döndürmek merkezi oynatmaz', () => {
    expect(cisimMerkezi(c)).toEqual(donelCapasi(c.donel!));
    const d = cismiDondur(c, 'z', 90);
    expect(cisimMerkezi(d)).toEqual(cisimMerkezi(c));
  });

  it('k = 2 ölçek: hacim 8 katı, eksen yerinde; 2B bağı çözülür', () => {
    const b = cismiOlcekle(c, 2);
    yakin(calculate3DVolume(b), 32 * Math.PI);
    expect(b.donel?.kaynakId).toBeUndefined();
    expect(b.position).toEqual(c.position);
  });

  it('yansıma kopyası düzleme göre ayna görüntüsüdür (ağın köşeleri aynalanır), hacim aynı', () => {
    const k = cismiYansit(c, 'yz', 5, { id: 'k' });
    const ayna = generateSolidMesh(c).vertices.map((v) => `${(10 - v.x).toFixed(5)}|${v.y.toFixed(5)}|${v.z.toFixed(5)}`);
    const kopya = new Set(generateSolidMesh(k).vertices.map((v) => `${v.x.toFixed(5)}|${v.y.toFixed(5)}|${v.z.toFixed(5)}`));
    expect(ayna.every((a) => kopya.has(a.replace(/-0\.00000/g, '0.00000')) || kopya.has(a))).toBe(true);
    yakin(calculate3DVolume(k), 4 * Math.PI);
    expect(k.donel?.kaynakId).toBeUndefined();
  });
});

describe('kaynak 2B nesne: kurulum ve canlı bağ', () => {
  it('çokgenden kurulur; köşe taşınınca bölge ve konum güncellenir, değişen yoksa aynı dizi döner', () => {
    const nesneler = cokgenNesneleri([[0, 0], [3, 0], [0, 2]]);
    const kur = donelTanimiKur(nesneler, { kaynakId: 'cokgen-1', eksen: 'x' }, 360);
    expect('tanim' in kur).toBe(true);
    const c = donelCisimOlustur({ id: 'd1', name: 'D', color: '#3b82f6', tanim: (kur as { tanim: DonelTanim }).tanim });
    const sahne = [c];
    expect(donelCisimleriniYenile(sahne, nesneler)).toBe(sahne);
    const tasindi = nesneler.map((o) => (o.id === 'p1' ? { ...o, x: 5 } : o)) as MathObject[];
    const [yeni] = donelCisimleriniYenile(sahne, tasindi);
    expect(yeni.donel!.profil[1]).toEqual({ x: 5, y: 0 });
    yakin(calculate3DVolume(yeni), (20 * Math.PI) / 3);
    // Çapa 1,5 → 2,5: cisim bölgeyle birlikte kayar
    expect(yeni.position.x).toBeCloseTo(2.5, 12);
  });

  it('köşe ekseni geçerse cisim son geçerli hâlinde kalır; kaynak silinirse cisim kalır', () => {
    const nesneler = cokgenNesneleri([[0, 0], [3, 0], [0, 2]]);
    const c = donelCisimOlustur({ id: 'd1', name: 'D', color: '#3b82f6', tanim: (donelTanimiKur(nesneler, { kaynakId: 'cokgen-1', eksen: 'x' }, 360) as { tanim: DonelTanim }).tanim });
    const sahne = [c];
    const kesen = nesneler.map((o) => (o.id === 'p1' ? { ...o, y: -1 } : o)) as MathObject[];
    expect(donelCisimleriniYenile(sahne, kesen)).toBe(sahne);
    expect(donelCisimleriniYenile(sahne, nesneler.filter((o) => o.type !== 'polygon'))).toBe(sahne);
  });

  it('fonksiyondan kurulur: varsayılan aralık [0, 2]; sürgü değişince bölge ve hacim yenilenir', () => {
    const nesneler = [surgu('a', 1), fonksiyon('f1', 'a*x')];
    const kur = donelTanimiKur(nesneler, { kaynakId: 'f1', eksen: 'x' }, 0) as { tanim: DonelTanim };
    expect(kur.tanim).toMatchObject({ kaynak: 'fonksiyon', a: 0, b: 2, ifade: 'a*x', aci: 0 });
    yakin(kur.tanim.tamHacim!, (8 * Math.PI) / 3, 1e-9);
    const c = donelCisimOlustur({ id: 'd1', name: 'D', color: '#3b82f6', tanim: kur.tanim });
    const [yeni] = donelCisimleriniYenile([c], [surgu('a', 2), nesneler[1]]);
    yakin(yeni.donel!.tamHacim!, (32 * Math.PI) / 3, 1e-9);
    expect(yeni.donel!.profil[yeni.donel!.profil.length - 2]).toEqual({ x: 2, y: 4 });
  });

  it('tanım aralığı olan fonksiyonda varsayılan aralık tanım aralığıdır; kaynak çokgen ya da fonksiyon değilse ileti', () => {
    const nesneler = [fonksiyon('f1', 'sqrt(x)', { domain: [0, 4] }), nokta('p', 1, 1) as unknown as MathObject];
    expect((donelTanimiKur(nesneler, { kaynakId: 'f1', eksen: 'x' }, 360) as { tanim: DonelTanim }).tanim).toMatchObject({ a: 0, b: 4 });
    expect(donelTanimiKur(nesneler, { kaynakId: 'p', eksen: 'x' }, 360)).toEqual({ hata: 'Dönel cisim için bir çokgen ya da fonksiyon grafiği seçin.' });
  });
});

describe('proje dosyası ve paylaşım bağlantısı', () => {
  const nesneler = cokgenNesneleri([[0, 0], [3, 0], [0, 2]]);
  const t = (donelTanimiKur(nesneler, { kaynakId: 'cokgen-1', eksen: 'x' }, 120) as { tanim: DonelTanim }).tanim;
  const cisim = donelCisimOlustur({ id: 'solid-donel-uzun-kimlik', name: 'Dönel Cisim 1', color: '#3b82f6', tanim: t });
  const baglı = {
    id: 'slider-theta', type: 'slider', label: 'θ', variableName: 'θ', min: 0, max: 360, step: 1, value: 120, sliderType: 'angle',
    color: '#7c3aed', visible: true, showLabel: true, createdAt: 0,
    cisimBagi: { cisimId: 'solid-donel-uzun-kimlik', ozellik: 'donelAci', ad: 'Dönel Cisim 1: döndürme açısı' }, cisimBagOncekiDeger: 120,
  } as unknown as MathObject;
  const proje = { version: '2.0' as const, objects: [...nesneler, baglı], solids: [cisim] };

  it('dönel cisim ve döndürme açısı bağı dosyadan aynen açılır; geçersiz tanım reddedilir', () => {
    const acilan = parseProjectFile(JSON.parse(JSON.stringify(proje)));
    expect(acilan.solids[0]).toEqual(cisim);
    expect(acilan.objects.find((o) => o.id === 'slider-theta')).toMatchObject({ cisimBagi: { ozellik: 'donelAci', cisimId: cisim.id } });
    const bozuk = (d: Record<string, unknown>) => () => parseProjectFile({ ...proje, solids: [{ ...cisim, donel: { ...t, ...d } }] });
    expect(bozuk({ aci: 400 })).toThrow(/açısı geçersiz/);
    expect(bozuk({ eksen: 'z' })).toThrow(/bölgesi geçersiz/);
    expect(bozuk({ profil: [{ x: 0, y: 0 }, { x: 1, y: 1 }] })).toThrow(/bölgesi geçersiz/);
    expect(() => parseProjectFile({ ...proje, solids: [{ ...cisim, donel: undefined }] })).toThrow(/bölgesi eksik/);
    expect(() => parseProjectFile({ ...proje, objects: [...nesneler, { ...baglı, cisimBagi: { cisimId: 'x', ozellik: 'uçmak', ad: '' } }] })).toThrow(/cisim bağı geçersiz/);
  });

  it('geçici kapalı cisim bağı dosyadan açılınca da geçici kapalı görünür (askıdaki kayıt cisme gider)', () => {
    const askida = { ...baglı, cisimBagi: { ...(baglı as unknown as { cisimBagi: object }).cisimBagi, askida: true } } as unknown as MathObject;
    const acilan = parseProjectFile(JSON.parse(JSON.stringify({ ...proje, objects: [...nesneler, askida] })));
    expect(acilan.objects.find((o) => o.id === 'slider-theta')).toMatchObject({ suspendedBinding: { objectId: cisim.id, propertyKey: 'cisim:donelAci' } });
  });

  it('paylaşım bağlantısında kimlikler kısalır; cismin kaynağı ve kaydırıcının bağı aynı takma adlara gider', async () => {
    const veri = await paylasimVerisiOlustur({ boyut: '3D', proje }, false);
    const { proje: acilan } = await paylasimVerisiniCoz(veri);
    const donel = acilan.solids[0] as Solid3DObject;
    const cokgen = acilan.objects.find((o) => o.type === 'polygon')!;
    const kaydirici = acilan.objects.find((o) => o.type === 'slider') as unknown as { cisimBagi: { cisimId: string } };
    expect(donel.donel?.kaynakId).toBe(cokgen.id);
    expect(kaydirici.cisimBagi.cisimId).toBe(donel.id);
    expect(donel.donel?.aci).toBe(120);
    yakin(calculate3DVolume(donel), (4 * Math.PI) / 3);
  });
});
