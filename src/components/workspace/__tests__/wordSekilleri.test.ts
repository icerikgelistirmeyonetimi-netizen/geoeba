import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { a4WordBelgesi } from '@/utils/exportCanvas';
import { dikdortgenYolu, elipsYolu, type VektorOge, type VektorSayfa } from '@/utils/vektorPdf';
import { kesikDeseni, wordParcalari, yolKirp } from '@/utils/wordSekilleri';

/* Kullanıcı, 7 Aralık 2026: "word indir dediğimde her şekil neden ayrı değil, tüm sayfa tek parça resim". */
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const SIYAH = { r: 0, g: 0, b: 0, a: 1 };
const W = 794, H = 1123;

type Yol = Extract<VektorOge, { tur: 'yol' }>;
type Yazi = Extract<VektorOge, { tur: 'yazi' }>;
const yol = (parca: string, komutlar: Yol['yol'], ek: Partial<Yol> = {}): Yol =>
  ({ parca, tur: 'yol', yol: komutlar, dolgu: null, cizgi: SIYAH, kalinlik: 1, kesik: null, uc: 'round', birlesim: 'round', ciftTek: false, ...ek });
const cizgi = (parca: string, x0: number, y0: number, x1: number, y1: number, ek: Partial<Yol> = {}) =>
  yol(parca, [{ op: 'M', p: [x0, y0] }, { op: 'L', p: [x1, y1] }], ek);
const yazi = (parca: string, metin: string, x: number, y: number, ek: Partial<Yazi> = {}): Yazi =>
  ({ parca, tur: 'yazi', metin, x, y, boy: 14, kalin: true, hiza: 'center', taban: 'alphabetic', aci: 0, renk: SIYAH, hale: null, ...ek });
const sayfa = (ogeler: VektorOge[], zemin: VektorSayfa['zemin'] = { r: 255, g: 255, b: 255, a: 1 }): VektorSayfa => ({ genislik: W, yukseklik: H, zemin, ogeler });
const goruntu = (vektor: VektorSayfa) => ({ png: PNG, svg: '<svg/>', genislik: W, yukseklik: H, yatay: false, vektor, tamSayfa: true });

const ucgen = sayfa([
  yol('abc', [{ op: 'M', p: [100, 300] }, { op: 'L', p: [300, 300] }, { op: 'L', p: [200, 100] }, { op: 'Z', p: [] }], { dolgu: { r: 80, g: 160, b: 140, a: 0.15 } }),
  yol('nokta', elipsYolu(100, 300, 3, 3), { dolgu: SIYAH, elips: { cx: 100, cy: 300, rx: 3, ry: 3 } }),
  yol('cember', elipsYolu(500, 300, 80, 80), { elips: { cx: 500, cy: 300, rx: 80, ry: 80 } }),
  cizgi('cd', 200, 300, 200, 100),
  yazi('a', 'A', 90, 320),
  yazi('uzunluk', '≈ 5,83 br', 140, 200, { aci: 60 }),
]);

async function ac(blob: Blob) {
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const ham = await zip.file('word/document.xml')!.async('string');
  // Word yedeği (mc:Fallback) okumaz
  return { ham, xml: ham.replace(/<mc:Fallback>.*?<\/mc:Fallback>/gs, ''), medya: Object.keys(zip.files).filter((f) => /^word\/media\/./.test(f)) };
}
const say = (xml: string, re: RegExp) => (xml.match(re) ?? []).length;

describe('Word belgesinde her şekil ayrı', () => {
  it('her parça kendi yerinde duran ayrı bir Word şeklidir, tek parça resim değil', async () => {
    const { xml } = await ac(await a4WordBelgesi([goruntu(ucgen)]));
    expect(say(xml, /<mc:Choice Requires="wps">/g)).toBe(6);
    expect(say(xml, /<wps:wsp>/g)).toBe(6);
    expect(xml).not.toContain('<wp:inline');
    expect(xml).toContain('prst="line"');
    expect(say(xml, /prst="ellipse"/g)).toBe(2);
    expect(say(xml, /<a:custGeom>/g)).toBe(1);
    expect(say(xml, /txBox="1"/g)).toBe(2);
    expect(xml).toContain('≈ 5,83 br');
    // Yazı 60° yukarı eğik: Word saat yönünde döndürür
    expect(xml).toContain('rot="18000000"');
    expect(xml).toContain('<a:alpha val="15000">');
  });

  it('şekiller Word\'de adıyla seçilir ve sıraları çizimdeki gibidir', async () => {
    const { xml } = await ac(await a4WordBelgesi([goruntu(ucgen)]));
    const adlar = [...xml.matchAll(/<wp:docPr id="\d+" name="([^"]+)"/g)].map((m) => m[1]);
    expect(adlar).toEqual(['Şekil', 'Nokta', 'Çember', 'Çizgi', 'A', '≈ 5,83 br']);
    const sira = [...xml.matchAll(/relativeHeight="(\d+)"/g)].map((m) => Number(m[1]));
    expect(sira).toHaveLength(6);
    expect([...sira].sort((a, b) => a - b)).toEqual(sira);
  });

  it('Word şekillerini tanımayan görüntüleyici için sayfanın resmi yalnız bir kez eklenir', async () => {
    const { ham, medya } = await ac(await a4WordBelgesi([goruntu(ucgen)]));
    expect(say(ham, /<mc:Fallback><w:drawing>/g)).toBe(1);
    expect(medya).toHaveLength(1);
  });

  it('her A4 sayfa ayrı Word sayfası', async () => {
    const { xml } = await ac(await a4WordBelgesi([goruntu(ucgen), goruntu(ucgen)]));
    expect(say(xml, /<w:pageBreakBefore\/>/g)).toBe(1);
    expect(say(xml, /<wps:wsp>/g)).toBe(12);
    expect(new Set([...xml.matchAll(/<wp:docPr id="(\d+)"/g)].map((m) => m[1])).size).toBe(say(xml, /<wp:docPr /g));
  });

  it('konum kâğıda göredir: 794 px = 210 mm', async () => {
    const { xml } = await ac(await a4WordBelgesi([goruntu(sayfa([cizgi('c', W / 2, 0, W / 2, 100)]))]));
    const [, emu] = xml.match(/<wp:positionH relativeFrom="page"><wp:posOffset>(\d+)</) ?? [];
    expect(Number(emu) / 36000).toBeCloseTo(105, 1);
  });

  it('ızgara tek şekil, eksenler sayılarıyla tek grup', async () => {
    const vektor = sayfa([
      cizgi('izgara', 0, 100, W, 100), cizgi('izgara', 0, 200, W, 200), cizgi('izgara', 0, 300, W, 300),
      cizgi('eksenler', 0, 500, W, 500), yazi('eksenler', '1', 400, 520), yazi('eksenler', '2', 440, 520),
    ]);
    expect(wordParcalari(vektor).map((p) => [p.ad, p.ogeler.length])).toEqual([['Izgara', 1], ['Eksenler', 3]]);
    const { xml } = await ac(await a4WordBelgesi([goruntu(vektor)]));
    expect(say(xml, /<wpg:wgp>/g)).toBe(1);
  });
});

/* Kullanıcı, aynı gün: "ona bağlı nokta adları vs. ile gruplandır"; "çentiklerin her biri ayrı … bağlı oldukları şeyle gruplu". */
describe('bağlı şekiller birlikte taşınır', () => {
  const sahipli = <T extends VektorOge>(nesne: string, o: T): T => ({ ...o, nesne });
  const vektor = sayfa([
    sahipli('abc', ucgen.ogeler[0] as Yol),
    sahipli('cember', ucgen.ogeler[2] as Yol),
    // Aynı renkte iki çentik, biri çift: ayrı parçalar
    sahipli('abc', cizgi('c1', 195, 300, 195, 310)),
    sahipli('abc', yol('c2', [{ op: 'M', p: [140, 200] }, { op: 'L', p: [150, 206] }, { op: 'M', p: [142, 196] }, { op: 'L', p: [152, 202] }])),
    sahipli('a', ucgen.ogeler[1] as Yol),
    sahipli('a', yazi('ad', 'A', 90, 320)),
  ]);
  const gruplar = new Map([['abc', { anahtar: 'g', ad: 'ABC' }], ['a', { anahtar: 'g', ad: 'ABC' }], ['cember', { anahtar: 'cember', ad: 'Çember' }]]);

  it('üçgen, köşesi, adı ve çentikleri tek grup; çember ayrı', () => {
    const p = wordParcalari(vektor, gruplar);
    expect(p.map((x) => [x.ad, x.altlar?.map((a) => a.ad) ?? null])).toEqual([
      ['ABC', ['Şekil', 'Çizgi', 'Şekil', 'Nokta', 'A']],
      ['Çember', null],
    ]);
  });

  it('eşitlik çentikleri tek tek çizgidir', async () => {
    const { xml } = await ac(await a4WordBelgesi([goruntu(vektor)], gruplar));
    expect(say(xml, /prst="line"/g)).toBe(3);
    expect(say(xml, /<wpg:wgp>/g)).toBe(1);
    // Çift çentik grubun içinde küçük gruptur
    expect(say(xml, /<wpg:grpSp>/g)).toBe(1);
    expect(say(xml, /<mc:Choice /g)).toBe(2);
    const kimlikler = [...xml.matchAll(/<(?:wps|wpg):cNvPr id="(\d+)"|<wp:docPr id="(\d+)"/g)].map((m) => m[1] ?? m[2]);
    expect(new Set(kimlikler).size).toBe(kimlikler.length);
  });
});

describe('parçalara ayırma', () => {
  it('yan yana yazı parçaları tek metin kutusu olur, üs yükseltilir', () => {
    const [p] = wordParcalari(sayfa([
      yazi('f', 'x', 100, 100, { hiza: 'left', olcu: { genislik: 8, taban: 0 } }),
      yazi('f', '2', 108, 94, { hiza: 'left', boy: 9, olcu: { genislik: 5, taban: 0 } }),
      yazi('f', ' + 1', 113, 100, { hiza: 'left', olcu: { genislik: 24, taban: 0 } }),
    ]));
    expect(p.ogeler).toHaveLength(1);
    const o = p.ogeler[0];
    expect(o.tur === 'satir' && o.kosumlar.map((k) => [k.metin, k.yukari])).toEqual([['x', 0], ['2', 6], [' + 1', 0]]);
  });

  it('pay ve payda ayrı satırlardır', () => {
    const [p] = wordParcalari(sayfa([
      yazi('k', '1', 100, 92, { hiza: 'left', olcu: { genislik: 8, taban: 0 } }),
      cizgi('k', 98, 96, 110, 96),
      yazi('k', '2', 100, 108, { hiza: 'left', olcu: { genislik: 8, taban: 0 } }),
    ]));
    expect(p.ogeler.map((o) => o.tur)).toEqual(['satir', 'yol', 'satir']);
  });

  it('renkli zemin en arkada ayrı parçadır, beyaz zemin eklenmez', () => {
    expect(wordParcalari(sayfa([cizgi('c', 0, 0, 9, 9)])).map((p) => p.ad)).toEqual(['Çizgi']);
    expect(wordParcalari(sayfa([cizgi('c', 0, 0, 9, 9)], { r: 20, g: 40, b: 60, a: 1 })).map((p) => p.ad)).toEqual(['Zemin', 'Çizgi']);
  });
});

describe('sayfa kenarında kırpma', () => {
  it('taşan çizgi kâğıdın kenarında biter', () => {
    const [k] = yolKirp(cizgi('d', -1000, 500, 5000, 500), W, H);
    expect(k.yol).toEqual([{ op: 'M', p: [0, 500] }, { op: 'L', p: [W, 500] }]);
  });

  it('içerideki yol ve eğrileri değişmez, bütünüyle dışarıdaki atılır', () => {
    const c = yol('c', elipsYolu(300, 300, 50, 50));
    expect(yolKirp(c, W, H)).toEqual([c]);
    expect(yolKirp(cizgi('d', -50, -50, -10, -10), W, H)).toEqual([]);
  });

  it('taşan dolgulu şeklin dolgusu kâğıtta kalır, kâğıt kenarına çizgi çizilmez', () => {
    const [dolgu, kenar] = yolKirp(yol('r', dikdortgenYolu(-50, 100, 200, 100), { dolgu: SIYAH }), W, H);
    const xler = (o: Yol) => o.yol.flatMap((k) => k.p.filter((_, i) => i % 2 === 0));
    expect(dolgu.cizgi).toBeNull();
    expect(Math.min(...xler(dolgu))).toBe(0);
    expect(kenar.dolgu).toBeNull();
    // Sol kenar (x = -50) sayfa dışında: üç kenar kalır
    expect(kenar.yol.filter((k) => k.op === 'L')).toHaveLength(3);
  });
});

it('kesik çizgi Word desenine çevrilir', () => {
  expect(kesikDeseni([6, 4], 1.25)).toBe('dash');
  expect(kesikDeseni([1, 3], 1)).toBe('dot');
  expect(kesikDeseni([12, 4], 1)).toBe('lgDash');
});
