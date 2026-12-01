// FONKSİYONUN TANIM ARALIĞI VE İFADELİ NOKTALAR
//
// TEGM geri bildirimi (Kasım 2026):
//  - "Dinamik Nokta ve Uç Değerler: … grafiklere uç değer (sınır noktası) ekleme özelliği getirilmelidir."
//  - "Parçalı ve Parametrik Fonksiyonlar: Tanım aralığı sınırları sürgüye bağlanarak fonksiyonun grafiğinin adım adım
//    çizilmesi sağlanabilmelidir."
//  - "Limit ve Süreklilik: x değerinin bir a noktasına sağdan ve soldan yaklaşması (x = a ± h, h → 0) sürgüyle simüle
//    edilerek fonksiyon değerinin yakınsadığı nokta gösterilebilir olmalıdır."
//
// Fonksiyonun tanım aralığı sınırları sayı ya da kaydırıcı içeren ifadedir ("0", "t", "a + 1"); kaydırıcı oynadıkça grafik
// o aralıkta çizilir, kapalı uç dolu, açık uç boş daireyle gösterilir. İfadeli nokta ("P = (a + h; f(a + h))") koordinatları
// her değişiklikte kaydırıcılar ve fonksiyonlarla yeniden hesaplanan noktadır. Saf modül: React'e bağlı değildir.

import type { FunctionObject, MathObject, PointObject } from '@/types/math';
import { compileMathExpression, extractVariableNames } from './parser';
import { surguKapsami } from './surguKapsami';
import { withUserFunctions } from './functionNames';

export type TanimAraligi = NonNullable<FunctionObject['tanimAraligi']>;

/** Sayısal sınırlar; sınır yoksa ±Infinity. Uçlar varsayılan olarak kapalıdır (dahil). */
export interface CozulmusAralik {
  alt: number;
  ust: number;
  altKapali: boolean;
  ustKapali: boolean;
}

const bos = (s: string | undefined) => !s || !s.trim();

/** Sınır ifadesinin değeri; boşsa undefined, hesaplanamıyorsa NaN. */
export function sinirDegeri(ifade: string | undefined, kapsam: Record<string, number>): number | undefined {
  if (bos(ifade)) return undefined;
  // Ayrıştırıcı Türkçe ondalık virgülü ve − işaretini kendisi tanır
  const f = compileMathExpression(ifade!.trim());
  if (!f) return NaN;
  try {
    const v = f(0, kapsam);
    return Number.isFinite(v) ? v : NaN;
  } catch {
    return NaN;
  }
}

/**
 * Tanım aralığını kaydırıcıların şimdiki değerleriyle çözer. Aralık yoksa null. Hesaplanamayan sınır yok sayılır (o yönde
 * sınır yok); alt > üst ise aralık boştur (grafik çizilmez).
 */
export function araligiCoz(fn: Pick<FunctionObject, 'tanimAraligi'>, kapsam: Record<string, number>): CozulmusAralik | null {
  const a = fn.tanimAraligi;
  if (!a || (bos(a.alt) && bos(a.ust))) return null;
  const alt = sinirDegeri(a.alt, kapsam);
  const ust = sinirDegeri(a.ust, kapsam);
  return {
    alt: alt === undefined || Number.isNaN(alt) ? -Infinity : alt,
    ust: ust === undefined || Number.isNaN(ust) ? Infinity : ust,
    altKapali: a.altKapali !== false,
    ustKapali: a.ustKapali !== false,
  };
}

/** x aralıkta mı (açık uç dahil değil). */
export function araliktaMi(x: number, a: CozulmusAralik | null): boolean {
  if (!a) return true;
  if (x < a.alt || x > a.ust) return false;
  if (x === a.alt && !a.altKapali) return false;
  if (x === a.ust && !a.ustKapali) return false;
  return true;
}

/** Aralık dışında NaN veren fonksiyon (kesiştirme, nokta oturtma, analiz). Uç noktalar çizim için dahil sayılır. */
export function kisitliFonksiyon(f: (x: number) => number, a: CozulmusAralik | null): (x: number) => number {
  if (!a) return f;
  return (x: number) => (x < a.alt || x > a.ust ? NaN : f(x));
}

/** Grafiğin uç noktaları (dünya koordinatı): sonlu sınırlar; açık uçta değer soldan / sağdan sınırla bulunur. */
export function ucNoktalari(f: (x: number) => number, a: CozulmusAralik | null): { x: number; y: number; kapali: boolean }[] {
  if (!a || !(a.alt <= a.ust)) return [];
  const uclar: { x: number; y: number; kapali: boolean }[] = [];
  const deger = (x: number, yon: 1 | -1) => {
    let y = f(x);
    // Uçta tanımsız ya da delikliyse (ör. (x² − 1)/(x − 1)) içeriden yaklaşarak değer bulunur
    for (let h = 1e-9; !Number.isFinite(y) && h < 1e-3; h *= 10) y = f(x + yon * h);
    return y;
  };
  if (Number.isFinite(a.alt)) {
    const y = deger(a.alt, 1);
    if (Number.isFinite(y)) uclar.push({ x: a.alt, y, kapali: a.altKapali && Number.isFinite(f(a.alt)) });
  }
  if (Number.isFinite(a.ust) && a.ust !== a.alt) {
    const y = deger(a.ust, -1);
    if (Number.isFinite(y)) uclar.push({ x: a.ust, y, kapali: a.ustKapali && Number.isFinite(f(a.ust)) });
  }
  return uclar;
}

/** Nesnenin ifadelerinde geçen değişken (kaydırıcı) adları: fonksiyon ifadesi ve aralık sınırları, ifadeli nokta. */
export function nesneDegiskenleri(o: MathObject): string[] {
  const ifadeler: string[] = [];
  if (o.type === 'function') {
    ifadeler.push(o.expression);
    if (!bos(o.tanimAraligi?.alt)) ifadeler.push(o.tanimAraligi!.alt!);
    if (!bos(o.tanimAraligi?.ust)) ifadeler.push(o.tanimAraligi!.ust!);
  } else if (o.type === 'point' && o.ifadeKonumu) {
    ifadeler.push(o.ifadeKonumu.x, o.ifadeKonumu.y);
  } else if (o.type === 'curve') {
    // Parametrik eğri: t eğrinin kendi değişkenidir, kaydırıcı sayılmaz
    return [...new Set([o.xIfade, o.yIfade, o.tAlt, o.tUst].flatMap((e) => extractVariableNames(e)))].filter((ad) => ad !== 't');
  }
  return [...new Set(ifadeler.flatMap((e) => extractVariableNames(e)))];
}

/** Kısa yazım: "[0; t]", "(−∞; 2)" … (fonksiyon etiketi ve listeler için) */
export function aralikYazimi(a: TanimAraligi, ifadeYaz: (s: string) => string = (s) => s): string {
  const alt = bos(a.alt) ? '−∞' : ifadeYaz(a.alt!.trim());
  const ust = bos(a.ust) ? '+∞' : ifadeYaz(a.ust!.trim());
  const sol = bos(a.alt) || a.altKapali === false ? '(' : '[';
  const sag = bos(a.ust) || a.ustKapali === false ? ')' : ']';
  return `${sol}${alt}; ${ust}${sag}`;
}

/**
 * İfadeli noktaları (ifadeKonumu) kaydırıcıların ve fonksiyonların ŞİMDİKİ değerleriyle yeniden konumlar. Hesaplanamayan
 * nokta son konumunda kalır. Hiçbir şey değişmediyse AYNI diziyi döndürür.
 */
export function ifadeliNoktalariGuncelle(objects: MathObject[]): MathObject[] {
  if (!objects.some((o) => o.type === 'point' && o.ifadeKonumu)) return objects;
  const kapsam = surguKapsami(objects);
  return withUserFunctions(objects, () => {
    let degisti = false;
    const sonuc = objects.map((o) => {
      if (o.type !== 'point' || !o.ifadeKonumu) return o;
      const x = sinirDegeri(o.ifadeKonumu.x, kapsam);
      const y = sinirDegeri(o.ifadeKonumu.y, kapsam);
      if (x === undefined || y === undefined || !Number.isFinite(x) || !Number.isFinite(y)) return o;
      if (Math.abs(x - o.x) < 1e-12 && Math.abs(y - o.y) < 1e-12) return o;
      degisti = true;
      return { ...o, x, y } as PointObject;
    });
    return degisti ? sonuc : objects;
  });
}

/** "(a + h; f(a + h))" ya da "(a + h, f(a + h))" → ["a + h", "f(a + h)"]; iki bileşen yoksa null. */
export function koordinatIfadeleri(metin: string): [string, string] | null {
  const m = /^\s*\((.*)\)\s*$/s.exec(metin);
  if (!m) return null;
  const ic = m[1];
  // Üst düzeydeki ayırıcı: önce ";" (Türkçe yazım), yoksa ","; parantez içindekiler sayılmaz
  for (const ayirici of [';', ',']) {
    let derinlik = 0;
    const yerler: number[] = [];
    for (let i = 0; i < ic.length; i++) {
      const c = ic[i];
      if (c === '(') derinlik++;
      else if (c === ')') derinlik--;
      else if (c === ayirici && derinlik === 0) yerler.push(i);
    }
    if (yerler.length === 1) {
      const x = ic.slice(0, yerler[0]).trim();
      const y = ic.slice(yerler[0] + 1).trim();
      return x && y ? [x, y] : null;
    }
  }
  return null;
}
