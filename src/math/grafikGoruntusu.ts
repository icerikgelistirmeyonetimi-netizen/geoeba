// FONKSİYON GRAFİĞİNİN DÖNÜŞÜM GÖRÜNTÜSÜ (kullanıcı, 8 Aralık 2026: "dönüşüm araçları fonksiyon çizgileri ile çalışmıyor,
// nesne olarak o da seçilebilmeliydi").
//
// Yansıma, Öteleme ve Döndürme araçları (ve aynı yazılı komutlar) fonksiyon grafiğini de dönüştürür. Görüntü kaynağa ve
// aynaya / vektöre / merkeze BAĞLIDIR; onlar değişince görüntü de yenilenir:
//   - Görüntü y = g(x) biçiminde yazılabiliyorsa FONKSİYONDUR: f(x) = x^2, (2; 3) ötelemesiyle g(x) = (x - 2)^2 + 3.
//     Doğrunun görüntüsü (düşey değilse) her dönüşümde doğrudur: denklemi yazılır.
//   - Yazılamıyorsa (30° dönmüş parabol, y = x'e göre yansıma) EĞRİDİR: kaynağın grafiği dönüştürülerek çizilir.
// Formül elle değiştirilirse bağ çözülür (polinomUydurma ile aynı kural). Saf modül: React'e bağlı değildir.

import type { AfinMatris, CurveObject, DonusumKurali, FunctionObject, GrafikGoruntusu, MathObject, Point2D } from '@/types/math';
import { createId } from '@/state/ids';
import { type DonusumOrtami, donusmusNokta } from './commandBindings';
import { dogruKatsayilari, fonksiyonDogrusu } from './dogrusalFonksiyon';
import { araligiCoz, type TanimAraligi } from './fonksiyonAraligi';
import { type DunyaKutusu, fonksiyonParcalari } from './fonksiyonCizimi';
import { functionLabel, functionNameOf, functionNameOwner, nextFunctionColor, nextFunctionName, relabelFunction, withUserFunctions } from './functionNames';
import { donusmusIfade, terimleriYaz } from './ifadeDonusumu';
import { compileMathExpression } from './parser';
import { egriParcalari } from './parametrikEgri';
import { surguKapsami } from './surguKapsami';

export type GrafikNesnesi = FunctionObject | CurveObject;
type Kapsam = Record<string, number>;

const EPS = 1e-9;

export const grafikMi = (o: MathObject | undefined): o is GrafikNesnesi => o?.type === 'function' || o?.type === 'curve';
export const grafikGoruntusuMu = (o: MathObject | undefined): o is GrafikNesnesi & { goruntu: GrafikGoruntusu } => grafikMi(o) && !!o.goruntu;

/** Görüntünün dayandığı nesneler: kaynak grafik, ayna / merkez / vektör noktaları, ayna fonksiyonu, sürgüler. */
export function goruntuBagimliliklari(g: GrafikGoruntusu): string[] {
  const k = g.kural;
  const dolu = (ids: (string | undefined)[]) => ids.filter((id): id is string => !!id);
  switch (k.kind) {
    case 'reflect': return dolu([g.kaynakId, ...(k.axisPointIds ?? []), k.centerId, k.axisFunctionId]);
    case 'rotate': return dolu([g.kaynakId, k.centerId, k.sliderId]);
    case 'translate': return dolu([g.kaynakId, ...(k.vectorPointIds ?? []), k.xSliderId, k.ySliderId, k.lengthSliderId]);
    case 'dilate': return dolu([g.kaynakId, k.centerId, k.sliderId]);
    default: return [g.kaynakId];
  }
}

// ---------------------------------------------------------------------------
// Afin matris
// ---------------------------------------------------------------------------

const uygula = (m: AfinMatris, p: Point2D): Point2D => ({ x: m[0] * p.x + m[1] * p.y + m[4], y: m[2] * p.x + m[3] * p.y + m[5] });

/** Önce n, sonra m. */
function carp(m: AfinMatris, n: AfinMatris): AfinMatris {
  const o = uygula(m, { x: n[4], y: n[5] });
  return [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3], o.x, o.y];
}

function tersi(m: AfinMatris): AfinMatris | null {
  const det = m[0] * m[3] - m[1] * m[2];
  if (!Number.isFinite(det) || Math.abs(det) < 1e-12) return null;
  const [a, b, c, d] = [m[3] / det, -m[1] / det, -m[2] / det, m[0] / det];
  return [a, b, c, d, -(a * m[4] + b * m[5]), -(c * m[4] + d * m[5])];
}

const yakin = (m: readonly number[] | undefined, n: readonly number[] | undefined) =>
  !!m && !!n && m.length === n.length && m.every((v, i) => Math.abs(v - n[i]) < 1e-10);

/** Kuralın sahnedeki ŞİMDİKİ matrisi; ayna fonksiyonu doğrusal değilse null. Eksik noktada hata atar. */
function kuralMatrisi(kural: DonusumKurali, ortam: DonusumOrtami): AfinMatris | null {
  const o = donusmusNokta(kural, { x: 0, y: 0 }, ortam);
  const i = donusmusNokta(kural, { x: 1, y: 0 }, ortam);
  const j = donusmusNokta(kural, { x: 0, y: 1 }, ortam);
  if (!o || !i || !j) return null;
  // sin 180° gibi kayan nokta kırıntıları fonksiyon biçimini bozmasın
  const t = (n: number) => { const r = Math.round(n); return Math.abs(n - r) < 1e-12 ? r + 0 : n; };
  const m: AfinMatris = [t(i.x - o.x), t(j.x - o.x), t(i.y - o.y), t(j.y - o.y), t(o.x), t(o.y)];
  return m.every(Number.isFinite) ? m : null;
}

// ---------------------------------------------------------------------------
// Görüntünün biçimi: fonksiyon ya da eğri
// ---------------------------------------------------------------------------

/** Tanım aralığı X = a·x + e ile taşınır; a < 0 ise uçlar yer değiştirir. */
function araligiDonustur(aralik: TanimAraligi | undefined, a: number, e: number): TanimAraligi | undefined {
  if (!aralik || (!aralik.alt?.trim() && !aralik.ust?.trim())) return undefined;
  const y = (n: number) => Number(n.toFixed(4)) || 0;
  const tasi = (s: string | undefined): string | undefined => {
    const metin = s?.trim().replace(/−/g, '-');
    if (!metin) return undefined;
    if (/^-?\d+(?:[.,]\d+)?$/.test(metin)) return String(y(a * Number(metin.replace(',', '.')) + e));
    const katli = Math.abs(a - 1) < EPS ? metin : Math.abs(a + 1) < EPS ? `-(${metin})` : `${y(a)}*(${metin})`;
    return y(e) === 0 ? katli : `${katli} ${e > 0 ? '+' : '-'} ${Math.abs(y(e))}`;
  };
  const ham = a > 0
    ? { alt: tasi(aralik.alt), ust: tasi(aralik.ust), altKapali: aralik.altKapali, ustKapali: aralik.ustKapali }
    : { alt: tasi(aralik.ust), ust: tasi(aralik.alt), altKapali: aralik.ustKapali, ustKapali: aralik.altKapali };
  return Object.fromEntries(Object.entries(ham).filter(([, v]) => v !== undefined)) as TanimAraligi;
}

/** Görüntü y = g(x) biçiminde yazılabiliyorsa ifadesi ve tanım aralığı. */
function fonksiyonBicimi(kok: FunctionObject, m: AfinMatris, kapsam: Kapsam): { ifade: string; aralik?: TanimAraligi } | null {
  const [a, b, c, d, e, f] = m;
  // Eksenlere paralel dönüşüm (öteleme, eksenlere ve noktaya göre yansıma, 180° dönme, homotete)
  if (Math.abs(b) < EPS && Math.abs(c) < EPS && Math.abs(a) > EPS) {
    const ifade = donusmusIfade(kok.expression, { a, e, d, f }, kapsam);
    return ifade === null ? null : { ifade, aralik: araligiDonustur(kok.tanimAraligi, a, e) };
  }
  // Doğrunun görüntüsü doğrudur (düşey olmadıkça fonksiyon)
  const dogru = dogruKatsayilari(kok.expression, kapsam);
  const yatay = dogru ? a + b * dogru.m : 0;
  if (!dogru || Math.abs(yatay) < 1e-6) return null;
  const egim = (c + d * dogru.m) / yatay, kayma = b * dogru.n + e;
  return {
    ifade: terimleriYaz([{ k: egim, govde: 'x' }, { k: d * dogru.n + f - egim * kayma, govde: '' }]),
    aralik: araligiDonustur(kok.tanimAraligi, yatay, kayma),
  };
}

/** Eğrinin t ifadeleri: çizimde kaynağın grafiği kullanılır; bunlar dosyada ve sürgü denetiminde geçerli bir karşılıktır. */
function egriIfadeleri(kok: GrafikNesnesi, m: AfinMatris): Pick<CurveObject, 'xIfade' | 'yIfade' | 'tAlt' | 'tUst'> {
  const [gx, gy, alt, ust] = kok.type === 'function'
    ? ['t', kok.expression.replace(/(?<![\p{L}_])x(?![\p{L}_])/gu, 't'), kok.tanimAraligi?.alt?.trim() || '-10', kok.tanimAraligi?.ust?.trim() || '10']
    : [kok.xIfade, kok.yIfade, kok.tAlt, kok.tUst];
  const bilesen = (p: number, q: number, r: number, yedek: string) => {
    const s = terimleriYaz([{ k: p, govde: `(${gx})` }, { k: q, govde: `(${gy})` }, { k: r, govde: '' }]);
    return s.length <= 300 ? s : yedek;
  };
  return { xIfade: bilesen(m[0], m[1], m[4], 't'), yIfade: bilesen(m[2], m[3], m[5], 't'), tAlt: alt, tUst: ust };
}

/** Eğrinin adı c, c1 … (parametrik eğriyle aynı); f' denmez: okulda f' türevdir. */
function egriAdi(objects: readonly MathObject[], haricId: string): string {
  const adlar = new Set(objects.filter((o) => o.id !== haricId).map((o) => o.label));
  let ad = 'c';
  for (let i = 1; adlar.has(ad); i++) ad = `c${i}`;
  return ad;
}

type Taslak = Pick<MathObject, 'id' | 'color' | 'visible' | 'showLabel' | 'createdAt'> & { thickness?: number; type?: MathObject['type']; label?: string };

interface Sahne { objects: readonly MathObject[]; kapsam: Kapsam; coz(id: string): GrafikNesnesi | undefined }

/** Kaynağın m ile görüntüsü; `eski` varsa kimliği, adı ve görünüşü korunur, değişmediyse AYNI nesne döner. */
function goruntuyuKur(kaynak: GrafikNesnesi, m: AfinMatris, bag: Pick<GrafikGoruntusu, 'kaynakId' | 'kural' | 'ad'>, eski: GrafikNesnesi | Taslak, sahne: Sahne): GrafikNesnesi {
  const { objects, kapsam } = sahne;
  // Eğri görüntünün görüntüsü asıl grafikten çizilir (iki kez y = x'e göre yansıyan grafik yeniden fonksiyon olur)
  const kokId = kaynak.type === 'curve' ? kaynak.goruntu?.kokId : undefined;
  const kokNesne = kokId ? sahne.coz(kokId) : undefined;
  const kok = kokNesne ?? kaynak;
  const km = kokNesne && kaynak.goruntu?.kokMatrisi ? carp(m, kaynak.goruntu.kokMatrisi) : m;

  const { id, color, visible, showLabel, createdAt, thickness } = eski;
  const ortak = 'locked' in eski && eski.locked !== undefined ? { locked: eski.locked } : {};
  const bicim = kok.type === 'function' ? fonksiyonBicimi(kok, km, kapsam) : null;
  if (bicim) {
    const { ifade, aralik } = bicim;
    if (eski.type === 'function') {
      const fn = eski as FunctionObject;
      if (fn.expression === ifade && yakin(fn.goruntu?.matris, m) && JSON.stringify(fn.tanimAraligi ?? null) === JSON.stringify(aralik ?? null)) return fn;
      const { tanimAraligi: _aralik, ...govde } = fn;
      return { ...govde, expression: ifade, label: relabelFunction(fn, ifade, objects), ...(aralik ? { tanimAraligi: aralik } : {}), goruntu: { ...bag, matris: m, ifade } };
    }
    const ad = bag.ad && !functionNameOwner(objects, bag.ad, id) ? bag.ad : nextFunctionName(objects);
    return {
      ...ortak, id, type: 'function', label: functionLabel(ad, ifade), expression: ifade, color, visible, showLabel, createdAt,
      ...(thickness !== undefined ? { thickness } : {}), ...(aralik ? { tanimAraligi: aralik } : {}), goruntu: { ...bag, ad, matris: m, ifade },
    };
  }
  const ifadeler = egriIfadeleri(kok, km);
  const goruntu: GrafikGoruntusu = { ...bag, matris: m, kokId: kok.id, kokMatrisi: km };
  if (eski.type === 'curve') {
    const egri = eski as CurveObject;
    const ayni = egri.goruntu?.kokId === kok.id && yakin(egri.goruntu.kokMatrisi, km) && yakin(egri.goruntu.matris, m)
      && (Object.keys(ifadeler) as (keyof typeof ifadeler)[]).every((k) => egri[k] === ifadeler[k]);
    return ayni ? egri : { ...egri, ...ifadeler, goruntu };
  }
  const ad = eski.type === 'function' ? functionNameOf(eski as FunctionObject) ?? bag.ad : bag.ad;
  return {
    ...ortak, id, type: 'curve', label: egriAdi(objects, id), color, visible, showLabel, createdAt,
    ...(thickness !== undefined ? { thickness } : {}), ...ifadeler, goruntu: { ...goruntu, ad },
  };
}

// ---------------------------------------------------------------------------
// Oluşturma ve güncelleme
// ---------------------------------------------------------------------------

function ortamKur(objects: readonly MathObject[]): DonusumOrtami {
  const byId = new Map(objects.map((o) => [o.id, o]));
  return {
    bul: (id) => byId.get(id),
    point: (id) => {
      const p = byId.get(id);
      if (p?.type !== 'point') throw new Error('Dönüşümün bağlı olduğu nokta bulunamadı.');
      return p;
    },
    dogru: (id) => fonksiyonDogrusu(objects, id),
  };
}

function bagsiz<T extends GrafikNesnesi>(o: T): T {
  const { goruntu: _goruntu, ...serbest } = o;
  return serbest as T;
}

/** Aynı kaynağın aynı kuralla görüntüsü zaten var mı? */
export function ayniGoruntu(objects: readonly MathObject[], kaynakId: string, kural: DonusumKurali): GrafikNesnesi | undefined {
  const anahtar = JSON.stringify(kural);
  return objects.find((o): o is GrafikNesnesi & { goruntu: GrafikGoruntusu } => grafikGoruntusuMu(o) && o.goruntu.kaynakId === kaynakId && JSON.stringify(o.goruntu.kural) === anahtar);
}

/** Yeni görüntü nesnesi (sahneye çağıran ekler). Ayna doğrusal değilse ya da nokta eksikse Türkçe iletili hata atar. */
export function yeniGrafikGoruntusu(objects: readonly MathObject[], kaynak: GrafikNesnesi, kural: DonusumKurali): GrafikNesnesi {
  return withUserFunctions(objects, () => {
    const m = kuralMatrisi(kural, ortamKur(objects));
    if (!m) throw new Error('Ayna olarak doğrusal bir fonksiyon seçin.');
    const byId = new Map(objects.map((o) => [o.id, o]));
    const coz = (id: string) => { const o = byId.get(id); return grafikMi(o) ? o : undefined; };
    const taslak: Taslak = {
      id: createId('func'), color: nextFunctionColor(objects), visible: true, showLabel: true, createdAt: Date.now(),
      ...(kaynak.thickness !== undefined ? { thickness: kaynak.thickness } : {}),
    };
    return goruntuyuKur(kaynak, m, { kaynakId: kaynak.id, kural, ad: nextFunctionName(objects) }, taslak, { objects, kapsam: surguKapsami(objects), coz });
  });
}

/**
 * Grafik görüntülerini kaynağın, aynanın, merkezin, vektörün ve sürgülerin ŞİMDİKİ hâline göre yeniler. Hiçbir şey
 * değişmediyse AYNI diziyi döndürür (çağıranlar başvuru eşitliğiyle "değişiklik yok" der).
 */
export function grafikGoruntuleriniGuncelle(objects: MathObject[]): MathObject[] {
  if (!objects.some(grafikGoruntusuMu)) return objects;
  return withUserFunctions(objects, () => {
    const byId = new Map(objects.map((o) => [o.id, o]));
    const ortam = ortamKur(objects);
    const kapsam = surguKapsami(objects);
    const cozulen = new Map<string, GrafikNesnesi>();
    const bekleyen = new Set<string>();
    const yenile = (o: GrafikNesnesi & { goruntu: GrafikGoruntusu }): GrafikNesnesi => {
      // Formül elle değiştirilmiş: artık kullanıcının yazdığı fonksiyondur
      if (o.type === 'function' && o.expression !== o.goruntu.ifade) return bagsiz(o);
      const kaynak = coz(o.goruntu.kaynakId);
      if (!kaynak) return bagsiz(o);
      try {
        const m = kuralMatrisi(o.goruntu.kural, ortam);
        const { kaynakId, kural, ad } = o.goruntu;
        return m ? goruntuyuKur(kaynak, m, { kaynakId, kural, ad }, o, { objects, kapsam, coz }) : o;
      } catch {
        // Ayna geçici olarak bozuldu (iki ucu üst üste): görüntü son yerinde bekler
        return o;
      }
    };
    const coz = (id: string): GrafikNesnesi | undefined => {
      const hazir = cozulen.get(id);
      if (hazir) return hazir;
      const o = byId.get(id);
      if (!grafikMi(o)) return undefined;
      if (!grafikGoruntusuMu(o) || bekleyen.has(id)) return o;
      bekleyen.add(id);
      const yeni = yenile(o);
      bekleyen.delete(id);
      cozulen.set(id, yeni);
      return yeni;
    };
    let degisti = false;
    const sonuc = objects.map((o) => {
      if (!grafikGoruntusuMu(o)) return o;
      const yeni = coz(o.id) ?? o;
      if (yeni !== o) degisti = true;
      return yeni;
    });
    return degisti ? sonuc : objects;
  });
}

// ---------------------------------------------------------------------------
// Çizim ve yazı
// ---------------------------------------------------------------------------

/** Eğri görüntünün görünen bölgedeki parçaları (dünya koordinatı): kaynağın grafiği örneklenip dönüştürülür. */
export function goruntuParcalari(egri: CurveObject, objects: readonly MathObject[], kapsam: Kapsam, kutu: DunyaKutusu, ornekSayisi: number): Point2D[][] {
  const { kokId, kokMatrisi: m } = egri.goruntu ?? {};
  const kok = objects.find((o) => o.id === kokId);
  if (!m || !grafikMi(kok)) return egriParcalari(egri, kapsam);
  if (kok.type === 'curve') return egriParcalari(kok, kapsam).map((parca) => parca.map((p) => uygula(m, p)));
  const ters = tersi(m);
  const f = compileMathExpression(kok.expression);
  if (!ters || !f) return [];
  // Görünen bölgenin kaynağın düzlemindeki karşılığı: grafik yalnız orada örneklenir (her yakınlıkta kesintisiz)
  const koseler = [[kutu.minX, kutu.minY], [kutu.maxX, kutu.minY], [kutu.maxX, kutu.maxY], [kutu.minX, kutu.maxY]].map(([x, y]) => uygula(ters, { x, y }));
  const aralik = araligiCoz(kok, kapsam);
  const kaynakKutusu: DunyaKutusu = {
    minX: Math.max(Math.min(...koseler.map((p) => p.x)), aralik?.alt ?? -Infinity),
    maxX: Math.min(Math.max(...koseler.map((p) => p.x)), aralik?.ust ?? Infinity),
    minY: Math.min(...koseler.map((p) => p.y)),
    maxY: Math.max(...koseler.map((p) => p.y)),
  };
  if (!(kaynakKutusu.minX < kaynakKutusu.maxX)) return [];
  const deger = (x: number) => { try { return f(x, kapsam); } catch { return NaN; } };
  return fonksiyonParcalari(deger, kaynakKutusu, ornekSayisi).map((parca) => parca.map((p) => uygula(m, p)));
}

/** "f(x)" (adlı fonksiyon) ya da grafiğin etiketi */
const kisaAd = (o: GrafikNesnesi): string => {
  const ad = o.type === 'function' ? functionNameOf(o) : undefined;
  return ad ? `${ad}(x)` : o.label || 'grafik';
};

/**
 * Eğri görüntünün denklemi ya da açıklaması. Yatay ve düşey yer değiştiriyorsa (y = ±x'e göre yansıma, 90° dönme)
 * "x = y^2" biçiminde denklem; değilse "f(x) grafiğinin yansıması".
 */
export function egriGoruntusuYazimi(egri: CurveObject, objects: readonly MathObject[], kapsam: Kapsam): { denklem: string } | { aciklama: string } | null {
  const g = egri.goruntu;
  if (!g) return null;
  const kok = objects.find((o) => o.id === g.kokId);
  if (g.kokMatrisi && kok?.type === 'function') {
    const [a, b, c, d, e, f] = g.kokMatrisi;
    if (Math.abs(a) < EPS && Math.abs(d) < EPS && Math.abs(c) > EPS) {
      const ifade = donusmusIfade(kok.expression, { a: c, e: f, d: b, f: e }, kapsam);
      if (ifade) return { denklem: ifade.replace(/(?<![\p{L}_])x(?![\p{L}_])/gu, 'y') };
    }
  }
  const kaynak = objects.find((o) => o.id === g.kaynakId);
  const ne = { reflect: 'yansıması', rotate: 'dönmüş hâli', translate: 'ötelenmiş hâli', dilate: 'homotetiği' }[g.kural.kind];
  return { aciklama: `${grafikMi(kaynak) ? kisaAd(kaynak) : 'grafik'} grafiğinin ${ne}` };
}
