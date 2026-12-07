import { describe, expect, it } from 'vitest';
import { dikdortgenYolu, elipsYolu, griyeCevir, pdfYazisi, renkCoz, siyahaCevir, siyahCizimMi, yayBezier, yolAyristir } from '@/utils/vektorPdf';

/* Kullanıcı, 2026-12-01: Word / PDF'te şekiller vektör olarak eklensin. Saf parçalar: yol, yay, renk, yazı kapsamı. */

const son = (k: { p: number[] }) => [k.p[k.p.length - 2], k.p[k.p.length - 1]];

describe('vektör PDF: SVG yolu', () => {
  it('göreli ve kısaltılmış komutlar mutlak M / L / C / Z olur', () => {
    const y = yolAyristir('M10 20 h5 v5 H0 V0 l2 3 z');
    expect(y.map((k) => k.op).join('')).toBe('MLLLLLZ');
    expect(y[1].p).toEqual([15, 20]);
    expect(y[2].p).toEqual([15, 25]);
    expect(y[3].p).toEqual([0, 25]);
    expect(y[4].p).toEqual([0, 0]);
    expect(y[5].p).toEqual([2, 3]);
  });

  it('M sonrası sayı çiftleri çizgidir; Q ve T kübiğe çevrilir', () => {
    expect(yolAyristir('M0 0 10 0 10 10').map((k) => k.op).join('')).toBe('MLL');
    const q = yolAyristir('M0 0 Q5 10 10 0');
    expect(q[1].op).toBe('C');
    expect(son(q[1])).toEqual([10, 0]);
  });

  it('yarım çember yayı kübik parçalara bölünür ve doğru noktada biter', () => {
    const y = yayBezier(0, 0, 5, 5, 0, false, true, 10, 0);
    expect(y.length).toBe(2);
    expect(son(y[y.length - 1])).toEqual([10, 0]);
    // Ara nokta çemberin üzerinde: merkez (5; 0), yarıçap 5
    const [mx, my] = son(y[0]);
    expect(Math.hypot(mx - 5, my)).toBeCloseTo(5, 6);
  });

  it('yolAyristir yayı (A ve a) Bézier yapar; sıfır yarıçap çizgidir', () => {
    const y = yolAyristir('M0 0 A5 5 0 0 1 10 0');
    expect(y.slice(1).every((k) => k.op === 'C')).toBe(true);
    expect(son(y[y.length - 1])).toEqual([10, 0]);
    expect(yolAyristir('M0 0 a0 5 0 0 1 4 0')[1]).toEqual({ op: 'L', p: [4, 0] });
  });

  it('çember ve yuvarlak köşeli dikdörtgen kapalı yollardır', () => {
    const c = elipsYolu(0, 0, 2, 2);
    expect(c.map((k) => k.op).join('')).toBe('MCCCCZ');
    expect(son(c[2])).toEqual([-2, 0]);
    expect(dikdortgenYolu(0, 0, 10, 4).map((k) => k.op).join('')).toBe('MLLLZ');
    expect(dikdortgenYolu(0, 0, 10, 4, 1).filter((k) => k.op === 'C')).toHaveLength(4);
  });
});

describe('vektör PDF: renk ve yazı', () => {
  it('tarayıcının hesapladığı renk biçimleri çözülür; saydam ve yok null', () => {
    expect(renkCoz('rgb(37, 99, 235)')).toEqual({ r: 37, g: 99, b: 235, a: 1 });
    expect(renkCoz('rgba(15, 23, 42, 0.25)')).toEqual({ r: 15, g: 23, b: 42, a: 0.25 });
    expect(renkCoz('rgb(15 23 42 / 50%)')).toEqual({ r: 15, g: 23, b: 42, a: 0.5 });
    expect(renkCoz('#7c3aed')).toEqual({ r: 124, g: 58, b: 237, a: 1 });
    expect(renkCoz('#fff')).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(renkCoz('none')).toBeNull();
    expect(renkCoz('transparent')).toBeNull();
    expect(renkCoz('rgba(0, 0, 0, 0)')).toBeNull();
    expect(renkCoz('url(#desen)')).toBeNull();
  });

  it('Türkçe harfler ve yaygın matematik simgeleri yazı olarak basılır; ′ yakın glife çevrilir; ∠ görüntüye düşer', () => {
    expect(pdfYazisi('|AB| = 5 br, ğüşıöç İ').basilir).toBe(true);
    expect(pdfYazisi('x² − 3 ≈ √2 · π°').basilir).toBe(true);
    const asal = pdfYazisi('A′B′C′');
    expect(asal.basilir).toBe(true);
    expect(asal.metin).not.toContain('′');
    expect(pdfYazisi('m(∠ABC)').basilir).toBe(false);
  });

  it('Renksiz: renk tuvaldeki saturate(0) gibi griye çevrilir, saydamlık korunur', () => {
    expect(griyeCevir({ r: 37, g: 99, b: 235, a: 0.5 })).toEqual({ r: 96, g: 96, b: 96, a: 0.5 });
    expect(griyeCevir({ r: 255, g: 255, b: 255, a: 1 })).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(griyeCevir(null)).toBeNull();
  });

  // Kullanıcı, 7 Aralık 2026: "siyah beyazda renkler gri olmasın, siyah olsun hepsi"; yalnız Word / PDF'te
  it('belgede Renksiz: çizgi, nokta ve yazı renkleri siyahtır; beyaz beyaz kalır', () => {
    for (const renk of ['#5b8db8', '#c29a52', '#94a3b8', '#fde68a', '#15302d']) expect(siyahaCevir(renkCoz(renk))).toEqual({ r: 0, g: 0, b: 0, a: 1 });
    for (const renk of ['#ffffff', '#fbf7ee']) expect(siyahaCevir(renkCoz(renk))).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(siyahaCevir({ r: 91, g: 141, b: 184, a: 0.15 })?.a).toBe(0.15);
    // Tuvalin kendi siyah–beyaz modu bu kurala girmez: yalnız belge çizimi
    const svg = (belge: string | null) => ({ getAttribute: (ad: string) => (ad === 'data-belge' ? belge : 'url(#geoeba-siyah-beyaz)') }) as unknown as SVGSVGElement;
    expect([svg('siyah'), svg(''), svg(null)].map(siyahCizimMi)).toEqual([true, false, false]);
  });
});
