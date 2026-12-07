// DENKLEMİN SÜRGÜ DEĞERLERİYLE YAZIMI (TEGM, 2 Aralık 2026: "sürgü değiştikçe ax² + bx + c'deki a, b, c değerleri de
// değişmelidir")
//
// Sürgüye bağlı fonksiyonun denklemi ekranda sürgülerin ŞİMDİKİ değerleriyle yazılır: a = 2, b = −3, c = 0 iken
// "ax² + bx + c" → "2x² − 3x". Saklanan ifade (a*x^2 + b*x + c) değişmez; düzenleme penceresi genel biçimi gösterir.
// Sonuç ifadeYazimi'ye verilen ham ifadedir; yalnız GÖRÜNÜM içindir, grafik hep saklanan ifadeden hesaplanır.

import type { FunctionObject } from '@/types/math';
import { getUserFunctions, type MathScope } from './parser';
import { belirtecler, type Belirtec } from './fonksiyonYazimi';

/** Yerine konan sürgü değeri (işaretli sayı) */
interface Deger { t: 'deger'; v: number }
/** Ayraçlı grup: (…) ya da |…|; `cagri`: fonksiyon çağrısının ayracı (kaldırılmaz); `kollar`: virgülle ayrılan bölümler */
interface Grup { t: 'grup'; ac: '(' | '|'; cagri: boolean; kollar: Oge[][]; ayirici: string; degisti: boolean }
type Oge = Belirtec | Deger | Grup;

const opMu = (o: Oge | undefined, ...s: string[]) => o?.t === 'op' && s.includes(o.s);
const degerBiterMi = (o: Oge | undefined) => !!o && o.t !== 'op';

/** Desteklenmeyen yazım (eşitsizlik, kapanmayan ayraç …): değer yerine konmadan genel biçim gösterilir */
class YazilamazIfade extends Error {}

/** Sürgü değerinin yazımı: en çok üç ondalık, üstel gösterim yok */
const yuvarla = (v: number) => Number(v.toFixed(3));

// ------------------------------------------------------------------------------------------------ öbekleme

/** Ayraç içinde tek sayı: silinen sürgünün yerine yazılan "(1)", "(-2.5)" (sliderBindings.ts); değilse null */
function ayracliSayi(dizi: readonly Oge[]): number | null {
  const eksi = opMu(dizi[0], '-');
  const sayi = dizi[eksi ? 1 : 0];
  if (sayi?.t !== 'sayi' || dizi.length !== (eksi ? 2 : 1)) return null;
  return yuvarla(Number(sayi.s.replace(',', '.')) * (eksi ? -1 : 1));
}

function obekle(b: readonly Belirtec[], bas: number, kapanis: ')' | '|' | null): { kollar: Oge[][]; ayirici: string; son: number } {
  const kollar: Oge[][] = [[]];
  let ayirici = '';
  let i = bas;
  for (; i < b.length; i++) {
    const x = b[i];
    const dizi = kollar[kollar.length - 1];
    if (x.t !== 'op') { dizi.push(x); continue; }
    if (x.s === kapanis && (kapanis === ')' || degerBiterMi(dizi[dizi.length - 1]))) return { kollar, ayirici, son: i };
    if (x.s === '(' || x.s === '|') {
      const ic = obekle(b, i + 1, x.s === '(' ? ')' : '|');
      const onceki = dizi[dizi.length - 1];
      const sayi = x.s === '(' && onceki?.t !== 'ad' && ic.kollar.length === 1 ? ayracliSayi(ic.kollar[0]) : null;
      if (sayi !== null) dizi.push({ t: 'deger', v: sayi });
      else dizi.push({ t: 'grup', ac: x.s, cagri: x.s === '(' && onceki?.t === 'ad', kollar: ic.kollar, ayirici: ic.ayirici, degisti: false });
      i = ic.son;
    } else if (x.s === ',' || x.s === ';') {
      if (!kapanis) throw new YazilamazIfade();
      ayirici = x.s;
      kollar.push([]);
    } else if ('+-*/^'.includes(x.s)) dizi.push(x);
    else throw new YazilamazIfade();
  }
  if (kapanis) throw new YazilamazIfade();
  return { kollar, ayirici, son: i };
}

// --------------------------------------------------------------------------------------------- yerine koyma

/** Sürgü adlarını değerleriyle değiştirir; bitişik yazılan çarpımlara (2a, a(x − 1)) "*" ekler. */
function yerineKoy(dizi: readonly Oge[], kapsam: MathScope, cagrilar: ReadonlySet<string>): { dizi: Oge[]; degisti: boolean } {
  const out: Oge[] = [];
  let degisti = false;
  const carpimEkle = () => { if (degerBiterMi(out[out.length - 1])) out.push({ t: 'op', s: '*' }); };
  let oncekiDeger = false;
  dizi.forEach((o, i) => {
    const sonraki = dizi[i + 1];
    if (o.t === 'ad') {
      const cagri = sonraki?.t === 'grup' && sonraki.cagri && cagrilar.has(o.s.toLowerCase());
      const ad = Object.prototype.hasOwnProperty.call(kapsam, o.s) ? o.s : o.s.toLowerCase();
      if (!cagri && Object.prototype.hasOwnProperty.call(kapsam, ad) && Number.isFinite(kapsam[ad])) {
        carpimEkle();
        out.push({ t: 'deger', v: yuvarla(kapsam[ad]) });
        degisti = true;
        oncekiDeger = true;
        return;
      }
    }
    if (o.t === 'deger') {
      carpimEkle();
      out.push(o);
      degisti = true;
      oncekiDeger = true;
      return;
    }
    if (oncekiDeger && o.t !== 'ust') carpimEkleGerekirse(o);
    if (o.t === 'grup') {
      const kollar = o.kollar.map((k) => yerineKoy(k, kapsam, cagrilar));
      const icDegisti = kollar.some((k) => k.degisti);
      degisti ||= icDegisti;
      out.push({ ...o, cagri: o.cagri && !oncekiDeger, kollar: kollar.map((k) => k.dizi), degisti: icDegisti });
    } else if (o.t === 'kok') {
      const ic = degerliIfade(o.s, kapsam), derece = degerliIfade(o.derece, kapsam);
      degisti ||= ic !== o.s || derece !== o.derece;
      out.push({ ...o, s: ic, derece });
    } else out.push(o);
    oncekiDeger = false;
  });
  return { dizi: out, degisti };

  function carpimEkleGerekirse(o: Oge) {
    if (o.t !== 'op') carpimEkle();
  }
}

// ---------------------------------------------------------------------------------------------- sadeleştirme

/** Her gerçek sayıda tanımlı fonksiyonlar: katsayısı 0 olan terim yalnız bunlarda silinir (0·ln(x) silinmez) */
const HER_YERDE_TANIMLI = new Set(['sin', 'cos', 'sind', 'cosd', 'abs', 'mutlak', 'atan', 'arctan', 'acot', 'arccot', 'exp', 'sgn', 'sign', 'cbrt', 'kupkok']);

function herYerdeTanimli(dizi: readonly Oge[]): boolean {
  return dizi.every((o, i) => {
    const onceki = dizi[i - 1], sonraki = dizi[i + 1];
    if (o.t === 'kok') return false;
    if (o.t === 'ad') return sonraki?.t === 'grup' && sonraki.cagri ? HER_YERDE_TANIMLI.has(o.s.toLowerCase()) : true;
    if (o.t === 'grup') return o.kollar.every(herYerdeTanimli);
    if (opMu(o, '/')) return (sonraki?.t === 'sayi' && Number(sonraki.s.replace(',', '.')) !== 0) || (sonraki?.t === 'deger' && sonraki.v !== 0);
    if (opMu(o, '^')) {
      const usUygun = sonraki?.t === 'sayi' || (sonraki?.t === 'deger' && Number.isInteger(sonraki.v) && sonraki.v >= 0);
      const tabanUygun = onceki?.t === 'sayi' || (onceki?.t === 'deger' && onceki.v > 0);
      return usUygun || tabanUygun;
    }
    return true;
  });
}

interface Terim { eksi: boolean; ogeler: Oge[] }

function terimlereAyir(dizi: readonly Oge[]): Terim[] {
  const terimler: Terim[] = [];
  let eksi = false;
  let ogeler: Oge[] = [];
  for (const o of dizi) {
    if (opMu(o, '+', '-') && ogeler.length && degerBiterMi(ogeler[ogeler.length - 1])) {
      terimler.push({ eksi, ogeler });
      ogeler = [];
      eksi = opMu(o, '-');
    } else if (opMu(o, '+', '-') && !ogeler.length) eksi = opMu(o, '-') ? !eksi : eksi;
    else ogeler.push(o);
  }
  if (!ogeler.length) throw new YazilamazIfade();
  terimler.push({ eksi, ogeler });
  return terimler;
}

/** Terimi sadeleştirir; katsayısı 0 olduğu için silinecekse null */
function terimiSadelestir({ eksi, ogeler }: Terim): Terim | null {
  let t = [...ogeler];
  const sifirCarpan = t.some((o, i) => o.t === 'deger' && o.v === 0 && (i === 0 || opMu(t[i - 1], '*')) && !opMu(t[i + 1], '^'));
  if (sifirCarpan && herYerdeTanimli(t)) return null;

  // Çarpanı 1: "1·x" → "x", "x·1" ve "x/1" → "x", "x^1" → "x"
  for (let degisti = true; degisti; ) {
    degisti = false;
    for (let i = 0; i < t.length; i++) {
      const o = t[i];
      if (o.t !== 'deger' || opMu(t[i + 1], '^')) continue;
      if (i === 0 && Math.abs(o.v) === 1 && opMu(t[1], '*') && t[2] && t[2].t !== 'sayi') {
        if (o.v < 0) eksi = !eksi;
        t = t.slice(2);
      } else if (i > 0 && o.v === 1 && opMu(t[i - 1], '*', '/', '^')) t = [...t.slice(0, i - 1), ...t.slice(i + 1)];
      else continue;
      degisti = true;
      break;
    }
  }
  // Baştaki eksi terimin işaretine geçer: "+ (−3)x" → "− 3x"
  const ilk = t[0];
  if (ilk.t === 'deger' && ilk.v < 0 && !opMu(t[1], '^')) {
    eksi = !eksi;
    t = [{ t: 'deger', v: -ilk.v }, ...t.slice(1)];
  }
  return { eksi, ogeler: t };
}

function sadelestir(dizi: readonly Oge[]): Oge[] {
  // Önce grupların içi; değer yerine konunca tek parçaya inen ayraç kalkar: (x − 0)² → x²
  const acik: Oge[] = [];
  dizi.forEach((o, i) => {
    if (o.t !== 'grup') { acik.push(o); return; }
    const kollar = o.degisti ? o.kollar.map(sadelestir) : o.kollar;
    const tek = o.degisti && o.ac === '(' && !o.cagri && kollar.length === 1 && kollar[0].length === 1 ? kollar[0][0] : null;
    if (!tek) { acik.push({ ...o, kollar }); return; }
    if (degerBiterMi(acik[acik.length - 1])) acik.push({ t: 'op', s: '*' });
    acik.push(tek);
    if (degerBiterMi(dizi[i + 1]) && dizi[i + 1].t !== 'ust') acik.push({ t: 'op', s: '*' });
  });
  const terimler = terimlereAyir(acik).map(terimiSadelestir).filter((t): t is Terim => t !== null);
  if (!terimler.length) return [{ t: 'deger', v: 0 }];
  return terimler.flatMap(({ eksi, ogeler }, i): Oge[] =>
    i === 0 ? (eksi ? [{ t: 'op', s: '-' }, ...ogeler] : ogeler) : [{ t: 'op', s: eksi ? '-' : '+' }, ...ogeler]);
}

function birlestir(dizi: readonly Oge[]): string {
  return dizi.map((o, i) => {
    switch (o.t) {
      case 'deger': {
        // Eksi değer ancak terimin başında işarete dönüşür; çarpanda, üste ve tabanda ayraç alır
        const yazim = String(Math.abs(o.v));
        return o.v < 0 && dizi.length > 1 ? `(-${yazim})` : o.v < 0 ? `-${yazim}` : yazim;
      }
      case 'grup': {
        const ic = o.kollar.map(birlestir).join(o.ayirici);
        return o.ac === '(' ? `(${ic})` : `|${ic}|`;
      }
      case 'kok': return `root(${o.s};${o.derece})`;
      case 'bilimselKatsayi': return `${o.s}e${o.us}`;
      // Yan yana iki ad / sayı birleşip başka bir ad olmasın
      default: return dizi[i - 1]?.t === 'ad' && o.t === 'ad' ? `*${o.s}` : o.s;
    }
  }).join('');
}

// --------------------------------------------------------------------------------------------------- dışa açık

/**
 * İfadedeki sürgü adlarının yerine değerlerini koyar ve sonucu okul yazımına uygun sadeleştirir (1x → x, 0x silinir,
 * + −3 → − 3). Silinen sürgüden kalan ayraçlı sayı da sadeleşir: (1)*x^2 + b*x → x² + bx; boş kapsamla yalnız bu yapılır.
 * Sürgü içermeyen ya da çözümlenemeyen ifade olduğu gibi döner. Sonuç ham ifadedir (ifadeYazimi'ye verilir).
 */
export function degerliIfade(ifade: string, kapsam: MathScope): string {
  if (!ifade) return ifade;
  try {
    const { kollar } = obekle(belirtecler(ifade), 0, null);
    const cagrilar = new Set(getUserFunctions().map(([ad]) => ad.toLowerCase()));
    const { dizi, degisti } = yerineKoy(kollar[0], kapsam, cagrilar);
    return degisti ? birlestir(sadelestir(dizi)) : ifade;
  } catch {
    return ifade;
  }
}

type YazilanFonksiyon = Pick<FunctionObject, 'label' | 'expression' | 'tanimAraligi'>;

/** Fonksiyonun etikette gösterilecek biçimi: ifadesi ve tanım aralığı sürgü değerleriyle (nesne değişmez). */
export function degerliFonksiyon<T extends YazilanFonksiyon>(fn: T, kapsam: MathScope): T {
  const expression = degerliIfade(fn.expression, kapsam);
  const a = fn.tanimAraligi;
  const alt = a?.alt ? degerliIfade(a.alt, kapsam) : a?.alt;
  const ust = a?.ust ? degerliIfade(a.ust, kapsam) : a?.ust;
  if (expression === fn.expression && alt === a?.alt && ust === a?.ust) return fn;
  return { ...fn, expression, ...(a ? { tanimAraligi: { ...a, alt, ust } } : {}) };
}
