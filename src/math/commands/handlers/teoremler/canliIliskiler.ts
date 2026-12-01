import type { PolygonObject, TextObject } from '@/types/math';
import { type CanliIliski, canliIliskiMetni } from '@/math/canliIliski';
import type { CommandHandler } from '../../types';
import { COLORS, type CommandScene, fail } from '../../scene';
import { AD, adlar, koseSirasi, ucgenGerekli, yabanciFiil } from './ortak';

/*
 * CANLI İLİŞKİ YAZILARI (math/canliIliski.ts): "ABC üçgeninde Pisagor bağıntısını canlı göster", "kosinüs teoremini
 * canlı göster", "üçgen eşitsizliğini canlı göster", "ABCD dörtgeninin türünü canlı göster". Tek seferlik bağıntı
 * iletilerinin (ucgenBagintilari.ts, oklid.ts) yanında, köşeler ya da kaydırıcılar değiştikçe kendini yeniden yazan bir
 * tuval notu ekler. Sürgülü üçgen ve dörtgen komutları (polygons/surgulu.ts) bu yazıyı kendiliğinden ekler.
 */

/** Canlı ilişki yazısı ekler (aynısı varsa onu döndürür); ilk metin hemen hesaplanır, sonra her çözümde yenilenir. */
export function canliIliskiYazisi(scene: CommandScene, iliski: CanliIliski, konum: { x: number; y: number }, ad: string): TextObject {
  const ayni = scene.ofType('text').find(t => t.canliIliski?.tur === iliski.tur && t.canliIliski.pointIds.join() === iliski.pointIds.join()
    && (t.canliIliski.sliderIds ?? []).join() === (iliski.sliderIds ?? []).join());
  if (ayni) return scene.update(ayni.id, { visible: true }) as TextObject;
  const metin = canliIliskiMetni(iliski, id => scene.get(id)) ?? '…';
  const yazi = scene.addText(metin, konum, { fontSize: 14, color: COLORS.text });
  return scene.update(yazi.id, { canliIliski: iliski, label: ad }) as TextObject;
}

/** Şeklin köşelerinin altına (en alttaki köşenin 1,2 br altı, en soldaki köşe hizası) yazı konumu. */
export function sekilAlti(scene: CommandScene, pointIds: readonly string[]): { x: number; y: number } {
  const pts = pointIds.map(id => scene.point(id));
  return { x: Math.min(...pts.map(p => p.x)), y: Math.min(...pts.map(p => p.y)) - 1.2 };
}

const CANLI = /\b(?:canli|surekli|anlik|dinamik|hareketli)\b/;
const DORTGEN_TURU = /\b(?:dortgen\w*|paralel ?kenar\w*)\b.*\b(?:tur\w*|ozel ad\w*|cesid\w*)|\bhangi (?:ozel )?dortgen/;
const ACILAR_TOPLAMI = /\bacilar(?:in|i)? toplam/;

type Tur = CanliIliski['tur'];
const TUR_ADI: Record<Tur, string> = {
  ucgenEsitsizligi: 'üçgen eşitsizliği', pisagor: 'Pisagor bağıntısı', kosinusTeoremi: 'kosinüs teoremi', sinusTeoremi: 'sinüs teoremi',
  acilarToplami: 'iç açılar toplamı', dortgenTuru: 'dörtgen türü',
};

function turOf(t: string): Tur | null {
  if (AD.pisagor.test(t)) return 'pisagor';
  if (AD.kosinusTeoremi.test(t) || /\bkosinus\b/.test(t)) return 'kosinusTeoremi';
  if (AD.sinusTeoremi.test(t) || /\bsinus\b/.test(t)) return 'sinusTeoremi';
  if (AD.ucgenEsitsizligi.test(t)) return 'ucgenEsitsizligi';
  if (ACILAR_TOPLAMI.test(t)) return 'acilarToplami';
  if (DORTGEN_TURU.test(t)) return 'dortgenTuru';
  return null;
}

export const canliIliskiGoster: CommandHandler = {
  id: 'teoremler.canliIliski',
  examples: [
    'ABC üçgeninde Pisagor bağıntısını canlı göster',
    'kosinüs teoremini canlı göster',
    'B köşesi için kosinüs teoremini sürekli göster',
    'sinüs teoremini canlı göster',
    'üçgen eşitsizliğini canlı göster',
    'iç açılar toplamını canlı göster',
    'ABCD dörtgeninin türünü canlı göster',
  ],
  match(c) {
    if (yabanciFiil(c) || !c.has(CANLI) || !turOf(c.text)) return 0;
    // "canlı" + bağıntı adı kalıcı yazı isteğidir: teorem ailesinin tek seferlik bağıntı işleyicilerinin (76–78) ve
    // "ABCD dörtgeninin türünü göster" cümlesini görünürlük, "iç açılar" sözünü iç/dış açı düzenlemesi sanan düzenleme
    // işleyicilerinin (88–89) üstünde. Silme, gizleme gibi düzenleme fiillerinde yabanciFiil 0 döndürür.
    return 90;
  },
  run(c, scene) {
    const tur = turOf(c.text) ?? fail('Hangi bağıntının canlı gösterileceğini yazın: Pisagor, kosinüs teoremi, sinüs teoremi, üçgen eşitsizliği ya da dörtgenin türü.');
    if (tur === 'dortgenTuru') {
      const dortgen = scene.target(c, { types: ['polygon'], noun: 'dörtgen', filter: o => (o as PolygonObject).pointIds.length === 4 }) as PolygonObject;
      const yazi = canliIliskiYazisi(scene, { tur, pointIds: [...dortgen.pointIds] }, sekilAlti(scene, dortgen.pointIds), `${dortgen.label} canlı tür`);
      scene.say(`${dortgen.label} için canlı dörtgen türü yazısı eklendi: “${yazi.text}” Köşeler ya da kaydırıcılar değiştikçe yazı o anki özel adı söyler.`);
      scene.setFocus([dortgen.id, yazi.id]);
      return;
    }
    const refs = adlar(c);
    const tri = ucgenGerekli(c, scene, refs);
    let ids: string[] = [...tri.ids];
    if (tur === 'kosinusTeoremi') {
      // "B köşesi için": açının köşesi başa alınır (|AC|² = …)
      const i = refs.flatMap(r => r.label ? [koseSirasi(scene, tri, r.label.text.replace(/[[\]|]/g, ''))] : []).find(k => k !== undefined) ?? 0;
      ids = [tri.ids[i], tri.ids[(i + 1) % 3], tri.ids[(i + 2) % 3]];
    }
    const iliski: CanliIliski = { tur, pointIds: ids };
    // Kaydırıcılara bağlı (K-K-K) üçgende eşitsizlik kaydırıcı değerleriyle yazılır: üçgen oluşmasa da değerler görünür
    if (tur === 'ucgenEsitsizligi') {
      const kose = (vertex: 1 | 2) => tri.ids.find(id => { const r = scene.point(id).construction; return r?.kind === 'triangleVertex' && r.vertex === vertex; });
      const [v1, v2] = [kose(1), kose(2)];
      const kural = v1 ? scene.point(v1).construction : undefined;
      if (v1 && v2 && kural?.kind === 'triangleVertex' && tri.ids.includes(kural.anchorId)) {
        iliski.pointIds = [kural.anchorId, v1, v2];
        iliski.sliderIds = [...kural.sliderIds];
      }
    }
    const yazi = canliIliskiYazisi(scene, iliski, sekilAlti(scene, tri.ids), `${tri.name} canlı ${TUR_ADI[tur]}`);
    scene.say(`${tri.name} üçgeni için canlı ${TUR_ADI[tur]} yazısı eklendi: “${yazi.text}” Köşeleri ya da kaydırıcıları değiştirdikçe yazı güncellenir.`);
    scene.setFocus([...(tri.polygon ? [tri.polygon.id] : []), yazi.id]);
  },
};

export const handlers: CommandHandler[] = [canliIliskiGoster];
