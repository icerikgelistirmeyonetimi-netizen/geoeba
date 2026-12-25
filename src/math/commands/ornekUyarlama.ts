import type { MathObject } from '@/types/math';
import { generateNextPointLabel } from '@/math/geometry';
import { functionNameOf } from '@/math/functionNames';
import { koordinatMetni } from '@/math/coordinates';
import { runCommand } from './engine';
import { fold, labelKey, splitClauses } from './text';
import type { CommandResult, EngineOptions } from './types';

/**
 * YARDIMDAKİ KOMUT ÖRNEKLERİNİ TUVALE UYARLAMA
 *
 * Yardımdaki (Keşfet, araç yardımı) ve komut kutusunun "Komut örnekleri" listesindeki cümleler boş ya da hazırlanmış
 * bir tuvali varsayar. Kullanıcının tuvalinde:
 *  - örneğin OLUŞTURDUĞU ad zaten varsa ("A(2; 3) noktası oluştur", tuvalde A var) sıradaki boş harf yazılır:
 *    "B(2; 3) noktası oluştur" (ornegiAdlandir; yardım listesi de bu hali gösterir);
 *  - örneğin DAYANDIĞI nesne yoksa ("AB orta noktasını oluştur", tuvalde B yok) yalnız eksikler önce eklenir; tuvalde
 *    olan nesneler kullanılır (ornegiHazirla; "Dene" ve örnek seçimi).
 * Uyarlama motorda denenerek doğrulanır. Hiçbir uyarlama çalışmazsa örnek olduğu gibi gönderilir; motorun iletisi
 * yol gösterir.
 */

/* ------------------------------------------------------------------ adlar */

const BUYUK = 'A-ZÇĞİÖŞÜ';
const KUCUK = 'a-zçğıöşü';
const NOKTA_ADI = `[${BUYUK}](?:_\\d+)?`;
const ONCESI = '(?<![\\p{L}\\p{N}_])';
const SONRASI = '(?![\\p{L}\\p{N}_])';

/** Büyük harfli ad öbeği ve varsa kesmeyle gelen eki: "A", "ABC", "AB'nin". "Öklid", "Tales" gibi sözcükler öbek değildir. */
const AD_OBEGI = new RegExp(`${ONCESI}((?:${NOKTA_ADI})+)(?:(['’])(\\p{Ll}+))?${SONRASI}`, 'gu');
const TEK_AD = new RegExp(NOKTA_ADI, 'gu');
/** Tek küçük harfli ad ve eki: "a", "f’nin", "d doğrusu" */
const KUCUK_AD = new RegExp(`${ONCESI}([${KUCUK}])(?:(['’])(\\p{Ll}+))?${SONRASI}`, 'gu');
/** Ad sayılmayan tek küçük harfler: değişkenler, sabitler, "o" zamiri */
const AD_DEGIL = new Set(['x', 'y', 'z', 'e', 'i', 'o']);

const tekrarsiz = <T,>(dizi: readonly T[]) => [...new Set(dizi)];

/** Metindeki büyük harfli nokta adları, ilk geçiş sırasıyla: "ABC'yi A etrafında döndür" → A, B, C */
export function noktaAdlari(metin: string): string[] {
  return tekrarsiz([...metin.matchAll(AD_OBEGI)].flatMap((m) => m[1].match(TEK_AD) ?? []));
}

function kucukAdlar(metin: string): string[] {
  return tekrarsiz([...metin.matchAll(KUCUK_AD)].map((m) => m[1]).filter((ad) => !AD_DEGIL.has(ad)));
}

const N = `(${NOKTA_ADI})`;
/** Örneğin kendisinin oluşturduğu nokta adlarını gösteren kalıplar */
const NOKTA_OLUSTURAN = [
  new RegExp(`${ONCESI}${N}\\s*\\(\\s*[-−+]?\\s*\\d`, 'gu'), //                       A(2; 3), P (2,5; -3,2)
  new RegExp(`${ONCESI}${N}\\s+noktası\\s*(?:\\(|[xy]\\s*=)`, 'gu'), //               A noktası (2,3), A noktası x=2 y=3 olsun
  new RegExp(`(?:^|\\s)olan\\s+${N}\\s+noktas`, 'gu'), //                            koordinatları 2 ve 3 olan A noktası
  new RegExp(`${ONCESI}${N}\\s+noktas(?:ı|ını)\\s+(?:oluştur|koy|ekle|bul)`, 'gu'), // orijine O noktası koy, bölen P noktasını bul
  new RegExp(`noktası\\s+${N}\\s+olsun`, 'gu'), //                                   [AB]'nin orta noktası M olsun
  new RegExp(`adını\\s+${N}\\s+yap`, 'gu'), //                                       B noktasının adını P yap
  new RegExp(`(?:^|\\s)adı\\s+${N}\\s+olsun`, 'gu'), //                              B'nin adı K olsun
  new RegExp(`${ONCESI}${N}\\s+olarak\\s+adlandır`, 'gu'), //                        A'yı P olarak adlandır
];
const KAYDIRICI_OLUSTURAN = new RegExp(`${ONCESI}([${KUCUK}])\\s+(?:kaydırıcısı|sürgüsü)\\s+(?:oluştur|ekle)`, 'gu');
/** "kenarları a, b ve c olan sürgülü üçgen çiz": sürgülü şeklin harfleri yeni kaydırıcılardır (varsa yeniden kullanılırdı) */
const SURGULU = /(?<![\p{L}])sürgülü(?![\p{L}])/iu;
/** Örnekte tanımlanan (yeniden tanımlanabilen) adlar: "g(x) = …", "a = 2", "P = (1; 2)" */
const TANIMLANAN = new RegExp(`${ONCESI}([${BUYUK}${KUCUK}])\\s*(?:\\(\\s*x\\s*\\))?\\s*=(?!=)`, 'gu');

/** Örneğin yeni oluşturduğu nokta adları, metindeki sırayla */
export function olusturulanNoktalar(metin: string): string[] {
  const bulunan: { ad: string; yer: number }[] = [];
  for (const kalip of NOKTA_OLUSTURAN) for (const m of metin.matchAll(kalip)) bulunan.push({ ad: m[1], yer: m.index ?? 0 });
  return tekrarsiz(bulunan.sort((a, b) => a.yer - b.yer).map((b) => b.ad));
}

function olusturulanKaydiricilar(metin: string): string[] {
  const adlar = [...metin.matchAll(KAYDIRICI_OLUSTURAN)].map((m) => m[1]);
  return tekrarsiz(SURGULU.test(metin) ? [...adlar, ...kucukAdlar(metin)] : adlar);
}

function tanimlananAdlar(metin: string): string[] {
  return tekrarsiz([...metin.matchAll(TANIMLANAN)].map((m) => m[1]));
}

interface SahneAdlari {
  /** Nokta etiketleri (olduğu gibi) */
  noktalar: string[];
  /** labelKey ile */
  noktaAnahtarlari: Set<string>;
  /** Kaydırıcı değişkenleri */
  kaydiricilar: Set<string>;
  /** Noktalar dışındaki adlar: kaydırıcı, fonksiyon (f, g …), adlandırılmış doğru/çember (d, c …) */
  digerleri: Set<string>;
}

function sahneAdlari(nesneler: readonly MathObject[]): SahneAdlari {
  const sahne: SahneAdlari = { noktalar: [], noktaAnahtarlari: new Set(), kaydiricilar: new Set(), digerleri: new Set() };
  for (const o of nesneler) {
    if (o.type === 'point') {
      sahne.noktalar.push(o.label);
      sahne.noktaAnahtarlari.add(labelKey(o.label));
    } else if (o.type === 'slider') {
      sahne.kaydiricilar.add(o.variableName);
      sahne.digerleri.add(o.variableName);
    } else if (o.type === 'function') {
      const ad = functionNameOf(o);
      if (ad) sahne.digerleri.add(ad);
    } else if (o.label) {
      sahne.digerleri.add(o.label.trim());
    }
  }
  return sahne;
}

const noktaVar = (sahne: SahneAdlari, ad: string) => sahne.noktaAnahtarlari.has(labelKey(ad));

/** Sıradaki boş nokta adı (A, B, C … Z, A_1 …); büyük/küçük harf ayrımı yapılmaz */
function bosNoktaAdi(kullanilan: readonly string[]): string {
  const dolu = new Set(kullanilan.map(labelKey));
  const liste = [...kullanilan];
  for (;;) {
    const aday = generateNextPointLabel(liste);
    if (!dolu.has(labelKey(aday))) return aday;
    liste.push(aday);
  }
}

/** Kaydırıcıya verilebilen harfler (t eğri parametresi, e ve i sabit, o zamir olduğu için yok) */
const KUCUK_HARFLER = 'abcdfghjklmnpqrsuvw';

/** Adın harfinden sonraki ilk boş küçük harf: a → b → c … */
function bosKucukAd(ad: string, kullanilan: ReadonlySet<string>): string | null {
  return kucukSirasi([ad], new Set([...kullanilan, ad]))?.get(ad) ?? null;
}

/** Küçük harfli adlara sırayla boş harfler: "a, b, c" (a dolu) → b, c, d */
function kucukSirasi(adlar: readonly string[], dolu: ReadonlySet<string>): Map<string, string> | null {
  const harita = new Map<string, string>();
  let i = Math.max(0, KUCUK_HARFLER.indexOf(adlar[0]));
  for (const ad of adlar) {
    while (i < KUCUK_HARFLER.length && dolu.has(KUCUK_HARFLER[i])) i++;
    if (i >= KUCUK_HARFLER.length) return null;
    harita.set(ad, KUCUK_HARFLER[i++]);
  }
  return harita;
}

/* ------------------------------------------------------------------ ek uyumu */

/** Harfin okunuşunun son ünlüsü: A "a", B "be", I "ı", O "o" … */
function sonUnlu(ad: string): string {
  const harf = ad.replace(/_\d+$/, '').slice(-1).toLocaleLowerCase('tr');
  return 'aıoueiöü'.includes(harf) ? harf : 'e';
}

const KALIN = 'aıou';
const YUVARLAK = 'oöuü';
/** Kesmeyle gelen eki yeni adın okunuşuna uydurur: A'yı → B'yi, C'den → A'dan */
function ekiUyumla(ek: string, unlu: string): string {
  let onceki = unlu;
  return [...ek].map((h) => {
    if (h === 'a' || h === 'e') {
      onceki = KALIN.includes(onceki) ? 'a' : 'e';
      return onceki;
    }
    if ('ıiuü'.includes(h)) {
      const kalin = KALIN.includes(onceki), yuvarlak = YUVARLAK.includes(onceki);
      onceki = kalin ? (yuvarlak ? 'u' : 'ı') : (yuvarlak ? 'ü' : 'i');
      return onceki;
    }
    if ('oö'.includes(h)) onceki = h;
    return h;
  }).join('');
}

const ekli = (ad: string, eskiSon: string, kesme?: string, ek?: string) =>
  !kesme || !ek ? ad : `${ad}${kesme}${sonUnlu(eskiSon) === sonUnlu(ad) ? ek : ekiUyumla(ek, sonUnlu(ad))}`;

/** Adları eşlemeye göre değiştirir; ek uyumu korunur ("A'yı" → "B'yi"). Eşleme aynı anda uygulanır (A→B, B→C). */
export function adlariDegistir(metin: string, buyuk: ReadonlyMap<string, string>, kucuk: ReadonlyMap<string, string> = new Map()): string {
  let sonuc = metin;
  if (buyuk.size) {
    sonuc = sonuc.replace(AD_OBEGI, (butun: string, obek: string, kesme?: string, ek?: string) => {
      const eski = obek.match(TEK_AD) ?? [];
      const yeni = eski.map((p) => buyuk.get(p) ?? p);
      if (yeni.every((p, i) => p === eski[i])) return butun;
      return ekli(yeni.join(''), eski[eski.length - 1], kesme, ek);
    });
  }
  if (kucuk.size) {
    sonuc = sonuc.replace(KUCUK_AD, (butun: string, ad: string, kesme?: string, ek?: string) => {
      const yeni = kucuk.get(ad);
      return yeni ? ekli(yeni, ad, kesme, ek) : butun;
    });
  }
  return sonuc;
}

/**
 * Örneğin oluşturduğu adlar tuvalde varsa sıradaki boş adları yazar: "A(2; 3) noktası oluştur" (A var) →
 * "B(2; 3) noktası oluştur". Birkaç nokta oluşturan örnekte sıra korunur: "A, B, C … ABC üçgenini çiz" (A var) →
 * "B, C, D … BCD üçgenini çiz". Kaydırıcı da öyle: "a kaydırıcısı oluştur" (a var) → "b kaydırıcısı oluştur".
 * Yalnız metne bakar (motoru çalıştırmaz); yardım listesinde her örnek için çağrılabilir.
 */
export function ornegiAdlandir(ornek: string, nesneler: readonly MathObject[]): string {
  return adlandir(ornek, sahneAdlari(nesneler), olusturulanNoktalar(ornek));
}

function adlandir(ornek: string, sahne: SahneAdlari, yeniNoktalar: readonly string[], kaydiricilar = olusturulanKaydiricilar(ornek)): string {
  const buyuk = new Map<string, string>();
  if (yeniNoktalar.some((ad) => noktaVar(sahne, ad))) {
    // Örneğin andığı (oluşturmadığı) adlar başka nesneleri gösterir; yeni adlar onlarla da çakışmaz
    const kullanilan = [...sahne.noktalar, ...noktaAdlari(ornek).filter((ad) => !yeniNoktalar.includes(ad))];
    for (const ad of yeniNoktalar) {
      const yeni = bosNoktaAdi(kullanilan);
      buyuk.set(ad, yeni);
      kullanilan.push(yeni);
    }
  }
  let kucuk = new Map<string, string>();
  if (kaydiricilar.some((ad) => sahne.digerleri.has(ad))) {
    const dolu = new Set([...sahne.digerleri, ...kucukAdlar(ornek).filter((ad) => !kaydiricilar.includes(ad))]);
    kucuk = kucukSirasi(kaydiricilar, dolu) ?? kucuk;
  }
  return adlariDegistir(ornek, buyuk, kucuk);
}

/* ------------------------------------------------------------------ hazırlık adayları */

interface HazirlikAdayi {
  /** Eklenebilecek noktalar; tuvalde aynı adlı nokta varsa o kullanılır */
  noktalar?: Readonly<Record<string, readonly [number, number]>>;
  /** Noktalardan sonra sırayla eklenebilecek adımlar; yalnız örneğin gerçekten ihtiyaç duydukları kalır */
  adimlar?: readonly string[];
  /** Örnekte geçince bu adayı öne alan sözcükler (fold edilmiş) */
  konular?: readonly string[];
}

const DORT = { A: [0, 0], B: [4, 0], C: [1, 3], D: [5, 4] } as const;
const UCGEN = { A: [0, 0], B: [4, 0], C: [1, 3] } as const;
const GENIS_UCGEN = { A: [0, 0], B: [6, 0], C: [2, 4] } as const;
const TEMEL = { A: [-2, 1], B: [0, -1], C: [2, 3], D: [4, 0], O: [0, 0] } as const;
const CEMBER = { A: [0, 0], B: [3, 0], C: [0, 3], D: [-3, 0] } as const;

/**
 * Örneklerin dayandığı sahneler (yardım testlerinin sahneleriyle aynı aile). Sıra önceliktir; örnekte anılan eksik adları
 * sağlayan ve konusu örnekte geçen aday öne alınır.
 */
const HAZIRLIK_ADAYLARI: readonly HazirlikAdayi[] = [
  { noktalar: DORT, adimlar: ['AB doğru parçası çiz'], konular: ['parca', 'uzunlug', 'orta', 'bol', 'dikme'] },
  { noktalar: UCGEN, adimlar: ['ABC üçgenini çiz', 'ABC üçgenini seç'], konular: ['ucgen', 'kose', 'kenar', 'alan', 'cevre', 'aci', 'sekil', 'sekl', 'yukseklik', 'kenarortay', 'cevrel', 'teget', 'agirlik'] },
  { noktalar: DORT, adimlar: ['AB doğrusunu çiz', 'CD doğrusunu çiz'], konular: ['dogru', 'kesisim', 'egim', 'paralel', 'denklem'] },
  { noktalar: { A: [0, 0], C: [1, 3], D: [5, 4] }, adimlar: ['CD doğrusunu çiz', 'CD doğrusunun adını d yap'], konular: ['dogru'] },
  { noktalar: UCGEN, adimlar: ['ABC üçgenini çiz', 'B açısını ölç'], konular: ['aci', 'derece'] },
  { noktalar: UCGEN, adimlar: ['ABC üçgenini çiz', "AB'nin orta dikmesini çiz", 'ABC açısının açıortayını çiz'], konular: ['orta dikme', 'aciortay'] },
  { noktalar: { A: [0, 0], B: [5, 0], C: [4, 3], D: [1, 3] }, adimlar: ['ABCD dörtgenini çiz'], konular: ['dortgen', 'kosegen'] },
  { noktalar: CEMBER, adimlar: ['A merkezli B noktasından geçen çember çiz', 'CD doğrusunu çiz'], konular: ['cember', 'yay', 'daire'] },
  { noktalar: CEMBER, adimlar: ['A merkezli B noktasından geçen çember çiz', 'BD yayını ölç'], konular: ['yay'] },
  // Merkezi A olmayan çember: tuvaldeki A başka yerdeyse B, C, D yine aynı çemberin üzerinde kalır; A da çemberin üzerinde
  { noktalar: { M: [0, 0], A: [0, -3], B: [3, 0], C: [0, 3], D: [-3, 0] }, adimlar: ['M merkezli B noktasından geçen çember çiz'], konular: ['yay', 'cember', 'kiris'] },
  { noktalar: { A: [0, 0], B: [4, 0] }, adimlar: ['A merkezli yarıçapı 3 olan çember çiz', 'B merkezli yarıçapı 3 olan çember çiz'], konular: ['cember', 'kesisim'] },
  { noktalar: { A: [-3, 2], B: [-1, -1], C: [1, -1.5], D: [3, 1.5] }, konular: ['polinom', 'uydur', 'regresyon', 'tum noktalar'] },
  { noktalar: TEMEL, adimlar: ['ABC üçgenini çiz'], konular: ['ucgen', 'orijin'] },
  { noktalar: GENIS_UCGEN, adimlar: ['ABC üçgenini çiz'], konular: ['ucgen', 'teorem', 'euler', 'sinus', 'kosinus', 'cosinus', 'tales', 'heron', 'stewart'] },
  { noktalar: { M: [0, 0], P: [6, 0] }, adimlar: ['M merkezli yarıçapı 3 olan çember çiz'], konular: ['cember', 'teget', 'kuvvet', 'kiris', 'kesen'] },
  { noktalar: { M: [0, 0], N: [8, 0] }, adimlar: ['M merkezli yarıçapı 3 olan çember çiz', 'N merkezli yarıçapı 2 olan çember çiz'], konular: ['ortak teget', 'iki cember'] },
  { adimlar: ['Yarıçapı 3 olan çember çiz'], konular: ['cember', 'daire', 'yaricap'] },
  { adimlar: ['Elips çiz'], konular: ['elips'] },
  { adimlar: ['Yarıçapı 3 olan 90 derecelik yay çiz'], konular: ['yay'] },
  { adimlar: ['Yarıçapı 4 olan 135° daire dilimi çiz'], konular: ['dilim'] },
  { adimlar: ['Kare çiz'], konular: ['kare'] },
  { adimlar: ['Dikdörtgen çiz'], konular: ['dikdortgen'] },
  { adimlar: ['3/4 kesir modeli'], konular: ['kesir', 'pay'] },
  { adimlar: ['"Soru" yazısı ekle'], konular: ['yazi'] },
  { adimlar: ['Öklid üçgeni çiz'], konular: ['oklid'] },
  { adimlar: ['Tales teoremi şekli çiz'], konular: ['tales', 'temel oranti'] },
  { adimlar: ['f(x) = x^3 - 3x', 'g(x) = x + 1'], konular: ['fonksiyon', 'kok', 'tanim', 'grafik'] },
  { adimlar: ['f(x) = x^2 - 4x + 3'], konular: ['parabol', 'tepe'] },
  { adimlar: ['f(x) = x^2 - 4', 'g(x) = 2x + 1', 'a = 2', 'b = 1'], konular: ['fonksiyon', 'kesisim'] },
  { adimlar: ['g(x) = x^2'], konular: ['tanim kumesi'] },
  { adimlar: ['g(x) = sin(x)'], konular: ['periyot'] },
  { adimlar: ['a sürgüsü oluştur', 'a sürgüsünü oynatan düğme ekle'], konular: ['kaydirici', 'surgu', 'oynat', 'dugme', 'girdi'] },
  { adimlar: ['k sürgüsü oluştur'], konular: ['kaydirici', 'animasyon'] },
  { adimlar: ['f(x) = x^3 - 3x', 'a = 1', 'h = 0,5', 't = 2'], konular: ['limit', 'tanim aralig'] },
];

const sayi = (n: number) => String(n).replace('.', ',');

/** "A(0, 0) noktası oluştur", "A(0, 0) ve B(4, 0) noktalarını oluştur", "A(0, 0), B(4, 0) ve C(1, 3) noktalarını oluştur" */
function noktaCumlesi(noktalar: readonly (readonly [string, readonly [number, number]])[]): string {
  const yazim = noktalar.map(([ad, [x, y]]) => `${ad}${koordinatMetni(sayi(x), sayi(y))}`);
  if (!yazim.length) return '';
  if (yazim.length === 1) return `${yazim[0]} noktası oluştur`;
  return `${yazim.slice(0, -1).join(', ')} ve ${yazim[yazim.length - 1]} noktalarını oluştur`;
}

/** Adayın sağladığı adlar: noktalar ve adımlarda tanımlanan fonksiyon, kaydırıcı, adlandırılan nesneler */
function adayinAdlari(aday: HazirlikAdayi): Set<string> {
  const adlar = new Set<string>(Object.keys(aday.noktalar ?? {}));
  for (const adim of aday.adimlar ?? []) {
    for (const ad of [...tanimlananAdlar(adim), ...olusturulanKaydiricilar(adim)]) adlar.add(ad);
    for (const m of adim.matchAll(/adını\s+(\S+)\s+yap/gu)) adlar.add(m[1]);
  }
  return adlar;
}

/**
 * Tuvaldeki bir nesneyi yeniden tanımlayan ya da çakışan adım eklenmez: kullanıcının f'si "f(x) = x^3 - 3x" ile
 * değişmesin, var olan a kaydırıcısının değeri "a = 2" ile oynamasın.
 */
function adimEklenebilir(adim: string, sahne: SahneAdlari): boolean {
  const tanimlanan = [...tanimlananAdlar(adim), ...olusturulanKaydiricilar(adim), ...[...adim.matchAll(/adını\s+(\S+)\s+yap/gu)].map((m) => m[1])];
  return tanimlanan.every((ad) => (/^[A-ZÇĞİÖŞÜ]/.test(ad) ? !noktaVar(sahne, ad) : !sahne.digerleri.has(ad)));
}

/* ------------------------------------------------------------------ deneme */

export interface HazirOrnek {
  /** Komut kutusuna yazılacak tam metin: gerekiyorsa hazırlık adımları önde, her adım ayrı satırda */
  komut: string;
  /** Tuvale göre adlandırılmış örnek */
  ornek: string;
  /** Önce eklenen adımlar (boşsa örnek tuvalde doğrudan çalışır) */
  hazirlik: string[];
  /** Komut motorda çalışıyor mu; false ise örnek olduğu gibi döner ve motorun iletisi yol gösterir */
  calisir: boolean;
}

/** Bir örneği uyarlarken motorun en çok kaç kez çalıştırılacağı ("Dene" tıklaması beklemesin) */
const DENEME_SINIRI = 80;

const CAKISMALAR: readonly { kalip: RegExp; tur: 'nokta' | 'kaydirici' }[] = [
  { kalip: /(?:^|\s)(\S+) adlı nokta zaten var/u, tur: 'nokta' },
  { kalip: /(?:^|\s)(\S+) noktası zaten \(/u, tur: 'nokta' },
  { kalip: /(?:^|\s)(\S+) adlı sürgü zaten var/u, tur: 'kaydirici' },
];

class Deneyici {
  private kalan = DENEME_SINIRI;
  readonly sahne: SahneAdlari;

  constructor(
    private readonly nesneler: readonly MathObject[],
    private readonly secim: readonly string[],
    private readonly secenekler: EngineOptions,
  ) {
    this.sahne = sahneAdlari(nesneler);
  }

  get bitti() { return this.kalan <= 0; }

  private calistirHam(metin: string): CommandResult {
    this.kalan--;
    return runCommand(metin, [...this.nesneler], [...this.secim], this.secenekler);
  }

  /** Boş tuvalde çalışıyor mu (örnek kendi başına yeterli mi) */
  bostaCalisir(metin: string): boolean {
    this.kalan--;
    return runCommand(metin, [], [], this.secenekler).ok;
  }

  /**
   * Hazırlıkla birlikte çalıştırır. Örneğin oluşturduğu ad çakışırsa (motorun "zaten var" iletisi) o ad sıradaki boş
   * adla değiştirilip yeniden denenir. Döner: son sonuç ve örneğin son hali.
   */
  calistir(metin: string, hazirlik: readonly string[]): { sonuc: CommandResult; metin: string } {
    let simdiki = metin;
    const hazirlikCumleleri = hazirlik.length ? splitClauses(hazirlik.join('\n')).length : 0;
    for (;;) {
      const sonuc = this.calistirHam([...hazirlik, simdiki].join('\n'));
      if (sonuc.ok || this.bitti) return { sonuc, metin: simdiki };
      const yeni = this.cakismayiGider(simdiki, sonuc.message, hazirlik, hazirlikCumleleri);
      if (!yeni || yeni === simdiki) return { sonuc, metin: simdiki };
      simdiki = yeni;
    }
  }

  private cakismayiGider(metin: string, ileti: string, hazirlik: readonly string[], hazirlikCumleleri: number): string | null {
    // Hazırlık adımının kendi hatası örnekteki adla çözülmez
    const sira = /^(\d+)\. işlem/u.exec(ileti);
    if (sira && Number(sira[1]) <= hazirlikCumleleri) return null;
    for (const { kalip, tur } of CAKISMALAR) {
      const m = kalip.exec(ileti);
      if (!m) continue;
      const ad = m[1].replace(/[“”"«»]/g, '');
      if (tur === 'nokta') {
        if (!noktaAdlari(metin).includes(ad)) return null;
        const kullanilan = [...this.sahne.noktalar, ...noktaAdlari(metin), ...hazirlik.flatMap(noktaAdlari)];
        return adlariDegistir(metin, new Map([[ad, bosNoktaAdi(kullanilan)]]));
      }
      if (!kucukAdlar(metin).includes(ad)) return null;
      const yeni = bosKucukAd(ad, new Set([...this.sahne.digerleri, ...kucukAdlar(metin), ...hazirlik.flatMap(kucukAdlar)]));
      return yeni ? adlariDegistir(metin, new Map(), new Map([[ad, yeni]])) : null;
    }
    return null;
  }
}

/** Örnekte anılan ama tuvalde ve örneğin kendisinde olmayan adlar: önce noktalar (büyük harf), sonra küçük harfli adlar */
function eksikAdlar(metin: string, sahne: SahneAdlari): { noktalar: string[]; digerleri: string[] } {
  const kendi = new Set([...olusturulanNoktalar(metin), ...tanimlananAdlar(metin), ...olusturulanKaydiricilar(metin)]);
  return {
    noktalar: noktaAdlari(metin).filter((ad) => !kendi.has(ad) && !noktaVar(sahne, ad)),
    digerleri: kucukAdlar(metin).filter((ad) => !kendi.has(ad) && !sahne.digerleri.has(ad)),
  };
}

const BOS_SAHNE = sahneAdlari([]);

/**
 * Adaylar öncelik sırasıyla: eksik adları en çok sağlayan, sonra konusu örnekte geçen, sonra en küçük. Eksik nokta
 * adlarının HEPSİNİ sağlamayan aday elenir: "ABCDE çokgeni" için B ve C'yi verip D'yi bir inşanın yan ürünü olarak
 * bırakan hazırlık önerilmez. Küçük harfli adlar yalnız sırayı etkiler (motor "a", "b" kaydırıcılarını kendisi de kurar).
 */
function siraliAdaylar(metin: string, sahne: SahneAdlari, adaylar: readonly HazirlikAdayi[] = HAZIRLIK_ADAYLARI): HazirlikAdayi[] {
  const eksik = eksikAdlar(metin, sahne);
  const yazi = ` ${fold(metin)} `;
  return adaylar.map((aday, sira) => {
    const adlar = adayinAdlari(aday);
    return {
      aday,
      sira,
      tamam: eksik.noktalar.every((ad) => adlar.has(ad)),
      saglanan: [...eksik.noktalar, ...eksik.digerleri].filter((ad) => adlar.has(ad)).length,
      konu: (aday.konular ?? []).filter((k) => yazi.includes(k)).length,
      boyut: Object.keys(aday.noktalar ?? {}).length + (aday.adimlar?.length ?? 0),
    };
  })
    .filter((a) => a.tamam)
    .sort((a, b) => b.saglanan - a.saglanan || b.konu - a.konu || a.boyut - b.boyut || a.sira - b.sira)
    .map((a) => a.aday);
}

/** Adayın ve örneğin bütün nokta adlarını tuvalde olmayan adlarla değiştirir (örnek tuvaldekilerden bağımsız kurulur) */
function bagimsizAday(aday: HazirlikAdayi, metin: string, sahne: SahneAdlari): { aday: HazirlikAdayi; metin: string } | null {
  const adlar = tekrarsiz([...noktaAdlari(metin), ...Object.keys(aday.noktalar ?? {}), ...(aday.adimlar ?? []).flatMap(noktaAdlari)]);
  if (!adlar.some((ad) => noktaVar(sahne, ad))) return null;
  const harita = new Map<string, string>();
  const kullanilan = [...sahne.noktalar];
  for (const ad of adlar) {
    const yeni = bosNoktaAdi(kullanilan);
    harita.set(ad, yeni);
    kullanilan.push(yeni);
  }
  return {
    aday: {
      noktalar: Object.fromEntries(Object.entries(aday.noktalar ?? {}).map(([ad, yer]) => [harita.get(ad) ?? ad, yer])),
      adimlar: (aday.adimlar ?? []).map((adim) => adlariDegistir(adim, harita)),
    },
    metin: adlariDegistir(metin, harita),
  };
}

type Nokta = readonly [string, readonly [number, number]];

/** Adayla örneği çalıştırmayı dener; çalışırsa gereksiz adımları ayıklanmış hazırlığı döndürür */
function adayiDene(aday: HazirlikAdayi, metin: string, deneyici: Deneyici): { hazirlik: string[]; metin: string } | null {
  const sahne = deneyici.sahne;
  const kendi = olusturulanNoktalar(metin);
  const eksikNoktalar: Nokta[] = Object.entries(aday.noktalar ?? {}).filter(([ad]) => !noktaVar(sahne, ad) && !kendi.includes(ad));
  const adimlar = (aday.adimlar ?? []).filter((adim) => adimEklenebilir(adim, sahne));
  // Önce yalnız örnekte ve seçilen adımlarda anılan noktalar; olmazsa adayın bütün eksik noktaları
  const anilanNoktalar = (secili: readonly string[]): Nokta[] => {
    const anilan = new Set([...noktaAdlari(metin), ...secili.flatMap(noktaAdlari)]);
    return eksikNoktalar.filter(([ad]) => anilan.has(ad));
  };
  const kur = (noktalar: readonly Nokta[], secili: readonly string[]) => [noktaCumlesi(noktalar), ...secili].filter(Boolean);

  // Adımlar sırayla eklenir; önce yalnız anılan noktalarla ("seçili şekli yansıt" için üçgen çizilsin, yalnız noktalar
  // konup seçilmesin), olmazsa adayın bütün eksik noktalarıyla ("tüm noktaları seç")
  for (let s = 0; s < 2; s++) {
    for (let k = 0; k <= adimlar.length && !deneyici.bitti; k++) {
      const secili = adimlar.slice(0, k);
      const noktalarS = s === 0 ? anilanNoktalar(secili) : eksikNoktalar;
      if (s === 1 && noktalarS.length === anilanNoktalar(secili).length) continue;
      const hazirlik = kur(noktalarS, secili);
      if (!hazirlik.length) continue;
      const ilk = deneyici.calistir(metin, hazirlik);
      if (!ilk.sonuc.ok) continue;
      // Gereksiz adımları ayıkla (sondan başa): "AB orta noktası" için ABC üçgeni çizilmesin
      let kalan = [...secili];
      let sonMetin = ilk.metin;
      const noktalar = (adim: readonly string[]) => (s === 0 ? anilanNoktalar(adim) : eksikNoktalar);
      for (let i = kalan.length - 1; i >= 0 && !deneyici.bitti; i--) {
        const deneme = kalan.filter((_, j) => j !== i);
        const sonuc = deneyici.calistir(sonMetin, kur(noktalar(deneme), deneme));
        if (sonuc.sonuc.ok) { kalan = deneme; sonMetin = sonuc.metin; }
      }
      return { hazirlik: kur(noktalar(kalan), kalan), metin: sonMetin };
    }
  }
  return null;
}

/**
 * Örneği kullanıcının tuvalinde çalışacak hale getirir (yardımdaki "Dene", komut örneği seçimi):
 *  1. oluşturduğu adlar tuvalde varsa sıradaki boş adlar yazılır (ornegiAdlandir; motorun "zaten var" iletisi de);
 *  2. dayandığı nesneler eksikse yalnız eksikler önce eklenir (tuvaldeki aynı adlı noktalar kullanılır);
 *  3. o da olmazsa ve örnek kendi başına çalışıyorsa ("ABCDE çokgenini çiz") tuvaldeki adlarla çakışan bütün adlar
 *     boş adlarla yazılır;
 *  4. tuvaldeki aynı adlı nesneler örneğe uymuyorsa (B çemberin üzerinde değil) örnek kendi noktalarıyla, boş adlarla
 *     kurulur.
 * Saf fonksiyondur; sahneye dokunmaz.
 */
export function ornegiHazirla(ornek: string, nesneler: readonly MathObject[], secim: readonly string[] = [], secenekler: EngineOptions = {}): HazirOrnek {
  const deneyici = new Deneyici(nesneler, secim, secenekler);
  const sahne = deneyici.sahne;
  const adli = adlandir(ornek.trim(), sahne, olusturulanNoktalar(ornek.trim()));
  const sonuc = (metin: string, hazirlik: string[], calisir: boolean): HazirOrnek => ({ komut: [...hazirlik, metin].join('\n'), ornek: metin, hazirlik, calisir });

  const dogrudan = deneyici.calistir(adli, []);
  if (dogrudan.sonuc.ok) return sonuc(dogrudan.metin, [], true);
  // Seçim komutla sonraki cümleye taşınmaz: "seçili nesneleri sil" hazırlıkla çalışmaz, motorun iletisi yol gösterir
  if (/Seçili nesne yok/u.test(dogrudan.sonuc.message)) return sonuc(adli, [], false);
  const metin = dogrudan.metin;

  // 1) Eksikleri ekle; tuvaldeki aynı adlı nesneler kullanılır
  for (const aday of siraliAdaylar(metin, sahne)) {
    if (deneyici.bitti) break;
    const bulunan = adayiDene(aday, metin, deneyici);
    if (bulunan) return sonuc(bulunan.metin, bulunan.hazirlik, true);
  }

  // 2) Kendi başına yeterli örnek ("ABCDE çokgenini çiz"): tuvalde de olan bütün adları boş adlarla yaz
  const tumAdlar = noktaAdlari(metin);
  if (!deneyici.bitti && tumAdlar.some((ad) => noktaVar(sahne, ad)) && deneyici.bostaCalisir(metin)) {
    const taze = deneyici.calistir(adlandir(metin, sahne, tumAdlar, []), []);
    if (taze.sonuc.ok) return sonuc(taze.metin, [], true);
  }

  // 3) Tuvaldeki aynı adlı nesneler örneğe uymuyor (ör. B çemberin üzerinde değil): örnek kendi noktalarıyla, boş adlarla kurulur
  for (const aday of siraliAdaylar(metin, BOS_SAHNE)) {
    if (deneyici.bitti) break;
    const bagimsiz = bagimsizAday(aday, metin, sahne);
    if (!bagimsiz) continue;
    const bulunan = adayiDene(bagimsiz.aday, bagimsiz.metin, deneyici);
    if (bulunan) return sonuc(bulunan.metin, bulunan.hazirlik, true);
  }
  return sonuc(adli, [], false);
}
