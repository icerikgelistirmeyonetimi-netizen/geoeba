import type { PointObject, SliderObject } from '@/types/math';
import { triangleCoordinates } from '../../../commandBindings';
import { type CanliIliski, ucgenEsitsizligi } from '../../../canliIliski';
import { VARIABLE_NAME_RE } from '@/math/parser';
import type { CommandHandler } from '../../types';
import type { Clause } from '../../text';
import { type CommandScene, colorIn, fail, trNum } from '../../scene';
import { foreignVerb } from '../constructions/common';
import { YUNAN_HARFLERI, bosSurguAdi, surguIletisi, surguyuBulVeyaOlustur } from '../transforms/surgu';
import { canliIliskiYazisi } from '../teoremler/canliIliskiler';

/*
 * SÜRGÜLÜ ÜÇGEN VE ÖZEL DÖRTGENLER (TEGM, Aralık 2026).
 *  - "Açı ve Uzunluk İlişkileri": kenarları ya da açıları kaydırıcıya bağlı üçgen (K-K-K, K-A-K, A-K-A, dik, eşkenar,
 *    ikizkenar); altındaki canlı yazı üçgen eşitsizliğini, Pisagor bağıntısını, kosinüs teoremini ya da açılar toplamını
 *    sınar (math/canliIliski.ts). Üçgen oluşmayınca kaydırıcı yine hareket eder, şekil son geçerli hâlinde bekler.
 *  - "Özel Dörtgenlerin İnşası": kenarları ve açısı kaydırıcıya bağlı paralelkenar / eşkenar dörtgen / dikdörtgen / kare;
 *    α = 90° paralelkenarı dikdörtgene, a = b kareye çevirir; canlı yazı o anki özel adı söyler.
 * Köşeler `polar` (uzaklık + açı), `asaVertex`, `triangleVertex` ve `translate` kurulumlarıyla canlıdır.
 */

type Bicim = 'kkk' | 'eskenar' | 'ikizkenar' | 'kak' | 'aka' | 'dik' | 'paralelkenar' | 'eskenarDortgen' | 'dikdortgen' | 'kare';

interface Rol {
  tur: 'uzunluk' | 'aci';
  /** Standart (MEB) harf: a = |BC|, b = |CA|, c = |AB| (dörtgende a = |AB|, b = |AD|); Yunan harfi açılarda */
  harf: string;
  deger: number;
  /** İletide ölçünün adı (|AB|, m(∠BAC)); köşe adlarıyla doldurulur */
  olcu: (k: string[]) => string;
}

const kenar = (i: number, j: number) => (k: string[]) => `|${k[i]}${k[j]}|`;
const aci = (p: number, v: number, q: number) => (k: string[]) => `m(∠${k[p]}${k[v]}${k[q]})`;

/** Biçimlerin kaydırıcı rolleri (sıra: yazıdaki adların konumsal sırası) ve şekil adı. */
const BICIMLER: Record<Bicim, { ad: string; kose: 3 | 4; roller: Rol[] }> = {
  kkk: { ad: 'üçgen', kose: 3, roller: [
    { tur: 'uzunluk', harf: 'a', deger: 5, olcu: kenar(1, 2) }, { tur: 'uzunluk', harf: 'b', deger: 4, olcu: kenar(2, 0) }, { tur: 'uzunluk', harf: 'c', deger: 6, olcu: kenar(0, 1) },
  ] },
  eskenar: { ad: 'eşkenar üçgen', kose: 3, roller: [{ tur: 'uzunluk', harf: 'a', deger: 5, olcu: k => `|${k[0]}${k[1]}| = |${k[1]}${k[2]}| = |${k[2]}${k[0]}|` }] },
  ikizkenar: { ad: 'ikizkenar üçgen', kose: 3, roller: [
    { tur: 'uzunluk', harf: 'a', deger: 5, olcu: k => `|${k[0]}${k[1]}| = |${k[0]}${k[2]}|` }, { tur: 'uzunluk', harf: 'b', deger: 4, olcu: kenar(1, 2) },
  ] },
  kak: { ad: 'üçgen', kose: 3, roller: [
    { tur: 'uzunluk', harf: 'c', deger: 5, olcu: kenar(0, 1) }, { tur: 'uzunluk', harf: 'b', deger: 4, olcu: kenar(0, 2) }, { tur: 'aci', harf: 'α', deger: 60, olcu: aci(1, 0, 2) },
  ] },
  aka: { ad: 'üçgen', kose: 3, roller: [
    { tur: 'uzunluk', harf: 'c', deger: 6, olcu: kenar(0, 1) }, { tur: 'aci', harf: 'α', deger: 50, olcu: aci(1, 0, 2) }, { tur: 'aci', harf: 'β', deger: 60, olcu: aci(0, 1, 2) },
  ] },
  dik: { ad: 'dik üçgen', kose: 3, roller: [
    { tur: 'uzunluk', harf: 'a', deger: 3, olcu: kenar(1, 2) }, { tur: 'uzunluk', harf: 'b', deger: 4, olcu: kenar(2, 0) },
  ] },
  paralelkenar: { ad: 'paralelkenar', kose: 4, roller: [
    { tur: 'uzunluk', harf: 'a', deger: 5, olcu: kenar(0, 1) }, { tur: 'uzunluk', harf: 'b', deger: 3, olcu: kenar(0, 3) }, { tur: 'aci', harf: 'α', deger: 60, olcu: aci(3, 0, 1) },
  ] },
  eskenarDortgen: { ad: 'eşkenar dörtgen', kose: 4, roller: [
    { tur: 'uzunluk', harf: 'a', deger: 4, olcu: k => `|${k[0]}${k[1]}| = |${k[0]}${k[3]}|` }, { tur: 'aci', harf: 'α', deger: 60, olcu: aci(3, 0, 1) },
  ] },
  dikdortgen: { ad: 'dikdörtgen', kose: 4, roller: [
    { tur: 'uzunluk', harf: 'a', deger: 5, olcu: kenar(0, 1) }, { tur: 'uzunluk', harf: 'b', deger: 3, olcu: kenar(0, 3) },
  ] },
  kare: { ad: 'kare', kose: 4, roller: [{ tur: 'uzunluk', harf: 'a', deger: 4, olcu: k => `|${k[0]}${k[1]}| = |${k[0]}${k[3]}|` }] },
};

/** "sürgülü", "kaydırıcılı", "sürgüye bağlı", "kaydırıcılarla", "dinamik" */
const SURGULU = /\b(?:surgu|kaydirici)(?:lu|li|ye bagli|ya bagli|lerle|larla|yle|ile|lere bagli|lara bagli)\b|\bdinamik\b/;

function bicimOf(c: Clause): Bicim | null {
  const t = c.text;
  if (/\beskenar dortgen/.test(t)) return 'eskenarDortgen';
  if (/\bparalel ?kenar/.test(t)) return 'paralelkenar';
  if (/\bdikdortgen/.test(t)) return 'dikdortgen';
  if (/\bkare(?!li|kok)/.test(t)) return 'kare';
  if (!/\bucgen/.test(t)) return null;
  if (/\bdik ucgen/.test(t)) return 'dik';
  if (/\beskenar ucgen/.test(t)) return 'eskenar';
  if (/\bikiz ?kenar ucgen/.test(t)) return 'ikizkenar';
  if (/\bacilari\b|\biki acisi\b|\biki aci\b|\bacilarindan\b/.test(t)) return 'aka';
  if (/\baci(?:si|sini|li)?\b|\baradaki aci/.test(t)) return 'kak';
  return 'kkk';
}

/** Ham metindeki kaydırıcı adları (küçük Latin ya da Yunan harfi; "alfa" → α), yazılış sırasıyla. */
function yazilanAdlar(raw: string): { latin: string[]; yunan: string[] } {
  const latin: string[] = [], yunan: string[] = [];
  const re = /(?<![\p{L}\p{N}_'’])(alfa|alpha|beta|gama|gamma|delta|teta|theta|fi|phi|psi|[α-ορ-ω]\d?|[a-wz]\d?)(?![\p{L}\p{N}_'’])/gu;
  for (const m of raw.replace(/"[^"]*"|“[^”]*”/g, ' ').matchAll(re)) {
    const ad = YUNAN_HARFLERI[m[1].toLocaleLowerCase('tr')] ?? m[1];
    if (!VARIABLE_NAME_RE.test(ad) || ['o', 'e', 'i', 'z'].includes(ad)) continue;
    (/^[α-ω]/.test(ad) ? yunan : latin).push(ad);
  }
  return { latin, yunan };
}

/** Köşe adları: cümlede yazılmış ve sahnede olmayan "ABC" / "ABCD"; yoksa sıradaki boş adlar. */
function koseAdlari(c: Clause, scene: CommandScene, n: number): string[] {
  for (const ref of c.labels) {
    if (ref.lowercase || ref.bracket) continue;
    const parcalar = scene.splitNewLabels(ref.text);
    if (parcalar?.length === n && new Set(parcalar).size === n && parcalar.every(p => !scene.findPoint(p))) return parcalar;
  }
  return scene.nextPointLabels(n);
}

export const surguluSekil: CommandHandler = {
  id: 'polygons.surgulu',
  examples: [
    'sürgülü üçgen çiz',
    'kenarları a, b ve c olan sürgülü üçgen çiz',
    'kenarları b ve c, aradaki açısı α olan sürgülü üçgen çiz',
    'açıları α ve β, aradaki kenarı c olan sürgülü üçgen çiz',
    'sürgülü dik üçgen çiz',
    'kaydırıcılı eşkenar üçgen oluştur',
    'sürgülü paralelkenar çiz',
    'kenarı a, açısı α olan sürgülü eşkenar dörtgen çiz',
    'sürgülü dikdörtgen çiz',
    'sürgülü kare çiz',
    'kenarları 5 ve 3, açısı 60 derece olan kaydırıcılı paralelkenar çiz',
  ],
  match(c) {
    if (!SURGULU.test(c.text) || !bicimOf(c) || c.negated || foreignVerb(c)) return 0;
    if (c.hasVerb('measure', 'question') && !c.hasVerb('create')) return 0;
    if (/\bbagla\b|\bbagini\b/.test(c.text)) return 0;
    return 72;
  },
  run(c, scene) {
    const bicim = bicimOf(c) ?? fail('Sürgülü şeklin türünü yazın: üçgen, dik üçgen, paralelkenar, eşkenar dörtgen, dikdörtgen ya da kare.');
    const tanim = BICIMLER[bicim];
    const k = koseAdlari(c, scene, tanim.kose);

    // Kaydırıcı adları ve başlangıç değerleri: standart harfler (a, b, c) harfine göre, öteki adlar sırayla eşlenir
    const { latin, yunan } = yazilanAdlar(c.raw);
    const uzunlukRolleri = tanim.roller.filter(r => r.tur === 'uzunluk'), aciRolleri = tanim.roller.filter(r => r.tur === 'aci');
    const ad = new Map<Rol, string>();
    const harfle = latin.length > 0 && latin.length <= uzunlukRolleri.length && latin.every(n => uzunlukRolleri.some(r => r.harf === n));
    if (harfle) for (const n of latin) ad.set(uzunlukRolleri.find(r => r.harf === n)!, n);
    else latin.slice(0, uzunlukRolleri.length).forEach((n, i) => ad.set(uzunlukRolleri[i], n));
    if (latin.length > uzunlukRolleri.length) fail(`Bu şekilde ${uzunlukRolleri.length} uzunluk kaydırıcısı var; fazladan ad yazdınız (${latin.slice(uzunlukRolleri.length).join(', ')}).`);
    if (yunan.length > aciRolleri.length) fail(aciRolleri.length ? `Bu şekilde ${aciRolleri.length} açı kaydırıcısı var; fazladan açı adı yazdınız.` : `Bu şeklin açıları sabittir; açı kaydırıcısı (${yunan.join(', ')}) kullanılamaz.`);
    yunan.forEach((n, i) => ad.set(aciRolleri[i], n));

    const sayilar = c.numbers.map((n, i) => ({ n, derece: c.isDegrees(`#${i}`) }));
    const uzunlukSayilari = sayilar.filter(s => !s.derece).map(s => s.n), aciSayilari = sayilar.filter(s => s.derece).map(s => s.n);
    if (uzunlukSayilari.length > uzunlukRolleri.length || aciSayilari.length > aciRolleri.length) {
      fail(`Sayıları kaydırıcıların başlangıç değeri olarak yazın: en çok ${uzunlukRolleri.length} uzunluk${aciRolleri.length ? ` ve ${aciRolleri.length} açı (derece)` : ''}.`);
    }

    const ayrilmis: string[] = [...ad.values()];
    const olusan: SliderObject[] = [];
    const surguler = new Map<Rol, SliderObject>();
    tanim.roller.forEach(rol => {
      const sira = rol.tur === 'uzunluk' ? uzunlukRolleri.indexOf(rol) : aciRolleri.indexOf(rol);
      const deger = (rol.tur === 'uzunluk' ? uzunlukSayilari : aciSayilari)[sira] ?? rol.deger;
      if (rol.tur === 'uzunluk' && !(deger > 0 && deger <= 1000)) fail(`Kenar uzunluğu 0 ile 1000 arasında olmalı (${trNum(deger)} yazıldı).`);
      if (rol.tur === 'aci' && !(deger > 0 && deger < 180)) fail(`Açı 0° ile 180° arasında olmalı (${trNum(deger)}° yazıldı).`);
      const isim = ad.get(rol) ?? bosSurguAdi(scene, rol.harf, rol.tur === 'aci', ayrilmis);
      ayrilmis.push(isim);
      const bulunan = surguyuBulVeyaOlustur(scene, rol.tur === 'aci'
        ? { ad: isim, min: 0, max: 180, step: 1, value: deger, aci: true }
        : { ad: isim, min: 0.1, max: Math.max(10, Math.ceil(deger * 2)), step: 0.1, value: deger });
      if (bulunan.olusturuldu) olusan.push(bulunan.slider);
      const s = bulunan.slider;
      if (!bulunan.olusturuldu && rol.tur === 'uzunluk' && !(s.value > 0)) fail(`${s.variableName} kaydırıcısının değeri (${trNum(s.value)}) kenar uzunluğu olamaz; önce “${s.variableName} = 3” yazın.`);
      surguler.set(rol, s);
    });
    const s = (i: number) => surguler.get(tanim.roller[i])!;
    const v = (i: number) => s(i).value;

    // Yerel köşeler (ilk köşe orijinde): yerleşim için kutu hesaplanır
    const r = Math.PI / 180;
    let yerel: { x: number; y: number }[];
    switch (bicim) {
      case 'kkk': case 'eskenar': case 'ikizkenar': {
        const [ab, bc, ca] = bicim === 'kkk' ? [v(2), v(0), v(1)] : bicim === 'eskenar' ? [v(0), v(0), v(0)] : [v(0), v(1), v(0)];
        if (ucgenEsitsizligi([ab, bc, ca]).durum !== 'olusur') fail(`Başlangıç değerleriyle üçgen oluşmaz (${trNum(ab)}, ${trNum(bc)}, ${trNum(ca)}): her kenar öteki ikisinin toplamından küçük olmalı. Başlangıç için uygun değerler yazın; üçgen çizildikten sonra kaydırıcılarla eşitsizliği bozabilirsiniz.`);
        yerel = [{ x: 0, y: 0 }, { x: ab, y: 0 }, triangleCoordinates(ab, bc, ca)];
        break;
      }
      case 'kak': yerel = [{ x: 0, y: 0 }, { x: v(0), y: 0 }, { x: v(1) * Math.cos(v(2) * r), y: v(1) * Math.sin(v(2) * r) }]; break;
      case 'aka': {
        const [cc, alfa, beta] = [v(0), v(1), v(2)];
        if (!(alfa + beta < 180)) fail(`Başlangıç açılarıyla üçgen oluşmaz: ${trNum(alfa)}° + ${trNum(beta)}° = ${trNum(alfa + beta)}° (iki açının toplamı 180°'den küçük olmalı).`);
        const ac = cc * Math.sin(beta * r) / Math.sin((alfa + beta) * r);
        yerel = [{ x: 0, y: 0 }, { x: cc, y: 0 }, { x: ac * Math.cos(alfa * r), y: ac * Math.sin(alfa * r) }];
        break;
      }
      case 'dik': yerel = [{ x: 0, y: v(1) }, { x: v(0), y: 0 }, { x: 0, y: 0 }]; break;
      default: {
        const a = v(0);
        const b = bicim === 'paralelkenar' || bicim === 'dikdortgen' ? v(1) : a;
        const alfa = bicim === 'paralelkenar' ? v(2) : bicim === 'eskenarDortgen' ? v(1) : 90;
        const d = { x: b * Math.cos(alfa * r), y: b * Math.sin(alfa * r) };
        yerel = [{ x: 0, y: 0 }, { x: a, y: 0 }, { x: a + d.x, y: d.y }, d];
      }
    }
    const xs = yerel.map(p => p.x), ys = yerel.map(p => p.y);
    const kutu = { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
    const merkez = scene.placeShape(kutu.maxX - kutu.minX, kutu.maxY - kutu.minY + 1.5);
    const kayma = { x: Math.round((merkez.x - (kutu.minX + kutu.maxX) / 2) * 2) / 2, y: Math.round((merkez.y - (kutu.minY + kutu.maxY) / 2) * 2) / 2 };
    const at = (i: number) => ({ x: yerel[i].x + kayma.x, y: yerel[i].y + kayma.y });
    const renk = colorIn(c);
    const nokta = (i: number, construction?: PointObject['construction']) => scene.addPoint(at(i), { label: k[i], ...(construction ? { construction } : {}) });

    // Köşeler: ilk köşe (dik üçgende C) serbest, ötekiler kurulumlu
    let pts: PointObject[];
    switch (bicim) {
      case 'kkk': case 'eskenar': case 'ikizkenar': {
        const ids = (bicim === 'kkk' ? [s(2), s(0), s(1)] : bicim === 'eskenar' ? [s(0), s(0), s(0)] : [s(0), s(1), s(0)]).map(x => x.id) as [string, string, string];
        const A = nokta(0);
        const kural = { kind: 'triangleVertex' as const, anchorId: A.id, sliderIds: ids, rotation: 0, orientation: 1 as const };
        pts = [A, nokta(1, { ...kural, vertex: 1 }), nokta(2, { ...kural, vertex: 2 })];
        break;
      }
      case 'kak': {
        const A = nokta(0);
        const B = nokta(1, { kind: 'polar', anchorId: A.id, distance: v(0), distanceSliderId: s(0).id, degrees: 0 });
        pts = [A, B, nokta(2, { kind: 'polar', anchorId: A.id, referenceId: B.id, distance: v(1), distanceSliderId: s(1).id, degrees: v(2), angleSliderId: s(2).id })];
        break;
      }
      case 'aka': {
        const A = nokta(0);
        const B = nokta(1, { kind: 'polar', anchorId: A.id, distance: v(0), distanceSliderId: s(0).id, degrees: 0 });
        pts = [A, B, nokta(2, { kind: 'asaVertex', firstId: A.id, secondId: B.id, firstDegrees: v(1), firstSliderId: s(1).id, secondDegrees: v(2), secondSliderId: s(2).id, orientation: 1 })];
        break;
      }
      case 'dik': {
        const C = nokta(2);
        const B = nokta(1, { kind: 'polar', anchorId: C.id, distance: v(0), distanceSliderId: s(0).id, degrees: 0 });
        const A = nokta(0, { kind: 'polar', anchorId: C.id, referenceId: B.id, distance: v(1), distanceSliderId: s(1).id, degrees: 90 });
        pts = [A, B, C];
        break;
      }
      default: {
        const A = nokta(0);
        const B = nokta(1, { kind: 'polar', anchorId: A.id, distance: v(0), distanceSliderId: s(0).id, degrees: 0 });
        const yan = bicim === 'paralelkenar' || bicim === 'dikdortgen' ? s(1) : s(0);
        const aciSurgusu = bicim === 'paralelkenar' ? s(2) : bicim === 'eskenarDortgen' ? s(1) : undefined;
        const D = nokta(3, { kind: 'polar', anchorId: A.id, referenceId: B.id, distance: yan.value, distanceSliderId: yan.id, degrees: aciSurgusu?.value ?? 90, ...(aciSurgusu ? { angleSliderId: aciSurgusu.id } : {}) });
        const C = nokta(2, { kind: 'translate', sourceId: D.id, vectorPointIds: [A.id, B.id] });
        pts = [A, B, C, D];
      }
    }

    const kosede = tanim.kose;
    const polygon = scene.addPolygon(pts.map(p => p.id), {
      kind: bicim === 'kare' ? 'square' : bicim === 'dikdortgen' ? 'rectangle' : kosede === 3 ? 'triangle' : 'polygon',
      ...(renk ? { color: renk } : {}), showArea: false, showPerimeter: false, edgeLabels: pts.map((_, i) => i), reuse: false,
    });
    // Canlı ölçüler: üçgende üç iç açı, dörtgende A köşesindeki açı
    if (kosede === 3) for (let i = 0; i < 3; i++) scene.addAngle(pts[(i + 1) % 3].id, pts[i].id, pts[(i + 2) % 3].id, { showValue: true });
    else scene.addAngle(pts[3].id, pts[0].id, pts[1].id, { showValue: true });

    // Canlı ilişki yazısı (şeklin altında)
    const iliski: CanliIliski = bicim === 'kak' ? { tur: 'kosinusTeoremi', pointIds: pts.map(p => p.id) }
      : bicim === 'dik' ? { tur: 'pisagor', pointIds: pts.map(p => p.id) }
        : bicim === 'aka' ? { tur: 'acilarToplami', pointIds: pts.map(p => p.id), sliderIds: [s(1).id, s(2).id] }
          : kosede === 4 ? { tur: 'dortgenTuru', pointIds: pts.map(p => p.id) }
            : { tur: 'ucgenEsitsizligi', pointIds: pts.map(p => p.id), sliderIds: (pts[1].construction as { sliderIds: string[] }).sliderIds };
    const yazi = canliIliskiYazisi(scene, iliski, { x: kutu.minX + kayma.x, y: kutu.minY + kayma.y - 1.2 }, `${k.join('')} canlı ilişki`);

    const olculer = tanim.roller.map(rol => `${rol.olcu(k)} = ${surguler.get(rol)!.variableName} = ${trNum(surguler.get(rol)!.value)}${rol.tur === 'aci' ? '°' : ' br'}`);
    const n = (i: number) => s(i).variableName;
    const ipucu = (): string => {
      switch (bicim) {
        case 'kkk': return 'Bir kenarı öteki ikisinin toplamına eşit ya da büyük yapınca üçgen oluşmaz; şekil son geçerli hâlinde bekler, alttaki yazı nedenini söyler.';
        case 'eskenar': return 'Kenar kaydırıcısı üç kenarı birlikte değiştirir; açılar hep 60° kalır.';
        case 'ikizkenar': return 'Taban, eş kenarların toplamına ulaşınca üçgen oluşmaz; alttaki yazı üçgen eşitsizliğini gösterir.';
        case 'kak': return 'Alttaki yazı kosinüs teoremini sınar.';
        case 'aka': return 'İki açının toplamı 180°\'ye ulaşınca üçgen oluşmaz; alttaki yazı açılar toplamını gösterir.';
        case 'dik': return 'Alttaki yazı Pisagor bağıntısını sınar.';
        case 'paralelkenar': return `${n(2)} = 90° olunca dikdörtgene, ${n(0)} = ${n(1)} olunca eşkenar dörtgene, ikisi birlikte kareye dönüşür; alttaki yazı o anki özel adı söyler.`;
        case 'eskenarDortgen': return `${n(1)} = 90° olunca kareye dönüşür; alttaki yazı o anki özel adı söyler.`;
        case 'dikdortgen': return `${n(0)} = ${n(1)} olunca kareye dönüşür; alttaki yazı o anki özel adı söyler.`;
        default: return 'Kenar kaydırıcısı dört kenarı birlikte değiştirir; açılar hep 90° kalır.';
      }
    };
    const sekilAdi = ({ kare: 'karesi', dikdörtgen: 'dikdörtgeni', paralelkenar: 'paralelkenarı', 'eşkenar dörtgen': 'eşkenar dörtgeni' } as Record<string, string>)[tanim.ad] ?? `${tanim.ad}i`;
    scene.say(`Sürgülü ${k.join('')} ${sekilAdi} çizildi: ${olculer.join(', ')}. Kaydırıcıları değiştirdikçe şekil yeniden kurulur; kenarlar ve açılar canlı ölçülür. ${ipucu()}`);
    scene.say(surguIletisi(olusan));
    scene.setFocus([polygon.id, ...new Set([...surguler.values()].map(x => x.id)), yazi.id]);
  },
};

export const handlers: CommandHandler[] = [surguluSekil];
