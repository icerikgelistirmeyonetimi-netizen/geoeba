// @vitest-environment node
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import type { TextObject, ViewportTransform } from '@/types/math';
import { notDizgisi, type FormulOgesi } from '@/math/formulDizgisi';
import { parseProjectFile } from '@/math/projectFile';
import { a4WordBelgesi } from '@/utils/exportCanvas';
import type { NotKutusu, VektorOge } from '@/utils/vektorPdf';
import { a4EkranDikdortgeni, belgeSayfasiGorunumu, sayfaKenarlari, sayfaOlcegi, sayfaUstPayi, sayfayaDegerMi, sayfayaOdakla, type A4Sayfa } from '../a4Sayfa';
import { notEni } from '../katmanlar/serbestNesneler';
import { YaziAraclari } from '../YaziAracCubugu';
import { PUNTOLAR, VARSAYILAN_YAZI, komsuPunto, notYamasi, notunBicimi, puntodanPx, pxtenPunto, yaziBicimiCoz, yeniNotBicimi } from '../yaziAraclari';

/*
 * Kullanıcı, 7 Aralık 2026: "sayfa görünümüne geçildiğinde yukarıda yazı araçları da çıksa … hizalama seçenekleri, renk";
 * "solda ileri geri butonu yanına A4 şeklinde buton olsun, aktif pasif yapılabilsin".
 */
const SAYFA: A4Sayfa = { yon: 'dikey', x: -10.5, y: 15, genislik: 21 };
const not = (ek: Partial<TextObject> = {}): TextObject =>
  ({ id: 'n', type: 'text', label: 'n', showLabel: true, visible: true, color: '#0f172a', createdAt: 0, text: 'Yazı', x: 2, y: 3, fontSize: 16, ...ek });

describe('yazı boyu', () => {
  it('punto kâğıttaki boydur: 12 punto = 16 px', () => {
    expect(puntodanPx(12)).toBe(16);
    expect(pxtenPunto(14)).toBe(10.5);
    for (const p of PUNTOLAR) expect(pxtenPunto(puntodanPx(p))).toBe(p);
  });

  it('büyüt ve küçült listedeki komşuya gider, uçlarda durur', () => {
    expect(komsuPunto(12, 1)).toBe(14);
    expect(komsuPunto(10.5, 1)).toBe(11);
    expect(komsuPunto(10.5, -1)).toBe(10);
    expect(komsuPunto(72, 1)).toBe(72);
    expect(komsuPunto(8, -1)).toBe(8);
  });
});

describe('yazının biçimi', () => {
  it('eski notlar kalındır; yeni yazının kalınlığı açıkça yazılır', () => {
    expect(notunBicimi(not()).kalin).toBe(true);
    expect(notunBicimi(not({ kalin: false })).kalin).toBe(false);
    expect(yeniNotBicimi(not(), VARSAYILAN_YAZI, SAYFA)).toMatchObject({ kalin: false, egik: false, altiCizili: false, x: 2 });
  });

  it('hizalama yazıyı sayfanın sol payına, ortasına ve sağ payına götürür', () => {
    expect(notYamasi(not(), { hiza: 'sol' }, SAYFA)).toEqual({ hiza: 'sol', x: -9.5 });
    expect(notYamasi(not(), { hiza: 'orta' }, SAYFA)).toEqual({ hiza: 'orta', x: 0 });
    expect(notYamasi(not(), { hiza: 'sag' }, SAYFA)).toEqual({ hiza: 'sag', x: 9.5 });
    expect(yeniNotBicimi(not(), { ...VARSAYILAN_YAZI, hiza: 'orta' }, SAYFA)).toMatchObject({ hiza: 'orta', x: 0 });
  });

  it('komşu sayfadaki yazı kendi sayfasında hizalanır', () => {
    expect(sayfaKenarlari(SAYFA, 15).orta).toBeCloseTo(21, 9);
    expect(sayfaKenarlari(SAYFA, -11).sag).toBeCloseTo(-11.5, 9);
  });

  it('genişliği ayarlanmış yazı yerinde kalır; sayfa kapalıyken de yeri değişmez', () => {
    expect(notYamasi(not({ genislik: 200 }), { hiza: 'orta' }, SAYFA)).toEqual({ hiza: 'orta' });
    expect(notYamasi(not(), { hiza: 'orta' })).toEqual({ hiza: 'orta' });
  });

  it('yalnız değişen özellik yazılır', () => {
    expect(notYamasi(not(), { punto: 18 }, SAYFA)).toEqual({ fontSize: 24 });
    expect(notYamasi(not(), { renk: '#1d4ed8', altiCizili: true }, SAYFA)).toEqual({ color: '#1d4ed8', altiCizili: true });
  });

  it('saklanan biçimde bozuk alan varsayılana döner, hiza hep soldan başlar', () => {
    expect(yaziBicimiCoz(null)).toEqual(VARSAYILAN_YAZI);
    expect(yaziBicimiCoz('{bozuk')).toEqual(VARSAYILAN_YAZI);
    expect(yaziBicimiCoz('{"punto":18,"kalin":true,"renk":"kırmızı","hiza":"sag"}')).toEqual({ ...VARSAYILAN_YAZI, punto: 18, kalin: true });
  });

  it('proje dosyasında saklanır; geçersiz değer reddedilir', () => {
    const dosya = (ek: Record<string, unknown>) => parseProjectFile({ version: '2.0', solids: [], objects: [{ ...not(), ...ek }] });
    expect(dosya({ kalin: false, egik: true, altiCizili: true, hiza: 'orta' }).objects[0]).toMatchObject({ kalin: false, egik: true, altiCizili: true, hiza: 'orta' });
    expect(() => dosya({ hiza: 'çapraz' })).toThrow();
    expect(() => dosya({ kalin: 'evet' })).toThrow();
  });
});

describe('yazının çizimi', () => {
  const yazilar = (o: readonly FormulOgesi[]) => o.filter((x): x is Extract<FormulOgesi, { t: 'yazi' }> => x.t === 'yazi');

  it('satırlar en uzun satıra ya da verilen genişliğe göre hizalanır', () => {
    const uzun = notDizgisi('uzun bir satır', 20).w;
    const kisa = notDizgisi('kısa', 20).w;
    const x = (hiza: 'sol' | 'orta' | 'sag', genislik?: number) => yazilar(notDizgisi('uzun bir satır\nkısa', 20, undefined, undefined, { hiza, genislik }).ogeler).at(-1)!.x;
    expect(x('sol')).toBe(0);
    expect(x('orta')).toBeCloseTo((uzun - kisa) / 2, 9);
    expect(x('sag')).toBeCloseTo(uzun - kisa, 9);
    expect(x('sag', 400)).toBeCloseTo(400 - kisa, 9);
  });

  it('kalın, eğik ve altı çizili düz yazıya uygulanır; satır sonundaki boşluğun altı çizilmez', () => {
    const o = yazilar(notDizgisi('iki sözcük ', 20, undefined, undefined, { kalin: false, egik: true, altiCizili: true }).ogeler);
    expect(o.map((y) => y.s)).toEqual(['iki ', 'sözcük']);
    for (const y of o) expect(y).toMatchObject({ italik: true, altiCizili: true });
    expect(o.some((y) => y.kalin)).toBe(false);
  });

  it('yazı sayfanın kenar payına gelince alt satıra geçer', () => {
    const sayfa = { x: 100, w: 794, pay: 38, olcek: 1 };
    expect(notEni(not(), 300, sayfa)).toBeCloseTo(100 + 794 - 38 - 300 + 0.5, 6);
    expect(notEni(not({ hiza: 'sag' }), 300, sayfa)).toBeCloseTo(300 - 138 + 0.5, 6);
    expect(notEni(not({ hiza: 'orta' }), 100 + 397, sayfa)).toBeCloseTo(794 - 76 + 0.5, 6);
    expect(notEni(not({ genislik: 220 }), 300, sayfa)).toBe(220);
    expect(notEni(not(), 300, null)).toBe(420);
  });
});

describe('sayfa görünümü', () => {
  const gorunum = (width: number) => ({ zoom: 40, panX: 0, panY: 0, width, height: 700 }) as ViewportTransform;

  it('belgede yazı gerçek boyundadır; ekranda sayfayla birlikte küçülür', () => {
    expect(sayfaOlcegi(SAYFA, belgeSayfasiGorunumu(SAYFA))).toBeCloseTo(1, 9);
    expect(sayfaOlcegi({ ...SAYFA, yon: 'yatay', genislik: 29.7 }, belgeSayfasiGorunumu({ ...SAYFA, yon: 'yatay', genislik: 29.7 }))).toBeCloseTo(1, 9);
    expect(sayfaOlcegi(SAYFA, { zoom: 20 })).toBeCloseTo(420 / 794, 9);
  });

  it.each([700, 1400])('sayfa, %i px tuvalde yazı araçlarının altına yerleşir', (en) => {
    const g = gorunum(en);
    const r = a4EkranDikdortgeni(SAYFA, { ...g, ...sayfayaOdakla(g, SAYFA, sayfaUstPayi(g)) });
    expect(r.y).toBeGreaterThanOrEqual(sayfaUstPayi(g));
    expect(r.y + r.h).toBeLessThanOrEqual(700);
    expect(r.x + r.w / 2).toBeCloseTo(en / 2, 6);
  });

  it('kapatılan sayfa, çizim ondan çıkmadıysa yeniden aynı yerdedir', () => {
    expect(sayfayaDegerMi(SAYFA, [{ minX: 0, maxX: 2, minY: 0, maxY: 2 }])).toBe(true);
    expect(sayfayaDegerMi(SAYFA, [{ minX: 50, maxX: 52, minY: 0, maxY: 2 }])).toBe(false);
  });
});

describe('Word belgesinde yazı', () => {
  const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const kelime = (metin: string, x: number, y: number, n: NotKutusu): VektorOge =>
    ({ parca: 'not', nesne: 'n', not: n, tur: 'yazi', metin, x, y, boy: 16, kalin: false, egik: true, altiCizili: true, hiza: 'left', taban: 'alphabetic', aci: 0, renk: { r: 190, g: 18, b: 60, a: 1 }, hale: null });
  const belge = async (n: NotKutusu) => {
    const ogeler = [kelime('Birinci ', 100, 200, n), kelime('satır', 160, 200, n), kelime('İkinci', 120, 220, n)];
    const vektor = { genislik: 794, yukseklik: 1123, zemin: { r: 255, g: 255, b: 255, a: 1 }, ogeler };
    const blob = await a4WordBelgesi([{ png: PNG, svg: '<svg/>', genislik: 794, yukseklik: 1123, yatay: false, vektor, tamSayfa: true }]);
    const ham = await (await JSZip.loadAsync(await blob.arrayBuffer())).file('word/document.xml')!.async('string');
    return ham.replace(/<mc:Fallback>.*?<\/mc:Fallback>/gs, '');
  };

  it('not, paragraflarıyla tek metin kutusudur; hizası ve biçimi korunur', async () => {
    const xml = await belge({ metin: 'Birinci satır\nİkinci', hiza: 'right', sol: 100, genislik: 300, sar: false });
    expect(xml.match(/txBox="1"/g)).toHaveLength(1);
    const kutu = xml.match(/<w:txbxContent>.*?<\/w:txbxContent>/s)![0];
    expect([...kutu.matchAll(/<w:t [^>]*>([^<]*)</g)].map((m) => m[1])).toEqual(['Birinci satır', 'İkinci']);
    expect(kutu.match(/<w:jc w:val="right"/g)).toHaveLength(2);
    expect(kutu.match(/<w:u w:val="single"/g)).toHaveLength(2);
    expect(kutu).toContain('<w:i');
    expect(kutu).toContain('w:val="BE123C"');
    // 16 px = 12 punto = 24 yarım punto
    expect(kutu).toContain('<w:sz w:val="24"');
    expect(xml).toContain('wrap="none"');
  });

  it('alt satıra kayan yazı Word\'de de kendi eninde kayar', async () => {
    expect(await belge({ metin: 'Uzun bir soru metni', hiza: 'left', sol: 100, genislik: 300, sar: true })).toContain('wrap="square"');
  });
});

it('çubukta boy, biçim, hiza ve renk vardır; seçili olanlar basılı görünür', () => {
  const bos = () => {};
  const html = renderToStaticMarkup(
    <YaziAraclari bicim={{ ...VARSAYILAN_YAZI, punto: 10.5, kalin: true, hiza: 'orta' }} onBicim={bos} onRenkCanli={bos} onRenkBitti={bos} yaziAraciEtkin={false} onYaziAraci={bos} />,
  );
  for (const ad of ['Yazı ekle', 'Yazıyı küçült', 'Yazıyı büyüt', 'Kalın', 'Eğik (italik)', 'Altı çizili', 'Sola hizala', 'Ortala', 'Sağa hizala', 'Yazı rengi']) expect(html).toContain(`aria-label="${ad}"`);
  const basili = [...html.matchAll(/aria-pressed="true" aria-label="([^"]+)"/g)].map((m) => m[1]);
  expect(basili).toEqual(['Kalın', 'Ortala']);
  expect(html).toContain('10,5');
});
