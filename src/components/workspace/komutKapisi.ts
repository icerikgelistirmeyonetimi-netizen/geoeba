import type { ToolMode } from '@/types/workspace';
import type { AppAction, KomutKapisi } from '@/math/commands/types';
import { CommandScene } from '@/math/commands/scene';
import { type Clause, fold, parseClause, splitClauses } from '@/math/commands/text';
import { komutKapaliMi } from '@/math/commands/engine';
import { COMMAND_CATALOG, HANDLERS } from '@/math/commands/handlers';
import { egriSekilOlculuyor, istenenOlculer } from '@/math/commands/handlers/measure';
import { ILKOKUL_CEVRE_ILETISI } from './ilkokulKipi';
import {
  KADEME_KIMLIKLERI, aracGorunurMu, aracSecilebilirMi, kapaliAracBildirimi, type KademeDuzeyi, type KademeId,
} from './kademeDuzeyleri';
import { aracAdi } from './toolDefinitions';

/*
 * KOMUT KAPISI: yazılı ve sesli komutlar ilkokulda ve ortaokulda araç paneliyle aynı sınırı izler (TEGM, Aralık 2026:
 * "ortaokulda Öklid, Tales, kesenler teoremi, çember denklemi açık"; "ilkokulda komut kutusu kademe sınırını denetlemiyor").
 * Komut motoru (math/commands/engine.ts) her cümleyi çizime dökmeden önce buraya sorar; cümlelerden biri kapalıysa komutun
 * hiçbir parçası uygulanmaz. Komut kutusu, sesli komut, Cebir girdisi, öneriler, komut örnekleri ve yardımdaki örnekler
 * bu tek kaynağı kullanır. Lisede ve "Tüm araçlar"da kapı yoktur.
 *
 * Kural önce araç listesinden gelir (kademeDuzeyleri.ts): komutun panelde karşılığı olan araç bu kademede görünmüyorsa
 * komut da kapalıdır. Panelde karşılığı olmayan ailelerde (teoremler, denklemle şekil, üçgen merkezleri) en küçük kademe
 * yazılıdır. Tabloda olmayan işleyici kapalı sayılmaz; komutKapisi.test.ts yeni işleyicinin buraya yazılmasını ister.
 */

/** true: her kademede açık · araclar: biri panelde görünüyorsa açık · enAz: bu kademeden itibaren açık · ileti: kapalı, bu iletiyle */
type Kural = true | { araclar: readonly ToolMode[] } | { enAz: KademeId } | { ileti: string };
type CumleKurali = (c: Clause, sahne: CommandScene, duzey: KademeId) => Kural;

const arac = (...araclar: ToolMode[]): Kural => ({ araclar });
const ORTAOKUL: Kural = { enAz: 'ortaokul' };
const LISE: Kural = { enAz: 'lise' };

const ILKOKUL_ILETISI = 'Bu çizim ilkokul araçlarında yok. Üçgen, kare, dikdörtgen ya da çember çizebilirsin.';
const LISE_ILETISI = 'Bu kurulum lise araçlarında.';

/** Cümlede en az üç nokta: "A, B ve C", "ABC", "(0;0), (4;0) ve (2;3)", "üç nokta" */
function ucNokta(c: Clause): boolean {
  const adlar = c.labels.reduce((toplam, ad) => toplam + (ad.text.match(/\p{Lu}/gu)?.length ?? 0), 0);
  return adlar + c.coords.length >= 3 || c.refersToSelection || /\b(?:uc|#\d+) nokta/.test(c.text);
}

const cember: CumleKurali = (c) => {
  if (/\bpergel/.test(c.text)) return arac('compass');
  if (/\bgec(?:en|sin|ecek|iyor)\b/.test(c.text) && !/\bmerkez/.test(c.text) && ucNokta(c)) return arac('circle_3points');
  return arac('circle');
};

/** Boyut değiştirme: uzunluk serbest, açı ve alan kendi ölçme aracıyla */
const boyut: CumleKurali = (c) => {
  if (/\bderece\w*|\baci(?:si|sini|yi|nin|sinin)?\b|∠/.test(c.text)) return arac('angle');
  if (/\balan(?:i|ini)\b/.test(c.text)) return arac('measure_area');
  return true;
};

const olcme: CumleKurali = (c, sahne, duzey) => {
  for (const tur of istenenOlculer(c, sahne)) {
    let kural: Kural;
    switch (tur) {
      case 'perimeter':
        kural = duzey === 'ilkokul' && egriSekilOlculuyor(c, sahne) ? { ileti: ILKOKUL_CEVRE_ILETISI } : arac('measure_perimeter');
        break;
      case 'area': kural = arac('measure_area'); break;
      case 'distance': case 'edges': case 'length': kural = arac('measure_distance', 'segment_length'); break;
      case 'angle': kural = arac('angle'); break;
      case 'all': kural = arac('measure_area'); break;
      case 'slope': kural = arac('measure_slope'); break;
      case 'trig': kural = arac('trig_ratios'); break;
      case 'centralAngle': case 'arcLength': kural = arac('measure_arc'); break;
      case 'radius': case 'diameter': kural = arac('circle_radius'); break;
      // Çember ve elips denklemi lisede (Canvas: "Denklemi göster"); doğrunun denklemi ortaokulda (MAT.8.2.2)
      case 'equation': kural = egriSekilOlculuyor(c, sahne) ? LISE : ORTAOKUL; break;
      default: kural = ORTAOKUL; // kiriş, köşegen, koordinat
    }
    if (kapaliIletisi(kural, duzey) !== null) return kural;
  }
  return true;
};

/** Ağırlık merkezi ve çokgenin merkezi ortaokulda; diklik, çevrel ve iç teğet merkezler ("özel merkezler") lisede */
const merkezler: CumleKurali = (c) =>
  /\bdiklik|\bcevrel|\bteget|\byukseklik|\borta ?dikme|\baci ?ortay|\bic merkez|\bozel merkez|\bmerkezler/.test(c.text) ? LISE : ORTAOKUL;

/** En uygun doğru ortaokulda da var (Canvas: "Doğrusal fonksiyon uydur"); polinom uydurma lisede */
const uydurma: CumleKurali = (c) =>
  /\bdogrusal\b|\bbirinci derece/.test(c.text) || (c.numbers.length === 1 && c.numbers[0] === 1) ? arac('function') : LISE;

const canliIliski: CumleKurali = (c) => (/\bsinus|\b[kc]osinus/.test(c.text) ? LISE : ORTAOKUL);

export const KOMUT_KURALLARI: Readonly<Record<string, Kural | CumleKurali>> = {
  // Uygulama, görünüm, geçmiş ve düzenleme: araç seçimi ve pencereler eylem() ile denetlenir
  'app.undo': true, 'app.redo': true, 'app.clearAll': true, 'app.selectAll': true, 'app.tool': true, 'app.dialog': true,
  'app.view': true, 'app.zoom': true, 'app.viewMode': true, 'app.a4Page': true, 'app.style': true, 'app.help': true, 'app.compound': true,
  'edit.delete': true, 'edit.select': true, 'edit.color': true, 'edit.fill': true, 'edit.thickness': true, 'edit.visibility': true,
  'edit.names': true, 'edit.rename': true, 'edit.move': true, 'edit.size': boyut, 'edit.text': true, 'edit.copy': true, 'edit.lock': true,
  'edit.reflex': arac('angle'),
  'marks.toggle': true, 'marks.equal': true, 'marks.set': true,
  'nokta.birlestir': true, 'nokta.birlestirHepsi': true,

  // Nokta ve çizgiler. Doğru parçası ilkokul panelinde yoktur ama komutu açıktır: şekil köşelerini birleştirmek için
  'basic.point': arac('point'), 'basic.pointAssign': arac('point'), 'basic.pointOnObject': arac('point'),
  'basic.segment': true, 'basic.line': arac('line'), 'basic.verticalLine': arac('line'), 'basic.ray': arac('ray'), 'basic.angle': arac('angle'),

  // Çokgenler
  'polygons.triangle': arac('polygon'), 'polygons.square': arac('polygon'), 'polygons.rectangle': arac('polygon'),
  'polygons.quadrilateral': arac('polygon'), 'polygons.general': arac('polygon'), 'polygons.regular': arac('regular_polygon'),
  'polygons.areaModel': arac('area_model'), 'polygons.surgulu': arac('slider'),

  // Çember, elips, denklem
  'circles.circle': cember, 'circles.ellipse': arac('ellipse'), 'circles.arc': arac('arc'), 'circles.sector': arac('sector'),
  'circles.compass': arac('compass'), 'circles.equation': LISE,
  'conics.region': LISE, 'conics.halfPlane': LISE, 'conics.parametric': LISE,

  // İnşalar
  'constructions.midpoint': arac('midpoint'), 'constructions.ratio': arac('divide_ratio'), 'constructions.perpBisector': arac('perp_bisector'),
  'constructions.angleBisector': arac('angle_bisector'), 'constructions.directionLine': arac('perpendicular', 'parallel'),
  'constructions.altitude': arac('perpendicular'), 'constructions.median': arac('midpoint'), 'constructions.intersection': arac('intersect'),
  'constructions.diagonals': ORTAOKUL, 'constructions.centers': merkezler,
  'constructions.circumcircle': arac('circle_3points'), 'constructions.incircle': LISE, 'constructions.tangent': LISE,
  'constructions.tangentCircle': LISE,
  'constructions.bindSliders': arac('slider'), 'constructions.unbindSliders': arac('slider'),

  // Dönüşümler: homoteti lisede
  'transforms.reflect': arac('reflect', 'symmetry'), 'transforms.rotate': arac('rotate'), 'transforms.translate': arac('translate'),
  'transforms.dilate': LISE,

  // Ölçme
  'measure.hide': true, 'measure.arcEdit': arac('measure_arc'), 'measure.arcBetween': arac('measure_arc'),
  'measure.trig': olcme, 'measure.circle': olcme, 'measure.line': olcme, 'measure.coordinates': olcme, 'measure.area': olcme,
  'measure.angle': olcme, 'measure.length': olcme, 'measure.all': olcme,

  // Cebir: nitel özellikler ve uç değerler lisede (Canvas fonksiyon menüsüyle aynı)
  'algebra.slider.assign': arac('slider'), 'algebra.slider.create': arac('slider'), 'algebra.slider.edit': arac('slider'),
  'algebra.slider.query': arac('slider'), 'algebra.slider.playback': arac('slider'), 'algebra.slider.animation': arac('slider'),
  'algebra.script.animation': arac('slider'), 'algebra.script.setValue': arac('slider'), 'algebra.script.trace': arac('slider'),
  'algebra.function.define': arac('function'), 'algebra.function.words': arac('function'), 'algebra.function.dialog': arac('function'),
  'algebra.function.domain': arac('function'), 'algebra.function.pointOn': arac('function'), 'algebra.function.sliderTemplate': arac('function'),
  'algebra.function.evaluate': arac('function'), 'algebra.function.extrema': LISE, 'algebra.function.analysisCard': LISE,
  'algebra.function.analysisQuestion': LISE, 'algebra.polyfit': uydurma, 'algebra.polyfit.prefix': uydurma,
  'algebra.text': true, 'algebra.text.words': true, 'algebra.fraction': arac('fraction'), 'algebra.image': arac('image'),
  'algebra.pen': arac('pen'), 'algebra.checkbox': arac('checkbox'), 'algebra.button': arac('button'), 'algebra.inputBox': arac('input_box'),

  // Teoremler: Pisagor, üçgen eşitsizliği ve açı-kenar ilişkisi 8. sınıfta; ötekiler lisede
  'teoremler.pisagorSekli': ORTAOKUL, 'teoremler.pisagorBagintisi': ORTAOKUL, 'teoremler.ucgenEsitsizligi': ORTAOKUL,
  'teoremler.aciKenar': ORTAOKUL, 'teoremler.canliIliski': canliIliski,
  'teoremler.oklidUcgeni': LISE, 'teoremler.oklidBagintilari': LISE, 'teoremler.talesSekli': LISE, 'teoremler.talesOranlari': LISE,
  'teoremler.talesCemberi': LISE, 'teoremler.ortaTaban': LISE, 'teoremler.aciortayTeoremi': LISE, 'teoremler.kenarortayTeoremi': LISE,
  'teoremler.stewart': LISE, 'teoremler.ceva': LISE, 'teoremler.menelaus': LISE, 'teoremler.sinusTeoremi': LISE,
  'teoremler.kosinusTeoremi': LISE, 'teoremler.heron': LISE, 'teoremler.disTegetCember': LISE, 'teoremler.eulerDogrusu': LISE,
  'teoremler.dokuzNoktaCemberi': LISE, 'teoremler.kiris': LISE, 'teoremler.kesen': LISE, 'teoremler.kuvvet': LISE,
  'teoremler.cevreAci': LISE, 'teoremler.tegetKirisAcisi': LISE, 'teoremler.ortakTeget': LISE,
};

/** Kural bu kademede kapalıysa gösterilecek ileti, açıksa null */
function kapaliIletisi(kural: Kural, duzey: KademeId): string | null {
  if (kural === true) return null;
  if ('ileti' in kural) return kural.ileti;
  if ('enAz' in kural) {
    if (KADEME_KIMLIKLERI.indexOf(duzey) >= KADEME_KIMLIKLERI.indexOf(kural.enAz)) return null;
    return duzey === 'ilkokul' ? ILKOKUL_ILETISI : LISE_ILETISI;
  }
  if (kural.araclar.some((a) => aracGorunurMu(duzey, a))) return null;
  if (duzey === 'ilkokul') return ILKOKUL_ILETISI;
  // Lise panelinde de olmayan araç (Elips, İşaret Kutusu, Düğme, Kalem): "lisede" demek yanıltırdı
  return kural.araclar.some((a) => aracGorunurMu('lise', a)) ? LISE_ILETISI : kapaliAracBildirimi(duzey, aracAdi(kural.araclar[0]));
}

/** Pencere açan komutun aracı */
const PENCERE_ARACI: Record<Extract<AppAction, { kind: 'openDialog' }>['dialog'], ToolMode> = {
  function: 'function', slider: 'slider', regularPolygon: 'regular_polygon', circleRadius: 'circle_radius',
};

function kapiKur(duzey: KademeId): KomutKapisi {
  return {
    cumle(isleyici, clause, sahne) {
      const kayit = KOMUT_KURALLARI[isleyici] ?? true;
      return kapaliIletisi(typeof kayit === 'function' ? kayit(clause, sahne, duzey) : kayit, duzey);
    },
    eylem(action) {
      const istenen = action.kind === 'selectTool' ? action.tool : action.kind === 'openDialog' ? PENCERE_ARACI[action.dialog] : null;
      return istenen === null || aracSecilebilirMi(duzey, istenen) ? null : kapaliAracBildirimi(duzey, aracAdi(istenen));
    },
  };
}

const KAPILAR: Partial<Record<KademeId, KomutKapisi>> = { ilkokul: kapiKur('ilkokul'), ortaokul: kapiKur('ortaokul') };

/** Kademenin komut kapısı; lisede ve "Tüm araçlar"da undefined (bütün komutlar açık). */
export function komutKapisi(duzey: KademeDuzeyi): KomutKapisi | undefined {
  return duzey === 'tum' ? undefined : KAPILAR[duzey];
}

/* ------------------------------------------------------------------ öneriler ve örnekler */

/** Komut örneği → onu uygulayan işleyici: katalogdaki yüzlerce örnek denenmeden, yalnız kuralına sorularak süzülür */
let ornekIsleyicisi: Map<string, string> | null = null;
/** Araç seçen ve pencere açan komutun kapalı olup olmadığı ancak denenince belli olur (eylem) */
const DENENEN_ISLEYICILER: ReadonlySet<string> = new Set(['app.tool', 'app.dialog', 'app.compound']);
const ornekSonuclari = new Map<string, boolean>();
/**
 * İlkokulun ekranında olmayan kavramlar (koordinat, eksen, derece, alan formülü, sürgü, fonksiyon …) geçen örnek
 * ilkokulda gösterilmez. Yalnız örnek süzgecidir: başka kademede hazırlanmış çizimde "f fonksiyonunu sil" yazılırsa çalışır.
 */
const ILKOKUL_ORNEKLERINDE_YOK =
  /\b(?:fonksiyon|surgu|kaydirici|elips|denklem|vektor|derece|eksen|koordinat|orijin|dugme|hipotenus|merkez aci)|\baci(?:si|sini|sinin|li|lari)\b|\balan(?:i|ini|lari)\b|\byay(?:i|ina|lari)\b|\b[xy] = |π|°|α|θ|\(\s*[-−]?\d/;

/** Öneri ya da örnek komut bu kademede kapalı mı? Tuvaldeki nesnelere bağlı değildir; sonuç saklanır. */
export function ornekKapaliMi(duzey: KademeDuzeyi, metin: string): boolean {
  const kapi = komutKapisi(duzey);
  if (!kapi) return false;
  const anahtar = `${duzey}|${metin}`;
  let kapali = ornekSonuclari.get(anahtar);
  if (kapali === undefined) {
    ornekIsleyicisi ??= new Map(HANDLERS.flatMap((h) => h.examples.map((ornek) => [ornek, h.id] as const)));
    const isleyici = ornekIsleyicisi.get(metin);
    const cumleler = splitClauses(metin);
    kapali = (duzey === 'ilkokul' && ILKOKUL_ORNEKLERINDE_YOK.test(fold(metin))) ? true : isleyici && cumleler.length === 1 && !DENENEN_ISLEYICILER.has(isleyici)
      ? kapi.cumle(isleyici, parseClause(cumleler[0]), new CommandScene([], [], {})) !== null
      : komutKapaliMi(metin, [], [], { kapi });
    ornekSonuclari.set(anahtar, kapali);
  }
  return kapali;
}

/** Elips, yay, sürgü ve fonksiyon örnekleri düşünce ilkokulda grupta kalanların başlığı */
const ILKOKUL_BASLIKLARI: Readonly<Record<string, string>> = { circles: 'Çember', algebra: 'Yazı, kesir ve görsel' };

/** "Komut örnekleri" listesi: kademede kapalı örnekler ve boşalan başlıklar düşer. */
export function acikKomutOrnekleri(duzey: KademeDuzeyi): typeof COMMAND_CATALOG {
  if (!komutKapisi(duzey)) return COMMAND_CATALOG;
  return COMMAND_CATALOG
    .map((grup) => ({ ...grup, title: (duzey === 'ilkokul' && ILKOKUL_BASLIKLARI[grup.id]) || grup.title, examples: grup.examples.filter((ornek) => !ornekKapaliMi(duzey, ornek)) }))
    .filter((grup) => grup.examples.length > 0);
}
