import type { SliderObject } from '@/types/math';
import { VARIABLE_NAME_RE } from '@/math/parser';
import { type CommandScene, fail, trNum } from '../../scene';
import type { LabelRef } from '../../text';

/*
 * Komutlarda kaydırıcı ADIYLA verilen sayılar: "α kadar döndür", "k oranında büyüt", "(a; b) vektörüyle ötele",
 * "kenarları b ve c, aradaki açısı α olan sürgülü üçgen". Kaydırıcı yoksa uygun aralıkla oluşturulur (Kaydırıcı
 * penceresiyle aynı alanlar; açı kaydırıcısı 'angle' türünde, canlandırma salınan).
 */

/** Konuşmada söylenen Yunan harfleri: "alfa kadar döndür" → α. */
export const YUNAN_HARFLERI: Record<string, string> = {
  alfa: 'α', alpha: 'α', beta: 'β', gama: 'γ', gamma: 'γ', delta: 'δ', teta: 'θ', theta: 'θ', fi: 'φ', phi: 'φ', psi: 'ψ',
};
/** Ad olarak alınmayan tek harfler: eksen adları, e sayısı, "o" zamiri. */
const AYRILMIS = new Set(['x', 'y', 'z', 'e', 'o', 'ı', 'i']);

/** Katlanmış metinde kaydırıcı adı olabilecek sözcük (yer tutucu $n dahil); düzenli ifadelerde grup olarak kullanılır. */
export const SURGU_ADI = String.raw`\$\d+|[α-ορ-ω]\d?|alfa|alpha|beta|gama|gamma|delta|teta|theta|fi|phi|psi|[a-wz]\d?`;

/**
 * Katlanmış metindeki adı kaydırıcı değişken adına çevirir. `$n` etiketi bir kaydırıcıysa onun adı; küçük harfle
 * yazılmış tek harfse o harf. Büyük harfli nokta adı (A) kaydırıcı değildir: null.
 */
export function surguAdiCoz(scene: CommandScene, token: string, label: (i: string) => LabelRef): string | null {
  const m = /^\$(\d+)$/.exec(token);
  if (m) {
    const ref = label(m[1]);
    const slider = scene.resolveLabel(ref, ['slider'])[0];
    if (slider?.type === 'slider') return slider.variableName;
    if (!ref.lowercase) return null;
    const ad = ref.text.toLocaleLowerCase('tr');
    return VARIABLE_NAME_RE.test(ad) && !AYRILMIS.has(ad) ? ad : null;
  }
  const ad = YUNAN_HARFLERI[token] ?? token;
  if (!VARIABLE_NAME_RE.test(ad) || AYRILMIS.has(ad)) return null;
  return ad;
}

export interface SurguIstegi {
  ad: string;
  min: number;
  max: number;
  step: number;
  value: number;
  /** Açı kaydırıcısı (°): sliderType 'angle' */
  aci?: boolean;
}

export interface BulunanSurgu { slider: SliderObject; olusturuldu: boolean }

/** Adlı kaydırıcı varsa onu döndürür (ayarlarına dokunmaz), yoksa istenen aralıkla oluşturur. */
export function surguyuBulVeyaOlustur(scene: CommandScene, istek: SurguIstegi): BulunanSurgu {
  const mevcut = scene.sliders().find(s => s.variableName === istek.ad);
  if (mevcut) return { slider: mevcut, olusturuldu: false };
  if (!VARIABLE_NAME_RE.test(istek.ad) || AYRILMIS.has(istek.ad)) fail(`“${istek.ad}” kaydırıcı adı olamaz: ad harfle başlayan 1–2 karakter olmalı (ör. a, k, α).`);
  const slider = scene.addSlider(istek.ad, { min: istek.min, max: istek.max, step: istek.step, value: istek.value, label: `${istek.ad} Parametresi` });
  const ek = { animSpeed: 1, animMode: 'oscillating' as const, ...(istek.aci ? { sliderType: 'angle' as const } : {}) };
  return { slider: scene.update(slider.id, ek) as SliderObject, olusturuldu: true };
}

/** Sahnede kullanılmayan ad: tercih boşsa o, değilse havuzdaki ilk boş ad (a1, a2 … ile biter). */
export function bosSurguAdi(scene: CommandScene, tercih: string, aci: boolean, ayrilmis: readonly string[] = []): string {
  const dolu = new Set([...scene.sliders().map(s => s.variableName), ...ayrilmis]);
  if (!dolu.has(tercih)) return tercih;
  const havuz = aci ? ['α', 'β', 'γ', 'θ', 'φ', 'ψ'] : ['a', 'b', 'c', 'd', 'f', 'g', 'h', 'k', 'm', 'n', 'p', 'q', 'r', 's', 't', 'u', 'v'];
  const bos = havuz.find(ad => !dolu.has(ad));
  if (bos) return bos;
  for (let i = 1; ; i++) if (!dolu.has(`${havuz[0]}${i}`)) return `${havuz[0]}${i}`;
}

/** Oluşturulan kaydırıcıların iletisi: "α kaydırıcısı oluşturuldu (0 ile 360 arası, adım 1)." */
export function surguIletisi(olusanlar: readonly SliderObject[]): string {
  if (!olusanlar.length) return '';
  const parca = (s: SliderObject) => `${s.variableName} (${trNum(s.min)} ile ${trNum(s.max)} arası, adım ${trNum(s.step)}, değer ${trNum(s.value)})`;
  return olusanlar.length === 1
    ? `${parca(olusanlar[0])} kaydırıcısı oluşturuldu.`
    : `${olusanlar.map(parca).join(', ')} kaydırıcıları oluşturuldu.`;
}
