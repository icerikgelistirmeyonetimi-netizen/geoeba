import { describe, expect, it } from 'vitest';
import { dikeyImlec, formulAyristir, imlecYeri, notDizgisi, notDuzMetni, notParcalari, noktadanImlec, zenginNotMu, type FormulOgesi } from '../formulDizgisi';

/* Formül dizgisi (TEGM, Aralık 2026: not düzenleyicide formül editörü). */

const yazilar = (o: FormulOgesi[]) => o.filter((x): x is Extract<FormulOgesi, { t: 'yazi' }> => x.t === 'yazi');
const tur = (o: FormulOgesi[], t: FormulOgesi['t']) => o.filter((x) => x.t === t).length;

describe('formül dizgisi', () => {
  it('not $ … $ bölümlerine ayrılır; kapanmamış $ düz yazıdır', () => {
    expect(notParcalari('Alan $\\frac{a}{b}$ br²')).toEqual([{ formul: false, s: 'Alan ', bas: 0 }, { formul: true, s: '\\frac{a}{b}', bas: 6 }, { formul: false, s: ' br²', bas: 18 }]);
    expect(notParcalari('5 $ ve')).toEqual([{ formul: false, s: '5 $ ve', bas: 0 }]);
    expect(zenginNotMu('düz yazı')).toBe(false);
    expect(zenginNotMu('a\nb')).toBe(true);
  });

  it('kesir: pay çizginin üstünde, payda altında; a/b yazımı da kesirdir ve parantezi düşer', () => {
    for (const f of ['\\frac{x+1}{2}', '(x+1)/2']) {
      const n = notDizgisi(`$${f}$`, 20);
      const cizgi = n.ogeler.find((x) => x.t === 'cizgi') as Extract<FormulOgesi, { t: 'cizgi' }>;
      expect(cizgi).toBeTruthy();
      const y = yazilar(n.ogeler);
      const iki = y.find((x) => x.s === '2')!;
      const xYazi = y.find((x) => x.s === 'x')!;
      expect(xYazi.y).toBeLessThan(cizgi.y1);
      expect(iki.y).toBeGreaterThan(cizgi.y1);
      expect(xYazi.italik).toBe(true);
      expect(y.some((x) => x.s === '(')).toBe(false);
    }
  });

  it('üs yukarıda ve küçük, indis aşağıda; kök çizgisi ve derecesi; ayraç içerikle büyür', () => {
    const us = yazilar(notDizgisi('$x^{2}+a_n$', 20).ogeler);
    const [x, iki, a, n] = ['x', '2', 'a', 'n'].map((s) => us.find((o) => o.s === s)!);
    expect(iki.y).toBeLessThan(x.y);
    expect(iki.boy).toBeLessThan(x.boy);
    expect(n.y).toBeGreaterThan(a.y);
    const kok = notDizgisi('$\\sqrt[3]{x}$', 20);
    expect(tur(kok.ogeler, 'yol')).toBe(1);
    expect(yazilar(kok.ogeler).find((o) => o.s === '3')!.boy).toBeLessThan(20);
    const ayrac = notDizgisi('$\\left(\\frac{a}{b}\\right)$', 20);
    expect(tur(ayrac.ogeler, 'yol')).toBe(2);
    expect(yazilar(notDizgisi('$(x+1)$', 20).ogeler).some((o) => o.s === '(')).toBe(true);
  });

  it('toplam, integral, limit, vektör, yay, kombinasyon ve simgeler', () => {
    const t = yazilar(notDizgisi('$\\sum_{i=1}^{n} i$', 20).ogeler);
    const sigma = t.find((o) => o.s === '∑')!;
    expect(sigma.boy).toBeGreaterThan(20);
    expect(t.find((o) => o.s === 'n')!.y).toBeLessThan(sigma.y - 20);
    expect(yazilar(notDizgisi('$\\int_{0}^{1} x dx$', 20).ogeler).some((o) => o.s === '∫')).toBe(true);
    expect(yazilar(notDizgisi('$\\lim_{x \\to 2} f(x)$', 20).ogeler).map((o) => o.s)).toContain('→');
    expect(tur(notDizgisi('$\\vec{AB}$', 20).ogeler, 'cizgi')).toBe(1);
    expect(tur(notDizgisi('$\\overarc{AB}$', 20).ogeler, 'yol')).toBe(1);
    expect(tur(notDizgisi('$\\binom{5}{2}$', 20).ogeler, 'cizgi')).toBe(0);
    const s = yazilar(notDizgisi('$a \\leq b, x \\in \\mathbb{R}, \\alpha <= \\pi, x != 3$', 20).ogeler).map((o) => o.s).join('');
    for (const c of ['≤', 'ℝ', 'α', 'π', '≠', '∈']) expect(s).toContain(c);
    expect(yazilar(notDizgisi('$A$', 20).ogeler)[0].italik).toBeUndefined();
  });

  it('önizlemeden düzenleme: her alan notun metnindeki doğru aralığı gösterir', () => {
    const metin = 'Oran: $\\frac{x+1}{}$ ve\n$\\sqrt[3]{a^2} + (b-1)/2 + \\left|y\\right|$';
    const alanlar = notDizgisi(metin, 20).ogeler.filter((o): o is Extract<FormulOgesi, { t: 'alan' }> => o.t === 'alan');
    const parcalar = alanlar.map((a) => `${a.tur}:${metin.slice(a.bas, a.son)}`);
    // Düz yazı sözcük sözcük alandır (satır kaydırma ve imleç için): " ve" → " " ve "ve"
    for (const beklenen of ['metin:Oran: ', 'formul:\\frac{x+1}{}', 'kutu:x+1', 'kutu:', 'metin:ve', 'kutu:3', 'kutu:a^2', 'kutu:2', 'kutu:b-1', 'kutu:y']) {
      expect(parcalar, beklenen).toContain(beklenen);
    }
    // Boş payda kutusu: aralığı boş, yeri `{}`nin içi
    const bos = alanlar.find((a) => a.tur === 'kutu' && a.bas === a.son)!;
    expect(metin.slice(bos.bas - 1, bos.bas + 1)).toBe('{}');
    // İç alan dıştakinin içinde çizilir: pay, bütün formülün kutusunun içinde
    const pay = alanlar.find((a) => metin.slice(a.bas, a.son) === 'x+1')!;
    const butun = alanlar.find((a) => a.tur === 'formul')!;
    expect(pay.x).toBeGreaterThanOrEqual(butun.x - 1e-9);
    expect(pay.y).toBeGreaterThanOrEqual(butun.y - 1e-9);
    expect(pay.w * pay.h).toBeLessThan(butun.w * butun.h);
  });

  it('genişlik verilince sözcük sınırından alt satıra geçer; formül bölünmez; imleç ve tıklama konumları', () => {
    const metin = 'bir iki üç dört beş altı yedi $\\frac{a}{b}$ sekiz';
    const tek = notDizgisi(metin, 20);
    expect(tek.satirlar).toHaveLength(1);
    const dar = notDizgisi(metin, 20, undefined, 120);
    expect(dar.satirlar.length).toBeGreaterThan(2);
    for (const s of dar.satirlar) expect(metin.slice(s.bas, s.son).startsWith(' ')).toBe(false);
    expect(dar.w).toBeLessThanOrEqual(120 + 1e-9);
    // Formül tek parça: bir satırın içinde
    const f = dar.ogeler.find((o) => o.t === 'alan' && o.tur === 'formul') as Extract<FormulOgesi, { t: 'alan' }>;
    expect(dar.satirlar.some((s) => s.bas <= f.bas && f.son <= s.son)).toBe(true);
    // İmleç: "iki"nin başı; tıklama aynı yere döner; boş paragraf satırı da imleç alır
    const i = metin.indexOf('iki');
    const yer = imlecYeri(dar, metin, i, 20);
    expect(noktadanImlec(dar, metin, yer.x, yer.y + yer.h / 2, 20)).toBe(i);
    const iki = notDizgisi('a\n\nb', 20);
    expect(iki.satirlar).toHaveLength(3);
    expect(imlecYeri(iki, 'a\n\nb', 2, 20).y).toBeGreaterThan(imlecYeri(iki, 'a\n\nb', 0, 20).y);
    // Aşağı ok bir sonraki satıra geçer
    expect(dikeyImlec(iki, 'a\n\nb', 0, 1, 20)).toBe(2);
  });

  it('boş grup yer tutucu kutudur; çok satırlı not alt alta dizilir', () => {
    expect(tur(notDizgisi('$\\frac{}{}$', 20).ogeler, 'yer')).toBe(2);
    const tek = notDizgisi('Pisagor', 20), iki = notDizgisi('Pisagor\n$a^2+b^2=c^2$', 20);
    expect(iki.h).toBeGreaterThan(tek.h * 1.8);
    expect(formulAyristir('3,14').k).toBe('sira');
    expect(notDuzMetni('Alan $\\frac{a}{b}$, $\\pi r^2$')).toBe('Alan (a)/(b), π r^2');
  });
});
