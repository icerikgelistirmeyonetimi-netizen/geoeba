import type { MathObject, Point2D, SliderObject, ViewportTransform } from '@/types/math';
import { COLORS, CommandScene, fail, trKoordinat, trNum } from './commands/scene';
import { koordinatMetni } from './coordinates';
import {
  type Anchor, type PointMap, createImages, describeAll, dilateSliderMap, imageNames, rotateSliderMap, translateSliderMap,
} from './commands/handlers/transforms/core';
import { type SurguIstegi, surguIletisi, surguyuBulVeyaOlustur } from './commands/handlers/transforms/surgu';

/*
 * SÜRGÜLÜ DÖNÜŞÜM GÖRÜNTÜSÜ (arayüz için saf yardımcı).
 *
 * Tuvaldeki döndürme / homotete / öteleme pencereleri, yazılı komutlarla ("ABC'yi A etrafında α kadar döndür",
 * "ABC'yi O merkezli k oranında büyüt", "ABC'yi (a; b) vektörüyle ötele") AYNI canlı görüntüyü bu işlevle kurar:
 * görüntü noktaları kaynaklarına `rotate` / `dilate` / `translate` kurulumuyla, sayı da kaydırıcıya bağlanır. Kaydırıcı
 * yoksa adıyla oluşturulur (açı 0–360°, oran −3…3 adım 0,1, vektör bileşeni −10…10). Girdi dizisi değişmez; geçersiz
 * istekte Türkçe iletili Error atılır (CommandError).
 */

/** Var olan kaydırıcı (kimliğiyle) ya da ADIYLA istenen kaydırıcı (yoksa verilen ya da varsayılan aralıkla oluşturulur). */
export type SurguKaynagi = { sliderId: string } | { ad: string; min?: number; max?: number; step?: number; value?: number };

export type SurguluDonusum =
  /** Merkez noktası (merkezId) ya da sabit merkez etrafında; yon -1: saat yönünde (varsayılan saat yönünün tersi). */
  | { tur: 'dondur'; merkezId?: string; merkez?: Point2D; aci: SurguKaynagi; yon?: 1 | -1 }
  /** Benzerlik oranı k kaydırıcıdan okunan homotete. */
  | { tur: 'buyut'; merkezId?: string; merkez?: Point2D; oran: SurguKaynagi }
  /** Bileşenleri kaydırıcıdan (ya da sabit sayıdan) okunan öteleme vektörü; en az biri kaydırıcı olmalı. */
  | { tur: 'otele'; x?: SurguKaynagi | number; y?: SurguKaynagi | number }
  /** vektorNoktalari (A → B) doğrultusunda, uzunluğu kaydırıcıdan okunan öteleme. */
  | { tur: 'oteleDogrultu'; vektorNoktalari: [string, string]; uzunluk: SurguKaynagi };

export interface SurguluDonusumSonucu {
  /** Görüntüler ve (gerekirse) yeni kaydırıcılarla çözülmüş sahne */
  nesneler: MathObject[];
  /** hedefIds sırasıyla görüntülerin kimlikleri (aynı görüntü zaten varsa onun kimliği) */
  goruntuIds: string[];
  /** Kullanılan kaydırıcılar */
  surguIds: string[];
  /** Bu çağrıda oluşturulan kaydırıcılar */
  olusturulanSurguIds: string[];
  /** Kullanıcıya gösterilecek Türkçe ileti */
  ileti: string;
}

const VARSAYILAN = {
  aci: { min: 0, max: 360, step: 1, value: 45, aci: true },
  oran: { min: -3, max: 3, step: 0.1, value: 2 },
  x: { min: -10, max: 10, step: 1, value: 3 },
  y: { min: -10, max: 10, step: 1, value: 2 },
  uzunluk: { min: 0, max: 10, step: 1, value: 3 },
} satisfies Record<string, Omit<SurguIstegi, 'ad'>>;

/**
 * Hedeflerin (nokta, parça, doğru, ışın, çokgen, çember, yay, dilim, açı; öteleme için elips de) kaydırıcıyla canlı
 * değişen dönüşüm görüntüsünü kurar.
 */
export function surguluDonusumGoruntusu(
  objects: readonly MathObject[],
  hedefIds: readonly string[],
  donusum: SurguluDonusum,
  secenekler: { renk?: string; viewport?: ViewportTransform } = {},
): SurguluDonusumSonucu {
  const scene = new CommandScene([...objects], [], secenekler.viewport ? { viewport: secenekler.viewport } : {});
  if (!hedefIds.length) fail('Dönüştürülecek şekli seçin.');
  const hedefler = hedefIds.map(id => scene.get(id) ?? fail('Dönüştürülecek nesne bulunamadı.'));
  const olusan: SliderObject[] = [];
  const kullanilan: SliderObject[] = [];
  const surgu = (kaynak: SurguKaynagi, varsayilan: Omit<SurguIstegi, 'ad'>): SliderObject => {
    let s: SliderObject;
    if ('sliderId' in kaynak) {
      const bulunan = scene.get(kaynak.sliderId);
      if (bulunan?.type !== 'slider') fail('Dönüşümün sürgüsü bulunamadı.');
      s = bulunan;
    } else {
      const sonuc = surguyuBulVeyaOlustur(scene, { ...varsayilan, ...Object.fromEntries(Object.entries(kaynak).filter(([, v]) => v !== undefined)), ad: kaynak.ad } as SurguIstegi);
      if (sonuc.olusturuldu) olusan.push(sonuc.slider);
      s = sonuc.slider;
    }
    if (!kullanilan.some(k => k.id === s.id)) kullanilan.push(s);
    return s;
  };
  const merkez = (merkezId?: string, konum?: Point2D): Anchor => {
    if (merkezId) { const p = scene.point(merkezId); return { id: p.id, at: { x: p.x, y: p.y }, phrase: `${p.label} noktası` }; }
    const at = konum ?? { x: 0, y: 0 };
    return { at: { x: at.x, y: at.y }, phrase: konum ? `${trKoordinat(at)} noktası` : 'orijin' };
  };

  let map: PointMap, nasil: string;
  switch (donusum.tur) {
    case 'dondur': {
      const m = merkez(donusum.merkezId, donusum.merkez), s = surgu(donusum.aci, VARSAYILAN.aci), yon = donusum.yon === -1 ? -1 : 1;
      map = rotateSliderMap(scene, m, s, yon);
      nasil = `${m.phrase} etrafında ${yon > 0 ? 'saat yönünün tersine' : 'saat yönünde'} ${s.variableName} kadar döndürüldü`;
      break;
    }
    case 'buyut': {
      const m = merkez(donusum.merkezId, donusum.merkez), s = surgu(donusum.oran, VARSAYILAN.oran);
      map = dilateSliderMap(scene, m, s);
      nasil = `${s.variableName} oranında homotetiyle dönüştürüldü (merkez: ${m.phrase})`;
      break;
    }
    case 'otele': {
      const bilesen = (b: SurguKaynagi | number | undefined, v: Omit<SurguIstegi, 'ad'>) => b === undefined || typeof b === 'number' ? b ?? 0 : surgu(b, v);
      const x = bilesen(donusum.x, VARSAYILAN.x), y = bilesen(donusum.y, VARSAYILAN.y);
      if (typeof x === 'number' && typeof y === 'number') fail('Öteleme vektörünün en az bir bileşeni sürgü olmalı.');
      map = translateSliderMap(scene, {
        vector: { x: typeof x === 'number' ? x : 1, y: typeof y === 'number' ? y : 1 },
        ...(typeof x === 'number' ? {} : { xSliderId: x.id }),
        ...(typeof y === 'number' ? {} : { ySliderId: y.id }),
      });
      const yaz = (b: SliderObject | number) => typeof b === 'number' ? trNum(b) : b.variableName;
      nasil = `${koordinatMetni(yaz(x), yaz(y))} vektörüyle ötelendi`;
      break;
    }
    case 'oteleDogrultu': {
      const [a, b] = donusum.vektorNoktalari.map(id => scene.point(id));
      if (a.id === b.id || Math.hypot(a.x - b.x, a.y - b.y) < 1e-12) fail('Öteleme doğrultusunun iki noktası farklı konumda olmalı.');
      const s = surgu(donusum.uzunluk, VARSAYILAN.uzunluk);
      map = translateSliderMap(scene, { vectorPointIds: [a.id, b.id], lengthSliderId: s.id });
      nasil = `${a.label}${b.label} doğrultusunda ${s.variableName} birim ötelendi`;
      break;
    }
    default: fail('Dönüşüm türü geçersiz.');
  }
  const sonuc = createImages(scene, hedefler, map, secenekler.renk ?? COLORS.image);
  scene.resolve();
  const ileti = [`${describeAll(hedefler)} ${nasil}: ${imageNames(sonuc.images.map(i => scene.get(i.id) ?? i))}.`, surguIletisi(olusan)].filter(Boolean).join(' ');
  return {
    nesneler: scene.objects,
    goruntuIds: sonuc.images.map(i => i.id),
    surguIds: kullanilan.map(s => s.id),
    olusturulanSurguIds: olusan.map(s => s.id),
    ileti,
  };
}
