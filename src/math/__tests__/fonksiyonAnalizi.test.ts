import { describe, it, expect } from 'vitest';
import {
  analizSatirlari, fonksiyonuAnalizEt, kumeYazimi,
  type AnalizSecenekleri, type Aralik, type ReelKume,
} from '@/math/fonksiyonAnalizi';
import { compileMathExpression } from '@/math/parser';

// Fonksiyonun nitel özellikleri: sayısal analiz + MEB yazımı. Fonksiyonlar düz JS kapanışlarıdır (ayrıştırıcı
// yalnız performans ölçümünde kullanılır). Beklenen satırlar elle denetlenmiştir; bir satır değişirse önce
// matematiğin doğru olduğundan emin olun.

const BASLIKLAR = [
  'Tanım kümesi', 'Görüntü kümesi', 'Artan olduğu aralıklar', 'Azalan olduğu aralıklar',
  'Pozitif olduğu aralıklar', 'Negatif olduğu aralıklar', 'En büyük değer', 'En küçük değer',
  'Yerel ekstremumlar', 'Sıfırlar (kökler)', 'Birebirlik', 'Örtenlik', 'Teklik / çiftlik', 'Periyot',
];

const satirlar = (f: (x: number) => number, s?: AnalizSecenekleri) =>
  Object.fromEntries(analizSatirlari(fonksiyonuAnalizEt(f, s)).map((r) => [r.anahtar, r.metin]));

/** Sürgüye bağlı parametre önceden bağlanmış kapanış: a·x² + 1. */
const parametreli = (a: number) => (x: number) => a * x * x + 1;

const ar = (alt: number, ust: number, altKapali: boolean, ustKapali: boolean): Aralik => ({ alt, ust, altKapali, ustKapali });
const yakin = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1e-9 * Math.max(1, Math.abs(b)));
const kumeEsit = (k: ReelKume, beklenen: Partial<ReelKume>) => {
  const tam: ReelKume = { araliklar: [], tekNoktalar: [], haric: [], periyot: null, ...beklenen };
  expect(k.araliklar.length).toBe(tam.araliklar.length);
  k.araliklar.forEach((r, i) => {
    const b = tam.araliklar[i];
    if (Number.isFinite(b.alt)) yakin(r.alt, b.alt); else expect(r.alt).toBe(b.alt);
    if (Number.isFinite(b.ust)) yakin(r.ust, b.ust); else expect(r.ust).toBe(b.ust);
    expect([r.altKapali, r.ustKapali]).toEqual([b.altKapali, b.ustKapali]);
  });
  expect(k.tekNoktalar.length).toBe(tam.tekNoktalar.length);
  k.tekNoktalar.forEach((p, i) => yakin(p, tam.tekNoktalar[i]));
  expect(k.haric.length).toBe(tam.haric.length);
  k.haric.forEach((p, i) => yakin(p, tam.haric[i]));
  if (tam.periyot === null) expect(k.periyot).toBeNull(); else yakin(k.periyot as number, tam.periyot);
};
const R = ar(-Infinity, Infinity, false, false);
const PI = Math.PI;

interface Durum {
  ad: string;
  f: (x: number) => number;
  secenek?: AnalizSecenekleri;
  satir: Record<string, string>;
}

const DURUMLAR: Durum[] = [
  {
    ad: '2x + 1',
    f: (x) => 2 * x + 1,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: 'ℝ',
      artan: '(−∞; +∞)',
      azalan: 'Yok',
      pozitif: '(−0,5; +∞)',
      negatif: '(−∞; −0,5)',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yok',
      sifirlar: 'x = −0,5',
      birebir: 'Birebir',
      orten: 'Örten (görüntü kümesi ℝ)',
      parite: 'Ne tek ne çift',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: '−x + 3',
    f: (x) => -x + 3,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: 'ℝ',
      artan: 'Yok',
      azalan: '(−∞; +∞)',
      pozitif: '(−∞; 3)',
      negatif: '(3; +∞)',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yok',
      sifirlar: 'x = 3',
      birebir: 'Birebir',
      orten: 'Örten (görüntü kümesi ℝ)',
      parite: 'Ne tek ne çift',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: 'x²',
    f: (x) => x * x,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '[0; +∞)',
      artan: '[0; +∞)',
      azalan: '(−∞; 0]',
      pozitif: 'ℝ ∖ {0}',
      negatif: 'Yok',
      enBuyuk: 'Yok',
      enKucuk: '0 (x = 0 için)',
      ekstremumlar: 'Yerel minimum: (0; 0)',
      sifirlar: 'x = 0',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Çift fonksiyon',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: 'x² − 4',
    f: (x) => x * x - 4,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '[−4; +∞)',
      artan: '[0; +∞)',
      azalan: '(−∞; 0]',
      pozitif: '(−∞; −2) ∪ (2; +∞)',
      negatif: '(−2; 2)',
      enBuyuk: 'Yok',
      enKucuk: '−4 (x = 0 için)',
      ekstremumlar: 'Yerel minimum: (0; −4)',
      sifirlar: 'x = −2 ve x = 2',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Çift fonksiyon',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: '−x² + 2x + 3',
    f: (x) => -x * x + 2 * x + 3,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '(−∞; 4]',
      artan: '(−∞; 1]',
      azalan: '[1; +∞)',
      pozitif: '(−1; 3)',
      negatif: '(−∞; −1) ∪ (3; +∞)',
      enBuyuk: '4 (x = 1 için)',
      enKucuk: 'Yok',
      ekstremumlar: 'Yerel maksimum: (1; 4)',
      sifirlar: 'x = −1 ve x = 3',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Ne tek ne çift',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: 'x³ − 3x',
    f: (x) => x ** 3 - 3 * x,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: 'ℝ',
      artan: '(−∞; −1] ve [1; +∞)',
      azalan: '[−1; 1]',
      pozitif: '(−√3; 0) ∪ (√3; +∞)',
      negatif: '(−∞; −√3) ∪ (0; √3)',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yerel maksimum: (−1; 2) · Yerel minimum: (1; −2)',
      sifirlar: 'x = −√3, x = 0 ve x = √3',
      birebir: 'Birebir değil',
      orten: 'Örten (görüntü kümesi ℝ)',
      parite: 'Tek fonksiyon',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: 'x³',
    f: (x) => x ** 3,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: 'ℝ',
      artan: '(−∞; +∞)',
      azalan: 'Yok',
      pozitif: '(0; +∞)',
      negatif: '(−∞; 0)',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yok',
      sifirlar: 'x = 0',
      birebir: 'Birebir',
      orten: 'Örten (görüntü kümesi ℝ)',
      parite: 'Tek fonksiyon',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: '|x|',
    f: Math.abs,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '[0; +∞)',
      artan: '[0; +∞)',
      azalan: '(−∞; 0]',
      pozitif: 'ℝ ∖ {0}',
      negatif: 'Yok',
      enBuyuk: 'Yok',
      enKucuk: '0 (x = 0 için)',
      ekstremumlar: 'Yerel minimum: (0; 0)',
      sifirlar: 'x = 0',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Çift fonksiyon',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: '|x − 2| − 1',
    f: (x) => Math.abs(x - 2) - 1,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '[−1; +∞)',
      artan: '[2; +∞)',
      azalan: '(−∞; 2]',
      pozitif: '(−∞; 1) ∪ (3; +∞)',
      negatif: '(1; 3)',
      enBuyuk: 'Yok',
      enKucuk: '−1 (x = 2 için)',
      ekstremumlar: 'Yerel minimum: (2; −1)',
      sifirlar: 'x = 1 ve x = 3',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Ne tek ne çift',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: '√x',
    f: Math.sqrt,
    satir: {
      tanimKumesi: '[0; +∞)',
      goruntuKumesi: '[0; +∞)',
      artan: '[0; +∞)',
      azalan: 'Yok',
      pozitif: '(0; +∞)',
      negatif: 'Yok',
      enBuyuk: 'Yok',
      enKucuk: '0 (x = 0 için)',
      ekstremumlar: 'Yok',
      sifirlar: 'x = 0',
      birebir: 'Birebir',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Ne tek ne çift (tanım kümesi simetrik değil)',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: '√(4 − x²)',
    f: (x) => Math.sqrt(4 - x * x),
    satir: {
      tanimKumesi: '[−2; 2]',
      goruntuKumesi: '[0; 2]',
      artan: '[−2; 0]',
      azalan: '[0; 2]',
      pozitif: '(−2; 2)',
      negatif: 'Yok',
      enBuyuk: '2 (x = 0 için)',
      enKucuk: '0 (x = −2 ve x = 2 için)',
      ekstremumlar: 'Yerel maksimum: (0; 2)',
      sifirlar: 'x = −2 ve x = 2',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Çift fonksiyon',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: '1/x',
    f: (x) => 1 / x,
    satir: {
      tanimKumesi: 'ℝ ∖ {0}',
      goruntuKumesi: 'ℝ ∖ {0}',
      artan: 'Yok',
      azalan: '(−∞; 0) ve (0; +∞)',
      pozitif: '(0; +∞)',
      negatif: '(−∞; 0)',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yok',
      sifirlar: 'Yok',
      birebir: 'Birebir',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Tek fonksiyon',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: '(x² − 1)/(x − 1)',
    f: (x) => (x * x - 1) / (x - 1),
    satir: {
      tanimKumesi: 'ℝ ∖ {1}',
      goruntuKumesi: 'ℝ ∖ {2}',
      artan: '(−∞; 1) ve (1; +∞)',
      azalan: 'Yok',
      pozitif: '(−1; +∞) ∖ {1}',
      negatif: '(−∞; −1)',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yok',
      sifirlar: 'x = −1',
      birebir: 'Birebir',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Ne tek ne çift',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: '1/(x² + 1)',
    f: (x) => 1 / (x * x + 1),
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '(0; 1]',
      artan: '(−∞; 0]',
      azalan: '[0; +∞)',
      pozitif: 'ℝ',
      negatif: 'Yok',
      enBuyuk: '1 (x = 0 için)',
      enKucuk: 'Yok',
      ekstremumlar: 'Yerel maksimum: (0; 1)',
      sifirlar: 'Yok',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Çift fonksiyon',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: '(x + 1)/(x − 2)',
    f: (x) => (x + 1) / (x - 2),
    satir: {
      tanimKumesi: 'ℝ ∖ {2}',
      goruntuKumesi: 'ℝ ∖ {1}',
      artan: 'Yok',
      azalan: '(−∞; 2) ve (2; +∞)',
      pozitif: '(−∞; −1) ∪ (2; +∞)',
      negatif: '(−1; 2)',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yok',
      sifirlar: 'x = −1',
      birebir: 'Birebir',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Ne tek ne çift',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: '2^x',
    f: (x) => 2 ** x,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '(0; +∞)',
      artan: '(−∞; +∞)',
      azalan: 'Yok',
      pozitif: 'ℝ',
      negatif: 'Yok',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yok',
      sifirlar: 'Yok',
      birebir: 'Birebir',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Ne tek ne çift',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: 'e^x',
    f: Math.exp,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '(0; +∞)',
      artan: '(−∞; +∞)',
      azalan: 'Yok',
      pozitif: 'ℝ',
      negatif: 'Yok',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yok',
      sifirlar: 'Yok',
      birebir: 'Birebir',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Ne tek ne çift',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: '(1/2)^x',
    f: (x) => 0.5 ** x,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '(0; +∞)',
      artan: 'Yok',
      azalan: '(−∞; +∞)',
      pozitif: 'ℝ',
      negatif: 'Yok',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yok',
      sifirlar: 'Yok',
      birebir: 'Birebir',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Ne tek ne çift',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: 'ln x',
    f: Math.log,
    satir: {
      tanimKumesi: '(0; +∞)',
      goruntuKumesi: 'ℝ',
      artan: '(0; +∞)',
      azalan: 'Yok',
      pozitif: '(1; +∞)',
      negatif: '(0; 1)',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yok',
      sifirlar: 'x = 1',
      birebir: 'Birebir',
      orten: 'Örten (görüntü kümesi ℝ)',
      parite: 'Ne tek ne çift (tanım kümesi simetrik değil)',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: 'log(x − 1)',
    f: (x) => Math.log10(x - 1),
    satir: {
      tanimKumesi: '(1; +∞)',
      goruntuKumesi: 'ℝ',
      artan: '(1; +∞)',
      azalan: 'Yok',
      pozitif: '(2; +∞)',
      negatif: '(1; 2)',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yok',
      sifirlar: 'x = 2',
      birebir: 'Birebir',
      orten: 'Örten (görüntü kümesi ℝ)',
      parite: 'Ne tek ne çift (tanım kümesi simetrik değil)',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: 'sin x',
    f: Math.sin,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '[−1; 1]',
      artan: '[−π/2 + 2kπ; π/2 + 2kπ], k ∈ ℤ',
      azalan: '[π/2 + 2kπ; 3π/2 + 2kπ], k ∈ ℤ',
      pozitif: '(2kπ; π + 2kπ), k ∈ ℤ',
      negatif: '(−π + 2kπ; 2kπ), k ∈ ℤ',
      enBuyuk: '1 (x = π/2 + 2kπ, k ∈ ℤ için)',
      enKucuk: '−1 (x = −π/2 + 2kπ, k ∈ ℤ için)',
      ekstremumlar: 'Yerel maksimum: (π/2 + 2kπ; 1) · Yerel minimum: (−π/2 + 2kπ; −1), k ∈ ℤ',
      sifirlar: 'x = kπ, k ∈ ℤ',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Tek fonksiyon',
      periyot: '2π',
    },
  },
  {
    ad: 'cos x',
    f: Math.cos,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '[−1; 1]',
      artan: '[−π + 2kπ; 2kπ], k ∈ ℤ',
      azalan: '[2kπ; π + 2kπ], k ∈ ℤ',
      pozitif: '(−π/2 + 2kπ; π/2 + 2kπ), k ∈ ℤ',
      negatif: '(π/2 + 2kπ; 3π/2 + 2kπ), k ∈ ℤ',
      enBuyuk: '1 (x = 2kπ, k ∈ ℤ için)',
      enKucuk: '−1 (x = π + 2kπ, k ∈ ℤ için)',
      ekstremumlar: 'Yerel maksimum: (2kπ; 1) · Yerel minimum: (π + 2kπ; −1), k ∈ ℤ',
      sifirlar: 'x = π/2 + kπ, k ∈ ℤ',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Çift fonksiyon',
      periyot: '2π',
    },
  },
  {
    ad: 'tan x',
    f: Math.tan,
    satir: {
      tanimKumesi: 'ℝ ∖ {π/2 + kπ : k ∈ ℤ}',
      goruntuKumesi: 'ℝ',
      artan: '(−π/2 + kπ; π/2 + kπ), k ∈ ℤ',
      azalan: 'Yok',
      pozitif: '(kπ; π/2 + kπ), k ∈ ℤ',
      negatif: '(−π/2 + kπ; kπ), k ∈ ℤ',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yok',
      sifirlar: 'x = kπ, k ∈ ℤ',
      birebir: 'Birebir değil',
      orten: 'Örten (görüntü kümesi ℝ)',
      parite: 'Tek fonksiyon',
      periyot: 'π',
    },
  },
  {
    ad: 'cot x',
    f: (x) => 1 / Math.tan(x),
    satir: {
      tanimKumesi: 'ℝ ∖ {kπ : k ∈ ℤ}',
      goruntuKumesi: 'ℝ',
      artan: 'Yok',
      azalan: '(kπ; π + kπ), k ∈ ℤ',
      pozitif: '(kπ; π/2 + kπ), k ∈ ℤ',
      negatif: '(−π/2 + kπ; kπ), k ∈ ℤ',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yok',
      sifirlar: 'x = π/2 + kπ, k ∈ ℤ',
      birebir: 'Birebir değil',
      orten: 'Örten (görüntü kümesi ℝ)',
      parite: 'Tek fonksiyon',
      periyot: 'π',
    },
  },
  {
    ad: 'sin 2x',
    f: (x) => Math.sin(2 * x),
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '[−1; 1]',
      artan: '[−π/4 + kπ; π/4 + kπ], k ∈ ℤ',
      azalan: '[π/4 + kπ; 3π/4 + kπ], k ∈ ℤ',
      pozitif: '(kπ; π/2 + kπ), k ∈ ℤ',
      negatif: '(−π/2 + kπ; kπ), k ∈ ℤ',
      enBuyuk: '1 (x = π/4 + kπ, k ∈ ℤ için)',
      enKucuk: '−1 (x = −π/4 + kπ, k ∈ ℤ için)',
      ekstremumlar: 'Yerel maksimum: (π/4 + kπ; 1) · Yerel minimum: (−π/4 + kπ; −1), k ∈ ℤ',
      sifirlar: 'x = kπ/2, k ∈ ℤ',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Tek fonksiyon',
      periyot: 'π',
    },
  },
  {
    ad: '3·sin x + 1',
    f: (x) => 3 * Math.sin(x) + 1,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '[−2; 4]',
      artan: '[−π/2 + 2kπ; π/2 + 2kπ], k ∈ ℤ',
      azalan: '[π/2 + 2kπ; 3π/2 + 2kπ], k ∈ ℤ',
      pozitif: '(≈−0,34 + 2kπ; ≈3,48 + 2kπ), k ∈ ℤ',
      negatif: '(≈−2,8 + 2kπ; ≈−0,34 + 2kπ), k ∈ ℤ',
      enBuyuk: '4 (x = π/2 + 2kπ, k ∈ ℤ için)',
      enKucuk: '−2 (x = −π/2 + 2kπ, k ∈ ℤ için)',
      ekstremumlar: 'Yerel maksimum: (π/2 + 2kπ; 4) · Yerel minimum: (−π/2 + 2kπ; −2), k ∈ ℤ',
      sifirlar: 'x ≈ −2,8 + 2kπ ve x ≈ −0,34 + 2kπ, k ∈ ℤ',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Ne tek ne çift',
      periyot: '2π',
    },
  },
  {
    ad: '|sin x|',
    f: (x) => Math.abs(Math.sin(x)),
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '[0; 1]',
      artan: '[kπ; π/2 + kπ], k ∈ ℤ',
      azalan: '[−π/2 + kπ; kπ], k ∈ ℤ',
      pozitif: 'ℝ ∖ {kπ : k ∈ ℤ}',
      negatif: 'Yok',
      enBuyuk: '1 (x = π/2 + kπ, k ∈ ℤ için)',
      enKucuk: '0 (x = kπ, k ∈ ℤ için)',
      ekstremumlar: 'Yerel maksimum: (π/2 + kπ; 1) · Yerel minimum: (kπ; 0), k ∈ ℤ',
      sifirlar: 'x = kπ, k ∈ ℤ',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Çift fonksiyon',
      periyot: 'π',
    },
  },
  {
    ad: 'arcsin x',
    f: Math.asin,
    satir: {
      tanimKumesi: '[−1; 1]',
      goruntuKumesi: '[−π/2; π/2]',
      artan: '[−1; 1]',
      azalan: 'Yok',
      pozitif: '(0; 1]',
      negatif: '[−1; 0)',
      enBuyuk: 'π/2 (x = 1 için)',
      enKucuk: '−π/2 (x = −1 için)',
      ekstremumlar: 'Yok',
      sifirlar: 'x = 0',
      birebir: 'Birebir',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Tek fonksiyon',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: 'arctan x',
    f: Math.atan,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '(−π/2; π/2)',
      artan: '(−∞; +∞)',
      azalan: 'Yok',
      pozitif: '(0; +∞)',
      negatif: '(−∞; 0)',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Yok',
      sifirlar: 'x = 0',
      birebir: 'Birebir',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Tek fonksiyon',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: '⌊x⌋',
    f: Math.floor,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: 'ℤ',
      artan: 'Yok',
      azalan: 'Yok',
      pozitif: '[1; +∞)',
      negatif: '(−∞; 0)',
      enBuyuk: 'Yok',
      enKucuk: 'Yok',
      ekstremumlar: 'Sabit olduğu parçalardaki her nokta yerel ekstremumdur',
      sifirlar: 'x ∈ [0; 1)',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Ne tek ne çift',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: '3 (sabit)',
    f: () => 3,
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '{3}',
      artan: 'Yok',
      azalan: 'Yok',
      pozitif: 'ℝ',
      negatif: 'Yok',
      enBuyuk: '3 (x ∈ ℝ için)',
      enKucuk: '3 (x ∈ ℝ için)',
      ekstremumlar: 'Her nokta hem yerel maksimum hem yerel minimumdur',
      sifirlar: 'Yok',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Çift fonksiyon',
      periyot: 'Esas periyot yok (sabit fonksiyon)',
    },
  },
  {
    ad: 'x², [0; 2]',
    f: (x) => x * x,
    secenek: { tanimAraligi: { alt: 0, ust: 2 } },
    satir: {
      tanimKumesi: '[0; 2]',
      goruntuKumesi: '[0; 4]',
      artan: '[0; 2]',
      azalan: 'Yok',
      pozitif: '(0; 2]',
      negatif: 'Yok',
      enBuyuk: '4 (x = 2 için)',
      enKucuk: '0 (x = 0 için)',
      ekstremumlar: 'Yok',
      sifirlar: 'x = 0',
      birebir: 'Birebir',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Ne tek ne çift (tanım kümesi simetrik değil)',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: 'a·x² + 1, a = −2',
    f: parametreli(-2),
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '(−∞; 1]',
      artan: '(−∞; 0]',
      azalan: '[0; +∞)',
      pozitif: '(−√2/2; √2/2)',
      negatif: '(−∞; −√2/2) ∪ (√2/2; +∞)',
      enBuyuk: '1 (x = 0 için)',
      enKucuk: 'Yok',
      ekstremumlar: 'Yerel maksimum: (0; 1)',
      sifirlar: 'x = −√2/2 ve x = √2/2',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Çift fonksiyon',
      periyot: 'Periyodik değil',
    },
  },
  {
    ad: 'sin x + cos 2x',
    f: (x) => Math.sin(x) + Math.cos(2 * x),
    satir: {
      tanimKumesi: 'ℝ',
      goruntuKumesi: '[−2; 9/8]',
      artan: '[−π/2 + 2kπ; ≈0,25 + 2kπ] ve [π/2 + 2kπ; ≈2,89 + 2kπ], k ∈ ℤ',
      azalan: '[≈−3,39 + 2kπ; −π/2 + 2kπ] ve [≈0,25 + 2kπ; π/2 + 2kπ], k ∈ ℤ',
      pozitif: '(−π/6 + 2kπ; 7π/6 + 2kπ) ∖ {π/2 + 2kπ}, k ∈ ℤ',
      negatif: '(−5π/6 + 2kπ; −π/6 + 2kπ), k ∈ ℤ',
      enBuyuk: '9/8 (x ≈ 0,25 + 2kπ ve x ≈ 2,89 + 2kπ, k ∈ ℤ için)',
      enKucuk: '−2 (x = −π/2 + 2kπ, k ∈ ℤ için)',
      ekstremumlar: 'Yerel maksimum: (≈0,25 + 2kπ; 9/8) ve (≈2,89 + 2kπ; 9/8) · Yerel minimum: (−π/2 + 2kπ; −2) ve (π/2 + 2kπ; 0), k ∈ ℤ',
      sifirlar: 'x = −π/6 + 2kπ/3, k ∈ ℤ',
      birebir: 'Birebir değil',
      orten: 'Örten değil (görüntü kümesi ℝ değil)',
      parite: 'Ne tek ne çift',
      periyot: '2π',
    },
  },];

describe('analizSatirlari: başlıklar ve MEB yazımı', () => {
  it('14 satır, başlıklar sabit sırada', () => {
    const s = analizSatirlari(fonksiyonuAnalizEt((x) => x * x - 4));
    expect(s.map((r) => r.baslik)).toEqual(BASLIKLAR);
  });

  it.each(DURUMLAR)('$ad', ({ f, secenek, satir }) => {
    expect(satirlar(f, secenek)).toEqual(satir);
  });

  it('sayılarda ASCII eksi yok (U+2212), ondalık ayırıcı virgül', () => {
    for (const d of DURUMLAR) {
      for (const metin of Object.values(satirlar(d.f, d.secenek))) {
        expect(metin).not.toMatch(/-\d|-∞/);
        expect(metin).not.toMatch(/\d\.\d/);
      }
    }
  });
});

describe('fonksiyonuAnalizEt: yapılandırılmış sonuç', () => {
  it('x² − 4', () => {
    const a = fonksiyonuAnalizEt((x) => x * x - 4);
    kumeEsit(a.tanimKumesi.kume, { araliklar: [R] });
    kumeEsit(a.goruntuKumesi.kume, { araliklar: [ar(-4, Infinity, true, false)] });
    expect(a.artan.araliklar).toEqual([ar(0, Infinity, true, false)]);
    expect(a.azalan.araliklar).toEqual([ar(-Infinity, 0, false, true)]);
    kumeEsit(a.pozitif.kume, { araliklar: [ar(-Infinity, -2, false, false), ar(2, Infinity, false, false)] });
    kumeEsit(a.negatif.kume, { araliklar: [ar(-2, 2, false, false)] });
    kumeEsit(a.sifirlar.kume, { tekNoktalar: [-2, 2] });
    expect(a.enBuyuk.deger).toBeNull();
    expect(a.enKucuk.deger).toBe(-4);
    kumeEsit(a.enKucuk.noktalar, { tekNoktalar: [0] });
    expect(a.ekstremumlar.liste).toEqual([{ x: 0, y: -4, tur: 'minimum', nitelik: 'mutlak', ucNoktada: false }]);
    expect([a.birebir.deger, a.orten.deger, a.parite.deger, a.periyot.deger]).toEqual([false, false, 'cift', null]);
    for (const o of [a.tanimKumesi, a.goruntuKumesi, a.artan, a.azalan, a.sifirlar, a.birebir, a.orten, a.parite, a.periyot]) {
      expect(o.kapsam).toBe('tumReel');
      expect(o.belirsiz).toBe(false);
    }
  });

  it('1/x: birebir (tekdüze olmadığı hâlde), azalan aralıklar ayrı ayrı', () => {
    const a = fonksiyonuAnalizEt((x) => 1 / x);
    kumeEsit(a.tanimKumesi.kume, { araliklar: [R], haric: [0] });
    kumeEsit(a.goruntuKumesi.kume, { araliklar: [R], haric: [0] });
    expect(a.azalan.araliklar).toEqual([ar(-Infinity, 0, false, false), ar(0, Infinity, false, false)]);
    expect(a.artan.araliklar).toEqual([]);
    expect([a.birebir.deger, a.orten.deger, a.parite.deger]).toEqual([true, false, 'tek']);
  });

  it('(x² − 1)/(x − 1): delik tanım ve görüntü kümesinden çıkar', () => {
    const a = fonksiyonuAnalizEt((x) => (x * x - 1) / (x - 1));
    kumeEsit(a.tanimKumesi.kume, { araliklar: [R], haric: [1] });
    kumeEsit(a.goruntuKumesi.kume, { araliklar: [R], haric: [2] });
    expect(a.artan.araliklar).toEqual([ar(-Infinity, 1, false, false), ar(1, Infinity, false, false)]);
    expect(a.birebir.deger).toBe(true);
  });

  it('√(4 − x²): kapalı tanım ve görüntü, uçlarda mutlak minimum', () => {
    const a = fonksiyonuAnalizEt((x) => Math.sqrt(4 - x * x));
    kumeEsit(a.tanimKumesi.kume, { araliklar: [ar(-2, 2, true, true)] });
    kumeEsit(a.goruntuKumesi.kume, { araliklar: [ar(0, 2, true, true)] });
    expect(a.enBuyuk.deger).toBe(2);
    kumeEsit(a.enKucuk.noktalar, { tekNoktalar: [-2, 2] });
    expect(a.ekstremumlar.liste).toEqual([
      { x: -2, y: 0, tur: 'minimum', nitelik: 'mutlak', ucNoktada: true },
      { x: 0, y: 2, tur: 'maksimum', nitelik: 'mutlak', ucNoktada: false },
      { x: 2, y: 0, tur: 'minimum', nitelik: 'mutlak', ucNoktada: true },
    ]);
    expect(a.parite.deger).toBe('cift');
  });

  it('sin x: k ∈ ℤ ile temsilciler, esas periyot 2π', () => {
    const a = fonksiyonuAnalizEt(Math.sin);
    yakin(a.periyot.deger as number, 2 * PI);
    expect(a.artan.periyot).toBeCloseTo(2 * PI, 12);
    expect(a.artan.araliklar.length).toBe(1);
    yakin(a.artan.araliklar[0].alt, -PI / 2);
    yakin(a.artan.araliklar[0].ust, PI / 2);
    kumeEsit(a.sifirlar.kume, { tekNoktalar: [0], periyot: PI });
    kumeEsit(a.goruntuKumesi.kume, { araliklar: [ar(-1, 1, true, true)] });
    expect(a.enBuyuk.deger).toBe(1);
    kumeEsit(a.enBuyuk.noktalar, { tekNoktalar: [PI / 2], periyot: 2 * PI });
    expect([a.birebir.deger, a.orten.deger, a.parite.deger]).toEqual([false, false, 'tek']);
  });

  it('tan x: ℝ ∖ {π/2 + kπ}, örten, periyot π', () => {
    const a = fonksiyonuAnalizEt(Math.tan);
    kumeEsit(a.tanimKumesi.kume, { araliklar: [R], haric: [PI / 2], periyot: PI });
    kumeEsit(a.goruntuKumesi.kume, { araliklar: [R] });
    yakin(a.periyot.deger as number, PI);
    expect([a.birebir.deger, a.orten.deger, a.parite.deger]).toEqual([false, true, 'tek']);
  });

  it('periyotlar: en küçüğü bulunur', () => {
    const T = (f: (x: number) => number) => fonksiyonuAnalizEt(f).periyot;
    yakin(T((x) => Math.abs(Math.sin(x))).deger as number, PI);
    yakin(T((x) => Math.sin(2 * x)).deger as number, PI);
    yakin(T((x) => Math.sin(x) + Math.cos(2 * x)).deger as number, 2 * PI);
    yakin(T(Math.cos).deger as number, 2 * PI);
    yakin(T((x) => x - Math.floor(x)).deger as number, 1);
    const p = T((x) => Math.sin(x) + Math.sin(PI * x));
    expect(p.deger).toBeNull();
    expect(p.kapsam).toBe('incelenenAralik');
  });

  it('arctan: görüntü (−π/2; π/2), artan, birebir, örten değil, tek', () => {
    const a = fonksiyonuAnalizEt(Math.atan);
    kumeEsit(a.goruntuKumesi.kume, { araliklar: [ar(-PI / 2, PI / 2, false, false)] });
    expect(a.artan.araliklar).toEqual([R]);
    expect([a.birebir.deger, a.orten.deger, a.parite.deger]).toEqual([true, false, 'tek']);
  });

  it('x², tanım aralığı [0; 2]', () => {
    const a = fonksiyonuAnalizEt((x) => x * x, { tanimAraligi: { alt: 0, ust: 2 } });
    kumeEsit(a.tanimKumesi.kume, { araliklar: [ar(0, 2, true, true)] });
    kumeEsit(a.goruntuKumesi.kume, { araliklar: [ar(0, 4, true, true)] });
    expect(a.artan.araliklar).toEqual([ar(0, 2, true, true)]);
    expect([a.birebir.deger, a.parite.deger, a.parite.simetrikDegil, a.periyot.deger]).toEqual([true, 'hicbiri', true, null]);
    expect(a.goruntuKumesi.kapsam).toBe('tanimAraligi');
    expect(a.periyot.kapsam).toBe('tanimAraligi');
    expect(a.ekstremumlar.liste.filter((e) => !e.ucNoktada)).toEqual([]);
  });

  it('açık uçlu tanım aralığı: √x, [1; 4)', () => {
    const a = fonksiyonuAnalizEt(Math.sqrt, { tanimAraligi: { alt: 1, ust: 4, ustKapali: false } });
    kumeEsit(a.goruntuKumesi.kume, { araliklar: [ar(1, 2, true, false)] });
    expect(a.enBuyuk.deger).toBeNull();
    expect(a.enKucuk.deger).toBe(1);
  });

  it('a·x² + 1, a = −2 (sürgü değeri bağlanmış)', () => {
    const a = fonksiyonuAnalizEt(parametreli(-2));
    kumeEsit(a.sifirlar.kume, { tekNoktalar: [-Math.SQRT1_2, Math.SQRT1_2] });
    expect(a.enBuyuk.deger).toBe(1);
    kumeEsit(a.goruntuKumesi.kume, { araliklar: [ar(-Infinity, 1, false, true)] });
  });

  it('taban fonksiyonu: görüntü ℤ, kökler [0; 1), sabit parçalar', () => {
    const a = fonksiyonuAnalizEt(Math.floor);
    kumeEsit(a.goruntuKumesi.kume, { tekNoktalar: [0], periyot: 1 });
    kumeEsit(a.sifirlar.kume, { araliklar: [ar(0, 1, true, false)] });
    expect(a.ekstremumlar.sabitParcaVar).toBe(true);
    expect([a.artan.araliklar, a.azalan.araliklar]).toEqual([[], []]);
    expect(a.birebir.deger).toBe(false);
  });

  it('sabit 3', () => {
    const a = fonksiyonuAnalizEt(() => 3);
    kumeEsit(a.goruntuKumesi.kume, { tekNoktalar: [3] });
    expect(a.periyot.sabitFonksiyon).toBe(true);
    expect(a.periyot.deger).toBeNull();
    expect([a.enBuyuk.deger, a.enKucuk.deger, a.parite.deger, a.birebir.deger]).toEqual([3, 3, 'cift', false]);
  });

  it('sıfır fonksiyonu (gürültülü) hem tek hem çift', () => {
    const a = fonksiyonuAnalizEt((x) => Math.sin(x) ** 2 + Math.cos(x) ** 2 - 1);
    expect(a.parite.deger).toBe('hemTekHemCift');
    kumeEsit(a.sifirlar.kume, { araliklar: [R] });
  });

  it('ek aileler: sec, arccos, ln|x|, √(x² − 4), 1/(x² − 4), x + sin x', () => {
    expect(satirlar((x) => 1 / Math.cos(x)).tanimKumesi).toBe('ℝ ∖ {π/2 + kπ : k ∈ ℤ}');
    expect(satirlar(Math.acos).goruntuKumesi).toBe('[0; π]');
    expect(satirlar((x) => Math.log(Math.abs(x))).negatif).toBe('(−1; 1) ∖ {0}');
    expect(satirlar((x) => Math.sqrt(x * x - 4)).tanimKumesi).toBe('(−∞; −2] ∪ [2; +∞)');
    expect(satirlar((x) => 1 / (x * x - 4)).goruntuKumesi).toBe('(−∞; −0,25] ∪ (0; +∞)');
    expect(satirlar((x) => x + Math.sin(x)).artan).toBe('(−∞; +∞)');
  });
});

describe('zor durumlar: takılmaz, tahmin etmez', () => {
  it('çok dik fonksiyonlar', () => {
    const a = fonksiyonuAnalizEt((x) => Math.atan(1e6 * x));
    expect(a.artan.araliklar).toEqual([R]);
    kumeEsit(a.goruntuKumesi.kume, { araliklar: [ar(-PI / 2, PI / 2, false, false)] });
    const b = fonksiyonuAnalizEt((x) => 1e9 * x);
    expect(b.orten.deger).toBe(true);
    kumeEsit(b.sifirlar.kume, { tekNoktalar: [0] });
  });

  it('hiçbir yerde tanımlı değil / hep fırlatıyor', () => {
    for (const f of [() => NaN, () => { throw new Error('tanımsız'); }]) {
      const a = fonksiyonuAnalizEt(f);
      expect(a.tanimKumesi.kume.araliklar).toEqual([]);
      expect(a.tanimKumesi.kapsam).toBe('incelenenAralik');
      const s = satirlar(f);
      expect(s.tanimKumesi).toBe('∅ (incelenen aralıkta)');
      for (const k of ['goruntuKumesi', 'artan', 'sifirlar', 'birebir', 'periyot']) expect(s[k]).toBe('Belirlenemedi');
    }
  });

  it('x·sin(1/x): 0 çevresindeki sonsuz salınım belirsiz döner', () => {
    const t0 = performance.now();
    const a = fonksiyonuAnalizEt((x) => x * Math.sin(1 / x));
    expect(performance.now() - t0).toBeLessThan(2000);
    expect(a.artan.belirsiz).toBe(true);
    expect(a.sifirlar.belirsiz).toBe(true);
    expect(a.degerlendirmeSayisi).toBeLessThanOrEqual(150_000);
    expect(satirlar((x) => x * Math.sin(1 / x)).artan).toBe('Belirlenemedi');
  });

  it('çok hızlı salınım: sin(10000x) için esas periyot ya da belirsiz', () => {
    const a = fonksiyonuAnalizEt((x) => Math.sin(1e4 * x));
    if (!a.periyot.belirsiz) expect(Math.abs((a.periyot.deger as number) - (2 * PI) / 1e4)).toBeLessThan(1e-9);
  });

  it('kayan nokta doygunluğu sabit parça sanılmaz: 1/(1 + e^(−x)), tanh, 1 − e^(−x²)', () => {
    const s = satirlar((x) => 1 / (1 + Math.exp(-x)));
    expect([s.goruntuKumesi, s.artan, s.ekstremumlar, s.birebir]).toEqual(['(0; 1)', '(−∞; +∞)', 'Yok', 'Birebir']);
    expect(satirlar(Math.tanh).goruntuKumesi).toBe('(−1; 1)');
    const g = satirlar((x) => 1 - Math.exp(-x * x));
    expect([g.goruntuKumesi, g.artan, g.azalan]).toEqual(['[0; 1)', '[0; +∞)', '(−∞; 0]']);
  });

  it('tek noktalık tanım kümesi: √x + √(−x)', () => {
    const s = satirlar((x) => Math.sqrt(x) + Math.sqrt(-x));
    expect([s.tanimKumesi, s.goruntuKumesi, s.sifirlar, s.periyot]).toEqual(['{0}', '{0}', 'x = 0', 'Periyodik değil']);
  });

  it('pencere içi taşma (e^(1/x)): yanlış tanım kümesi yazılmaz', () => {
    const a = fonksiyonuAnalizEt((x) => Math.exp(1 / x));
    if (!a.tanimKumesi.belirsiz) kumeEsit(a.tanimKumesi.kume, { araliklar: [R], haric: [0] });
  });

  it('pencere dışına taşan salınım "incelenen aralıkta" diye işaretlenir', () => {
    const s = satirlar((x) => x * Math.sin(x));
    expect(s.artan.endsWith(' (incelenen aralıkta)')).toBe(true);
    expect(s.birebir).toBe('Birebir değil');
    expect(s.parite).toBe('Çift fonksiyon');
  });
});

describe('kumeYazimi', () => {
  it('ℝ, ℝ ∖ {…}, ℤ, birleşim, periyodik aralık', () => {
    expect(kumeYazimi({ araliklar: [R], tekNoktalar: [], haric: [], periyot: null })).toBe('ℝ');
    expect(kumeYazimi({ araliklar: [R], tekNoktalar: [], haric: [-1, 1], periyot: null })).toBe('ℝ ∖ {−1, 1}');
    expect(kumeYazimi({ araliklar: [R], tekNoktalar: [], haric: [0.5, 2.5], periyot: null })).toBe('ℝ ∖ {0,5; 2,5}');
    expect(kumeYazimi({ araliklar: [], tekNoktalar: [0], haric: [], periyot: 1 })).toBe('ℤ');
    expect(kumeYazimi({ araliklar: [ar(-Infinity, 2, false, true), ar(3, Infinity, true, false)], tekNoktalar: [], haric: [], periyot: null }))
      .toBe('(−∞; 2] ∪ [3; +∞)');
    expect(kumeYazimi({ araliklar: [ar(-PI / 2, PI / 2, true, true)], tekNoktalar: [], haric: [], periyot: 2 * PI }))
      .toBe('[−π/2 + 2kπ; π/2 + 2kπ], k ∈ ℤ');
    expect(kumeYazimi({ araliklar: [ar(1 / 3, Math.SQRT2, false, true)], tekNoktalar: [], haric: [], periyot: null }))
      .toBe('(1/3; √2]');
    expect(kumeYazimi({ araliklar: [ar(0.123456, 3 * PI / 4, false, false)], tekNoktalar: [], haric: [], periyot: null }))
      .toBe('(≈0,12; 3π/4)');
  });
});

describe('performans (sürgü sürüklenirken yeniden hesaplanır)', () => {
  const tipik: Array<[string, (x: number) => number]> = [
    ['x^2-4', (x) => x * x - 4], ['x^3-3x', (x) => x ** 3 - 3 * x], ['sin(x)', Math.sin], ['tan(x)', Math.tan],
    ['1/x', (x) => 1 / x], ['sqrt(x)', Math.sqrt], ['ln(x)', Math.log], ['2^x', (x) => 2 ** x],
    ['abs(x-2)-1', (x) => Math.abs(x - 2) - 1], ['(x^2-1)/(x-1)', (x) => (x * x - 1) / (x - 1)],
    ['3sin(x)+1', (x) => 3 * Math.sin(x) + 1], ['arctan(x)', Math.atan],
  ];
  const olc = (fs: Array<(x: number) => number>, tekrar: number) => {
    for (const f of fs) fonksiyonuAnalizEt(f); // ısınma
    const t0 = performance.now();
    for (let r = 0; r < tekrar; r++) for (const f of fs) fonksiyonuAnalizEt(f);
    return (performance.now() - t0) / (tekrar * fs.length);
  };

  it('kapanışlarla ortalama süre', () => {
    const ort = olc(tipik.map(([, f]) => f), 3);
    console.log(`[fonksiyonAnalizi] kapanış ortalaması: ${ort.toFixed(1)} ms`);
    expect(ort).toBeLessThan(200);
  });

  it('ayrıştırıcıyla derlenmiş ifadelerle ortalama süre', () => {
    const fs = tipik.map(([ifade]) => {
      const g = compileMathExpression(ifade);
      if (!g) throw new Error(`derlenemedi: ${ifade}`);
      return (x: number) => g(x);
    });
    const ort = olc(fs, 2);
    console.log(`[fonksiyonAnalizi] ayrıştırıcı ortalaması: ${ort.toFixed(1)} ms`);
    expect(ort).toBeLessThan(200);
  });
});
