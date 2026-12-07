/**
 * WORD ŞEKİLLERİ (kullanıcı, 7 Aralık 2026: "word indir dediğimde her şekil neden ayrı değil, tüm sayfa tek parça resim").
 *
 * Sayfanın vektör ilkelleri (vektorPdf.svgdenVektor) Word'ün kendi şekillerine çevrilir: her nesne, etiket, nokta ve eşitlik
 * çentiği ayrı seçilen, rengi ve kalınlığı Word'de değişen bir parçadır. Birbirine bağlı nesnelerin parçaları (üçgen, köşeleri,
 * adları, ölçüleri, açıları, çentikleri; math/sekilGruplari.ts) bir Word grubudur: birlikte taşınır, grubun içindeki parça yine
 * tek tek seçilir. Çizgi "çizgi", çember "elips", yazı "metin kutusu" olur; ötekiler serbest biçimdir. Sayfa kenarından taşan
 * çizgiler kırpılır: Word kırpma bilmez.
 *
 * Çıktı, docx'in kullandığı `xml` paketinin nesne biçimidir ({ 'w:r': [{ _attr: … }, …] }); konumlar sayfaya göre EMU'dur.
 */
import type { SekilGrubu } from '@/math/sekilGruplari';
import type { NotKutusu, Renk, VektorOge, VektorSayfa, YolKomutu } from './vektorPdf';

export type XmlNesnesi = { [ad: string]: unknown };
type YolOgesi = Extract<VektorOge, { tur: 'yol' }>;
type YaziOgesi = Extract<VektorOge, { tur: 'yazi' }>;
type ResimOgesi = Extract<VektorOge, { tur: 'resim' }>;
type Nokta = [number, number];

/** Metin kutusu: bir satır yazı (farklı boy ve yükseklikteki koşumlar yan yana: x², A₁) */
export interface YaziSatiri {
  tur: 'satir';
  kosumlar: { metin: string; boy: number; kalin: boolean; egik: boolean; altiCizili?: boolean; renk: Renk; yukari: number }[];
  /** Taban çizgisi üzerindeki hizalama noktası */
  x: number; y: number; hiza: 'left' | 'center' | 'right'; aci: number; genislik: number; boy: number;
  /** Ekrandaki genişliğe sığdırılır (kesir çizgisi, kök gibi süsü olan etiketler) */
  sigdir: boolean;
}
/** Not: bütün paragrafları tek metin kutusunda; `y` ilk satırın taban çizgisi */
export interface NotMetni extends NotKutusu {
  tur: 'not'; y: number; boy: number; kalin: boolean; egik: boolean; altiCizili: boolean; renk: Renk;
}
export type WordOgesi = YolOgesi | ResimOgesi | YaziSatiri | NotMetni;
/** Word'de seçilen parça; `altlar` varsa birlikte taşınan parçaların grubudur */
export interface WordParcasi { ad: string; ogeler: WordOgesi[]; altlar?: WordParcasi[] }

/** Sayfa pikselinden kâğıda: EMU/px ölçeği ve sayfanın sol üstünün kâğıttaki yeri (EMU) */
export interface WordYerlesimi { olcek: number; ox: number; oy: number }

const YAZI_TIPI = 'Arial';
/** Arial'de Word'ün tek satır yüksekliği ve taban çizgisinin satır üstünden uzaklığı (yazı boyunun katı) */
const SATIR_YUKSEKLIGI = 1.15;
const TABAN_PAYI = 0.905;
const EMU_PUNTO = 12700;

/* ------------------------------------------------------------------------------------------------ geometri */

/** Yolu kırık çizgilere açar (eğriler örneklenir) */
export function kirikCizgiler(yol: readonly YolKomutu[], adim = 24): { noktalar: Nokta[]; kapali: boolean }[] {
  const sonuc: { noktalar: Nokta[]; kapali: boolean }[] = [];
  let son: { noktalar: Nokta[]; kapali: boolean } | null = null;
  for (const k of yol) {
    if (k.op === 'M') { son = { noktalar: [[k.p[0], k.p[1]]], kapali: false }; sonuc.push(son); continue; }
    if (!son) continue;
    if (k.op === 'Z') { son.kapali = true; son = { noktalar: [son.noktalar[0]], kapali: false }; sonuc.push(son); continue; }
    if (k.op === 'L') { son.noktalar.push([k.p[0], k.p[1]]); continue; }
    const [x0, y0] = son.noktalar[son.noktalar.length - 1];
    const [x1, y1, x2, y2, x3, y3] = k.p;
    for (let i = 1; i <= adim; i++) {
      const t = i / adim, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      son.noktalar.push([a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3]);
    }
  }
  return sonuc.filter((s) => s.noktalar.length > 1);
}

interface Kutu { x0: number; y0: number; x1: number; y1: number }
const bosKutu = (): Kutu => ({ x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity });
const buyut = (k: Kutu, x: number, y: number) => { k.x0 = Math.min(k.x0, x); k.y0 = Math.min(k.y0, y); k.x1 = Math.max(k.x1, x); k.y1 = Math.max(k.y1, y); };

function yolKutusu(yol: readonly YolKomutu[]): Kutu {
  const k = bosKutu();
  if (yol.some((c) => c.op === 'C')) kirikCizgiler(yol).forEach((s) => s.noktalar.forEach(([x, y]) => buyut(k, x, y)));
  else yol.forEach((c) => { for (let i = 0; i + 1 < c.p.length; i += 2) buyut(k, c.p[i], c.p[i + 1]); });
  return k;
}

/** Doğru parçasının kutu içinde kalan bölümü (Liang–Barsky) */
function parcaKirp([x0, y0]: Nokta, [x1, y1]: Nokta, W: number, H: number): [Nokta, Nokta] | null {
  const dx = x1 - x0, dy = y1 - y0;
  let t0 = 0, t1 = 1;
  for (const [p, q] of [[-dx, x0], [dx, W - x0], [-dy, y0], [dy, H - y0]]) {
    if (p === 0) { if (q < 0) return null; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return null; t0 = Math.max(t0, r); } else { if (r < t0) return null; t1 = Math.min(t1, r); }
  }
  return [[x0 + t0 * dx, y0 + t0 * dy], [x0 + t1 * dx, y0 + t1 * dy]];
}

/** Kırık çizginin kutu içindeki bölümleri */
function cizgiKirp(noktalar: readonly Nokta[], W: number, H: number): Nokta[][] {
  const sonuc: Nokta[][] = [];
  let son: Nokta[] | null = null;
  for (let i = 0; i + 1 < noktalar.length; i++) {
    const p = parcaKirp(noktalar[i], noktalar[i + 1], W, H);
    if (!p) { son = null; continue; }
    if (Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) < 1e-9) continue;
    const uc: Nokta | null = son ? son[son.length - 1] : null;
    if (son && uc && Math.hypot(uc[0] - p[0][0], uc[1] - p[0][1]) < 1e-6) son.push(p[1]);
    else { son = [p[0], p[1]]; sonuc.push(son); }
  }
  return sonuc;
}

/** Çokgenin kutu içinde kalan bölümü (Sutherland–Hodgman) */
function alanKirp(noktalar: readonly Nokta[], W: number, H: number): Nokta[] {
  let liste: Nokta[] = [...noktalar];
  const kenarlar: [(p: Nokta) => boolean, (a: Nokta, b: Nokta) => Nokta][] = [
    [(p) => p[0] >= 0, (a, b) => [0, a[1] + ((b[1] - a[1]) * (0 - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= W, (a, b) => [W, a[1] + ((b[1] - a[1]) * (W - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= 0, (a, b) => [a[0] + ((b[0] - a[0]) * (0 - a[1])) / (b[1] - a[1]), 0]],
    [(p) => p[1] <= H, (a, b) => [a[0] + ((b[0] - a[0]) * (H - a[1])) / (b[1] - a[1]), H]],
  ];
  for (const [icte, kes] of kenarlar) {
    const giris = liste;
    liste = [];
    giris.forEach((b, i) => {
      const a = giris[(i + giris.length - 1) % giris.length];
      if (icte(b)) { if (!icte(a)) liste.push(kes(a, b)); liste.push(b); } else if (icte(a)) liste.push(kes(a, b));
    });
  }
  return liste;
}

const yolaCevir = (parcalar: readonly (readonly Nokta[])[], kapat: boolean): YolKomutu[] =>
  parcalar.flatMap((n) => [
    ...n.map(([x, y], i): YolKomutu => ({ op: i ? 'L' : 'M', p: [x, y] })),
    ...(kapat ? [{ op: 'Z', p: [] } as YolKomutu] : []),
  ]);

/** Sayfa kutusundan taşan yolu kırpar; içerde kalan yol (eğrileriyle) olduğu gibi kalır */
export function yolKirp(o: YolOgesi, W: number, H: number): YolOgesi[] {
  const k = yolKutusu(o.yol);
  if (k.x0 >= 0 && k.y0 >= 0 && k.x1 <= W && k.y1 <= H) return [o];
  if (k.x1 < 0 || k.y1 < 0 || k.x0 > W || k.y0 > H) return [];
  const cizgiler = kirikCizgiler(o.yol);
  const sonuc: YolOgesi[] = [];
  if (o.dolgu) {
    const alanlar = cizgiler.map((c) => alanKirp(c.noktalar, W, H)).filter((n) => n.length > 2);
    if (alanlar.length) sonuc.push({ ...o, elips: undefined, cizgi: null, yol: yolaCevir(alanlar, true) });
  }
  if (o.cizgi) {
    const kalan = cizgiler.flatMap((c) => cizgiKirp(c.kapali ? [...c.noktalar, c.noktalar[0]] : c.noktalar, W, H));
    if (kalan.length) sonuc.push({ ...o, elips: undefined, dolgu: null, yol: yolaCevir(kalan, false) });
  }
  return sonuc;
}

/* ------------------------------------------------------------------------------------------------- parçalar */

const renkEsit = (a: Renk | null, b: Renk | null) =>
  a === b || (!!a && !!b && a.r === b.r && a.g === b.g && a.b === b.b && Math.abs(a.a - b.a) < 1e-3);
const cizgiEsit = (a: YolOgesi, b: YolOgesi) =>
  renkEsit(a.cizgi, b.cizgi) && Math.abs(a.kalinlik - b.kalinlik) < 1e-3 && String(a.kesik) === String(b.kesik) && a.uc === b.uc && a.birlesim === b.birlesim;

/** Aynı yolun dolgusu ile çizgisi tek şekildir; `duz` (ızgara, eksenler): ardışık aynı çizgiler de tek şekil */
function yollariBirlestir(ogeler: readonly WordOgesi[], duz: boolean): WordOgesi[] {
  const sonuc: WordOgesi[] = [];
  for (const o of ogeler) {
    const son = sonuc[sonuc.length - 1];
    if (o.tur === 'yol' && son?.tur === 'yol') {
      if (duz && !o.dolgu && !son.dolgu && !o.elips && !son.elips && cizgiEsit(o, son)) {
        sonuc[sonuc.length - 1] = { ...son, yol: [...son.yol, ...o.yol] };
        continue;
      }
      if (son.dolgu && !son.cizgi && o.cizgi && !o.dolgu && JSON.stringify(son.yol) === JSON.stringify(o.yol)) {
        sonuc[sonuc.length - 1] = { ...o, dolgu: son.dolgu };
        continue;
      }
    }
    sonuc.push(o);
  }
  return sonuc;
}

/** Birden çok doğru parçasından oluşan işaret (iki ya da üç çentik) tek tek çizgilere ayrılır */
function cizgilereAyir(o: YolOgesi): YolOgesi[] {
  if (o.dolgu || o.yol.length < 4 || o.yol.length % 2 || !o.yol.every((k, i) => k.op === (i % 2 ? 'L' : 'M'))) return [o];
  return Array.from({ length: o.yol.length / 2 }, (_, i) => ({ ...o, yol: o.yol.slice(2 * i, 2 * i + 2) }));
}

/** Yazının yönü (u) ve altı (v): aci saat yönünün tersine derece, y aşağı */
const eksenler = (aci: number): { u: Nokta; v: Nokta } => {
  const t = (-aci * Math.PI) / 180;
  return { u: [Math.cos(t), Math.sin(t)], v: [-Math.sin(t), Math.cos(t)] };
};

function yaziSatiri(o: YaziOgesi): YaziSatiri {
  const { v } = eksenler(o.aci);
  const kayma = o.olcu?.taban
    ?? (o.taban === 'middle' ? 0.34 : o.taban === 'hanging' || o.taban === 'top' ? 0.8 : o.taban === 'bottom' ? -0.21 : 0) * o.boy;
  return {
    tur: 'satir',
    kosumlar: (o.kosumlar ?? [{ metin: o.metin, boy: o.boy, kalin: o.kalin, renk: o.renk, kayma: 0 }])
      .map((k) => ({ metin: k.metin, boy: k.boy, kalin: k.kalin, egik: !!o.egik, altiCizili: !!o.altiCizili, renk: k.renk, yukari: -k.kayma })),
    x: o.x + v[0] * kayma, y: o.y + v[1] * kayma, hiza: o.hiza, aci: o.aci, boy: o.boy,
    genislik: o.olcu?.genislik ?? [...o.metin].length * o.boy * 0.58, sigdir: false,
  };
}

/** Satırın sol ucu (taban çizgisi üzerinde) */
const solUc = (s: YaziSatiri): Nokta => {
  const { u } = eksenler(s.aci);
  const k = s.hiza === 'left' ? 0 : s.hiza === 'center' ? -s.genislik / 2 : -s.genislik;
  return [s.x + u[0] * k, s.y + u[1] * k];
};

/** Yan yana duran yazı parçaları (x + ² + " + 3") tek metin kutusu olur; üsler ve alt indisler yükseltilmiş koşumdur */
function yazilariBirlestir(ogeler: readonly WordOgesi[]): WordOgesi[] {
  const sonuc: WordOgesi[] = [];
  for (const o of ogeler) {
    const son = sonuc[sonuc.length - 1];
    if (o.tur === 'satir' && son?.tur === 'satir' && Math.abs(o.aci - son.aci) < 0.1) {
      const { u, v } = eksenler(son.aci);
      const a = solUc(son), b = solUc(o);
      const boy = Math.max(o.boy, son.boy);
      const yatay = (b[0] - a[0]) * u[0] + (b[1] - a[1]) * u[1] - son.genislik;
      const dikey = (b[0] - a[0]) * v[0] + (b[1] - a[1]) * v[1];
      if (Math.abs(yatay) < boy * 0.35 && Math.abs(dikey) < boy * 0.55) {
        // Taban çizgisi büyük yazınınkidir
        const tabanFarki = o.boy > son.boy * 1.05 ? dikey : 0;
        const genislik = son.genislik + yatay + o.genislik;
        const orta = genislik / 2;
        const sonHarfler = son.kosumlar[son.kosumlar.length - 1].metin;
        sonuc[sonuc.length - 1] = {
          ...son, hiza: 'center', genislik, boy,
          x: a[0] + u[0] * orta + v[0] * tabanFarki, y: a[1] + u[1] * orta + v[1] * tabanFarki,
          kosumlar: [
            ...son.kosumlar.map((k) => ({ ...k, yukari: k.yukari + tabanFarki })),
            // Aralarında boşluk bırakılmış parçalar (a² + b²) Word'de de bitişmez
            ...o.kosumlar.map((k, i) => ({ ...k, metin: i === 0 && yatay > boy * 0.14 && !/\s$/.test(sonHarfler) && !/^\s/.test(k.metin) ? ` ${k.metin}` : k.metin, yukari: k.yukari - dikey + tabanFarki })),
          ],
        };
        continue;
      }
    }
    sonuc.push(o);
  }
  return sonuc;
}

/** Yol tek doğru parçasıysa uçları */
const ikiUc = (o: YolOgesi): [Nokta, Nokta] | null =>
  o.yol.length === 2 && o.yol[0].op === 'M' && o.yol[1].op === 'L' && !o.dolgu
    ? [[o.yol[0].p[0], o.yol[0].p[1]], [o.yol[1].p[0], o.yol[1].p[1]]]
    : null;

/** Çizgileri tek şekilde toplanan parçalar */
const DUZ_PARCALAR: ReadonlySet<string> = new Set(['izgara', 'eksenler']);

/** Word'ün Seçim Bölmesi'nde görünen ad */
function parcaAdi(anahtar: string, ogeler: readonly WordOgesi[]): string {
  if (anahtar === 'izgara') return 'Izgara';
  if (anahtar === 'eksenler') return 'Eksenler';
  const yazi = ogeler.flatMap((o) => (o.tur === 'satir' ? o.kosumlar.map((k) => k.metin) : o.tur === 'not' ? [o.metin.replace(/\s+/g, ' ')] : [])).join('').trim();
  if (yazi) return yazi.slice(0, 60);
  const o = ogeler[0];
  if (ogeler.length === 1 && o.tur === 'yol') return o.elips ? (o.elips.rx < 8 ? 'Nokta' : 'Çember') : ikiUc(o) ? 'Çizgi' : 'Şekil';
  return 'Şekil';
}

/**
 * Sayfayı Word'de ayrı ayrı seçilecek parçalara ayırır (çizim sırasıyla: sonraki öndedir). Aynı gruptaki nesnelerin
 * (`sekilGruplari`; yoksa aynı nesnenin) parçaları bir grupta toplanır.
 */
export function wordParcalari(sayfa: VektorSayfa, sekilGruplari?: ReadonlyMap<string, SekilGrubu>): WordParcasi[] {
  const gruplar = new Map<string, WordOgesi[]>();
  const sahipler = new Map<string, string>();
  sayfa.ogeler.forEach((o, i) => {
    const anahtar = o.parca ?? `oge-${i}`;
    let liste = gruplar.get(anahtar);
    if (!liste) gruplar.set(anahtar, (liste = []));
    if (o.nesne) sahipler.set(anahtar, o.nesne);
    if (o.tur === 'yol') {
      const kirpilan = yolKirp(o, sayfa.genislik, sayfa.yukseklik);
      liste.push(...(DUZ_PARCALAR.has(anahtar) ? kirpilan : kirpilan.flatMap(cizgilereAyir)));
    } else if (o.tur === 'resim') liste.push(o);
    else if (o.not) {
      const y = o.y + (o.olcu?.taban ?? 0);
      if (!liste.length) liste.push({ tur: 'not', ...o.not, y, boy: o.boy, kalin: o.kalin, egik: !!o.egik, altiCizili: !!o.altiCizili, renk: o.renk });
    }
    else if (o.x > -o.boy && o.y > -o.boy && o.x < sayfa.genislik + o.boy && o.y < sayfa.yukseklik + o.boy) liste.push(yaziSatiri(o));
  });
  const sonuc: WordParcasi[] = [];
  const birlikte = new Map<string, WordParcasi>();
  for (const [anahtar, ham] of Array.from(gruplar)) {
    const ogeler = yazilariBirlestir(yollariBirlestir(ham, DUZ_PARCALAR.has(anahtar)));
    const kalan = ogeler.filter((o) => o.tur !== 'resim');
    // Görseller gruplanmaz (docx görseli ayrı bir çalıştır olarak ekler)
    ogeler.forEach((o) => { if (o.tur === 'resim') sonuc.push({ ad: 'Görsel', ogeler: [o] }); });
    if (!kalan.length) continue;
    // Birden çok satırı ya da süsü (kesir çizgisi, kök) olan etikette yerler tutsun diye yazı ekrandaki enine sığdırılır
    if (kalan.length > 1 && anahtar !== 'eksenler') kalan.forEach((o) => { if (o.tur === 'satir') o.sigdir = true; });
    const parca: WordParcasi = { ad: parcaAdi(anahtar, kalan), ogeler: kalan };
    const sahip = sahipler.get(anahtar);
    if (!sahip) { sonuc.push(parca); continue; }
    const grup = sekilGruplari?.get(sahip) ?? { anahtar: sahip, ad: parca.ad };
    const eldeki = birlikte.get(grup.anahtar);
    if (eldeki?.altlar) { eldeki.altlar.push(parca); continue; }
    const yeni: WordParcasi = { ad: grup.ad, ogeler: [], altlar: [parca] };
    birlikte.set(grup.anahtar, yeni);
    sonuc.push(yeni);
  }
  sonuc.forEach((p, i) => { if (p.altlar?.length === 1) sonuc[i] = p.altlar[0]; });
  const z = sayfa.zemin;
  if (z && Math.min(z.r, z.g, z.b) < 250) {
    const W = sayfa.genislik, H = sayfa.yukseklik;
    sonuc.unshift({
      ad: 'Zemin',
      ogeler: [{
        tur: 'yol', dolgu: { ...z, a: 1 }, cizgi: null, kalinlik: 0, kesik: null, uc: 'butt', birlesim: 'miter', ciftTek: false,
        yol: yolaCevir([[[0, 0], [W, 0], [W, H], [0, H]]], true),
      }],
    });
  }
  return sonuc;
}

/* ------------------------------------------------------------------------------------------------------ XML */

const el = (ad: string, oznitelik?: Record<string, string | number> | null, ...cocuklar: (XmlNesnesi | string | null)[]): XmlNesnesi =>
  ({ [ad]: [...(oznitelik ? [{ _attr: oznitelik }] : []), ...cocuklar.filter((c) => c !== null)] });

const iki = (n: number) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0').toUpperCase();
const onaltilik = (r: Renk) => iki(r.r) + iki(r.g) + iki(r.b);
/** Word yazısında saydamlık yoktur: beyaz kâğıda karıştırılır */
const yaziRengi = ({ r, g, b, a }: Renk) => onaltilik({ r: r * a + 255 * (1 - a), g: g * a + 255 * (1 - a), b: b * a + 255 * (1 - a), a: 1 });
const boya = (r: Renk | null): XmlNesnesi =>
  r ? el('a:solidFill', null, el('a:srgbClr', { val: onaltilik(r) }, r.a < 0.995 ? el('a:alpha', { val: Math.round(r.a * 100000) }) : null)) : el('a:noFill');

/** Kesik çizginin en yakın Word deseni */
export function kesikDeseni(kesik: readonly number[], kalinlik: number): string {
  const w = Math.max(0.01, kalinlik);
  const dolu = (kesik[0] ?? 0) / w, bosluk = (kesik[1] ?? kesik[0] ?? 0) / w;
  if (dolu <= 1.6) return bosluk <= 2 ? 'sysDot' : 'dot';
  if (dolu <= 3.4) return 'sysDash';
  return dolu <= 6.5 ? 'dash' : 'lgDash';
}

function cizgiXml(o: YolOgesi, olcek: number): XmlNesnesi {
  if (!o.cizgi) return el('a:ln', null, el('a:noFill'));
  const uc = o.kesik ? 'flat' : o.uc === 'round' ? 'rnd' : o.uc === 'square' ? 'sq' : 'flat';
  return el('a:ln', { w: Math.max(3175, Math.round(o.kalinlik * olcek)), cap: uc },
    boya(o.cizgi),
    o.kesik ? el('a:prstDash', { val: kesikDeseni(o.kesik, o.kalinlik) }) : null,
    o.birlesim === 'round' ? el('a:round') : o.birlesim === 'bevel' ? el('a:bevel') : el('a:miter', { lim: 800000 }));
}

interface Yer { x: number; y: number; w: number; h: number; aci: number }
type Kimlik = { id: number; ad: string } | null;
interface Cizilen { yer: Yer; icerik: (kimlik: Kimlik) => XmlNesnesi; grup?: boolean }

const tam = (n: number) => Math.round(n);

/** Şeklin kendisi (wps:wsp); grup içindeki şeklin kimliği vardır */
const sekil = (kimlik: Kimlik, tur: XmlNesnesi, ozellik: XmlNesnesi[], govde: XmlNesnesi[]): XmlNesnesi =>
  el('wps:wsp', null, kimlik ? el('wps:cNvPr', { id: kimlik.id, name: kimlik.ad }) : null, tur, el('wps:spPr', null, ...ozellik), ...govde);

const xfrm = (yer: Yer, grupta: boolean, cevir: Record<string, string> = {}): XmlNesnesi =>
  el('a:xfrm', { ...(yer.aci ? { rot: yer.aci } : {}), ...cevir },
    el('a:off', { x: grupta ? yer.x : 0, y: grupta ? yer.y : 0 }), el('a:ext', { cx: yer.w, cy: yer.h }));
const hazir = (ad: string) => el('a:prstGeom', { prst: ad }, el('a:avLst'));

function yolCiz(o: YolOgesi, y: WordYerlesimi): Cizilen {
  const X = (v: number) => tam(y.ox + v * y.olcek), Y = (v: number) => tam(y.oy + v * y.olcek);
  const dolgu = boya(o.dolgu), cizgi = cizgiXml(o, y.olcek);
  const uclar = ikiUc(o);
  if (uclar) {
    const [[x0, y0], [x1, y1]] = uclar;
    const yer = { x: Math.min(X(x0), X(x1)), y: Math.min(Y(y0), Y(y1)), w: Math.abs(X(x1) - X(x0)), h: Math.abs(Y(y1) - Y(y0)), aci: 0 };
    const cevir = { ...(x1 < x0 ? { flipH: '1' } : {}), ...(y1 < y0 ? { flipV: '1' } : {}) };
    return { yer, icerik: (k) => sekil(k, el('wps:cNvCnPr'), [xfrm(yer, !!k, cevir), hazir('line'), el('a:noFill'), cizgi], [el('wps:bodyPr')]) };
  }
  if (o.elips) {
    const { cx, cy, rx, ry } = o.elips;
    const yer = { x: X(cx - rx), y: Y(cy - ry), w: tam(2 * rx * y.olcek), h: tam(2 * ry * y.olcek), aci: 0 };
    return { yer, icerik: (k) => sekil(k, el('wps:cNvSpPr'), [xfrm(yer, !!k), hazir('ellipse'), dolgu, cizgi], [el('wps:bodyPr')]) };
  }
  const kutu = yolKutusu(o.yol);
  const yer = { x: X(kutu.x0), y: Y(kutu.y0), w: Math.max(1, X(kutu.x1) - X(kutu.x0)), h: Math.max(1, Y(kutu.y1) - Y(kutu.y0)), aci: 0 };
  const nokta = (px: number, py: number) => el('a:pt', { x: X(px) - yer.x, y: Y(py) - yer.y });
  const komutlar = o.yol.map((k) =>
    k.op === 'M' ? el('a:moveTo', null, nokta(k.p[0], k.p[1]))
      : k.op === 'L' ? el('a:lnTo', null, nokta(k.p[0], k.p[1]))
        : k.op === 'C' ? el('a:cubicBezTo', null, nokta(k.p[0], k.p[1]), nokta(k.p[2], k.p[3]), nokta(k.p[4], k.p[5]))
          : el('a:close'));
  const bicim = el('a:custGeom', null, el('a:avLst'), el('a:gdLst'), el('a:ahLst'), el('a:cxnLst'), el('a:rect', { l: '0', t: '0', r: 'r', b: 'b' }),
    el('a:pathLst', null, el('a:path', { w: yer.w, h: yer.h }, ...komutlar)));
  return { yer, icerik: (k) => sekil(k, el('wps:cNvSpPr'), [xfrm(yer, !!k), bicim, dolgu, cizgi], [el('wps:bodyPr')]) };
}

/** Arial'de satırın eni (px); ölçülemezse ekrandaki eni */
let _olcuTuvali: CanvasRenderingContext2D | null | undefined;
function arialGenisligi(s: Pick<YaziSatiri, 'kosumlar' | 'genislik'>): number {
  if (_olcuTuvali === undefined) _olcuTuvali = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  const ctx = _olcuTuvali;
  if (!ctx) return s.genislik;
  return s.kosumlar.reduce((t, k) => {
    ctx.font = `${k.egik ? 'italic ' : ''}${k.kalin ? 700 : 400} ${k.boy}px ${YAZI_TIPI}, sans-serif`;
    return t + ctx.measureText(k.metin).width;
  }, 0);
}

/** Koşumun (w:r) yazı özellikleri; boy ve yükseltme yarım puntodur, `en` harf genişliğinin yüzdesidir */
function yaziOzellikleri(r: { kalin: boolean; egik: boolean; altiCizili?: boolean; renk: Renk }, boy: number, yukari = 0, en = 100): XmlNesnesi {
  return el('w:rPr', null,
    el('w:rFonts', { 'w:ascii': YAZI_TIPI, 'w:hAnsi': YAZI_TIPI, 'w:eastAsia': YAZI_TIPI, 'w:cs': YAZI_TIPI }),
    r.kalin ? el('w:b') : null, r.egik ? el('w:i') : null, el('w:noProof'),
    el('w:color', { 'w:val': yaziRengi(r.renk) }),
    en === 100 ? null : el('w:w', { 'w:val': en }),
    yukari ? el('w:position', { 'w:val': yukari }) : null,
    el('w:sz', { 'w:val': boy }), el('w:szCs', { 'w:val': boy }),
    r.altiCizili ? el('w:u', { 'w:val': 'single' }) : null);
}

const metinKutusu = (kimlik: Kimlik, yer: Yer, paragraflar: XmlNesnesi[], govde: Record<string, string>): XmlNesnesi =>
  sekil(kimlik, el('wps:cNvSpPr', { txBox: '1' }),
    [xfrm(yer, !!kimlik), hazir('rect'), el('a:noFill'), el('a:ln', null, el('a:noFill'))],
    [
      el('wps:txbx', null, el('w:txbxContent', null, ...paragraflar)),
      el('wps:bodyPr', { rot: '0', vert: 'horz', lIns: '0', tIns: '0', rIns: '0', bIns: '0', anchorCtr: '0', ...govde }, el('a:spAutoFit')),
    ]);

/** Tuvalde notun satır aralığı, yazı boyunun katı (formulDizgisi.notDizgisi) */
const NOT_SATIR_ARALIGI = 1.28;

function notCiz(n: NotMetni, y: WordYerlesimi): Cizilen {
  const paragraflar = n.metin.split('\n');
  const eni = (metin: string) => arialGenisligi({ kosumlar: [{ ...n, metin, yukari: 0 }], genislik: [...metin].length * n.boy * 0.55 });
  // Word'de alt satıra kayan notun yaklaşık satır sayısı (kutu yazıya göre kendiliğinden uzar, kısalır)
  const satirSayisi = n.sar ? paragraflar.reduce((t, p) => t + Math.max(1, Math.ceil(eni(p) / Math.max(1, n.genislik) - 0.02)), 0) : paragraflar.length;
  const genislik = n.sar ? n.genislik + 2 : Math.max(1, ...paragraflar.map(eni)) + 2;
  const fazla = n.genislik - genislik;
  const sol = n.sol + (n.sar || n.hiza === 'left' ? 0 : n.hiza === 'center' ? fazla / 2 : fazla);
  const aralik = n.boy * NOT_SATIR_ARALIGI;
  // Word fazla satır aralığını yazının altına koyar
  const ust = n.y - n.boy * TABAN_PAYI;
  const yer: Yer = { x: tam(y.ox + sol * y.olcek), y: tam(y.oy + ust * y.olcek), w: tam(genislik * y.olcek), h: tam(satirSayisi * aralik * y.olcek), aci: 0 };
  const boy = Math.max(2, tam((n.boy * y.olcek * 2) / EMU_PUNTO));
  const xml = paragraflar.map((p) => el('w:p', null,
    el('w:pPr', null,
      el('w:spacing', { 'w:before': 0, 'w:after': 0, 'w:line': tam((240 * NOT_SATIR_ARALIGI) / SATIR_YUKSEKLIGI), 'w:lineRule': 'auto' }),
      el('w:jc', { 'w:val': n.hiza }),
      p ? null : yaziOzellikleri(n, boy)),
    p ? el('w:r', null, yaziOzellikleri(n, boy), el('w:t', { 'xml:space': 'preserve' }, p)) : null));
  return { yer, icerik: (kimlik) => metinKutusu(kimlik, yer, xml, { wrap: n.sar ? 'square' : 'none', anchor: 't' }) };
}

function yaziCiz(s: YaziSatiri, y: WordYerlesimi): Cizilen {
  const arial = arialGenisligi(s);
  const oran = s.sigdir && arial > 0 ? Math.min(1.25, Math.max(0.75, s.genislik / arial)) : 1;
  const genislik = arial * oran + 1;
  const yukseklik = s.boy * SATIR_YUKSEKLIGI;
  const { u, v } = eksenler(s.aci);
  // Kutunun merkezi, taban çizgisindeki hizalama noktasından bulunur; Word kutuyu merkezinden döndürür
  const k = s.hiza === 'left' ? genislik / 2 : s.hiza === 'right' ? -genislik / 2 : 0;
  const d = yukseklik / 2 - s.boy * TABAN_PAYI;
  const mx = s.x + u[0] * k + v[0] * d, my = s.y + u[1] * k + v[1] * d;
  const w = tam(genislik * y.olcek), h = tam(yukseklik * y.olcek);
  const yer: Yer = {
    x: tam(y.ox + mx * y.olcek - w / 2), y: tam(y.oy + my * y.olcek - h / 2), w, h,
    aci: Math.abs(s.aci) < 0.05 ? 0 : tam(((-s.aci % 360) + 360) % 360 * 60000),
  };
  const yarimPunto = (px: number) => tam((px * y.olcek * 2) / EMU_PUNTO);
  const kosumlar = s.kosumlar.map((r) => {
    const yukari = yarimPunto(r.yukari);
    const boy = Math.max(2, yarimPunto(r.boy));
    return el('w:r', null,
      yaziOzellikleri(r, boy, yukari, Math.abs(oran - 1) > 0.02 ? tam(oran * 100) : 100),
      el('w:t', { 'xml:space': 'preserve' }, r.metin));
  });
  const paragraf = el('w:p', null,
    el('w:pPr', null, el('w:spacing', { 'w:before': 0, 'w:after': 0, 'w:line': 240, 'w:lineRule': 'auto' }), el('w:jc', { 'w:val': s.hiza })),
    ...kosumlar);
  return { yer, icerik: (kimlik) => metinKutusu(kimlik, yer, [paragraf], { wrap: 'none', anchor: 'ctr' }) };
}

const A_AD_ALANI = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const SEKIL_TURU = 'http://schemas.microsoft.com/office/word/2010/wordprocessingShape';
const GRUP_TURU = 'http://schemas.microsoft.com/office/word/2010/wordprocessingGroup';
/** Word'ün yeni şekle verdiği sıra; sonraki şekil öndedir */
const ILK_SIRA = 251658240;
export const wordSirasi = (kimlik: number) => ILK_SIRA + kimlik * 1024;

/** Parçanın şekli: tek ilkel şeklin kendisi, birden çoğu (ya da alt parçalar) grup */
function parcaCiz(parca: WordParcasi, yerlesim: WordYerlesimi, yeniKimlik: () => number): Cizilen | null {
  const cocuklar = parca.altlar
    ? parca.altlar.flatMap((p) => { const c = parcaCiz(p, yerlesim, yeniKimlik); return c ? [{ c, ad: p.ad }] : []; })
    : parca.ogeler.flatMap((o, i) => {
        const c = o.tur === 'yol' ? yolCiz(o, yerlesim) : o.tur === 'satir' ? yaziCiz(o, yerlesim) : o.tur === 'not' ? notCiz(o, yerlesim) : null;
        return c ? [{ c, ad: `${parca.ad} ${i + 1}` }] : [];
      });
  if (cocuklar.length < 2) return cocuklar[0]?.c ?? null;
  const kutu = bosKutu();
  cocuklar.forEach(({ c: { yer } }) => { buyut(kutu, yer.x, yer.y); buyut(kutu, yer.x + yer.w, yer.y + yer.h); });
  const yer: Yer = { x: kutu.x0, y: kutu.y0, w: Math.max(1, kutu.x1 - kutu.x0), h: Math.max(1, kutu.y1 - kutu.y0), aci: 0 };
  return {
    yer, grup: true,
    // Çocuklar kâğıt konumuyla yazılır: grubun iç koordinatı kâğıdınkidir
    icerik: (kimlik) => el(kimlik ? 'wpg:grpSp' : 'wpg:wgp', null,
      kimlik ? el('wpg:cNvPr', { id: kimlik.id, name: kimlik.ad }) : null,
      el('wpg:cNvGrpSpPr'),
      el('wpg:grpSpPr', null, el('a:xfrm', null,
        el('a:off', { x: kimlik ? yer.x : 0, y: kimlik ? yer.y : 0 }), el('a:ext', { cx: yer.w, cy: yer.h }),
        el('a:chOff', { x: yer.x, y: yer.y }), el('a:chExt', { cx: yer.w, cy: yer.h }))),
      ...cocuklar.map(({ c, ad }) => c.icerik({ id: yeniKimlik(), ad }))),
  };
}

/**
 * Parçayı kâğıda yerleştiren çalıştır (w:r). Görsel parçalarını çağıran ekler. `yedek`: Word şekillerini tanımayan
 * görüntüleyicinin göstereceği öğeler.
 */
export function parcaXml(parca: WordParcasi, yerlesim: WordYerlesimi, yeniKimlik: () => number, yedek: XmlNesnesi[] = []): XmlNesnesi | null {
  const cizilen = parcaCiz(parca, yerlesim, yeniKimlik);
  if (!cizilen) return null;
  const { yer: g, grup } = cizilen;
  const kimlik = yeniKimlik();
  const icerik = cizilen.icerik(null);
  const capa = { distT: 0, distB: 0, distL: 0, distR: 0, simplePos: 0, relativeHeight: wordSirasi(kimlik), behindDoc: 0, locked: 0, layoutInCell: 1, allowOverlap: 1 };
  return el('w:r', null,
    el('w:rPr', null, el('w:noProof')),
    el('mc:AlternateContent', null,
      el('mc:Choice', { Requires: grup ? 'wpg' : 'wps' },
        el('w:drawing', null,
          el('wp:anchor', capa,
            el('wp:simplePos', { x: 0, y: 0 }),
            el('wp:positionH', { relativeFrom: 'page' }, el('wp:posOffset', null, String(g.x))),
            el('wp:positionV', { relativeFrom: 'page' }, el('wp:posOffset', null, String(g.y))),
            el('wp:extent', { cx: g.w, cy: g.h }),
            el('wp:effectExtent', { l: 0, t: 0, r: 0, b: 0 }),
            el('wp:wrapNone'),
            el('wp:docPr', { id: kimlik, name: parca.ad }),
            el('wp:cNvGraphicFramePr'),
            el('a:graphic', { 'xmlns:a': A_AD_ALANI }, el('a:graphicData', { uri: grup ? GRUP_TURU : SEKIL_TURU }, icerik))))),
      { 'mc:Fallback': yedek }));
}
