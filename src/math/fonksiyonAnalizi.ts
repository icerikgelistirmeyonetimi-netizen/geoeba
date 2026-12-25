/**
 * FONKSİYONUN NİTEL ÖZELLİKLERİ (bakanlık ekibinin isteği): kullanıcının tanımladığı her fonksiyon için
 * tanım ve görüntü kümesi, artan/azalan aralıklar, pozitif/negatif aralıklar, en büyük/en küçük ve yerel
 * ekstremum değerleri, sıfırlar, birebirlik/örtenlik, teklik/çiftlik ve periyot SAYISAL olarak bulunur.
 *
 * Saf modül: React, DOM ya da durum (store) bilgisi yoktur. Girdi yalnızca x ↦ f(x) kapanışıdır
 * (parametreler/sürgü değerleri önceden bağlanmış). f tanımsız yerde NaN/±∞ döndürebilir ya da fırlatabilir.
 *
 * DÜRÜSTLÜK KURALI: ekranda yanlış bir matematik cümlesi, eksik bir cümleden kötüdür. Bu yüzden:
 *  - Her özellik bir `kapsam` taşır: 'tumReel' (bütün tanım kümesi için doğrulandı), 'tanimAraligi'
 *    (kullanıcının kısıtladığı aralık için) ya da 'incelenenAralik' (yalnız sayısal olarak incelenen pencere
 *    için; arayüz "incelenen aralıkta" diye yazar).
 *  - Sayısal sonuç kararsız kaldığında `belirsiz: true` döner; tahmin yapılmaz ("Belirlenemedi").
 *
 * Yöntem (özet):
 *  1. Pencere (varsayılan [−50; 50]) sık ve düzgün örneklenir; π'nin basit katları, basit kökler ve 0 çevresi
 *     ayrıca örneklenir. Pencere kenarında taşma (|f| > 1e100), alttaşma ya da doygunluk (f yuvarlama sınırında
 *     bir sabite yapışıyor: 1/(1 + e^(−x))) varsa pencere orada kesilir. Pencere İÇİNDE taşma/alttaşma görülürse
 *     ilgili özellikler belirsiz döner (e^(1/x)).
 *  2. Fonksiyon sabit değilse ve tanım aralığı kısıtlı değilse periyot aranır (düzey kesişimlerinin farkları
 *     aday, aday periyotlar çok noktada doğrulanır, bölenleri de denenir, en küçüğü alınır; sık örneklenmiş
 *     periyot içinde eşit aralıklı tekrar görülürse yine bölünür). Periyodikse üç periyot sık örneklenir ve
 *     orta periyottaki temsilciler "k ∈ ℤ" ile yazılır. Pencerenin yarısından uzun periyot aranmaz.
 *  3. Çözünürlük denetimi: dört ardışık farkta iki kez yön değişiyorsa aralık sıklaştırılır; birkaç turda
 *     çözülemeyen salınım (x·sin(1/x) gibi) bölgeyi "çözümsüz" yapar → ilgili özellikler belirsiz.
 *  4. Tanım sınırları ikiye bölmeyle (~1e-15), kökler ikiye bölmeyle, ekstremumlar altın oran + eğim işaretiyle
 *     (~1e-10) bulunur; süreksizlik adayları daraltılarak kutup / sıçrama / sürekli diye ayrılır.
 *     Bulunan değerler doğrulanırsa "güzel" sayılara (tam sayı, basit kesir, π'nin katı, √2…) oturtulur.
 *  5. Pencere dışı (±1e6'ya kadar) seyrek çapalar ve çapa çevresindeki kısa yoklamalarla incelenir: kuyruk tekdüze
 *     (ve en çok bir kökle) davranıyorsa özellikler ±∞'a uzatılır, limit ±1e8'e kadar ondalık adımlarla bulunur;
 *     değilse sonuçlar "incelenen aralıkta" diye işaretlenir.
 *
 * Artan/azalan aralık kuralı (lise): fonksiyon uç noktada tanımlıysa uç KAPALI yazılır (x² azalan (−∞; 0],
 * artan [0; +∞)); 1/x azalan (−∞; 0) ve (0; +∞) — aralıklar AYRI listelenir, birleşimleri üzerinde iddia yoktur.
 * Sabit parçalar ne artan ne azalandır.
 */

import { koordinatMetni } from './coordinates';

// ================================================================================================ türler

/** Bir iddianın geçerli olduğu yer. */
export type Kapsam = 'tumReel' | 'tanimAraligi' | 'incelenenAralik';

/** Gerçel sayı aralığı; alt/ust ±Infinity olabilir (o uç her zaman açıktır). */
export interface Aralik {
  alt: number;
  ust: number;
  altKapali: boolean;
  ustKapali: boolean;
}

/**
 * Gerçel sayı kümesi: (⋃ aralıklar ∪ tekNoktalar) ∖ haric.
 * periyot null değilse her öğe x + kT (k ∈ ℤ) olarak tekrarlanır: tan'ın tanım kümesi
 * { araliklar: [ℝ], haric: [π/2], periyot: π }, tam sayılar { tekNoktalar: [0], periyot: 1 }.
 */
export interface ReelKume {
  araliklar: Aralik[];
  tekNoktalar: number[];
  haric: number[];
  periyot: number | null;
}

export interface OzellikDurumu {
  kapsam: Kapsam;
  /** Sayısal inceleme kesin sonuç vermedi; değer alanları boş/null bırakılır. */
  belirsiz: boolean;
  neden?: string;
}

export interface KumeOzelligi extends OzellikDurumu {
  kume: ReelKume;
}

export interface MonotonlukOzelligi extends OzellikDurumu {
  /** Fonksiyonun bu yönde olduğu aralıklar; her biri AYRI geçerlidir (birleşim üzerinde iddia yoktur). */
  araliklar: Aralik[];
  /** null değilse her aralık x + kT (k ∈ ℤ) olarak tekrarlanır. */
  periyot: number | null;
}

export type EkstremumTuru = 'maksimum' | 'minimum';

export interface Ekstremum {
  x: number;
  y: number;
  tur: EkstremumTuru;
  /** 'mutlak': bu değer aynı zamanda en büyük / en küçük değerdir. */
  nitelik: 'yerel' | 'mutlak';
  /** Tanım kümesinin uç noktasında (yalnız mutlak ekstremum olarak listelenir). */
  ucNoktada: boolean;
}

export interface EkstremumOzelligi extends OzellikDurumu {
  liste: Ekstremum[];
  /** null değilse her ekstremumun x'i x + kT (k ∈ ℤ) olarak tekrarlanır. */
  periyot: number | null;
  /** Fonksiyonun sabit olduğu bir parça var: o parçalardaki her nokta yerel ekstremumdur. */
  sabitParcaVar: boolean;
}

export interface MutlakDegerOzelligi extends OzellikDurumu {
  /** null: yok (fonksiyon bu değere ulaşmıyor ya da sınırsız). */
  deger: number | null;
  /** Değerin alındığı x'ler. */
  noktalar: ReelKume;
}

export interface MantikOzelligi extends OzellikDurumu {
  deger: boolean | null;
}

export type Parite = 'tek' | 'cift' | 'hemTekHemCift' | 'hicbiri';

export interface PariteOzelligi extends OzellikDurumu {
  deger: Parite | null;
  /** 'hicbiri' sonucunun nedeni tanım kümesinin simetrik olmaması mı? */
  simetrikDegil?: boolean;
}

export interface PeriyotOzelligi extends OzellikDurumu {
  /** Esas (en küçük pozitif) periyot; periyodik değilse null. */
  deger: number | null;
  /** Sabit fonksiyon: her pozitif sayı periyottur, esas periyot yoktur. */
  sabitFonksiyon: boolean;
}

export interface FonksiyonAnalizi {
  tanimKumesi: KumeOzelligi;
  goruntuKumesi: KumeOzelligi;
  artan: MonotonlukOzelligi;
  azalan: MonotonlukOzelligi;
  pozitif: KumeOzelligi;
  negatif: KumeOzelligi;
  enBuyuk: MutlakDegerOzelligi;
  enKucuk: MutlakDegerOzelligi;
  ekstremumlar: EkstremumOzelligi;
  sifirlar: KumeOzelligi;
  birebir: MantikOzelligi;
  /** ℝ'ye örtenlik (Türkiye müfredatında varsayılan değer kümesi ℝ). */
  orten: MantikOzelligi;
  parite: PariteOzelligi;
  periyot: PeriyotOzelligi;
  /** Sayısal olarak sık örneklenen x aralığı. */
  incelenenAralik: [number, number];
  /** Yapılan f(x) hesabı sayısı. */
  degerlendirmeSayisi: number;
}

export interface TanimAraligiSecenegi {
  alt?: number;
  ust?: number;
  altKapali?: boolean;
  ustKapali?: boolean;
}

export interface AnalizSecenekleri {
  /** Kullanıcının tanım kümesini kısıtlaması (ör. f(x) = x², [0; 2]); verilirse bütün sonuçlar ona göredir. */
  tanimAraligi?: TanimAraligiSecenegi;
  /** Sık örneklenecek pencere; varsayılan [−50; 50]. */
  pencere?: [number, number];
}

// ================================================================================================ sabitler

const EPS = Number.EPSILON;
const VARSAYILAN_PENCERE: [number, number] = [-50, 50];
/** Bir analizde en çok bu kadar f(x) hesabı (sürgü sürüklenirken takılmasın; aşılırsa sonuç belirsiz). */
const BUTCE = 150_000;
/** Taban ızgarası aralık sayısı (varsayılan pencerede adım 1/24). */
const IZGARA = 2400;
/** Periyodik çözümlemede periyot başına örnek. */
const PERIYOT_ORNEGI = 600;
const BUYUK = 1e100;
const KUCUK = 1e-100;

// ================================================================================================ güzel sayılar

type Temsil =
  | { tur: 'tam'; p: number }
  | { tur: 'kesir'; p: number; q: number }
  | { tur: 'pi'; p: number; q: number }
  | { tur: 'kok'; p: number; n: number; q: number };

const KESIR_PAYDALARI = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 100, 1000];
const PI_PAYDALARI = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 16, 18, 20, 24, 25, 30, 36, 40, 45, 50, 60, 90, 100, 180];
const KOK_ICLERI = [2, 3, 5, 6, 7, 10];
const KOK_PAYDALARI = [1, 2, 3, 4, 6];

function temsilDegeri(t: Temsil): number {
  switch (t.tur) {
    case 'tam': return t.p;
    case 'kesir': return t.p / t.q;
    case 'pi': return (t.p * Math.PI) / t.q;
    case 'kok': return (t.p * Math.sqrt(t.n)) / t.q;
  }
}

/** x'e tol (göreli) içinde yakın "güzel" sayının temsili: tam sayı, basit kesir, π'nin basit katı, basit kök. */
function guzelTemsil(x: number, tol = 1e-9): Temsil | null {
  if (!Number.isFinite(x)) return null;
  const t = tol * Math.max(1, Math.abs(x));
  const n = Math.round(x);
  if (Math.abs(x - n) <= t) return { tur: 'tam', p: n === 0 ? 0 : n };
  if (Math.abs(x) > 1e7) return null;
  for (const q of KESIR_PAYDALARI) {
    const p = Math.round(x * q);
    if (Math.abs(x - p / q) <= t) return { tur: 'kesir', p, q };
  }
  for (const q of PI_PAYDALARI) {
    const p = Math.round((x * q) / Math.PI);
    if (p !== 0 && Math.abs(p) <= 10000 && Math.abs(x - (p * Math.PI) / q) <= t) return { tur: 'pi', p, q };
  }
  for (const k of KOK_ICLERI) {
    const r = Math.sqrt(k);
    for (const q of KOK_PAYDALARI) {
      const p = Math.round((x * q) / r);
      if (p !== 0 && Math.abs(p) <= 100 && Math.abs(x - (p * r) / q) <= t) return { tur: 'kok', p, n: k, q };
    }
  }
  return null;
}

/** x'e yakın güzel sayı (yoksa null). */
function guzelAday(x: number, tol = 1e-9): number | null {
  const t = guzelTemsil(x, tol);
  return t ? temsilDegeri(t) : null;
}

/** Değeri (limit, ekstremum değeri) güzel sayıya oturtur; yakın değilse olduğu gibi bırakır. */
function degerTemizle(v: number): number {
  if (!Number.isFinite(v)) return v;
  const g = guzelAday(v, 1e-9);
  return g === null ? v : g;
}

const esitMi = (a: number, b: number, tol = 1e-9) =>
  a === b || (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)));

// ================================================================================================ hesap bağlamı

class ButceAsildi extends Error {}

interface Kisit {
  alt: number;
  ust: number;
  altKapali: boolean;
  ustKapali: boolean;
}

interface Baglam {
  f: (x: number) => number;
  sayac: number;
  kisit: Kisit | null;
  /** Bütün pencerede |f| bu eşiğin altındaysa fonksiyon sayısal olarak sıfırdır (sin²x + cos²x − 1 gibi). */
  sifirEsigi: number;
}

/** f(x) olduğu gibi (±Infinity korunur; taşma ile kutbu ayırmak için). Tanımsız → NaN. */
function hamDeger(b: Baglam, x: number): number {
  if (++b.sayac > BUTCE) throw new ButceAsildi();
  if (!Number.isFinite(x)) return NaN;
  const k = b.kisit;
  if (k && (x < k.alt || x > k.ust || (x === k.alt && !k.altKapali) || (x === k.ust && !k.ustKapali))) return NaN;
  let y: unknown;
  try {
    y = b.f(x);
  } catch {
    return NaN;
  }
  return typeof y === 'number' ? y : NaN;
}

/** Sonlu f(x) ya da NaN (tanımsız). */
function deg(b: Baglam, x: number): number {
  const y = hamDeger(b, x);
  if (!Number.isFinite(y)) return NaN;
  return Math.abs(y) <= b.sifirEsigi ? 0 : y;
}

const tanimli = (y: number) => !Number.isNaN(y);

/** Ardışık iki değer arasındaki farkın işareti; kayan nokta gürültüsü sıfır sayılır. */
function farkIsareti(y0: number, y1: number): -1 | 0 | 1 {
  const d = y1 - y0;
  if (Math.abs(d) <= 64 * EPS * Math.max(Math.abs(y0), Math.abs(y1))) return 0;
  return d > 0 ? 1 : -1;
}

// ================================================================================================ inceltme

/** iyi (tanımlı) ile kotu (tanımsız) arasındaki tanım sınırı: tanımlı kalan son nokta. */
function tanimSiniri(b: Baglam, iyi: number, kotu: number): number {
  for (let k = 0; k < 90; k++) {
    const m = (iyi + kotu) / 2;
    if (m === iyi || m === kotu) break;
    if (Math.abs(kotu - iyi) <= 1e-16 * Math.max(1e-300, Math.abs(iyi))) break;
    if (Number.isNaN(deg(b, m))) kotu = m;
    else iyi = m;
  }
  return iyi;
}

/** fa ile fc işaret değiştiriyor: ikiye bölmeyle kök (köşeli parantezin |f|'i küçük ucu) ve o uçtaki değer. */
function kokBol(b: Baglam, a: number, fa: number, c: number, fc: number): { x: number; y: number } {
  for (let k = 0; k < 120; k++) {
    const m = (a + c) / 2;
    if (m === a || m === c) break;
    const fm = deg(b, m);
    if (Number.isNaN(fm)) return { x: m, y: NaN };
    if (fm === 0) return { x: m, y: 0 };
    if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm; } else { c = m; fc = fm; }
  }
  return Math.abs(fa) <= Math.abs(fc) ? { x: a, y: fa } : { x: c, y: fc };
}

/** Kökü güzel sayıya oturtur; oturtulan değer en az aynı iyilikte kök değilse eski değer kalır. */
function kokYasla(b: Baglam, x: number, fx: number): number {
  const g = guzelAday(x, 1e-9);
  if (g === null || g === x) return x;
  const fg = deg(b, g);
  if (Number.isNaN(fg)) return x;
  if (fg === 0 || Math.abs(fg) <= Math.abs(fx)) return g;
  const d = 1e-6 * Math.max(1, Math.abs(g));
  const v = Math.max(Math.abs(deg(b, g - d)), Math.abs(deg(b, g + d)));
  return Number.isFinite(v) && Math.abs(fg) <= 1e-6 * v ? g : x;
}

/** [a, c] içinde tip = 1 ise en büyük, -1 ise en küçük değerin yeri (altın oran + eğim işaretiyle ikiye bölme). */
function ekstremumBul(b: Baglam, a: number, c: number, tip: 1 | -1): { x: number; y: number } {
  const h = (t: number) => {
    const y = deg(b, t);
    return Number.isNaN(y) ? -Infinity : tip * y;
  };
  const g = (Math.sqrt(5) - 1) / 2;
  let lo = a, hi = c;
  let x1 = hi - g * (hi - lo), x2 = lo + g * (hi - lo);
  let h1 = h(x1), h2 = h(x2);
  for (let k = 0; k < 60 && hi - lo > 1e-7 * Math.max(1, Math.abs(lo)); k++) {
    if (h1 >= h2) { hi = x2; x2 = x1; h2 = h1; x1 = hi - g * (hi - lo); h1 = h(x1); }
    else { lo = x1; x1 = x2; h1 = h2; x2 = lo + g * (hi - lo); h2 = h(x2); }
  }
  let x = h1 >= h2 ? x1 : x2;
  // Eğim işaretiyle ikiye bölme: düzgün tepede altın oranın ~1e-8 sınırını ~1e-10'a indirir.
  const e = 1e-6 * Math.max(1, Math.abs(x));
  const egim = (t: number) => h(t + e) - h(t - e);
  let L = Math.max(a, x - 4e-7 * Math.max(1, Math.abs(x)));
  let R = Math.min(c, x + 4e-7 * Math.max(1, Math.abs(x)));
  const eL = egim(L), eR = egim(R);
  if (Number.isFinite(eL) && Number.isFinite(eR) && eL > 0 && eR < 0) {
    for (let k = 0; k < 40; k++) {
      const m = (L + R) / 2;
      if (m === L || m === R) break;
      const em = egim(m);
      if (!Number.isFinite(em)) break;
      if (em > 0) L = m; else if (em < 0) R = m; else { L = R = m; break; }
    }
    const xm = (L + R) / 2;
    if (h(xm) >= h(x) - 4 * EPS * Math.abs(h(x))) x = xm;
  }
  let y = deg(b, x);
  // Güzel sayıya oturt: değer kötüleşmiyorsa.
  const gz = guzelAday(x, 1e-8);
  if (gz !== null && gz !== x && gz >= a && gz <= c) {
    const yg = deg(b, gz);
    if (tanimli(yg) && tip * yg >= tip * y - 1e-12 * Math.max(1, Math.abs(y))) {
      x = gz;
      y = yg;
    }
  }
  return { x, y };
}

/** Bir dizinin limiti (geometrik adımlarla yaklaşan örnekler): sayı, ±Infinity ya da NaN (belirlenemedi). */
function diziLimiti(vals: number[]): number {
  if (vals.length < 4 || vals.some((v) => Number.isNaN(v))) return NaN;
  const n = vals.length;
  const d: number[] = [];
  for (let i = 0; i + 1 < n; i++) d.push(vals[i + 1] - vals[i]);
  const son = d.slice(-3);
  if (son.every((v) => Math.abs(v) <= 8 * EPS * Math.max(1, Math.abs(vals[n - 1])))) return degerTemizle(vals[n - 1]);
  const oranlar: number[] = [];
  for (let i = d.length - 3; i + 1 < d.length; i++) {
    oranlar.push(d[i] === 0 ? 0 : Math.abs(d[i + 1] / d[i]));
  }
  const ayniYon = son.every((v) => Math.sign(v) === Math.sign(son[son.length - 1]) || v === 0);
  const rMax = Math.max(...oranlar), rMin = Math.min(...oranlar);
  if (rMax <= 0.5) {
    const r = oranlar[oranlar.length - 1];
    const L = vals[n - 1] + d[d.length - 1] * (r / (1 - r));
    return degerTemizle(L);
  }
  if (ayniYon && rMin >= 0.9) return son[son.length - 1] > 0 ? Infinity : -Infinity;
  return NaN;
}

/** p'ye yon (+1 sağdan, −1 soldan) tarafından yaklaşırken limit. */
function limitBul(b: Baglam, p: number, yon: 1 | -1): number {
  const s = Math.max(1, Math.abs(p));
  const vals: number[] = [];
  for (let k = 2; k <= 11; k++) {
    const x = p + yon * s * 10 ** -k;
    if (x === p) break;
    const y = hamDeger(b, x);
    if (y === Infinity || y === -Infinity) return y;
    vals.push(y);
  }
  return diziLimiti(vals);
}

/** x → yon·∞ limiti (±1e3 … ±1e8). Taşma ±∞, alttaşma 0 sayılır. */
function sonsuzLimit(b: Baglam, yon: 1 | -1): number {
  const vals: number[] = [];
  for (let k = 3; k <= 8; k++) {
    const y = hamDeger(b, yon * 10 ** k);
    if (y === Infinity || y === -Infinity) {
      const onceki = vals[vals.length - 1];
      return onceki !== undefined && Math.abs(onceki) > 1e20 && Math.sign(onceki) === Math.sign(y) ? y : NaN;
    }
    vals.push(y);
  }
  return diziLimiti(vals);
}

type Kopma =
  | { tur: 'surekli' }
  | { tur: 'tanimsiz'; x: number }
  | { tur: 'kutup'; x: number }
  | { tur: 'sicrama'; x: number };

/**
 * (x0, y0)–(x1, y1) arasında süreksizlik var mı? Aralık, farkın büyük olduğu yarıya doğru daraltılır:
 * sürekli fonksiyonda fark küçülür, sıçramada sabit kalır, kutupta büyür (fonksiyonCizimi.sureksizlikAra'nın
 * sınıflandıran sürümü).
 */
function kopmaSiniflandir(b: Baglam, x0: number, y0: number, x1: number, y1: number): Kopma {
  let a = x0, fa = y0, c = x1, fc = y1;
  const dizi: number[] = [Math.abs(fc - fa)];
  for (let k = 0; k < 90; k++) {
    const m = (a + c) / 2;
    if (!(m > a && m < c)) break;
    const fm = deg(b, m);
    if (Number.isNaN(fm)) return { tur: 'tanimsiz', x: m };
    if (Math.abs(fm - fa) >= Math.abs(fc - fm)) { c = m; fc = fm; } else { a = m; fa = fm; }
    const d = Math.abs(fc - fa);
    dizi.push(d);
    if (d <= 1e-13 * Math.max(1, Math.abs(fa))) return { tur: 'surekli' };
  }
  const n = dizi.length;
  const son = dizi[n - 1], once = dizi[Math.max(0, n - 17)];
  const r = once > 0 ? son / once : 1;
  const x = (a + c) / 2;
  if (r < 0.9) return { tur: 'surekli' };
  if (r > 1.1 || Math.max(Math.abs(fa), Math.abs(fc)) > 1e14) return { tur: 'kutup', x };
  return { tur: 'sicrama', x };
}

/** Kesişim/sınır noktasını güzel sayıya oturtur (yalnız konum; tanım durumu ayrıca denetlenir). */
function noktaYasla(x: number, tol = 1e-9): number {
  const g = guzelAday(x, tol);
  return g === null ? x : g;
}

/** Kayan noktada tam gösterilebilen (paydası 2'nin küçük kuvveti olan) sayı mı? */
const tamGosterilir = (x: number) => Number.isInteger(x * 4096);

// ================================================================================================ örnekleme

interface Ornekler {
  xs: number[];
  ys: number[];
}

/** Düzgün ızgara + π/12'nin katları + basit kökler + 0 çevresinde sık ızgara (sıralı, tekrarsız). */
function tabanNoktalari(a: number, c: number, n: number): number[] {
  const pts: number[] = [];
  for (let i = 0; i <= n; i++) pts.push(i === n ? c : a + ((c - a) * i) / n);
  const piAdim = Math.PI / 12;
  if ((c - a) / piAdim <= 3000) {
    for (let k = Math.ceil(a / piAdim); (k * Math.PI) / 12 <= c; k++) {
      const x = (k * Math.PI) / 12;
      if (x >= a) pts.push(x);
    }
  }
  const kokler = [Math.SQRT2, Math.sqrt(3), Math.sqrt(5), Math.sqrt(6), Math.sqrt(7), 2 * Math.SQRT2,
    Math.SQRT1_2, Math.sqrt(3) / 2, Math.sqrt(3) / 3, Math.E];
  for (const r of kokler) for (const x of [r, -r]) if (x > a && x < c) pts.push(x);
  if (a < 0.5 && c > -0.5 && c - a > 1) {
    for (let i = -96; i <= 96; i++) {
      const x = i / 192;
      if (x > a && x < c) pts.push(x);
    }
  }
  pts.sort((p, q) => p - q);
  const out: number[] = [];
  for (const x of pts) {
    if (out.length === 0 || x - out[out.length - 1] > 1e-12 * Math.max(1, Math.abs(x))) out.push(x);
  }
  return out;
}

/**
 * Pencere kenarındaki taşma (|f| > 1e100, ±∞) ya da alttaşma (0 < |f| < 1e-100) kuşağı: en az üç örnek
 * sürüyor ve kenara dayanıyorsa kesilecek yeni kenarın indeksi.
 */
/**
 * Pencere kenarında kayan nokta taşması: 'ust' (|f| > 1e100), 'alt' (0'a alttaşma) ya da 'doygun' (f bir c değerine
 * yuvarlama sınırında yaklaşıp tam c'ye eşit kalıyor: 1/(1 + e^(−x)), 1 − e^(−x²)). Kenar orada kesilir; ötesi
 * kuyrukta "tekdüze, limit" diye ele alınır.
 */
interface Tasma {
  tur: 'ust' | 'alt' | 'doygun';
  /** ust/alt: değerlerin işareti; doygun: sign(c − f) (içeriden yaklaşma yönü). */
  isaret: number;
  /** doygun: ulaşılan sınır değeri c. */
  deger?: number;
}

function kenarDoygunlugu(ham: number[], yon: 1 | -1): { idx: number; tasma: Tasma } | null {
  const n = ham.length;
  let i = yon === 1 ? n - 1 : 0;
  const c = ham[i];
  if (!Number.isFinite(c) || c === 0) return null;
  // c'nin 1e-12 göreli bandındaki kenar kuşağı (yuvarlama gürültüsü burada yön bilgisini yutar)
  let uzunluk = 0;
  while (i >= 0 && i < n && Number.isFinite(ham[i]) && Math.abs(ham[i] - c) <= 1e-12 * Math.abs(c)) { uzunluk++; i -= yon; }
  const j2 = i - yon, j3 = i - 2 * yon;
  if (uzunluk < 3 || j3 < 0 || j3 >= n) return null;
  const d = [c - ham[i], c - ham[j2], c - ham[j3]];
  if (!d.every(Number.isFinite)) return null;
  // Bandın hemen dışı da c'ye çok yakın olmalı (basamaktan sonra gelen sabit parça doygunluk değildir).
  if (Math.abs(d[0]) > 1e-6 * Math.abs(c)) return null;
  const s0 = Math.sign(d[0]);
  if (!(s0 !== 0 && Math.sign(d[1]) === s0 && Math.sign(d[2]) === s0 && Math.abs(d[0]) <= Math.abs(d[1]) && Math.abs(d[1]) <= Math.abs(d[2]))) return null;
  return { idx: i, tasma: { tur: 'doygun', isaret: s0, deger: c } };
}

function kenarTasmasi(ham: number[], yon: 1 | -1): { idx: number; tur: 'ust' | 'alt'; isaret: number } | null {
  const n = ham.length;
  let i = yon === 1 ? n - 1 : 0;
  let uzunluk = 0;
  let sifirDisi = false;
  let tur: 'ust' | 'alt' | null = null;
  let isaret = 0;
  while (i >= 0 && i < n) {
    const y = ham[i];
    if (Number.isNaN(y)) break;
    const buyuk = Math.abs(y) > BUYUK;
    const kucuk = Math.abs(y) < KUCUK;
    if (!buyuk && !kucuk) break;
    if (buyuk) {
      if (tur === 'alt') break;
      tur = 'ust';
      isaret = Math.sign(y);
      sifirDisi = true;
    } else {
      if (tur === 'ust') break;
      tur = 'alt';
      if (y !== 0) { sifirDisi = true; isaret = Math.sign(y); }
    }
    uzunluk++;
    i -= yon;
  }
  if (uzunluk < 3 || !sifirDisi || !tur || i < 0 || i >= n) return null;
  return { idx: i, tur, isaret };
}

/**
 * Çözünürlük denetimi: dört ardışık farkta (baskın sıçrama dışarıda) iki kez yön değişiyorsa aralıklar
 * sıklaştırılır. Birkaç turda çözülemeyen bölgeler döner (o bölgede sonuç belirsizdir).
 */
function salinimInceltme(b: Baglam, o: Ornekler): Array<[number, number]> {
  for (let tur = 0; tur < 9; tur++) {
    const { xs, ys } = o;
    const n = xs.length;
    const isaretli = new Uint8Array(Math.max(0, n - 1));
    let sayi = 0;
    for (let i = 0; i + 4 < n; i++) {
      let tamam = true;
      for (let k = i; k <= i + 4; k++) if (!tanimli(ys[k])) { tamam = false; break; }
      if (!tamam) continue;
      const d = [ys[i + 1] - ys[i], ys[i + 2] - ys[i + 1], ys[i + 3] - ys[i + 2], ys[i + 4] - ys[i + 3]];
      const s = [0, 1, 2, 3].map((k) => farkIsareti(ys[i + k], ys[i + k + 1]) as number);
      // Baskın sıçramalar (kutup, kutup üzerindeki tek örnek) yön sayımından çıkarılır.
      const sira = [0, 1, 2, 3].sort((p, q) => Math.abs(d[q]) - Math.abs(d[p]));
      const m = sira.map((k) => Math.abs(d[k]));
      if (m[0] > 2 * m[1]) s[sira[0]] = 0;
      else if (Math.abs(sira[0] - sira[1]) === 1 && Math.sign(d[sira[0]]) !== Math.sign(d[sira[1]])
        && m[1] > 8 * m[2] && m[0] <= 1.5 * m[1]) {
        // Tek örneklik sivri tepe (kutbun üstüne düşen örnek): iki fark birlikte çıkarılır.
        s[sira[0]] = 0;
        s[sira[1]] = 0;
      }
      let onceki = 0, degisim = 0;
      for (const v of s) {
        if (v === 0) continue;
        if (onceki !== 0 && v !== onceki) degisim++;
        onceki = v;
      }
      if (degisim >= 2) for (let k = i; k < i + 4; k++) if (!isaretli[k]) { isaretli[k] = 1; sayi++; }
    }
    if (sayi === 0) return [];
    if (tur === 8 || sayi > 4000) {
      const bolgeler: Array<[number, number]> = [];
      for (let k = 0; k < n - 1; k++) {
        if (!isaretli[k]) continue;
        const son = bolgeler[bolgeler.length - 1];
        if (son && son[1] >= xs[k]) son[1] = xs[k + 1];
        else bolgeler.push([xs[k], xs[k + 1]]);
      }
      return bolgeler;
    }
    const yx: number[] = [], yy: number[] = [];
    for (let k = 0; k < n; k++) {
      yx.push(xs[k]);
      yy.push(ys[k]);
      if (k < n - 1 && isaretli[k]) {
        const m = (xs[k] + xs[k + 1]) / 2;
        if (m > xs[k] && m < xs[k + 1]) { yx.push(m); yy.push(deg(b, m)); }
      }
    }
    o.xs = yx;
    o.ys = yy;
  }
  return [];
}

// ================================================================================================ parçalar

type UcNedeni = 'tanim' | 'kutup' | 'sicrama' | 'pencere' | 'kisit';

/** Sürekli bir parçanın ucu: kapalıysa değer f(x), açıksa limit (±∞; NaN = bilinmiyor). */
interface Uc {
  x: number;
  kapali: boolean;
  deger: number;
  neden: UcNedeni;
}

interface MonotonParca extends Aralik {
  yon: -1 | 0 | 1;
  altDeger: number;
  ustDeger: number;
}

interface Donum {
  x: number;
  y: number;
  tur: EkstremumTuru;
}

interface IsaretParcasi {
  aralik: Aralik;
  isaret: 1 | -1;
}

interface Goruntu extends Aralik {}

/** Grafiğin kopmasız bir parçası (tanım boşluğu, kutup ya da sıçrama ile ayrılır). */
interface Segment {
  sol: Uc;
  sag: Uc;
  xs: number[];
  ys: number[];
  parcalar: MonotonParca[];
  donumler: Donum[];
  kokler: number[];
  sifirAraliklari: Aralik[];
  isaretler: IsaretParcasi[];
  goruntu: Goruntu | null;
}

interface Sicrama {
  x: number;
  v: number;
  solLimit: number;
  sagLimit: number;
}

interface PencereAnalizi {
  a: number;
  c: number;
  segmentler: Segment[];
  sicramalar: Sicrama[];
  cozumsuz: Array<[number, number]>;
  supheliUc: boolean;
  /** Pencere içinde taşma/alttaşma görüldü (değerler kayan noktanın sınırında; sonuçlar güvenilmez). */
  sayisalTasma: boolean;
  solTasma: Tasma | null;
  sagTasma: Tasma | null;
  ornekler: Ornekler;
}

type KenarTuru = 'kisit' | 'kuyruk' | 'yapay';

interface Kesik {
  x: number;
  sol: Uc;
  sag: Uc;
  tek?: { x: number; y: number };
}

function yeniSegment(sol: Uc, sag: Uc, xs: number[], ys: number[]): Segment {
  return { sol, sag, xs, ys, parcalar: [], donumler: [], kokler: [], sifirAraliklari: [], isaretler: [], goruntu: null };
}

/** Tanımlı (iyi) ile tanımsız (kotu) örnek arasındaki tanım sınırı. */
function sinirUcu(b: Baglam, iyi: number, kotu: number): { uc: Uc; supheli: boolean } {
  const p = tanimSiniri(b, iyi, kotu);
  const ic: 1 | -1 = iyi > kotu ? 1 : -1;
  // Dışarıda bir aralık boyunca ±∞ dönüyorsa bu tanımsızlık değil sayısal taşmadır (e^(1/x), 0'ın sağı).
  const dis = hamDeger(b, p - ic * 1e-6 * Math.max(1, Math.abs(p)));
  if (dis === Infinity || dis === -Infinity) return { uc: { x: p, kapali: false, deger: NaN, neden: 'tanim' }, supheli: true };
  const gz = guzelAday(p);
  const g = gz ?? p;
  if (gz !== null) {
    const vg = deg(b, g);
    if (tanimli(vg)) return { uc: { x: g, kapali: true, deger: vg, neden: 'tanim' }, supheli: false };
    const L = limitBul(b, g, ic);
    // Kayan noktada tam yazılamayan sınır (√2 gibi): f(g) yuvarlama yüzünden tanımsız çıkabilir; limit sonluysa uç kapalı.
    if (!tamGosterilir(g) && Number.isFinite(L)) return { uc: { x: g, kapali: true, deger: L, neden: 'tanim' }, supheli: false };
    return { uc: { x: g, kapali: false, deger: L, neden: 'tanim' }, supheli: Number.isNaN(L) };
  }
  // Güzel sayı değil: tanımlı son noktanın değeri yanıltabilir (ln'de −36 gibi); limit karar verir.
  const L = limitBul(b, p, ic);
  if (Number.isFinite(L)) return { uc: { x: p, kapali: true, deger: L, neden: 'tanim' }, supheli: false };
  return { uc: { x: p, kapali: false, deger: L, neden: 'tanim' }, supheli: Number.isNaN(L) };
}

/** Tek bir noktada tanımsızlık ya da kutup: iki yandan limitler. */
function noktaKesigi(b: Baglam, x: number, neden: UcNedeni): Kesik {
  const p = noktaYasla(x);
  const L1 = limitBul(b, p, -1), L2 = limitBul(b, p, 1);
  const n1: UcNedeni = Number.isFinite(L1) ? neden === 'kutup' ? 'tanim' : neden : 'kutup';
  const n2: UcNedeni = Number.isFinite(L2) ? neden === 'kutup' ? 'tanim' : neden : 'kutup';
  return { x: p, sol: { x: p, kapali: false, deger: L1, neden: n1 }, sag: { x: p, kapali: false, deger: L2, neden: n2 } };
}

/** Tanımlı bir koşu içinde (xs[s..e]) kökleri ve süreksizlikleri bulur. */
function kosuyuTara(
  b: Baglam, xs: number[], ys: number[], s: number, e: number,
  durum: { supheli: boolean; sicramalar: Sicrama[] },
): Kesik[] {
  const kesikler: Kesik[] = [];
  const adaylar = new Set<number>();
  const egimler: number[] = [];
  for (let k = s; k < e; k++) egimler.push(Math.abs((ys[k + 1] - ys[k]) / (xs[k + 1] - xs[k])));
  for (let k = s; k < e; k++) {
    const y0 = ys[k], y1 = ys[k + 1];
    if (y0 * y1 < 0) { adaylar.add(k); continue; }
    if (farkIsareti(y0, y1) === 0) continue;
    // Yerel ortanca eğimden çok dik aralık: sıçrama ya da kutup adayı.
    const komsu: number[] = [];
    for (let j = Math.max(s, k - 4); j <= Math.min(e - 1, k + 4); j++) if (j !== k) komsu.push(egimler[j - s]);
    if (komsu.length === 0) continue;
    komsu.sort((p, q) => p - q);
    const ortanca = komsu[Math.floor(komsu.length / 2)];
    if (egimler[k - s] > 4 * ortanca) adaylar.add(k);
  }
  for (let k = s + 1; k < e; k++) {
    if (Math.abs(ys[k]) > 4 * Math.max(Math.abs(ys[k - 1]), Math.abs(ys[k + 1])) + 1e-12) {
      adaylar.add(k - 1);
      adaylar.add(k);
    }
  }
  const sirali = [...adaylar].sort((p, q) => p - q);
  for (const k of sirali) {
    const x0 = xs[k], x1 = xs[k + 1], y0 = ys[k], y1 = ys[k + 1];
    if (y0 * y1 < 0) {
      const r = kokBol(b, x0, y0, x1, y1);
      if (tanimli(r.y) && Math.abs(r.y) <= 1e-7 * Math.max(Math.abs(y0), Math.abs(y1))) continue; // sürekli kök
    }
    const kopma = kopmaSiniflandir(b, x0, y0, x1, y1);
    if (kopma.tur === 'surekli') continue;
    if (kopma.tur === 'tanimsiz') {
      const l = tanimSiniri(b, x0, kopma.x), r = tanimSiniri(b, x1, kopma.x);
      if (r - l <= 1e-9 * Math.max(1, Math.abs(l))) {
        kesikler.push(noktaKesigi(b, (l + r) / 2, 'tanim'));
      } else {
        const sl = sinirUcu(b, x0, kopma.x), sr = sinirUcu(b, x1, kopma.x);
        if (sl.supheli || sr.supheli) durum.supheli = true;
        kesikler.push({ x: (sl.uc.x + sr.uc.x) / 2, sol: sl.uc, sag: sr.uc });
      }
      continue;
    }
    if (kopma.tur === 'kutup') {
      kesikler.push(noktaKesigi(b, kopma.x, 'kutup'));
      continue;
    }
    // Sıçrama: nokta hangi yana ait?
    const p = noktaYasla(kopma.x);
    const v = deg(b, p);
    const L1 = limitBul(b, p, -1), L2 = limitBul(b, p, 1);
    if (!tanimli(v)) {
      kesikler.push({ x: p, sol: { x: p, kapali: false, deger: L1, neden: 'sicrama' }, sag: { x: p, kapali: false, deger: L2, neden: 'sicrama' } });
      continue;
    }
    durum.sicramalar.push({ x: p, v, solLimit: L1, sagLimit: L2 });
    const sagda = Number.isFinite(L2) && esitMi(v, L2);
    const solda = !sagda && Number.isFinite(L1) && esitMi(v, L1);
    kesikler.push({
      x: p,
      sol: { x: p, kapali: solda, deger: solda ? v : L1, neden: 'sicrama' },
      sag: { x: p, kapali: sagda, deger: sagda ? v : L2, neden: 'sicrama' },
      tek: !sagda && !solda ? { x: p, y: v } : undefined,
    });
  }
  kesikler.sort((p, q) => p.x - q.x);
  const tekil: Kesik[] = [];
  for (const k of kesikler) {
    const son = tekil[tekil.length - 1];
    if (son && Math.abs(son.x - k.x) <= 1e-9 * Math.max(1, Math.abs(k.x))) continue;
    tekil.push(k);
  }
  return tekil;
}

/** Örneklerden segmentleri kurar (tanım sınırları, kutuplar, sıçramalar). */
function segmentleriKur(
  b: Baglam, o: Ornekler, solTur: KenarTuru, sagTur: KenarTuru,
): { segmentler: Segment[]; sicramalar: Sicrama[]; supheli: boolean } {
  const { xs, ys } = o;
  const n = xs.length;
  const durum = { supheli: false, sicramalar: [] as Sicrama[] };
  const segmentler: Segment[] = [];
  const kenarNedeni = (t: KenarTuru): UcNedeni => (t === 'kisit' ? 'kisit' : 'pencere');
  let i = 0;
  while (i < n) {
    if (!tanimli(ys[i])) { i++; continue; }
    const s = i;
    while (i + 1 < n && tanimli(ys[i + 1])) i++;
    const e = i;
    i++;
    let solUc: Uc;
    if (s === 0) solUc = { x: xs[0], kapali: true, deger: ys[0], neden: kenarNedeni(solTur) };
    else {
      const r = sinirUcu(b, xs[s], xs[s - 1]);
      if (r.supheli) durum.supheli = true;
      solUc = r.uc;
    }
    let sagUc: Uc;
    if (e === n - 1) sagUc = { x: xs[n - 1], kapali: true, deger: ys[n - 1], neden: kenarNedeni(sagTur) };
    else {
      const r = sinirUcu(b, xs[e], xs[e + 1]);
      if (r.supheli) durum.supheli = true;
      sagUc = r.uc;
    }
    const kesikler = kosuyuTara(b, xs, ys, s, e, durum);
    const tol = (x: number) => 1e-12 * Math.max(1, Math.abs(x));
    let bas = solUc;
    let k = s;
    for (const kesik of [...kesikler, null]) {
      const son = kesik ? kesik.sol : sagUc;
      while (k <= e && xs[k] <= bas.x + tol(bas.x)) k++;
      const ux: number[] = [], uy: number[] = [];
      while (k <= e && xs[k] < son.x - tol(son.x)) { ux.push(xs[k]); uy.push(ys[k]); k++; }
      if (bas.kapali) { ux.unshift(bas.x); uy.unshift(bas.deger); }
      if (son.kapali && son.x > bas.x) { ux.push(son.x); uy.push(son.deger); }
      if (bas.x < son.x || (bas.x === son.x && bas.kapali)) segmentler.push(yeniSegment(bas, son, ux, uy));
      if (!kesik) break;
      if (kesik.tek) {
        const u: Uc = { x: kesik.tek.x, kapali: true, deger: kesik.tek.y, neden: 'sicrama' };
        segmentler.push(yeniSegment(u, { ...u }, [u.x], [u.deger]));
      }
      bas = kesik.sag;
    }
  }
  return { segmentler, sicramalar: durum.sicramalar, supheli: durum.supheli };
}

// ================================================================================================ segment özellikleri

interface Kirilma {
  x: number;
  y: number;
}

/** Sabitliğin başladığı/bittiği yer: dogru (|f − c| küçük) ile yanlis arasında ikiye bölme. */
function sabitSiniri(b: Baglam, c: number, dogru: number, yanlis: number): number {
  const tol = 64 * EPS * Math.max(1, Math.abs(c));
  for (let k = 0; k < 70; k++) {
    const m = (dogru + yanlis) / 2;
    if (m === dogru || m === yanlis) break;
    const v = deg(b, m);
    if (tanimli(v) && Math.abs(v - c) <= tol) dogru = m; else yanlis = m;
  }
  const g = noktaYasla(dogru);
  const vg = deg(b, g);
  return tanimli(vg) && Math.abs(vg - c) <= tol ? g : dogru;
}

/** Segmentin monoton parçaları, dönüm noktaları, kökleri, işaret parçaları ve görüntüsü. */
function segmentiIncele(b: Baglam, seg: Segment): void {
  const { sol, sag } = seg;
  let xs = seg.xs, ys = seg.ys;
  // Dar segmentte yeterli örnek yoksa iç noktalar eklenir.
  if (sol.x < sag.x && xs.length < 4 && Number.isFinite(sol.x) && Number.isFinite(sag.x)) {
    const ek: Array<[number, number]> = xs.map((x, i) => [x, ys[i]]);
    for (let j = 1; j <= 5; j++) {
      const x = sol.x + ((sag.x - sol.x) * j) / 6;
      const y = deg(b, x);
      if (tanimli(y)) ek.push([x, y]);
    }
    ek.sort((p, q) => p[0] - q[0]);
    xs = ek.map((p) => p[0]);
    ys = ek.map((p) => p[1]);
  }
  // Tek başına sıfır fark (iki örnek tesadüfen eşit): ara nokta eklenir.
  if (xs.length >= 2) {
    const nx = [xs[0]], ny = [ys[0]];
    for (let k = 0; k + 1 < xs.length; k++) {
      if (farkIsareti(ys[k], ys[k + 1]) === 0) {
        const once = k > 0 ? farkIsareti(ys[k - 1], ys[k]) : 1;
        const sonra = k + 2 < xs.length ? farkIsareti(ys[k + 1], ys[k + 2]) : 1;
        if (once !== 0 && sonra !== 0) {
          const mx = (xs[k] + xs[k + 1]) / 2;
          const my = deg(b, mx);
          if (tanimli(my) && farkIsareti(ys[k], my) !== 0) { nx.push(mx); ny.push(my); }
        }
      }
      nx.push(xs[k + 1]);
      ny.push(ys[k + 1]);
    }
    xs = nx;
    ys = ny;
  }
  seg.xs = xs;
  seg.ys = ys;
  const m = xs.length;

  // Tek noktalık segment
  if (m <= 1 || sol.x === sag.x) {
    const v = m >= 1 ? ys[0] : sol.deger;
    const x = m >= 1 ? xs[0] : sol.x;
    seg.goruntu = { alt: v, ust: v, altKapali: true, ustKapali: true };
    if (v === 0) seg.kokler = [x];
    else seg.isaretler = [{ aralik: { alt: x, ust: x, altKapali: true, ustKapali: true }, isaret: v > 0 ? 1 : -1 }];
    return;
  }

  // ---- monotonluk koşuları
  type Kosu = { s: -1 | 0 | 1; i0: number; i1: number };
  const ham: Kosu[] = [];
  for (let k = 0; k + 1 < m; k++) {
    const s = farkIsareti(ys[k], ys[k + 1]);
    const son = ham[ham.length - 1];
    if (son && son.s === s) son.i1 = k + 1;
    else ham.push({ s, i0: k, i1: k + 1 });
  }
  // Bir-iki farklık sıfır koşusu (yuvarlama ya da tepenin iki yanındaki eşit örnekler) gerçek sabit parça
  // sayılmaz: komşu tekdüze koşuya katılır.
  const kosular: Kosu[] = [];
  for (let j = 0; j < ham.length; j++) {
    const r = ham[j];
    if (r.s === 0 && r.i1 - r.i0 <= 2 && ham.length > 1) {
      const onceki = kosular[kosular.length - 1];
      if (onceki) { onceki.i1 = r.i1; continue; }
      const sonraki = ham[j + 1];
      if (sonraki) { sonraki.i0 = r.i0; continue; }
    }
    const onceki = kosular[kosular.length - 1];
    if (onceki && onceki.s === r.s) onceki.i1 = r.i1;
    else kosular.push({ ...r });
  }
  const kirilmalar: Kirilma[] = [];
  const dokunmaAdaylari: Array<{ x: number; y: number; v: number }> = [];
  for (let j = 0; j + 1 < kosular.length; j++) {
    const A = kosular[j], B = kosular[j + 1];
    const k = A.i1;
    if (A.s !== 0 && B.s !== 0) {
      const tip: 1 | -1 = A.s === 1 ? 1 : -1;
      const e = ekstremumBul(b, xs[k - 1], xs[k + 1], tip);
      let x = e.x, y = e.y;
      if (!tanimli(y) || tip * y < tip * ys[k]) { x = xs[k]; y = ys[k]; }
      kirilmalar.push({ x, y });
      seg.donumler.push({ x, y, tur: tip === 1 ? 'maksimum' : 'minimum' });
      dokunmaAdaylari.push({ x, y, v: Math.max(Math.abs(ys[k - 1]), Math.abs(ys[k + 1])) });
    } else if (A.s !== 0) {
      const c = ys[k];
      kirilmalar.push({ x: sabitSiniri(b, c, xs[k], xs[k - 1]), y: c });
    } else {
      const c = ys[k];
      kirilmalar.push({ x: sabitSiniri(b, c, xs[k], xs[k + 1]), y: c });
    }
  }
  for (let j = 0; j < kosular.length; j++) {
    const bas = j === 0 ? null : kirilmalar[j - 1];
    const son = j === kosular.length - 1 ? null : kirilmalar[j];
    seg.parcalar.push({
      alt: bas ? bas.x : sol.x,
      ust: son ? son.x : sag.x,
      altKapali: bas ? true : sol.kapali,
      ustKapali: son ? true : sag.kapali,
      altDeger: bas ? bas.y : sol.deger,
      ustDeger: son ? son.y : sag.deger,
      yon: kosular[j].s,
    });
  }

  // ---- kökler
  for (const p of seg.parcalar) {
    if (p.yon === 0 && p.altDeger === 0) {
      seg.sifirAraliklari.push({ alt: p.alt, ust: p.ust, altKapali: p.altKapali, ustKapali: p.ustKapali });
    }
  }
  const sifirIcinde = (x: number) => seg.sifirAraliklari.some((z) => x >= z.alt - 1e-12 && x <= z.ust + 1e-12);
  const kokler: number[] = [];
  for (let k = 0; k < m; k++) {
    if (ys[k] === 0) kokler.push(xs[k]);
    if (k + 1 < m && ys[k] * ys[k + 1] < 0) {
      const r = kokBol(b, xs[k], ys[k], xs[k + 1], ys[k + 1]);
      if (tanimli(r.y)) kokler.push(kokYasla(b, r.x, r.y));
    }
  }
  for (const d of dokunmaAdaylari) {
    if (d.y === 0 || Math.abs(d.y) <= 1e-14 * d.v) kokler.push(d.x);
  }
  kokler.sort((p, q) => p - q);
  for (const x of kokler) {
    if (sifirIcinde(x)) continue;
    const son = seg.kokler[seg.kokler.length - 1];
    if (son !== undefined && Math.abs(son - x) <= 1e-9 * Math.max(1, Math.abs(x))) continue;
    seg.kokler.push(x);
  }

  // ---- işaret parçaları
  const sifirlar: Array<[number, number]> = [
    ...seg.kokler.map((x): [number, number] => [x, x]),
    ...seg.sifirAraliklari.map((z): [number, number] => [z.alt, z.ust]),
  ].sort((p, q) => p[0] - q[0]);
  const isaretBul = (u: number, v: number): 0 | 1 | -1 => {
    for (let k = 0; k < m; k++) {
      if (xs[k] > u && xs[k] < v && ys[k] !== 0) return ys[k] > 0 ? 1 : -1;
    }
    if (!Number.isFinite(u) || !Number.isFinite(v)) return 0;
    const y = deg(b, (u + v) / 2);
    return tanimli(y) && y !== 0 ? (y > 0 ? 1 : -1) : 0;
  };
  let curX = sol.x;
  let curKapali = sol.kapali && sol.deger !== 0;
  const parcaEkle = (ust: number, ustKapali: boolean) => {
    if (!(ust > curX)) return;
    const s = isaretBul(curX, ust);
    if (s !== 0) seg.isaretler.push({ aralik: { alt: curX, ust, altKapali: curKapali, ustKapali }, isaret: s });
  };
  for (const [za, zu] of sifirlar) {
    parcaEkle(za, false);
    curX = zu;
    curKapali = false;
  }
  parcaEkle(sag.x, sag.kapali && sag.deger !== 0);

  // ---- görüntü
  let lo = Infinity, hi = -Infinity, loA = false, hiA = false, belirsiz = false;
  const aday = (v: number, alinir: boolean) => {
    if (Number.isNaN(v)) { belirsiz = true; return; }
    if (esitMi(v, lo, 1e-12) && Number.isFinite(v)) loA = loA || alinir;
    else if (v < lo) { lo = v; loA = alinir; }
    if (esitMi(v, hi, 1e-12) && Number.isFinite(v)) hiA = hiA || alinir;
    else if (v > hi) { hi = v; hiA = alinir; }
  };
  for (const y of ys) aday(y, true);
  for (const d of seg.donumler) aday(d.y, true);
  aday(sol.deger, sol.kapali);
  aday(sag.deger, sag.kapali);
  seg.goruntu = belirsiz ? null : {
    alt: lo, ust: hi, altKapali: loA && Number.isFinite(lo), ustKapali: hiA && Number.isFinite(hi),
  };
}

/** Pencerenin ayrıntılı incelemesi (taban örnekleri verilebilir). */
function pencereyiIncele(
  b: Baglam, a: number, c: number, solTur: KenarTuru, sagTur: KenarTuru, n: number,
  hazir?: { xs: number[]; ham: number[] },
): PencereAnalizi {
  const xs0 = hazir ? hazir.xs : tabanNoktalari(a, c, n);
  const ham = hazir ? hazir.ham : xs0.map((x) => hamDeger(b, x));
  let bas = 0, son = xs0.length - 1;
  let solTasma: PencereAnalizi['solTasma'] = null, sagTasma: PencereAnalizi['sagTasma'] = null;
  if (sagTur === 'kuyruk') {
    const t = kenarTasmasi(ham, 1);
    const dg = t ? null : kenarDoygunlugu(ham, 1);
    if (t) { son = t.idx; sagTasma = { tur: t.tur, isaret: t.isaret }; }
    else if (dg) { son = dg.idx; sagTasma = dg.tasma; }
  }
  if (solTur === 'kuyruk') {
    const t = kenarTasmasi(ham, -1);
    const dg = t ? null : kenarDoygunlugu(ham, -1);
    if (t && t.idx < son) { bas = t.idx; solTasma = { tur: t.tur, isaret: t.isaret }; }
    else if (dg && dg.idx < son) { bas = dg.idx; solTasma = dg.tasma; }
  }
  const xs = xs0.slice(bas, son + 1);
  const hk = ham.slice(bas, son + 1);
  const ys = hk.map((y) => (Number.isFinite(y) ? y : NaN));
  const asiri = (y: number) => Math.abs(y) > BUYUK || (y !== 0 && Math.abs(y) < KUCUK);
  const sayisalTasma = hk.some((y, i) => {
    if (Number.isNaN(y)) return false;
    if (Number.isFinite(y)) return asiri(y) && Math.abs(y) > b.sifirEsigi;
    const k1 = hk[i - 1], k2 = hk[i + 1];
    return (k1 !== undefined && !Number.isNaN(k1) && Math.abs(k1) > BUYUK) || (k2 !== undefined && !Number.isNaN(k2) && Math.abs(k2) > BUYUK);
  });
  const o: Ornekler = { xs, ys: ys.map((y) => (Math.abs(y) <= b.sifirEsigi ? 0 : y)) };
  const cozumsuz = salinimInceltme(b, o);
  const kur = segmentleriKur(b, o, solTasma ? 'kuyruk' : solTur, sagTasma ? 'kuyruk' : sagTur);
  for (const seg of kur.segmentler) segmentiIncele(b, seg);
  return {
    a: xs[0], c: xs[xs.length - 1], segmentler: kur.segmentler, sicramalar: kur.sicramalar,
    cozumsuz, supheliUc: kur.supheli, sayisalTasma, solTasma, sagTasma, ornekler: o,
  };
}

// ================================================================================================ kuyruklar (pencere dışı)

interface Kuyruk {
  evcil: boolean;
  /** Pencere kenarı tanımsız ve kuyrukta da hiç tanımlı nokta yok. */
  tumuTanimsiz: boolean;
  /** Kuyrukta (artan x yönünde) değerlerin yönü. */
  yon: -1 | 0 | 1;
  /** Merdiven gibi: azalmayan/artmayan ama sabit basamaklı (taban fonksiyonu). */
  basamak: boolean;
  /** Dış segmentin yeni ucu (±∞ ya da kuyruktaki tanım sınırı). */
  uc: Uc | null;
  kok: number | null;
  /** Kenarın hemen ötesindeki değerlerin işareti. */
  ilkIsaret: -1 | 0 | 1;
}

const VAHSI: Kuyruk = { evcil: false, tumuTanimsiz: false, yon: 0, basamak: false, uc: null, kok: null, ilkIsaret: 0 };

/**
 * Pencerenin kenar ötesini (±1e6'ya kadar) seyrek çapalar ve her çapanın çevresindeki kısa yoklamalarla
 * inceler. Tekdüze (en çok bir kökle) davranıyorsa "evcil" döner: özellikler sonsuza uzatılabilir.
 */
function kuyrukIncele(
  b: Baglam, kenar: number, kenarDeger: number, yon: 1 | -1,
  tasma: Tasma | null,
): Kuyruk {
  const sonsuz = yon * Infinity;
  if (tasma && tasma.tur === 'doygun') {
    // c'ye (alttan isaret > 0, üstten isaret < 0) yaklaşıyor: sağ kuyrukta artış yönü isaret, solda tersi.
    const c = tasma.deger ?? NaN;
    return {
      evcil: true, tumuTanimsiz: false, yon: tasma.isaret * yon > 0 ? 1 : -1, basamak: false,
      uc: { x: sonsuz, kapali: false, deger: c, neden: 'pencere' }, kok: null, ilkIsaret: c > 0 ? 1 : -1,
    };
  }
  if (tasma) {
    const deger = tasma.tur === 'ust' ? tasma.isaret * Infinity : 0;
    const artis = (tasma.tur === 'ust' ? 1 : -1) * tasma.isaret * yon;
    return {
      evcil: true, tumuTanimsiz: false, yon: artis > 0 ? 1 : -1, basamak: false,
      uc: { x: sonsuz, kapali: false, deger, neden: 'pencere' }, kok: null, ilkIsaret: tasma.isaret > 0 ? 1 : -1,
    };
  }
  // Çapalar (dışa doğru sıralı) ve kümeler
  const J = 28;
  const kumeler: number[][] = [];
  const noktalar: number[] = [];
  for (let j = 0; j <= J; j++) {
    const X = kenar + yon * 10 ** (-1 + (7 * j) / J);
    const kume = [X, X + yon * 0.37, X + yon * 0.74, X + yon * 1.11, X + yon * 1.48];
    kumeler.push(kume);
    noktalar.push(...kume);
  }
  noktalar.sort((p, q) => yon * (p - q));
  const degerler = new Map<number, number>();
  let tasmaTuru: 'ust' | 'alt' | null = null;
  let onceki = kenarDeger;
  const kx: number[] = [], ky: number[] = [];
  for (const x of noktalar) {
    const y0 = hamDeger(b, x);
    const y = Math.abs(y0) <= b.sifirEsigi ? 0 : y0;
    degerler.set(x, y);
    if (tasmaTuru) continue;
    const buyuk = Math.abs(y) > BUYUK || ((y === Infinity || y === -Infinity) && Math.abs(onceki) > 1e20);
    const kucuk = !Number.isNaN(y) && Math.abs(y) < KUCUK && (y !== 0 || (onceki !== 0 && Math.abs(onceki) < 1e-50));
    if (buyuk) { tasmaTuru = 'ust'; continue; }
    if (kucuk) { tasmaTuru = 'alt'; continue; }
    kx.push(x);
    ky.push(Number.isFinite(y) ? y : NaN);
    onceki = y;
  }
  if (!tanimli(kenarDeger)) {
    return ky.every((y) => !tanimli(y)) && !tasmaTuru
      ? { evcil: true, tumuTanimsiz: true, yon: 0, basamak: false, uc: null, kok: null, ilkIsaret: 0 }
      : VAHSI;
  }
  // Tanımlı önek + tanımsız sonek
  let u = ky.findIndex((y) => !tanimli(y));
  if (u >= 0 && ky.slice(u).some(tanimli)) return VAHSI;
  if (u >= 0 && tasmaTuru) return VAHSI;
  if (u < 0) u = ky.length;
  // Artan x sırasında değerler (kenar dahil)
  let vx = [kenar, ...kx.slice(0, u)], vy = [kenarDeger, ...ky.slice(0, u)];
  if (yon === -1) { vx = vx.reverse(); vy = vy.reverse(); }
  let arti = false, eksi = false, sifir = false;
  for (let k = 0; k + 1 < vy.length; k++) {
    const s = farkIsareti(vy[k], vy[k + 1]);
    if (s > 0) arti = true; else if (s < 0) eksi = true; else sifir = true;
  }
  if (arti && eksi) return VAHSI;
  if (sifir && (arti || eksi)) {
    // Gerçek basamak: bir yoklama kümesinin içinde değer hiç değişmeyen adım VAR ama kümenin baştan sona değişimi
    // belirgin. Değişim her yerde çözünürlüğün altındaysa (atan(1e6·x) gibi) sıfır farklar basamak sayılmaz.
    let gercekBasamak = false;
    for (const kume of kumeler) {
      const v = kume.map((x) => degerler.get(x) ?? NaN);
      if (v.some((y) => !Number.isFinite(y))) continue;
      const icSifir = v.some((y, q) => q > 0 && farkIsareti(v[q - 1], y) === 0);
      const toplam = Math.abs(v[v.length - 1] - v[0]);
      if (icSifir && toplam > 1e-9 * Math.max(1, Math.abs(v[0]))) { gercekBasamak = true; break; }
    }
    if (!gercekBasamak) sifir = false;
  }
  const kesin = !sifir;
  const kyon: -1 | 0 | 1 = arti ? 1 : eksi ? -1 : 0;
  const basamak = sifir && kyon !== 0;
  // Kesin tekdüze kuyrukta küme içi sıçrama (x + ⌊x⌋ gibi) aranır.
  if (kesin) {
    for (const kume of kumeler) {
      const d: number[] = [];
      for (let q = 0; q + 1 < kume.length; q++) {
        const y0 = degerler.get(kume[q]), y1 = degerler.get(kume[q + 1]);
        if (y0 === undefined || y1 === undefined || !Number.isFinite(y0) || !Number.isFinite(y1)) { d.length = 0; break; }
        if (Math.abs(y0) > BUYUK || Math.abs(y1) > BUYUK || Math.abs(y0) < KUCUK) { d.length = 0; break; }
        const fark = Math.abs(y1 - y0);
        d.push(fark > 1e-9 * Math.max(1, Math.abs(y0)) ? fark : 0);
      }
      if (d.length === 4 && (d[1] > 3 * Math.max(d[0], d[2]) || d[2] > 3 * Math.max(d[1], d[3]))) return VAHSI;
    }
  }
  // İşaret değişimleri
  let kok: number | null = null;
  let degisim = 0;
  for (let k = 0; k + 1 < vy.length && kyon !== 0; k++) {
    const kenardaMi = yon === 1 ? k === 0 : k === vy.length - 1;
    if (vy[k] === 0 && !kenardaMi) { degisim++; kok = vx[k]; continue; }
    if (vy[k] * vy[k + 1] < 0) {
      degisim++;
      const r = kokBol(b, vx[k], vy[k], vx[k + 1], vy[k + 1]);
      if (!tanimli(r.y) || Math.abs(r.y) > 1e-7 * Math.max(Math.abs(vy[k]), Math.abs(vy[k + 1]))) return VAHSI;
      kok = kokYasla(b, r.x, r.y);
    }
  }
  if (degisim > (kesin ? 1 : 0)) return VAHSI;
  // Uç
  let uc: Uc;
  if (u < ky.length) {
    const iyi = kx[u - 1] ?? kenar;
    const r = sinirUcu(b, iyi, kx[u]);
    if (r.supheli) return VAHSI;
    uc = r.uc;
  } else if (tasmaTuru) {
    const isaret = Math.sign(ky[u - 1] ?? kenarDeger);
    uc = { x: sonsuz, kapali: false, deger: tasmaTuru === 'ust' ? isaret * Infinity : 0, neden: 'pencere' };
  } else if (kyon === 0) {
    uc = { x: sonsuz, kapali: false, deger: kenarDeger, neden: 'pencere' };
  } else if (basamak) {
    const uzak = ky[u - 1];
    const sinirsiz = Math.abs(uzak - kenarDeger) > 1e4;
    uc = { x: sonsuz, kapali: false, deger: sinirsiz ? kyon * yon * Infinity : NaN, neden: 'pencere' };
  } else {
    uc = { x: sonsuz, kapali: false, deger: sonsuzLimit(b, yon), neden: 'pencere' };
  }
  const ilk = ky.slice(0, u).find((y) => y !== 0) ?? 0;
  return { evcil: true, tumuTanimsiz: false, yon: kyon, basamak, uc, kok, ilkIsaret: ilk > 0 ? 1 : ilk < 0 ? -1 : 0 };
}

// ================================================================================================ kümeler

const ARALIK_TOL = 1e-10;
const ayniNokta = (p: number, q: number) =>
  p === q || (Number.isFinite(p) && Number.isFinite(q) && Math.abs(p - q) <= ARALIK_TOL * Math.max(1, Math.abs(p)));

const bosKume = (): ReelKume => ({ araliklar: [], tekNoktalar: [], haric: [], periyot: null });
const TUM_REEL: Aralik = { alt: -Infinity, ust: Infinity, altKapali: false, ustKapali: false };

/** Aralıkları ve tek noktaları birleştirir; iki açık ucu aynı noktada değen aralıklar "∖ {p}" olur. */
function kumeKur(araliklar: Aralik[], noktalar: number[] = []): ReelKume {
  const tek: number[] = [...noktalar];
  const A: Aralik[] = [];
  for (const r of araliklar) {
    if (Number.isNaN(r.alt) || Number.isNaN(r.ust)) continue;
    if (ayniNokta(r.alt, r.ust)) {
      if (r.altKapali && r.ustKapali && Number.isFinite(r.alt)) tek.push(r.alt);
      continue;
    }
    if (r.alt > r.ust) continue;
    A.push({ alt: r.alt, ust: r.ust, altKapali: r.altKapali && Number.isFinite(r.alt), ustKapali: r.ustKapali && Number.isFinite(r.ust) });
  }
  A.sort((p, q) => p.alt - q.alt || Number(q.altKapali) - Number(p.altKapali));
  const B: Aralik[] = [];
  for (const r of A) {
    const s = B[B.length - 1];
    if (s && (r.alt < s.ust && !ayniNokta(r.alt, s.ust) || (ayniNokta(r.alt, s.ust) && (s.ustKapali || r.altKapali)))) {
      if (r.ust > s.ust && !ayniNokta(r.ust, s.ust)) { s.ust = r.ust; s.ustKapali = r.ustKapali; }
      else if (ayniNokta(r.ust, s.ust)) s.ustKapali = s.ustKapali || r.ustKapali;
      continue;
    }
    B.push({ ...r });
  }
  // Tek noktalar: aralığın içindeyse at, açık uca değiyorsa ucu kapat.
  const kalan: number[] = [];
  for (const p of tek.sort((x, y) => x - y)) {
    let yutuldu = false;
    for (const r of B) {
      if (p > r.alt && p < r.ust && !ayniNokta(p, r.alt) && !ayniNokta(p, r.ust)) { yutuldu = true; break; }
      if (ayniNokta(p, r.alt)) { r.altKapali = true; yutuldu = true; break; }
      if (ayniNokta(p, r.ust)) { r.ustKapali = true; yutuldu = true; break; }
    }
    if (!yutuldu && !kalan.some((q) => ayniNokta(p, q))) kalan.push(p);
  }
  // Komşu kapalı uç tek noktayla birleşen aralıklar
  const C: Aralik[] = [];
  const haric: number[] = [];
  for (const r of B) {
    const s = C[C.length - 1];
    if (s && ayniNokta(s.ust, r.alt)) {
      if (s.ustKapali || r.altKapali) { s.ust = r.ust; s.ustKapali = r.ustKapali; continue; }
      haric.push(s.ust);
      s.ust = r.ust;
      s.ustKapali = r.ustKapali;
      continue;
    }
    C.push({ ...r });
  }
  return { araliklar: C, tekNoktalar: kalan, haric, periyot: null };
}

/** Küme ℝ mi? */
const tumReelMi = (k: ReelKume) =>
  k.periyot === null && k.haric.length === 0 && k.araliklar.length === 1
  && k.araliklar[0].alt === -Infinity && k.araliklar[0].ust === Infinity;

/** İki aralık ortak nokta içeriyor mu? */
function kesisirMi(p: Aralik, q: Aralik): boolean {
  const L = Math.max(p.alt, q.alt), U = Math.min(p.ust, q.ust);
  const Lk = ayniNokta(p.alt, q.alt) ? p.altKapali && q.altKapali : p.alt > q.alt ? p.altKapali : q.altKapali;
  const Uk = ayniNokta(p.ust, q.ust) ? p.ustKapali && q.ustKapali : p.ust < q.ust ? p.ustKapali : q.ustKapali;
  if (ayniNokta(L, U)) return Lk && Uk;
  return L < U;
}

// ================================================================================================ ortak toplayıcılar

/** Sıçrama noktasında yerel ekstremum (her iki yanda değerler kesin küçük/büyükse). */
function sicramaEkstremumlari(P: PencereAnalizi): Donum[] {
  const out: Donum[] = [];
  for (const s of P.sicramalar) {
    const solSeg = P.segmentler.find((g) => g.sag.neden === 'sicrama' && ayniNokta(g.sag.x, s.x) && g.sol.x < g.sag.x);
    const sagSeg = P.segmentler.find((g) => g.sol.neden === 'sicrama' && ayniNokta(g.sol.x, s.x) && g.sol.x < g.sag.x);
    if (!solSeg || !sagSeg) continue;
    const yan = (seg: Segment, solYan: boolean): number => {
      const uc = solYan ? seg.sag : seg.sol;
      if (uc.kapali) {
        const parca = solYan ? seg.parcalar[seg.parcalar.length - 1] : seg.parcalar[0];
        if (!parca || parca.yon === 0) return 0;
        return solYan ? -parca.yon : parca.yon;
      }
      if (Number.isNaN(uc.deger) || esitMi(uc.deger, s.v, 1e-12)) return 0;
      return uc.deger > s.v ? 1 : -1;
    };
    const l = yan(solSeg, true), r = yan(sagSeg, false);
    if (l === -1 && r === -1) out.push({ x: s.x, y: s.v, tur: 'maksimum' });
    else if (l === 1 && r === 1) out.push({ x: s.x, y: s.v, tur: 'minimum' });
  }
  return out;
}

/** f'nin deger'e eşit olduğu yerler: dönüm noktaları, kapalı uçlar, sabit parçalar. */
function degerNoktalari(segs: Segment[], donumler: Donum[], deger: number): { araliklar: Aralik[]; noktalar: number[]; uclar: number[] } {
  const araliklar: Aralik[] = [], noktalar: number[] = [], uclar: number[] = [];
  const esit = (v: number) => esitMi(v, deger, 1e-12);
  for (const d of donumler) if (esit(d.y)) noktalar.push(d.x);
  for (const s of segs) {
    for (const uc of [s.sol, s.sag]) {
      if (uc.kapali && esit(uc.deger) && Number.isFinite(uc.x)) {
        noktalar.push(uc.x);
        if (uc.neden !== 'sicrama') uclar.push(uc.x);
      }
    }
    for (const p of s.parcalar) {
      if (p.yon === 0 && esit(p.altDeger) && p.ust > p.alt) araliklar.push({ alt: p.alt, ust: p.ust, altKapali: p.altKapali, ustKapali: p.ustKapali });
    }
  }
  return { araliklar, noktalar, uclar };
}

/** (−T/2; T/2] içindeki temsilci noktalar eşit aralıklıysa daha kısa periyotla tek temsilciye indirilir. */
function noktaSikistir(P: number[], T: number): { noktalar: number[]; periyot: number } {
  const S: number[] = [];
  for (const p of [...P].sort((x, y) => x - y)) if (!S.some((q) => ayniNokta(p, q))) S.push(p);
  const n = S.length;
  if (n >= 2) {
    const d = T / n;
    const esitAralikli = S.every((p, i) => i === 0 || esitMi(p - S[i - 1], d, 1e-7));
    if (esitAralikli) {
      let taban = S[0] - Math.round(S[0] / d) * d;
      if (taban <= -d / 2 + 1e-9 * d) taban += d;
      return { noktalar: [degerTemizle(taban)], periyot: degerTemizle(d) };
    }
  }
  return { noktalar: S.map(degerTemizle), periyot: T };
}

/** [a; c] (üç periyot) üzerinde kurulmuş kümeyi bir periyotluk temsilcilere indirir. */
function periyodiklestir(K: ReelKume, a: number, c: number, T: number): ReelKume {
  const eps = 1e-9 * T;
  const temsilMi = (x: number) => x > -T / 2 + eps && x <= T / 2 + eps;
  if (K.araliklar.length === 1 && K.araliklar[0].alt <= a + eps && K.araliklar[0].ust >= c - eps) {
    const h = K.haric.filter(temsilMi);
    if (h.length === 0) return { araliklar: [{ ...TUM_REEL }], tekNoktalar: [], haric: [], periyot: null };
    const s = noktaSikistir(h, T);
    return { araliklar: [{ ...TUM_REEL }], tekNoktalar: [], haric: s.noktalar, periyot: s.periyot };
  }
  const araliklar = K.araliklar.filter((r) => r.alt > a + eps && r.ust < c - eps && temsilMi((r.alt + r.ust) / 2));
  const haric = K.haric.filter((h) => araliklar.some((r) => h > r.alt && h < r.ust));
  const tek = K.tekNoktalar.filter(temsilMi);
  if (araliklar.length === 0) {
    if (tek.length === 0) return bosKume();
    const s = noktaSikistir(tek, T);
    return { araliklar: [], tekNoktalar: s.noktalar, haric: [], periyot: s.periyot };
  }
  return { araliklar, tekNoktalar: tek, haric, periyot: T };
}

// ================================================================================================ periyot

/** T, örnek noktalarında (x ile x + T ≤ c) değer ve tanım bakımından periyot mu? */
function periyotDogrula(b: Baglam, xs: number[], ys: number[], c: number, T: number, adet: number): boolean {
  const adim = Math.max(1, Math.floor(xs.length / adet));
  let sayi = 0;
  const uyar = (p: number, q: number) =>
    tanimli(p) === tanimli(q) && (!tanimli(p) || Math.abs(q - p) <= 1e-7 * Math.max(1, Math.abs(p)));
  for (let i = 0; i < xs.length; i += adim) {
    const x = xs[i];
    if (x + T > c) break;
    const y0 = ys[i];
    if (tanimli(y0) && Math.abs(y0) > 1e4) continue;
    if (!uyar(y0, deg(b, x + T))) {
      // Tanım sınırına / sıçramaya çok yakın örnek: biraz kaydırılıp yeniden denenir.
      const x2 = x + 1e-7 * Math.max(1, Math.abs(x));
      if (!uyar(deg(b, x2), deg(b, x2 + T))) return false;
      continue;
    }
    if (tanimli(y0)) sayi++;
  }
  return sayi >= Math.min(10, adet / 4);
}

/**
 * Esas periyot: düzey kesişimlerinin farkları aday, adaylar küçükten büyüğe birçok noktada doğrulanır.
 * Bulunamazsa null (pencerenin yarısından uzun periyotlar aranmaz).
 */
function periyotBul(b: Baglam, xs: number[], ys: number[], a: number, c: number): number | null {
  const degerler: number[] = [];
  for (const y of ys) if (tanimli(y) && Math.abs(y) < 1e8) degerler.push(y);
  if (degerler.length < 100) return null;
  degerler.sort((p, q) => p - q);
  const duzeyler = [degerler[Math.floor(degerler.length / 2)], (degerler[0] + degerler[degerler.length - 1]) / 2];
  const h = (c - a) / IZGARA;
  const adaylar: number[] = [];
  for (const duzey of duzeyler) {
    const olaylar: number[] = [];
    for (let i = 0; i + 1 < xs.length && olaylar.length < 16; i++) {
      const y0 = ys[i], y1 = ys[i + 1];
      if (!tanimli(y1)) continue;
      if (!tanimli(y0)) { olaylar.push(tanimSiniri(b, xs[i + 1], xs[i])); continue; }
      if (y0 < duzey && y1 >= duzey) {
        let lo = xs[i], hi = xs[i + 1];
        for (let k = 0; k < 70; k++) {
          const m = (lo + hi) / 2;
          if (m === lo || m === hi) break;
          const v = deg(b, m);
          if (!tanimli(v)) break;
          if (v < duzey) lo = m; else hi = m;
        }
        olaylar.push(hi);
      }
    }
    for (let i = 0; i < olaylar.length; i++) {
      for (let j = i + 1; j < olaylar.length; j++) {
        const d = olaylar[j] - olaylar[i];
        if (d > 4 * h && d <= (c - a) / 2) adaylar.push(d);
      }
    }
  }
  adaylar.sort((p, q) => p - q);
  const tekil: number[] = [];
  for (const d of adaylar) if (!tekil.some((t) => esitMi(t, d, 1e-6))) tekil.push(d);

  const dogrula = (T: number, adet: number) => periyotDogrula(b, xs, ys, c, T, adet);

  for (const T0 of tekil.slice(0, 40)) {
    if (!dogrula(T0, 40)) continue;
    let T = T0;
    // Seyrek örneklemede olaylar periyodun katlarını verebilir (sin(1e4·x) gibi): bölenler noktasal denenir,
    // en çok bölünebilen (en küçük periyot) alınır.
    for (let n = 256; n >= 2; n--) {
      if (T0 / n > 1e-9 && dogrula(T0 / n, 40) && dogrula(T0 / n, 400)) { T = T0 / n; break; }
    }
    const g = guzelAday(T, 1e-8);
    if (g !== null && g > 0 && dogrula(g, 400)) return g;
    if (dogrula(T, 400)) return T;
  }
  return null;
}

// ================================================================================================ periyodik çözümleme

interface OrtakSonuc {
  tanimKumesi: KumeOzelligi;
  goruntuKumesi: KumeOzelligi;
  artan: MonotonlukOzelligi;
  azalan: MonotonlukOzelligi;
  pozitif: KumeOzelligi;
  negatif: KumeOzelligi;
  enBuyuk: MutlakDegerOzelligi;
  enKucuk: MutlakDegerOzelligi;
  ekstremumlar: EkstremumOzelligi;
  sifirlar: KumeOzelligi;
  birebir: MantikOzelligi;
  orten: MantikOzelligi;
  periyot: PeriyotOzelligi;
}

const BELIRSIZ_NEDEN = 'Sayısal inceleme kesin sonuç vermedi.';

function kumeOz(kume: ReelKume, kapsam: Kapsam, belirsiz = false, neden?: string): KumeOzelligi {
  return belirsiz ? { kapsam, belirsiz: true, neden: neden ?? BELIRSIZ_NEDEN, kume: bosKume() } : { kapsam, belirsiz: false, kume };
}

/** En büyük / en küçük değer ve ekstremum listesi (periyodik ya da değil). */
function ekstremumlariKur(
  segs: Segment[], donumler: Donum[], goruntu: ReelKume | null, kapsam: Kapsam, belirsiz: boolean,
  donustur: (a: Aralik[], n: number[]) => ReelKume, temsilMi: (x: number) => boolean, periyot: number | null,
): { enBuyuk: MutlakDegerOzelligi; enKucuk: MutlakDegerOzelligi; ekstremumlar: EkstremumOzelligi } {
  const sabitParcaVar = segs.some((s) => s.parcalar.some((p) => p.yon === 0 && p.ust > p.alt));
  if (belirsiz || !goruntu) {
    const bos = (): MutlakDegerOzelligi => ({ kapsam, belirsiz: true, neden: BELIRSIZ_NEDEN, deger: null, noktalar: bosKume() });
    return {
      enBuyuk: bos(), enKucuk: bos(),
      ekstremumlar: { kapsam, belirsiz: true, neden: BELIRSIZ_NEDEN, liste: [], periyot, sabitParcaVar },
    };
  }
  const R = goruntu.araliklar;
  let ust = -Infinity, ustA = false, alt = Infinity, altA = false;
  for (const r of R) {
    if (r.ust > ust || (r.ust === ust && r.ustKapali)) { ust = r.ust; ustA = r.ustKapali; }
    if (r.alt < alt || (r.alt === alt && r.altKapali)) { alt = r.alt; altA = r.altKapali; }
  }
  for (const p of goruntu.tekNoktalar) {
    if (p >= ust) { ust = p; ustA = true; }
    if (p <= alt) { alt = p; altA = true; }
  }
  if (goruntu.periyot !== null) { ust = Infinity; ustA = false; alt = -Infinity; altA = false; }
  const mutlak = (deger: number, alinir: boolean): { oz: MutlakDegerOzelligi; uclar: number[] } => {
    if (!alinir || !Number.isFinite(deger)) return { oz: { kapsam, belirsiz: false, deger: null, noktalar: bosKume() }, uclar: [] };
    const d = degerNoktalari(segs, donumler, deger);
    const ar = d.araliklar.filter((r) => temsilMi((r.alt + r.ust) / 2));
    const nk = d.noktalar.filter(temsilMi);
    return { oz: { kapsam, belirsiz: false, deger: degerTemizle(deger), noktalar: donustur(ar, nk) }, uclar: d.uclar.filter(temsilMi) };
  };
  const eb = mutlak(ust, ustA), ek = mutlak(alt, altA);
  const liste: Ekstremum[] = [];
  for (const d of donumler) {
    if (!temsilMi(d.x)) continue;
    const mutlakMi = d.tur === 'maksimum' ? eb.oz.deger !== null && esitMi(d.y, ust, 1e-12) : ek.oz.deger !== null && esitMi(d.y, alt, 1e-12);
    liste.push({ x: d.x, y: degerTemizle(d.y), tur: d.tur, nitelik: mutlakMi ? 'mutlak' : 'yerel', ucNoktada: false });
  }
  for (const x of eb.uclar) if (!liste.some((e) => ayniNokta(e.x, x))) liste.push({ x, y: degerTemizle(ust), tur: 'maksimum', nitelik: 'mutlak', ucNoktada: true });
  for (const x of ek.uclar) if (!liste.some((e) => ayniNokta(e.x, x) && e.tur === 'minimum')) liste.push({ x, y: degerTemizle(alt), tur: 'minimum', nitelik: 'mutlak', ucNoktada: true });
  liste.sort((p, q) => p.x - q.x);
  return {
    enBuyuk: eb.oz, enKucuk: ek.oz,
    ekstremumlar: { kapsam, belirsiz: false, liste, periyot, sabitParcaVar },
  };
}

function periyodikAnaliz(b: Baglam, T: number, derinlik = 0): OrtakSonuc {
  const a = -T, c = 2 * T;
  const P = pencereyiIncele(b, a, c, 'yapay', 'yapay', 3 * PERIYOT_ORNEGI);
  // Esas periyot denetimi: bir periyottaki dönüm noktaları ya da kökler eşit aralıklı tekrar ediyorsa T/m adayı
  // sık örneklerde noktasal doğrulanır (seyrek ızgarada sin(1e4·x) için periyodun katı bulunabilir).
  if (derinlik < 3) {
    const eps0 = 1e-9 * T;
    const ic = (x: number) => x > -T / 2 + eps0 && x <= T / 2 + eps0;
    const adaylar = [
      P.segmentler.flatMap((g) => g.donumler.filter((d) => d.tur === 'maksimum').map((d) => d.x)).filter(ic),
      P.segmentler.flatMap((g) => g.kokler).filter(ic),
    ];
    for (const ps of adaylar) {
      if (ps.length < 2) continue;
      const d = noktaSikistir(ps, T).periyot;
      if (d < T * (1 - 1e-9) && periyotDogrula(b, P.ornekler.xs, P.ornekler.ys, c, d, 300)) {
        return periyodikAnaliz(b, degerTemizle(d), derinlik + 1);
      }
    }
  }
  const kapsam: Kapsam = 'tumReel';
  const cozumsuz = P.cozumsuz.length > 0 || P.sayisalTasma;
  const eps = 1e-9 * T;
  const temsilMi = (x: number) => x > -T / 2 + eps && x <= T / 2 + eps;
  const segs = P.segmentler;
  const P_ = (K: ReelKume) => periyodiklestir(K, a, c, T);

  const tanim = P_(kumeKur(segs.map((s) => ({ alt: s.sol.x, ust: s.sag.x, altKapali: s.sol.kapali, ustKapali: s.sag.kapali }))));
  const goruntuler = segs.map((s) => s.goruntu);
  const goruntuBelirsiz = cozumsuz || goruntuler.some((g) => g === null);
  const goruntu = goruntuBelirsiz ? null : kumeKur(goruntuler.filter((g): g is Goruntu => g !== null));

  const monoton = (yon: 1 | -1): MonotonlukOzelligi => {
    if (cozumsuz) return { kapsam, belirsiz: true, neden: BELIRSIZ_NEDEN, araliklar: [], periyot: T };
    const ar: Aralik[] = [];
    for (const s of segs) for (const p of s.parcalar) {
      if (p.yon === yon && p.alt > a + eps && p.ust < c - eps && temsilMi((p.alt + p.ust) / 2)) {
        ar.push({ alt: p.alt, ust: p.ust, altKapali: p.altKapali, ustKapali: p.ustKapali });
      }
    }
    ar.sort((p, q) => p.alt - q.alt);
    return { kapsam, belirsiz: false, araliklar: ar, periyot: ar.length ? T : null };
  };
  const isaret = (s: 1 | -1) => P_(kumeKur(segs.flatMap((g) => g.isaretler.filter((i) => i.isaret === s).map((i) => i.aralik))));
  const sifirlar = P_(kumeKur(segs.flatMap((g) => g.sifirAraliklari), segs.flatMap((g) => g.kokler)));
  const donumler = [...segs.flatMap((s) => s.donumler), ...sicramaEkstremumlari(P)];
  const donustur = (ar: Aralik[], nk: number[]): ReelKume => {
    if (ar.length === 0 && nk.length > 0) {
      const s = noktaSikistir(nk, T);
      return { araliklar: [], tekNoktalar: s.noktalar, haric: [], periyot: s.periyot };
    }
    return { ...kumeKur(ar, nk), periyot: ar.length || nk.length ? T : null };
  };
  const ekst = ekstremumlariKur(segs, donumler, goruntu, kapsam, cozumsuz, donustur, temsilMi, T);
  return {
    tanimKumesi: kumeOz(tanim, kapsam, P.supheliUc),
    goruntuKumesi: goruntu ? kumeOz(goruntu, kapsam) : kumeOz(bosKume(), kapsam, true),
    artan: monoton(1),
    azalan: monoton(-1),
    pozitif: kumeOz(isaret(1), kapsam, cozumsuz),
    negatif: kumeOz(isaret(-1), kapsam, cozumsuz),
    ...ekst,
    sifirlar: kumeOz(sifirlar, kapsam, cozumsuz),
    birebir: { kapsam, belirsiz: false, deger: false },
    orten: goruntu ? { kapsam, belirsiz: false, deger: tumReelMi(goruntu) } : { kapsam, belirsiz: true, neden: BELIRSIZ_NEDEN, deger: null },
    periyot: { kapsam, belirsiz: false, deger: T, sabitFonksiyon: false },
  };
}

// ================================================================================================ periyodik olmayan çözümleme

/** Kuyruk sonucunu dış segmente uygular (monoton parça, kökler, işaret parçaları, görüntü, uç). */
function kuyruguUygula(seg: Segment, k: Kuyruk, sagda: boolean): boolean {
  const uc = k.uc;
  if (!uc) return false;
  const parca = sagda ? seg.parcalar[seg.parcalar.length - 1] : seg.parcalar[0];
  if (!parca && !k.basamak) return false;
  if (parca && (k.basamak ? parca.yon !== 0 : parca.yon !== k.yon)) return false;
  const kenarX = sagda ? seg.sag.x : seg.sol.x;
  if (!k.basamak && parca) {
    if (sagda) { parca.ust = uc.x; parca.ustKapali = uc.kapali; parca.ustDeger = uc.deger; }
    else { parca.alt = uc.x; parca.altKapali = uc.kapali; parca.altDeger = uc.deger; }
  }
  if (k.kok !== null) seg.kokler.push(k.kok);
  if (uc.kapali && uc.deger === 0) seg.kokler.push(uc.x);
  if (k.yon === 0 && !k.basamak && uc.deger === 0) {
    for (const z of seg.sifirAraliklari) {
      if (sagda && ayniNokta(z.ust, kenarX)) { z.ust = uc.x; z.ustKapali = uc.kapali; }
      if (!sagda && ayniNokta(z.alt, kenarX)) { z.alt = uc.x; z.altKapali = uc.kapali; }
    }
  }
  seg.kokler.sort((p, q) => p - q);
  // İşaret parçaları: kenar → (kök) → uç
  const ucKapali = uc.kapali && uc.deger !== 0;
  const s0 = k.ilkIsaret;
  if (s0 !== 0) {
    const ekle = (u: number, v: number, isaret: 1 | -1, vKapali: boolean, uKapali: boolean) =>
      seg.isaretler.push({ aralik: { alt: u, ust: v, altKapali: uKapali, ustKapali: vKapali }, isaret });
    if (sagda) {
      if (k.kok !== null) {
        ekle(kenarX, k.kok, s0, false, false);
        ekle(k.kok, uc.x, s0 === 1 ? -1 : 1, ucKapali, false);
      } else ekle(kenarX, uc.x, s0, ucKapali, false);
    } else if (k.kok !== null) {
      ekle(k.kok, kenarX, s0, false, false);
      ekle(uc.x, k.kok, s0 === 1 ? -1 : 1, false, ucKapali);
    } else ekle(uc.x, kenarX, s0, false, ucKapali);
  }
  // Görüntü (basamaklı kuyrukta ayrıca hesaplanır)
  if (!k.basamak && seg.goruntu) {
    const g = seg.goruntu;
    const v = uc.deger;
    if (Number.isNaN(v)) seg.goruntu = null;
    else {
      if (v < g.alt) { g.alt = v; g.altKapali = uc.kapali && Number.isFinite(v); }
      else if (v === g.alt) g.altKapali = g.altKapali || uc.kapali;
      if (v > g.ust) { g.ust = v; g.ustKapali = uc.kapali && Number.isFinite(v); }
      else if (v === g.ust) g.ustKapali = g.ustKapali || uc.kapali;
    }
  }
  if (sagda) seg.sag = uc; else seg.sol = uc;
  return true;
}

/** Pencere içindeki öznitelik konumları arasındaki en büyük boşluk kenara olan uzaklıktan büyükse kuyruk şüphelidir. */
function kenarSaglam(P: PencereAnalizi, sagda: boolean): boolean {
  const xs: number[] = [];
  for (const s of P.segmentler) {
    for (const d of s.donumler) xs.push(d.x);
    for (const r of s.kokler) xs.push(r);
    if (s.sol.neden !== 'pencere' && s.sol.neden !== 'kisit') xs.push(s.sol.x);
  }
  for (const s of P.sicramalar) xs.push(s.x);
  const F = xs.filter(Number.isFinite).sort((p, q) => p - q);
  if (F.length < 3) return true;
  let bosluk = 0;
  for (let i = 1; i < F.length; i++) bosluk = Math.max(bosluk, F[i] - F[i - 1]);
  const uzaklik = sagda ? P.c - F[F.length - 1] : F[0] - P.a;
  return uzaklik >= bosluk;
}

/** Aynı yöndeki parçalar sıçrama noktasında tutarlıysa birleştirilir (x + ⌊x⌋ ℝ'de artandır). */
function monotonListesi(segs: Segment[], yon: 1 | -1): Aralik[] {
  const out: MonotonParca[] = [];
  let sonKaynak = -1;
  let sonSegSonu = false;
  for (let i = 0; i < segs.length; i++) {
    const ps = segs[i].parcalar;
    for (let j = 0; j < ps.length; j++) {
      const p = ps[j];
      if (p.yon !== yon) { if (sonKaynak === i) sonSegSonu = false; continue; }
      const son = out[out.length - 1];
      if (son && j === 0 && sonKaynak === i - 1 && sonSegSonu && segs[i].sol.neden === 'sicrama' && ayniNokta(son.ust, p.alt)) {
        const L = son.ustDeger, R = p.altDeger;
        const tutarli = Number.isFinite(L) && Number.isFinite(R)
          && (yon === 1 ? L < R && !esitMi(L, R, 1e-12) : L > R && !esitMi(L, R, 1e-12));
        if (tutarli) {
          son.ust = p.ust; son.ustKapali = p.ustKapali; son.ustDeger = p.ustDeger;
          sonKaynak = i; sonSegSonu = j === ps.length - 1;
          continue;
        }
      }
      out.push({ ...p });
      sonKaynak = i;
      sonSegSonu = j === ps.length - 1;
    }
  }
  return out.map((p) => ({ alt: p.alt, ust: p.ust, altKapali: p.altKapali, ustKapali: p.ustKapali }));
}

function genelAnaliz(
  b: Baglam, P: PencereAnalizi, solTur: KenarTuru, sagTur: KenarTuru, kisitVar: boolean, sabit: boolean,
): OrtakSonuc {
  const segs = P.segmentler;
  let uclarBelirli = true;
  const kuyruklar: Kuyruk[] = [];
  for (const sagda of [false, true]) {
    const tur = sagda ? sagTur : solTur;
    if (tur !== 'kuyruk') continue;
    const kenar = sagda ? P.c : P.a;
    const seg = sagda ? segs[segs.length - 1] : segs[0];
    const uc = seg ? (sagda ? seg.sag : seg.sol) : null;
    const kenarda = !!uc && uc.neden === 'pencere' && ayniNokta(uc.x, kenar);
    const k = kuyrukIncele(b, kenar, kenarda && uc ? uc.deger : NaN, sagda ? 1 : -1, sagda ? P.sagTasma : P.solTasma);
    if (!k.evcil) { uclarBelirli = false; continue; }
    if (k.tumuTanimsiz) continue;
    if (!k.basamak && !kenarSaglam(P, sagda)) { uclarBelirli = false; continue; }
    if (!seg || !kuyruguUygula(seg, k, sagda)) { uclarBelirli = false; continue; }
    kuyruklar.push(k);
  }
  const genel: Kapsam = !uclarBelirli ? 'incelenenAralik' : kisitVar ? 'tanimAraligi' : 'tumReel';
  const kesin: Kapsam = kisitVar ? 'tanimAraligi' : 'tumReel';
  const cozumsuz = P.cozumsuz.length > 0 || P.sayisalTasma || P.supheliUc;
  const tanimsizCozumsuz = cozumsuz && P.cozumsuz.some(([u, v]) =>
    P.ornekler.xs.some((x, i) => x >= u && x <= v && !tanimli(P.ornekler.ys[i])));

  // Tanım kümesi
  const tanim = kumeKur(segs.map((s) => ({ alt: s.sol.x, ust: s.sag.x, altKapali: s.sol.kapali, ustKapali: s.sag.kapali })));

  // Görüntü kümesi
  let goruntu: ReelKume | null = null;
  const basamakli = kuyruklar.some((k) => k.basamak);
  if (!cozumsuz) {
    if (basamakli) {
      const degerler = segs.map((s) => s.goruntu);
      const sabitParcalar = degerler.every((g) => g !== null && g.alt === g.ust);
      const ikiYan = kuyruklar.length === 2 && kuyruklar.every((k) => k.basamak && k.uc && !Number.isFinite(k.uc.deger) && !Number.isNaN(k.uc.deger))
        && kuyruklar[0].uc!.deger !== kuyruklar[1].uc!.deger;
      if (sabitParcalar && ikiYan) {
        const v = [...new Set(degerler.map((g) => g!.alt))].sort((p, q) => p - q);
        const d = v.length > 1 ? v[1] - v[0] : NaN;
        if (v.length > 2 && v.every((x, i) => i === 0 || esitMi(x - v[i - 1], d, 1e-9))) {
          const taban = degerTemizle(v[0] - Math.floor(v[0] / d + 1e-9) * d);
          goruntu = { araliklar: [], tekNoktalar: [taban], haric: [], periyot: degerTemizle(d) };
        }
      }
    } else if (segs.every((s) => s.goruntu !== null)) {
      goruntu = kumeKur(segs.map((s) => s.goruntu as Goruntu));
    }
  }

  // Monotonluk, işaret, kökler
  const monoton = (yon: 1 | -1): MonotonlukOzelligi => cozumsuz
    ? { kapsam: genel, belirsiz: true, neden: BELIRSIZ_NEDEN, araliklar: [], periyot: null }
    : { kapsam: genel, belirsiz: false, araliklar: monotonListesi(segs, yon), periyot: null };
  const isaret = (s: 1 | -1) => kumeKur(segs.flatMap((g) => g.isaretler.filter((i) => i.isaret === s).map((i) => i.aralik)));
  const sifirlar = kumeKur(segs.flatMap((g) => g.sifirAraliklari), segs.flatMap((g) => g.kokler));

  // Ekstremumlar
  const sicramaDonum = sicramaEkstremumlari(P);
  const donumler = [...segs.flatMap((s) => s.donumler), ...sicramaDonum];
  const ekst = ekstremumlariKur(segs, donumler, goruntu, genel, cozumsuz, (ar, nk) => kumeKur(ar, nk), () => true, null);

  // Birebirlik
  let birebir: MantikOzelligi;
  const sabitParcaVar = ekst.ekstremumlar.sabitParcaVar;
  if (cozumsuz) birebir = { kapsam: genel, belirsiz: true, neden: BELIRSIZ_NEDEN, deger: null };
  else if (sabit || sabitParcaVar || donumler.length > 0) {
    const tekNokta = sabit && tanim.araliklar.length === 0 && tanim.tekNoktalar.length === 1;
    birebir = { kapsam: kesin, belirsiz: false, deger: tekNokta };
  } else {
    const imgs = segs.map((s) => s.goruntu);
    if (imgs.some((g) => g === null)) birebir = { kapsam: genel, belirsiz: true, neden: BELIRSIZ_NEDEN, deger: null };
    else {
      let kesisim = false;
      for (let i = 0; i < imgs.length && !kesisim; i++) {
        for (let j = i + 1; j < imgs.length; j++) if (kesisirMi(imgs[i]!, imgs[j]!)) { kesisim = true; break; }
      }
      birebir = kesisim ? { kapsam: kesin, belirsiz: false, deger: false } : { kapsam: genel, belirsiz: false, deger: true };
    }
  }

  // Örtenlik (ℝ'ye)
  let orten: MantikOzelligi;
  if (!goruntu) orten = { kapsam: genel, belirsiz: true, neden: BELIRSIZ_NEDEN, deger: null };
  else if (tumReelMi(goruntu)) orten = { kapsam: kesin, belirsiz: false, deger: true };
  else orten = { kapsam: genel, belirsiz: false, deger: false };

  // Periyot
  let periyot: PeriyotOzelligi;
  if (kisitVar) periyot = { kapsam: 'tanimAraligi', belirsiz: false, deger: null, sabitFonksiyon: false };
  else if (sabit && tumReelMi(tanim)) periyot = { kapsam: genel, belirsiz: false, deger: null, sabitFonksiyon: true };
  else periyot = { kapsam: genel, belirsiz: false, deger: null, sabitFonksiyon: false };

  return {
    tanimKumesi: kumeOz(tanim, genel, P.supheliUc || tanimsizCozumsuz),
    goruntuKumesi: goruntu ? kumeOz(goruntu, genel) : kumeOz(bosKume(), genel, true),
    artan: monoton(1),
    azalan: monoton(-1),
    pozitif: kumeOz(isaret(1), genel, cozumsuz),
    negatif: kumeOz(isaret(-1), genel, cozumsuz),
    ...ekst,
    sifirlar: kumeOz(sifirlar, genel, cozumsuz),
    birebir,
    orten,
    periyot,
  };
}

// ================================================================================================ teklik / çiftlik

function pariteBul(b: Baglam, xs: number[], kisit: Kisit | null): PariteOzelligi {
  const kapsam: Kapsam = kisit ? 'tanimAraligi' : 'tumReel';
  if (kisit && !(ayniNokta(kisit.alt, -kisit.ust) && kisit.altKapali === kisit.ustKapali)) {
    return { kapsam, belirsiz: false, deger: 'hicbiri', simetrikDegil: true };
  }
  let cift = true, tek = true, sayi = 0;
  const noktalar = xs.filter((x) => x > 0);
  if (!kisit) noktalar.push(100, 1e3, 1e4, 1e5, 1e6);
  for (const x of noktalar) {
    const y1 = deg(b, x), y2 = deg(b, -x);
    if (tanimli(y1) !== tanimli(y2)) {
      const x2 = x * (1 + 1e-7);
      if (tanimli(deg(b, x2)) !== tanimli(deg(b, -x2))) return { kapsam, belirsiz: false, deger: 'hicbiri', simetrikDegil: true };
      continue;
    }
    if (!tanimli(y1)) continue;
    const tol = 1e-9 * Math.max(1, Math.abs(y1), Math.abs(y2));
    if (Math.abs(y1 - y2) > tol) cift = false;
    if (Math.abs(y1 + y2) > tol) tek = false;
    sayi++;
    if (!cift && !tek) break;
  }
  const y0 = deg(b, 0);
  if (tanimli(y0) && Math.abs(y0) > 1e-12) tek = false;
  if (sayi < 10 && (cift || tek)) return { kapsam, belirsiz: true, neden: BELIRSIZ_NEDEN, deger: null };
  const deger: Parite = cift && tek ? 'hemTekHemCift' : cift ? 'cift' : tek ? 'tek' : 'hicbiri';
  return { kapsam, belirsiz: false, deger };
}

// ================================================================================================ ana giriş

function tamamenBelirsiz(aralik: [number, number], sayac: number, neden: string, tanim?: KumeOzelligi, kapsam: Kapsam = 'incelenenAralik'): FonksiyonAnalizi {
  const kume = (): KumeOzelligi => ({ kapsam, belirsiz: true, neden, kume: bosKume() });
  const mon = (): MonotonlukOzelligi => ({ kapsam, belirsiz: true, neden, araliklar: [], periyot: null });
  const mut = (): MutlakDegerOzelligi => ({ kapsam, belirsiz: true, neden, deger: null, noktalar: bosKume() });
  const man = (): MantikOzelligi => ({ kapsam, belirsiz: true, neden, deger: null });
  return {
    tanimKumesi: tanim ?? kume(), goruntuKumesi: kume(), artan: mon(), azalan: mon(), pozitif: kume(), negatif: kume(),
    enBuyuk: mut(), enKucuk: mut(), ekstremumlar: { kapsam, belirsiz: true, neden, liste: [], periyot: null, sabitParcaVar: false },
    sifirlar: kume(), birebir: man(), orten: man(), parite: { kapsam, belirsiz: true, neden, deger: null },
    periyot: { kapsam, belirsiz: true, neden, deger: null, sabitFonksiyon: false },
    incelenenAralik: aralik, degerlendirmeSayisi: sayac,
  };
}

function kisitKur(t?: TanimAraligiSecenegi): Kisit | null {
  if (!t) return null;
  const alt = typeof t.alt === 'number' && !Number.isNaN(t.alt) ? t.alt : -Infinity;
  const ust = typeof t.ust === 'number' && !Number.isNaN(t.ust) ? t.ust : Infinity;
  if (alt === -Infinity && ust === Infinity) return null;
  return { alt, ust, altKapali: Number.isFinite(alt) && t.altKapali !== false, ustKapali: Number.isFinite(ust) && t.ustKapali !== false };
}

/**
 * Fonksiyonun nitel özelliklerini sayısal olarak bulur.
 * f tanımsız yerde NaN/±∞ döndürebilir ya da fırlatabilir; hepsi "tanımsız" sayılır.
 */
export function fonksiyonuAnalizEt(f: (x: number) => number, secenekler: AnalizSecenekleri = {}): FonksiyonAnalizi {
  const kisit = kisitKur(secenekler.tanimAraligi);
  let [A, B] = secenekler.pencere ?? VARSAYILAN_PENCERE;
  if (!(Number.isFinite(A) && Number.isFinite(B) && A < B)) [A, B] = VARSAYILAN_PENCERE;
  let a = A, c = B;
  let solTur: KenarTuru = 'kuyruk', sagTur: KenarTuru = 'kuyruk';
  if (kisit) {
    if (kisit.alt > kisit.ust || (kisit.alt === kisit.ust && !(kisit.altKapali && kisit.ustKapali))) {
      const bos: KumeOzelligi = { kapsam: 'tanimAraligi', belirsiz: false, kume: bosKume() };
      return tamamenBelirsiz([kisit.alt, kisit.ust], 0, 'Tanım aralığı boş.', bos, 'tanimAraligi');
    }
    if (Number.isFinite(kisit.alt) && Number.isFinite(kisit.ust)) { a = kisit.alt; c = kisit.ust; solTur = sagTur = 'kisit'; }
    else if (Number.isFinite(kisit.alt)) { a = kisit.alt; c = kisit.alt < B ? B : kisit.alt + (B - A); solTur = 'kisit'; }
    else { c = kisit.ust; a = kisit.ust > A ? A : kisit.ust - (B - A); sagTur = 'kisit'; }
  }
  const b: Baglam = { f, sayac: 0, kisit, sifirEsigi: 0 };
  try {
    return analizEt(b, a, c, solTur, sagTur, kisit);
  } catch (e) {
    if (e instanceof ButceAsildi) return tamamenBelirsiz([a, c], b.sayac, 'Fonksiyon çok hızlı salınıyor ya da hesap sınırı aşıldı.');
    throw e;
  }
}

function analizEt(b: Baglam, a: number, c: number, solTur: KenarTuru, sagTur: KenarTuru, kisit: Kisit | null): FonksiyonAnalizi {
  if (a === c) {
    // Tek noktalık tanım aralığı
    const v = deg(b, a);
    if (!tanimli(v)) return tamamenBelirsiz([a, c], b.sayac, 'Tanım aralığında tanımlı değil.', { kapsam: 'tanimAraligi', belirsiz: false, kume: bosKume() }, 'tanimAraligi');
  }
  const xs0 = tabanNoktalari(a, c, a === c ? 0 : IZGARA);
  const ham = xs0.map((x) => hamDeger(b, x));
  const tanimlilar = ham.filter((y) => Number.isFinite(y));
  if (tanimlilar.length === 0) {
    const kapsam: Kapsam = kisit && solTur === 'kisit' && sagTur === 'kisit' ? 'tanimAraligi' : 'incelenenAralik';
    return tamamenBelirsiz([a, c], b.sayac, 'Fonksiyon incelenen aralıkta tanımlı değil.',
      { kapsam, belirsiz: false, kume: bosKume() }, kapsam);
  }
  if (tanimlilar.every((y) => Math.abs(y) <= 1e-12)) b.sifirEsigi = 1e-12;
  const ilk = b.sifirEsigi > 0 ? 0 : tanimlilar[0];
  const sabit = tanimlilar.every((y) => (b.sifirEsigi > 0 ? true : farkIsareti(ilk, y) === 0));
  const parite = pariteBul(b, xs0, kisit);
  if (!kisit && !sabit) {
    const ys = ham.map((y) => (Number.isFinite(y) ? y : NaN));
    const T = periyotBul(b, xs0, ys, a, c);
    if (T !== null) {
      const sonuc = periyodikAnaliz(b, T);
      return { ...sonuc, parite, incelenenAralik: [a, c], degerlendirmeSayisi: b.sayac };
    }
  }
  const P = pencereyiIncele(b, a, c, solTur, sagTur, IZGARA, { xs: xs0, ham });
  if (P.segmentler.length === 0) {
    return tamamenBelirsiz([a, c], b.sayac, 'Fonksiyon incelenen aralıkta tanımlı değil.');
  }
  const sonuc = genelAnaliz(b, P, solTur, sagTur, !!kisit, sabit);
  return { ...sonuc, parite, incelenenAralik: [a, c], degerlendirmeSayisi: b.sayac };
}

// ================================================================================================ Türkçe yazım (MEB)

const EKSI = '−';
const INCELENEN_EK = ' (incelenen aralıkta)';
const BELIRLENEMEDI = 'Belirlenemedi';

interface SayiYazimi {
  metin: string;
  yaklasik: boolean;
}

const tamYaz = (n: number) => (n < 0 ? EKSI + String(-n) : String(n));

function ondalikYaz(r: number): string {
  if (r === 0 || Object.is(r, -0)) return '0';
  const mutlak = Math.abs(r);
  // Bilimsel gösterim yerine düz ondalık (0,0000012); çok küçükte 1,2·10⁻⁷ biçimi.
  let govde = mutlak >= 1e-6 && mutlak < 1e21 ? mutlak.toFixed(Math.max(0, Math.min(20, -Math.floor(Math.log10(mutlak)) + 2))) : String(mutlak);
  if (govde.includes('.') && !govde.includes('e')) govde = govde.replace(/0+$/, '').replace(/\.$/, '');
  if (mutlak >= 1) govde = String(mutlak);
  const m = govde.match(/^(\d)(?:\.(\d+))?e-(\d+)$/);
  if (m) govde = `${m[1]}${m[2] ? ',' + m[2] : ''}·10${ustYaz('−' + m[3])}`;
  return (r < 0 ? EKSI : '') + govde.replace('.', ',');
}

const UST: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '−': '⁻' };
const ustYaz = (s: string) => [...s].map((c) => UST[c] ?? c).join('');

/** Sayının MEB yazımı: tam sayı, 2,5, 1/3, π/2, 3π/4, √2/2; değilse en çok iki ondalık ve "≈". */
function sayiYazimi(v: number): SayiYazimi {
  if (v === Infinity) return { metin: '+∞', yaklasik: false };
  if (v === -Infinity) return { metin: EKSI + '∞', yaklasik: false };
  const t = guzelTemsil(v, 1e-9);
  if (t) {
    const isaret = (p: number) => (p < 0 ? EKSI : '');
    switch (t.tur) {
      case 'tam':
        return { metin: tamYaz(t.p), yaklasik: false };
      case 'kesir':
        if ([2, 4, 5, 10, 100, 1000].includes(t.q)) return { metin: ondalikYaz(Number((t.p / t.q).toFixed(3))), yaklasik: false };
        return { metin: `${isaret(t.p)}${Math.abs(t.p)}/${t.q}`, yaklasik: false };
      case 'pi': {
        const kat = Math.abs(t.p) === 1 ? '' : String(Math.abs(t.p));
        return { metin: `${isaret(t.p)}${kat}π${t.q === 1 ? '' : `/${t.q}`}`, yaklasik: false };
      }
      case 'kok': {
        const kat = Math.abs(t.p) === 1 ? '' : String(Math.abs(t.p));
        return { metin: `${isaret(t.p)}${kat}√${t.n}${t.q === 1 ? '' : `/${t.q}`}`, yaklasik: false };
      }
    }
  }
  // Çok küçük (0 olmayan) değer "≈0" diye yazılmaz: iki anlamlı basamak.
  const r = Math.abs(v) < 0.005 ? Number(v.toPrecision(2)) : Number(v.toFixed(2));
  return { metin: ondalikYaz(r), yaklasik: Math.abs(v - r) > 1e-9 * Math.max(1, Math.abs(v)) };
}

const sayi = (v: number) => {
  const s = sayiYazimi(v);
  return s.yaklasik ? `≈${s.metin}` : s.metin;
};

/** "x = 2" ya da "x ≈ 1,23". */
const esitlik = (sol: string, v: number) => {
  const s = sayiYazimi(v);
  return `${sol} ${s.yaklasik ? '≈' : '='} ${s.metin}`;
};

/** k'li terim: π → "kπ", 2π → "2kπ", π/2 → "kπ/2", 1 → "k". */
function kTerimi(T: number): string {
  const t = guzelTemsil(T, 1e-9);
  if (t && t.p > 0) {
    const kat = t.p === 1 ? '' : String(t.p);
    if (t.tur === 'pi') return t.q === 1 ? `${kat}kπ` : `${kat}kπ/${t.q}`;
    if (t.tur === 'tam') return `${kat}k`;
    if (t.tur === 'kesir' && ![2, 4, 5, 10, 100, 1000].includes(t.q)) return `${kat}k/${t.q}`;
  }
  return `k·${sayi(T)}`;
}

/** taban + kT yazımı: "π/2 + kπ", "kπ", "−π/2 + 2kπ". */
function periyodikYazimi(taban: number, T: number): SayiYazimi {
  const k = kTerimi(T);
  if (Math.abs(taban) <= 1e-12 * Math.max(1, T)) return { metin: k, yaklasik: k.includes('≈') };
  const s = sayiYazimi(taban);
  return { metin: `${s.metin} + ${k}`, yaklasik: s.yaklasik || k.includes('≈') };
}

function periyodikYaz(taban: number, T: number): string {
  const s = periyodikYazimi(taban, T);
  return s.yaklasik ? `≈${s.metin}`.replace('k·≈', 'k·') : s.metin;
}

function aralikYaz(r: Aralik, T: number | null = null): string {
  const u = (x: number) => (T === null ? sayi(x) : periyodikYaz(x, T));
  const alt = r.alt === -Infinity ? `${EKSI}∞` : u(r.alt);
  const ust = r.ust === Infinity ? '+∞' : u(r.ust);
  return `${r.altKapali ? '[' : '('}${alt}; ${ust}${r.ustKapali ? ']' : ')'}`;
}

/** "a", "a ve b", "a, b ve c" (öğelerde ondalık virgül varsa ayırıcı "; "). Çok öğede kısaltılır. */
function veListesi(ogeler: string[], enCok = 10): string {
  if (ogeler.length === 0) return '';
  const ayirici = ogeler.some((o) => /\d,\d/.test(o)) ? '; ' : ', ';
  if (ogeler.length > enCok) return `${ogeler.slice(0, enCok).join(ayirici)}${ayirici}… (toplam ${ogeler.length})`;
  if (ogeler.length === 1) return ogeler[0];
  return `${ogeler.slice(0, -1).join(ayirici)} ve ${ogeler[ogeler.length - 1]}`;
}

/** Birleşim yazımı; çok parçada ilk 12 parça ve toplam sayı. */
const birlesimYaz = (parcalar: string[]) => parcalar.length > 12
  ? `${parcalar.slice(0, 12).join(' ∪ ')} ∪ … (toplam ${parcalar.length} parça)`
  : parcalar.join(' ∪ ');

const noktaKumesiYaz = (ps: string[]) => `{${ps.join(ps.some((p) => /\d,\d/.test(p)) ? '; ' : ', ')}}`;

/** Küme yazımı: ℝ, [0; +∞), ℝ ∖ {0}, (−∞; −2) ∪ (2; +∞), ℝ ∖ {π/2 + kπ : k ∈ ℤ}, ℤ. */
export function kumeYazimi(K: ReelKume, kEki = true): string {
  const T = K.periyot;
  const tumMu = (r: Aralik) => r.alt === -Infinity && r.ust === Infinity;
  if (T === null) {
    if (K.araliklar.length === 0 && K.tekNoktalar.length === 0) return '∅';
    const parcalar: string[] = [];
    for (const r of K.araliklar) {
      const ic = K.haric.filter((h) => h > r.alt && h < r.ust).sort((p, q) => p - q);
      const govde = tumMu(r) ? 'ℝ' : aralikYaz(r);
      parcalar.push(ic.length ? `${govde} ∖ ${noktaKumesiYaz(ic.map(sayi))}` : govde);
    }
    if (K.tekNoktalar.length) parcalar.push(noktaKumesiYaz([...K.tekNoktalar].sort((p, q) => p - q).map(sayi)));
    return birlesimYaz(parcalar);
  }
  if (K.araliklar.length === 1 && tumMu(K.araliklar[0])) {
    if (K.haric.length === 0) return 'ℝ';
    return `ℝ ∖ {${K.haric.map((h) => periyodikYaz(h, T)).join(', ')} : k ∈ ℤ}`;
  }
  if (K.araliklar.length === 0) {
    if (K.tekNoktalar.length === 0) return '∅';
    if (K.tekNoktalar.length === 1 && K.tekNoktalar[0] === 0 && T === 1) return 'ℤ';
    return `{${K.tekNoktalar.map((p) => periyodikYaz(p, T)).join(', ')} : k ∈ ℤ}`;
  }
  const parcalar = K.araliklar.map((r) => {
    const ic = K.haric.filter((h) => h > r.alt && h < r.ust);
    return ic.length ? `${aralikYaz(r, T)} ∖ {${ic.map((h) => periyodikYaz(h, T)).join(', ')}}` : aralikYaz(r, T);
  });
  return kEki ? `${birlesimYaz(parcalar)}, k ∈ ℤ` : birlesimYaz(parcalar);
}

/** Noktalar ve aralıklar: "x = −2 ve x = 2", "x = kπ, k ∈ ℤ", "x ∈ [0; 1)". */
function xKumesiYaz(K: ReelKume): string {
  const T = K.periyot;
  const ogeler: string[] = [];
  if (K.araliklar.length) ogeler.push(`x ∈ ${kumeYazimi({ ...K, tekNoktalar: [] }, false)}`);
  for (const o of [...K.tekNoktalar].sort((p, q) => p - q).map((x) => ({ x }))) {
    if (T === null) ogeler.push(esitlik('x', o.x));
    else {
      const p = periyodikYazimi(o.x, T);
      ogeler.push(`x ${p.yaklasik ? '≈' : '='} ${p.metin.replace('k·≈', 'k·')}`);
    }
  }
  if (ogeler.length === 0) return 'Yok';
  return veListesi(ogeler) + (T !== null ? ', k ∈ ℤ' : '');
}

export interface AnalizSatiri {
  anahtar: string;
  baslik: string;
  metin: string;
}

function durumMetni(o: OzellikDurumu, metin: () => string): string {
  if (o.belirsiz) return BELIRLENEMEDI;
  const m = metin();
  return o.kapsam === 'incelenenAralik' ? m + INCELENEN_EK : m;
}

/** Analizi arayüzde gösterilecek Türkçe satırlara çevirir (MEB yazımı). */
export function analizSatirlari(analiz: FonksiyonAnalizi): AnalizSatiri[] {
  const satir = (anahtar: string, baslik: string, metin: string): AnalizSatiri => ({ anahtar, baslik, metin });
  const monotonYaz = (m: MonotonlukOzelligi) => durumMetni(m, () =>
    m.araliklar.length === 0 ? 'Yok' : veListesi(m.araliklar.map((r) => aralikYaz(r, m.periyot))) + (m.periyot !== null ? ', k ∈ ℤ' : ''));
  const isaretYaz = (k: KumeOzelligi) => durumMetni(k, () => {
    const t = kumeYazimi(k.kume);
    return t === '∅' ? 'Yok' : t;
  });
  const mutlakYaz = (m: MutlakDegerOzelligi) => durumMetni(m, () =>
    m.deger === null ? 'Yok' : xKumesiYaz(m.noktalar) === 'Yok' ? sayi(m.deger) : `${sayi(m.deger)} (${xKumesiYaz(m.noktalar)} için)`);
  const e = analiz.ekstremumlar;
  const ekstremumYaz = () => durumMetni(e, () => {
    if (analiz.periyot.sabitFonksiyon && !analiz.periyot.belirsiz) return 'Her nokta hem yerel maksimum hem yerel minimumdur';
    const T = e.periyot;
    const koordinat = (x: number, y: number) => koordinatMetni(T === null ? sayi(x) : periyodikYaz(x, T), sayi(y));
    const ic = e.liste.filter((d) => !d.ucNoktada);
    const maks = ic.filter((d) => d.tur === 'maksimum').map((d) => koordinat(d.x, d.y));
    const min = ic.filter((d) => d.tur === 'minimum').map((d) => koordinat(d.x, d.y));
    const parcalar: string[] = [];
    if (maks.length) parcalar.push(`Yerel maksimum: ${veListesi(maks)}`);
    if (min.length) parcalar.push(`Yerel minimum: ${veListesi(min)}`);
    let metin = parcalar.join(' · ');
    if (metin && T !== null) metin += ', k ∈ ℤ';
    if (e.sabitParcaVar) metin = metin ? `${metin} · Sabit olduğu parçalardaki her nokta yerel ekstremumdur` : 'Sabit olduğu parçalardaki her nokta yerel ekstremumdur';
    return metin || 'Yok';
  });
  const p = analiz.parite;
  const pariteMetni = () => {
    switch (p.deger) {
      case 'tek': return 'Tek fonksiyon';
      case 'cift': return 'Çift fonksiyon';
      case 'hemTekHemCift': return 'Hem tek hem çift';
      default: return p.simetrikDegil ? 'Ne tek ne çift (tanım kümesi simetrik değil)' : 'Ne tek ne çift';
    }
  };
  const per = analiz.periyot;
  const periyotMetni = () => {
    if (per.sabitFonksiyon) return 'Esas periyot yok (sabit fonksiyon)';
    return per.deger === null ? 'Periyodik değil' : sayi(per.deger);
  };
  return [
    satir('tanimKumesi', 'Tanım kümesi', durumMetni(analiz.tanimKumesi, () => kumeYazimi(analiz.tanimKumesi.kume))),
    satir('goruntuKumesi', 'Görüntü kümesi', durumMetni(analiz.goruntuKumesi, () => kumeYazimi(analiz.goruntuKumesi.kume))),
    satir('artan', 'Artan olduğu aralıklar', monotonYaz(analiz.artan)),
    satir('azalan', 'Azalan olduğu aralıklar', monotonYaz(analiz.azalan)),
    satir('pozitif', 'Pozitif olduğu aralıklar', isaretYaz(analiz.pozitif)),
    satir('negatif', 'Negatif olduğu aralıklar', isaretYaz(analiz.negatif)),
    satir('enBuyuk', 'En büyük değer', mutlakYaz(analiz.enBuyuk)),
    satir('enKucuk', 'En küçük değer', mutlakYaz(analiz.enKucuk)),
    satir('ekstremumlar', 'Yerel ekstremumlar', ekstremumYaz()),
    satir('sifirlar', 'Sıfırlar (kökler)', durumMetni(analiz.sifirlar, () => xKumesiYaz(analiz.sifirlar.kume))),
    satir('birebir', 'Birebirlik', durumMetni(analiz.birebir, () => (analiz.birebir.deger ? 'Birebir' : 'Birebir değil'))),
    satir('orten', 'Örtenlik', durumMetni(analiz.orten, () =>
      analiz.orten.deger ? 'Örten (görüntü kümesi ℝ)' : 'Örten değil (görüntü kümesi ℝ değil)')),
    satir('parite', 'Teklik / çiftlik', durumMetni(p, pariteMetni)),
    satir('periyot', 'Periyot', durumMetni(per, periyotMetni)),
  ];
}
