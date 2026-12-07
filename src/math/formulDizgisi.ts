/**
 * FORMÜL DİZGİSİ (TEGM, Aralık 2026: "yazı/not düzenleyicide matematik formül yazma editörü olmalı").
 *
 * Notun metninde `$ … $` arasındaki bölümler formüldür. Formül, LaTeX'in okul matematiğine yeten bir alt kümesiyle ve
 * hesap makinesi yazımıyla yazılabilir; uygulamanın kendi SVG dizgisiyle çizilir (yazı tipi, çevrimdışı açılış ve dışa
 * aktarım tuvalle aynı kalsın diye harici kütüphane yok):
 *   kesir     \frac{a}{b}   ya da  (x+1)/(x-1), 3/4
 *   üs, indis x^{2}  x_{1}  ya da  x^2, a_n
 *   kök       \sqrt{x}  \sqrt[3]{x}  ya da  sqrt(x), kök(x)
 *   ayraçlar  ( ) [ ] { } |x|, \left( … \right): içerik yükseldikçe ayraç da büyür
 *   büyük     \sum_{i=1}^{n}  \prod  \int_{a}^{b}  \lim_{x \to a}
 *   üst işaret \vec{AB}  \overline{AB}  \widehat{ABC}  \overarc{AB}
 *   diğer     \binom{n}{r}  \text{…}  \log_{2}  \sin  \pi  \alpha  \leq  \in  \mathbb{R}  <=  >=  !=  =>  <=>
 * Boş grup ({}) kesikli bir yer tutucu kutu olarak çizilir: paletten eklenen kalıp, doldurulacak yerleri gösterir.
 *
 * Çıktı, ekran pikseliyle çizim öğeleridir (yazı, çizgi, yol, yer tutucu); tuval ve pencere önizlemesi aynı öğeleri çizer.
 * Genişlik ölçümü değiştirilebilir: tarayıcıda gerçek yazı tipiyle (canvas measureText), testte yaklaşık tabloyla.
 */

export type FormulOgesi =
  | { t: 'yazi'; x: number; y: number; s: string; boy: number; italik?: boolean; kalin?: boolean; altiCizili?: boolean }
  | { t: 'cizgi'; x1: number; y1: number; x2: number; y2: number; k: number }
  | { t: 'yol'; d: string; k: number; dolu?: boolean }
  | { t: 'yer'; x: number; y: number; w: number; h: number }
  /**
   * Düzenlenebilir alan (çizilmez): önizlemede tıklanınca notun metnindeki [bas, son) aralığı yerinde düzenlenir.
   * 'kutu' bir formül parçası (pay, payda, üs, kök içi, boş kutu…), 'formul' bütün formül, 'metin' düz yazı bölümü.
   */
  | { t: 'alan'; x: number; y: number; w: number; h: number; bas: number; son: number; tur: 'kutu' | 'formul' | 'metin' };

/** Bir düğümün formül metnindeki yeri: [bas, son) */
export interface Kaynak { bas: number; son: number }

export type Olcucu = (s: string, boy: number, italik: boolean, kalin: boolean) => number;

/** Yaklaşık genişlik (em): tarayıcı dışında ve ölçücü yokken */
export const yaklasikOlcucu: Olcucu = (s, boy, italik, kalin) => {
  let em = 0;
  for (const c of s) {
    if (/[0-9]/.test(c)) em += 0.56;
    else if (/[ijlIt!|.,:;'’]/.test(c)) em += 0.3;
    else if (/[fr]/.test(c)) em += 0.38;
    else if (/[mwMW]/.test(c)) em += 0.82;
    else if (/[A-ZÇĞİÖŞÜ]/.test(c)) em += 0.66;
    else if (/[a-zçğıöşü]/.test(c)) em += 0.53;
    else if (c === ' ') em += 0.28;
    else if (/[+−=<>≤≥×÷±≠≈→⇒⇔∈∉⊂∪∩·]/.test(c)) em += 0.64;
    else if (/[∑∏∫∞]/.test(c)) em += 0.8;
    else em += 0.6;
  }
  return em * boy * (kalin ? 1.04 : 1) + (italik ? boy * 0.04 : 0);
};

// ---------------------------------------------------------------------------------------------------- ayrıştırma

type DugumGovdesi =
  | { k: 'sira'; ogeler: Dugum[] }
  | { k: 'sembol'; s: string; tur: 'harf' | 'sayi' | 'ikili' | 'iliski' | 'noktalama' | 'acilis' | 'kapanis' | 'fonk' | 'metin' | 'diger' }
  | { k: 'kesir'; pay: Dugum; payda: Dugum; cizgisiz?: boolean }
  | { k: 'kok'; ic: Dugum; derece?: Dugum }
  | { k: 'betik'; taban: Dugum; ust?: Dugum; alt?: Dugum }
  | { k: 'buyuk'; s: string; alt?: Dugum; ust?: Dugum; sinirAlti: boolean }
  | { k: 'ustIsaret'; tur: 'vec' | 'cizgi' | 'sapka' | 'yay'; ic: Dugum }
  | { k: 'ayrac'; sol: string; sag: string; ic: Dugum }
  | { k: 'bosluk'; em: number }
  | { k: 'yer' };
/** `kaynak`: düğümün metindeki yeri; `alan`: önizlemede tıklanıp yerinde düzenlenebilen parça (pay, üs, kutu…) */
type Dugum = DugumGovdesi & { kaynak?: Kaynak; alan?: boolean };

const SEMBOLLER: Record<string, string> = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', iota: 'ι',
  kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', varphi: 'φ',
  chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ',
  Psi: 'Ψ', Omega: 'Ω',
  leq: '≤', le: '≤', geq: '≥', ge: '≥', neq: '≠', ne: '≠', approx: '≈', equiv: '≡', sim: '∼', cong: '≅',
  pm: '±', mp: '∓', times: '×', div: '÷', cdot: '·', ast: '∗', circ: '∘',
  infty: '∞', in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', supset: '⊃', cup: '∪', cap: '∩', emptyset: '∅',
  varnothing: '∅', setminus: '∖', to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', Leftarrow: '⇐',
  Leftrightarrow: '⇔', iff: '⇔', implies: '⇒', forall: '∀', exists: '∃', neg: '¬', land: '∧', lor: '∨', wedge: '∧', vee: '∨',
  angle: '∠', measuredangle: '∡', degree: '°', circ_: '°', perp: '⊥', parallel: '∥', triangle: '△', square: '□',
  ldots: '…', cdots: '⋯', dots: '…', prime: '′', partial: '∂', nabla: '∇',
};
const ILISKILER = new Set(['=', '<', '>', '≤', '≥', '≠', '≈', '≡', '∼', '≅', '∈', '∉', '⊂', '⊆', '⊃', '→', '←', '⇒', '⇐', '⇔', '⊥', '∥', ':']);
const IKILILER = new Set(['+', '−', '±', '∓', '×', '÷', '·', '∗', '∘', '∪', '∩', '∖', '∧', '∨']);
const FONKSIYONLAR = ['arcsin', 'arccos', 'arctan', 'arccot', 'sinh', 'cosh', 'tanh', 'sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'log', 'ln', 'exp', 'min', 'max', 'det'];
const KUMELER: Record<string, string> = { R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ' };
const KISAYOLLAR: [string, string][] = [['<=>', '⇔'], ['<=', '≤'], ['>=', '≥'], ['!=', '≠'], ['=>', '⇒'], ['->', '→'], ['+-', '±']];

class Ayristirici {
  i = 0;
  /** `ofset`: bu metnin, formülün tamamı içindeki başlangıcı (alt ayrıştırıcılar için) */
  constructor(readonly s: string, readonly ofset = 0) {}

  /** [bas, son) aralığını formülün tamamına göre kaynağa çevirir */
  yer(bas: number, son: number): Kaynak {
    return { bas: this.ofset + bas, son: this.ofset + son };
  }

  /** Süslü parantezli grubun içi (bas: `{`dan sonrası) düzenlenebilir alan olur; boşsa yer tutucu kutu */
  grup(bas: number, d: Dugum, son: number): Dugum {
    const ic: Dugum = (d as { ogeler?: Dugum[] }).ogeler?.length ? d : { k: 'yer' };
    ic.kaynak = this.yer(bas, son);
    ic.alan = true;
    return ic;
  }

  /** Bir satır: kapanış (}, ] ya da \right) gelene kadar */
  sira(bitis?: '}' | ']' | 'right'): Dugum {
    const ogeler: Dugum[] = [];
    while (this.i < this.s.length) {
      const c = this.s[this.i];
      if (bitis === '}' && c === '}') break;
      if (bitis === ']' && c === ']') break;
      if (bitis === 'right' && this.s.startsWith('\\right', this.i)) break;
      const bas = this.i;
      const d = this.oge(ogeler);
      if (d) {
        if (!d.kaynak) d.kaynak = this.yer(bas, this.i);
        ogeler.push(d);
      }
    }
    return { k: 'sira', ogeler: kesirleriKur(ayraclariEsle(ogeler)) };
  }

  /** `{…}` grubu ya da tek öğe (betik ve komut bağımsız değişkeni) */
  arguman(): Dugum {
    this.bosluklariAt();
    if (this.s[this.i] === '{') {
      const bas = ++this.i;
      const d = this.sira('}');
      const son = this.i;
      if (this.s[this.i] === '}') this.i++;
      return this.grup(bas, d, son);
    }
    if (this.i >= this.s.length) return { k: 'yer', kaynak: this.yer(this.i, this.i), alan: true };
    // Süslü parantezsiz tek öğe (x^2'deki 2) de düzenlenebilir alandır
    const bas = this.i;
    const d = this.oge([]) ?? { k: 'yer' };
    d.kaynak ??= this.yer(bas, this.i);
    d.alan = true;
    return d;
  }

  bosluklariAt() {
    while (this.s[this.i] === ' ') this.i++;
  }

  oge(onceki: Dugum[]): Dugum | null {
    const s = this.s;
    const c = s[this.i];
    if (c === ' ') { this.i++; return null; }
    if (c === '{') {
      const bas = ++this.i;
      const d = this.sira('}');
      const son = this.i;
      if (s[this.i] === '}') this.i++;
      return this.grup(bas, d, son);
    }
    if (c === '^' || c === '_') {
      this.i++;
      const arg = this.arguman();
      const taban: Dugum = onceki.pop() ?? { k: 'yer' };
      // Büyük işleç (∑, ∫, lim) ve zaten betikli öğe betiği kendisi taşır; diğerleri betik düğümüne sarılır
      const b: Extract<Dugum, { k: 'betik' | 'buyuk' }> = taban.k === 'betik' || taban.k === 'buyuk' ? taban : { k: 'betik', taban };
      if (c === '^') b.ust = arg; else b.alt = arg;
      return b;
    }
    if (c === '\\') return this.komut();
    for (const [k, v] of KISAYOLLAR) if (s.startsWith(k, this.i)) { this.i += k.length; return sembol(v); }
    // Sayı: ondalık virgül ya da nokta rakamlar arasındaysa sayının parçasıdır
    const sayi = /^\d+(?:[.,]\d+)?/.exec(s.slice(this.i));
    if (sayi) { this.i += sayi[0].length; return { k: 'sembol', s: sayi[0].replace('.', ','), tur: 'sayi' }; }
    const kelime = /^[A-Za-zÇĞİÖŞÜçğıöşü]+/.exec(s.slice(this.i));
    if (kelime) {
      const w = kelime[0];
      // Hesap makinesi yazımı: sqrt( / kök( / abs( ; işlev adları ve Yunan harfi adları
      if (/^(sqrt|kök|kok)$/i.test(w) && s[this.i + w.length] === '(') {
        this.i += w.length + 1;
        const ic = this.parantezIci();
        return { k: 'kok', ic };
      }
      if (/^abs$/i.test(w) && s[this.i + w.length] === '(') {
        this.i += w.length + 1;
        return { k: 'ayrac', sol: '|', sag: '|', ic: this.parantezIci() };
      }
      if (FONKSIYONLAR.includes(w)) { this.i += w.length; return { k: 'sembol', s: w, tur: 'fonk' }; }
      if (w === 'lim') { this.i += 3; return { k: 'buyuk', s: 'lim', sinirAlti: true }; }
      if (w === 'pi') { this.i += 2; return { k: 'sembol', s: 'π', tur: 'harf' }; }
      if (w === 'inf' || w === 'sonsuz') { this.i += w.length; return sembol('∞'); }
      if (/^(alpha|beta|gamma|delta|theta|lambda|sigma|omega|phi|epsilon|rho|tau|psi)$/.test(w)) {
        this.i += w.length;
        return { k: 'sembol', s: SEMBOLLER[w], tur: 'harf' };
      }
      // Değişkenler tek tek harftir (italik, aralarında boşluk yok)
      this.i += 1;
      return { k: 'sembol', s: w[0], tur: 'harf' };
    }
    this.i++;
    if (c === '-') return sembol('−');
    if (c === '*') return sembol('·');
    if (c === "'") return { k: 'sembol', s: '′', tur: 'diger' };
    return sembol(c);
  }

  /** `(` sonrası eşleşen `)`a kadar olan satır (iç içe parantez sayılır) */
  parantezIci(): Dugum {
    let derinlik = 1;
    const bas = this.i;
    while (this.i < this.s.length) {
      if (this.s[this.i] === '(') derinlik++;
      else if (this.s[this.i] === ')' && --derinlik === 0) break;
      this.i++;
    }
    const son = this.i;
    const ic = new Ayristirici(this.s.slice(bas, son), this.ofset + bas).sira();
    if (this.s[this.i] === ')') this.i++;
    return this.grup(bas, ic, son);
  }

  komut(): Dugum | null {
    const s = this.s;
    this.i++;
    const ad = /^[A-Za-z]+/.exec(s.slice(this.i))?.[0];
    if (!ad) {
      const c = s[this.i++] ?? '';
      if (c === ',' ) return { k: 'bosluk', em: 0.17 };
      if (c === ';' || c === ':') return { k: 'bosluk', em: 0.28 };
      if (c === ' ') return { k: 'bosluk', em: 0.25 };
      if (c === '!') return { k: 'bosluk', em: -0.1 };
      if (c === '{' || c === '}' || c === '|' || c === '$' || c === '%' || c === '#' || c === '&' || c === '_') return sembol(c === '|' ? '∥' : c);
      if (c === '\\') return null;
      return sembol(c);
    }
    this.i += ad.length;
    switch (ad) {
      case 'frac': case 'dfrac': case 'tfrac': { const pay = this.arguman(); const payda = this.arguman(); return { k: 'kesir', pay, payda }; }
      case 'binom': { const pay = this.arguman(); const payda = this.arguman(); return { k: 'ayrac', sol: '(', sag: ')', ic: { k: 'kesir', pay, payda, cizgisiz: true } }; }
      case 'sqrt': {
        this.bosluklariAt();
        let derece: Dugum | undefined;
        if (s[this.i] === '[') {
          const bas = ++this.i;
          const d = this.sira(']');
          const son = this.i;
          if (s[this.i] === ']') this.i++;
          derece = this.grup(bas, d, son);
        }
        return { k: 'kok', ic: this.arguman(), derece };
      }
      case 'vec': case 'overrightarrow': return { k: 'ustIsaret', tur: 'vec', ic: this.arguman() };
      case 'overline': case 'bar': return { k: 'ustIsaret', tur: 'cizgi', ic: this.arguman() };
      case 'widehat': case 'hat': return { k: 'ustIsaret', tur: 'sapka', ic: this.arguman() };
      case 'overarc': case 'arc': case 'wideparen': return { k: 'ustIsaret', tur: 'yay', ic: this.arguman() };
      case 'sum': return { k: 'buyuk', s: '∑', sinirAlti: true };
      case 'prod': return { k: 'buyuk', s: '∏', sinirAlti: true };
      case 'int': return { k: 'buyuk', s: '∫', sinirAlti: false };
      case 'oint': return { k: 'buyuk', s: '∮', sinirAlti: false };
      case 'lim': return { k: 'buyuk', s: 'lim', sinirAlti: true };
      case 'text': case 'mathrm': case 'textrm': case 'operatorname': {
        this.bosluklariAt();
        if (s[this.i] !== '{') return { k: 'yer' };
        const son = s.indexOf('}', this.i);
        const metin = s.slice(this.i + 1, son < 0 ? s.length : son);
        this.i = son < 0 ? s.length : son + 1;
        return { k: 'sembol', s: metin, tur: ad === 'operatorname' ? 'fonk' : 'metin' };
      }
      case 'mathbb': {
        const arg = this.arguman();
        const h = arg.k === 'sembol' ? arg.s : arg.k === 'sira' && arg.ogeler[0]?.k === 'sembol' ? (arg.ogeler[0] as { s: string }).s : '';
        return { k: 'sembol', s: KUMELER[h] ?? h, tur: 'diger' };
      }
      case 'left': {
        this.bosluklariAt();
        const sol = this.ayracSimgesi();
        const bas = this.i;
        const ic = this.sira('right');
        const son = this.i;
        let sag = '';
        if (s.startsWith('\\right', this.i)) { this.i += 6; this.bosluklariAt(); sag = this.ayracSimgesi(); }
        return { k: 'ayrac', sol, sag, ic: this.grup(bas, ic, son) };
      }
      case 'quad': return { k: 'bosluk', em: 1 };
      case 'qquad': return { k: 'bosluk', em: 2 };
      default: {
        if (FONKSIYONLAR.includes(ad)) return { k: 'sembol', s: ad, tur: 'fonk' };
        const sm = SEMBOLLER[ad];
        if (sm) return /^[α-ωΑ-Ω]$/.test(sm) ? { k: 'sembol', s: sm, tur: 'harf' } : sembol(sm);
        return { k: 'sembol', s: `\\${ad}`, tur: 'metin' };
      }
    }
  }

  ayracSimgesi(): string {
    const s = this.s;
    if (s[this.i] === '\\') {
      const ad = /^\\([A-Za-z]+|\{|\}|\|)/.exec(s.slice(this.i));
      if (ad) {
        this.i += ad[0].length;
        return { '{': '{', '}': '}', '|': '‖', lbrace: '{', rbrace: '}', langle: '⟨', rangle: '⟩', lvert: '|', rvert: '|', vert: '|' }[ad[1]] ?? '';
      }
    }
    const c = s[this.i];
    if (c === '.') { this.i++; return ''; }
    if (c && '()[]|'.includes(c)) { this.i++; return c; }
    return '';
  }
}

function sembol(s: string): Dugum {
  if (ILISKILER.has(s)) return { k: 'sembol', s, tur: 'iliski' };
  if (IKILILER.has(s)) return { k: 'sembol', s, tur: 'ikili' };
  if (s === ',' || s === ';') return { k: 'sembol', s, tur: 'noktalama' };
  if ('([{'.includes(s)) return { k: 'sembol', s, tur: 'acilis' };
  if (')]}'.includes(s)) return { k: 'sembol', s, tur: 'kapanis' };
  return { k: 'sembol', s, tur: 'diger' };
}

/** Satırdaki eşleşen ( … ) ve [ … ] çiftleri ayraç düğümüne dönüşür: içerik yükseldikçe ayraç büyür */
function ayraclariEsle(ogeler: Dugum[]): Dugum[] {
  const out: Dugum[] = [];
  const yigin: { ac: string; konum: number }[] = [];
  for (const d of ogeler) {
    if (d.k === 'sembol' && d.tur === 'acilis' && d.s !== '{') {
      yigin.push({ ac: d.s, konum: out.length });
      out.push(d);
      continue;
    }
    if (d.k === 'sembol' && d.tur === 'kapanis' && d.s !== '}') {
      const ust = yigin[yigin.length - 1];
      if (ust && ((ust.ac === '(' && d.s === ')') || (ust.ac === '[' && d.s === ']'))) {
        yigin.pop();
        const ic = out.splice(ust.konum + 1);
        const acilis = out.pop();
        const icKaynak = acilis?.kaynak && d.kaynak ? { bas: acilis.kaynak.son, son: d.kaynak.bas } : undefined;
        const icDugum: Dugum = ic.length ? { k: 'sira', ogeler: kesirleriKur(ic) } : { k: 'yer' };
        if (icKaynak) Object.assign(icDugum, { kaynak: icKaynak, alan: true });
        out.push({ k: 'ayrac', sol: ust.ac, sag: d.s, ic: icDugum, ...(acilis?.kaynak && d.kaynak ? { kaynak: { bas: acilis.kaynak.bas, son: d.kaynak.son } } : {}) });
        continue;
      }
    }
    out.push(d);
  }
  return out;
}

/** a/b: bölü çizgisinin iki yanındaki öğeler (parantezliyse parantez düşer) kesir olur */
function kesirleriKur(ogeler: Dugum[]): Dugum[] {
  const out: Dugum[] = [];
  for (let i = 0; i < ogeler.length; i++) {
    const d = ogeler[i];
    if (d.k === 'sembol' && d.s === '/' && out.length && i + 1 < ogeler.length) {
      const sol = out[out.length - 1];
      const sag = ogeler[i + 1];
      const uygun = (x: Dugum) => !(x.k === 'sembol' && (x.tur === 'ikili' || x.tur === 'iliski' || x.tur === 'noktalama'));
      if (uygun(sol) && uygun(sag)) {
        const ac = (x: Dugum): Dugum => {
          const y = x.k === 'ayrac' && x.sol === '(' && x.sag === ')' ? x.ic : x;
          if (y.kaynak) y.alan = true;
          return y;
        };
        const pay = ac(sol), payda = ac(sag);
        out[out.length - 1] = { k: 'kesir', pay, payda, ...(sol.kaynak && sag.kaynak ? { kaynak: { bas: sol.kaynak.bas, son: sag.kaynak.son } } : {}) };
        i++;
        continue;
      }
    }
    out.push(d);
  }
  return out;
}

export function formulAyristir(metin: string): Dugum {
  return new Ayristirici(metin).sira();
}

// ---------------------------------------------------------------------------------------------------- dizgi

interface Kutu {
  /** genişlik, taban çizgisinin üstündeki yükseklik, altındaki derinlik (piksel) */
  w: number;
  h: number;
  d: number;
  ciz: (x: number, y: number, out: FormulOgesi[]) => void;
}

const UST = 0.74; // harf yükseklik oranı
const ALT = 0.24; // harf derinlik oranı
const EKSEN = 0.28; // kesir çizgisinin taban çizgisinden yüksekliği

interface Ortam {
  olc: Olcucu;
  kalin: boolean;
  /** Formülün, notun metni içindeki başlangıcı (alan aralıkları nota göre yazılır) */
  ofset?: number;
}

function yaziKutusu(s: string, boy: number, o: Ortam, italik = false, kalin = o.kalin): Kutu {
  const w = o.olc(s, boy, italik, kalin);
  return { w, h: boy * UST, d: boy * ALT, ciz: (x, y, out) => out.push({ t: 'yazi', x, y, s, boy, ...(italik ? { italik: true } : {}), ...(kalin ? { kalin: true } : {}) }) };
}

function bosKutu(w: number): Kutu {
  return { w, h: 0, d: 0, ciz: () => {} };
}

function yatay(kutular: Kutu[]): Kutu {
  const w = kutular.reduce((t, k) => t + k.w, 0);
  const h = Math.max(0, ...kutular.map((k) => k.h));
  const d = Math.max(0, ...kutular.map((k) => k.d));
  return { w, h, d, ciz: (x, y, out) => { let cx = x; for (const k of kutular) { k.ciz(cx, y, out); cx += k.w; } } };
}

function betikBoyu(boy: number) {
  return Math.max(8, boy * 0.7);
}

/** Düğümün kutusu; düzenlenebilir alansa çizime (görünmez) alan öğesi de eklenir */
function dizgi(d: Dugum, boy: number, o: Ortam): Kutu {
  const k = dugumDizgisi(d, boy, o);
  const kaynak = d.kaynak;
  if (!d.alan || !kaynak) return k;
  const ofset = o.ofset ?? 0;
  return {
    ...k,
    ciz: (x, y, out) => {
      out.push({ t: 'alan', x, y: y - k.h, w: Math.max(k.w, boy * 0.3), h: k.h + k.d, bas: kaynak.bas + ofset, son: kaynak.son + ofset, tur: 'kutu' });
      k.ciz(x, y, out);
    },
  };
}

function dugumDizgisi(d: Dugum, boy: number, o: Ortam): Kutu {
  switch (d.k) {
    case 'sira': return siraDizgisi(d.ogeler, boy, o);
    case 'yer': {
      const w = boy * 0.55, h = boy * 0.72;
      return { w: w + boy * 0.08, h, d: boy * 0.06, ciz: (x, y, out) => out.push({ t: 'yer', x: x + boy * 0.04, y: y - h, w, h: h + boy * 0.06 }) };
    }
    case 'bosluk': return bosKutu(d.em * boy);
    case 'sembol': {
      // MEB yazımı: değişkenler (küçük harf) italik; nokta ve şekil adları (büyük harf) dik
      if (d.tur === 'harf') return yaziKutusu(d.s, boy, o, /^[a-zçğıöşüα-ω]$/.test(d.s));
      return yaziKutusu(d.s, boy, o, false);
    }
    case 'kesir': {
      const kb = Math.max(9, boy * 0.86);
      const pay = dizgi(d.pay, kb, o), payda = dizgi(d.payda, kb, o);
      const t = d.cizgisiz ? 0 : Math.max(1, boy * 0.065);
      const bosluk = boy * (d.cizgisiz ? 0.1 : 0.16);
      const a = boy * EKSEN;
      const w = Math.max(pay.w, payda.w) + boy * 0.3;
      const payY = -(a + bosluk + t / 2 + pay.d);
      const paydaY = -a + bosluk + t / 2 + payda.h;
      return {
        w, h: -payY + pay.h, d: Math.max(boy * ALT, paydaY + payda.d),
        ciz: (x, y, out) => {
          pay.ciz(x + (w - pay.w) / 2, y + payY, out);
          payda.ciz(x + (w - payda.w) / 2, y + paydaY, out);
          if (t) out.push({ t: 'cizgi', x1: x + boy * 0.08, y1: y - a, x2: x + w - boy * 0.08, y2: y - a, k: t });
        },
      };
    }
    case 'kok': {
      const ic = dizgi(d.ic, boy, o);
      const t = Math.max(1, boy * 0.065);
      const ara = boy * 0.12;
      const derece = d.derece ? dizgi(d.derece, Math.max(7, boy * 0.55), o) : null;
      const ust = ic.h + ara + t / 2;
      const kancaG = boy * 0.62;
      const once = derece ? Math.max(0, derece.w - boy * 0.28) : 0;
      const w = once + kancaG + ic.w + boy * 0.14;
      const dIc = Math.max(ic.d, boy * 0.12);
      return {
        w, h: Math.max(ust + t / 2, derece ? boy * 0.42 + derece.h + derece.d : 0), d: dIc + boy * 0.04,
        ciz: (x, y, out) => {
          const x0 = x + once;
          const tepe = y - ust;
          const dip = y + dIc;
          out.push({
            t: 'yol', k: t,
            d: `M${x0 + boy * 0.02} ${y - boy * 0.3} L${x0 + boy * 0.14} ${y - boy * 0.36} L${x0 + boy * 0.32} ${dip} L${x0 + kancaG - boy * 0.04} ${tepe} L${x0 + kancaG + ic.w + boy * 0.1} ${tepe}`,
          });
          if (derece) derece.ciz(x0 + boy * 0.3 - derece.w, y - boy * 0.42 - derece.d, out);
          ic.ciz(x0 + kancaG, y, out);
        },
      };
    }
    case 'betik': {
      const taban = dizgi(d.taban, boy, o);
      const bb = betikBoyu(boy);
      const ust = d.ust ? dizgi(d.ust, bb, o) : null;
      const alt = d.alt ? dizgi(d.alt, bb, o) : null;
      const ustY = ust ? -Math.max(boy * 0.4, taban.h - bb * 0.42) : 0;
      let altY = alt ? Math.max(boy * 0.2, taban.d + bb * 0.1) : 0;
      if (ust && alt) altY = Math.max(altY, ustY + ust.d + boy * 0.12 + alt.h);
      const italikPay = d.taban.k === 'sembol' && d.taban.tur === 'harf' ? boy * 0.04 : 0;
      const bw = Math.max(ust ? ust.w + italikPay : 0, alt ? alt.w : 0);
      return {
        w: taban.w + bw + boy * 0.06,
        h: Math.max(taban.h, ust ? -ustY + ust.h : 0),
        d: Math.max(taban.d, alt ? altY + alt.d : 0),
        ciz: (x, y, out) => {
          taban.ciz(x, y, out);
          if (ust) ust.ciz(x + taban.w + italikPay, y + ustY, out);
          if (alt) alt.ciz(x + taban.w, y + altY, out);
        },
      };
    }
    case 'buyuk': {
      const bb = betikBoyu(boy);
      const ust = d.ust ? dizgi(d.ust, bb, o) : null;
      const alt = d.alt ? dizgi(d.alt, bb, o) : null;
      const a = boy * EKSEN;
      if (d.s === 'lim') {
        const g = yaziKutusu('lim', boy, o, false);
        const w = Math.max(g.w, alt ? alt.w : 0);
        const altY = alt ? g.d + boy * 0.08 + alt.h : 0;
        return {
          w: w + boy * 0.12, h: g.h, d: alt ? altY + alt.d : g.d,
          ciz: (x, y, out) => { g.ciz(x + (w - g.w) / 2, y, out); if (alt) alt.ciz(x + (w - alt.w) / 2, y + altY, out); },
        };
      }
      const integral = !d.sinirAlti;
      const gb = boy * (integral ? 1.7 : 1.45);
      const gw = o.olc(d.s, gb, integral, false);
      // Simge eksene ortalanır: yazı tipinde büyük işlecin gövdesi kabaca (0,05; 0,72)·boy arasındadır
      const gTaban = -a + gb * 0.36;
      const gh = -gTaban + gb * 0.76;
      const gd = gTaban + gb * (integral ? 0.22 : 0.04);
      if (integral) {
        const ustY = ust ? -gh + ust.h * 0.9 : 0;
        const altY = alt ? gd - alt.d * 0.4 : 0;
        const bw = Math.max(ust ? ust.w : 0, alt ? alt.w + boy * -0.1 : 0);
        return {
          w: gw + bw + boy * 0.12, h: Math.max(gh, ust ? -ustY + ust.h : 0), d: Math.max(gd, alt ? altY + alt.d : 0),
          ciz: (x, y, out) => {
            out.push({ t: 'yazi', x, y: y + gTaban, s: d.s, boy: gb, italik: true });
            if (ust) ust.ciz(x + gw + boy * 0.02, y + ustY, out);
            if (alt) alt.ciz(x + gw - boy * 0.2, y + altY, out);
          },
        };
      }
      const w = Math.max(gw, ust ? ust.w : 0, alt ? alt.w : 0);
      const ustY = ust ? -gh - boy * 0.08 - ust.d : 0;
      const altY = alt ? gd + boy * 0.08 + alt.h : 0;
      return {
        w: w + boy * 0.16, h: ust ? -ustY + ust.h : gh, d: alt ? altY + alt.d : gd,
        ciz: (x, y, out) => {
          out.push({ t: 'yazi', x: x + (w - gw) / 2, y: y + gTaban, s: d.s, boy: gb });
          if (ust) ust.ciz(x + (w - ust.w) / 2, y + ustY, out);
          if (alt) alt.ciz(x + (w - alt.w) / 2, y + altY, out);
        },
      };
    }
    case 'ustIsaret': {
      const ic = dizgi(d.ic, boy, o);
      const t = Math.max(1, boy * 0.06);
      const pay = boy * (d.tur === 'yay' || d.tur === 'sapka' ? 0.3 : d.tur === 'vec' ? 0.26 : 0.12);
      const ustY = -(ic.h + boy * 0.1);
      return {
        w: ic.w + boy * 0.06, h: ic.h + boy * 0.1 + pay, d: ic.d,
        ciz: (x, y, out) => {
          ic.ciz(x, y, out);
          const y0 = y + ustY;
          const x1 = x + boy * 0.04, x2 = x + ic.w + boy * 0.02;
          if (d.tur === 'cizgi') out.push({ t: 'cizgi', x1, y1: y0, x2, y2: y0, k: t });
          else if (d.tur === 'vec') {
            const yv = y0 - boy * 0.08;
            out.push({ t: 'cizgi', x1, y1: yv, x2, y2: yv, k: t });
            out.push({ t: 'yol', k: t, d: `M${x2 - boy * 0.18} ${yv - boy * 0.1} L${x2} ${yv} L${x2 - boy * 0.18} ${yv + boy * 0.1}` });
          } else if (d.tur === 'sapka') {
            out.push({ t: 'yol', k: t, d: `M${x1} ${y0} L${(x1 + x2) / 2} ${y0 - boy * 0.24} L${x2} ${y0}` });
          } else {
            out.push({ t: 'yol', k: t, d: `M${x1} ${y0} Q${(x1 + x2) / 2} ${y0 - boy * 0.42} ${x2} ${y0}` });
          }
        },
      };
    }
    case 'ayrac': {
      const ic = dizgi(d.ic, boy, o);
      const a = boy * EKSEN;
      const yari = Math.max(ic.h - a, ic.d + a, boy * 0.5) + boy * 0.06;
      const buyuk = yari > boy * 0.62;
      const t = Math.max(1, boy * 0.065);
      const ayracKutusu = (s: string, sol: boolean): Kutu => {
        if (!s) return bosKutu(boy * 0.05);
        if (!buyuk) return yaziKutusu(s, boy, o, false, false);
        const g = s === '|' || s === '‖' ? boy * 0.3 : boy * Math.min(0.5, 0.22 + yari / boy * 0.08);
        return {
          w: g + boy * 0.06, h: a + yari, d: yari - a,
          ciz: (x, y, out) => {
            const ust = y - a - yari, alt = y - a + yari, orta = y - a;
            const ic1 = sol ? x + g : x + boy * 0.06, dis = sol ? x + boy * 0.1 : x + g - boy * 0.04;
            if (s === '(' || s === ')') out.push({ t: 'yol', k: t, d: `M${ic1} ${ust} Q${dis - (sol ? g * 0.35 : -g * 0.35)} ${orta} ${ic1} ${alt}` });
            else if (s === '[' || s === ']') out.push({ t: 'yol', k: t, d: `M${ic1} ${ust} L${dis} ${ust} L${dis} ${alt} L${ic1} ${alt}` });
            else if (s === '|') out.push({ t: 'cizgi', x1: x + g / 2, y1: ust, x2: x + g / 2, y2: alt, k: t });
            else if (s === '‖') { out.push({ t: 'cizgi', x1: x + g * 0.35, y1: ust, x2: x + g * 0.35, y2: alt, k: t }); out.push({ t: 'cizgi', x1: x + g * 0.7, y1: ust, x2: x + g * 0.7, y2: alt, k: t }); }
            else if (s === '{' || s === '}') {
              const u = sol ? 1 : -1, xm = sol ? x + boy * 0.12 : x + g - boy * 0.06, xi = xm + u * g * 0.55;
              out.push({ t: 'yol', k: t, d: `M${xi} ${ust} Q${xm} ${ust} ${xm} ${ust + yari * 0.35} L${xm} ${orta - yari * 0.2} Q${xm} ${orta} ${xm - u * g * 0.4} ${orta} Q${xm} ${orta} ${xm} ${orta + yari * 0.2} L${xm} ${alt - yari * 0.35} Q${xm} ${alt} ${xi} ${alt}` });
            } else out.push({ t: 'yazi', x, y, s, boy });
          },
        };
      };
      return yatay([ayracKutusu(d.sol, true), ic, ayracKutusu(d.sag, false)]);
    }
  }
}

function siraDizgisi(ogeler: Dugum[], boy: number, o: Ortam): Kutu {
  const kutular: Kutu[] = [];
  const orta = boy * 0.24, ince = boy * 0.17;
  let onceki: Dugum | null = null;
  for (const d of ogeler) {
    const tur = d.k === 'sembol' ? d.tur : 'oge';
    const oncekiTur = onceki ? (onceki.k === 'sembol' ? onceki.tur : 'oge') : 'bas';
    // İkili işleç başta ya da işleç / açılıştan sonra tekli işaret sayılır (−3, (−x)): boşluk almaz
    const tekli = tur === 'ikili' && (oncekiTur === 'bas' || oncekiTur === 'ikili' || oncekiTur === 'iliski' || oncekiTur === 'acilis' || oncekiTur === 'noktalama');
    if ((tur === 'ikili' && !tekli) || tur === 'iliski') kutular.push(bosKutu(tur === 'iliski' ? orta * 1.15 : orta));
    else if (oncekiTur === 'fonk' && (tur === 'harf' || tur === 'sayi')) kutular.push(bosKutu(ince));
    kutular.push(dizgi(d, boy, o));
    if ((tur === 'ikili' && !tekli) || tur === 'iliski') kutular.push(bosKutu(tur === 'iliski' ? orta * 1.15 : orta));
    else if (tur === 'noktalama') kutular.push(bosKutu(ince));
    onceki = d;
  }
  if (!kutular.length) return { w: 0, h: boy * UST, d: boy * ALT, ciz: () => {} };
  const k = yatay(kutular);
  return { ...k, h: Math.max(k.h, boy * UST), d: Math.max(k.d, boy * ALT) };
}

// ---------------------------------------------------------------------------------------------------- not

/** Görsel satır: taban çizgisi y, üst/alt uzunluk ve notun metnindeki [bas, son] aralığı */
export interface NotSatiri {
  y: number;
  ust: number;
  alt: number;
  bas: number;
  son: number;
}

/** Notun düz yazısının biçimi; kalınlık verilmezse kalındır */
export interface NotBicimi {
  kalin?: boolean;
  egik?: boolean;
  altiCizili?: boolean;
  hiza?: 'sol' | 'orta' | 'sag';
  /** Hizalanan satırların dizildiği genişlik */
  genislik?: number;
}

export interface NotDizgisi {
  w: number;
  h: number;
  /** Öğeler (0, 0) sol üst köşeye göre */
  ogeler: FormulOgesi[];
  /** Görsel satırlar (paragraflar ve kaydırılmış satırlar), yukarıdan aşağı */
  satirlar: NotSatiri[];
}

/** Metin `$ … $` bölümlerine ayrılır; kapanmamış `$` düz yazıdır */
export function notParcalari(satir: string): { formul: boolean; s: string; bas: number }[] {
  const out: { formul: boolean; s: string; bas: number }[] = [];
  let i = 0;
  while (i < satir.length) {
    const bas = satir.indexOf('$', i);
    if (bas < 0) { out.push({ formul: false, s: satir.slice(i), bas: i }); break; }
    const son = satir.indexOf('$', bas + 1);
    if (son < 0) { out.push({ formul: false, s: satir.slice(i), bas: i }); break; }
    if (bas > i) out.push({ formul: false, s: satir.slice(i, bas), bas: i });
    out.push({ formul: true, s: satir.slice(bas + 1, son), bas: bas + 1 });
    i = son + 1;
  }
  return out.filter((p) => p.formul || p.s.length);
}

/** Not formül ya da birden çok satır içeriyor mu (değilse tuval eskisi gibi tek satır yazı çizer) */
export const zenginNotMu = (metin: string): boolean => metin.includes('\n') || notParcalari(metin).some((p) => p.formul);

/**
 * Notun dizgisi: paragraflar (\n) alt alta; her paragrafta düz yazı (kalın, sözcük sözcük) ve formüller (normal ağırlık,
 * biraz büyük, bölünmez) yan yana. `enGenislik` verilirse satır o genişliği aşınca sözcük sınırından alt satıra geçer
 * (TEGM, Aralık 2026: "yazı ekle genişliği ayarlanabilir olmalı, alt satıra yazı geçebilmeli"). Satır aralığı içeriğe
 * göre büyür (kesirli satır daha yüksektir). Her sözcük ve formül bir 'alan' öğesi de taşır: düzenleyici imleci ve
 * tıklamayı bunlarla yerleştirir. `bicim` düz yazıya uygulanır (formül matematik yazımıyla kalır); hiza, satırları
 * `bicim.genislik` (yoksa en uzun satır) içinde sola, ortaya ya da sağa dizer.
 */
export function notDizgisi(metin: string, boy: number, olc: Olcucu = yaklasikOlcucu, enGenislik = Infinity, bicim: NotBicimi = {}): NotDizgisi {
  const kalin = bicim.kalin !== false, egik = !!bicim.egik;
  type Parca = { kutu: Kutu; bas: number; son: number; tur: 'formul' | 'metin'; dolu: number };
  type Gorsel = { parcalar: { p: Parca; x: number }[]; w: number; h: number; d: number; bas: number; son: number };
  const gorseller: Gorsel[] = [];
  let paragrafBasi = 0;
  for (const paragraf of metin.split('\n')) {
    const bas0 = paragrafBasi;
    paragrafBasi += paragraf.length + 1;
    const parcalar: Parca[] = [];
    for (const p of notParcalari(paragraf)) {
      const ofset = bas0 + p.bas;
      if (p.formul) {
        const kutu = dizgi(formulAyristir(p.s), boy * 1.08, { olc, kalin: false, ofset });
        parcalar.push({ kutu, bas: ofset, son: ofset + p.s.length, tur: 'formul', dolu: kutu.w });
        continue;
      }
      // Düz yazı sözcük sözcük (sondaki boşluk sözcüğe aittir; satır sonunda taşsa da sayılmaz)
      for (const m of p.s.matchAll(/\S+\s*|\s+/g)) {
        const parca = m[0];
        const b = ofset + (m.index ?? 0);
        const kutu = yaziKutusu(parca, boy, { olc, kalin }, egik);
        const dolu = /\s$/.test(parca) ? olc(parca.trimEnd(), boy, egik, kalin) : kutu.w;
        parcalar.push({ kutu, bas: b, son: b + parca.length, tur: 'metin', dolu });
      }
    }
    const yeni = (b: number): Gorsel => ({ parcalar: [], w: 0, h: boy * UST, d: boy * ALT, bas: b, son: b });
    let g = yeni(bas0);
    for (const p of parcalar) {
      if (g.parcalar.length && g.w + p.dolu > enGenislik) {
        gorseller.push(g);
        g = yeni(p.bas);
      }
      g.parcalar.push({ p, x: g.w });
      g.w += p.kutu.w;
      g.h = Math.max(g.h, p.kutu.h);
      g.d = Math.max(g.d, p.kutu.d);
      g.son = p.son;
    }
    if (!parcalar.length) g.son = bas0 + paragraf.length;
    gorseller.push(g);
  }
  const ogeler: FormulOgesi[] = [];
  const satirlar: NotSatiri[] = [];
  let y = 0;
  const enler = gorseller.map((g) => Math.max(0, ...g.parcalar.map(({ p, x }) => x + p.dolu)));
  const w = Math.max(0, ...enler);
  const kaydir = bicim.hiza === 'orta' ? 0.5 : bicim.hiza === 'sag' ? 1 : 0;
  gorseller.forEach((g, i) => {
    const dx = kaydir * (Math.max(w, bicim.genislik ?? 0) - enler[i]);
    y += g.h + (i ? boy * 0.3 : 0);
    if (!g.parcalar.length) ogeler.push({ t: 'alan', x: dx, y: y - g.h, w: 0, h: g.h + g.d, bas: g.bas, son: g.son, tur: 'metin' });
    for (const [sira, { p, x: px }] of g.parcalar.entries()) {
      const x = px + dx;
      // Bütün formül ve düz yazı sözcüğü de düzenlenebilir alandır (iç parçalar onların üstünde, daha küçük alanlar)
      ogeler.push({ t: 'alan', x, y: y - p.kutu.h, w: p.kutu.w, h: p.kutu.h + p.kutu.d, bas: p.bas, son: p.son, tur: p.tur });
      if (p.tur === 'metin' && bicim.altiCizili) {
        // Satır sonundaki boşluğun altı çizilmez
        const s = metin.slice(p.bas, p.son);
        ogeler.push({ t: 'yazi', x, y, s: sira === g.parcalar.length - 1 ? s.trimEnd() : s, boy, altiCizili: true, ...(egik ? { italik: true } : {}), ...(kalin ? { kalin: true } : {}) });
      } else p.kutu.ciz(x, y, ogeler);
    }
    satirlar.push({ y, ust: g.h, alt: g.d, bas: g.bas, son: g.son });
    y += g.d;
  });
  return { w, h: y, ogeler, satirlar };
}

type MetinAlani = Extract<FormulOgesi, { t: 'alan' }>;
const ustAlanlar = (d: NotDizgisi) => d.ogeler.filter((o): o is MetinAlani => o.t === 'alan' && o.tur !== 'kutu');

/** İmlecin (metindeki konum) satırı: konumu içeren ilk satır; sınırdaysa sonraki satırın başı değil öncekinin sonu */
function imlecSatiri(d: NotDizgisi, i: number): NotSatiri {
  return d.satirlar.find((s) => s.bas <= i && i <= s.son) ?? d.satirlar[d.satirlar.length - 1];
}

/**
 * İmlecin çizileceği yer (dizgi koordinatı): düz yazıda harf arası, formülün önü ya da arkası. Formülün içindeki konum
 * formülün arkasına çizilir (formül bir bütündür; parçaları tıklanarak düzenlenir).
 */
export function imlecYeri(d: NotDizgisi, metin: string, i: number, boy: number, olc: Olcucu = yaklasikOlcucu): { x: number; y: number; h: number } {
  const satir = imlecSatiri(d, i);
  const ust = { y: satir.y - satir.ust, h: satir.ust + satir.alt };
  const alanlar = ustAlanlar(d).filter((a) => a.bas >= satir.bas && a.son <= satir.son && !(a.tur === 'metin' && a.bas === a.son && a.w === 0 && satir.son > satir.bas));
  for (const a of alanlar) {
    if (a.tur === 'metin' && a.bas <= i && i <= a.son) return { x: a.x + (i > a.bas ? olc(metin.slice(a.bas, i), boy, false, true) : 0), ...ust };
    if (a.tur === 'formul') {
      if (i === a.bas - 1) return { x: a.x, ...ust };
      if (i >= a.bas && i <= a.son + 1) return { x: a.x + a.w, ...ust };
    }
  }
  const son = alanlar[alanlar.length - 1];
  return { x: son && i > son.son ? son.x + son.w : 0, ...ust };
}

/** Tıklanan noktaya (dizgi koordinatı) en yakın imleç konumu */
export function noktadanImlec(d: NotDizgisi, metin: string, x: number, y: number, boy: number, olc: Olcucu = yaklasikOlcucu): number {
  if (!d.satirlar.length) return 0;
  const satir = d.satirlar.reduce((en, s) => (Math.abs(y - (s.y - (s.ust - s.alt) / 2)) < Math.abs(y - (en.y - (en.ust - en.alt) / 2)) ? s : en));
  const alanlar = ustAlanlar(d).filter((a) => a.bas >= satir.bas && a.son <= satir.son && a.w > 0);
  if (!alanlar.length) return satir.bas;
  if (x <= alanlar[0].x) return alanlar[0].tur === 'formul' ? alanlar[0].bas - 1 : alanlar[0].bas;
  for (const a of alanlar) {
    if (x > a.x + a.w) continue;
    if (a.tur === 'formul') return x < a.x + a.w / 2 ? a.bas - 1 : a.son + 1;
    let enIyi = a.bas;
    let fark = Infinity;
    for (let k = a.bas; k <= a.son; k++) {
      const kx = a.x + (k > a.bas ? olc(metin.slice(a.bas, k), boy, false, true) : 0);
      if (Math.abs(kx - x) < fark) { fark = Math.abs(kx - x); enIyi = k; }
    }
    // Sözcüğün sondaki boşluğunun arkası bir sonraki satırın başıdır; satır sonunda imleç boşluktan önce kalır
    return enIyi === a.son && a.son === satir.son && satir.son < metin.length && metin[a.son - 1] === ' ' && metin[a.son] !== '\n' ? a.son - 1 : enIyi;
  }
  const son = alanlar[alanlar.length - 1];
  return son.tur === 'formul' ? son.son + 1 : satir.son;
}

/** Yukarı / aşağı ok: aynı yatay konumda bir önceki / sonraki görsel satır */
export function dikeyImlec(d: NotDizgisi, metin: string, i: number, yon: -1 | 1, boy: number, olc: Olcucu = yaklasikOlcucu): number {
  const satir = imlecSatiri(d, i);
  const sira = d.satirlar.indexOf(satir);
  const hedef = d.satirlar[sira + yon];
  if (!hedef) return yon < 0 ? 0 : metin.length;
  const { x } = imlecYeri(d, metin, i, boy, olc);
  return noktadanImlec(d, metin, x, hedef.y - (hedef.ust - hedef.alt) / 2, boy, olc);
}

/** Ekran okuyucu ve nesne listesi için okunur düz metin: $ işaretleri ve komutlar sadeleşir */
export function notDuzMetni(metin: string): string {
  return metin
    .replace(/\$/g, '')
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
    .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
    .replace(/\\([A-Za-z]+)/g, (_, ad: string) => SEMBOLLER[ad] ?? ad)
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
