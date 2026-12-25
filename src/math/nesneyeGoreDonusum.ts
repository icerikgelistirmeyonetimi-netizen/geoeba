import type { MathObject, Point2D, ViewportTransform } from '@/types/math';
import { COLORS, CommandScene, fail, trKoordinat, trNum } from './commands/scene';
import {
  type Anchor, type PointMap, TRANSFORMABLE, createImages, describeAll, imageNames,
  reflectAxisMap, reflectFunctionMap, reflectLineMap, reflectPointMap, rotateMap, translateMap,
} from './commands/handlers/transforms/core';

/*
 * NESNEYE GÖRE DÖNÜŞÜM (tuval araçları için saf yardımcı; TEGM geri bildirimi, Aralık 2026: "yansıtma vb. nesneye
 * göre yapılmamış").
 *
 * Yansıma, Döndürme ve Öteleme araçları görüntüyü SAHNEDEKİ BİR NESNEYE BAĞLI kurar: doğruya / doğru parçasına / ışına
 * göre yansıma ayna nesnesinin iki tanım noktasına, noktaya göre yansıma ve noktanın etrafında döndürme o noktaya,
 * vektörle öteleme vektörün iki ucuna `reflect` / `rotate` / `translate` kurulumuyla bağlanır. Ayna doğrusu, merkez ya da
 * vektör sürüklenince (ya da kaynak şekil değişince) görüntü de canlı değişir; yazılı komutlar ("ABC'yi d doğrusuna göre
 * yansıt") aynı görüntüyü kurar (transforms/core.ts). Girdi dizisi değişmez; geçersiz istekte Türkçe iletili Error atılır.
 */

export type NesneyeGoreDonusum =
  /** Doğru, doğru parçası ya da ışının iki tanım noktasından geçen doğruya göre yansıma */
  | { tur: 'yansitDogru'; noktaIds: [string, string]; ad?: string }
  /** Doğrusal bir fonksiyonun grafiğine göre yansıma (ad yönelme hâlinde: "f(x) = 2x + 1 doğrusuna") */
  | { tur: 'yansitFonksiyon'; fonksiyonId: string; ad?: string }
  /** Bir noktaya göre yansıma (nokta simetrisi): merkezId varsa o noktaya bağlı, yoksa sabit merkez (orijin) */
  | { tur: 'yansitNokta'; merkezId?: string; merkez?: Point2D }
  /** Koordinat eksenlerine ya da y = ±x doğrularına göre yansıma */
  | { tur: 'yansitEksen'; eksen: 'x' | 'y' | 'y=x' | 'y=-x' }
  /** Bir nokta (merkezId) ya da sabit merkez etrafında derece kadar döndürme (pozitif: saat yönünün tersi) */
  | { tur: 'dondur'; merkezId?: string; merkez?: Point2D; derece: number }
  /** vektorNoktalari[0] → vektorNoktalari[1] vektörüyle öteleme */
  | { tur: 'otele'; vektorNoktalari: [string, string] };

export interface NesneyeGoreSonuc {
  /** Görüntülerle çözülmüş sahne */
  nesneler: MathObject[];
  /** Hedef sırasıyla görüntülerin kimlikleri (aynı görüntü zaten varsa onun kimliği) */
  goruntuIds: string[];
  /** Yeni nesne eklenmediyse (görüntülerin hepsi zaten vardı) true */
  zatenVardi: boolean;
  /** Kullanıcıya gösterilecek Türkçe ileti */
  ileti: string;
}

/** Bu nesne nesneye göre dönüştürülebilir mi (nokta, parça, doğru, ışın, çokgen, çember, elips, yay, dilim, açı, fonksiyon grafiği) */
export const nesneyeGoreDonusturulebilir = (o: MathObject | undefined): boolean => !!o && TRANSFORMABLE.includes(o.type);

const EKSEN_ADI = { x: 'x eksenine', y: 'y eksenine', 'y=x': 'y = x doğrusuna', 'y=-x': 'y = −x doğrusuna' } as const;

export function nesneyeGoreGoruntu(
  objects: readonly MathObject[],
  hedefIds: readonly string[],
  donusum: NesneyeGoreDonusum,
  secenekler: { renk?: string; viewport?: ViewportTransform } = {},
): NesneyeGoreSonuc {
  const scene = new CommandScene([...objects], [], secenekler.viewport ? { viewport: secenekler.viewport } : {});
  if (!hedefIds.length) fail('Dönüştürülecek şekli seçin.');
  const hedefler = hedefIds.map(id => scene.get(id) ?? fail('Dönüştürülecek nesne bulunamadı.'));
  for (const h of hedefler) if (!nesneyeGoreDonusturulebilir(h)) fail(`${h.label || 'Bu nesne'} bu araçla dönüştürülemiyor.`);

  const merkez = (merkezId?: string, konum?: Point2D): Anchor => {
    if (merkezId) { const p = scene.point(merkezId); return { id: p.id, at: { x: p.x, y: p.y }, phrase: `${p.label} noktası` }; }
    const at = konum ?? { x: 0, y: 0 };
    const orijin = Math.abs(at.x) < 1e-12 && Math.abs(at.y) < 1e-12;
    return { at: { x: at.x, y: at.y }, phrase: orijin ? 'orijin' : `${trKoordinat(at)} noktası` };
  };

  let map: PointMap, nasil: string;
  switch (donusum.tur) {
    case 'yansitDogru': {
      const [a, b] = donusum.noktaIds.map(id => scene.point(id));
      map = reflectLineMap(scene, a.id, b.id);
      // `ad` yönelme hâlinde verilir: "d doğrusuna", "[AB] doğru parçasına"
      nasil = `${donusum.ad || `${a.label}${b.label} doğrusuna`} göre yansıtıldı`;
      break;
    }
    case 'yansitFonksiyon': {
      if (hedefler.some(h => h.id === donusum.fonksiyonId)) fail('Grafik kendisine göre yansıtılamaz: başka bir ayna seçin.');
      map = reflectFunctionMap(scene, donusum.fonksiyonId);
      nasil = `${donusum.ad || `${scene.get(donusum.fonksiyonId)?.label ?? 'seçilen'} doğrusuna`} göre yansıtıldı`;
      break;
    }
    case 'yansitNokta': {
      const m = merkez(donusum.merkezId, donusum.merkez);
      if (donusum.merkezId && hedefler.some(h => h.id === donusum.merkezId)) fail('Nokta kendisine göre yansıtılamaz: başka bir merkez seçin.');
      map = reflectPointMap(scene, m);
      nasil = `${m.phrase === 'orijin' ? 'orijine' : `${m.phrase}na`} göre yansıtıldı`;
      break;
    }
    case 'yansitEksen': {
      map = reflectAxisMap(scene, donusum.eksen);
      nasil = `${EKSEN_ADI[donusum.eksen]} göre yansıtıldı`;
      break;
    }
    case 'dondur': {
      if (!Number.isFinite(donusum.derece) || donusum.derece === 0) fail('Döndürme açısı sıfırdan farklı bir sayı olmalı.');
      const m = merkez(donusum.merkezId, donusum.merkez);
      map = rotateMap(scene, m, donusum.derece);
      const yon = donusum.derece > 0 ? 'saat yönünün tersine' : 'saat yönünde';
      nasil = `${m.phrase} etrafında ${yon} ${trNum(Math.abs(donusum.derece))}° döndürüldü`;
      break;
    }
    case 'otele': {
      const [a, b] = donusum.vektorNoktalari.map(id => scene.point(id));
      if (a.id === b.id || Math.hypot(a.x - b.x, a.y - b.y) < 1e-12) fail('Öteleme vektörünün iki ucu farklı konumda olmalı.');
      map = translateMap(scene, { ids: [a.id, b.id] });
      nasil = `${a.label}${b.label} vektörüyle ${trKoordinat({ x: b.x - a.x, y: b.y - a.y })} ötelendi`;
      break;
    }
    default: fail('Dönüşüm türü geçersiz.');
  }
  const sonuc = createImages(scene, hedefler, map, secenekler.renk ?? COLORS.image);
  scene.resolve();
  const goruntuler = sonuc.images.map(i => scene.get(i.id) ?? i);
  const zatenVardi = sonuc.created === 0 && sonuc.images.every(i => objects.some(o => o.id === i.id));
  const ileti = zatenVardi
    ? `${describeAll(hedefler)} için bu görüntü zaten var: ${imageNames(goruntuler)}.`
    : `${describeAll(hedefler)} ${nasil}: ${imageNames(goruntuler)}.`;
  return { nesneler: scene.objects, goruntuIds: sonuc.images.map(i => i.id), zatenVardi, ileti };
}
