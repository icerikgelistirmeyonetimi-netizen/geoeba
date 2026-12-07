/**
 * Lisede üç gösterim arasında geçiş (Aralık 2026 geri bildirimi): sözde kod, akış şeması ve doğal dil aynı programı
 * gösterir; girdi ve çıktı paralelkenarla çizilir, uzun koşullar kutunun içinde alt satıra geçer.
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AkisSemasi, akisSatirlari } from '../AkisSemasi';
import { DogalDilGorunumu } from '../DogalDilGorunumu';
import { dogalDilSatirlari, girdiCumlesi, programGirdileri } from '../dogalDil';
import { UNITELER } from '../mufredat';
import { liseMi, type Gorev } from '../gorev';
import { duzMetin } from '../program';

const LISE = UNITELER.filter((u) => liseMi(u.sinif)).flatMap((u) => u.gorevler);
const gorev = (id: string): Gorev => LISE.find((g) => g.id === id)!;
const cumleler = (id: string) => dogalDilSatirlari(gorev(id).cozum, 0, true).map((s) => `${'  '.repeat(s.girinti)}${s.metin}`);

describe('lise doğal dil', () => {
  it('örüntü: atama, tekrar ve çıktı tam cümledir', () => {
    expect(cumleler('sh-oruntu-1')).toEqual([
      'terim değişkenine 4 değerini ver.',
      'Şu adımları 5 kez tekrarla:',
      '  terim değerini yazdır.',
      '  terim değişkeninin değerini 3 artır.',
    ]);
  });

  it('şifre: girdi, liste döngüsü, harfin sırası ve koşul', () => {
    const g = gorev('sh-coz-1');
    expect(girdiCumlesi(programGirdileri(g.cozum, g.dunya))).toBe('M listesini ve k değerini girdi olarak al.');
    expect(cumleler('sh-coz-1')).toEqual([
      'M listesindeki her h elemanı için sırayla:',
      '  h harfinin alfabedeki sırasını bul; x değişkenine ver.',
      '  x + k toplamını hesapla; sonucu y değişkenine ver.',
      '  Eğer y değeri 29 sayısından büyük ise:',
      '    y değişkeninin değerini 29 azalt.',
      '  Alfabede sırası y olan harfi yazdır.',
    ]);
  });

  it('bütün lise çözümlerinde her adım noktayla ya da iki noktayla biter; sözde kod sözcüğü kalmaz', () => {
    for (const g of LISE) {
      const s = dogalDilSatirlari(g.cozum, 0, true);
      expect(s.length, g.id).toBe(duzMetin(g.cozum).split('\n').length);
      for (const x of s) {
        expect(x.metin, g.id).toMatch(/[.:]$/);
        expect(x.metin, g.id).not.toMatch(/←|∈|undefined|SIRA\(|HARF\(|UZUNLUK\(/);
      }
    }
  });

  it('etkin adım vurgulanır', () => {
    const g = gorev('sh-oruntu-1');
    const html = renderToStaticMarkup(<DogalDilGorunumu program={g.cozum} dunya={g.dunya} lise aktif={{ yigin: [g.cozum[0].id], hata: false }} />);
    expect(html.match(/data-dogal-etkin/g)).toHaveLength(1);
  });
});

describe('lise akış şeması', () => {
  it('girdi ve çıktı paralelkenardır', () => {
    const g = gorev('sh-coz-1');
    const html = renderToStaticMarkup(<AkisSemasi program={g.cozum} girdiler={programGirdileri(g.cozum, g.dunya)} />);
    expect(html.match(/data-akis-veri/g)).toHaveLength(2);
    expect(html).toContain('girdi M, k');
    expect(html).toContain('yazdır HARF(y)');
  });

  it('uzun koşul bağlaçtan bölünür; kısa yazı tek satır kalır', () => {
    expect(akisSatirlari('y > 29?')).toHaveLength(1);
    const s = akisSatirlari('a + b > c ve a + c > b ve b + c > a ve a ≠ b ve b ≠ c?');
    expect(s.length).toBeGreaterThan(1);
    expect(s.join(' ')).toBe('a + b > c ve a + c > b ve b + c > a ve a ≠ b ve b ≠ c?');
    for (const x of s.slice(1)) expect(x).toMatch(/^(ve|veya) /);
  });

  it('bütün lise çözümleri çizilir', () => {
    for (const g of LISE) expect(renderToStaticMarkup(<AkisSemasi program={g.cozum} girdiler={programGirdileri(g.cozum, g.dunya)} />), g.id).not.toContain('NaN');
  });
});
