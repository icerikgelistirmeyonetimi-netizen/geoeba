import type { FunctionObject, MathObject, SliderObject, TextObject } from '@/types/math';
import { fonksiyonAdiYazimi, fonksiyonEtiketiYazimi, ifadeYazimi } from '@/math/fonksiyonYazimi';
import { notDuzMetni, notParcalari } from '@/math/formulDizgisi';
import { functionNameOf } from '@/math/functionNames';
import { degerliFonksiyon } from '@/math/degerliYazim';

/**
 * NESNELER LİSTESİ VE BAĞLAMLAR KARTI: nesnenin görünen adı ve türü (alan uzmanı, atölye 4. tur).
 *   [161] uzun adlar simgelerin altına taşmasın (Toolbar: üç noktayla kısaltma) ve aynı adı taşıyan nesneler
 *         ayırt edilsin: listede ikinci, üçüncü … aynı ad "(2)", "(3)" ekiyle gösterilir (nesnenin adı değişmez).
 *   [162] tür etiketi Türkçe ("function" değil "fonksiyon").
 */

export const NESNE_TURU_ADLARI: Readonly<Record<MathObject['type'], string>> = {
  point: 'nokta',
  segment: 'doğru parçası',
  line: 'doğru',
  ray: 'ışın',
  circle: 'çember',
  ellipse: 'elips',
  arc: 'yay',
  sector: 'daire dilimi',
  angle: 'açı',
  polygon: 'çokgen',
  function: 'fonksiyon',
  slider: 'sürgü',
  fraction: 'kesir modeli',
  pen: 'serbest çizim',
  text: 'yazı',
  image: 'görsel',
  checkbox: 'işaret kutusu',
  button: 'düğme',
  input_box: 'girdi kutusu',
  measurement: 'ölçüm',
  curve: 'parametrik eğri',
};

/** Türkçe tür adı (küçük harf): üç köşeli çokgen "üçgen", dört köşeli "dörtgen". */
export function nesneTuruAdi(obj: Pick<MathObject, 'type'> & { pointIds?: readonly string[] }): string {
  if (obj.type === 'polygon' && obj.pointIds) {
    if (obj.pointIds.length === 3) return 'üçgen';
    if (obj.pointIds.length === 4) return 'dörtgen';
  }
  return NESNE_TURU_ADLARI[obj.type] ?? 'nesne';
}

const buyukHarfle = (s: string) => (s ? s.charAt(0).toLocaleUpperCase('tr') + s.slice(1) : s);

/**
 * Listede ve Bağlamlar kartında görünen ad: fonksiyonda okunur denklem, notta notun okunur metni (ham "$\overline{45}$"
 * değil "4̅5̅"; kullanıcı, Aralık 2026), etiketi olmayan nesnede Türkçe tür adı. `kapsam` verilirse (surguKapsami)
 * fonksiyonun denklemi sürgülerin şimdiki değerleriyle yazılır.
 */
export function nesneGorunenAdi(obj: MathObject, kapsam: Record<string, number> = {}): string {
  if (obj.type === 'function') return fonksiyonEtiketiYazimi(degerliFonksiyon(obj as FunctionObject, kapsam));
  if (obj.type === 'text') {
    const okunur = notListeMetni((obj as TextObject).text ?? '');
    if (okunur) return okunur;
  }
  return obj.label || buyukHarfle(nesneTuruAdi(obj as MathObject & { pointIds?: string[] }));
}

// ------------------------------------------------------------------------------------------- notun okunur metni

const UST_KARAKTER: Readonly<Record<string, string>> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', n: 'ⁿ', i: 'ⁱ', x: 'ˣ', '°': '°', '′': '′',
};
const ALT_KARAKTER: Readonly<Record<string, string>> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎', a: 'ₐ', e: 'ₑ', o: 'ₒ', x: 'ₓ', h: 'ₕ', k: 'ₖ',
  l: 'ₗ', m: 'ₘ', n: 'ₙ', p: 'ₚ', s: 'ₛ', t: 'ₜ', i: 'ᵢ', j: 'ⱼ', r: 'ᵣ', u: 'ᵤ', v: 'ᵥ',
};
const KUME_HARFI: Readonly<Record<string, string>> = { R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ' };
/** notDuzMetni'nin tanımadığı büyük işlemler */
const BUYUK_ISLEM: Readonly<Record<string, string>> = { sum: 'Σ', prod: 'Π', int: '∫', oint: '∮' };
const YUNAN_HARFI = /^(?:alpha|beta|gamma|delta|(?:var)?epsilon|zeta|eta|(?:var)?theta|iota|kappa|lambda|mu|nu|xi|pi|rho|sigma|tau|(?:var)?phi|chi|psi|omega|Gamma|Delta|Theta|Lambda|Pi|Sigma|Phi|Psi|Omega)$/;
const KISA_YAZIMLAR: [RegExp, string][] = [[/<=>/g, '⇔'], [/<=/g, '≤'], [/>=/g, '≥'], [/!=/g, '≠'], [/=>/g, '⇒'], [/->/g, '→'], [/\+-/g, '±']];

/** `{…}` grubunun içi ya da tek karakter / tek komut (`\circ`); [içerik, sonraki konum] */
function arguman(s: string, i: number): [string, number] {
  while (s[i] === ' ') i++;
  if (s[i] === '{') {
    let derinlik = 0;
    for (let j = i; j < s.length; j++) {
      if (s[j] === '\\') { j++; continue; }
      if (s[j] === '{') derinlik++;
      else if (s[j] === '}' && --derinlik === 0) return [s.slice(i + 1, j), j + 1];
    }
    return [s.slice(i + 1), s.length];
  }
  if (s[i] === '\\') {
    const m = /^\\([A-Za-z]+|.)/.exec(s.slice(i));
    if (m) return [m[0], i + m[0].length];
  }
  return [s[i] ?? '', Math.min(s.length, i + 1)];
}

/** Kesirde ayraçsız yazılabilen tek parça: işlem ve boşluk yok (3, x, 2,5, √3, x²) */
const atomMu = (s: string) => s.length > 0 && !/[\s+\-−·×÷/=<>≤≥±:()]/.test(s);
const harfler = (s: string) => Array.from(s);
function ustYazi(s: string): string {
  if (s === '∘' || s === '\\circ') return '°';
  const h = harfler(s);
  if (h.length && h.every((c) => UST_KARAKTER[c])) return h.map((c) => UST_KARAKTER[c]).join('');
  return h.length === 1 ? `^${s}` : `^(${s})`;
}
function altYazi(s: string): string {
  const h = harfler(s);
  if (h.length && h.every((c) => ALT_KARAKTER[c])) return h.map((c) => ALT_KARAKTER[c]).join('');
  return h.length === 1 ? `_${s}` : `_(${s})`;
}
/** Harfin üstüne birleşen işaret: çizgi her harfe, şapka (ABC → AB̂C) ortadakine, yay iki harfin arasına */
function ustIsaret(s: string, tur: 'cizgi' | 'sapka' | 'yay' | 'vektor'): string {
  const h = harfler(s);
  if (!h.length) return s;
  if (tur === 'cizgi') return h.map((c) => (/\s/.test(c) ? c : `${c}̅`)).join('');
  if (tur === 'vektor') return `${s}⃗`;
  if (tur === 'yay') return h.length >= 2 ? `${h[0]}͡${h.slice(1).join('')}` : `⌒${s}`;
  const i = h.length === 3 ? 1 : h.length - 1;
  h[i] = `${h[i]}̂`;
  return h.join('');
}

/** Formül bölümünün (iki `$` arası) okunur tek satırlık yazımı: \frac{3}{4} → 3/4, x^{2} → x², \overline{AB} → A̅B̅ */
function formulDuzMetni(s: string): string {
  let out = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '\\') {
      const m = /^\\([A-Za-z]+)/.exec(s.slice(i));
      if (!m) {
        // "\," "\;" boşluk, "\{" ayraç
        const sonraki = s[i + 1] ?? '';
        out += /[,;:! ]/.test(sonraki) ? ' ' : sonraki;
        i += 2;
        continue;
      }
      const ad = m[1];
      i += m[0].length;
      // Harf gibi okunan sembolden sonraki boşluk LaTeX'te yalnız ayraçtır: 2\pi r → 2πr
      if (YUNAN_HARFI.test(ad) && s[i] === ' ' && /[\p{L}\p{N}]/u.test(s[i + 1] ?? '')) i += 1;
      const al = (): string => {
        const [a, j] = arguman(s, i);
        i = j;
        return a;
      };
      switch (ad) {
        case 'frac': case 'dfrac': case 'tfrac': {
          const pay = formulDuzMetni(al());
          const payda = formulDuzMetni(al());
          const ayrac = (t: string) => (atomMu(t) ? t : `(${t})`);
          out += `${ayrac(pay)}/${ayrac(payda)}`;
          break;
        }
        case 'sqrt': {
          let derece = '';
          if (s[i] === '[') {
            const j = s.indexOf(']', i);
            derece = j > i ? formulDuzMetni(s.slice(i + 1, j)) : '';
            i = j > i ? j + 1 : i + 1;
          }
          const ic = formulDuzMetni(al());
          const kok = !derece || derece === '2' ? '√' : derece === '3' ? '∛' : derece === '4' ? '∜' : `${ustYazi(derece)}√`;
          out += atomMu(ic) ? `${kok}${ic}` : `${kok}(${ic})`;
          break;
        }
        case 'overline': case 'bar': out += ustIsaret(formulDuzMetni(al()), 'cizgi'); break;
        case 'vec': case 'overrightarrow': out += ustIsaret(formulDuzMetni(al()), 'vektor'); break;
        case 'widehat': case 'hat': out += ustIsaret(formulDuzMetni(al()), 'sapka'); break;
        case 'overarc': case 'arc': case 'wideparen': out += ustIsaret(formulDuzMetni(al()), 'yay'); break;
        case 'text': case 'textrm': case 'mbox': out += al(); break;
        case 'mathrm': case 'operatorname': case 'mathbf': case 'mathit': case 'boldsymbol': out += formulDuzMetni(al()); break;
        case 'mathbb': { const a = al(); out += KUME_HARFI[a] ?? a; break; }
        case 'binom': { const n = formulDuzMetni(al()); const r = formulDuzMetni(al()); out += `C(${n}, ${r})`; break; }
        case 'left': case 'right': {
          // \left( … \right): ayraç olduğu gibi; \left. görünmez; \left\{ → {
          if (s[i] === '\\') { out += s[i + 1] ?? ''; i += 2; } else { if (s[i] !== '.') out += s[i] ?? ''; i += 1; }
          break;
        }
        default:
          // Sembolleri (\alpha, \leq, \pi …) notDuzMetni çevirir; "{}" komutu sonraki harften ayırır (2\pi r → 2πr)
          out += BUYUK_ISLEM[ad] ?? `\\${ad}{}`;
      }
      continue;
    }
    if (c === '^' || c === '_') {
      const [a, j] = arguman(s, i + 1);
      i = j;
      const ic = a === '\\circ' ? '∘' : formulDuzMetni(a);
      out += c === '^' ? ustYazi(ic) : altYazi(ic);
      continue;
    }
    if (c === '{') {
      const [a, j] = arguman(s, i);
      i = j;
      out += formulDuzMetni(a);
      continue;
    }
    out += c === '*' ? '·' : c;
    i++;
  }
  // Hesap makinesi yazımı: sqrt(x), kök(x) → √(x); <= → ≤ …
  out = out.replace(/\b(?:sqrt|kök)\(/g, '√(');
  for (const [re, yerine] of KISA_YAZIMLAR) out = out.replace(re, yerine);
  return out;
}

/**
 * Notun Nesneler listesindeki okunur metni (kullanıcı, Aralık 2026: liste ham "$\overline{45}$ $\…" gösteriyordu):
 * formül bölümleri tek satır düz yazıya çevrilir (kesir a/b, üs ², kök √, üst çizgi 4̅5̅), satırlar boşlukla birleşir.
 * Tanınmayan komutlar notDuzMetni'nin sembol tablosundan geçer.
 */
export function notListeMetni(metin: string): string {
  // Kapanmamış "$" düz yazıdır (notParcalari): notDuzMetni onu silmesin diye geçici olarak başka bir karakterle korunur
  const satirlar = metin.split(/\r?\n/).map((satir) =>
    notParcalari(satir).map((p) => (p.formul ? formulDuzMetni(p.s) : p.s.replace(/\$/g, '＄'))).join('')
  );
  return notDuzMetni(satirlar.join(' ')).replace(/＄/g, '$').replace(/\s+/g, ' ').trim();
}

// ------------------------------------------------------------------------------------------- satır davranışı

/**
 * Kendi düzenleme penceresi olan türler: satıra çift tıklanınca (ya da adına / formülüne tıklanınca) pencere doğrudan
 * açılır (kullanıcı, Aralık 2026: "editör gerekenlerde direkt modal açılmalı"). Not → not penceresi, fonksiyon →
 * fonksiyon penceresi, kaydırıcı → Kaydırıcı Ayarları (Canvas, 'geoeba:nesneyi-duzenle' olayı).
 */
export const DUZENLEYICILI_TURLER: ReadonlySet<MathObject['type']> = new Set(['text', 'function', 'slider']);
export const duzenleyiciVarMi = (obj: Pick<MathObject, 'type'>): boolean => DUZENLEYICILI_TURLER.has(obj.type);

/** Ad listede yerinde değiştirilebilir mi? Notun "adı" metnidir: not penceresinde değişir. */
export const adDuzenlenebilirMi = (obj: Pick<MathObject, 'type'>): boolean => obj.type !== 'text';

/** Yerinde ad kutusunun ilk yazısı: fonksiyonda yalnız ad ("f"), kaydırıcıda değişken adı ("a"), ötekilerde etiket. */
export function adTaslagi(obj: MathObject): string {
  if (obj.type === 'function') return functionNameOf(obj as FunctionObject) ?? '';
  if (obj.type === 'slider') return (obj as SliderObject).variableName ?? obj.label ?? '';
  return obj.label ?? '';
}

/**
 * Aynı görünen adı taşıyan nesnelere ayırt edici ek: ilki olduğu gibi, sonrakiler "(2)", "(3)" … (sıra listedeki
 * sırayla aynı). Yalnız görünümdür; nesnenin etiketi ve komutlarda kullanılan adı değişmez.
 */
export function ayirtEdiciAdlar(objects: readonly MathObject[], adi: (o: MathObject) => string = (o) => nesneGorunenAdi(o)): Map<string, string> {
  const sayac = new Map<string, number>();
  const sonuc = new Map<string, string>();
  for (const o of objects) {
    const ad = adi(o);
    const n = (sayac.get(ad) ?? 0) + 1;
    sayac.set(ad, n);
    sonuc.set(o.id, n === 1 ? ad : `${ad} (${n})`);
  }
  return sonuc;
}

/**
 * Fonksiyon satırının listedeki yazımı: adlı fonksiyon "f(x)" + "= 2x + 1" (iki nokta yok, okunuşu f(x) = 2x + 1);
 * "y = …" etiketli "y" + "= …"; özel adlı ("Kâr grafiği") ad + ":" + "y = x² − 4". `kapsam` (surguKapsami) verilirse
 * ifade sürgülerin şimdiki değerleriyle yazılır: a = 2 iken "ax² + b" → "2x² + …".
 */
export function fonksiyonSatiri(fn: FunctionObject, kapsam: Record<string, number> = {}): { ad: string; ozet: string; ayirac: boolean } {
  const ifade = ifadeYazimi(degerliFonksiyon(fn, kapsam).expression);
  const adli = fonksiyonAdiYazimi(fn);
  if (adli) return { ad: adli, ozet: `= ${ifade}`, ayirac: false };
  const etiket = (fn.label ?? '').trim();
  if (!etiket || /^\s*y\s*=/i.test(etiket)) return { ad: 'y', ozet: `= ${ifade}`, ayirac: false };
  return { ad: etiket, ozet: `y = ${ifade}`, ayirac: true };
}
