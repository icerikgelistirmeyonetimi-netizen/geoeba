import type { KademeDuzeyi } from './kademeDuzeyleri';

/**
 * FONKSİYON PENCERESİNİN HIZLI ŞABLONLARI. Bütün şablonlar aynı biçimdedir: fonksiyonun adı ve parametreli genel biçimi
 * ("Doğrusal", ax + b); her parametre kendiliğinden sürgü olur (TEGM, 2 Aralık 2026: "kimisi parametre kimisi tek bir
 * fonksiyon şeklinde görünüyor"; "parabol" sözcüğü Maarif Modeli'nde kullanılmadığı için yazılmaz).
 *
 * TEGM ortaokul raporu doğrultusunda ortaokulda yalnız doğrusal fonksiyon sunulur. Süzgeç YALNIZ ortaokulda uygulanır;
 * lise, ilkokul ve "Tüm araçlar" bütün şablonları görür (kademe kuralı). Elle yazılan ifade süzülmez: ortaokulda da
 * sin(x) yazılabilir, yalnız hazır düğmesi sunulmaz.
 */
export type SablonObegi = 'temel' | 'ustel' | 'trigonometrik' | 'ters';

/** Şablonun açtığı sürgünün ayarı; verilmeyen alan varsayılandır (−5 … 5, adım 1, değer 1) */
export interface SablonSurgusu { value: number; min?: number; max?: number; step?: number }

export interface FonksiyonSablonu {
  kimlik:
    | 'dogrusal' | 'egimli' | 'karesel' | 'mutlak' | 'karekok' | 'rasyonel' | 'polinom'
    | 'ustel' | 'logaritma'
    | 'sinus' | 'kosinus' | 'tanjant' | 'kotanjant' | 'derece'
    | 'arcsin' | 'arccos' | 'arctan' | 'arccot';
  obek: SablonObegi;
  /** Fonksiyonun adı ("Karesel") */
  ad: string;
  /** Genel biçimin okul yazımı ("ax² + bx + c") */
  yazim: string;
  expr: string;
  /** Yeni açılan sürgülerin başlangıcı: grafik öteleme olmadan, fonksiyonun yalın hâliyle başlar */
  surguler?: Readonly<Record<string, SablonSurgusu>>;
}

/** Öteleme (r, k) sürgüleri 0'dan başlar: a|x − r| + k önce |x| olarak görünür */
const OTELEME = { r: { value: 0 }, k: { value: 0 } } as const;
const TRIG = { c: { value: 0 }, d: { value: 0 } } as const;

export const FONKSIYON_SABLONLARI: readonly FonksiyonSablonu[] = [
  { kimlik: 'dogrusal', obek: 'temel', ad: 'Doğrusal', yazim: 'ax + b', expr: 'a*x + b' },
  { kimlik: 'egimli', obek: 'temel', ad: 'Eğim ve kesen', yazim: 'mx + n', expr: 'm*x + n' },
  { kimlik: 'karesel', obek: 'temel', ad: 'Karesel', yazim: 'ax² + bx + c', expr: 'a*x^2 + b*x + c' },
  { kimlik: 'mutlak', obek: 'temel', ad: 'Mutlak değer', yazim: 'a|x − r| + k', expr: 'a*abs(x - r) + k', surguler: OTELEME },
  { kimlik: 'karekok', obek: 'temel', ad: 'Karekök', yazim: 'a√(x − r) + k', expr: 'a*sqrt(x - r) + k', surguler: OTELEME },
  { kimlik: 'rasyonel', obek: 'temel', ad: 'Rasyonel', yazim: 'a/(x − r) + k', expr: 'a/(x - r) + k', surguler: OTELEME },
  { kimlik: 'polinom', obek: 'temel', ad: 'Polinom', yazim: 'ax³ + bx² + cx + d', expr: 'a*x^3 + b*x^2 + c*x + d' },
  // Taban 1 ve altında grafik sabit ya da tanımsız olur: sürgü 0,5'ten başlar
  { kimlik: 'ustel', obek: 'ustel', ad: 'Üstel', yazim: 'a·bˣ + k', expr: 'a*b^x + k', surguler: { b: { value: 2, min: 0.5, max: 5, step: 0.5 }, k: { value: 0 } } },
  { kimlik: 'logaritma', obek: 'ustel', ad: 'Logaritmik', yazim: 'a·log₂(x − r) + k', expr: 'a*log_2(x - r) + k', surguler: OTELEME },
  { kimlik: 'sinus', obek: 'trigonometrik', ad: 'Sinüs', yazim: 'a·sin(bx + c) + d', expr: 'a*sin(b*x + c) + d', surguler: TRIG },
  { kimlik: 'kosinus', obek: 'trigonometrik', ad: 'Cosinüs', yazim: 'a·cos(bx + c) + d', expr: 'a*cos(b*x + c) + d', surguler: TRIG },
  { kimlik: 'tanjant', obek: 'trigonometrik', ad: 'Tanjant', yazim: 'a·tan(bx + c) + d', expr: 'a*tan(b*x + c) + d', surguler: TRIG },
  { kimlik: 'kotanjant', obek: 'trigonometrik', ad: 'Cotanjant', yazim: 'a·cot(bx + c) + d', expr: 'a*cot(b*x + c) + d', surguler: TRIG },
  { kimlik: 'derece', obek: 'trigonometrik', ad: 'Sinüs (derece)', yazim: 'a·sind(bx + c) + d', expr: 'a*sind(b*x + c) + d', surguler: TRIG },
  { kimlik: 'arcsin', obek: 'ters', ad: 'Arcsinüs', yazim: 'a·arcsin(bx + c) + d', expr: 'a*arcsin(b*x + c) + d', surguler: TRIG },
  { kimlik: 'arccos', obek: 'ters', ad: 'Arccosinüs', yazim: 'a·arccos(bx + c) + d', expr: 'a*arccos(b*x + c) + d', surguler: TRIG },
  { kimlik: 'arctan', obek: 'ters', ad: 'Arctanjant', yazim: 'a·arctan(bx + c) + d', expr: 'a*arctan(b*x + c) + d', surguler: TRIG },
  { kimlik: 'arccot', obek: 'ters', ad: 'Arccotanjant', yazim: 'a·arccot(bx + c) + d', expr: 'a*arccot(b*x + c) + d', surguler: TRIG },
];

const OBEK_ADLARI: Readonly<Record<SablonObegi, string>> = {
  temel: 'Cebirsel',
  ustel: 'Üstel ve logaritmik',
  trigonometrik: 'Trigonometrik',
  ters: 'Ters trigonometrik',
};

/** Ortaokulda sunulan şablonlar (uzmanın listesi). */
export const ORTAOKUL_SABLONLARI: readonly FonksiyonSablonu['kimlik'][] = ['dogrusal', 'egimli'];

export function fonksiyonSablonlari(duzey: KademeDuzeyi): readonly FonksiyonSablonu[] {
  if (duzey !== 'ortaokul') return FONKSIYON_SABLONLARI;
  return FONKSIYON_SABLONLARI.filter((s) => ORTAOKUL_SABLONLARI.includes(s.kimlik));
}

/** Şablonlar öbek öbek, pencerede görünen sırayla; boş öbek yazılmaz. */
export function sablonObekleri(sablonlar: readonly FonksiyonSablonu[]): { obek: SablonObegi; ad: string; sablonlar: FonksiyonSablonu[] }[] {
  return (Object.keys(OBEK_ADLARI) as SablonObegi[])
    .map((obek) => ({ obek, ad: OBEK_ADLARI[obek], sablonlar: sablonlar.filter((s) => s.obek === obek) }))
    .filter((o) => o.sablonlar.length > 0);
}

/** Pencerenin ipucu satırında trigonometri (sin radyan, sind derece) anlatılsın mı? Ortaokulda hayır. */
export const trigonometriIpucuGosterilir = (duzey: KademeDuzeyi): boolean => duzey !== 'ortaokul';
