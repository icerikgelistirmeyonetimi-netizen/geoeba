/**
 * VEKTÖR PDF (kullanıcı, 2026-12-01: "Word/PDF indirde … şekiller ise vektörel olarak eklemeli, resim olarak değil").
 *
 * Canlı tuval SVG'si, tarayıcının HESAPLADIĞI stillerle (renk, kalınlık, kesik çizgi, saydamlık, yazı boyu) yol ve yazı
 * ilkellerine çevrilir (svgdenVektor); jsPDF bunları vektör olarak çizer (vektorPdfOlustur): büyütünce bulanıklaşmaz,
 * yazılar seçilip aranabilir. Yazı tipi gömülü Manrope'tur (public/fonts/*.ttf); bu yazı tipinde olmayan karakter
 * içeren yazı (∠, ⇒ …) küçük, yüksek çözünürlüklü görüntü olarak konur. Eklenen fotoğraflar görüntü olarak kalır.
 *
 * Koordinatlar: ilkeller kesim kutusunun (A4 sayfası ya da görünen alan) sol üstüne göre SVG pikselidir; PDF'e
 * yerleştirirken milimetreye ölçeklenir.
 */
import { PDF_YAZI_KAPSAMI } from './pdfYaziKapsami';

// svgdenVektor içinde renkCoz, siyah–beyaz moda göre sarılır
const renkCozHam = (deger: string | null | undefined) => renkCoz(deger);

export interface Renk { r: number; g: number; b: number; a: number }
export type YolKomutu = { op: 'M' | 'L' | 'C' | 'Z'; p: number[] };

/**
 * `parca`: ilkelin ait olduğu parça (nesnenin kendisi, bir etiketi, bir çentiği, ızgara …); Word'de ayrı seçilir.
 * `nesne`: parçanın sahibi olan çalışma nesnesinin kimliği; Word'de nesnenin parçaları bir grupta toplanır.
 */
export type VektorOge =
  | {
      parca?: string; nesne?: string;
      tur: 'yol'; yol: YolKomutu[]; dolgu: Renk | null; cizgi: Renk | null; kalinlik: number; kesik: number[] | null;
      uc: 'butt' | 'round' | 'square'; birlesim: 'miter' | 'round' | 'bevel'; ciftTek: boolean;
      /** Yol eksenlere paralel bir elips ya da çemberdir (Word'de elips şekli olur) */
      elips?: { cx: number; cy: number; rx: number; ry: number };
    }
  | {
      parca?: string; nesne?: string;
      tur: 'yazi'; metin: string; x: number; y: number; boy: number; kalin: boolean; hiza: 'left' | 'center' | 'right';
      taban: 'alphabetic' | 'middle' | 'hanging' | 'top' | 'bottom'; aci: number; renk: Renk; hale: { renk: Renk; kalinlik: number } | null;
      egik?: boolean;
      altiCizili?: boolean;
      /** Not ve formül sözcükleri yan yana dizilir: PDF'te harf aralığı, sözcük ekrandaki enini tutacak kadar ayarlanır */
      dizili?: boolean;
      /** Yazı formülsüz bir notun satırıdır: Word'de notun bütünü tek metin kutusu olur */
      not?: NotKutusu;
      /** Ekranda ölçülen en ve y'den taban çizgisine uzaklık (px) */
      olcu?: { genislik: number; taban: number };
      /** Yazı içinde boyu ya da rengi değişen bölümler (alt indis, koordinat); kayma taban çizgisinin altına px */
      kosumlar?: { metin: string; boy: number; kalin: boolean; renk: Renk; kayma: number }[];
    }
  | { parca?: string; nesne?: string; tur: 'resim'; veri: string; bicim: string; x: number; y: number; w: number; h: number; saydamlik: number };

/** Notun metni (paragraflar \n ile ayrılır), hizası ve yeri: sol kenar, en (px); `sar`: satırlar bu ende alt satıra kayar */
export interface NotKutusu { metin: string; hiza: 'left' | 'center' | 'right'; sol: number; genislik: number; sar: boolean }

/** Bir sayfanın vektör içeriği: kutu boyutu (SVG px), zemin rengi ve ilkeller (kutunun sol üstüne göre) */
export interface VektorSayfa { genislik: number; yukseklik: number; zemin: Renk | null; ogeler: VektorOge[] }

/* --------------------------------------------------------------------------------------------- yol ayrıştırma */

const K = 0.5522847498307936; // çeyrek çemberin kübik Bézier katsayısı

/** SVG yol verisini mutlak M / L / C / Z komutlarına çevirir (H, V, S, Q, T ve A dahil; yaylar Bézier olur) */
export function yolAyristir(d: string): YolKomutu[] {
  const parcalar = d.match(/[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) ?? [];
  const sonuc: YolKomutu[] = [];
  let i = 0;
  let komut = '';
  let x = 0, y = 0, bx = 0, by = 0; // geçerli nokta ve alt yolun başı
  let kx = 0, ky = 0; // son kontrol noktası (S / T yansıması için)
  let onceki = '';
  const sayi = () => Number(parcalar[i++]);
  const sayiVar = () => i < parcalar.length && !/^[A-Za-z]$/.test(parcalar[i]);
  while (i < parcalar.length) {
    if (/^[A-Za-z]$/.test(parcalar[i])) komut = parcalar[i++];
    else if (!komut) { i++; continue; }
    const goreli = komut === komut.toLowerCase();
    const K_ = komut.toUpperCase();
    if (K_ === 'Z') {
      sonuc.push({ op: 'Z', p: [] });
      x = bx; y = by; onceki = 'Z';
      if (!sayiVar()) continue;
    }
    if (K_ === 'M') {
      let ilk = true;
      while (sayiVar()) {
        const nx = sayi() + (goreli ? x : 0), ny = sayi() + (goreli ? y : 0);
        if (ilk) { sonuc.push({ op: 'M', p: [nx, ny] }); bx = nx; by = ny; ilk = false; } else sonuc.push({ op: 'L', p: [nx, ny] });
        x = nx; y = ny;
      }
      onceki = 'M';
    } else if (K_ === 'L') {
      while (sayiVar()) { x = sayi() + (goreli ? x : 0); y = sayi() + (goreli ? y : 0); sonuc.push({ op: 'L', p: [x, y] }); }
      onceki = 'L';
    } else if (K_ === 'H') {
      while (sayiVar()) { x = sayi() + (goreli ? x : 0); sonuc.push({ op: 'L', p: [x, y] }); }
      onceki = 'H';
    } else if (K_ === 'V') {
      while (sayiVar()) { y = sayi() + (goreli ? y : 0); sonuc.push({ op: 'L', p: [x, y] }); }
      onceki = 'V';
    } else if (K_ === 'C' || K_ === 'S') {
      while (sayiVar()) {
        let x1: number, y1: number;
        if (K_ === 'C') { x1 = sayi() + (goreli ? x : 0); y1 = sayi() + (goreli ? y : 0); }
        else { const yansit = /[CS]/.test(onceki); x1 = yansit ? 2 * x - kx : x; y1 = yansit ? 2 * y - ky : y; }
        const x2 = sayi() + (goreli ? x : 0), y2 = sayi() + (goreli ? y : 0);
        const nx = sayi() + (goreli ? x : 0), ny = sayi() + (goreli ? y : 0);
        sonuc.push({ op: 'C', p: [x1, y1, x2, y2, nx, ny] });
        kx = x2; ky = y2; x = nx; y = ny; onceki = K_;
      }
    } else if (K_ === 'Q' || K_ === 'T') {
      while (sayiVar()) {
        let qx: number, qy: number;
        if (K_ === 'Q') { qx = sayi() + (goreli ? x : 0); qy = sayi() + (goreli ? y : 0); }
        else { const yansit = /[QT]/.test(onceki); qx = yansit ? 2 * x - kx : x; qy = yansit ? 2 * y - ky : y; }
        const nx = sayi() + (goreli ? x : 0), ny = sayi() + (goreli ? y : 0);
        // İkinci dereceden → kübik
        sonuc.push({ op: 'C', p: [x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y), nx + (2 / 3) * (qx - nx), ny + (2 / 3) * (qy - ny), nx, ny] });
        kx = qx; ky = qy; x = nx; y = ny; onceki = K_;
      }
    } else if (K_ === 'A') {
      while (sayiVar()) {
        const rx = sayi(), ry = sayi(), donus = sayi(), buyuk = sayi(), yon = sayi();
        const nx = sayi() + (goreli ? x : 0), ny = sayi() + (goreli ? y : 0);
        sonuc.push(...yayBezier(x, y, rx, ry, donus, buyuk !== 0, yon !== 0, nx, ny));
        x = nx; y = ny; onceki = 'A';
      }
    }
  }
  return sonuc;
}

/** SVG uç nokta yayını (A) kübik Bézier parçalarına çevirir (en çok 90° parçalar) */
export function yayBezier(x1: number, y1: number, rx: number, ry: number, donusDerece: number, buyuk: boolean, yon: boolean, x2: number, y2: number): YolKomutu[] {
  if (rx === 0 || ry === 0 || (x1 === x2 && y1 === y2)) return x1 === x2 && y1 === y2 ? [] : [{ op: 'L', p: [x2, y2] }];
  rx = Math.abs(rx); ry = Math.abs(ry);
  const phi = (donusDerece * Math.PI) / 180;
  const cos = Math.cos(phi), sin = Math.sin(phi);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const x1p = cos * dx + sin * dy, y1p = -sin * dx + cos * dy;
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) { const s = Math.sqrt(lambda); rx *= s; ry *= s; }
  const pay = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const payda = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  let kat = Math.sqrt(Math.max(0, pay / payda));
  if (buyuk === yon) kat = -kat;
  const cxp = (kat * rx * y1p) / ry, cyp = (-kat * ry * x1p) / rx;
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2, cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const aci = (ux: number, uy: number, vx: number, vy: number) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    return a;
  };
  const t1 = aci(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = aci((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!yon && dt > 0) dt -= 2 * Math.PI;
  else if (yon && dt < 0) dt += 2 * Math.PI;
  const parca = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9));
  const adim = dt / parca;
  const alfa = (4 / 3) * Math.tan(adim / 4);
  const nokta = (t: number) => {
    const ex = rx * Math.cos(t), ey = ry * Math.sin(t);
    return [cos * ex - sin * ey + cx, sin * ex + cos * ey + cy];
  };
  const turev = (t: number) => {
    const ex = -rx * Math.sin(t), ey = ry * Math.cos(t);
    return [cos * ex - sin * ey, sin * ex + cos * ey];
  };
  const sonuc: YolKomutu[] = [];
  let t = t1;
  for (let k = 0; k < parca; k++) {
    const [px, py] = nokta(t), [dx1, dy1] = turev(t);
    const t2 = t + adim;
    const [qx, qy] = k === parca - 1 ? [x2, y2] : nokta(t2), [dx2, dy2] = turev(t2);
    sonuc.push({ op: 'C', p: [px + alfa * dx1, py + alfa * dy1, qx - alfa * dx2, qy - alfa * dy2, qx, qy] });
    t = t2;
  }
  return sonuc;
}

/** Elips (çember) yolu: dört kübik Bézier */
export function elipsYolu(cx: number, cy: number, rx: number, ry: number): YolKomutu[] {
  const ox = rx * K, oy = ry * K;
  return [
    { op: 'M', p: [cx + rx, cy] },
    { op: 'C', p: [cx + rx, cy + oy, cx + ox, cy + ry, cx, cy + ry] },
    { op: 'C', p: [cx - ox, cy + ry, cx - rx, cy + oy, cx - rx, cy] },
    { op: 'C', p: [cx - rx, cy - oy, cx - ox, cy - ry, cx, cy - ry] },
    { op: 'C', p: [cx + ox, cy - ry, cx + rx, cy - oy, cx + rx, cy] },
    { op: 'Z', p: [] },
  ];
}

/** Köşeleri yuvarlatılmış dikdörtgen yolu */
export function dikdortgenYolu(x: number, y: number, w: number, h: number, rx = 0, ry = rx): YolKomutu[] {
  rx = Math.min(Math.max(0, rx), w / 2); ry = Math.min(Math.max(0, ry), h / 2);
  if (!rx || !ry) return [{ op: 'M', p: [x, y] }, { op: 'L', p: [x + w, y] }, { op: 'L', p: [x + w, y + h] }, { op: 'L', p: [x, y + h] }, { op: 'Z', p: [] }];
  const ox = rx * K, oy = ry * K;
  return [
    { op: 'M', p: [x + rx, y] }, { op: 'L', p: [x + w - rx, y] },
    { op: 'C', p: [x + w - rx + ox, y, x + w, y + ry - oy, x + w, y + ry] }, { op: 'L', p: [x + w, y + h - ry] },
    { op: 'C', p: [x + w, y + h - ry + oy, x + w - rx + ox, y + h, x + w - rx, y + h] }, { op: 'L', p: [x + rx, y + h] },
    { op: 'C', p: [x + rx - ox, y + h, x, y + h - ry + oy, x, y + h - ry] }, { op: 'L', p: [x, y + ry] },
    { op: 'C', p: [x, y + ry - oy, x + rx - ox, y, x + rx, y] }, { op: 'Z', p: [] },
  ];
}

/** CSS renk dizesi → RGBA (tarayıcı biçimleri: rgb(), rgba(), #rrggbb, #rgb; 'none' / 'transparent' → null) */
export function renkCoz(deger: string | null | undefined): Renk | null {
  if (!deger) return null;
  const s = deger.trim().toLowerCase();
  if (!s || s === 'none' || s === 'transparent' || s.startsWith('url(')) return null;
  let m = s.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? Number(m[4].slice(0, -1)) / 100 : Number(m[4]);
    return a <= 0 ? null : { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a };
  }
  m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    const sayi = (i: number) => parseInt(h.slice(i, i + 2), 16);
    const a = h.length === 8 ? sayi(6) / 255 : 1;
    return a <= 0 ? null : { r: sayi(0), g: sayi(2), b: sayi(4), a };
  }
  // Diğer biçimler (renk adları, color(), oklab …): tarayıcıya çözdürülür
  if (typeof document !== 'undefined') {
    const ctx = renkTuvali();
    if (ctx) {
      ctx.fillStyle = '#000000';
      ctx.fillStyle = s;
      const n = String(ctx.fillStyle);
      if (n !== s && (n.startsWith('#') || n.startsWith('rgb'))) return renkCoz(n);
    }
  }
  return null;
}
let _renkCtx: CanvasRenderingContext2D | null | undefined;
function renkTuvali() {
  if (_renkCtx === undefined) _renkCtx = document.createElement('canvas').getContext('2d');
  return _renkCtx;
}

/** Siyah–beyaz (Renksiz): tuvalin saturate(0) süzgeciyle aynı parlaklık katsayıları */
export function griyeCevir(r: Renk | null): Renk | null {
  if (!r) return null;
  const g = Math.round(0.2126 * r.r + 0.7152 * r.g + 0.0722 * r.b);
  return { r: g, g, b: g, a: r.a };
}

/** Bu parlaklığın üstü (0–255) kâğıt beyazıdır: hale, etiket kutusu, boş daire */
const BEYAZ_SINIRI = 237;

/** Siyah çizimde bundan soluk dolgu basılmaz (çokgen, çember, elips: 0,08–0,2); koyu dolgu (taralı bölge, kesir) kalır */
export const SOLUK_DOLGU = 0.3;

/**
 * SİYAH ÇİZİM (kullanıcı, 7 Aralık 2026: "renkler gri olmasın, siyah olsun hepsi … sadece doc pdf indirme için"): Word / PDF
 * önizlemesinde "Renksiz" seçiliyken çizgi, nokta ve yazılar griye değil siyaha döner, beyaz beyaz kalır. Tuval renkli kalır;
 * tuvalin kendi Siyah–beyaz modu ve ondan alınan PNG / SVG gri tonludur.
 */
export const siyahCizimMi = (svg: SVGSVGElement) => svg.getAttribute('data-belge') === 'siyah';

export function siyahaCevir(r: Renk | null): Renk | null {
  const gri = griyeCevir(r);
  if (!gri) return null;
  const ton = gri.r >= BEYAZ_SINIRI ? 255 : 0;
  return { r: ton, g: ton, b: ton, a: gri.a };
}

/** Yazı PDF yazı tipiyle basılabilir mi; prime (′) en yakın gliflerle değiştirilir */
export function pdfYazisi(metin: string): { metin: string; basilir: boolean } {
  const degisik = metin.replace(/′/g, PDF_YAZI_KAPSAMI.has('’') ? '’' : "'").replace(/″/g, '"');
  return { metin: degisik, basilir: [...degisik].every((c) => PDF_YAZI_KAPSAMI.has(c) || c === ' ') };
}

/* ------------------------------------------------------------------------------------------ SVG → ilkeller */

const ATLANAN_ETIKETLER = new Set(['title', 'desc', 'defs', 'filter', 'clippath', 'mask', 'pattern', 'lineargradient', 'radialgradient', 'style', 'script', 'foreignobject', 'symbol', 'metadata']);
const ATLANAN_SECICI = '[data-olcme-araci], [data-a4-cerceve], [data-kaydirici-dugmesi], [data-kaydirici-bagi]';

/** Öğenin hangi çalışma nesnesine ait olduğunu söyleyen öznitelikler */
const SAHIP_OZNITELIKLERI = ['data-object-id', 'data-label-object', 'data-esitlik-sahibi', 'data-insa-sahibi', 'data-konik-denklemi', 'data-fonksiyon-etiketi'] as const;

type Matris = { a: number; b: number; c: number; d: number; e: number; f: number };
const uygula = (m: Matris, x: number, y: number): [number, number] => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];

const altiCiziliMi = (el: Element, cs: CSSStyleDeclaration): boolean =>
  /underline/.test(cs.textDecorationLine || cs.textDecoration || el.getAttribute('text-decoration') || '');

/** Yazının ekrandaki eni ve verilen y'den alfabetik taban çizgisine uzaklığı; ölçülemezse undefined */
function yaziOlcusu(el: SVGTextElement, cs: CSSStyleDeclaration, y: number, olcek: number): { genislik: number; taban: number } | undefined {
  try {
    const kutu = el.getBBox();
    const ctx = renkTuvali();
    if (!ctx || !(kutu.width > 0)) return undefined;
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const { fontBoundingBoxAscent: ust, fontBoundingBoxDescent: alt } = ctx.measureText('A');
    if (!(ust > 0)) return undefined;
    // Alt indisli yazının kutusu aşağı uzar: taban çizgisi kutunun üstünden bulunur
    const taban = (el.childElementCount ? kutu.y + ust : kutu.y + (kutu.height * ust) / (ust + alt)) - y;
    return { genislik: kutu.width * olcek, taban: taban * olcek };
  } catch {
    return undefined;
  }
}

/** Alt parçalı (tspan) yazının bölümleri: boy, renk ve taban çizgisinden kayma; tek biçimli yazıda undefined */
function yaziKosumlari(el: Element, olcek: number, rengi: (cs: CSSStyleDeclaration) => Renk) {
  if (!el.querySelector('tspan')) return undefined;
  const sonuc: { metin: string; boy: number; kalin: boolean; renk: Renk; kayma: number }[] = [];
  let kayma = 0;
  for (const c of Array.from(el.childNodes)) {
    const oge = c.nodeType === 1 ? (c as Element) : el;
    const metin = (c.textContent ?? '').replace(/\u200b/g, '').replace(/\s+/g, ' ');
    const cs = window.getComputedStyle(oge);
    const boy = parseFloat(cs.fontSize) || 12;
    if (oge !== el) {
      const dy = oge.getAttribute('dy') ?? '';
      kayma += (parseFloat(dy) || 0) * (/em$/.test(dy) ? boy : 1);
    }
    if (metin) sonuc.push({ metin, boy: boy * olcek, kalin: (Number(cs.fontWeight) || 400) >= 600, renk: rengi(cs), kayma: kayma * olcek });
  }
  return sonuc.length > 1 ? sonuc : undefined;
}

/**
 * Canlı SVG'yi kutu içindeki vektör ilkellere çevirir. `kutu` kök SVG'nin kullanıcı birimiyle (CSS px) kesim alanıdır.
 * Her öğenin konumu kök SVG'ye göre (getScreenCTM farkı: pencerenin açılış ölçeği gibi dış dönüşümler düşer) alınır.
 */
export function svgdenVektor(svg: SVGSVGElement, kutu: { x: number; y: number; w: number; h: number }, zemin: string | null): VektorSayfa {
  const ogeler: VektorOge[] = [];
  // Siyah–beyaz mod tuvalde kök SVG'ye saturate(0) süzgeci olarak uygulanır; PDF'te renkler griye çevrilir. Siyah çizimde
  // çizgi, nokta ve yazılar siyahtır, ızgara gri kalır.
  const gri = /siyah-beyaz/.test(svg.getAttribute('filter') ?? '');
  const siyah = siyahCizimMi(svg);
  let izgarada = false;
  const renkCoz = (deger: string | null | undefined) => {
    const ham = renkCozHam(deger);
    return siyah && !izgarada ? siyahaCevir(ham) : gri ? griyeCevir(ham) : ham;
  };
  const kok = svg.getScreenCTM();
  const kokTers = kok ? kok.inverse() : null;
  const matrisi = (el: SVGGraphicsElement): Matris | null => {
    const ctm = el.getScreenCTM?.();
    if (!ctm || !kokTers) return null;
    const m = kokTers.multiply(ctm);
    return { a: m.a, b: m.b, c: m.c, d: m.d, e: m.e - kutu.x, f: m.f - kutu.y };
  };
  const icinde = (pts: number[]) => {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < pts.length; i += 2) { minX = Math.min(minX, pts[i]); maxX = Math.max(maxX, pts[i]); minY = Math.min(minY, pts[i + 1]); maxY = Math.max(maxY, pts[i + 1]); }
    const pay = 4;
    return maxX >= -pay && minX <= kutu.w + pay && maxY >= -pay && minY <= kutu.h + pay;
  };

  // PARÇALAR (wordSekilleri.ts): ızgara ve eksenler tek parça; her nesne, etiket, yazı ve eşitlik çentiği ayrı parça
  const kimlikler = new Map<Element, string>();
  const kimligi = (el: Element) => {
    let k = kimlikler.get(el);
    if (!k) kimlikler.set(el, (k = `p${kimlikler.size + 1}`));
    return k;
  };
  const parcasi = (el: Element): string => {
    if (el.closest('[data-grid-style], .grid-lines')) return 'izgara';
    if (el.closest('.axes, [data-belge-eksenleri]')) return 'eksenler';
    const etiket = el.closest('[data-yazim], [data-not-metni], [data-label-object], [data-esitlik-isareti], [data-insa-sahibi]');
    if (etiket) return kimligi(etiket);
    const nesne = el.closest('[data-object-id]');
    if (nesne) return el.tagName.toLowerCase() === 'text' && nesne.querySelectorAll('text').length <= 3 ? kimligi(el) : kimligi(nesne);
    let ust = el;
    while (ust.parentElement && ust.parentElement !== (svg as Element) && !ust.parentElement.hasAttribute('data-canvas-layer')) ust = ust.parentElement;
    return kimligi(ust);
  };
  const sahibi = (el: Element): string | undefined => {
    const oge = el.closest(SAHIP_OZNITELIKLERI.map((a) => `[${a}]`).join());
    return SAHIP_OZNITELIKLERI.map((a) => oge?.getAttribute(a)).find((v) => !!v) ?? undefined;
  };

  const notKutusu = (el: Element): NotKutusu | undefined => {
    const not = el.closest('[data-not-metni]');
    const n = not && matrisi(not as SVGGraphicsElement);
    if (!not || !n) return undefined;
    const sayi = (ad: string) => Number(not.getAttribute(ad)) || 0;
    const hiza = not.getAttribute('data-not-hiza');
    return {
      metin: not.getAttribute('data-not-metni') ?? '',
      hiza: hiza === 'orta' ? 'center' : hiza === 'sag' ? 'right' : 'left',
      sol: uygula(n, sayi('data-not-sol'), 0)[0], genislik: sayi('data-not-en') * (Math.hypot(n.a, n.b) || 1), sar: not.hasAttribute('data-not-sar'),
    };
  };

  const gez = (el: Element, saydamlik: number) => {
    const ad = el.tagName.toLowerCase();
    if (ATLANAN_ETIKETLER.has(ad)) return;
    if (el !== svg && el.matches(ATLANAN_SECICI)) return;
    const cs = window.getComputedStyle(el);
    if (cs.display === 'none') return;
    const op = saydamlik * (Number(cs.opacity) || (cs.opacity === '0' ? 0 : 1));
    if (op <= 0.001) return;
    if (ad === 'g' || ad === 'svg' || ad === 'a') {
      for (const c of Array.from(el.children)) gez(c, op);
      return;
    }
    if (cs.visibility === 'hidden') return;
    const m = matrisi(el as SVGGraphicsElement);
    if (!m) return;
    izgarada = siyah && !!el.closest('[data-grid-style]');
    const olcek = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;

    if (ad === 'text') {
      const ham = el.getAttribute('xml:space') === 'preserve' || cs.whiteSpace === 'pre' ? el.textContent ?? '' : (el.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (!ham.trim()) return;
      const sayiOz = (n: string) => Number((el.getAttribute(n) ?? '0').trim().split(/[\s,]+/)[0]) || 0;
      const [x, y] = uygula(m, sayiOz('x'), sayiOz('y'));
      if (x < -200 || y < -50 || x > kutu.w + 200 || y > kutu.h + 50) return;
      const renk = renkCoz(cs.fill);
      if (!renk) return;
      renk.a *= Number(cs.fillOpacity || 1) * op;
      if (siyah) renk.a = 1; // yarı saydam yazı (eksen sayıları) da tam siyah
      const hizaHam = cs.textAnchor || el.getAttribute('text-anchor') || 'start';
      const tabanHam = (cs.dominantBaseline || el.getAttribute('dominant-baseline') || 'auto').toLowerCase();
      const taban = /middle|central/.test(tabanHam) ? 'middle' : /hanging/.test(tabanHam) ? 'hanging' : /text-before-edge|text-top/.test(tabanHam) ? 'top' : /text-after-edge|ideographic/.test(tabanHam) ? 'bottom' : 'alphabetic';
      const haleRengi = /^stroke/.test(cs.paintOrder || '') ? renkCoz(cs.stroke) : null;
      const haleKalinlik = (parseFloat(cs.strokeWidth) || 0) * olcek;
      if (haleRengi) haleRengi.a *= Number(cs.strokeOpacity || 1) * op;
      const kosumlar = yaziKosumlari(el, olcek, (c) => {
        const r = renkCoz(c.fill);
        if (r) { r.a *= Number(c.fillOpacity || 1) * op; if (siyah) r.a = 1; }
        return r ?? renk;
      });
      ogeler.push({
        parca: parcasi(el), nesne: sahibi(el), not: notKutusu(el), altiCizili: altiCiziliMi(el, cs) || undefined, dizili: !!el.closest('[data-formul]') || undefined, egik: /^(italic|oblique)/.test(cs.fontStyle) || undefined,
        olcu: yaziOlcusu(el as SVGTextElement, cs, sayiOz('y'), olcek), kosumlar,
        tur: 'yazi', metin: ham, x, y, boy: (parseFloat(cs.fontSize) || 12) * olcek, kalin: (Number(cs.fontWeight) || 400) >= 600,
        hiza: hizaHam === 'middle' ? 'center' : hizaHam === 'end' ? 'right' : 'left', taban,
        aci: (-Math.atan2(m.b, m.a) * 180) / Math.PI, renk,
        hale: haleRengi && haleKalinlik > 0 ? { renk: haleRengi, kalinlik: haleKalinlik } : null,
      });
      return;
    }

    if (ad === 'image') {
      const href = el.getAttribute('href') ?? el.getAttribute('xlink:href') ?? '';
      const bicim = href.match(/^data:image\/(png|jpe?g|webp|gif)/i)?.[1]?.toUpperCase().replace('JPG', 'JPEG') ?? null;
      if (!bicim) return;
      const sayiOz = (n: string) => Number(el.getAttribute(n) ?? 0) || 0;
      const [x0, y0] = uygula(m, sayiOz('x'), sayiOz('y'));
      const [x1, y1] = uygula(m, sayiOz('x') + sayiOz('width'), sayiOz('y') + sayiOz('height'));
      ogeler.push({ parca: parcasi(el), nesne: sahibi(el), tur: 'resim', veri: href, bicim, x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0), saydamlik: op });
      return;
    }

    let yol: YolKomutu[] | null = null;
    const n = (a: string) => Number(el.getAttribute(a) ?? 0) || 0;
    if (ad === 'line') yol = [{ op: 'M', p: [n('x1'), n('y1')] }, { op: 'L', p: [n('x2'), n('y2')] }];
    else if (ad === 'rect') yol = n('width') > 0 && n('height') > 0 ? dikdortgenYolu(n('x'), n('y'), n('width'), n('height'), n('rx') || n('ry'), n('ry') || n('rx')) : null;
    else if (ad === 'circle') yol = n('r') > 0 ? elipsYolu(n('cx'), n('cy'), n('r'), n('r')) : null;
    else if (ad === 'ellipse') yol = n('rx') > 0 && n('ry') > 0 ? elipsYolu(n('cx'), n('cy'), n('rx'), n('ry')) : null;
    else if (ad === 'polygon' || ad === 'polyline') {
      const p = (el.getAttribute('points') ?? '').trim().split(/[\s,]+/).map(Number).filter((v) => Number.isFinite(v));
      if (p.length >= 4) {
        yol = [{ op: 'M', p: [p[0], p[1]] }];
        for (let i = 2; i + 1 < p.length; i += 2) yol.push({ op: 'L', p: [p[i], p[i + 1]] });
        if (ad === 'polygon') yol.push({ op: 'Z', p: [] });
      }
    } else if (ad === 'path') yol = yolAyristir(el.getAttribute('d') ?? '');
    if (!yol || !yol.length) return;

    const dolgu = ad === 'line' || ad === 'polyline' && cs.fill === 'none' ? null : renkCoz(cs.fill);
    if (dolgu) dolgu.a *= Number(cs.fillOpacity || 1) * op;
    const cizgi = renkCoz(cs.stroke);
    const kalinlik = (parseFloat(cs.strokeWidth) || 0) * olcek;
    if (cizgi) cizgi.a *= Number(cs.strokeOpacity || 1) * op;
    const cizgiVar = !!cizgi && cizgi.a > 0.002 && kalinlik > 0;
    const dolguVar = !!dolgu && dolgu.a > (siyah && !izgarada && dolgu.r === 0 ? SOLUK_DOLGU : 0.002);
    if (!cizgiVar && !dolguVar) return;
    const donusmus: YolKomutu[] = yol.map((k) => {
      const p: number[] = [];
      for (let i = 0; i < k.p.length; i += 2) p.push(...uygula(m, k.p[i], k.p[i + 1]));
      return { op: k.op, p };
    });
    if (!icinde(donusmus.flatMap((k) => k.p))) return;
    const kesikHam = cs.strokeDasharray && cs.strokeDasharray !== 'none' ? cs.strokeDasharray.split(/[\s,]+/).map((v) => parseFloat(v) * olcek).filter((v) => Number.isFinite(v) && v >= 0) : null;
    // Elips: dönüşüm yalnız taşıma ve ölçek (çemberde dönme de olabilir)
    const yuvarlak = ad === 'circle' ? { rx: n('r'), ry: n('r') } : ad === 'ellipse' ? { rx: n('rx'), ry: n('ry') } : null;
    const donuk = Math.abs(m.b) > 1e-6 || Math.abs(m.c) > 1e-6;
    let elips: { cx: number; cy: number; rx: number; ry: number } | undefined;
    if (yuvarlak && !(donuk && Math.abs(yuvarlak.rx - yuvarlak.ry) > 1e-6)) {
      const [cx, cy] = uygula(m, n('cx'), n('cy'));
      elips = { cx, cy, rx: yuvarlak.rx * Math.hypot(m.a, m.b), ry: yuvarlak.ry * Math.hypot(m.c, m.d) };
    }
    ogeler.push({
      parca: parcasi(el), nesne: sahibi(el), elips,
      tur: 'yol', yol: donusmus, dolgu: dolguVar ? dolgu : null, cizgi: cizgiVar ? cizgi : null, kalinlik,
      kesik: kesikHam && kesikHam.length && kesikHam.some((v) => v > 0) ? kesikHam : null,
      uc: (cs.strokeLinecap as 'butt' | 'round' | 'square') || 'butt', birlesim: (cs.strokeLinejoin as 'miter' | 'round' | 'bevel') || 'miter',
      ciftTek: cs.fillRule === 'evenodd',
    });
  };
  gez(svg, 1);
  return { genislik: kutu.w, yukseklik: kutu.h, zemin: gri ? griyeCevir(renkCozHam(zemin)) : renkCozHam(zemin), ogeler };
}

/* ---------------------------------------------------------------------------------------------- PDF çizimi */

/** jsPDF belgesinin kullandığımız bölümü (türleri gevşek: eklentiler çalışma anında eklenir) */
interface PdfBelgesi {
  internal: { pageSize: { getWidth(): number; getHeight(): number } };
  addPage(format?: string, yon?: string): unknown;
  setDrawColor(r: number, g: number, b: number): unknown;
  setFillColor(r: number, g: number, b: number): unknown;
  setTextColor(r: number, g: number, b: number): unknown;
  setLineWidth(w: number): unknown;
  setLineCap(c: string): unknown;
  setLineJoin(j: string): unknown;
  setLineDashPattern(d: number[], p: number): unknown;
  setGState(g: unknown): unknown;
  Matrix: new (a: number, b: number, c: number, d: number, e: number, f: number) => unknown;
  GState: new (p: { opacity?: number; 'stroke-opacity'?: number }) => unknown;
  moveTo(x: number, y: number): unknown;
  lineTo(x: number, y: number): unknown;
  curveTo(a: number, b: number, c: number, d: number, e: number, f: number): unknown;
  close(): unknown;
  stroke(): unknown;
  fill(): unknown;
  fillEvenOdd(): unknown;
  fillStroke(): unknown;
  fillStrokeEvenOdd(): unknown;
  rect(x: number, y: number, w: number, h: number, stil?: string | null): unknown;
  clip(): unknown;
  discardPath(): unknown;
  saveGraphicsState(): unknown;
  restoreGraphicsState(): unknown;
  setFont(ad: string, stil?: string): unknown;
  setFontSize(pt: number): unknown;
  getTextWidth(metin: string): number;
  text(metin: string, x: number, y: number, secenek?: Record<string, unknown>): unknown;
  addImage(veri: string, bicim: string, x: number, y: number, w: number, h: number, alias?: string, sikistirma?: string): unknown;
  addFileToVFS(ad: string, veri: string): unknown;
  addFont(dosya: string, ad: string, stil: string, kalinlik?: string | number, kodlama?: string): unknown;
  save(ad: string): unknown;
  output(tur: 'blob'): Blob;
}

const PT_MM = 25.4 / 72;
/** Gömülü yazı tipinin eğik kesimi yoktur: harfler bu kadar yatırılır (tan 12°) */
const EGIKLIK = 0.2126;

function base64(tampon: ArrayBuffer): string {
  const b = new Uint8Array(tampon);
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}

/** Gömülecek yazı tipleri (public/fonts; basePath öneki NEXT_PUBLIC_ASSET_PREFIX) */
let _yaziTipleri: Promise<{ normal: string; kalin: string } | null> | null = null;
function yaziTipleriniYukle(): Promise<{ normal: string; kalin: string } | null> {
  if (!_yaziTipleri) {
    const onek = process.env.NEXT_PUBLIC_ASSET_PREFIX ?? '';
    const al = (ad: string) => fetch(`${onek}/fonts/${ad}`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))));
    _yaziTipleri = Promise.all([al('manrope-geoeba-500.ttf'), al('manrope-geoeba-700.ttf')])
      .then(([n, k]) => ({ normal: base64(n), kalin: base64(k) }))
      .catch(() => null);
  }
  return _yaziTipleri;
}

/** Yazı tipinde olmayan karakterli yazıyı yüksek çözünürlüklü görüntüye çevirir (konum: sol üst, mm değil px) */
function yaziGoruntusu(o: Extract<VektorOge, { tur: 'yazi' }>): { veri: string; x: number; y: number; w: number; h: number } | null {
  if (typeof document === 'undefined') return null;
  const kat = 8;
  const tuval = document.createElement('canvas');
  const ctx = tuval.getContext('2d');
  if (!ctx) return null;
  const yazi = `${o.egik ? 'italic ' : ''}${o.kalin ? 700 : 500} ${o.boy * kat}px Manrope, system-ui, sans-serif`;
  ctx.font = yazi;
  const olcu = ctx.measureText(o.metin);
  const yukari = olcu.fontBoundingBoxAscent || o.boy * kat * 0.95;
  const asagi = olcu.fontBoundingBoxDescent || o.boy * kat * 0.3;
  const pay = o.hale ? o.hale.kalinlik * kat : 0;
  tuval.width = Math.ceil(olcu.width + 2 * pay + 2);
  tuval.height = Math.ceil(yukari + asagi + 2 * pay + 2);
  ctx.font = yazi;
  ctx.textBaseline = 'alphabetic';
  if (o.hale) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = o.hale.kalinlik * kat;
    ctx.strokeStyle = `rgba(${o.hale.renk.r},${o.hale.renk.g},${o.hale.renk.b},${o.hale.renk.a})`;
    ctx.strokeText(o.metin, pay + 1, yukari + pay + 1);
  }
  ctx.fillStyle = `rgba(${o.renk.r},${o.renk.g},${o.renk.b},${o.renk.a})`;
  ctx.fillText(o.metin, pay + 1, yukari + pay + 1);
  const w = tuval.width / kat, h = tuval.height / kat;
  const sol = o.hiza === 'center' ? o.x - w / 2 : o.hiza === 'right' ? o.x - w : o.x - (pay + 1) / kat;
  const tabanY = o.taban === 'middle' ? o.y + (yukari - asagi) / 2 / kat : o.taban === 'hanging' || o.taban === 'top' ? o.y + yukari / kat : o.taban === 'bottom' ? o.y - asagi / kat : o.y;
  return { veri: tuval.toDataURL('image/png'), x: sol, y: tabanY - (yukari + pay + 1) / kat, w, h };
}

/**
 * Vektör sayfaları PDF'e yazar. `tamSayfa`: sayfa kâğıdın tamamıdır (A4 düzeni); değilse çizim 10 mm kenar boşluklu
 * A4'e oranı korunarak sığdırılır. Her sayfa kutusu kırpılır (kutu dışına taşan çizgiler basılmaz).
 */
export async function vektorPdfOlustur(sayfalar: readonly VektorSayfa[], secenek: { tamSayfa: boolean; yatay?: boolean }): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  const yatay = secenek.yatay ?? (sayfalar[0] ? sayfalar[0].genislik > sayfalar[0].yukseklik : false);
  const pdf = new jsPDF({ orientation: yatay ? 'landscape' : 'portrait', unit: 'mm', format: 'a4', compress: true }) as unknown as PdfBelgesi;
  const yazi = await yaziTipleriniYukle();
  if (yazi) {
    pdf.addFileToVFS('Manrope-Normal.ttf', yazi.normal);
    pdf.addFileToVFS('Manrope-Kalin.ttf', yazi.kalin);
    pdf.addFont('Manrope-Normal.ttf', 'Manrope', 'normal');
    pdf.addFont('Manrope-Kalin.ttf', 'Manrope', 'bold');
  }
  const gecerliSaydamlik = { dolgu: 1, cizgi: 1 };
  const saydamlikAyarla = (dolgu: number, cizgi: number) => {
    if (Math.abs(dolgu - gecerliSaydamlik.dolgu) < 1e-3 && Math.abs(cizgi - gecerliSaydamlik.cizgi) < 1e-3) return;
    pdf.setGState(new pdf.GState({ opacity: dolgu, 'stroke-opacity': cizgi }));
    gecerliSaydamlik.dolgu = dolgu; gecerliSaydamlik.cizgi = cizgi;
  };

  sayfalar.forEach((sayfa, no) => {
    if (no > 0) pdf.addPage('a4', yatay ? 'landscape' : 'portrait');
    const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight();
    const kenar = secenek.tamSayfa ? 0 : 10;
    const olcek = Math.min((W - 2 * kenar) / sayfa.genislik, (H - 2 * kenar) / sayfa.yukseklik);
    const ox = secenek.tamSayfa ? 0 : (W - sayfa.genislik * olcek) / 2;
    const oy = secenek.tamSayfa ? 0 : (H - sayfa.yukseklik * olcek) / 2;
    const X = (x: number) => ox + x * olcek, Y = (y: number) => oy + y * olcek;

    pdf.saveGraphicsState();
    gecerliSaydamlik.dolgu = 1; gecerliSaydamlik.cizgi = 1;
    if (sayfa.zemin) {
      pdf.setFillColor(sayfa.zemin.r, sayfa.zemin.g, sayfa.zemin.b);
      pdf.rect(X(0), Y(0), sayfa.genislik * olcek, sayfa.yukseklik * olcek, 'F');
    }
    // Kutu dışına taşan çizgiler kırpılır
    pdf.rect(X(0), Y(0), sayfa.genislik * olcek, sayfa.yukseklik * olcek, null);
    pdf.clip();
    pdf.discardPath();

    for (const o of sayfa.ogeler) {
      if (o.tur === 'yol') {
        if (o.dolgu) pdf.setFillColor(o.dolgu.r, o.dolgu.g, o.dolgu.b);
        if (o.cizgi) {
          pdf.setDrawColor(o.cizgi.r, o.cizgi.g, o.cizgi.b);
          pdf.setLineWidth(Math.max(0.05, o.kalinlik * olcek));
          pdf.setLineCap(o.uc);
          pdf.setLineJoin(o.birlesim);
          pdf.setLineDashPattern(o.kesik ? o.kesik.map((v) => v * olcek) : [], 0);
        }
        saydamlikAyarla(o.dolgu ? o.dolgu.a : 1, o.cizgi ? o.cizgi.a : 1);
        for (const k of o.yol) {
          if (k.op === 'M') pdf.moveTo(X(k.p[0]), Y(k.p[1]));
          else if (k.op === 'L') pdf.lineTo(X(k.p[0]), Y(k.p[1]));
          else if (k.op === 'C') pdf.curveTo(X(k.p[0]), Y(k.p[1]), X(k.p[2]), Y(k.p[3]), X(k.p[4]), Y(k.p[5]));
          else pdf.close();
        }
        if (o.dolgu && o.cizgi) (o.ciftTek ? pdf.fillStrokeEvenOdd() : pdf.fillStroke());
        else if (o.dolgu) (o.ciftTek ? pdf.fillEvenOdd() : pdf.fill());
        else pdf.stroke();
      } else if (o.tur === 'resim') {
        saydamlikAyarla(o.saydamlik, o.saydamlik);
        pdf.addImage(o.veri, o.bicim, X(o.x), Y(o.y), o.w * olcek, o.h * olcek, undefined, 'FAST');
      } else {
        const { metin, basilir } = pdfYazisi(o.metin);
        if (!yazi || !basilir) {
          const g = yaziGoruntusu(o);
          if (g) {
            saydamlikAyarla(1, 1);
            pdf.addImage(g.veri, 'PNG', X(g.x), Y(g.y), g.w * olcek, g.h * olcek, undefined, 'FAST');
          }
          continue;
        }
        pdf.setFont('Manrope', o.kalin ? 'bold' : 'normal');
        pdf.setFontSize((o.boy * olcek) / PT_MM);
        const donuk = Math.abs(o.aci) > 0.01;
        const yatik = !!o.egik && !donuk;
        const fark = o.dizili && o.olcu ? (o.olcu.genislik * olcek - pdf.getTextWidth(metin)) / [...metin].length : 0;
        const aralik = Math.abs(fark) < o.boy * olcek * 0.06 ? fark : 0;
        const ortak = { align: o.hiza, baseline: o.taban, charSpace: aralik || undefined, angle: donuk ? o.aci : yatik ? new pdf.Matrix(1, 0, EGIKLIK, 1, 0, 0) : undefined };
        // Yatırma sayfanın altına göredir: yazının yeri kaymasın diye geri alınır
        const yaziX = X(o.x) - (yatik ? EGIKLIK * (H - Y(o.y)) : 0);
        if (o.hale) {
          pdf.setDrawColor(o.hale.renk.r, o.hale.renk.g, o.hale.renk.b);
          pdf.setLineWidth(o.hale.kalinlik * olcek);
          pdf.setLineJoin('round');
          pdf.setLineDashPattern([], 0);
          saydamlikAyarla(o.renk.a, o.hale.renk.a);
          pdf.text(metin, yaziX, Y(o.y), { ...ortak, renderingMode: 'stroke' });
        }
        saydamlikAyarla(o.renk.a, 1);
        pdf.setTextColor(o.renk.r, o.renk.g, o.renk.b);
        // Harf aralığı PDF'te sonraki yazıya da geçer: durum saklanıp geri alınır
        if (aralik) pdf.saveGraphicsState();
        pdf.text(metin, yaziX, Y(o.y), { ...ortak, renderingMode: 'fill' });
        if (aralik) pdf.restoreGraphicsState();
        if (o.altiCizili && o.olcu && !donuk) {
          const sol = o.x - (o.hiza === 'center' ? o.olcu.genislik / 2 : o.hiza === 'right' ? o.olcu.genislik : 0);
          const y = Y(o.y + o.olcu.taban + o.boy * 0.12);
          pdf.setDrawColor(o.renk.r, o.renk.g, o.renk.b);
          pdf.setLineWidth(o.boy * 0.06 * olcek);
          pdf.setLineCap('butt');
          pdf.setLineDashPattern([], 0);
          saydamlikAyarla(1, o.renk.a);
          pdf.moveTo(X(sol), y);
          pdf.lineTo(X(sol + o.olcu.genislik), y);
          pdf.stroke();
        }
      }
    }
    pdf.restoreGraphicsState();
  });
  return pdf.output('blob');
}
