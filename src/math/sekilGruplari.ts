/**
 * BİRLİKTE TAŞINAN ŞEKİLLER (kullanıcı, 7 Aralık 2026: "ona bağlı nokta adları vs. ile gruplandır ki birlikte taşındığında
 * hareket etsin"). Word belgesinde bir şekil; noktaları, adları, ölçüleri, açıları ve eşitlik çentikleriyle tek gruptur.
 *
 * Grup, nesnelerin bağlarından (noktaBirlestir.bagimliliklar) bulunan bağlı bileşendir: ABC üçgeni, A, B, C noktaları, A
 * açısı ve [CD] yüksekliği birlikte; ilgisiz bir çember ayrı. Kaydırıcı, işaret kutusu, düğme, girdi kutusu ve not, bağlı
 * oldukları şekle katılmaz. Dönüşümle elde edilen görüntü (yansıma, öteleme …) aslından ayrı durur: yan yana konur.
 */
import type { MathObject } from '@/types/math';
import { bagimliliklar } from './noktaBirlestir';

/** Grubun anahtarı ve Word'de görünen adı */
export interface SekilGrubu { anahtar: string; ad: string }

const AYRI_DURANLAR: ReadonlySet<MathObject['type']> = new Set(['slider', 'checkbox', 'button', 'input_box', 'text']);
const DONUSUMLER: ReadonlySet<string> = new Set(['reflect', 'rotate', 'translate', 'dilate']);
/** Grup, en çok yer tutan türün adını alır */
const AD_SIRASI: readonly MathObject['type'][] = ['polygon', 'circle', 'ellipse', 'sector', 'arc', 'function', 'curve', 'line', 'ray', 'segment', 'angle', 'measurement'];

function baglari(o: MathObject): string[] {
  if (AYRI_DURANLAR.has(o.type)) return [];
  if (o.type === 'point' && o.construction && DONUSUMLER.has(o.construction.kind)) return o.onObjectId ? [o.onObjectId] : [];
  if (o.type === 'function') return o.uydurma?.pointIds ?? [];
  return bagimliliklar(o);
}

/** Nesne kimliği → birlikte taşınacağı grup */
export function sekilGruplari(objects: readonly MathObject[]): Map<string, SekilGrubu> {
  const nesneler = new Map(objects.map((o) => [o.id, o]));
  const ust = new Map<string, string>(objects.map((o) => [o.id, o.id]));
  const kok = (id: string): string => {
    let k = id;
    while (ust.get(k) !== k) k = ust.get(k)!;
    ust.set(id, k);
    return k;
  };
  for (const o of objects) {
    for (const b of baglari(o)) {
      const hedef = nesneler.get(b);
      if (hedef && !AYRI_DURANLAR.has(hedef.type)) ust.set(kok(o.id), kok(b));
    }
  }
  const adlar = new Map<string, { sira: number; ad: string }>();
  for (const o of objects) {
    const yer = AD_SIRASI.indexOf(o.type);
    const sira = yer < 0 ? AD_SIRASI.length : yer;
    const onceki = adlar.get(kok(o.id));
    if (o.label && (!onceki || sira < onceki.sira)) adlar.set(kok(o.id), { sira, ad: o.label });
  }
  return new Map(objects.map((o) => [o.id, { anahtar: kok(o.id), ad: adlar.get(kok(o.id))?.ad ?? 'Şekil' }]));
}
