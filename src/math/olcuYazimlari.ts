import type {
  AngleObject, ArcObject, CircleObject, EllipseObject, MathObject, MeasurementKind, Point2D, PointObject,
  PolygonObject, SectorObject, SegmentObject, TrigSatiri, ViewportTransform,
} from '@/types/math';
import { worldToScreen } from '@/math/coordinates';
import { anchoredLabelPosition } from '@/math/labelAnchors';
import { labelFontScale, labelLayoutViewport, labelZoomScale, projectLabelPoint } from '@/math/labelViewport';
import {
  calculateArcLength, calculateCircleArea, calculateCircleCircumference, calculateDistance,
  calculateEllipseArea, calculateEllipsePerimeter, calculatePolygonArea, calculatePolygonPerimeter,
  calculateSectorArea, getArcGeometry,
} from '@/math/geometry';
import {
  type Adli, type Dugum, type Olcu, type Secenek, type YayUclari, type YazimAyari,
  aci, aciklama, alan, cemberCevresi, cevre, daireAlani, dilimAlani, dilimCevresi, duzMetin,
  elipsAlani, elipsCevresi, kiris, kullanilabilirAd, merkezAci, metinDugumleri, olcuDugumleri, sayi, sesli, trigDegeri, trigOrani,
  uzunluk, yaricap, yayOlcusu, yayUzunlugu,
} from '@/math/matematikYazimi';
import { type Kutu, type KutuOlcusu, type Nokta, kutuOlcusu } from '@/math/yazimDuzeni';
import { tamSayiAlan, tamSayiCevre, tamSayiDaireAlani, tamSayiCemberCevresi, toplamdanYuvarlananCevre, type TamSayiSonucu } from '@/math/tamSayiHesap';
import { type ArcMeasurement, TAU, circleGeometryOf, resolveArc, yayIcNoktasi } from '@/math/arcMeasure';

/**
 * NESNE → ÖLÇÜ YAZIMI: tuval katmanları, paneller ve komut motoru aynı kuralları kullansın diye
 * MathObject'lerden anlamsal Olcu kayıtları üretir (src/math/matematikYazimi.ts).
 *
 * Kural: ad YALNIZCA görünen nokta adlarından kurulur; nesnenin .label'ı ('Çokgen', 'BC Yayı',
 * 'A Merkezli Çember') yazımda hiç kullanılmaz. Ad kurulamazsa yazım sözcüğe düşer ('Alan = …').
 *
 * Motor tarafındaki ikizi src/math/commands/handlers/measure/common.ts'tir (CommandScene ile çalışır);
 * yay ucu / ara nokta / merkez açı kuralları iki yerde AYNI olmak zorundadır.
 */

export type NoktaBul = (id: string | undefined) => PointObject | null;

/** pointsById haritasından NoktaBul üretir. */
export const noktaBulucu = (harita: ReadonlyMap<string, PointObject>): NoktaBul =>
  (id) => (id ? harita.get(id) ?? null : null);

/** objects dizisinden NoktaBul üretir (panel ve motor yolu). */
export function nesnedenNokta(objects: readonly MathObject[]): NoktaBul {
  const harita = new Map<string, PointObject>();
  for (const o of objects) if (o.type === 'point') harita.set(o.id, o as PointObject);
  return (id) => (id ? harita.get(id) ?? null : null);
}

// ------------------------------------------------------------------------------------------------ tam / kısa

export interface IkiYazim {
  tam: Dugum[];
  kisa: Dugum[];
}

/**
 * Bir ölçünün iki biçimi. `tam` kullanıcının AYARINDAN gelir (ayar Kısa ise ikisi de kısadır);
 * `kisa` çizgiye ya da açıya sığmayan etiketin düştüğü biçimdir.
 */
export function yazimlar(o: Olcu, ayar: YazimAyari): IkiYazim {
  const tam = olcuDugumleri(o, ayar);
  return { tam, kisa: ayar.olcuYazimi === 'kisa' ? tam : olcuDugumleri(o, { ...ayar, olcuYazimi: 'kisa' }) };
}

// ------------------------------------------------------------------------------------------------ doğru parçası

/** |AB| = 10,39 br — ölçü aracıyla kurulan parçalarda birim 'cm' olabilir. */
export function segmentUzunlugu(seg: SegmentObject, nokta: NoktaBul): Olcu {
  const p1 = nokta(seg.startPointId);
  const p2 = nokta(seg.endPointId);
  const birim = seg.unit === 'cm' || (!seg.unit && seg.label?.includes('cm')) ? 'cm' : 'br';
  return uzunluk(p1, p2, p1 && p2 ? calculateDistance(p1, p2) : 0, { birim });
}

/** Çokgenin i. kenarı: |AB| (köşeler sırayla). */
export const kenarUzunlugu = (koseler: readonly PointObject[], i: number): Olcu => {
  const a = koseler[i];
  const b = koseler[(i + 1) % koseler.length];
  return uzunluk(a, b, calculateDistance(a, b));
};

// ------------------------------------------------------------------------------------------------ açı

/**
 * m(ABC^) — dış (reflex) açıda değer 360° − iç açıdır ve yazıma ' (dış açı)' niteleyicisi eklenir.
 * `derece` çağırandan gelir: tuval onu zaten hesaplamıştır (iç/dış seçimiyle birlikte).
 */
export function aciOlcusu(ang: AngleObject, nokta: NoktaBul, derece: number, s?: Secenek): Olcu {
  return aci(nokta(ang.point1Id), nokta(ang.vertexPointId), nokta(ang.point3Id), derece, {
    ...s,
    disAci: !!ang.reflex,
  });
}

/**
 * Açı rozetlerinin TAM/KISA kararı grup grup verilir: bir çokgenin bütün köşe açıları birlikte
 * karar verir (biri sığmıyorsa hepsi kısaya düşer), tek başına duran açı kendi grubudur.
 */
export function aciGrubu(ang: AngleObject, objects: readonly MathObject[]): string {
  for (const o of objects) {
    if (o.type !== 'polygon' || o.visible === false) continue;
    const ids = (o as PolygonObject).pointIds;
    const n = ids.length;
    const k = ids.indexOf(ang.vertexPointId);
    if (k < 0) continue;
    const onceki = ids[(k - 1 + n) % n];
    const sonraki = ids[(k + 1) % n];
    const komsu = (ang.point1Id === onceki && ang.point3Id === sonraki) || (ang.point1Id === sonraki && ang.point3Id === onceki);
    if (komsu) return `poly:${o.id}`;
  }
  return `aci:${ang.id}`;
}

// ------------------------------------------------------------------------------------------------ trigonometri

export interface TrigOranlari {
  derece: number;
  sin: number;
  cos: number;
  tan: number | null;
  dikKose: 'vertex' | 'p1' | 'p3' | null;
  kenarlar: { karsi: number; komsu: number; hipotenus: number } | null;
}

/** trigSatirlari'nın satır sırası: her satır AYRI bir etikettir. */
export const TRIG_SATIRLARI: readonly TrigSatiri[] = ['angle', 'sin', 'cos', 'tan'];

/** Trig etiketinin labelOffsets anahtarı: açı satırı eski tek kartın 'measure' kayıklığını devralır. */
export const trigEtiketAnahtari = (s: TrigSatiri): string => (s === 'angle' ? 'measure' : s);

/**
 * Dik üçgende oranlar kenar adlarıyla yazılır: 'sin B̂ = |AC| / |BC| = 3 / 5 = 0,6'.
 * Dik açı ÖLÇÜLEN köşedeyse (ya da üçgen dik değilse) bugünkü gibi yalnızca değer yazılır.
 * Kenarlar geometry.ts'in kuralıyla eşleşir: dik köşe p1 → komşu [köşe, kol1], karşı [kol1, kol2],
 * hipotenüs [köşe, kol2]; dik köşe p3 → komşu [köşe, kol2], karşı [kol1, kol2], hipotenüs [köşe, kol1].
 */
export function trigSatirlari(kol1: PointObject, kose: PointObject, kol2: PointObject, o: TrigOranlari): Olcu[] {
  const k = o.kenarlar;
  const kenar = (tur: 'karsi' | 'komsu' | 'hipotenus'): [Adli | null, Adli | null] | null => {
    if (!k) return null;
    if (o.dikKose === 'p1') return tur === 'komsu' ? [kose, kol1] : tur === 'karsi' ? [kol1, kol2] : [kose, kol2];
    if (o.dikKose === 'p3') return tur === 'komsu' ? [kose, kol2] : tur === 'karsi' ? [kol1, kol2] : [kose, kol1];
    return null;
  };
  const oran = (fn: 'sin' | 'cos' | 'tan', pay: 'karsi' | 'komsu', payda: 'hipotenus' | 'komsu', deger: number | null): Olcu =>
    k
      ? trigOrani(fn, kose, kenar(pay), kenar(payda), k[pay], k[payda], deger)
      : trigDegeri(fn, kose, deger);
  return [
    aci(kol1, kose, kol2, o.derece, { basamak: 1 }),
    oran('sin', 'karsi', 'hipotenus', o.sin),
    oran('cos', 'komsu', 'hipotenus', o.cos),
    oran('tan', 'karsi', 'komsu', o.tan),
  ];
}

// ------------------------------------------------------------------------------------------------ yay ve daire dilimi

/** Yayın 180° sınırı: ekranda 0,1° duyarlılıkla yazıldığı için kaba tutulur (motorla aynı). */
const YAY_EPS = 1e-4;

export interface YayGeometrisi {
  radius: number;
  startAngle: number;
  sweep: number;
}

const yayUstunde = (merkez: Point2D, r: number, p: Point2D) =>
  Math.abs(calculateDistance(merkez, p) - r) <= 1e-6 * Math.max(1, r);
const yayAcisi = (merkez: Point2D, bas: number, p: Point2D) =>
  ((Math.atan2(p.y - merkez.y, p.x - merkez.x) - bas) % TAU + TAU) % TAU;

/** Yayın ÜZERİNDE, uçlar dışında, ortasına en yakın adlandırılabilir nokta (büyük yay / yarım çember). */
function yayAraNoktasi(
  shape: ArcObject | SectorObject, objects: readonly MathObject[], merkez: Point2D, g: YayGeometrisi,
): PointObject | undefined {
  let best: { p: PointObject; d: number } | undefined;
  for (const o of objects) {
    if (o.type !== 'point' || o.visible === false) continue;
    const p = o as PointObject;
    if (p.id === shape.startPointId || p.id === shape.centerPointId || p.id === shape.directionPointId) continue;
    if (!kullanilabilirAd(p)) continue;
    if (!yayUstunde(merkez, g.radius, p)) continue;
    const u = yayAcisi(merkez, g.startAngle, p);
    if (!(u > 1e-6 && u < g.sweep - 1e-6)) continue;
    const d = Math.abs(u - g.sweep / 2);
    if (!best || d < best.d) best = { p, d };
  }
  return best?.p;
}

/**
 * Yay / daire diliminin uçları. Yön noktası yayın ÜZERİNDE değilse (yalnızca yönü veriyorsa) son uç
 * adlandırmada KULLANILMAZ: '|A͡B|' yerine 'Yay uzunluğu ≈ …' yazılır.
 */
export function yayUclari(
  shape: ArcObject | SectorObject, nokta: NoktaBul, objects: readonly MathObject[], g: YayGeometrisi,
): YayUclari {
  const merkez = nokta(shape.centerPointId);
  const yon = nokta(shape.directionPointId);
  const buyuk = g.sweep > Math.PI + YAY_EPS;
  const yarim = Math.abs(g.sweep - Math.PI) <= YAY_EPS;
  return {
    bas: nokta(shape.startPointId),
    son: merkez && yon && yayUstunde(merkez, g.radius, yon) ? yon : null,
    ara: merkez && (buyuk || yarim) ? yayAraNoktasi(shape, objects, merkez, g) : undefined,
    buyuk,
    yarim,
  };
}

/**
 * Yay / daire diliminin merkez açısı: ucu yayın üzerinde olan YAYDA m(A͡B), yoksa m(∠AOB). Dış açı seçiliyse
 * (centralAngleReflex) çizilen yayın değil merkezdeki açının tamamlayanıdır: m(∠AOB) = 360° − derece.
 */
export function yayMerkezAcisi(
  shape: ArcObject | SectorObject, nokta: NoktaBul, objects: readonly MathObject[], g: YayGeometrisi,
  derece: number, s?: Secenek,
): Olcu {
  if (shape.centralAngleReflex) {
    return merkezAci(nokta(shape.startPointId), nokta(shape.centerPointId), nokta(shape.directionPointId), 360 - derece, { ...s, disAci: true });
  }
  const uclar = yayUclari(shape, nokta, objects, g);
  if (shape.type === 'arc' && uclar.son) return yayOlcusu(uclar, derece, s);
  return merkezAci(nokta(shape.startPointId), nokta(shape.centerPointId), nokta(shape.directionPointId), derece, s);
}

/**
 * Yay / daire diliminin açık ölçüleri (tuval 4.5 katmanı): yay uzunluğu, dilim alanı/çevresi,
 * yarıçap, kiriş ya da çap. Sıra bugünkü sırayla aynıdır; anahtarlar (sürükleme/gizleme) değişmez.
 */
export function yayOlculeri(
  shape: ArcObject | SectorObject, nokta: NoktaBul, objects: readonly MathObject[], g: YayGeometrisi,
): { kind: MeasurementKind; olcu: Olcu }[] {
  const out: { kind: MeasurementKind; olcu: Olcu }[] = [];
  const uclar = yayUclari(shape, nokta, objects, g);
  const merkez = nokta(shape.centerPointId);
  const bas = nokta(shape.startPointId);
  const yon = nokta(shape.directionPointId);
  const isSector = shape.type === 'sector';
  const yayBoyu = calculateArcLength(g.radius, g.sweep);
  if (shape.showArcLength) out.push({ kind: 'arcLength', olcu: yayUzunlugu(uclar, yayBoyu) });
  if (isSector && (shape as SectorObject).showArea) {
    out.push({ kind: 'area', olcu: dilimAlani(bas, merkez, yon, calculateSectorArea(g.radius, g.sweep)) });
  }
  if (isSector && (shape as SectorObject).showPerimeter) {
    out.push({ kind: 'perimeter', olcu: dilimCevresi(bas, merkez, yon, yayBoyu + 2 * g.radius) });
  }
  if (shape.showRadius) out.push({ kind: 'radius', olcu: yaricap(merkez, bas, g.radius) });
  if (shape.showChordLength) {
    const capMi = Math.abs(g.sweep - Math.PI) < 1e-6;
    out.push({ kind: 'chordLength', olcu: kiris(bas, uclar.son, 2 * g.radius * Math.sin(g.sweep / 2), capMi) });
  }
  return out;
}

/**
 * İki nokta arasındaki yay ÖLÇÜMÜ (7.5 katmanı). Adlar, büyük/yarım kararı ve ara nokta
 * arcMeasure.ts'ten (resolveArc + yayIcNoktasi) gelir: rozet ile 'BD yayı' başlığı asla çelişmez.
 */
export function yayOlcumuYazimi(
  m: ArcMeasurement, objects: readonly MathObject[], nokta: NoktaBul,
): { uzunluk: Olcu; olcu: Olcu } | null {
  const r = resolveArc(m, objects);
  if (!r) return null;
  const T = nokta(m.throughPointId);
  const u = T ? yayAcisi(r.center, r.startAngle, T) : -1;
  const icte = T && u > 1e-7 && u < r.sweep - 1e-7 ? T : undefined;
  const uclar: YayUclari = {
    bas: nokta(m.pointIds[0]),
    son: nokta(m.pointIds[1]),
    ara: r.major || r.half ? icte ?? yayIcNoktasi(m, objects, r) : undefined,
    buyuk: r.major,
    yarim: r.half,
  };
  return { uzunluk: yayUzunlugu(uclar, r.length), olcu: yayOlcusu(uclar, r.degrees, { basamak: 1 }) };
}

// ------------------------------------------------------------------------------------------------ ölçüm kartları

export type KartTuru = 'cokgen' | 'cember' | 'elips';
export type KartSatiri = 'yaricap' | 'alan' | 'cevre';
/**
 * Her ölçü AYRI bir etikettir (2026-09-24, kullanıcı: "çevre, alan, yarıçap … ayrı labeller içinde,
 * birleşik olmamalı"). Anahtar etiketin labelOffsets / labelAnchors / labelTexts / gizleme anahtarıdır;
 * eski tek kartın 'area' (alan yoksa 'perimeter') kayıklığı aynı adlı etikete geçer.
 * Çemberin "Ç(M, r)" başlık kartı 8 Ekim 2026'da kaldırıldı (kullanıcı: "alakasını anlayamadım").
 */
export type KartAnahtari = 'radius' | 'area' | 'perimeter';

export const KART_ANAHTARLARI: Record<KartSatiri, KartAnahtari> = {
  yaricap: 'radius', alan: 'area', cevre: 'perimeter',
};

/**
 * Çemberin yarıçapı çizili mi: merkezle yarıçap noktasını birleştiren görünür bir doğru parçası varsa yarıçap etiketi
 * kartta değil, o çizginin yanında (doğru parçası uzunluğu gibi) durur. Üç noktadan geçen çemberde merkez adsızdır.
 */
export function cemberYaricapCizgisiVar(c: CircleObject, objects: readonly MathObject[]): boolean {
  if ((c.throughPointIds?.length ?? 0) > 0 || !c.radiusPointId) return false;
  const [a, b] = [c.centerPointId, c.radiusPointId];
  return objects.some((o) => o.type === 'segment' && o.visible !== false
    && ((o.startPointId === a && o.endPointId === b) || (o.startPointId === b && o.endPointId === a)));
}

/** Çemberin yarıçap etiketi: açıkça açılıp kapatılmadıysa alan/çevre etiketleriyle birlikte görünür. */
export const cemberYaricapiGorunur = (c: CircleObject): boolean => c.showRadius ?? !!(c.showArea || c.showPerimeter);

/** Tek bir ölçü etiketi (bir şeklin başlık, yarıçap, alan ve çevre etiketleri ayrı ayrı gelir). */
export interface OlcumKarti {
  id: string;
  tur: KartTuru;
  /** Bu etiketin labelOffsets / labelAnchors / gizleme anahtarı */
  anahtar: KartAnahtari;
  satir: KartSatiri;
  /** Tek satır: bir etikette yalnızca bir ölçü yazılır */
  satirlar: Dugum[][];
  /** Etiketin düz metni (sağ tık > Etiketi düzenle diyaloğunun başlangıç değeri) */
  duz: string;
  /** Ekran okuyucu metni */
  sesli: string;
  /** Fare ipucu (<title>): seslendirme metni görsel arayüze sızmasın */
  ipucu: string;
  olcu: KutuOlcusu;
  /** Kutunun MERKEZİ (ekran px), sürükleme kayıklığı UYGULANMADAN */
  merkez: Nokta;
  /** Sürükleme kayıklığı UYGULANMIŞ ekran kutusu (çakışma denetimleri bunu kullanır) */
  kutu: Kutu;
}

export interface KartGirdisi {
  objects: readonly MathObject[];
  viewport: ViewportTransform;
  yazim: YazimAyari;
  /** Canvas'ın fs(temel, 'measure') işlevi */
  px: (temel: number) => number;
  /**
   * Yazı ölçeği (Canvas.yaziOlcegi: labelFontScale(viewport, yaziAltSiniri)). Verilmezse labelFontScale(viewport).
   * Yazı alt sınırı (StyleSettings.yaziAltSiniri) devredeyken uzaklaşınca yerleşim ölçeğini aşar: yazı şekle göre
   * büyük kalır ve yerleşim uzayındaki kutular (yığın aralığı, kenar etiketi payı, çakışma kutusu) o oranda büyür.
   * Yerleşim görünümüyle (zoom 44) çakışma kutuları için çağrılırken Canvas buraya max(1, yaziOrani) verir.
   */
  yaziOlcegi?: number;
}

const kartSesli = (satirlar: Olcu[], ayar?: YazimAyari): string =>
  satirlar.map((s) => sesli(s, ayar)).join('. ');

/** Fare ipucu: ekran okuyucu metni DEĞİL okunur açıklama ('ABC üçgeninin alanı: 6 br²'). */
const kartIpucu = (satirlar: Olcu[], ayar?: YazimAyari): string =>
  satirlar.map((s) => aciklama(s, ayar)).join(' · ');

const kartDugumleri = (satirlar: Olcu[], ayar: YazimAyari): Dugum[][] =>
  satirlar.map((s) => olcuDugumleri(s, ayar));

/**
 * Görünen tam sayılardan hesaplanmış türetilmiş değeri ölçüye yazar: '≈' yalnız şeklin gerçek değerinden
 * farklıysa; kesin sonuç (7,5) yuvarlanmaz.
 */
export function tamSayiOlcusu(o: Olcu, r: TamSayiSonucu): Olcu {
  return {
    ...o,
    deger: r.deger,
    yaklasik: r.yaklasik || undefined,
    sabitBasamak: r.sabitBasamak || undefined,
    basamak: r.sabitBasamak ? (Number.isInteger(r.deger) ? 0 : 1) : o.basamak,
  };
}

/**
 * Çokgenin alan/çevre kartının satırları (A(ABC) = …, Ç(ABC) = …). `tamSayi`: alan ve çevre GÖRÜNEN tam
 * sayılardan hesaplanır (çevre = görünen kenarların toplamı; dikdörtgen/dik üçgen alanı görünen kenarlardan).
 * `ilkokul` (tamSayi ile): çevre GERÇEK kenarların toplamının yuvarlanmışıdır, tam sayı değilse "yaklaşık"
 * (tamSayiHesap.toplamdanYuvarlananCevre; uzman 4. tur [176]).
 */
export function cokgenKartSatirlari(
  girdi: readonly PointObject[], alanVar: boolean, cevreVar: boolean, tamSayi = false, ilkokul = false,
): { olculer: Olcu[]; turler: KartSatiri[] } {
  const koseler = [...girdi];
  const olculer: Olcu[] = [];
  const turler: KartSatiri[] = [];
  if (alanVar) {
    const gercek = calculatePolygonArea(koseler);
    const o = alan(koseler, gercek);
    olculer.push(tamSayi ? tamSayiOlcusu(o, tamSayiAlan(koseler, gercek)) : o);
    turler.push('alan');
  }
  if (cevreVar) {
    const o = cevre(koseler, calculatePolygonPerimeter(koseler));
    olculer.push(tamSayi ? tamSayiOlcusu(o, ilkokul ? toplamdanYuvarlananCevre(koseler) : tamSayiCevre(koseler)) : o);
    turler.push('cevre');
  }
  return { olculer, turler };
}

/**
 * Çemberin etiketleri: yarıçap r = |OT|, Alan = πr², Çevre = 2πr (başlık kartı yok; çemberin adı
 * zaten merkez noktasının adında okunur).
 */
export function cemberKartSatirlari(
  merkez: PointObject | null, yaricapNoktasi: PointObject | null, r: number, alanVar: boolean, cevreVar: boolean,
  yaricapVar = true, tamSayi = false,
): { satirlar: Olcu[]; turler: KartSatiri[] } {
  const satirlar: Olcu[] = [];
  const turler: KartSatiri[] = [];
  if (!yaricapVar && !alanVar && !cevreVar) return { satirlar, turler };
  if (yaricapVar) { satirlar.push(yaricap(merkez, yaricapNoktasi, r)); turler.push('yaricap'); }
  // Tam sayı: alan ve çevre GÖRÜNEN (tam sayıya yuvarlanmış) yarıçapla hesaplanır
  if (alanVar) { satirlar.push(daireAlani(tamSayi ? tamSayiDaireAlani(r).deger : calculateCircleArea(r))); turler.push('alan'); }
  if (cevreVar) { satirlar.push(cemberCevresi(tamSayi ? tamSayiCemberCevresi(r).deger : calculateCircleCircumference(r))); turler.push('cevre'); }
  return { satirlar, turler };
}

/** Elipsin kartı: Alan = πab ≈ …, Çevre ≈ … (çevre her zaman yaklaşıktır). */
export function elipsKartSatirlari(
  a: number, b: number, alanVar: boolean, cevreVar: boolean,
): { olculer: Olcu[]; turler: KartSatiri[] } {
  const olculer: Olcu[] = [];
  const turler: KartSatiri[] = [];
  if (alanVar) { olculer.push(elipsAlani(calculateEllipseArea(a, b))); turler.push('alan'); }
  if (cevreVar) { olculer.push(elipsCevresi(calculateEllipsePerimeter(a, b))); turler.push('cevre'); }
  return { olculer, turler };
}

/** Çemberin ekrandaki merkezi ve yarıçap noktası (üç noktadan geçen çemberde merkez ADSIZDIR). */
export function cemberMerkezi(
  circ: CircleObject, objects: readonly MathObject[], nokta: NoktaBul,
): { merkez: Point2D; radius: number; merkezNoktasi: PointObject | null; yaricapNoktasi: PointObject | null } | null {
  const g = circleGeometryOf(circ, objects);
  if (!g) return null;
  const uc = circ.throughPointIds && circ.throughPointIds.length === 3;
  return {
    merkez: g.center,
    radius: g.radius,
    merkezNoktasi: uc ? null : nokta(circ.centerPointId),
    yaricapNoktasi: uc ? null : nokta(circ.radiusPointId),
  };
}

/** Kartın üst kenarından merkezine: kutular bugünkü ÜST kenarlarında kalsın diye (sürükleme kayıklıkları tutar). */
const kartMerkezi = (cx: number, ust: number, olcu: KutuOlcusu): Nokta => ({ x: cx, y: ust + olcu.yukseklik / 2 });

/** Kenar etiketinin kenardan uzaklığı (Canvas 4. katmanla aynı: kutu yarı yüksekliği + bu pay). */
const KENAR_ETIKET_PAYI = 12;

/**
 * Alan/çevre kartının üst kenarı: çokgenin en alt köşesinin altı. Kenar uzunluğu etiketleri açıkken
 * alttaki kenarın etiketi de hesaba katılır, yoksa kart onun üstüne biner.
 */
function cokgenKartUstu(
  ekran: Nokta[], edgeLabels: readonly number[] | undefined, kenarKutuYuksekligi: number, taban: number,
  /** Kenar etiketinin kenardan payı (Canvas kenarAraligi'ndaki 12 px; yazı/yerleşim oranıyla ölçekli gelir) */
  kenarPayi = KENAR_ETIKET_PAYI,
): number {
  const altY = Math.max(...ekran.map((p) => p.y));
  let en = altY + taban;
  if (!edgeLabels?.length) return en;
  const cx = ekran.reduce((t, p) => t + p.x, 0) / ekran.length;
  const cy = ekran.reduce((t, p) => t + p.y, 0) / ekran.length;
  for (const i of edgeLabels) {
    if (i < 0 || i >= ekran.length) continue;
    const a = ekran[i];
    const b = ekran[(i + 1) % ekran.length];
    const ox = (a.x + b.x) / 2;
    const oy = (a.y + b.y) / 2;
    const boy = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    let ny = (b.x - a.x) / boy;
    if ((ox - cx) * (-(b.y - a.y) / boy) + (oy - cy) * ny < 0) ny = -ny;
    const alt = oy + ny * (kenarKutuYuksekligi / 2 + kenarPayi) + kenarKutuYuksekligi / 2;
    en = Math.max(en, alt + 4);
  }
  return en;
}

/** Aynı şeklin alt alta dizilen ayrı etiketleri arasındaki boşluk (referans px; yay/dilim yığınıyla aynı). */
const ETIKET_ARALIGI = 6;

/**
 * ÖLÇÜM KARTLARI ÖN GEÇİŞİ — çokgen alan/çevre, çember ve elips etiketlerinin ekran kutuları.
 * Her ölçü kendi kutusundadır; bir şeklin etiketleri şeklin altında alt alta dizilir.
 * Tuvalin 4, 4.6, 5, 6 (açı rozetleri) ve 7.5 (yay rozetleri) katmanları bu TEK listeyi okur:
 * kutu ölçüsü iki kez hesaplanmaz ve rozetler etiketlerin üstüne düşmez.
 */
export function olcumKartKutulari(g: KartGirdisi): OlcumKarti[] {
  const { objects, viewport, yazim, px } = g;
  const z = viewport.zoom || 1;
  // Ekran kutusu yazı ölçeğiyle ölçülür. Yerleşim uzayındaki kutu boyları `oran` ile çarpılır: yazı alt sınırı
  // devredeyken (uzaklaşınca fontScale > zoomScale) yığın açılır; yakınlaşınca (fontScale tavanı 1,05 < zoomScale)
  // yerleşim eskisi gibi yazıdan bağımsız kalır ki kartın dünya merkezi korunsun (oran ≥ 1).
  const fontScale = g.yaziOlcegi ?? labelFontScale(viewport);
  const oran = Math.max(1, fontScale / (labelZoomScale(viewport) || 1));
  const layoutViewport = labelLayoutViewport(viewport);
  const out: OlcumKarti[] = [];
  // Etiket doğal yerinden 18 yerleşim px'i ayrılınca uzak sayılır (olcuEtiketi.ETIKET_UZAK_ESIK, Canvas.serbestEtiketYeri)
  const uzakEsigi = 18 * labelZoomScale(viewport);
  /** Şeklin etiketlerini üst kenarı `ust` olan dikey bir yığına dizer; her satır ayrı bir etikettir. */
  const ekle = (
    o: MathObject, tur: KartTuru, satirlar: Olcu[], turler: KartSatiri[],
    cx: number, ust: number, boy: number,
  ) => {
    let y = ust;
    satirlar.forEach((s, i) => {
      const satir = turler[i];
      const anahtar = KART_ANAHTARLARI[satir];
      const anchor = o.labelAnchors?.[anahtar];
      const kayiklik = o.labelOffsets?.[anahtar];
      // YAZIM KURALI (kullanıcı, 25.10.2026): alan ve çevrenin kısa / tam biçimi yoktur, tek biçimde yazılırlar: çokgen
      // adıyla ('A(ABC) = 6 birim kare'), çember ve elips formülsüz ('Alan = 28 birim kare', 'Çevre = 19 br'). Yarıçap bir
      // uzunluktur: parça ve açı etiketleri gibi yanındayken kısa ('r = 3 br'), sürüklenip ayrılınca tam ('r = |MT| = 3 br').
      const uzak = !!anchor || (!!kayiklik && Math.hypot(kayiklik.x, kayiklik.y) * z > uzakEsigi);
      const kisaYazim = satir === 'yaricap' ? !uzak : tur !== 'cokgen';
      // Kullanıcının elle yazdığı etiket metni (sağ tık > Etiketi düzenle) hesaplanan yazının yerine geçer
      const ozel = o.labelTexts?.[anahtar];
      const dugumler = ozel !== undefined ? [metinDugumleri(ozel)] : kisaYazim ? [yazimlar(s, yazim).kisa] : kartDugumleri([s], yazim);
      const olcu = kutuOlcusu(dugumler, boy);
      // Doğal merkez referans ölçekte yerleşir ve dünya konumunu korur.
      // Referans ölçü değişmez; gerçek çakışma kutusu çizilen yazıyla aynı ölçekte kalır.
      // Yerleşim uzayındaki kutu: yazı yerleşimden büyük kalıyorsa (oran > 1) yığındaki etiketler o kadar açılır
      // ki ekranda üst üste binmesinler (yazı alt sınırı).
      const yerlesimOlcu: KutuOlcusu = { ...olcu, genislik: olcu.genislik * oran, yukseklik: olcu.yukseklik * oran };
      const width = olcu.genislik * fontScale, height = olcu.yukseklik * fontScale;
      const merkez = projectLabelPoint(kartMerkezi(cx, y, yerlesimOlcu), viewport);
      y += yerlesimOlcu.yukseklik + ETIKET_ARALIGI * oran; // aralık da yazıyla ölçeklenir (mesafe oranlaması)
      // Kayıklık ve çapa DÜNYA biriminde: uzaklaşınca etiket şekille birlikte yerinde kalır (Canvas.etiketKaymasi ile aynı)
      const fixed = anchor ? anchoredLabelPosition(anchor, objects, width / z) : null;
      const screen = fixed ? worldToScreen(fixed, viewport) : null;
      const dx = screen ? screen.x - merkez.x : kayiklik ? kayiklik.x * z : 0;
      const dy = screen ? screen.y - merkez.y : kayiklik ? -kayiklik.y * z : 0;
      out.push({
        id: o.id, tur, anahtar, satir,
        satirlar: dugumler,
        duz: ozel ?? duzMetin(dugumler[0]),
        sesli: ozel ?? kartSesli([s], yazim),
        ipucu: ozel ?? kartIpucu([s], yazim),
        olcu,
        merkez,
        kutu: {
          x0: merkez.x + dx - width / 2,
          y0: merkez.y + dy - height / 2,
          x1: merkez.x + dx + width / 2,
          y1: merkez.y + dy + height / 2,
        },
      });
    });
  };
  const nokta = nesnedenNokta(objects);

  for (const o of objects) {
    if (o.visible === false) continue;
    const alanVar = !!(o as PolygonObject).showArea;
    const cevreVar = !!(o as PolygonObject).showPerimeter;
    // Yarıçapı çizili çemberde yarıçap etiketi kartta değil çizginin yanındadır (Canvas, 5. katman)
    const yaricapVar = o.type === 'circle' && cemberYaricapiGorunur(o) && !cemberYaricapCizgisiVar(o, objects);
    if (!alanVar && !cevreVar && !yaricapVar) continue;

    if (o.type === 'polygon') {
      const poly = o as PolygonObject;
      const koseler = poly.pointIds.map((id) => nokta(id)).filter((p): p is PointObject => !!p);
      if (koseler.length < 3 || koseler.length !== poly.pointIds.length) continue;
      const ekran = koseler.map((p) => worldToScreen(p, layoutViewport));
      const cx = ekran.reduce((t, p) => t + p.x, 0) / ekran.length;
      const { olculer, turler } = cokgenKartSatirlari(koseler, alanVar, cevreVar, yazim.tamSayi, yazim.yaklasikSozcukle);
      // İlk etiketin üst kenarı: en alt köşenin 22 px altı.
      // Kenar etiketleri açıksa etiketler onların da ALTINA iner (yoksa alt kenarın etiketini örtüyordu).
      const kenarBoyu = kutuOlcusu([[sayi(0)]], px(11)).yukseklik * oran;
      // Paylar (taban 22, kenar payı 12) yazı/yerleşim oranıyla ölçeklenir: kart kenar etiketine değmesin
      const ust = cokgenKartUstu(ekran, poly.edgeLabels, kenarBoyu, 22 * oran, KENAR_ETIKET_PAYI * oran);
      ekle(poly, 'cokgen', olculer, turler, cx, ust, px(11));
      continue;
    }
    if (o.type === 'circle') {
      const c = cemberMerkezi(o as CircleObject, objects, nokta);
      if (!c) continue;
      const ekran = worldToScreen(c.merkez, layoutViewport);
      const { satirlar, turler } = cemberKartSatirlari(c.merkezNoktasi, c.yaricapNoktasi, c.radius, alanVar, cevreVar, yaricapVar, yazim.tamSayi);
      ekle(o, 'cember', satirlar, turler, ekran.x, ekran.y + c.radius * layoutViewport.zoom + 14 * oran, px(11));
      continue;
    }
    if (o.type === 'ellipse') {
      const elp = o as EllipseObject;
      const merkez = nokta(elp.centerPointId);
      if (!merkez) continue;
      const ekran = worldToScreen(merkez, layoutViewport);
      const ryPx = Math.abs(elp.radiusY) * layoutViewport.zoom;
      const { olculer, turler } = elipsKartSatirlari(elp.radiusX, elp.radiusY, alanVar, cevreVar);
      ekle(elp, 'elips', olculer, turler, ekran.x, ekran.y + ryPx + 14 * oran, px(11));
    }
  }
  return out;
}

/** Yay / daire dilimi geometrisi (tuvalin kullandığı biçimde); çözülemezse null. */
export function yayGeometrisi(shape: ArcObject | SectorObject, nokta: NoktaBul): YayGeometrisi | null {
  const merkez = nokta(shape.centerPointId);
  const bas = nokta(shape.startPointId);
  const yon = nokta(shape.directionPointId);
  if (!merkez || !bas || !yon) return null;
  const g = getArcGeometry(merkez, bas, yon);
  return g ? { radius: g.radius, startAngle: g.startAngle, sweep: g.sweep } : null;
}
