import type { MathObject } from '@/types/math';
import { executeTurkishCommand, type EngineOptions } from '@/math/turkishCommands';
import { adTaslagi } from './nesneListesi';

/**
 * NESNE AYARLARI (Nesneler panelindeki dişli düğmesi; kullanıcı, Aralık 2026: "Ayar butonu ile renk ve diğer
 * değişiklikler modal ile ayarlanabilir"). Pencere yalnız o türün tuvalde GERÇEKTEN çizilen özelliklerini gösterir:
 *   - kalınlık: doğru parçası, yay, daire dilimi, fonksiyon, parametrik eğri, kalem (komut motorunun THICK_DEFAULTS'u ile
 *     aynı varsayılanlar). Doğru, ışın, çokgen, çember, elips kenarı tuvalde sabit kalınlıkta çizilir.
 *   - çizgi biçimi (düz / kesikli / noktalı): yalnız doğru parçası (Canvas strokeDasharray).
 *   - dolgu: çokgen, çember, elips, daire dilimi. "Dolgu yok" 0,001 opaklıktır (komut motoru "dolguyu kaldır" ile aynı;
 *     Canvas çokgen ve çemberde `fillOpacity || varsayılan` okuyor, 0 varsayılana dönerdi).
 *   - adı göster: nokta, fonksiyon, parametrik eğri (öteki türlerin adı tuvalde yazılmaz).
 * Renk değişimi komut motorundaki gibidir: dolgulu şekilde (çokgen, elips, dilim) dolgu rengi de değişir.
 */

export type CizgiBicimi = 'solid' | 'dashed' | 'dotted';
export type OlcuAnahtari = 'showLength' | 'showArea' | 'showPerimeter' | 'showEquation';
/** Onay kutusunun yazısı ve geri alma geçmişindeki adı ("Alan gösterildi") */
/** `yalnizLise`: lise (ve Tüm araçlar) kapsamı; ör. çember ve elips denklemi analitik geometridir */
export interface OlcuSecenegi { anahtar: OlcuAnahtari; etiket: string; ad: string; yalnizLise?: boolean }

export interface NesneAyarYetenekleri {
  /** Ad yerinde / pencerede değiştirilebilir (not dışında hepsi) */
  ad: boolean;
  /** "Adı tuvalde göster" (showLabel) tuvalde etkili mi */
  adGoster: boolean;
  renk: boolean;
  /** Varsayılan çizgi kalınlığı; kalınlığı olmayan türde null */
  kalinlik: number | null;
  cizgiBicimi: boolean;
  /** Varsayılan dolgu opaklığı; dolgusu olmayan türde null */
  dolgu: number | null;
  noktaBoyutu: boolean;
  yaziBoyutu: boolean;
  olculer: readonly OlcuSecenegi[];
  /** Kaydırıcının tuvaldeki yeri sabitlenebilir (locked; Canvas sürüklemeyi durdurur) */
  sabitle: boolean;
}

/** Canvas'ın kullandığı varsayılan kalınlıklar (thickness yoksa) */
export const KALINLIK_VARSAYILANLARI: Readonly<Partial<Record<MathObject['type'], number>>> = {
  segment: 2.5, arc: 3, sector: 3, function: 2.5, curve: 2.5, pen: 3,
};
/** Canvas'ın kullandığı varsayılan dolgu opaklıkları (fillOpacity yoksa) */
export const DOLGU_VARSAYILANLARI: Readonly<Partial<Record<MathObject['type'], number>>> = {
  polygon: 0.15, circle: 0.08, ellipse: 0.12, sector: 0.4,
};
/** "Dolgu yok": tam 0 Canvas'ta varsayılana döner (fillOpacity || …) */
export const DOLGU_YOK = 0.001;

const ALAN_CEVRE: readonly OlcuSecenegi[] = [
  { anahtar: 'showArea', etiket: 'Alanı göster', ad: 'Alan' },
  { anahtar: 'showPerimeter', etiket: 'Çevreyi göster', ad: 'Çevre' },
];
const OLCULER: Readonly<Partial<Record<MathObject['type'], readonly OlcuSecenegi[]>>> = {
  segment: [{ anahtar: 'showLength', etiket: 'Uzunluğu göster', ad: 'Uzunluk' }],
  line: [{ anahtar: 'showEquation', etiket: 'Denklemi göster', ad: 'Denklem' }],
  polygon: ALAN_CEVRE,
  circle: [...ALAN_CEVRE, { anahtar: 'showEquation', etiket: 'Denklemi göster', ad: 'Denklem', yalnizLise: true }],
  ellipse: [...ALAN_CEVRE, { anahtar: 'showEquation', etiket: 'Denklemi göster', ad: 'Denklem', yalnizLise: true }],
  sector: ALAN_CEVRE,
};

export function nesneAyarYetenekleri(obj: Pick<MathObject, 'type'>): NesneAyarYetenekleri {
  const t = obj.type;
  return {
    ad: t !== 'text',
    adGoster: t === 'point' || t === 'function' || t === 'curve',
    renk: t !== 'image',
    kalinlik: KALINLIK_VARSAYILANLARI[t] ?? null,
    cizgiBicimi: t === 'segment',
    dolgu: DOLGU_VARSAYILANLARI[t] ?? null,
    noktaBoyutu: t === 'point',
    yaziBoyutu: t === 'text',
    olculer: OLCULER[t] ?? [],
    sabitle: t === 'slider',
  };
}

const birOndalik = (n: number) => Math.round(n * 10) / 10;

/** Nesnenin şimdiki kalınlığı (yoksa türün varsayılanı) */
export function kalinlikDegeri(obj: MathObject): number | null {
  const varsayilan = KALINLIK_VARSAYILANLARI[obj.type];
  if (varsayilan === undefined) return null;
  const k = (obj as { thickness?: number }).thickness;
  return typeof k === 'number' && k > 0 ? k : varsayilan;
}

/** Dört kalınlık seçeneği (ince, normal, kalın, çok kalın): türün varsayılanının 0,6 / 1 / 1,6 / 2,4 katı */
export function kalinlikSecenekleri(varsayilan: number): { deger: number; etiket: string }[] {
  return [
    { deger: birOndalik(varsayilan * 0.6), etiket: 'İnce' },
    { deger: varsayilan, etiket: 'Normal' },
    { deger: birOndalik(varsayilan * 1.6), etiket: 'Kalın' },
    { deger: birOndalik(varsayilan * 2.4), etiket: 'Çok kalın' },
  ];
}

/** Nesnenin dolgu opaklığı 0–1 (dolgu yoksa 0; dolgusu olmayan türde null) */
export function dolguDegeri(obj: MathObject): number | null {
  const varsayilan = DOLGU_VARSAYILANLARI[obj.type];
  if (varsayilan === undefined) return null;
  const o = (obj as { fillOpacity?: number }).fillOpacity;
  // Canvas çokgen ve çemberde 0'ı varsayılan sayar (|| ile); 0,001 ve altı "dolgu yok"tur
  if (typeof o !== 'number' || (o === 0 && (obj.type === 'polygon' || obj.type === 'circle'))) return varsayilan;
  return o <= DOLGU_YOK ? 0 : Math.min(1, o);
}

const DOLGU_RENKLI = new Set<MathObject['type']>(['polygon', 'ellipse', 'sector']);

/** Renk yaması: dolgulu şekilde dolgu rengi de (komut motorundaki "ABC'yi kırmızı yap" ile aynı) */
export function renkYamasi(obj: MathObject, renk: string): Partial<MathObject> {
  return (DOLGU_RENKLI.has(obj.type) ? { color: renk, fillColor: renk } : { color: renk }) as Partial<MathObject>;
}

/** Dolgu yaması: 0 → "dolgu yok" (0,001); dolgu rengi yoksa çizgi rengi verilir (komut motorundaki gibi) */
export function dolguYamasi(obj: MathObject, opaklik: number): Partial<MathObject> {
  const deger = Math.max(DOLGU_YOK, Math.min(1, Math.round(opaklik * 100) / 100));
  const yama: Record<string, unknown> = { fillOpacity: deger };
  if (DOLGU_RENKLI.has(obj.type) && !(obj as { fillColor?: string }).fillColor) yama.fillColor = obj.color;
  return yama as Partial<MathObject>;
}

/** Ölçü bayrağının şimdiki değeri */
export const olcuAcikMi = (obj: MathObject, anahtar: OlcuAnahtari): boolean => (obj as Partial<Record<OlcuAnahtari, boolean>>)[anahtar] === true;

/**
 * Tırnaksız komutta olduğu gibi tek küçük harfli nokta adı büyük harfe çevrilir ("p" → P, "a_1" → A_1, "i" → I):
 * nokta adları büyük harfle yazılır (komut motoru pointNameOf).
 */
export function noktaAdiBicimi(ad: string): string {
  if (/^[a-zçğıöşü](?:_?\d+)?'*$/.test(ad)) return (/^[iı]/.test(ad) ? 'I' : ad.charAt(0).toLocaleUpperCase('tr')) + ad.slice(1);
  return ad;
}

export type AdlandirmaSonucu =
  | { ok: true; objects: MathObject[]; message: string; degisti: boolean }
  | { ok: false; message: string };

/**
 * Nesneyi yeniden adlandırır; kurallar ve bağlı güncellemeler komut motorunun "adlandır" işleyicisindendir (edit.ts):
 * nokta adı benzersiz ve kısa olur, "ABC", "[AB]" gibi kendiliğinden verilmiş bağlı adlar da değişir; fonksiyon adı
 * başka ifadelerdeki çağrılarda, kaydırıcı adı ifadelerde güncellenir. Saftır: sahneyi değiştirmez, yeni sahneyi döndürür.
 */
export function nesneyiYenidenAdlandir(nesneler: MathObject[], id: string, yeniAd: string, secenek: EngineOptions = {}): AdlandirmaSonucu {
  const nesne = nesneler.find((o) => o.id === id);
  if (!nesne) return { ok: false, message: 'Nesne bulunamadı.' };
  if (nesne.type === 'text') return { ok: false, message: 'Notun metni not penceresinde değişir.' };
  let ad = yeniAd.replace(/["“”«»]/g, '').replace(/\s+/g, ' ').trim();
  if (!ad) return { ok: false, message: 'Ad boş olamaz.' };
  if (nesne.type === 'point') ad = noktaAdiBicimi(ad);
  if (ad === adTaslagi(nesne)) return { ok: true, objects: nesneler, message: '', degisti: false };
  const sonuc = executeTurkishCommand(`seçili nesnenin adını "${ad}" yap`, nesneler, [id], secenek);
  if (!sonuc.ok) return { ok: false, message: sonuc.message };
  return { ok: true, objects: sonuc.objects, message: sonuc.message, degisti: sonuc.sceneChanged };
}
