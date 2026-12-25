/** Öğretmen raporu düzeltmeleri: soru eki ve "işleminde kalan" yazımı, boş program metni, telefon düzeni */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { AkisSemasi } from '../AkisSemasi';
import { BlokDuzenleyici } from '../BlokDuzenleyici';
import { adimAnlatimi } from '../anlatici';
import { ATOLYELER } from '../atolyeler';
import { dogalDilSatirlari } from '../dogalDil';
import { UNITELER } from '../mufredat';
import { BASIK_ESIK, DAR_ESIK, KUCUK_EN, tuvaliGoster, yonergeKayarMi } from '../ortak';
import { bloklar, sozdeKod, soruEki, type Program } from '../program';
import { calistir } from '../yorumlayici';

const yazi = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('soru eki ve kalan yazımı', () => {
  it('soru eki sayının okunuşuna uyar; çok basamaklıda son okunan sözcük belirler', () => {
    const beklenen: Record<string, string> = {
      '0': 'mı', '1': 'mi', '2': 'mi', '3': 'mü', '4': 'mü', '5': 'mi', '6': 'mı', '7': 'mi', '8': 'mi', '9': 'mu',
      '10': 'mu', '20': 'mi', '30': 'mu', '40': 'mı', '50': 'mi', '60': 'mı', '70': 'mi', '80': 'mi', '90': 'mı',
      '100': 'mü', '1000': 'mi', '16': 'mı', '125': 'mi', '1,5': 'mi',
    };
    for (const [n, ek] of Object.entries(beklenen)) expect(soruEki(`x = ${n}`), n).toBe(ek);
  });

  it('6. sınıf: bütün görünümler "sıra ÷ 3 işleminde kalan" yazar, "mod" yazmaz', () => {
    const g = UNITELER.flatMap((u) => u.gorevler).find((x) => x.id === 's6-kat-1')!;
    const kosul = 'sıra ÷ 3 işleminde kalan = 0';
    const blok = (sozde: boolean) => yazi(renderToStaticMarkup(<BlokDuzenleyici program={g.cozum} onDegis={() => undefined} aracKutusu={g.aracKutusu} degiskenler={g.degiskenler} sozde={sozde} />)).replace(/ /g, '');
    const akis = yazi(renderToStaticMarkup(<AkisSemasi program={g.cozum} />));
    const dogal = dogalDilSatirlari(g.cozum).map((s) => s.metin).join(' ');
    expect(sozdeKod(g.cozum)).toContain(`EĞER ${kosul} İSE`);
    expect(akis).toContain('sıra ÷ 3 işleminde kalan = 0?');
    expect(dogal).toContain(`Eğer ${kosul} ise.`);
    for (const m of [blok(true), blok(false)]) expect(m).toContain('işleminde kalan'.replace(/ /g, ''));
    for (const m of [sozdeKod(g.cozum), akis, dogal, blok(true), blok(false)]) expect(m).not.toMatch(/mod/);
    // Çalışırken sorulan soru: "… = 0 mı?"
    const iz = calistir(g.cozum, g.dunya, g.hedef);
    const anlatim = iz.adimlar.map((a, i) => adimAnlatimi(a, i ? iz.adimlar[i - 1].durum : iz.baslangic, g.cozum, g.dunya, g.bitkiAdi)).join(' ');
    expect(anlatim).toContain(`${kosul} mı?`);
    expect(anlatim).not.toContain('= 0 mi?');
  });

  it('"mod" yalnız lisede: 1–8. sınıf görev ve atölyelerinin programlarında ve metinlerinde geçmez', () => {
    const alt = [...UNITELER.filter((u) => u.sinif >= 1 && u.sinif <= 8).flatMap((u) => u.gorevler), ...ATOLYELER.filter((a) => a.sinif >= 1 && a.sinif <= 8)];
    expect(alt.length).toBeGreaterThan(50);
    for (const g of alt) expect(JSON.stringify(g), g.id).not.toMatch(/"mod"|\bmod\b/);
  });

  it('koşul yazısı akış şemasındaki eşkenar dörtgenin içinde kalır', () => {
    for (const u of UNITELER.filter((x) => x.sinif === 6)) {
      for (const g of u.gorevler) {
        const kalanli = [...bloklar(g.cozum)].some((b) => JSON.stringify(b).includes('"kalan"'));
        if (!kalanli) continue;
        const svg = renderToStaticMarkup(<AkisSemasi program={g.cozum} />);
        const satirlar = [...svg.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1]);
        // Karar satırı 150 birimlik yazı enini aşmaz: uzun koşul iki satıra bölünür
        for (const s of satirlar.filter((x) => x.includes('işleminde'))) expect(s.length, `${g.id}: ${s}`).toBeLessThanOrEqual(22);
      }
    }
  });
});

describe('boş program metni', () => {
  const g = UNITELER.find((u) => u.sinif === 1)!.gorevler[0];
  const metin = (p: { sozde?: boolean; kart?: boolean; ilkokul?: boolean; onDegis?: (p: Program) => void }) =>
    yazi(renderToStaticMarkup(<BlokDuzenleyici program={[]} aracKutusu={g.aracKutusu} onDegis={() => undefined} {...p} />));

  it('ilkokulda görünüme göre çocuk dili; üst sınıflarda "Program boş"', () => {
    expect(metin({ kart: true, ilkokul: true })).toContain('Henüz kart dizmedin');
    expect(metin({ kart: true, ilkokul: true, sozde: true })).toContain('Henüz komut dizmedin');
    expect(metin({ ilkokul: true })).toContain('Henüz blok dizmedin');
    expect(metin({})).toContain('Program boş');
    for (const m of [metin({ kart: true, ilkokul: true }), metin({ ilkokul: true, sozde: true })]) expect(m).not.toContain('Program boş');
  });
});

describe('telefon düzeni', () => {
  it('yönerge kısa ya da çok dar pencerede gövdeyle kayar; büyük ekranda ve tablette kaymaz', () => {
    expect(yonergeKayarMi({ en: 667, boy: 331 })).toBe(true);
    expect(yonergeKayarMi({ en: 844, boy: 346 })).toBe(true);
    expect(yonergeKayarMi({ en: 320, boy: 524 })).toBe(true);
    expect(yonergeKayarMi({ en: KUCUK_EN, boy: 900 })).toBe(true);
    expect(yonergeKayarMi({ en: 500, boy: BASIK_ESIK - 1 })).toBe(true);
    expect(yonergeKayarMi({ en: 375, boy: 740 })).toBe(false);
    expect(yonergeKayarMi({ en: 768, boy: 980 })).toBe(false);
    expect(yonergeKayarMi({ en: DAR_ESIK + 300, boy: 800 })).toBe(false);
    expect(yonergeKayarMi({ en: 0, boy: 0 })).toBe(false);
  });

  it('Çalıştır tuvali kabın ortasına kaydırır; sığmazsa sahneyi; az harekette yumuşatma yok', () => {
    const kutu = (top: number, height: number) => ({ top, height }) as DOMRect;
    const kap = (clientHeight: number) => ({ clientHeight, scrollBy: vi.fn(), getBoundingClientRect: () => kutu(40, clientHeight) }) as unknown as HTMLElement & { scrollBy: ReturnType<typeof vi.fn> };
    const sahne = { getBoundingClientRect: () => kutu(200, 240) };
    const tuval = { offsetHeight: 300, firstElementChild: sahne, getBoundingClientRect: () => kutu(190, 300) } as unknown as HTMLElement;
    const genis = kap(300);
    tuvaliGoster(genis, tuval, false);
    expect(genis.scrollBy).toHaveBeenCalledWith({ top: 150, behavior: 'smooth' });
    const alcak = kap(200);
    tuvaliGoster(alcak, tuval, true);
    expect(alcak.scrollBy).toHaveBeenCalledWith({ top: 180, behavior: 'auto' });
    expect(() => tuvaliGoster(null, null, false)).not.toThrow();
  });
});
