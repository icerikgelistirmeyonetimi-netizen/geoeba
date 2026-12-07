// FONKSİYON İFADESİNİN OKUNUR YAZIMI (alan uzmanı, atölye 4. tur, satır 157)
//
// Fonksiyon ifadesi ayrıştırıcının anladığı biçimde saklanır ("2*x + 1", "x^2 - 4", "sqrt(x)"); ekranda (Nesneler,
// Cebir listesi, Bağlamlar, tuvaldeki grafik etiketi) okul yazımıyla gösterilir: "2x + 1", "x² − 4", "√x", "|x − 2|".
// Yalnız GÖRÜNÜM içindir: çıktı her zaman yeniden ayrıştırılabilir değildir ("x·x"), düzenleme kutusu saklanan
// ifadeyi kullanır.

const UST_RAKAM: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};
const ustSimge = (s: string) => [...s].map((c) => UST_RAKAM[c] ?? c).join('');

export type Belirtec =
  | { t: 'sayi'; s: string }
  | { t: 'ad'; s: string }
  | { t: 'ust'; s: string } // çizilmiş üs: "²"
  | { t: 'kok'; s: string; derece: string }
  | { t: 'bilimselKatsayi'; s: string; us: string }
  | { t: 'op'; s: string };

const SAYI = /^(?:\d+(?:[.,]\d+)?|[.,]\d+)/;
const AD = /^[A-Za-zÇĞİÖŞÜçğıöşüπα-ω_][A-Za-z0-9ÇĞİÖŞÜçğıöşüα-ω_]*/u;

/** Kısa adların ders kitabındaki yazımı (yalnız çağrı konumunda): asin(x) → arcsin(x), tg(x) → tan(x) … */
const OKUL_ADLARI: Record<string, string> = {
  asin: 'arcsin', acos: 'arccos', atan: 'arctan', acot: 'arccot', tg: 'tan', ctg: 'cot', cotg: 'cot', cosec: 'csc', lg: 'log', sign: 'sgn',
};
const ALT_RAKAM = '₀₁₂₃₄₅₆₇₈₉';
/** log_2 ve log2 → log₂ (tabanı rakamlarla yazılmış logaritma) */
const tabanliLog = (ad: string) => {
  const m = /^log_?(\d+)$/i.exec(ad);
  return m ? `log${[...m[1]].map((d) => ALT_RAKAM[Number(d)]).join('')}` : null;
};
const HAZIR_UST = /^[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/u;

/** root çağrısının kendi düzeyindeki ayırıcılar; iç gruplardaki virgüller korunur. */
function dereceliKok(s: string): { ic: string; derece: string; uzunluk: number } | null {
  const bas = /^root\(/i.exec(s);
  if (!bas) return null;
  let derinlik = 1;
  const virgul: number[] = [], noktaliVirgul: number[] = [];
  for (let i = bas[0].length; i < s.length; i++) {
    const c = s[i];
    if (c === '(') derinlik++;
    else if (c === ')') {
      if (--derinlik !== 0) continue;
      // Ayrıştırıcıyla aynı kural: bu çağrıda ';' varsa ',' ondalık ayırıcıdır.
      const ayiricilar = noktaliVirgul.length ? noktaliVirgul : virgul;
      if (ayiricilar.length !== 1) return null;
      const ayirici = ayiricilar[0];
      const ic = s.slice(bas[0].length, ayirici), derece = s.slice(ayirici + 1, i);
      return ic && derece ? { ic, derece, uzunluk: i + 1 } : null;
    } else if (derinlik === 1 && c === ',') virgul.push(i);
    else if (derinlik === 1 && c === ';') noktaliVirgul.push(i);
  }
  return null;
}

export function belirtecler(ifade: string): Belirtec[] {
  const out: Belirtec[] = [];
  let s = ifade.replace(/\s+/g, '');
  while (s) {
    const bilimsel = /^(\d+(?:[.,]\d+)?|[.,]\d+)[eE]([+-]?\d+)(?=(?:root|cbrt|kupkok)\()/i.exec(s);
    if (bilimsel) {
      out.push({ t: 'bilimselKatsayi', s: bilimsel[1], us: bilimsel[2].replace(/^\+/, '') });
      s = s.slice(bilimsel[0].length);
      continue;
    }
    const kok = dereceliKok(s);
    if (kok) { out.push({ t: 'kok', s: kok.ic, derece: kok.derece }); s = s.slice(kok.uzunluk); continue; }
    const sayi = SAYI.exec(s);
    if (sayi) { out.push({ t: 'sayi', s: sayi[0] }); s = s.slice(sayi[0].length); continue; }
    const ad = AD.exec(s);
    if (ad) { out.push({ t: 'ad', s: ad[0] }); s = s.slice(ad[0].length); continue; }
    const ust = HAZIR_UST.exec(s);
    if (ust) { out.push({ t: 'ust', s: ust[0] }); s = s.slice(ust[0].length); continue; }
    const c = s[0] === '−' ? '-' : s[0] === '×' || s[0] === '·' ? '*' : s[0];
    out.push({ t: 'op', s: c });
    s = s.slice(1);
  }
  return out;
}

/** i'deki açılış parantezinin kapanışı (yoksa -1). */
function kapanis(b: readonly Belirtec[], i: number): number {
  let derinlik = 0;
  for (let k = i; k < b.length; k++) {
    if (b[k].t !== 'op') continue;
    if (b[k].s === '(') derinlik++;
    else if (b[k].s === ')' && --derinlik === 0) return k;
  }
  return -1;
}

/** Değer biten bir parça mı (ardından gelen '-' ikili işlemdir)? Mutlak değer çizgileri '(' / ')' olarak tutulur. */
const degerBiter = (b: Belirtec | undefined) => !!b && (b.t !== 'op' || b.s === ')');

/**
 * Belirteç dizisini okunur metne çevirir. Kurallar:
 *   2*x → 2x · a*x → ax · 2*(…) → 2(…) · (…)*(…) → (…)(…) · öbür çarpımlar "·" (x·x, 2·3)
 *   x^2 → x², x^-1 → x⁻¹ (tam sayı üsler); x^(1/2) olduğu gibi
 *   sqrt(x) → √x, sqrt(x+1) → √(x + 1) · abs(…) → |…| · pi → π · 0.5 → 0,5
 *   ikili + ve − boşluklu ("x² − 4"), eksi işareti "−"
 */
function yaz(b: readonly Belirtec[]): string {
  let out = '';
  let mutlakDerinlik = 0;
  let sonBelirtec: Belirtec | undefined;
  const ekle = (metin: string, bel: Belirtec) => { out += metin; sonBelirtec = bel; };

  for (let i = 0; i < b.length; i++) {
    const x = b[i];
    if (x.t === 'bilimselKatsayi') {
      ekle(`${x.s.replace('.', ',')}·10${ustSimge(x.us)}`, x);
      continue;
    }
    if (x.t === 'kok') {
      if (degerBiter(sonBelirtec)) ekle('·', { t: 'op', s: '*' });
      const ic = belirtecler(x.s), icMetin = yaz(ic), dereceMetni = yaz(belirtecler(x.derece));
      const n = Number(x.derece);
      if (/^\d+$/.test(x.derece) && Number.isSafeInteger(n) && n >= 1) {
        const kokIsareti = `${n === 2 ? '' : ustSimge(String(n))}√`;
        const metin = ic.length === 1 && (ic[0].t === 'sayi' || ic[0].t === 'ad')
          ? `${kokIsareti}${icMetin}` : `${kokIsareti}(${icMetin})`;
        ekle(b[i + 1]?.s === '^' ? `(${metin})` : metin, x);
      } else {
        // Negatif, değişken ya da bileşik dereceyi hesaplamadan olduğu gibi gösterir.
        ekle(`root(${icMetin}; ${dereceMetni})`, x);
      }
      continue;
    }
    if (x.t === 'sayi') { ekle(x.s.replace('.', ','), x); continue; }
    if (x.t === 'ust') { ekle(x.s, x); continue; }
    if (x.t === 'ad') {
      const ad = x.s.toLowerCase();
      const parantez = b[i + 1]?.t === 'op' && b[i + 1].s === '(';
      if (['sqrt', 'kok', 'cbrt', 'kupkok', 'abs'].includes(ad) && parantez) {
        const son = kapanis(b, i + 1);
        if (son > 0) {
          const ic = b.slice(i + 2, son);
          const icMetin = yaz(ic);
          if (ad === 'abs') ekle(`|${icMetin}|`, { t: 'op', s: ')' });
          else {
            const kokIsareti = ad === 'cbrt' || ad === 'kupkok' ? '³√' : '√';
            if (kokIsareti === '³√' && degerBiter(sonBelirtec)) ekle('·', { t: 'op', s: '*' });
            ekle(ic.length === 1 && ic[0].t !== 'op' ? `${kokIsareti}${icMetin}` : `${kokIsareti}(${icMetin})`, { t: 'op', s: ')' });
          }
          i = son;
          continue;
        }
      }
      const okulAdi = parantez ? (OKUL_ADLARI[ad] ?? tabanliLog(ad)) : null;
      ekle(ad === 'pi' ? 'π' : okulAdi ?? x.s, x);
      continue;
    }
    // İşleçler
    const s = x.s;
    if (s === '*') {
      const sol = b[i - 1];
      const sag = b[i + 1];
      const sagFonksiyon = sag?.t === 'ad' && b[i + 2]?.t === 'op' && b[i + 2].s === '(';
      const bitisik =
        !!sol && !!sag && (
          (sol.t === 'sayi' && (sag.t === 'ad' || (sag.t === 'op' && sag.s === '('))) ||
          ((sol.t === 'ad' || sol.t === 'ust') && sag.t === 'ad' && !sagFonksiyon && sag.s !== sol.s && sag.s.length === 1) ||
          ((sol.t === 'ad' || sol.t === 'ust' || (sol.t === 'op' && sol.s === ')')) && sag.t === 'op' && sag.s === '(')
        );
      if (!bitisik) ekle('·', x);
      continue;
    }
    if (s === '^') {
      // Tam sayı üs: x^2, x^-1, x^(2), x^(-3)
      let j = i + 1;
      let parantezli = false;
      if (b[j]?.t === 'op' && b[j].s === '(') { parantezli = true; j++; }
      let us = '';
      if (b[j]?.t === 'op' && b[j].s === '-') { us = '-'; j++; }
      if (b[j]?.t === 'sayi' && /^\d+$/.test(b[j].s)) {
        us += b[j].s;
        const kapandi = !parantezli || (b[j + 1]?.t === 'op' && b[j + 1].s === ')');
        if (kapandi) {
          ekle(ustSimge(us), { t: 'ust', s: us });
          i = parantezli ? j + 1 : j;
          continue;
        }
      }
      ekle('^', x);
      continue;
    }
    if (s === '+' || s === '-') {
      const ikili = degerBiter(sonBelirtec);
      const isaret = s === '-' ? '−' : '+';
      ekle(ikili ? ` ${isaret} ` : isaret, x);
      continue;
    }
    if (s === '|') {
      const kapanir = mutlakDerinlik > 0 && degerBiter(sonBelirtec);
      mutlakDerinlik += kapanir ? -1 : 1;
      ekle('|', { t: 'op', s: kapanir ? ')' : '(' });
      continue;
    }
    if (s === ',' || s === ';') { ekle('; ', x); continue; }
    ekle(s, x);
  }
  return out.replace(/ {2,}/g, ' ').trim();
}

/** "2*x + 1" → "2x + 1", "x^2 - 4" → "x² − 4", "sqrt(x)" → "√x" (yalnız görünüm). */
export function ifadeYazimi(ifade: string): string {
  if (!ifade || !ifade.trim()) return '';
  try {
    return yaz(belirtecler(ifade));
  } catch {
    return ifade;
  }
}

const AD_ETIKETI = /^\s*([A-Za-zÇĞİÖŞÜçğıöşü][A-Za-zÇĞİÖŞÜçğıöşü0-9]?)\s*\(\s*x\s*\)\s*=/i;

/**
 * Fonksiyonun ekrandaki adı ve denklemi: "f(x) = 2*x + 1" etiketli fonksiyon → "f(x) = 2x + 1";
 * "y = …" → "y = 2x + 1"; özel ad ("Parabol") olduğu gibi kalır; etiket yoksa "y = …".
 */
export function fonksiyonEtiketiYazimi(fn: { label?: string; expression: string; tanimAraligi?: TanimAraligiYazimi }): string {
  const etiket = (fn.label ?? '').trim();
  const ad = AD_ETIKETI.exec(etiket);
  const govde = ad
    ? `${ad[1]}(x) = ${ifadeYazimi(fn.expression)}`
    : !etiket || /^\s*y\s*=/i.test(etiket) ? `y = ${ifadeYazimi(fn.expression)}` : etiket;
  const aralik = tanimAraligiYazimi(fn.tanimAraligi);
  return aralik ? `${govde}, x ∈ ${aralik}` : govde;
}

interface TanimAraligiYazimi { alt?: string; ust?: string; altKapali?: boolean; ustKapali?: boolean }

/** Tanım aralığı "[0; t]", "(−∞; 2)"; aralık yoksa ya da iki sınır da boşsa null (fonksiyonAraligi.ts). */
export function tanimAraligiYazimi(a: TanimAraligiYazimi | undefined): string | null {
  const bos = (s: string | undefined) => !s || !s.trim();
  if (!a || (bos(a.alt) && bos(a.ust))) return null;
  const sol = bos(a.alt) || a.altKapali === false ? '(' : '[';
  const sag = bos(a.ust) || a.ustKapali === false ? ')' : ']';
  return `${sol}${bos(a.alt) ? '−∞' : ifadeYazimi(a.alt!.trim())}; ${bos(a.ust) ? '+∞' : ifadeYazimi(a.ust!.trim())}${sag}`;
}

/** Etiketteki fonksiyon adı ("f(x) = …" → "f(x)"); adsız fonksiyonda null. */
export function fonksiyonAdiYazimi(fn: { label?: string }): string | null {
  const ad = AD_ETIKETI.exec((fn.label ?? '').trim());
  return ad ? `${ad[1]}(x)` : null;
}
