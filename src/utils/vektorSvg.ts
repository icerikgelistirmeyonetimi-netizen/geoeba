/**
 * VEKTÖR SVG (kullanıcı, 10 Aralık 2026: "svg indir de girdler görünüyor ve illustratorda açtığımda noktalar büyük
 * görünüyor … svg png için de ön izleme açılmalı").
 *
 * İndirilen SVG, Word ve PDF'in kullandığı vektör ilkellerinden (vektorPdf.svgdenVektor) yazılır; canlı tuvalin kopyası
 * değildir. Eski kopyada iki sorun vardı:
 *  - Tuvalde her noktanın çevresinde 18 px'lik görünmez bir yakalayıcı daire vardır (parmakla seçilsin diye). Kopyada
 *    dolgusu `rgba(0, 0, 0, 0)` olarak yazılıyordu; tarayıcı bunu saydam çizer ama Illustrator rgba() okumaz, dolguyu
 *    siyah sayar: her nokta 36 px'lik siyah bir daire olur.
 *  - Ekran ölçüsü kalıyordu (2–3 px çizgi, 6 px beyaz çerçeveli nokta, açık ızgara) ve genişlik birimsizdi: Illustrator
 *    1 px'i 1 punto sayar, çizim üçte bir büyük açılır.
 *
 * Burada yalnız görünen şekiller yazılır; renk #rrggbb ile ayrı saydamlık (fill-opacity, stroke-opacity) olarak verilir;
 * genişlik ve yükseklik milimetredir (1 px = 1/96 inç: belge 96 dpi kâğıt ölçüsündedir, A4 sayfası 210 × 297 mm). Sayfanın
 * dışına taşan çizgiler kırpılır. Bir şekil; noktaları, adları ve ölçüleriyle bir gruptur (sekilGruplari, Word'deki gibi).
 * Beyaz zemin yazılmaz (kâğıt beyazdır; Word'de de zemin şekli yoktur): Illustrator'da çizimin altında seçimi engelleyen bir
 * dikdörtgen kalmaz. Yazı tipi Arial'dır (Word'deki gibi): her bilgisayarda vardır, "eksik yazı tipi" uyarısı çıkmaz.
 */
import type { SekilGrubu } from '@/math/sekilGruplari';
import type { Renk, VektorOge, VektorSayfa, YolKomutu } from './vektorPdf';
import { yolKirp } from './wordSekilleri';

type YolOgesi = Extract<VektorOge, { tur: 'yol' }>;
type YaziOgesi = Extract<VektorOge, { tur: 'yazi' }>;

/** 96 dpi: bir pikselin milimetresi */
export const PX_MM = 25.4 / 96;
const YAZI_TIPI = 'Arial, Helvetica, sans-serif';

export interface VektorSvgSecenegi {
  /** Aynı gruptaki nesneler tek SVG grubunda toplanır (sekilGruplari); yoksa her nesne kendi grubudur */
  gruplar?: ReadonlyMap<string, SekilGrubu>;
  /** Kâğıdın milimetre ölçüsü (A4 sayfası 210 × 297); verilmezse 96 dpi'den hesaplanır */
  kagit?: { en: number; boy: number };
  baslik?: string;
}

const sayi = (n: number) => {
  const v = Math.round(n * 100) / 100;
  return Object.is(v, -0) ? '0' : String(v);
};
const iki = (n: number) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0');
const onaltilik = (r: Renk) => `#${iki(r.r)}${iki(r.g)}${iki(r.b)}`;
const kacis = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Öznitelik dizisi: boş (undefined / null) olanlar yazılmaz */
function oz(ozler: Record<string, string | number | null | undefined>): string {
  return Object.entries(ozler)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => ` ${k}="${kacis(typeof v === 'number' ? sayi(v) : String(v))}"`)
    .join('');
}

/** Saydamlık yalnız tam opak değilse yazılır */
const saydamlik = (a: number) => (a < 0.995 ? sayi(Math.max(0, a)) : undefined);

function yolVerisi(yol: readonly YolKomutu[]): string {
  return yol.map((k) => (k.op === 'Z' ? 'Z' : k.op + k.p.map(sayi).join(' '))).join('');
}

function boyaOzleri(o: YolOgesi) {
  return {
    fill: o.dolgu ? onaltilik(o.dolgu) : 'none',
    'fill-opacity': o.dolgu ? saydamlik(o.dolgu.a) : undefined,
    'fill-rule': o.dolgu && o.ciftTek ? 'evenodd' : undefined,
    stroke: o.cizgi ? onaltilik(o.cizgi) : undefined,
    'stroke-opacity': o.cizgi ? saydamlik(o.cizgi.a) : undefined,
    'stroke-width': o.cizgi ? o.kalinlik : undefined,
    'stroke-linecap': o.cizgi && o.uc !== 'butt' ? o.uc : undefined,
    'stroke-linejoin': o.cizgi && o.birlesim !== 'miter' ? o.birlesim : undefined,
    'stroke-dasharray': o.cizgi && o.kesik ? o.kesik.map(sayi).join(' ') : undefined,
  };
}

function yolSvg(o: YolOgesi): string {
  const boya = boyaOzleri(o);
  const e = o.elips;
  if (e) {
    return Math.abs(e.rx - e.ry) < 1e-6
      ? `<circle${oz({ cx: e.cx, cy: e.cy, r: e.rx, ...boya })}/>`
      : `<ellipse${oz({ cx: e.cx, cy: e.cy, rx: e.rx, ry: e.ry, ...boya })}/>`;
  }
  const [a, b] = o.yol;
  if (o.yol.length === 2 && a.op === 'M' && b.op === 'L' && !o.dolgu) {
    return `<line${oz({ x1: a.p[0], y1: a.p[1], x2: b.p[0], y2: b.p[1], ...boya })}/>`;
  }
  return `<path${oz({ d: yolVerisi(o.yol), ...boya })}/>`;
}

/** Yazının alfabetik taban çizgisine uzaklığı (px, yazının altına doğru); Word'deki hesapla aynı */
function tabanKaymasi(o: YaziOgesi): number {
  return o.olcu?.taban
    ?? (o.taban === 'middle' ? 0.34 : o.taban === 'hanging' || o.taban === 'top' ? 0.8 : o.taban === 'bottom' ? -0.21 : 0) * o.boy;
}

/** Yazı: hale varsa önce hale, sonra yazının kendisi (iki öğe) */
function yaziSvg(o: YaziOgesi): string[] {
  // Taban çizgisi doğrudan verilir: Illustrator dominant-baseline okumaz
  const t = (-o.aci * Math.PI) / 180;
  const kayma = tabanKaymasi(o);
  const x = o.x - Math.sin(t) * kayma, y = o.y + Math.cos(t) * kayma;
  const ortak = {
    x, y,
    'font-family': YAZI_TIPI,
    'font-size': o.boy,
    'font-weight': o.kalin ? 'bold' : undefined,
    'font-style': o.egik ? 'italic' : undefined,
    'text-anchor': o.hiza === 'center' ? 'middle' : o.hiza === 'right' ? 'end' : undefined,
    'text-decoration': o.altiCizili ? 'underline' : undefined,
    transform: Math.abs(o.aci) > 0.01 ? `rotate(${sayi(-o.aci)} ${sayi(x)} ${sayi(y)})` : undefined,
  };
  let govde = kacis(o.metin);
  if (o.kosumlar?.length) {
    let onceki = 0;
    govde = o.kosumlar.map((k) => {
      const dy = k.kayma - onceki;
      onceki = k.kayma;
      return `<tspan${oz({
        dy: Math.abs(dy) > 1e-3 ? dy : undefined,
        'font-size': Math.abs(k.boy - o.boy) > 1e-3 ? k.boy : undefined,
        'font-weight': k.kalin !== o.kalin ? (k.kalin ? 'bold' : 'normal') : undefined,
        fill: onaltilik(k.renk) !== onaltilik(o.renk) ? onaltilik(k.renk) : undefined,
      })}>${kacis(k.metin)}</tspan>`;
    }).join('');
  }
  // Hale (çizginin üstündeki yazının beyaz kenarı) ayrı bir yazıdır: Illustrator paint-order okumaz, kenarı harflerin
  // üstüne çizerdi
  const yazi = `<text${oz({ ...ortak, fill: onaltilik(o.renk), 'fill-opacity': saydamlik(o.renk.a) })}>${govde}</text>`;
  if (!o.hale) return [yazi];
  return [`<text${oz({ ...ortak, fill: 'none', stroke: onaltilik(o.hale.renk), 'stroke-opacity': saydamlik(o.hale.renk.a), 'stroke-width': o.hale.kalinlik, 'stroke-linejoin': 'round' })}>${govde}</text>`, yazi];
}

function resimSvg(o: Extract<VektorOge, { tur: 'resim' }>): string {
  return `<image${oz({ x: o.x, y: o.y, width: o.w, height: o.h, preserveAspectRatio: 'none', opacity: saydamlik(o.saydamlik) })} href="${kacis(o.veri)}" xlink:href="${kacis(o.veri)}"/>`;
}

/** Parçanın Illustrator katmanlarında görünen adı */
function parcaAdi(anahtar: string, ogeler: readonly VektorOge[]): string {
  if (anahtar === 'izgara') return 'Izgara';
  if (anahtar === 'eksenler') return 'Eksenler';
  const yazi = ogeler.filter((o): o is YaziOgesi => o.tur === 'yazi').map((o) => o.metin).join(' ').replace(/\s+/g, ' ').trim();
  if (yazi) return yazi.slice(0, 60);
  const o = ogeler[0];
  if (o?.tur === 'resim') return 'Görsel';
  if (ogeler.length === 1 && o?.tur === 'yol') {
    if (o.elips) return o.elips.rx < 8 ? 'Nokta' : 'Çember';
    if (o.yol.length === 2 && !o.dolgu) return 'Çizgi';
  }
  return 'Şekil';
}

const ASCII: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', Ç: 'C', Ğ: 'G', İ: 'I', Ö: 'O', Ş: 'S', Ü: 'U' };

/**
 * Sayfanın vektör ilkellerinden bağımsız bir SVG dosyası yazar. Koordinatlar sayfa pikselidir (viewBox); dosyanın genişliği ve
 * yüksekliği milimetredir.
 */
export function vektorSvg(sayfa: VektorSayfa, secenek: VektorSvgSecenegi = {}): string {
  const W = sayfa.genislik, H = sayfa.yukseklik;
  const kimlikler = new Set<string>();
  const kimlik = (ad: string) => {
    const kok = [...ad].map((c) => ASCII[c] ?? c).join('').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase().slice(0, 32) || 'parca';
    let k = /^[a-z]/.test(kok) ? kok : `p-${kok}`;
    for (let i = 2; kimlikler.has(k); i++) k = `${kok}-${i}`;
    kimlikler.add(k);
    return k;
  };

  // Parçalar (çizim sırasıyla) ve sahipleri: Word'deki gibi
  const parcalar = new Map<string, { ogeler: VektorOge[]; svg: string[] }>();
  const sahipler = new Map<string, string>();
  sayfa.ogeler.forEach((o, i) => {
    const anahtar = o.parca ?? `oge-${i}`;
    let p = parcalar.get(anahtar);
    if (!p) parcalar.set(anahtar, (p = { ogeler: [], svg: [] }));
    if (o.nesne) sahipler.set(anahtar, o.nesne);
    if (o.tur === 'yol') {
      for (const k of yolKirp(o, W, H)) { p.ogeler.push(k); p.svg.push(yolSvg(k)); }
    } else if (o.tur === 'resim') {
      p.ogeler.push(o); p.svg.push(resimSvg(o));
    } else if (o.x > -o.boy && o.y > -o.boy && o.x < W + o.boy && o.y < H + o.boy && o.metin.trim()) {
      p.ogeler.push(o); p.svg.push(...yaziSvg(o));
    }
  });

  const parcaSvg = (anahtar: string, p: { ogeler: VektorOge[]; svg: string[] }, girinti: string) => {
    const ad = parcaAdi(anahtar, p.ogeler);
    // Tek öğeli parça grup olmadan yazılır: Illustrator'da her nokta, çizgi ve yazı doğrudan seçilir
    if (p.svg.length === 1) return `${girinti}${p.svg[0].replace(/^<(\w+)/, `<$1 id="${kimlik(ad)}" data-name="${kacis(ad)}"`)}`;
    return `${girinti}<g${oz({ id: kimlik(ad), 'data-name': ad })}>${p.svg.join('')}</g>`;
  };

  // Grup: aynı sekil grubundaki (yoksa aynı nesnenin) parçaları, ilk parçanın yerinde
  type Kalem = { tur: 'parca'; anahtar: string } | { tur: 'grup'; ad: string; anahtarlar: string[] };
  const kalemler: Kalem[] = [];
  const gruplar = new Map<string, Extract<Kalem, { tur: 'grup' }>>();
  for (const [anahtar, p] of Array.from(parcalar)) {
    if (!p.svg.length) continue;
    const sahip = sahipler.get(anahtar);
    const grup = sahip ? secenek.gruplar?.get(sahip) ?? { anahtar: sahip, ad: '' } : null;
    if (!grup) { kalemler.push({ tur: 'parca', anahtar }); continue; }
    const eldeki = gruplar.get(grup.anahtar);
    if (eldeki) { eldeki.anahtarlar.push(anahtar); continue; }
    const yeni = { tur: 'grup' as const, ad: grup.ad, anahtarlar: [anahtar] };
    gruplar.set(grup.anahtar, yeni);
    kalemler.push(yeni);
  }

  const govde: string[] = [];
  const z = sayfa.zemin;
  if (z && Math.min(z.r, z.g, z.b) < 250) {
    govde.push(`  <rect${oz({ id: kimlik('zemin'), 'data-name': 'Zemin', x: 0, y: 0, width: W, height: H, fill: onaltilik(z) })}/>`);
  }
  for (const k of kalemler) {
    if (k.tur === 'parca') { govde.push(parcaSvg(k.anahtar, parcalar.get(k.anahtar)!, '  ')); continue; }
    if (k.anahtarlar.length === 1) { govde.push(parcaSvg(k.anahtarlar[0], parcalar.get(k.anahtarlar[0])!, '  ')); continue; }
    const ad = k.ad || parcaAdi(k.anahtarlar[0], parcalar.get(k.anahtarlar[0])!.ogeler);
    govde.push(`  <g${oz({ id: kimlik(ad), 'data-name': ad })}>`);
    k.anahtarlar.forEach((a) => govde.push(parcaSvg(a, parcalar.get(a)!, '    ')));
    govde.push('  </g>');
  }

  const en = secenek.kagit?.en ?? W * PX_MM;
  const boy = secenek.kagit?.boy ?? H * PX_MM;
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1"${oz({ width: `${sayi(en)}mm`, height: `${sayi(boy)}mm`, viewBox: `0 0 ${sayi(W)} ${sayi(H)}` })}>`,
    `  <title>${kacis(secenek.baslik ?? 'EBA Matematik Çizimi')}</title>`,
    ...govde,
    '</svg>',
    '',
  ].join('\n');
}
