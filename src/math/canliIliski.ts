import type { MathObject, Point2D, PointObject, TextObject } from '@/types/math';
import { formatTurkishNumber } from './coordinates';

/*
 * CANLI İLİŞKİ YAZILARI (TEGM, Aralık 2026: "üçgenin kenar uzunlukları veya iç açıları sürgüyle değiştirilerek üçgen
 * eşitsizliği, Pisagor bağıntısı veya sinüs-kosinüs teoremlerinin geçerliliği test edilebilir olmalı"; "hangi özel
 * koşullarda paralelkenarın dikdörtgene, eşkenar dörtgenin kareye dönüştüğü").
 *
 * Bir metin notu (TextObject) `canliIliski` taşıyorsa yazısı her çözümde (commandBindings.resolveCommandBindings) bu
 * dosyadaki saf işlevlerle yeniden yazılır; tuval notu olduğu gibi çizdiği için Canvas'ta değişiklik gerekmez.
 * Yazım MEB biçimindedir: ondalık virgül, |AB|, m(∠ABC). Emoji yok.
 */

export type CanliIliski = NonNullable<TextObject['canliIliski']>;
export type CanliIliskiTuru = CanliIliski['tur'];

/** Tam sayıya çok yakın değerleri yuvarlar (2,9999999 → 3). */
const temiz = (n: number) => { const r = Math.round(n); return Math.abs(n - r) < 1e-9 ? r : n; };
/** Türkçe sayı yazımı (ondalık virgül, en çok `basamak` ondalık). */
export const sayi = (n: number, basamak = 2) => formatTurkishNumber(temiz(n), basamak);
const derece = (n: number) => `${sayi(n, 1)}°`;
const uzaklik = (p: Point2D, q: Point2D) => Math.hypot(p.x - q.x, p.y - q.y);

/** ∠PVQ'nun ölçüsü (0–180°). Kollardan biri sıfır uzunluktaysa NaN. */
export function aciOlcusu(p: Point2D, v: Point2D, q: Point2D): number {
  const u = { x: p.x - v.x, y: p.y - v.y }, w = { x: q.x - v.x, y: q.y - v.y };
  if (Math.hypot(u.x, u.y) < 1e-12 || Math.hypot(w.x, w.y) < 1e-12) return NaN;
  return Math.abs(Math.atan2(u.x * w.y - u.y * w.x, u.x * w.x + u.y * w.y)) * 180 / Math.PI;
}

// ---------------------------------------------------------------------------------------------- üçgen eşitsizliği

export type UcgenDurumu = 'olusur' | 'dogrusal' | 'olusmaz';
export interface UcgenEsitsizligiSonucu {
  durum: UcgenDurumu;
  /** En uzun kenarın dizini (kenarlar dizisinde) */
  enUzun: 0 | 1 | 2;
  /** Öteki iki kenarın dizinleri, sırayla */
  digerleri: [number, number];
  /** Öteki iki kenarın toplamı */
  toplam: number;
}

/**
 * Üç uzunluk üçgen oluşturur mu? En uzun kenar öteki ikisinin toplamından küçükse oluşur; eşitse köşeler doğrusaldır
 * ("dogrusal"); büyükse ya da bir uzunluk sıfır/eksi ise oluşmaz. Karşılaştırma göreli toleranslıdır (0,1 adımlı
 * kaydırıcılarda 2,1 + 2,9 = 5 eşitliği kaybolmasın).
 */
export function ucgenEsitsizligi(kenarlar: readonly [number, number, number], tolerans = 1e-9): UcgenEsitsizligiSonucu {
  const enUzun = (kenarlar[0] >= kenarlar[1] && kenarlar[0] >= kenarlar[2] ? 0 : kenarlar[1] >= kenarlar[2] ? 1 : 2) as 0 | 1 | 2;
  const digerleri = [0, 1, 2].filter(i => i !== enUzun) as [number, number];
  const toplam = kenarlar[digerleri[0]] + kenarlar[digerleri[1]];
  const L = kenarlar[enUzun];
  if (!kenarlar.every(k => Number.isFinite(k) && k > 0)) return { durum: 'olusmaz', enUzun, digerleri, toplam };
  const pay = tolerans * Math.max(1, L);
  const durum: UcgenDurumu = toplam > L + pay ? 'olusur' : Math.abs(toplam - L) <= pay ? 'dogrusal' : 'olusmaz';
  return { durum, enUzun, digerleri, toplam };
}

/**
 * Üçgen eşitsizliği yazısı. `adlar`: kenar adları (|AB|, |BC|, |CA|), `kenarlar`: aynı sırayla uzunluklar.
 * `sonGecerli`: üçgen kaydırıcılara bağlıysa ve oluşmuyorsa "son geçerli üçgen gösteriliyor" eklenir.
 */
export function ucgenEsitsizligiMetni(adlar: readonly [string, string, string], kenarlar: readonly [number, number, number], sonGecerli = false): string {
  const sifir = kenarlar.findIndex(k => !(Number.isFinite(k) && k > 0));
  const ek = sonGecerli ? ' Son geçerli üçgen gösteriliyor.' : '';
  if (sifir >= 0) return `Üçgen eşitsizliği: ${adlar[sifir]} = ${sayi(kenarlar[sifir])}; kenar sıfırdan büyük olmalı, üçgen oluşmaz.${ek}`;
  const s = ucgenEsitsizligi(kenarlar);
  const [i, j] = s.digerleri;
  const sol = `${adlar[i]} + ${adlar[j]} = ${sayi(kenarlar[i])} + ${sayi(kenarlar[j])} = ${sayi(s.toplam)}`;
  const sag = `${sayi(kenarlar[s.enUzun])} = ${adlar[s.enUzun]}`;
  if (s.durum === 'olusur') return `Üçgen eşitsizliği: ${sol} > ${sag}; üçgen oluşur.`;
  if (s.durum === 'dogrusal') return `Üçgen eşitsizliği: ${sol} = ${adlar[s.enUzun]}; köşeler doğrusal, üçgen oluşmaz.${ek}`;
  return `Üçgen eşitsizliği: ${sol} < ${sag}; üçgen oluşmaz.${ek}`;
}

// ---------------------------------------------------------------------------------------------- A-K-A üçgeni

/**
 * A-K-A üçgeninin üçüncü köşesi: [AB] kenarına A'da α, B'de β açı yapan ışınların kesişimi. orientation 1: köşe AB'nin
 * soluna (saat yönünün tersine), -1: sağına düşer. α, β > 0 ve α + β < 180° değilse ya da |AB| = 0 ise null.
 */
export function akaKosesi(A: Point2D, B: Point2D, alfa: number, beta: number, orientation: 1 | -1): Point2D | null {
  const c = uzaklik(A, B);
  if (!(c > 1e-12) || !(alfa > 0) || !(beta > 0) || !(alfa + beta < 180 - 1e-9)) return null;
  const r = Math.PI / 180;
  const ac = c * Math.sin(beta * r) / Math.sin((alfa + beta) * r);
  const teta = Math.atan2(B.y - A.y, B.x - A.x) + orientation * alfa * r;
  const p = { x: A.x + ac * Math.cos(teta), y: A.y + ac * Math.sin(teta) };
  return Number.isFinite(p.x) && Number.isFinite(p.y) ? p : null;
}

/** A-K-A açılar toplamı yazısı: m(∠A) + m(∠B) < 180° olmalı. */
export function acilarToplamiMetni(adA: string, adB: string, adC: string, alfa: number, beta: number, sonGecerli = false): string {
  const toplam = alfa + beta;
  const sol = `m(∠${adB}${adA}${adC}) + m(∠${adA}${adB}${adC}) = ${derece(alfa)} + ${derece(beta)} = ${derece(toplam)}`;
  const ek = sonGecerli ? ' Son geçerli üçgen gösteriliyor.' : '';
  if (!(alfa > 0) || !(beta > 0)) return `${sol}; açılar sıfırdan büyük olmalı, üçgen oluşmaz.${ek}`;
  if (Math.abs(toplam - 180) <= 1e-9) return `${sol}; kollar paralel, üçgen oluşmaz.${ek}`;
  if (toplam > 180) return `${sol} > 180°; üçgen oluşmaz.${ek}`;
  return `${sol} < 180°; m(∠${adA}${adC}${adB}) = ${derece(180 - toplam)}, üçgen oluşur.`;
}

// ---------------------------------------------------------------------------------------------- Pisagor, sinüs, kosinüs

/**
 * Pisagor yazısı: en uzun kenarın karesi öteki iki kenarın kareleri toplamıyla karşılaştırılır (eşitse dik üçgen,
 * toplam büyükse dar açılı, küçükse geniş açılı). Eşitlik ekranda yazılan (iki ondalıklı) değerlerle verilir.
 */
export function pisagorMetni(A: PointObject, B: PointObject, C: PointObject): string {
  const k = [A, B, C];
  // i. kenar: i. köşenin karşısı (|BC|, |CA|, |AB|)
  const karsi = [[1, 2], [2, 0], [0, 1]] as const;
  const uz = karsi.map(([p, q]) => uzaklik(k[p], k[q]));
  const ad = karsi.map(([p, q]) => `|${k[p].label}${k[q].label}|`);
  const enUzun = uz[0] >= uz[1] && uz[0] >= uz[2] ? 0 : uz[1] >= uz[2] ? 1 : 2;
  const [i, j] = [0, 1, 2].filter(n => n !== enUzun);
  const toplam = uz[i] ** 2 + uz[j] ** 2, kare = uz[enUzun] ** 2;
  const [p, q] = karsi[enUzun];
  const aci = aciOlcusu(k[p], k[enUzun], k[q]);
  const aciAdi = `m(∠${k[p].label}${k[enUzun].label}${k[q].label}) = ${Number.isFinite(aci) ? derece(aci) : '–'}`;
  const sol = `${ad[i]}² + ${ad[j]}² = ${sayi(uz[i] ** 2)} + ${sayi(uz[j] ** 2)} = ${sayi(toplam)}`;
  if (sayi(toplam) === sayi(kare)) return `Pisagor: ${sol} = ${ad[enUzun]}²; bağıntı sağlanıyor, ${aciAdi}.`;
  if (toplam > kare) return `Pisagor: ${sol} > ${sayi(kare)} = ${ad[enUzun]}²; dar açılı, ${aciAdi}.`;
  return `Pisagor: ${sol} < ${sayi(kare)} = ${ad[enUzun]}²; geniş açılı, ${aciAdi}.`;
}

/** Kosinüs teoremi yazısı (V köşesindeki açı için): ölçülen |PQ|² ile b² + c² − 2bc·cos V karşılaştırılır. */
export function kosinusMetni(V: PointObject, P: PointObject, Q: PointObject): string {
  const a = uzaklik(P, Q), b = uzaklik(V, P), c = uzaklik(V, Q);
  const aci = aciOlcusu(P, V, Q);
  if (!Number.isFinite(aci)) return `Kosinüs teoremi: ${V.label} köşesinde açı yok (kenarlardan biri sıfır).`;
  const formul = b * b + c * c - 2 * b * c * Math.cos(aci * Math.PI / 180);
  const esit = sayi(a * a) === sayi(formul) ? '=' : '≠';
  return `Kosinüs teoremi: |${P.label}${Q.label}|² = ${sayi(a * a)} ${esit} ${sayi(b)}² + ${sayi(c)}² − 2 · ${sayi(b)} · ${sayi(c)} · cos ${derece(aci)}`;
}

/** Sinüs teoremi yazısı: her kenarın karşı açısının sinüsüne oranı ayrı ayrı hesaplanır (eşitlik canlı görülsün). */
export function sinusMetni(A: PointObject, B: PointObject, C: PointObject): string {
  const oran = (kenar: number, aci: number) => {
    const s = Math.sin(aci * Math.PI / 180);
    return Number.isFinite(aci) && Math.abs(s) > 1e-12 ? sayi(kenar / s) : '–';
  };
  const a = uzaklik(B, C), b = uzaklik(C, A), c = uzaklik(A, B);
  return `Sinüs teoremi: |${B.label}${C.label}| / sin ${A.label} = ${oran(a, aciOlcusu(B, A, C))}; `
    + `|${C.label}${A.label}| / sin ${B.label} = ${oran(b, aciOlcusu(A, B, C))}; |${A.label}${B.label}| / sin ${C.label} = ${oran(c, aciOlcusu(A, C, B))}`;
}

// ---------------------------------------------------------------------------------------------- özel dörtgenler

export type OzelDortgen = 'kare' | 'dikdörtgen' | 'eşkenar dörtgen' | 'paralelkenar';

/**
 * Kenarları a, b ve aralarındaki açısı α (derece) olan paralelkenarın adı: α = 90° ve a = b ise kare, yalnız α = 90°
 * ise dikdörtgen, yalnız a = b ise eşkenar dörtgen, değilse paralelkenar. Geçersiz değerlerde (a, b ≤ 0; α ≤ 0 ya da
 * α ≥ 180°) null. Eşitlikler göreli toleranslıdır.
 */
export function ozelDortgen(a: number, b: number, alfa: number, tolerans = 1e-9): OzelDortgen | null {
  if (![a, b, alfa].every(Number.isFinite) || !(a > 0) || !(b > 0) || !(alfa > 0) || !(alfa < 180)) return null;
  const dik = Math.abs(alfa - 90) <= tolerans * 90;
  const esit = Math.abs(a - b) <= tolerans * Math.max(a, b);
  return dik && esit ? 'kare' : dik ? 'dikdörtgen' : esit ? 'eşkenar dörtgen' : 'paralelkenar';
}

export type DortgenTuru = OzelDortgen | 'yamuk' | 'deltoid' | 'dörtgen' | 'doğrusal';

/** Köşeleri sırayla verilen dörtgenin türü (paralellik, dik açı ve kenar eşitliği köşelerden ölçülür). */
export function dortgenTuru(k: readonly [Point2D, Point2D, Point2D, Point2D], tolerans = 1e-7): DortgenTuru {
  const [A, B, C, D] = k;
  const v = (p: Point2D, q: Point2D) => ({ x: q.x - p.x, y: q.y - p.y });
  const capraz = (u: Point2D, w: Point2D) => u.x * w.y - u.y * w.x;
  const boy = (u: Point2D) => Math.hypot(u.x, u.y);
  const AB = v(A, B), BC = v(B, C), DC = v(D, C), AD = v(A, D);
  const olcek = Math.max(boy(AB), boy(BC), boy(DC), boy(AD), 1e-12);
  const alan = (capraz(v(A, B), v(A, C)) + capraz(v(A, C), v(A, D))) / 2;
  if (Math.abs(alan) <= tolerans * olcek * olcek) return 'doğrusal';
  const paralel = (u: Point2D, w: Point2D) => Math.abs(capraz(u, w)) <= tolerans * boy(u) * boy(w) + 1e-15;
  const p1 = paralel(AB, DC), p2 = paralel(AD, BC);
  const esit = (x: number, y: number) => Math.abs(x - y) <= tolerans * Math.max(x, y);
  if (p1 && p2) {
    const ozel = ozelDortgen(boy(AB), boy(AD), aciOlcusu(B, A, D), tolerans);
    return ozel ?? 'paralelkenar';
  }
  if (p1 || p2) return 'yamuk';
  if ((esit(boy(AB), boy(AD)) && esit(boy(BC), boy(DC))) || (esit(boy(AB), boy(BC)) && esit(boy(DC), boy(AD)))) return 'deltoid';
  return 'dörtgen';
}

/** Dörtgen türü yazısı, ör. ABCD şu an bir dikdörtgen: |AB| = 5, |AD| = 3, m(∠DAB) = 90°. */
export function dortgenMetni(A: PointObject, B: PointObject, C: PointObject, D: PointObject): string {
  const ad = `${A.label}${B.label}${C.label}${D.label}`;
  const tur = dortgenTuru([A, B, C, D]);
  if (tur === 'doğrusal') return `${ad}: köşeler doğrusal, dörtgen oluşmaz.`;
  const ab = uzaklik(A, B), ad2 = uzaklik(A, D), aci = aciOlcusu(B, A, D);
  const AB = `|${A.label}${B.label}|`, AD = `|${A.label}${D.label}|`, aciYazisi = `m(∠${D.label}${A.label}${B.label}) = ${derece(aci)}`;
  if (tur === 'kare' || tur === 'eşkenar dörtgen') return `${ad} şu an bir ${tur}: ${AB} = ${AD} = ${sayi(ab)}, ${aciYazisi}.`;
  if (tur === 'dikdörtgen' || tur === 'paralelkenar') return `${ad} şu an bir ${tur}: ${AB} = ${sayi(ab)}, ${AD} = ${sayi(ad2)}, ${aciYazisi}.`;
  return `${ad} şu an bir ${tur}.`;
}

// ---------------------------------------------------------------------------------------------- yazı

type Bul = (id: string) => MathObject | undefined;

/** İlişkinin başvurduğu bütün kimlikler (noktalar ve kaydırıcılar). */
export const canliIliskiKaynaklari = (iliski: CanliIliski): string[] => [...iliski.pointIds, ...(iliski.sliderIds ?? [])];

/**
 * Canlı ilişki yazısının o anki metni. Başvurulan nokta/kaydırıcı yoksa ya da sayısı türe uymuyorsa null (çağıran alanı
 * düşürür). Kaydırıcılı üçgen eşitsizliğinde uzunluklar kaydırıcılardan okunur: üçgen oluşmasa da değerler görünür.
 */
export function canliIliskiMetni(iliski: CanliIliski, bul: Bul): string | null {
  const noktalar = iliski.pointIds.map(bul);
  if (noktalar.some(p => p?.type !== 'point')) return null;
  const p = noktalar as PointObject[];
  const kaydiricilar = (iliski.sliderIds ?? []).map(bul);
  if (kaydiricilar.some(s => s?.type !== 'slider' || !Number.isFinite(s.value))) return null;
  const degerler = kaydiricilar.map(s => (s as { value: number }).value);
  const uc = p.length === 3, dort = p.length === 4;
  switch (iliski.tur) {
    case 'ucgenEsitsizligi': {
      if (!uc || (degerler.length !== 0 && degerler.length !== 3)) return null;
      const [A, B, C] = p;
      const kenarlar = (degerler.length ? degerler : [uzaklik(A, B), uzaklik(B, C), uzaklik(C, A)]) as [number, number, number];
      return ucgenEsitsizligiMetni([`|${A.label}${B.label}|`, `|${B.label}${C.label}|`, `|${C.label}${A.label}|`], kenarlar, degerler.length === 3);
    }
    case 'acilarToplami': {
      if (!uc || (degerler.length !== 0 && degerler.length !== 2)) return null;
      const [A, B, C] = p;
      const [alfa, beta] = degerler.length ? degerler : [aciOlcusu(B, A, C), aciOlcusu(A, B, C)];
      return acilarToplamiMetni(A.label, B.label, C.label, alfa, beta, degerler.length === 2);
    }
    case 'pisagor': return uc ? pisagorMetni(p[0], p[1], p[2]) : null;
    case 'kosinusTeoremi': return uc ? kosinusMetni(p[0], p[1], p[2]) : null;
    case 'sinusTeoremi': return uc ? sinusMetni(p[0], p[1], p[2]) : null;
    case 'dortgenTuru': return dort ? dortgenMetni(p[0], p[1], p[2], p[3]) : null;
    default: return null;
  }
}

/**
 * Sahnedeki canlı ilişki yazılarını günceller. Kaynağı silinmiş yazının `canliIliski` alanı düşer (yazı son hâliyle not
 * olarak kalır; kayıtlı çizimde bulunamayan başvuru kalmasın). Değişiklik yoksa AYNI dizi döner.
 */
export function canliIliskileriGuncelle(objects: MathObject[]): MathObject[] {
  if (!objects.some(o => o.type === 'text' && o.canliIliski)) return objects;
  const byId = new Map(objects.map(o => [o.id, o]));
  let degisti = false;
  const sonuc = objects.map(o => {
    if (o.type !== 'text' || !o.canliIliski) return o;
    let metin: string | null = null;
    try { metin = canliIliskiMetni(o.canliIliski, id => byId.get(id)); } catch { metin = null; }
    if (metin === null) {
      degisti = true;
      const { canliIliski: _dusen, ...not } = o;
      return not as MathObject;
    }
    if (metin === o.text) return o;
    degisti = true;
    return { ...o, text: metin };
  });
  return degisti ? sonuc : objects;
}

// ---------------------------------------------------------------------------------------------- komut uyarıları

/**
 * Kaydırıcılara bağlı üçgenlerden şu an OLUŞMAYANLAR için açıklama (yazılı komut iletisine eklenir; tuvalde canlı
 * ilişki yazısı aynı bilgiyi verir). K-K-K (triangleVertex) ve A-K-A (asaVertex) üçgenleri denetlenir. Hata atmaz.
 */
export function cozumUyarilari(objects: readonly MathObject[]): string[] {
  const uyarilar: string[] = [];
  try {
    const byId = new Map(objects.map(o => [o.id, o]));
    const etiket = (id: string) => { const o = byId.get(id); return o?.type === 'point' ? o.label : '?'; };
    const deger = (id: string | undefined): number | undefined => {
      const o = id ? byId.get(id) : undefined;
      return o?.type === 'slider' && Number.isFinite(o.value) ? o.value : undefined;
    };
    const gorulen = new Set<string>();
    for (const o of objects) {
      if (o.type !== 'point' || !o.construction) continue;
      const r = o.construction;
      if (r.kind === 'triangleVertex') {
        const anahtar = `${r.anchorId}|${r.sliderIds.join()}`;
        if (gorulen.has(anahtar)) continue;
        gorulen.add(anahtar);
        const kenarlar = r.sliderIds.map(deger);
        if (kenarlar.some(k => k === undefined)) continue;
        const k = kenarlar as [number, number, number];
        if (ucgenEsitsizligi(k).durum === 'olusur') continue;
        const ortak = objects.filter((x): x is PointObject => x.type === 'point' && x.construction?.kind === 'triangleVertex'
          && x.construction.anchorId === r.anchorId && x.construction.sliderIds.join() === r.sliderIds.join());
        const B = ortak.find(x => x.construction?.kind === 'triangleVertex' && x.construction.vertex === 1);
        const C = ortak.find(x => x.construction?.kind === 'triangleVertex' && x.construction.vertex === 2);
        const [a, b, c] = [etiket(r.anchorId), B?.label ?? '?', C?.label ?? '?'];
        const metin = ucgenEsitsizligiMetni([`|${a}${b}|`, `|${b}${c}|`, `|${c}${a}|`], k, true).replace(/^Üçgen eşitsizliği: /, '');
        uyarilar.push(`${a}${b}${c} üçgeni oluşmaz (üçgen eşitsizliği): ${metin.replace(/; (?:köşeler doğrusal, )?üçgen oluşmaz\./, '.')}`);
      } else if (r.kind === 'asaVertex') {
        const alfa = r.firstSliderId ? deger(r.firstSliderId) : r.firstDegrees;
        const beta = r.secondSliderId ? deger(r.secondSliderId) : r.secondDegrees;
        if (alfa === undefined || beta === undefined) continue;
        if (alfa > 0 && beta > 0 && alfa + beta < 180 - 1e-9) continue;
        const metin = acilarToplamiMetni(etiket(r.firstId), etiket(r.secondId), o.label, alfa, beta, true);
        uyarilar.push(`${etiket(r.firstId)}${etiket(r.secondId)}${o.label} üçgeni oluşmaz: ${metin.replace(/; (?:kollar paralel, |açılar sıfırdan büyük olmalı, )?üçgen oluşmaz\./, '.')}`);
      }
    }
  } catch { /* uyarı hiçbir zaman komutu bozmasın */ }
  return uyarilar;
}
