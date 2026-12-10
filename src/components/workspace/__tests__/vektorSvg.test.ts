import { describe, expect, it } from 'vitest';
import { sayfaSvgDosyasi } from '@/utils/exportCanvas';
import { elipsYolu, type VektorOge, type VektorSayfa } from '@/utils/vektorPdf';
import { vektorSvg } from '@/utils/vektorSvg';

/* Kullanıcı, 10 Aralık 2026: "svg indir de girdler görünüyor ve illustratorda açtığımda noktalar büyük görünüyor". */
const SIYAH = { r: 0, g: 0, b: 0, a: 1 };
const BEYAZ = { r: 255, g: 255, b: 255, a: 1 };
const W = 794, H = 1123;

type Yol = Extract<VektorOge, { tur: 'yol' }>;
type Yazi = Extract<VektorOge, { tur: 'yazi' }>;
const yol = (parca: string, komutlar: Yol['yol'], ek: Partial<Yol> = {}): Yol =>
  ({ parca, tur: 'yol', yol: komutlar, dolgu: null, cizgi: SIYAH, kalinlik: 1, kesik: null, uc: 'round', birlesim: 'round', ciftTek: false, ...ek });
const cizgi = (parca: string, x0: number, y0: number, x1: number, y1: number, ek: Partial<Yol> = {}) =>
  yol(parca, [{ op: 'M', p: [x0, y0] }, { op: 'L', p: [x1, y1] }], ek);
const nokta = (parca: string, x: number, y: number, ek: Partial<Yol> = {}) =>
  yol(parca, elipsYolu(x, y, 2.7, 2.7), { dolgu: SIYAH, cizgi: null, kalinlik: 0, elips: { cx: x, cy: y, rx: 2.7, ry: 2.7 }, ...ek });
const yazi = (parca: string, metin: string, x: number, y: number, ek: Partial<Yazi> = {}): Yazi =>
  ({ parca, tur: 'yazi', metin, x, y, boy: 14, kalin: true, hiza: 'center', taban: 'alphabetic', aci: 0, renk: SIYAH, hale: null, ...ek });
const sayfa = (ogeler: VektorOge[], zemin: VektorSayfa['zemin'] = BEYAZ, en = W, boy = H): VektorSayfa => ({ genislik: en, yukseklik: boy, zemin, ogeler });

const ucgen = sayfa([
  yol('abc', [{ op: 'M', p: [100, 300] }, { op: 'L', p: [300, 300] }, { op: 'L', p: [200, 100] }, { op: 'Z', p: [] }], { nesne: 'abc', dolgu: { r: 80, g: 160, b: 140, a: 0.15 } }),
  nokta('A', 100, 300, { nesne: 'A' }),
  nokta('B', 300, 300, { nesne: 'B' }),
  yazi('A-adi', 'A', 90, 320, { nesne: 'A' }),
  cizgi('cd', 200, 300, 200, 100, { kesik: [4, 3] }),
  yazi('uzunluk', '≈ 5,83 br', 140, 200, { aci: 60, hale: { renk: BEYAZ, kalinlik: 3 } }),
]);
const say = (xml: string, re: RegExp) => (xml.match(re) ?? []).length;

describe('İndirilen SVG (Illustrator)', () => {
  it('ölçü milimetre: A4 sayfası 210 × 297 mm, viewBox 96 dpi piksel', () => {
    const xml = vektorSvg(ucgen, { kagit: { en: 210, boy: 297 } });
    expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>/);
    expect(xml).toContain('width="210mm" height="297mm" viewBox="0 0 794 1123"');
    // Kâğıt ölçüsü verilmezse 96 dpi'den: 794 px = 210,08 mm
    expect(vektorSvg(ucgen)).toContain('width="210.08mm" height="297.13mm"');
  });

  it('nokta küçük: belgedeki yarıçapla tek daire, görünmez yakalayıcı ya da beyaz çerçeve yok', () => {
    const xml = vektorSvg(ucgen);
    expect(say(xml, /<circle /g)).toBe(2);
    expect(xml).toMatch(/<circle id="nokta-\d" data-name="Nokta" cx="100" cy="300" r="2.7" fill="#000000"\/>/);
    expect(xml).not.toMatch(/r="18"/);
  });

  it('renkler Illustrator’ın okuduğu biçimde: rgba() ve transparent yok, saydamlık ayrı', () => {
    const xml = vektorSvg(ucgen);
    expect(xml).not.toMatch(/rgba?\(|transparent|style=|class=/);
    expect(xml).toContain('fill="#50a08c" fill-opacity="0.15"');
    expect(xml).toContain('stroke-dasharray="4 3"');
  });

  it('beyaz zemin yazılmaz (saydam); renkli zemin dikdörtgen olur', () => {
    expect(vektorSvg(ucgen)).not.toMatch(/<rect/);
    expect(vektorSvg(sayfa([], { r: 30, g: 30, b: 40, a: 1 }))).toMatch(/<rect id="zemin" data-name="Zemin" x="0" y="0" width="794" height="1123" fill="#1e1e28"\/>/);
  });

  it('şekil, noktaları ve adıyla bir grup (sekilGruplari); ilgisiz çizgi ayrı', () => {
    const gruplar = new Map(['abc', 'A', 'B'].map((id) => [id, { anahtar: 'g1', ad: 'Üçgen ABC' }]));
    const xml = vektorSvg(ucgen, { gruplar });
    const grup = xml.match(/<g id="ucgen-abc" data-name="Üçgen ABC">([\s\S]*?)\n {2}<\/g>/);
    expect(grup).not.toBeNull();
    expect(say(grup![1], /<circle /g)).toBe(2);
    expect(grup![1]).toContain('>A</text>');
    expect(grup![1]).not.toContain('<line');
  });

  it('yazı: taban çizgisi, döndürme, hale ayrı yazı (Illustrator paint-order okumaz), Arial', () => {
    const xml = vektorSvg(ucgen);
    expect(xml).toContain('<text id="a" data-name="A" x="90" y="320" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="bold" text-anchor="middle" fill="#000000">A</text>');
    expect(xml).not.toContain('paint-order');
    expect(xml).toContain('transform="rotate(-60 140 200)"');
    expect(say(xml, />≈ 5,83 br<\/text>/g)).toBe(2);
    expect(xml).toMatch(/fill="none" stroke="#ffffff" stroke-width="3" stroke-linejoin="round">≈ 5,83 br<\/text><text[^>]*fill="#000000">≈ 5,83 br/);
  });

  it('ortalanmış yazının taban çizgisi y’ye eklenir; alt indis tspan dy ile', () => {
    const xml = vektorSvg(sayfa([
      yazi('m', 'M', 50, 60, { taban: 'middle', olcu: { genislik: 10, taban: 5 } }),
      yazi('a1', 'A1', 80, 90, { kosumlar: [{ metin: 'A', boy: 14, kalin: true, renk: SIYAH, kayma: 0 }, { metin: '1', boy: 9.5, kalin: true, renk: SIYAH, kayma: 3 }] }),
    ]));
    expect(xml).toContain('<text id="m" data-name="M" x="50" y="65"');
    expect(xml).toContain('<tspan>A</tspan><tspan dy="3" font-size="9.5">1</tspan>');
  });

  it('sayfa dışına taşan çizgi kırpılır, tamamen dışarıdaki yazılmaz', () => {
    const xml = vektorSvg(sayfa([cizgi('x', -100, 50, 900, 50), cizgi('y', 1000, 2000, 1100, 2100), yazi('t', 'dışarıda', -500, 50)]));
    expect(xml).toMatch(/<line id="cizgi" data-name="Çizgi" x1="0" y1="50" x2="794" y2="50"/);
    expect(say(xml, /<line /g)).toBe(1);
    expect(xml).not.toContain('dışarıda');
  });

  it('özel karakterler kaçırılır', () => {
    const xml = vektorSvg(sayfa([yazi('t', 'a < b & c > "d"', 100, 100)]), { baslik: 'Ç & Ş' });
    expect(xml).toContain('>a &lt; b &amp; c &gt; &quot;d&quot;</text>');
    expect(xml).toContain('<title>Ç &amp; Ş</title>');
  });

  it('indirilen dosya: A4 sayfası kâğıt ölçüsünde, yatay sayfa 297 × 210 mm, görünen alan 96 dpi', () => {
    const goruntu = (vektor: VektorSayfa, yatay: boolean, tamSayfa: boolean) =>
      ({ png: '', svg: '<svg/>', genislik: vektor.genislik, yukseklik: vektor.yukseklik, yatay, vektor, tamSayfa });
    expect(sayfaSvgDosyasi(goruntu(ucgen, false, true))).toContain('width="210mm" height="297mm"');
    expect(sayfaSvgDosyasi(goruntu(sayfa([], BEYAZ, H, W), true, true))).toContain('width="297mm" height="210mm" viewBox="0 0 1123 794"');
    expect(sayfaSvgDosyasi(goruntu(sayfa([], BEYAZ, 960, 480), true, false))).toContain('width="254mm" height="127mm" viewBox="0 0 960 480"');
    // Vektörü olmayan sayfa eski kopyadır
    expect(sayfaSvgDosyasi({ png: '', svg: '<svg/>', genislik: 1, yukseklik: 1, yatay: false })).toBe('<svg/>');
  });
});
