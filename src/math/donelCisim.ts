import type { FunctionObject, MathObject, PointObject, PolygonObject } from '@/types/math';
import type { DonelEksen, DonelTanim, Edge3D, Face3D, Point3D, Solid3DObject } from '@/types/workspace3d';
import { compileMathExpression } from './parser';
import { surguKapsami } from './surguKapsami';
import { formatTurkishNumber } from './coordinates';

/*
 * DÖNEL CİSİMLER (lise; TEGM isteği: "Düzlemsel bir bölgenin bir eksen etrafında 0°'den 360°'ye kadar döndürülmesi
 * sürgüye bağlanarak oluşan 3B katı cismin hacim oluşumu izlenir").
 *
 * Bölge 2B çizimden gelir: bir çokgen ya da y = f(x) grafiği ile x ekseni arasında, x = a'dan x = b'ye kalan bölge.
 * Bölge düzlemde (3B'de zemin düzlemi z = 0) durur; x ekseni ya da y ekseni etrafında `aci` derece döndürülür.
 *
 *  - Profil: bölgenin sınırı (kapalı çokgen). Fonksiyon bölgesinde [(a, 0), (a, f(a)), …, (b, f(b)), (b, 0)]: ilk ve son
 *    nokta taban (x ekseni), aradakiler eğri. Bu yapı cismin kapaklarını şerit şerit üçgenlemek için korunur.
 *  - Dönme: rijit dönme. Yönü bölgenin eksenin hangi yanında kaldığına göre seçilir; bölge önce yukarı (z > 0) kalkar.
 *  - Cismin yerel koordinatları: yerel başlangıç noktası eksen üzerindeki "çapa"dır (bölgenin eksen boyunca orta
 *    noktası). Cisim kurulunca position = çapa: cisim bölgenin tam üstünde doğar. Taşıma, döndürme, yansıtma ve
 *    ölçekleme öteki cisimler gibi position / rotation üzerinden yürür (donusum3d.ts).
 *  - Hacim: çokgende Pappus (V = 2π · ∬|r| dA; kesin, π'li yazılabilir), fonksiyonda disk / kabuk yöntemi Simpson
 *    integraliyle (x ekseni: π∫f², y ekseni: 2π∫|x||f|). θ derecelik dönmede hacim tam dönüşün θ/360'ıdır.
 *  - Canlı bağ: `kaynakId` sahnede durdukça bölge ondan güncellenir (donelCisimleriniYenile; WorkspaceView).
 */

export type Nokta2 = { x: number; y: number };

/** Fonksiyon eğrisinin örnek aralığı sayısı */
export const DONEL_ORNEK = 96;
/** Tam dönüşteki dilim sayısı (yanal yüzeyin çevre yönündeki bölünmesi) */
export const DONEL_TAM_DILIM = 64;
/** Fonksiyon değerinin üst sınırı (taşan değerler bölgeyi geçersiz kılar) */
export const DONEL_EN_BUYUK_DEGER = 1000;
const SIMPSON_ARALIK = 400;
const EPS = 1e-9;

const eksenel = (p: Nokta2, e: DonelEksen) => (e === 'x' ? p.x : p.y);
const radyal = (p: Nokta2, e: DonelEksen) => (e === 'x' ? p.y : p.x);
const temiz = (n: number) => {
  const v = Math.round(n * 1e12) / 1e12;
  return v === 0 ? 0 : v;
};

/** Döndürme açısını 0–360 aralığına kıstırır (sayı değilse 0) */
export function donelAciSinirla(aci: number): number {
  return Number.isFinite(aci) ? Math.min(360, Math.max(0, aci)) : 0;
}

/* ------------------------------------------------------------------ ifade */

const derlenmis = new Map<string, ReturnType<typeof compileMathExpression>>();
function derle(ifade: string) {
  if (!derlenmis.has(ifade)) {
    if (derlenmis.size > 64) derlenmis.clear();
    derlenmis.set(ifade, compileMathExpression(ifade));
  }
  return derlenmis.get(ifade) ?? null;
}

/** f(x)'i sürgü kapsamıyla hesaplayan işlev; ifade çözümlenemezse null. Tanımsız noktada NaN döner. */
export function fonksiyonDegerlendirici(ifade: string, kapsam: Record<string, number>): ((x: number) => number) | null {
  const f = derle(ifade);
  if (!f) return null;
  return (x: number) => {
    try {
      const y = f(x, kapsam);
      return typeof y === 'number' ? y : NaN;
    } catch {
      return NaN;
    }
  };
}

/** Simpson kuralı (n çift); integrand bir noktada tanımsızsa NaN */
export function simpson(g: (x: number) => number, a: number, b: number, n = SIMPSON_ARALIK): number {
  const m = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / m;
  let toplam = g(a) + g(b);
  for (let i = 1; i < m; i++) toplam += (i % 2 === 1 ? 4 : 2) * g(a + i * h);
  return (toplam * h) / 3;
}

/* ------------------------------------------------------------------ profil */

/** Fonksiyon bölgesinin profili: [(a, 0), (a, f(a)), …, (b, f(b)), (b, 0)]; f aralıkta tanımsız ya da çok büyükse null */
export function fonksiyonProfili(ifade: string, a: number, b: number, kapsam: Record<string, number>): Nokta2[] | null {
  if (!(Number.isFinite(a) && Number.isFinite(b) && b - a > EPS)) return null;
  const f = fonksiyonDegerlendirici(ifade, kapsam);
  if (!f) return null;
  const egri: Nokta2[] = [];
  for (let i = 0; i <= DONEL_ORNEK; i++) {
    const x = i === DONEL_ORNEK ? b : a + ((b - a) * i) / DONEL_ORNEK;
    const y = f(x);
    if (!Number.isFinite(y) || Math.abs(y) > DONEL_EN_BUYUK_DEGER) return null;
    egri.push({ x: temiz(x), y: temiz(y) });
  }
  return [{ x: a, y: 0 }, ...egri, { x: b, y: 0 }];
}

/** Ardışık yinelenen köşeleri (ve sonu başa eşit köşeyi) atar */
function cokgenTemizle(noktalar: Nokta2[]): Nokta2[] {
  const out: Nokta2[] = [];
  for (const p of noktalar) {
    const son = out[out.length - 1];
    if (!son || Math.hypot(son.x - p.x, son.y - p.y) > EPS) out.push({ x: p.x, y: p.y });
  }
  while (out.length > 1 && Math.hypot(out[0].x - out[out.length - 1].x, out[0].y - out[out.length - 1].y) <= EPS) out.pop();
  return out;
}

/** Çokgenin profili (köşelerin 2B konumları; yükseklikleri z sayılmaz); çokgen ya da köşelerinden biri yoksa null */
export function cokgenProfili(objects: readonly MathObject[], cokgenId: string): Nokta2[] | null {
  const cokgen = objects.find((o): o is PolygonObject => o.id === cokgenId && o.type === 'polygon');
  if (!cokgen) return null;
  const noktalar = new Map(objects.filter((o): o is PointObject => o.type === 'point').map((p) => [p.id, p]));
  const koseler: Nokta2[] = [];
  for (const id of cokgen.pointIds) {
    const p = noktalar.get(id);
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return null;
    koseler.push({ x: p.x, y: p.y });
  }
  const temizlenmis = cokgenTemizle(koseler);
  return temizlenmis.length >= 3 ? temizlenmis : null;
}

/* --------------------------------------------------------- bölge ve ölçüler */

const capraz = (o: Nokta2, a: Nokta2, b: Nokta2) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

function ucgendeMi(p: Nokta2, a: Nokta2, b: Nokta2, c: Nokta2): boolean {
  const d1 = capraz(a, b, p);
  const d2 = capraz(b, c, p);
  const d3 = capraz(c, a, p);
  const eksi = d1 < -EPS || d2 < -EPS || d3 < -EPS;
  const arti = d1 > EPS || d2 > EPS || d3 > EPS;
  return !(eksi && arti);
}

/** Basit çokgeni kulak kesme yöntemiyle üçgenler (dizin üçlüleri); başaramazsa kalan köşeleri yelpazeyle tamamlar */
export function cokgenUcgenle(noktalar: readonly Nokta2[]): [number, number, number][] {
  const n = noktalar.length;
  if (n < 3) return [];
  let alan = 0;
  for (let i = 0; i < n; i++) {
    const p = noktalar[i];
    const q = noktalar[(i + 1) % n];
    alan += p.x * q.y - q.x * p.y;
  }
  const yon = alan >= 0 ? 1 : -1;
  const kalan = Array.from({ length: n }, (_, i) => i);
  const sonuc: [number, number, number][] = [];
  let koruma = 0;
  while (kalan.length > 3 && koruma++ < n * n + 10) {
    let kesildi = false;
    for (let i = 0; i < kalan.length; i++) {
      const ia = kalan[(i + kalan.length - 1) % kalan.length];
      const ib = kalan[i];
      const ic = kalan[(i + 1) % kalan.length];
      const a = noktalar[ia];
      const b = noktalar[ib];
      const c = noktalar[ic];
      const cr = capraz(a, b, c) * yon;
      if (Math.abs(cr) <= EPS) {
        // Doğrusal köşe: alanı sıfır, üçgen üretmeden atılır
        kalan.splice(i, 1);
        kesildi = true;
        break;
      }
      if (cr < 0) continue; // içbükey köşe
      let icerde = false;
      for (const j of kalan) {
        if (j === ia || j === ib || j === ic) continue;
        if (ucgendeMi(noktalar[j], a, b, c)) {
          icerde = true;
          break;
        }
      }
      if (icerde) continue;
      sonuc.push([ia, ib, ic]);
      kalan.splice(i, 1);
      kesildi = true;
      break;
    }
    if (!kesildi) break;
  }
  if (kalan.length === 3) sonuc.push([kalan[0], kalan[1], kalan[2]]);
  else for (let i = 1; i < kalan.length - 1; i++) sonuc.push([kalan[0], kalan[i], kalan[i + 1]]);
  return sonuc;
}

/**
 * Bölgenin (kapak yüzünün) üçgenleri: çokgende profilin kendisi kulak kesmeyle; fonksiyon bölgesinde her örnek
 * aralığı eğri ile taban arasında bir şerittir (taban: profilin ilk ve son noktasından geçen doğru). Eğri tabanı
 * kesiyorsa şerit kesişim noktasında ikiye bölünür.
 */
export function bolgeUcgenleri(t: Pick<DonelTanim, 'kaynak' | 'profil'>): { noktalar: Nokta2[]; ucgenler: [number, number, number][] } {
  const profil = t.profil;
  if (t.kaynak !== 'fonksiyon' || profil.length < 4) return { noktalar: [...profil], ucgenler: cokgenUcgenle(profil) };
  const p0 = profil[0];
  const p1 = profil[profil.length - 1];
  const uzunluk = Math.hypot(p1.x - p0.x, p1.y - p0.y);
  if (!(uzunluk > EPS)) return { noktalar: [...profil], ucgenler: cokgenUcgenle(profil) };
  const u = { x: (p1.x - p0.x) / uzunluk, y: (p1.y - p0.y) / uzunluk };
  const egri = profil.slice(1, -1);
  const noktalar: Nokta2[] = [];
  const ucgenler: [number, number, number][] = [];
  const ekle = (p: Nokta2) => noktalar.push(p) - 1;
  const ayak = (c: Nokta2): Nokta2 => {
    const s = (c.x - p0.x) * u.x + (c.y - p0.y) * u.y;
    return { x: p0.x + s * u.x, y: p0.y + s * u.y };
  };
  const uzaklik = (c: Nokta2) => u.x * (c.y - p0.y) - u.y * (c.x - p0.x);
  for (let i = 0; i < egri.length - 1; i++) {
    const c0 = egri[i];
    const c1 = egri[i + 1];
    const f0 = ayak(c0);
    const f1 = ayak(c1);
    const d0 = uzaklik(c0);
    const d1 = uzaklik(c1);
    if (d0 * d1 < 0) {
      const k = d0 / (d0 - d1);
      const kok = { x: c0.x + (c1.x - c0.x) * k, y: c0.y + (c1.y - c0.y) * k };
      const ki = ekle(kok);
      ucgenler.push([ekle(f0), ekle(c0), ki], [ki, ekle(c1), ekle(f1)]);
    } else {
      const a = ekle(f0);
      const b = ekle(c0);
      const c = ekle(c1);
      const d = ekle(f1);
      ucgenler.push([a, b, c], [a, c, d]);
    }
  }
  return { noktalar, ucgenler };
}

export interface BolgeOlculeri {
  /** Bölgenin alanı */
  alan: number;
  /** ∬ r dA (r: eksene işaretli uzaklık) */
  moment: number;
  /** ∬ |r| dA: hacim = 2π · bu (Pappus) */
  mutlakMoment: number;
}

/** Bölgenin alanı ve eksene göre birinci momentleri */
export function bolgeOlculeri(t: Pick<DonelTanim, 'kaynak' | 'profil' | 'eksen'>): BolgeOlculeri {
  const e = t.eksen;
  if (t.kaynak !== 'fonksiyon') {
    // Shoelace: A = ½Σ(xᵢyᵢ₊₁ − xᵢ₊₁yᵢ), ∬ r dA = ⅙Σ(xᵢyᵢ₊₁ − xᵢ₊₁yᵢ)(rᵢ + rᵢ₊₁); saat yönündeyse ikisi de ters işaretlidir
    const p = t.profil;
    let alan = 0;
    let moment = 0;
    for (let i = 0; i < p.length; i++) {
      const a = p[i];
      const b = p[(i + 1) % p.length];
      const c = a.x * b.y - b.x * a.y;
      alan += c;
      moment += c * (radyal(a, e) + radyal(b, e));
    }
    alan /= 2;
    moment /= 6;
    if (alan < 0) {
      alan = -alan;
      moment = -moment;
    }
    return { alan, moment, mutlakMoment: Math.abs(moment) };
  }
  const { noktalar, ucgenler } = bolgeUcgenleri(t);
  let alan = 0;
  let moment = 0;
  let mutlakMoment = 0;
  for (const [i, j, k] of ucgenler) {
    const a = noktalar[i];
    const b = noktalar[j];
    const c = noktalar[k];
    const A = Math.abs(capraz(a, b, c)) / 2;
    const r = (radyal(a, e) + radyal(b, e) + radyal(c, e)) / 3;
    alan += A;
    moment += A * r;
    mutlakMoment += A * Math.abs(r);
  }
  return { alan, moment, mutlakMoment };
}

/**
 * Bölge döndürülmeye uygun mu? Uygun değilse öğretmene gösterilecek ileti. Çokgen dönme ekseninin bir yanında
 * kalmalı (eksene değebilir); fonksiyon bölgesi x ekseni etrafında her zaman döner (her dilim eksene dayanır), y ekseni
 * etrafında [a, b] aralığı y eksenini kesmemeli.
 */
export function donelBolgeHatasi(t: Pick<DonelTanim, 'kaynak' | 'profil' | 'eksen'>): string | null {
  if (t.profil.length < 3) return 'Bölge en az üç köşeli olmalı.';
  if (!(bolgeOlculeri(t).alan > 1e-9)) return 'Bölgenin alanı sıfır: içi dolu bir bölge seçin.';
  if (t.kaynak === 'cokgen' || t.eksen === 'y') {
    const r = t.profil.map((p) => radyal(p, t.eksen));
    if (r.some((v) => v > 1e-9) && r.some((v) => v < -1e-9)) {
      if (t.kaynak === 'fonksiyon') return '[a, b] aralığı y eksenini kesiyor. y ekseni etrafında döndürmek için a ≥ 0 ya da b ≤ 0 olmalı.';
      return `Çokgen ${t.eksen} eksenini kesiyor. Bölge dönme ekseninin bir yanında kalmalı (eksene değebilir).`;
    }
  }
  return null;
}

/** Dönme yönü: bölgenin (ağırlıkça) eksenin pozitif yanında olduğu yarı +1. Bölge önce zeminden yukarı kalkar. */
export function donelYonu(t: Pick<DonelTanim, 'kaynak' | 'profil' | 'eksen'>): 1 | -1 {
  return bolgeOlculeri(t).moment >= 0 ? 1 : -1;
}

/** Eksen üzerindeki çapa (cismin yerel başlangıç noktası; 2B koordinatta): bölgenin eksen boyunca orta noktası */
export function donelCapasi(t: Pick<DonelTanim, 'profil' | 'eksen'>): Point3D {
  let enAz = Infinity;
  let enCok = -Infinity;
  for (const p of t.profil) {
    const u = eksenel(p, t.eksen);
    if (u < enAz) enAz = u;
    if (u > enCok) enCok = u;
  }
  const orta = Number.isFinite(enAz) ? temiz((enAz + enCok) / 2) : 0;
  return t.eksen === 'x' ? { x: orta, y: 0, z: 0 } : { x: 0, y: orta, z: 0 };
}

/** Tam cismi saran ölçüler: genişlik eksen boyunca, yükseklik ve derinlik 2·R (R: eksene en büyük uzaklık) */
export function donelOlculeri(t: Pick<DonelTanim, 'profil' | 'eksen'>): { width: number; height: number; depth: number; radius: number } {
  let enAz = Infinity;
  let enCok = -Infinity;
  let R = 0;
  for (const p of t.profil) {
    const u = eksenel(p, t.eksen);
    enAz = Math.min(enAz, u);
    enCok = Math.max(enCok, u);
    R = Math.max(R, Math.abs(radyal(p, t.eksen)));
  }
  const L = Number.isFinite(enAz) ? enCok - enAz : 0;
  const cap = Math.max(0.01, temiz(2 * R));
  return { width: Math.max(0.01, temiz(L)), height: cap, depth: cap, radius: cap / 2 };
}

/* ------------------------------------------------------------- hacim, alan */

/** Fonksiyon bölgesinin tam dönüşteki hacmi (Simpson): x ekseni π∫f², y ekseni 2π∫|x||f|; hesaplanamazsa null */
export function fonksiyonDonelHacmi(ifade: string, a: number, b: number, eksen: DonelEksen, kapsam: Record<string, number>): number | null {
  if (!(Number.isFinite(a) && Number.isFinite(b) && b > a)) return null;
  const f = fonksiyonDegerlendirici(ifade, kapsam);
  if (!f) return null;
  const g = eksen === 'x' ? (x: number) => f(x) ** 2 : (x: number) => Math.abs(x) * Math.abs(f(x));
  const I = simpson(g, a, b);
  if (!Number.isFinite(I)) return null;
  return (eksen === 'x' ? Math.PI : 2 * Math.PI) * I;
}

/** Tam dönüşün (360°) hacmi: fonksiyonda saklanan Simpson değeri, çokgende Pappus (2π∬|r| dA) */
export function donelTamHacmi(t: DonelTanim): number {
  if (t.kaynak === 'fonksiyon' && typeof t.tamHacim === 'number' && Number.isFinite(t.tamHacim)) return t.tamHacim;
  return 2 * Math.PI * bolgeOlculeri(t).mutlakMoment;
}

/** θ derecelik dönmenin oluşturduğu hacim (tam dönüşün θ/360'ı) */
export function donelHacmi(t: DonelTanim): number {
  return (donelTamHacmi(t) * donelAciSinirla(t.aci)) / 360;
}

/** Tam dönüşte yanal yüzeyin alanı: her sınır kenarı bir kesik koni yüzeyi süpürür (2π · r̄ · uzunluk; Pappus) */
export function donelYanalAlani(t: Pick<DonelTanim, 'profil' | 'eksen'>): number {
  const p = t.profil;
  let toplam = 0;
  const parca = (a: Nokta2, b: Nokta2) => {
    const L = Math.hypot(b.x - a.x, b.y - a.y);
    toplam += Math.PI * (Math.abs(radyal(a, t.eksen)) + Math.abs(radyal(b, t.eksen))) * L;
  };
  for (let i = 0; i < p.length; i++) {
    const a = p[i];
    const b = p[(i + 1) % p.length];
    const ra = radyal(a, t.eksen);
    const rb = radyal(b, t.eksen);
    if (ra * rb < 0) {
      // Kenar ekseni kesiyor: kesişimde ikiye bölünür (|r| doğrusal değil)
      const k = ra / (ra - rb);
      const m = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
      parca(a, m);
      parca(m, b);
    } else parca(a, b);
  }
  return toplam;
}

/** θ derecelik dönmenin yüzey alanı: yanal yüzeyin θ/360'ı, θ < 360 iken bölgenin iki kopyası (kapaklar) da eklenir */
export function donelYuzeyAlani(t: DonelTanim): number {
  const aci = donelAciSinirla(t.aci);
  const yanal = (donelYanalAlani(t) * aci) / 360;
  return yanal + (aci < 360 - EPS ? 2 * bolgeOlculeri(t).alan : 0);
}

/** q'yu (V / π) küçük paydalı bir kesir olarak bulur: 4 → 4/1, 6,4 → 32/5; bulunamazsa null */
export function piKesri(q: number): { pay: number; payda: number } | null {
  if (!Number.isFinite(q) || q < 0) return null;
  if (q < 1e-12) return { pay: 0, payda: 1 };
  for (let d = 1; d <= 24; d++) {
    const n = q * d;
    const r = Math.round(n);
    if (r > 0 && Math.abs(n - r) < 1e-7 * Math.max(1, n)) return { pay: r, payda: d };
  }
  return null;
}

/** π'li yazım: 4π, π, 32π/5, π/3 */
export function piYazisi(k: { pay: number; payda: number }): string {
  if (k.pay === 0) return '0';
  const ust = k.pay === 1 ? 'π' : `${k.pay}π`;
  return k.payda === 1 ? ust : `${ust}/${k.payda}`;
}

/** Hacim yazısı: "2π ≈ 6,28" (π'li biçim varsa), yoksa "≈ 6,28" ya da kesin ondalık "6,28" */
export function hacimDegerYazisi(V: number, kesin: boolean, basamak = 2): string {
  if (V < 1e-12) return '0';
  const k = piKesri(V / Math.PI);
  const ondalik = formatTurkishNumber(V, basamak);
  const yuvarlandi = Math.abs(Number(V.toFixed(basamak)) - V) > 1e-9;
  if (k) return `${piYazisi(k)} ${yuvarlandi ? '≈' : '='} ${ondalik}`;
  return kesin && !yuvarlandi ? ondalik : `≈ ${ondalik}`;
}

/**
 * Dönel cismin ölçüm yazısı (sağ altta, "Ölçme > Hacmini ölç / Yüzey alanını ölç" ile): "V = 2π ≈ 6,28 br³
 * (180°; tam dönüşte 4π ≈ 12,57 br³) · A ≈ 30,16 birim kare". Çokgen bölgede hacim kesindir.
 */
export function donelOlcuMetni(t: DonelTanim, istenen: { hacim?: boolean; alan?: boolean } = { hacim: true }): string {
  const sonuc: string[] = [];
  const kesin = t.kaynak === 'cokgen';
  const aci = donelAciSinirla(t.aci);
  if (istenen.hacim) {
    const V = donelHacmi(t);
    const deger = hacimDegerYazisi(V, kesin);
    let metin = deger.startsWith('≈') ? `V ${deger} br³` : `V = ${deger} br³`;
    if (aci < 360 - EPS) metin += ` (${formatTurkishNumber(aci, 1)}°; tam dönüşte ${hacimDegerYazisi(donelTamHacmi(t), kesin)} br³)`;
    sonuc.push(metin);
  }
  if (istenen.alan) sonuc.push(`A ≈ ${formatTurkishNumber(donelYuzeyAlani(t), 2)} birim kare`);
  return sonuc.join(' · ');
}

/* --------------------------------------------------------------------- ağ */

function dondur(p: Nokta2, eksen: DonelEksen, phi: number, s: 1 | -1): Point3D {
  const c = Math.cos(phi);
  const sn = Math.sin(phi);
  if (eksen === 'x') return { x: p.x, y: p.y * c, z: s * p.y * sn };
  return { x: p.x * c, y: p.y, z: s * p.x * sn };
}

/** Yanal yüzeyin düzgün gölgelenecek zincirleri: çokgende her kenar ayrı (köşeler keskin), fonksiyonda eğri tek zincir */
function zincirler(t: DonelTanim): Nokta2[][] {
  const p = t.profil;
  if (t.kaynak === 'fonksiyon' && p.length >= 4) {
    const son = p.length - 1;
    return [[p[0], p[1]], p.slice(1, son), [p[son - 1], p[son]], [p[son], p[0]]];
  }
  return p.map((a, i) => [a, p[(i + 1) % p.length]]);
}

/** Dönerken çember yayı çizen köşeler: çokgende hepsi, fonksiyonda tabanın ve eğrinin uçları */
function koseNoktalari(t: DonelTanim): Nokta2[] {
  const p = t.profil;
  if (t.kaynak === 'fonksiyon' && p.length >= 4) return [p[0], p[1], p[p.length - 2], p[p.length - 1]];
  return p;
}

export const DONEL_YUZ_ADLARI = { yanal: 'Yanal Yüzey', ilk: 'Dönen Bölge (ilk konum)', son: 'Dönen Bölge (son konum)' } as const;

/**
 * Dönel cismin ağı (yerel koordinatta: çapa başlangıç noktasıdır). Yanal yüzey yüz kimliği 0, bölgenin ilk konumu 1,
 * son konumu 2 (θ < 360). θ = 0'da yalnız bölge vardır. Ayrıtlar köşe noktalarının çizdiği çember yaylarıdır; bölgenin
 * sınırı (ilk ve son konum) ayrıca donelMeridyenleri ile çizilir.
 */
export function donelAgi(t: DonelTanim): { vertices: Point3D[]; faces: Face3D[]; edges: Edge3D[] } {
  const vertices: Point3D[] = [];
  const faces: Face3D[] = [];
  const edges: Edge3D[] = [];
  if (t.profil.length < 3) return { vertices, faces, edges };
  const aci = donelAciSinirla(t.aci);
  const aciRad = (aci * Math.PI) / 180;
  const N = aci <= EPS ? 0 : Math.max(2, Math.ceil((aci / 360) * DONEL_TAM_DILIM));
  const tam = aci >= 360 - EPS;
  const s = donelYonu(t);
  const capa = donelCapasi(t);
  const yerel = (p: Nokta2, phi: number): Point3D => {
    const q = dondur(p, t.eksen, phi, s);
    return { x: q.x - capa.x, y: q.y - capa.y, z: q.z - capa.z };
  };
  const phi = (j: number) => (N > 0 ? (aciRad * j) / N : 0);
  const normal = { x: 0, y: 0, z: 1 };

  // Yanal yüzey: her zincir için halka halka köşeler (tam dönüşte son halka ilk halkadır: dikiş yok)
  if (N > 0) {
    for (const z of zincirler(t)) {
      const k = z.length;
      if (k < 2) continue;
      if (z.every((p) => Math.abs(radyal(p, t.eksen)) < EPS)) continue;
      const halka = tam ? N : N + 1;
      const taban = vertices.length;
      for (let j = 0; j < halka; j++) for (const p of z) vertices.push(yerel(p, phi(j)));
      const v = (j: number, i: number) => taban + (tam ? j % N : j) * k + i;
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < k - 1; i++) {
          const a = z[i];
          const b = z[i + 1];
          if (Math.hypot(a.x - b.x, a.y - b.y) < EPS) continue;
          if (Math.abs(radyal(a, t.eksen)) < EPS && Math.abs(radyal(b, t.eksen)) < EPS) continue;
          faces.push({ vertexIndices: [v(j, i), v(j + 1, i), v(j + 1, i + 1), v(j, i + 1)], normal, label: DONEL_YUZ_ADLARI.yanal, faceIndex: 0 });
        }
      }
    }
  }

  // Bölgenin kopyaları (kapaklar): ilk konum (0°) ve son konum (θ); tam dönüşte cismin içinde kaldıkları için yok
  if (!tam) {
    const { noktalar, ucgenler } = bolgeUcgenleri(t);
    const kapak = (ph: number, faceIndex: number, label: string) => {
      const taban = vertices.length;
      for (const p of noktalar) vertices.push(yerel(p, ph));
      for (const [a, b, c] of ucgenler) faces.push({ vertexIndices: [taban + a, taban + b, taban + c], normal, label, faceIndex });
    };
    kapak(0, 1, DONEL_YUZ_ADLARI.ilk);
    if (N > 0) kapak(aciRad, 2, DONEL_YUZ_ADLARI.son);
  }

  // Köşelerin çizdiği yaylar (tam dönüşte çember)
  if (N > 0) {
    const gorulen = new Set<string>();
    for (const p of koseNoktalari(t)) {
      if (Math.abs(radyal(p, t.eksen)) < EPS) continue;
      const anahtar = `${p.x.toFixed(6)}|${p.y.toFixed(6)}`;
      if (gorulen.has(anahtar)) continue;
      gorulen.add(anahtar);
      const taban = vertices.length;
      const adet = tam ? N : N + 1;
      for (let j = 0; j < adet; j++) vertices.push(yerel(p, phi(j)));
      for (let j = 0; j < N; j++) edges.push({ startIdx: taban + j, endIdx: taban + (tam ? (j + 1) % N : j + 1) });
    }
  }
  return { vertices, faces, edges };
}

/** Bölgenin sınırı ilk (0°) ve son (θ) konumda, yerel koordinatta (kapalı çizgiler); tam dönüşte yalnız ilk konum */
export function donelMeridyenleri(t: DonelTanim): Point3D[][] {
  if (t.profil.length < 3) return [];
  const aci = donelAciSinirla(t.aci);
  const s = donelYonu(t);
  const capa = donelCapasi(t);
  const cizgi = (phi: number) =>
    [...t.profil, t.profil[0]].map((p) => {
      const q = dondur(p, t.eksen, phi, s);
      return { x: q.x - capa.x, y: q.y - capa.y, z: q.z - capa.z };
    });
  const out = [cizgi(0)];
  if (aci > EPS && aci < 360 - EPS) out.push(cizgi((aci * Math.PI) / 180));
  return out;
}

/** Dönme ekseninin cisim boyunca uzanan parçası (yerel koordinatta; iki uçta pay bırakılır) */
export function donelEksenParcasi(t: Pick<DonelTanim, 'profil' | 'eksen'>, pay = 0.8): [Point3D, Point3D] {
  const { width } = donelOlculeri(t);
  const yari = width / 2 + pay;
  return t.eksen === 'x'
    ? [{ x: -yari, y: 0, z: 0 }, { x: yari, y: 0, z: 0 }]
    : [{ x: 0, y: -yari, z: 0 }, { x: 0, y: yari, z: 0 }];
}

/* ------------------------------------------------------ kaynak ve kurulum */

/** Dönel cisme kaynak olabilecek 2B nesneler: görünür çokgenler ve fonksiyonlar */
export function donelKaynaklari(objects: readonly MathObject[]): { id: string; ad: string; tur: 'cokgen' | 'fonksiyon' }[] {
  const out: { id: string; ad: string; tur: 'cokgen' | 'fonksiyon' }[] = [];
  for (const o of objects) {
    if (o.visible === false) continue;
    if (o.type === 'polygon') out.push({ id: o.id, ad: `Çokgen ${o.label || ''}`.trim(), tur: 'cokgen' });
    else if (o.type === 'function') out.push({ id: o.id, ad: fonksiyonAdi(o), tur: 'fonksiyon' });
  }
  return out;
}

/** Fonksiyonun görünen adı: etiket "f(x) = …" biçimindeyse o, yoksa "f(x) = ifade" */
export function fonksiyonAdi(fn: FunctionObject): string {
  const etiket = (fn.label || '').trim();
  if (etiket.includes('=')) return etiket;
  return `${etiket || 'f'}(x) = ${fn.expression}`;
}

/** Fonksiyon bölgesinin varsayılan aralığı: fonksiyonun tanım aralığı (−10…10 içinde) ya da [0, 2] */
export function varsayilanAralik(fn: FunctionObject): { a: number; b: number } {
  if (fn.domain && Number.isFinite(fn.domain[0]) && Number.isFinite(fn.domain[1]) && fn.domain[1] > fn.domain[0]) {
    const a = Math.max(-10, fn.domain[0]);
    const b = Math.min(10, fn.domain[1]);
    if (b > a) return { a, b };
  }
  return { a: 0, b: 2 };
}

export interface DonelSecim {
  kaynakId: string;
  eksen: DonelEksen;
  /** Fonksiyon bölgesinin aralığı (verilmezse varsayılanAralik) */
  a?: number;
  b?: number;
}

/** Seçimden dönel cisim tanımı (açı verilen değerle); kurulamazsa öğretmene gösterilecek ileti */
export function donelTanimiKur(objects: readonly MathObject[], secim: DonelSecim, aci: number): { tanim: DonelTanim } | { hata: string } {
  const nesne = objects.find((o) => o.id === secim.kaynakId);
  if (!nesne) return { hata: 'Döndürülecek bölgeyi seçin: bir çokgene ya da fonksiyon grafiğine tıklayın.' };
  if (nesne.type === 'polygon') {
    const profil = cokgenProfili(objects, nesne.id);
    if (!profil) return { hata: 'Çokgenin köşeleri okunamadı.' };
    const tanim: DonelTanim = { kaynak: 'cokgen', kaynakId: nesne.id, profil, eksen: secim.eksen, aci: donelAciSinirla(aci) };
    const hata = donelBolgeHatasi(tanim);
    return hata ? { hata } : { tanim };
  }
  if (nesne.type === 'function') {
    const v = varsayilanAralik(nesne);
    const a = secim.a ?? v.a;
    const b = secim.b ?? v.b;
    if (!(Number.isFinite(a) && Number.isFinite(b)) || !(b > a)) return { hata: 'Aralık geçersiz: a, b’den küçük olmalı.' };
    const kapsam = surguKapsami(objects);
    const profil = fonksiyonProfili(nesne.expression, a, b, kapsam);
    if (!profil) return { hata: `${fonksiyonAdi(nesne)} [${formatTurkishNumber(a)}; ${formatTurkishNumber(b)}] aralığının her noktasında tanımlı değil.` };
    const tamHacim = fonksiyonDonelHacmi(nesne.expression, a, b, secim.eksen, kapsam);
    const tanim: DonelTanim = {
      kaynak: 'fonksiyon', kaynakId: nesne.id, ifade: nesne.expression, a, b, profil, eksen: secim.eksen, aci: donelAciSinirla(aci),
      ...(tamHacim !== null ? { tamHacim } : {}),
    };
    const hata = donelBolgeHatasi(tanim);
    return hata ? { hata } : { tanim };
  }
  return { hata: 'Dönel cisim için bir çokgen ya da fonksiyon grafiği seçin.' };
}

/** Tanımdan sahneye eklenecek cisim: bölgenin tam üstünde (position = çapa), döndürülmemiş */
export function donelCisimOlustur(o: { id: string; name: string; color: string; tanim: DonelTanim }): Solid3DObject {
  return {
    id: o.id,
    type: 'donel',
    name: o.name,
    position: donelCapasi(o.tanim),
    dimensions: donelOlculeri(o.tanim),
    rotation: { x: 0, y: 0, z: 0 },
    color: o.color,
    opacity: 0.85,
    showWireframe: true,
    showVertices: true,
    showFaces: true,
    unfoldProgress: 0,
    selectedFaceIndex: null,
    donel: o.tanim,
  };
}

/** rotatePoint3D ile aynı (derece, X → Y → Z); geometry3d'yi içe almamak için burada */
function eulerDondur(p: Point3D, rot: Point3D): Point3D {
  const [a, b, c] = [rot.x, rot.y, rot.z].map((d) => (d * Math.PI) / 180);
  const y1 = p.y * Math.cos(a) - p.z * Math.sin(a);
  const z1 = p.y * Math.sin(a) + p.z * Math.cos(a);
  const x2 = p.x * Math.cos(b) + z1 * Math.sin(b);
  const z2 = -p.x * Math.sin(b) + z1 * Math.cos(b);
  return { x: x2 * Math.cos(c) - y1 * Math.sin(c), y: x2 * Math.sin(c) + y1 * Math.cos(c), z: z2 };
}

const yakin = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * (1 + Math.abs(a) + Math.abs(b));

function ayniTanim(a: DonelTanim, b: DonelTanim): boolean {
  if (a.ifade !== b.ifade || a.profil.length !== b.profil.length) return false;
  if ((a.tamHacim === undefined) !== (b.tamHacim === undefined)) return false;
  if (a.tamHacim !== undefined && b.tamHacim !== undefined && !yakin(a.tamHacim, b.tamHacim)) return false;
  return a.profil.every((p, i) => yakin(p.x, b.profil[i].x) && yakin(p.y, b.profil[i].y));
}

/**
 * Canlı bağ: kaynağı sahnede duran dönel cisimlerin bölgesini 2B nesneden yeniden okur (çokgenin köşeleri taşındı,
 * fonksiyonun ifadesi ya da sürgüsü değişti). Çapa kayarsa cisim de aynı kadar kayar (taşınmış cisim yerinde kalır).
 * Yeni bölge geçersizse (ör. çokgen ekseni kesiyor) cisim son geçerli hâlinde kalır. Değişen yoksa aynı dizi döner.
 */
export function donelCisimleriniYenile(cisimler: Solid3DObject[], objects: readonly MathObject[]): Solid3DObject[] {
  let degisti = false;
  let kapsam: Record<string, number> | null = null;
  const sonuc = cisimler.map((c) => {
    const t = c.type === 'donel' ? c.donel : undefined;
    if (!t?.kaynakId) return c;
    const kaynak = objects.find((o) => o.id === t.kaynakId);
    if (!kaynak) return c;
    let aday: DonelTanim | null = null;
    if (kaynak.type === 'polygon' && t.kaynak === 'cokgen') {
      const profil = cokgenProfili(objects, kaynak.id);
      if (profil) aday = { ...t, profil };
    } else if (kaynak.type === 'function' && t.kaynak === 'fonksiyon' && typeof t.a === 'number' && typeof t.b === 'number') {
      kapsam ??= surguKapsami(objects);
      const profil = fonksiyonProfili(kaynak.expression, t.a, t.b, kapsam);
      const tamHacim = profil ? fonksiyonDonelHacmi(kaynak.expression, t.a, t.b, t.eksen, kapsam) : null;
      if (profil) {
        const { tamHacim: _eski, ...kalan } = t;
        aday = { ...kalan, profil, ifade: kaynak.expression, ...(tamHacim !== null ? { tamHacim } : {}) };
      }
    }
    if (!aday || ayniTanim(t, aday) || donelBolgeHatasi(aday)) return c;
    degisti = true;
    const eski = donelCapasi(t);
    const yeni = donelCapasi(aday);
    const fark = eulerDondur({ x: yeni.x - eski.x, y: yeni.y - eski.y, z: yeni.z - eski.z }, c.rotation);
    return {
      ...c,
      donel: aday,
      dimensions: { ...c.dimensions, ...donelOlculeri(aday) },
      position: { x: temiz(c.position.x + fark.x), y: temiz(c.position.y + fark.y), z: temiz(c.position.z + fark.z) },
    };
  });
  return degisti ? sonuc : cisimler;
}

/**
 * Bölgesi yerel bir dönüşümle değişen cismin kaynak bağı çözülür (ölçeklenmiş ya da yansıtılmış kopya artık 2B
 * nesneyle aynı değil): kimlik, ifade ve aralık düşer; profil ve (varsa) hacim kalır.
 */
export function donelBagiCoz(t: DonelTanim): DonelTanim {
  const { kaynakId: _k, ifade: _i, a: _a, b: _b, ...kalan } = t;
  return kalan;
}
