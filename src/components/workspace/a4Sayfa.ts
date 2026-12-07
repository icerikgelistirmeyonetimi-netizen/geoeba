/**
 * A4 SAYFA GÖRÜNÜMÜ (kullanıcı, Aralık 2026: "görünüm menüsüne A4 görünüm modu da eklenebilir mi").
 *
 * Sayfa DÜNYA koordinatında bir dikdörtgendir (ViewportTransform.a4Sayfa): çizimle birlikte kayar ve yakınlaşır, yani
 * sayfanın içinde ne varsa kâğıda o çıkar. Açılınca görünen alana sığdırılır; "1 birim = 1 cm" seçilince sayfa 21 × 29,7
 * birim olur (yatayda 29,7 × 21): ızgara kâğıtta gerçek santimetredir. Sayfa açıkken PNG, PDF, Word ve yazdırma yalnız
 * sayfayı verir (exportCanvas.ts `data-a4-kirp`).
 */
import type { MathObject, Point2D, ViewportTransform } from '@/types/math';
import { A4_PX, getVisibleWorldBounds, kagitYakinligi, worldToScreen } from '@/math/coordinates';
import { nesneKutusu, type DunyaKutusu } from '@/math/commands/viewActions';
import { surguEngelleri } from './surguYerlesimi';

export type A4Yonu = 'dikey' | 'yatay';
export type A4Sayfa = NonNullable<ViewportTransform['a4Sayfa']>;

/** A4 kâğıdın milimetre ölçüleri */
export const A4_MM = { kisa: 210, uzun: 297 } as const;
/** Baskı güvenli alanı: kenardan 10 mm */
export const A4_KENAR_MM = 10;

/** Sayfanın dünya yüksekliği (genişlikten, yöne göre) */
export function a4Yuksekligi(s: Pick<A4Sayfa, 'yon' | 'genislik'>): number {
  return s.yon === 'dikey' ? (s.genislik * A4_MM.uzun) / A4_MM.kisa : (s.genislik * A4_MM.kisa) / A4_MM.uzun;
}

/** Bir dünya biriminin kâğıttaki milimetresi */
export function birimMilimetresi(s: Pick<A4Sayfa, 'yon' | 'genislik'>): number {
  return (s.yon === 'dikey' ? A4_MM.kisa : A4_MM.uzun) / s.genislik;
}

/** Görünen alana sığan, ortalanmış sayfa (kenarlarda %6 boşluk). `ustPay`: tuvalin üstündeki araçların payı (px) */
export function gorunumeSigdir(viewport: ViewportTransform, yon: A4Yonu, ustPay = 0): A4Sayfa {
  const b = getVisibleWorldBounds(viewport);
  b.maxY -= Math.min(ustPay, viewport.height / 3) / viewport.zoom;
  const gw = (b.maxX - b.minX) * 0.88, gh = (b.maxY - b.minY) * 0.88;
  const oran = yon === 'dikey' ? A4_MM.kisa / A4_MM.uzun : A4_MM.uzun / A4_MM.kisa; // genişlik / yükseklik
  const genislik = Math.min(gw, gh * oran);
  const yukseklik = genislik / oran;
  const cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2;
  return { yon, x: cx - genislik / 2, y: cy + yukseklik / 2, genislik };
}

/** "1 birim = 1 cm": sayfanın merkezi korunur, genişliği 21 (yatayda 29,7) birim olur */
export function santimetreOlcegi(s: A4Sayfa): A4Sayfa {
  const cx = s.x + s.genislik / 2, cy = s.y - a4Yuksekligi(s) / 2;
  const genislik = (s.yon === 'dikey' ? A4_MM.kisa : A4_MM.uzun) / 10;
  const yeni = { ...s, genislik };
  return { ...yeni, x: cx - genislik / 2, y: cy + a4Yuksekligi(yeni) / 2 };
}

/** Yön değişince merkez ve ölçek (birim başına mm) korunur */
export function yonuDegistir(s: A4Sayfa, yon: A4Yonu): A4Sayfa {
  if (s.yon === yon) return s;
  const mm = birimMilimetresi(s);
  const genislik = (yon === 'dikey' ? A4_MM.kisa : A4_MM.uzun) / mm;
  const cx = s.x + s.genislik / 2, cy = s.y - a4Yuksekligi(s) / 2;
  const yeni = { yon, genislik } as const;
  return { yon, genislik, x: cx - genislik / 2, y: cy + a4Yuksekligi(yeni) / 2 };
}

/**
 * Görünümü sayfaya odakla: sayfa görünen alanın %88'ine sığar ve ortalanır; sayfanın ölçeği (birim başına mm)
 * değişmez. "1 birim = 1 cm" seçilince sayfa görünümden taşmasın diye kullanılır. Yakınlık 5…300 arasında kalır.
 * `ustPay`: tuvalin üstündeki araçların payı (px); sayfa onun altında kalan yere sığar.
 */
export function sayfayaOdakla(viewport: ViewportTransform, s: A4Sayfa, ustPay = 0): Pick<ViewportTransform, 'zoom' | 'panX' | 'panY'> {
  const h = a4Yuksekligi(s);
  const pay = Math.min(ustPay, viewport.height / 3);
  const yukseklik = pay ? (viewport.height - pay) * 0.95 : viewport.height * 0.88;
  const zoom = Math.max(5, Math.min(300, Math.min((viewport.width * 0.88) / s.genislik, yukseklik / h)));
  const cx = s.x + s.genislik / 2, cy = s.y - h / 2;
  return { zoom, panX: -cx * zoom, panY: cy * zoom + pay / 2 };
}

/** Sayfanın ekran dikdörtgeni (piksel) */
export function a4EkranDikdortgeni(s: A4Sayfa, viewport: ViewportTransform): { x: number; y: number; w: number; h: number } {
  const ust: Point2D = worldToScreen({ x: s.x, y: s.y }, viewport);
  const alt: Point2D = worldToScreen({ x: s.x + s.genislik, y: s.y - a4Yuksekligi(s) }, viewport);
  return { x: ust.x, y: ust.y, w: alt.x - ust.x, h: alt.y - ust.y };
}

/** Sayfanın ekranda (ya da belgede) kapladığı kenar payı, piksel */
export function a4KenarPayi(s: A4Sayfa, ekranGenisligi: number): number {
  return (ekranGenisligi * A4_KENAR_MM) / (s.yon === 'dikey' ? A4_MM.kisa : A4_MM.uzun);
}

/** Yazının durduğu sayfa sütununun hizalama yerleri (dünya x): sol kenar payı, orta, sağ kenar payı */
export function sayfaKenarlari(s: A4Sayfa, x: number): Record<'sol' | 'orta' | 'sag', number> {
  const sol = s.x + Math.floor((x - s.x) / s.genislik + 1e-9) * s.genislik;
  const pay = A4_KENAR_MM / birimMilimetresi(s);
  return { sol: sol + pay, orta: sol + s.genislik / 2, sag: sol + s.genislik - pay };
}

/**
 * Sayfadaki yazıların ölçeği: ekrandaki sayfanın 96 dpi kâğıda oranı. Yazı kâğıtla birlikte büyüyüp küçülür; 12 punto
 * yazı sayfanın neresinde ne kadar yer tutuyorsa Word ve PDF'te de o kadar tutar (belgede ölçek 1'dir).
 */
export function sayfaOlcegi(s: A4Sayfa, viewport: Pick<ViewportTransform, 'zoom'>): number {
  return viewport.zoom / kagitYakinligi(s);
}

/** Sayfa görünümünün yazı araçları tuvalin üst satırına sığar mı; sığmazsa ikinci satırdadır (YaziAracCubugu.tsx) */
export const yaziAraclariTekSatir = (tuvalGenisligi: number): boolean => tuvalGenisligi >= 970;
/** Tuvalin üstündeki düğmelerin ve yazı araçlarının payı (px): sayfa bunların altına yerleşir */
export const sayfaUstPayi = (viewport: Pick<ViewportTransform, 'width'>): number => (yaziAraclariTekSatir(viewport.width) ? 64 : 116);

/** Çizimin bir yeri sayfaya düşüyor mu (kapatılan sayfa yeniden açılınca aynı yere konur) */
export function sayfayaDegerMi(s: A4Sayfa, kutular: readonly DunyaKutusu[]): boolean {
  const alt = s.y - a4Yuksekligi(s);
  return kutular.some((k) => k.minX < s.x + s.genislik && k.maxX > s.x && k.minY < s.y && k.maxY > alt);
}

/* ------------------------------------------------------------------------------------------------ çok sayfa */

/** Sayfa ızgarasında bir hücre: sütun sağa, satır aşağı artar; ana sayfa (0, 0). `no` yazdırma sırası (1'den). */
export interface A4Hucresi { sayfa: A4Sayfa; sutun: number; satir: number; no: number; ana: boolean }

/** Ana sayfanın (sutun, satir) komşusu: aynı yön ve ölçek, kenar kenara */
export function komsuSayfa(s: A4Sayfa, sutun: number, satir: number): A4Sayfa {
  return { ...s, x: s.x + sutun * s.genislik, y: s.y - satir * a4Yuksekligi(s) };
}

/** Görünür nesnelerin tek tek dünya kutuları (sayfa taşmasını bulmak için); işlev grafikleri sonsuz olduğundan sayılmaz */
export function nesneKutulari(objects: readonly MathObject[]): DunyaKutusu[] {
  const kutular: DunyaKutusu[] = [];
  for (const o of objects) {
    if (o.visible === false) continue;
    if (!['point', 'text', 'fraction', 'image', 'pen', 'circle'].includes(o.type)) continue;
    const k = nesneKutusu(objects, new Set([o.id]));
    if (k) kutular.push(k);
  }
  return kutular;
}

/**
 * EXCEL GİBİ SAYFA DÜZENİ (kullanıcı, 2026-12-01: "sayfa A4 ekranlarla doldurulsa, taşan bölüm diğer sayfaya aktarılsa;
 * docx indir dediğimde sayfalara bölüp indirebilsem"). Ana sayfadan başlayan kenar kenara A4 ızgarasında çizimin
 * değdiği her sayfa yazdırılır; boş ara sayfalar atlanır (Excel'deki gibi). Sıra satır satır: soldan sağa, yukarıdan
 * aşağı. Ana sayfa hep vardır. Çok uzaktaki nesneler için ızgara her yönde en çok `sinir` sayfa uzar.
 */
export function a4Sayfalari(s: A4Sayfa, kutular: readonly DunyaKutusu[], sinir = 12): A4Hucresi[] {
  const h = a4Yuksekligi(s);
  const anahtarlar = new Set<string>(['0,0']);
  const kis = (n: number) => Math.max(-sinir, Math.min(sinir, n));
  const pay = 1e-9;
  for (const k of kutular) {
    const s0 = kis(Math.floor((k.minX - s.x) / s.genislik + pay));
    const s1 = kis(Math.floor((k.maxX - s.x) / s.genislik - pay));
    const r0 = kis(Math.floor((s.y - k.maxY) / h + pay));
    const r1 = kis(Math.floor((s.y - k.minY) / h - pay));
    for (let sutun = s0; sutun <= Math.max(s0, s1); sutun++) for (let satir = r0; satir <= Math.max(r0, r1); satir++) anahtarlar.add(`${sutun},${satir}`);
  }
  const hucreler = [...anahtarlar]
    .map((a) => a.split(',').map(Number) as [number, number])
    .sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  return hucreler.map(([sutun, satir], i) => ({ sayfa: komsuSayfa(s, sutun, satir), sutun, satir, no: i + 1, ana: sutun === 0 && satir === 0 }));
}

/* --------------------------------------------------------------------------------------------- belge (Word / PDF) */

/** 96 dpi'de 1 cm */
const CM_PX = A4_PX.kisa / 21;

/**
 * Sayfanın BELGE görünümü (kullanıcı, 7 Aralık 2026: "çizim standart geometrik görünümde olmalı"): tuval, ekranın
 * boyuyla değil kâğıdın kendi boyuyla (A4_PX) çizilir; sayfa görünümü tam doldurur. Ekranda 700 px boyunda duran bir
 * sayfa kâğıda 297 mm basılınca yazılar, çizgiler ve noktalar %60 irileşiyordu.
 */
export function belgeSayfasiGorunumu(s: A4Sayfa): Pick<ViewportTransform, 'width' | 'height' | 'zoom' | 'panX' | 'panY' | 'a4Sayfa'> {
  const dikey = s.yon === 'dikey';
  const width = dikey ? A4_PX.kisa : A4_PX.uzun;
  const zoom = kagitYakinligi(s);
  const cx = s.x + s.genislik / 2, cy = s.y - a4Yuksekligi(s) / 2;
  return { width, height: dikey ? A4_PX.uzun : A4_PX.kisa, zoom, panX: -cx * zoom, panY: cy * zoom, a4Sayfa: s };
}

/** Uzun not bu genişlikte alt satıra geçer (NOT_VARSAYILAN_GENISLIGI + kart payı) */
const NOT_EN_COK_PX = 460;
/** Uçsuz çizimler (fonksiyon, eğri, eşitsizlik): sayfaya ekranda görünen bölümleri alınır */
const UCSUZ = new Set<string>(['function', 'curve', 'inequality']);

/**
 * Sayfaya alınacak çizimin dünya kutuları: nesneler, notların ve sürgülerin kâğıttaki boyu, uçsuz grafiklerde (ya da
 * boş tuvalde) görünen alanın ortasındaki kare.
 */
export function belgeKutulari(objects: readonly MathObject[], viewport: ViewportTransform): DunyaKutusu[] {
  const kutular = nesneKutulari(objects);
  // Notlar ve sürgüler piksel boyludur: kutuları 1 birim = 1 cm kâğıtta (orijin sol üstte değil ortada) ölçülür
  const kagit = { zoom: CM_PX, panX: 0, panY: 0, width: A4_PX.kisa, height: A4_PX.uzun } as ViewportTransform;
  for (const k of surguEngelleri(objects.filter((o) => o.type === 'text' || o.type === 'slider'), kagit)) {
    const x = (k.x - kagit.width / 2) / CM_PX, y = (kagit.height / 2 - k.y) / CM_PX;
    kutular.push({ minX: x, maxX: x + Math.min(k.w, NOT_EN_COK_PX) / CM_PX, minY: y - k.h / CM_PX, maxY: y });
  }
  if (!kutular.length || objects.some((o) => o.visible !== false && UCSUZ.has(o.type))) {
    const b = getVisibleWorldBounds(viewport);
    const kenar = Math.min(b.maxX - b.minX, b.maxY - b.minY);
    const yari = (kenar <= 30 ? Math.min(kenar, 17) : kenar) / 2;
    const cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2;
    kutular.push({ minX: cx - yari, maxX: cx + yari, minY: cy - yari, maxY: cy + yari });
  }
  return kutular;
}

/** Çizimin sayfa kenarına en az uzaklığı (cm): köşe adları ve ölçüler de sayfada kalsın */
const BELGE_PAYI_CM = 2;

/**
 * Çizime göre kurulan sayfa: çizim ortada, 1 birim = 1 cm ve dikey sayfa. Sığmazsa yatay sayfa, o da yetmezse ölçek küçülür
 * (her şey tek sayfada); 3 cm'den küçük kalacak çizim 2, 5 ya da 10 kat büyür. `istenenYon` verilirse sayfa o yöndedir.
 */
export function icerigeGoreSayfa(kutular: readonly DunyaKutusu[], istenenYon?: A4Yonu): A4Sayfa {
  const minX = Math.min(...kutular.map((k) => k.minX)), maxX = Math.max(...kutular.map((k) => k.maxX));
  const minY = Math.min(...kutular.map((k) => k.minY)), maxY = Math.max(...kutular.map((k) => k.maxY));
  const w = maxX - minX, h = maxY - minY;
  /** Sayfaya sığan en büyük ölçek (bir birimin santimetresi) */
  const enCok = (yon: A4Yonu) => {
    const [g, y] = yon === 'dikey' ? [A4_MM.kisa, A4_MM.uzun] : [A4_MM.uzun, A4_MM.kisa];
    return Math.min((g / 10 - 2 * BELGE_PAYI_CM) / Math.max(w, 1e-9), (y / 10 - 2 * BELGE_PAYI_CM) / Math.max(h, 1e-9)) + 1e-9;
  };
  const dikey = enCok('dikey'), yatay = enCok('yatay');
  const yon: A4Yonu = istenenYon ?? (dikey >= 1 ? 'dikey' : yatay >= 1 || yatay > dikey * 1.3 ? 'yatay' : 'dikey');
  const sinir = yon === 'dikey' ? dikey : yatay;
  let cm = 1;
  if (sinir < 1) cm = sinir >= 0.1 ? Math.floor(sinir * 20) / 20 : sinir;
  else {
    const boy = Math.max(w, h);
    if (boy > 0 && boy < 3) cm = [1, 2, 5, 10].filter((k) => k <= sinir).find((k) => boy * k >= 3) ?? cm;
  }
  const genislik = (yon === 'dikey' ? A4_MM.kisa : A4_MM.uzun) / 10 / cm;
  return { yon, genislik, x: (minX + maxX) / 2 - genislik / 2, y: (minY + maxY) / 2 + a4Yuksekligi({ yon, genislik }) / 2 };
}

/** Kapatılan sayfa ve kapanırken çizimin kapladığı sayfa sayısı */
export interface KapananSayfa { sayfa: A4Sayfa; sayfaSayisi: number }

/**
 * AÇILACAK SAYFA: A4 düğmesi, Görünüm menüsü ve Word / PDF önizlemesi hep bu sayfayı açar (kullanıcı, 7 Aralık 2026:
 * "sayfa görünümü A4 yaptığımdan farklı çalışıyor önizlemede"). Daha önce kapatılan sayfa, çizim ondan çıkmadıysa ve yeni
 * sayfalara taşmadıysa aynı yerinde açılır; yoksa çizime göre kurulur.
 */
export function acilacakSayfa(objects: readonly MathObject[], viewport: ViewportTransform, kapanan?: KapananSayfa | null, yon?: A4Yonu): A4Sayfa {
  const kutular = belgeKutulari(objects, viewport);
  if (kapanan && sayfayaDegerMi(kapanan.sayfa, kutular) && a4Sayfalari(kapanan.sayfa, nesneKutulari(objects)).length <= kapanan.sayfaSayisi) {
    return yon ? yonuDegistir(kapanan.sayfa, yon) : kapanan.sayfa;
  }
  return icerigeGoreSayfa(kutular, yon);
}

/** Ölçek yazısı: "1 birim = 1 cm" ya da "1 birim ≈ 7,5 mm" */
export function olcekYazisi(s: A4Sayfa): string {
  const mm = birimMilimetresi(s);
  if (Math.abs(mm - 10) < 0.05) return '1 birim = 1 cm';
  return `1 birim ≈ ${mm >= 10 ? `${(mm / 10).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} cm` : `${mm.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} mm`}`;
}
