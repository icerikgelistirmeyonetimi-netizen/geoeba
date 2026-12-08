// FONKSİYON İFADESİNİN DÖNÜŞÜMÜ: y = f(x) grafiği yatayda X = a·x + e, düşeyde Y = d·y + f olunca oluşan ifade.
//
//   öteleme (2; 3):        x^2        →  (x - 2)^2 + 3
//   x eksenine yansıma:    x^2 - 4    →  -x^2 + 4
//   y eksenine yansıma:    x^2 - 4x   →  x^2 + 4x
//   orijine yansıma:       2x + 1     →  2x - 1
//
// Okunur yazım terim terim kurulur, sonra SAYISAL olarak sınanır; sınamadan geçmezse düz yerine koyma ("f(x - 2) + 3"
// biçiminde parantezli) yazılır. O da tutmazsa null döner (çağıran grafiği eğri olarak çizer).

import { compileMathExpression } from './parser';

export interface EksenDonusumu { a: number; e: number; d: number; f: number }

const EPS = 1e-9;
/** İfadedeki değişken x ("exp", "max" içindeki x değil) */
const X_YERI = () => /(?<![\p{L}_])x(?![\p{L}_])/gu;
const yuvarla = (n: number) => Number(n.toFixed(4)) || 0;

interface Terim { k: number; govde: string }

/** Üst düzey + ve − işaretlerinden terimlere ayırır; parantez ve mutlak değer içi bölünmez. */
function ustTerimler(ifade: string): Terim[] {
  const terimler: Terim[] = [];
  let derinlik = 0, mutlak = false, isaret = 1, metin = '';
  const bitir = () => {
    const t = metin.trim();
    metin = '';
    if (!t) return;
    const sayiMi = /^\d+(?:[.,]\d+)?$/.test(t);
    const katsayili = sayiMi ? null : /^(\d+(?:[.,]\d+)?)\s*\*?\s*(?=[\p{L}(|√])(.+)$/u.exec(t);
    if (sayiMi) terimler.push({ k: isaret * Number(t.replace(',', '.')), govde: '' });
    else if (katsayili) terimler.push({ k: isaret * Number(katsayili[1].replace(',', '.')), govde: katsayili[2].trim() });
    else terimler.push({ k: isaret, govde: t });
  };
  for (const c of ifade) {
    if (c === '(') derinlik++;
    else if (c === ')') derinlik--;
    else if (c === '|') mutlak = !mutlak;
    if ((c === '+' || c === '-') && derinlik === 0 && !mutlak && !/[*/^,;]$/.test(metin.trimEnd())) {
      const bos = !metin.trim();
      bitir();
      isaret = bos ? isaret * (c === '-' ? -1 : 1) : c === '-' ? -1 : 1;
      continue;
    }
    metin += c;
  }
  bitir();
  return terimler;
}

const kokYazimi = (r: number) => `x ${r > 0 ? '-' : '+'} ${yuvarla(Math.abs(r))}`;
const usYazimi = (n: number) => (n === 1 ? '' : `^${n}`);

/** Parantez fazlalığını ve "(x - 2) + 1" gibi iç toplamları sadeleştirir. */
function sadelestir(govde: string, ic: string): string {
  let s = govde.split(`((${ic}))`).join(`(${ic})`).split(`|(${ic})|`).join(`|${ic}|`);
  s = s.replace(/([(|])\(x ([+-]) (\d+(?:\.\d+)?)\)\s*([+-])\s*(\d+(?:[.,]\d+)?)(?=\s*[)+\-,;|])/g, (_t, ac, i1, s1, i2, s2) => {
    const toplam = yuvarla((i1 === '-' ? -1 : 1) * Number(s1) + (i2 === '-' ? -1 : 1) * Number(String(s2).replace(',', '.')));
    return `${ac}x${toplam === 0 ? '' : ` ${toplam > 0 ? '+' : '-'} ${Math.abs(toplam)}`}`;
  });
  return s.replace(/([(|])\(-x\)(?=\s*[)+\-,;|])/g, '$1-x');
}

/** Bir terimde x yerine (x − e)/a konur. */
function yerineKoy(t: Terim, a: number, e: number): Terim[] {
  if (!X_YERI().test(t.govde) || (Math.abs(a - 1) < EPS && Math.abs(e) < EPS)) return [t];
  // K·x^n (K: sürgü adı gibi x'siz çarpan)
  const tek = /^((?:[^x()|]*\*\s*)?)x(?:\s*\^\s*(\d+))?$/.exec(t.govde);
  // K·(x ± c)^n
  const iki = tek ? null : /^((?:[^x()|]*\*\s*)?)\(\s*x\s*([+-])\s*(\d+(?:[.,]\d+)?)\s*\)(?:\s*\^\s*(\d+))?$/.exec(t.govde);
  if (tek || iki) {
    const on = (tek ?? iki)![1];
    const n = Number((tek ? tek[2] : iki![4]) ?? 1);
    const kok = iki ? (iki[2] === '-' ? 1 : -1) * Number(iki[3].replace(',', '.')) : 0;
    const yeniKok = yuvarla(a * kok + e);
    const k = t.k / a ** n;
    if (yeniKok === 0) return [{ k, govde: `${on}x${usYazimi(n)}` }];
    if (n === 1 && !on) return [{ k, govde: 'x' }, { k: -k * (a * kok + e), govde: '' }];
    return [{ k, govde: `${on}(${kokYazimi(yeniKok)})${usYazimi(n)}` }];
  }
  const ic = icYazimi(a, e);
  return [{ k: t.k, govde: sadelestir(t.govde.replace(X_YERI(), `(${ic})`), ic) }];
}

/** (x − e)/a'nın yazımı */
function icYazimi(a: number, e: number): string {
  const ote = yuvarla(e);
  if (Math.abs(a - 1) < EPS) return ote === 0 ? 'x' : kokYazimi(ote);
  if (Math.abs(a + 1) < EPS) return ote === 0 ? '-x' : `${ote} - x`;
  return ote === 0 ? `x/${a < 0 ? `(${yuvarla(a)})` : yuvarla(a)}` : `(${kokYazimi(ote)})/${a < 0 ? `(${yuvarla(a)})` : yuvarla(a)}`;
}

/** Terimleri tek ifadeye yazar; aynı gövdeler toplanır, sıfırlar düşer. */
export function terimleriYaz(terimler: readonly Terim[]): string {
  const toplanan: Terim[] = [];
  for (const t of terimler) {
    const var_ = toplanan.find((v) => v.govde === t.govde);
    if (var_) var_.k += t.k;
    else toplanan.push({ ...t });
  }
  let sonuc = '';
  for (const t of toplanan) {
    const k = yuvarla(t.k);
    if (k === 0) continue;
    const m = Math.abs(k);
    const yazi = t.govde === '' ? `${m}` : m === 1 ? t.govde : `${m}${/^(?:x(?![\p{L}_])|\()/u.test(t.govde) ? '' : '*'}${t.govde}`;
    sonuc += sonuc ? ` ${k < 0 ? '-' : '+'} ${yazi}` : `${k < 0 ? '-' : ''}${yazi}`;
  }
  return sonuc || '0';
}

/** Açılmış polinomun (2x^2 - 4x + 1) katsayıları, artan dereceyle; polinom değilse null. */
function polinomKatsayilari(terimler: readonly Terim[]): number[] | null {
  const k: number[] = [];
  for (const t of terimler) {
    const m = t.govde === '' ? null : /^x(?:\s*\^\s*(\d+))?$/.exec(t.govde);
    if (t.govde !== '' && !m) return null;
    const n = m ? Number(m[1] ?? 1) : 0;
    if (n > 8) return null;
    k[n] = (k[n] ?? 0) + t.k;
  }
  return Array.from(k, (v) => v ?? 0);
}

/** p((x − e)/a) polinomunun katsayıları (Horner). */
function polinomuKaydir(p: readonly number[], a: number, e: number): number[] {
  let sonuc: number[] = [0];
  for (let i = p.length - 1; i >= 0; i--) {
    const yeni = new Array(sonuc.length + 1).fill(0);
    sonuc.forEach((v, j) => { yeni[j + 1] += v / a; yeni[j] -= (v * e) / a; });
    yeni[0] += p[i];
    sonuc = yeni;
  }
  return sonuc;
}

function okunurYazim(ifade: string, { a, e, d, f }: EksenDonusumu): string {
  const kaynak = ustTerimler(ifade);
  const p = polinomKatsayilari(kaynak);
  const xliTerim = kaynak.filter((t) => t.govde !== '').length;
  // Birden çok x'li terimi olan polinom kaydırılınca açılmış yazılır: (x-2)^2 - 4(x-2) yerine x^2 - 8x + 12
  const ic: Terim[] = p && xliTerim > 1 && Math.abs(e) > EPS
    ? polinomuKaydir(p, a, e).map((k, n) => ({ k, govde: n === 0 ? '' : `x${usYazimi(n)}` })).reverse()
    : kaynak.flatMap((t) => yerineKoy(t, a, e));
  return terimleriYaz([...ic.map((t) => ({ ...t, k: t.k * d })), { k: f, govde: '' }]);
}

function duzYazim(ifade: string, { a, e, d, f }: EksenDonusumu): string {
  const ic = ifade.replace(X_YERI(), `(${icYazimi(a, e)})`);
  const k = yuvarla(d), s = yuvarla(f);
  const govde = k === 1 ? (s === 0 ? ic : `(${ic})`) : `${k === -1 ? '-' : `${k}*`}(${ic})`;
  return s === 0 ? govde : `${govde} ${s > 0 ? '+' : '-'} ${Math.abs(s)}`;
}

const ORNEKLER = [-9.37, -4.71, -2.13, -0.87, -0.29, 0.41, 1.33, 2.62, 4.23, 8.91];

/** Dönüşmüş grafiğin ifadesi; ifade hesaplanamıyor ya da güvenle yazılamıyorsa null. */
export function donusmusIfade(ifade: string, donusum: EksenDonusumu, kapsam: Record<string, number>): string | null {
  const { a, e, d, f } = donusum;
  const kaynak = compileMathExpression(ifade);
  if (!kaynak || Math.abs(a) < EPS) return null;
  const deger = (g: (x: number, k: Record<string, number>) => number, x: number) => {
    try { return g(x, kapsam); } catch { return NaN; }
  };
  const temiz = ifade.replace(/[−–]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').trim();
  for (const yaz of [okunurYazim, duzYazim]) {
    const aday = yaz(temiz, donusum);
    const g = compileMathExpression(aday);
    if (!g) continue;
    const tutuyor = ORNEKLER.every((x0) => {
      const X = a * x0 + e;
      const beklenen = d * deger(kaynak, x0) + f, bulunan = deger(g, X);
      if (!Number.isFinite(beklenen)) return !Number.isFinite(bulunan);
      return Number.isFinite(bulunan) && Math.abs(bulunan - beklenen) <= 2e-3 * (1 + Math.abs(beklenen));
    });
    if (tutuyor) return aday;
  }
  return null;
}
