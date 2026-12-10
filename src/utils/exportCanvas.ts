import { griyeCevir, renkCoz, siyahaCevir, siyahCizimMi, SOLUK_DOLGU, svgdenVektor, vektorPdfOlustur, type VektorSayfa } from './vektorPdf';
import type { SekilGrubu } from '@/math/sekilGruplari';
import { standartCizimUygula } from './standartCizim';
import { parcaXml, wordParcalari, wordSirasi, type WordYerlesimi, type XmlNesnesi } from './wordSekilleri';
import { vektorSvg } from './vektorSvg';
/**
 * Tuvali görsel, PDF ve Word olarak dışa aktarma.
 *
 * Tuval bir SVG olduğu için önce XML'e serileştirilip bir <img>'e yüklenir,
 * sonra <canvas> üzerine çizilerek PNG'ye dönüştürülür. Böylece yazı tipleri,
 * ölçüm etiketleri ve renkler ekrandaki gibi korunur.
 */

/** Dosya adında kullanılamayacak karakterleri temizler. */
function guvenliAd(ad: string): string {
  const temiz = ad.trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '-');
  return temiz === '' ? 'geoeba-cizim' : temiz;
}

/** Saydam SVG'nin ekranda görünen zeminini üst elemanlardan devral. */
/**
 * A4 sayfa görünümü açıksa tuval SVG'si sayfanın ekran dikdörtgenini taşır (data-a4-kirp="x y g y"): dışa aktarım ve
 * yazdırma yalnız o dikdörtgeni verir, sayfa çerçevesi (data-a4-cerceve) çıktıya girmez.
 */
export function a4Kirpimi(svg: SVGSVGElement): { x: number; y: number; w: number; h: number; yatay: boolean } | null {
  const ham = svg.getAttribute('data-a4-kirp');
  if (!ham) return null;
  const [x, y, w, h] = ham.split(/\s+/).map(Number);
  if (![x, y, w, h].every(Number.isFinite) || w < 2 || h < 2) return null;
  return { x, y, w, h, yatay: w > h };
}

export function canvasBackground(svg: SVGSVGElement): string {
  for (let el: Element | null = svg; el; el = el.parentElement) {
    const color = getComputedStyle(el).backgroundColor;
    if (color && color !== 'transparent' && !/rgba\([^)]*,\s*0\s*\)/.test(color)) return color;
  }
  return '#ffffff';
}

/**
 * Siyah çizimde (Word / PDF, "Renksiz") bir öğenin renkleri kopyaya satır içi yazılır: çizgi, nokta ve yazı siyah, soluk
 * dolgu yok, ızgara gri (vektorPdf.siyahaCevir ile aynı kural).
 */
function siyahYaz(oge: SVGElement, cs: CSSStyleDeclaration, hedef: SVGElement) {
  const izgara = !!oge.closest('[data-grid-style]');
  const yazi = /^t(ext|span)$/i.test(oge.tagName);
  const cevir = (deger: string) => (izgara ? griyeCevir(renkCoz(deger)) : siyahaCevir(renkCoz(deger)));
  const yaz = (r: NonNullable<ReturnType<typeof cevir>>) => `rgba(${r.r}, ${r.g}, ${r.b}, ${r.a})`;
  if (cs.fill && cs.fill !== 'none') {
    const r = cevir(cs.fill);
    if (r && yazi) hedef.style.fill = yaz({ ...r, a: 1 });
    else if (r) hedef.style.fill = !izgara && r.r === 0 && r.a * Number(cs.fillOpacity || 1) <= SOLUK_DOLGU ? 'none' : yaz(r);
  }
  if (cs.stroke && cs.stroke !== 'none') {
    const r = cevir(cs.stroke);
    if (r) hedef.style.stroke = yaz(r);
  }
}

/** Bir Blob'u veya veri URL'sini indirir. */
function indir(veri: Blob | string, dosyaAdi: string) {
  const url = typeof veri === 'string' ? veri : URL.createObjectURL(veri);
  const a = document.createElement('a');
  a.href = url;
  a.download = dosyaAdi;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (typeof veri !== 'string') {
    // Tarayıcının indirmeyi başlatmasına zaman tanı
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
}

/**
 * SVG düğümünü, ekrandaki görünümüyle bir PNG veri URL'sine dönüştürür.
 * @param olcek 1 = ekran çözünürlüğü, 2 = iki kat (baskı için daha net)
 */
export async function svgToPngDataUrl(
  svg: SVGSVGElement,
  options: { olcek?: number; arkaPlan?: string } = {}
): Promise<{ dataUrl: string; genislik: number; yukseklik: number }> {
  const rect = svg.getBoundingClientRect();
  const kirp = a4Kirpimi(svg);
  const genislik = Math.max(1, Math.round(kirp ? kirp.w : rect.width));
  const yukseklik = Math.max(1, Math.round(kirp ? kirp.h : rect.height));
  // A4 sayfası baskı çözünürlüğünde (uzun kenar ≈ 3508 piksel, 300 dpi)
  const olcek = options.olcek ?? (kirp ? Math.max(2, 3508 / Math.max(genislik, yukseklik)) : 2);

  // Kopya üzerinde çalış: canlı tuvale dokunmadan boyut ve arka plan eklenir
  const kopya = svg.cloneNode(true) as SVGSVGElement;
  kopya.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  kopya.setAttribute('width', String(genislik));
  kopya.setAttribute('height', String(yukseklik));
  kopya.setAttribute('viewBox', kirp ? `${kirp.x} ${kirp.y} ${kirp.w} ${kirp.h}` : `0 0 ${genislik} ${yukseklik}`);

  // Tailwind sınıflarıyla gelen renkler dışa aktarımda kaybolur; hesaplanmış
  // renkleri satır içi stile kopyalayarak çıktıyı ekrandakine eşitliyoruz.
  const siyah = siyahCizimMi(svg);
  const kaynakOgeler = svg.querySelectorAll<SVGElement>('*');
  const kopyaOgeler = kopya.querySelectorAll<SVGElement>('*');
  for (let i = 0; i < kaynakOgeler.length && i < kopyaOgeler.length; i++) {
    // Süzgeç/gradyan tanımları çizilmez; hesaplanmış stil yazmak tanımı bozar
    if (kaynakOgeler[i].closest('defs')) continue;
    const cs = window.getComputedStyle(kaynakOgeler[i]);
    const hedef = kopyaOgeler[i];
    hedef.style.fill = cs.fill;
    hedef.style.stroke = cs.stroke;
    hedef.style.strokeWidth = cs.strokeWidth;
    hedef.style.fontFamily = cs.fontFamily;
    hedef.style.fontSize = cs.fontSize;
    hedef.style.fontWeight = cs.fontWeight;
    if (cs.opacity !== '1') hedef.style.opacity = cs.opacity;
    if (cs.display === 'none') hedef.style.display = 'none';
    if (siyah) siyahYaz(kaynakOgeler[i], cs, hedef);
  }

  // Açık ölçme aracı (cetvel, açıölçer, gönye, alan modeli) çizimin parçası değil: çıktıya girmesin.
  // Stil kopyalama döngüsünden SONRA silinir; yoksa kaynak/kopya dizinleri kayar.
  kopya.querySelectorAll('[data-olcme-araci]').forEach((el) => el.remove());
  kopya.querySelectorAll('[data-a4-cerceve], [data-kaydirici-dugmesi]').forEach((el) => el.remove());

  const xml = new XMLSerializer().serializeToString(kopya);
  const svgUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Çizim görüntüye dönüştürülemedi.'));
    img.src = svgUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = genislik * olcek;
  canvas.height = yukseklik * olcek;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Tarayıcı 2D çizim bağlamı vermedi.');
  ctx.fillStyle = options.arkaPlan ?? canvasBackground(svg);
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  return { dataUrl: canvas.toDataURL('image/png'), genislik, yukseklik };
}

/**
 * Tuvali, dışa aktarıma hazır BAĞIMSIZ bir SVG dizesine çevirir.
 * Tailwind sınıflarından gelen renkler hesaplanıp satır içi stile yazılır; böylece
 * dosya, uygulamanın CSS'i olmadan da ekrandaki gibi görünür.
 */
export function svgToStandaloneXml(svg: SVGSVGElement): { xml: string; genislik: number; yukseklik: number } {
  const rect = svg.getBoundingClientRect();
  const kirp = a4Kirpimi(svg);
  const genislik = Math.max(1, Math.round(kirp ? kirp.w : rect.width));
  const yukseklik = Math.max(1, Math.round(kirp ? kirp.h : rect.height));

  const kopya = svg.cloneNode(true) as SVGSVGElement;
  kopya.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  kopya.setAttribute('width', String(genislik));
  kopya.setAttribute('height', String(yukseklik));
  kopya.setAttribute('viewBox', kirp ? `${kirp.x} ${kirp.y} ${kirp.w} ${kirp.h}` : `0 0 ${genislik} ${yukseklik}`);

  const kaynak = svg.querySelectorAll<SVGElement>('*');
  const hedefler = kopya.querySelectorAll<SVGElement>('*');
  const griMi = /siyah-beyaz/.test(svg.getAttribute('filter') ?? '');
  const siyah = siyahCizimMi(svg);
  for (let i = 0; i < kaynak.length && i < hedefler.length; i++) {
    // Süzgeç/gradyan tanımları çizilmez; hesaplanmış stil yazmak tanımı bozar
    if (kaynak[i].closest('defs')) continue;
    const cs = window.getComputedStyle(kaynak[i]);
    const h = hedefler[i];
    h.style.fill = cs.fill;
    h.style.stroke = cs.stroke;
    h.style.strokeWidth = cs.strokeWidth;
    h.style.fontFamily = cs.fontFamily;
    h.style.fontSize = cs.fontSize;
    h.style.fontWeight = cs.fontWeight;
    if (cs.opacity !== '1') h.style.opacity = cs.opacity;
    if (cs.display === 'none') h.style.display = 'none';
    // Siyah–beyaz (Renksiz): renkler satır içi siyaha ya da griye çevrilir; Word SVG süzgecini uygulamayabilir
    if (siyah) siyahYaz(kaynak[i], cs, h);
    else if (griMi) {
      const griYaz = (deger: string) => { const r = griyeCevir(renkCoz(deger)); return r ? `rgba(${r.r}, ${r.g}, ${r.b}, ${r.a})` : deger; };
      if (cs.fill && cs.fill !== 'none') h.style.fill = griYaz(cs.fill);
      if (cs.stroke && cs.stroke !== 'none') h.style.stroke = griYaz(cs.stroke);
    }
    // Sınıf adları dışa aktarımda anlamsız; dosyayı da şişirirler
    h.removeAttribute('class');
  }
  kopya.removeAttribute('class');
  if (griMi) kopya.removeAttribute('filter');

  // Açık ölçme aracı çizimin parçası değil (stil döngüsünden sonra silinir: dizinler kaymasın)
  kopya.querySelectorAll('[data-olcme-araci]').forEach((el) => el.remove());
  kopya.querySelectorAll('[data-a4-cerceve], [data-kaydirici-dugmesi]').forEach((el) => el.remove());

  // Yazı ve zemin aynı temadan gelmeli; koyu temanın açık yazılarını beyaza basma.
  const zemin = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  zemin.setAttribute('x', String(kirp ? kirp.x : 0));
  zemin.setAttribute('y', String(kirp ? kirp.y : 0));
  zemin.setAttribute('width', String(genislik));
  zemin.setAttribute('height', String(yukseklik));
  const zeminRengi = canvasBackground(svg);
  const zeminGri = griMi ? griyeCevir(renkCoz(zeminRengi)) : null;
  zemin.setAttribute('fill', zeminGri ? `rgb(${zeminGri.r}, ${zeminGri.g}, ${zeminGri.b})` : zeminRengi);
  kopya.insertBefore(zemin, kopya.firstChild);

  return { xml: new XMLSerializer().serializeToString(kopya), genislik, yukseklik };
}

/** Uygulama kabuğu yerine bağımsız, sayfaya sığan çizimi yazdırır. */
export function printSvg(svg: SVGSVGElement): void {
  const { xml, genislik, yukseklik } = svgToStandaloneXml(svg);
  const kirp = a4Kirpimi(svg);
  const frame = document.createElement('iframe');
  frame.title = 'Çizimi yazdır';
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  if (!doc) { frame.remove(); throw new Error('Yazdırma görünümü açılamadı.'); }
  frame.onload = () => {
    frame.contentWindow?.addEventListener('afterprint', () => frame.remove(), { once: true });
    frame.contentWindow?.focus(); frame.contentWindow?.print();
  };
  doc.open();
  // A4 sayfa görünümünde sayfa kâğıdın tamamıdır (kenar boşluğu sayfanın içindeki güvenli alandadır)
  const sayfaStili = kirp
    ? `@page{size:A4 ${kirp.yatay ? 'landscape' : 'portrait'};margin:0}body{margin:0}svg{display:block;width:100vw;height:100vh;print-color-adjust:exact;-webkit-print-color-adjust:exact}`
    : `@page{size:A4 ${genislik > yukseklik ? 'landscape' : 'portrait'};margin:10mm}body{margin:0}svg{display:block;width:100%;height:auto;max-height:95vh;print-color-adjust:exact;-webkit-print-color-adjust:exact}`;
  doc.write(`<!doctype html><html lang="tr"><head><title>EBA Matematik Çizimi</title><style>${sayfaStili}</style></head><body>${xml}</body></html>`);
  doc.close();
  window.setTimeout(() => frame.remove(), 120_000);
}

/** Yakalanmış sayfaların önizleme küçük resmi (önizleme penceresi): uzun kenarı `uzun` piksel */
export async function kucukResim(png: string, uzun = 360): Promise<string> {
  const img = new Image();
  await new Promise<void>((tamam, hata) => { img.onload = () => tamam(); img.onerror = () => hata(new Error('Önizleme oluşturulamadı.')); img.src = png; });
  const oran = uzun / Math.max(img.width, img.height);
  const tuval = document.createElement('canvas');
  tuval.width = Math.max(1, Math.round(img.width * oran));
  tuval.height = Math.max(1, Math.round(img.height * oran));
  const ctx = tuval.getContext('2d');
  if (!ctx) return png;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, tuval.width, tuval.height);
  return tuval.toDataURL('image/png');
}

/** Çizimi PNG olarak indirir. */
export async function exportPng(svg: SVGSVGElement, baslik = 'geoeba-cizim') {
  const { dataUrl } = await svgToPngDataUrl(svg);
  indir(dataUrl, `${guvenliAd(baslik)}.png`);
}

/** Çizimi SVG olarak indirir (vektörel, sonsuz büyütülebilir). */
export function exportSvg(svg: SVGSVGElement, baslik = 'geoeba-cizim') {
  // Ham kopya yerine BAĞIMSIZ sürüm: Tailwind sınıflarından gelen renkler satır içi
  // stile yazılır. Aksi hâlde dosya uygulamanın CSS'i olmadan açıldığında (tarayıcı,
  // Inkscape, Office) ızgara ve şekil renkleri kayboluyordu.
  const { xml } = svgToStandaloneXml(svg);
  indir(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }), `${guvenliAd(baslik)}.svg`);
}

/** Çizimi tek sayfalık PDF olarak indirir (yatay/dikey otomatik seçilir). */
export async function exportPdf(svg: SVGSVGElement, baslik = 'geoeba-cizim') {
  const kirp = a4Kirpimi(svg);
  const { dataUrl, genislik, yukseklik } = await svgToPngDataUrl(svg, kirp ? {} : { olcek: 2 });
  // jsPDF yalnızca gerektiğinde yüklenir: ilk açılış paketini şişirmez
  const { jsPDF } = await import('jspdf');
  const yatay = kirp ? kirp.yatay : genislik >= yukseklik;
  const pdf = new jsPDF({ orientation: yatay ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });
  if (kirp) {
    // A4 sayfa görünümü: sayfa kâğıdın tamamına basılır, ölçek korunur (1 birim = 1 cm ise kâğıtta da 1 cm)
    pdf.addImage(dataUrl, 'PNG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight(), undefined, 'FAST');
    pdf.save(`${guvenliAd(baslik)}.pdf`);
    return;
  }

  const sayfaG = pdf.internal.pageSize.getWidth();
  const sayfaY = pdf.internal.pageSize.getHeight();
  const kenar = 10;
  const basligaAyrilan = 12;
  const kullanilabilirG = sayfaG - kenar * 2;
  const kullanilabilirY = sayfaY - kenar * 2 - basligaAyrilan;

  // En-boy oranını koruyarak sayfaya sığdır
  const oran = Math.min(kullanilabilirG / genislik, kullanilabilirY / yukseklik);
  const g = genislik * oran;
  const y = yukseklik * oran;

  pdf.setFontSize(13);
  pdf.text(baslik, kenar, kenar + 6);
  // Sıkıştırma AÇIK: sıkıştırmasız gömülen raster tek üçgenlik bir çizimi bile ~18 MB yapıyordu
  // (aynı çizim PNG olarak 190 KB). EBA'ya yüklenebilen, e-postayla gönderilebilen bir dosya gerekir.
  pdf.addImage(dataUrl, 'PNG', kenar + (kullanilabilirG - g) / 2, kenar + basligaAyrilan, g, y, undefined, 'FAST');
  pdf.save(`${guvenliAd(baslik)}.pdf`);
}

/** PNG veri URL'sini ham bayt dizisine çevirir (docx'e gömmek için). */
function dataUrlToBytes(dataUrl: string): Uint8Array {
  const virgul = dataUrl.indexOf(',');
  if (virgul < 0) throw new Error('Görsel verisi okunamadı (geçersiz data URL).');
  const govde = dataUrl.slice(virgul + 1);
  // toDataURL her zaman base64 üretir; yine de yüzde kodlu biçimi de karşılayalım
  if (!/;base64/i.test(dataUrl.slice(0, virgul))) {
    return new TextEncoder().encode(decodeURIComponent(govde));
  }
  const ikili = atob(govde);
  const bytes = new Uint8Array(ikili.length);
  for (let i = 0; i < ikili.length; i++) bytes[i] = ikili.charCodeAt(i);
  return bytes;
}

/** SVG metnini docx'in beklediği bayt dizisine çevirir. */
function xmlToBytes(xml: string): Uint8Array {
  return new TextEncoder().encode(xml);
}

/** Çizimin görünen alanını Word belgesi (.docx) olarak indirir: her şekil ayrı parçadır (a4WordBelgesi). */
export async function exportWord(svg: SVGSVGElement, baslik = 'geoeba-cizim') {
  await a4WordIndir([await gorunenAlaniYakala(svg)], baslik);
}

/* ---------------------------------------------------------------------------------------------------------------
 * A4 ÇOK SAYFA (kullanıcı, 2026-12-01: "Excel'deki gibi … taşan bölüm diğer sayfaya aktarılsa; docx indir dediğimde
 * buna göre sayfalara bölüp indirebilsem"). Sayfalar a4Sayfa.ts a4Sayfalari ile bulunur, WorkspaceMenuBar her sayfayı
 * sırayla ekrana getirip a4SayfasiniYakala ile yakalar; aşağıdakiler yakalanan sayfalardan dosya üretir.
 * ------------------------------------------------------------------------------------------------------------- */

/** Yakalanmış tek A4 sayfa: kâğıdın tamamı PNG olarak ve (Word'de vektör kalsın diye) bağımsız SVG olarak */
export interface A4SayfaGoruntusu {
  png: string;
  svg: string;
  genislik: number;
  yukseklik: number;
  yatay: boolean;
  /** Vektör PDF için ilkeller (vektorPdf.ts) */
  vektor?: VektorSayfa;
  /** true: A4 sayfası (kâğıdın tamamı); false: görünen alan (belgeye kenar boşluklu sığdırılır) */
  tamSayfa?: boolean;
}

/**
 * Tuvalin şu an gösterdiği A4 sayfasını yakalar (svg data-a4-kirp); A4 görünümü kapalıysa null. Çizgiler soru kâğıdındaki
 * kalınlıktadır (standartCizim.ts): PNG, SVG ve vektör aynı anda (eşzamanlı) okunur, tuval hemen eski hâline döner.
 */
export async function a4SayfasiniYakala(svg: SVGSVGElement): Promise<A4SayfaGoruntusu | null> {
  const kirp = a4Kirpimi(svg);
  if (!kirp) return null;
  const geriAl = standartCizimUygula(svg);
  let png: ReturnType<typeof svgToPngDataUrl>, xml: string, vektor: VektorSayfa;
  try {
    // svgToPngDataUrl ilk beklemesinden önce SVG'yi kopyalar: geri alma onu etkilemez. Zemin de şimdi okunur.
    const zemin = canvasBackground(svg);
    png = svgToPngDataUrl(svg, { arkaPlan: zemin });
    xml = svgToStandaloneXml(svg).xml;
    vektor = svgdenVektor(svg, { x: kirp.x, y: kirp.y, w: kirp.w, h: kirp.h }, zemin);
  } finally {
    geriAl();
  }
  const { dataUrl, genislik, yukseklik } = await png;
  return { png: dataUrl, svg: xml, genislik, yukseklik, yatay: kirp.yatay, vektor, tamSayfa: true };
}

/**
 * A4 düzeni kapalıyken tuvalin görünen alanı tek sayfa olarak (SVG / PNG önizlemesi). Belge çiziminde (önizleme, svg
 * data-belge) çizgiler A4 sayfasındaki gibi soru kâğıdı kalınlığına iner; PNG 300 dpi'dir (1 px = 1/96 inç).
 */
export async function gorunenAlaniYakala(svg: SVGSVGElement): Promise<A4SayfaGoruntusu> {
  const geriAl = svg.hasAttribute('data-belge') ? standartCizimUygula(svg) : () => {};
  let png: ReturnType<typeof svgToPngDataUrl>, xml: string, vektor: VektorSayfa;
  try {
    // svgToPngDataUrl ilk beklemesinden önce SVG'yi kopyalar: geri alma onu etkilemez
    const zemin = canvasBackground(svg);
    png = svgToPngDataUrl(svg, { olcek: 300 / 96, arkaPlan: zemin });
    const bagimsiz = svgToStandaloneXml(svg);
    xml = bagimsiz.xml;
    vektor = svgdenVektor(svg, { x: 0, y: 0, w: bagimsiz.genislik, h: bagimsiz.yukseklik }, zemin);
  } finally {
    geriAl();
  }
  const { dataUrl, genislik, yukseklik } = await png;
  return { png: dataUrl, svg: xml, genislik, yukseklik, yatay: genislik >= yukseklik, vektor, tamSayfa: false };
}

/** Vektör PDF: A4 sayfaları kâğıdın tamamına, görünen alan kenar boşluklu sığdırılır; şekiller ve yazılar vektördür */
export async function vektorPdfIndir(sayfalar: readonly A4SayfaGoruntusu[], baslik = 'geoeba-cizim') {
  const vektorler = sayfalar.map((s) => s.vektor).filter((v): v is VektorSayfa => !!v);
  if (!vektorler.length) return;
  const blob = await vektorPdfOlustur(vektorler, { tamSayfa: sayfalar[0].tamSayfa !== false, yatay: sayfalar[0].yatay });
  indir(blob, `${guvenliAd(baslik)}.pdf`);
}

const sayfaAdi = (baslik: string, i: number, n: number) => (n > 1 ? `${guvenliAd(baslik)}-sayfa-${i + 1}` : guvenliAd(baslik));

/** Her sayfa ayrı PNG (tek sayfada tek dosya). Tarayıcı birden çok indirme için bir kez izin isteyebilir. */
export async function a4PngIndir(sayfalar: readonly A4SayfaGoruntusu[], baslik = 'geoeba-cizim') {
  for (let i = 0; i < sayfalar.length; i++) {
    indir(sayfalar[i].png, `${sayfaAdi(baslik, i, sayfalar.length)}.png`);
    if (i < sayfalar.length - 1) await new Promise((r) => setTimeout(r, 350));
  }
}

/**
 * İndirilecek SVG dosyası: vektörü olan sayfa Word / PDF'in ilkellerinden yazılır (vektorSvg.ts: görünmez yakalayıcılar yok,
 * renkler Illustrator'ın okuduğu biçimde, ölçü milimetre; A4 sayfası 210 × 297 mm). Vektörü olmayan sayfa eski kopyadır.
 */
export function sayfaSvgDosyasi(s: A4SayfaGoruntusu, gruplar?: ReadonlyMap<string, SekilGrubu>, baslik?: string): string {
  if (!s.vektor) return s.svg;
  const kagit = s.tamSayfa === false ? undefined : s.yatay ? { en: 297, boy: 210 } : { en: 210, boy: 297 };
  return vektorSvg(s.vektor, { gruplar, kagit, baslik });
}

/** Her sayfa ayrı bağımsız SVG (vektör) */
export async function a4SvgIndir(sayfalar: readonly A4SayfaGoruntusu[], baslik = 'geoeba-cizim', gruplar?: ReadonlyMap<string, SekilGrubu>) {
  for (let i = 0; i < sayfalar.length; i++) {
    indir(new Blob([sayfaSvgDosyasi(sayfalar[i], gruplar, baslik)], { type: 'image/svg+xml;charset=utf-8' }), `${sayfaAdi(baslik, i, sayfalar.length)}.svg`);
    if (i < sayfalar.length - 1) await new Promise((r) => setTimeout(r, 350));
  }
}

/** Sayfaları tek PDF'e koyar: her sayfa kâğıdın tamamı, ölçek korunur (1 birim = 1 cm ise kâğıtta da 1 cm) */
export async function a4PdfIndir(sayfalar: readonly A4SayfaGoruntusu[], baslik = 'geoeba-cizim') {
  if (!sayfalar.length) return;
  const { jsPDF } = await import('jspdf');
  const yon = sayfalar[0].yatay ? 'landscape' : 'portrait';
  const pdf = new jsPDF({ orientation: yon, unit: 'mm', format: 'a4' });
  sayfalar.forEach((s, i) => {
    if (i > 0) pdf.addPage('a4', yon);
    pdf.addImage(s.png, 'PNG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight(), undefined, 'FAST');
  });
  pdf.save(`${guvenliAd(baslik)}.pdf`);
}

/** A4 kâğıdı twip (1/1440 inç) ve 96 dpi piksel olarak (docx ImageRun boyutu pikseldir) */
const A4_TWIP = { kisa: 11906, uzun: 16838 } as const;
const A4_PIKSEL = { kisa: 793, uzun: 1122 } as const;

/** Kâğıdın eni ve boyu, EMU (210 × 297 mm) */
const A4_EMU = { kisa: 7560000, uzun: 10692000 } as const;
/** Görünen alanda kenar boşluğu: 1 cm */
const KENAR_EMU = 360000;

/** Çizimin kâğıttaki yeri: A4 sayfası kâğıdın tamamıdır, görünen alan kenar boşluklu sayfaya ortalanarak sığar */
function wordYerlesimi(vektor: VektorSayfa, yatay: boolean, tamSayfa: boolean): WordYerlesimi {
  const W = yatay ? A4_EMU.uzun : A4_EMU.kisa, H = yatay ? A4_EMU.kisa : A4_EMU.uzun;
  const kenar = tamSayfa ? 0 : KENAR_EMU;
  const olcek = Math.min((W - 2 * kenar) / vektor.genislik, (H - 2 * kenar) / vektor.yukseklik);
  return { olcek, ox: tamSayfa ? 0 : (W - vektor.genislik * olcek) / 2, oy: tamSayfa ? 0 : (H - vektor.yukseklik * olcek) / 2 };
}

/** Word'ün tanıdığı görsel: PNG, JPEG ve GIF olduğu gibi, WebP PNG'ye çevrilerek */
async function wordGorseli(veri: string, bicim: string): Promise<{ type: 'png' | 'jpg' | 'gif'; data: Uint8Array }> {
  if (bicim === 'PNG' || bicim === 'JPEG' || bicim === 'GIF') return { type: bicim === 'JPEG' ? 'jpg' : bicim === 'PNG' ? 'png' : 'gif', data: dataUrlToBytes(veri) };
  const resim = new Image();
  resim.src = veri;
  await resim.decode();
  const tuval = document.createElement('canvas');
  tuval.width = resim.naturalWidth; tuval.height = resim.naturalHeight;
  tuval.getContext('2d')?.drawImage(resim, 0, 0);
  return { type: 'png', data: dataUrlToBytes(tuval.toDataURL('image/png')) };
}

/**
 * Sayfaları Word belgesine yazar; her sayfa ayrı Word sayfasıdır. Her şekil, etiket ve nokta ayrı bir Word şeklidir
 * (wordSekilleri.ts): tek tek seçilir, rengi değişir; aynı gruptakiler (`gruplar`, sekilGruplari) birlikte taşınır.
 * Vektörü olmayan sayfa tek görsel olarak eklenir.
 */
export async function a4WordBelgesi(sayfalar: readonly A4SayfaGoruntusu[], gruplar?: ReadonlyMap<string, SekilGrubu>): Promise<Blob> {
  const {
    Document, Packer, Paragraph, ImageRun, PageOrientation, AlignmentType, XmlComponent,
    HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom, TextWrappingType,
  } = await import('docx');
  const yatay = sayfalar[0]?.yatay ?? false;
  // A4 sayfası kâğıdın tamamıdır (kenar boşluğu 0); görünen alan 1 cm kenar boşluklu sayfaya oranı korunarak sığar
  const tamSayfa = sayfalar[0]?.tamSayfa !== false;
  // Şekiller kâğıda göre konumlanır: kenar boşluğu çizimi etkilemez, belgeye yazı yazmak için olağan boşluk bırakılır
  const sekilli = sayfalar.every((s) => !!s.vektor);
  const kenarTwip = sekilli ? 1134 : tamSayfa ? 0 : 567;
  const kenarPx = tamSayfa ? 0 : 38;
  const sayfaG = yatay ? A4_PIKSEL.uzun : A4_PIKSEL.kisa;
  const sayfaY = yatay ? A4_PIKSEL.kisa : A4_PIKSEL.uzun;
  const boyut = (s: A4SayfaGoruntusu) => {
    if (tamSayfa) return { g: sayfaG, y: sayfaY - 2 }; // 2 px kısa: tam boyda Word araya boş sayfa koyuyordu
    const kullanG = sayfaG - 2 * kenarPx, kullanY = sayfaY - 2 * kenarPx - 4;
    const oran = Math.min(kullanG / s.genislik, kullanY / s.yukseklik);
    return { g: Math.round(s.genislik * oran), y: Math.round(s.yukseklik * oran) };
  };

  type Calistir = InstanceType<typeof ImageRun>;
  type Baglam = Parameters<Calistir['prepForXml']>[0];
  /** Hazır XML'i paragrafa olduğu gibi koyan docx bileşeni; `resim` çizimini `yedek` dizisine yazar */
  class HazirXml extends XmlComponent {
    constructor(private readonly nesne: XmlNesnesi, private readonly yedek: XmlNesnesi[], private readonly resim: Calistir | null) { super('w:r'); }
    prepForXml(baglam: Baglam) {
      if (this.resim && !this.yedek.length) {
        const cizim = (this.resim.prepForXml(baglam)?.['w:r'] as XmlNesnesi[] | undefined)?.find((c) => 'w:drawing' in c);
        if (cizim) this.yedek.push(cizim);
      }
      return this.nesne;
    }
  }
  let sonKimlik = 1000;
  const yeniKimlik = () => ++sonKimlik;
  /** Kâğıda göre konumlanmış görsel (kutu px, yerleşim EMU/px) */
  const yuzenGorsel = (g: { type: 'png' | 'jpg' | 'gif'; data: Uint8Array }, k: { x: number; y: number; w: number; h: number }, yer: WordYerlesimi, ad: string) =>
    new ImageRun({
      ...g,
      transformation: { width: (k.w * yer.olcek) / 9525, height: (k.h * yer.olcek) / 9525 },
      altText: { name: ad, title: ad, description: ad },
      floating: {
        horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: Math.round(yer.ox + k.x * yer.olcek) },
        verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: Math.round(yer.oy + k.y * yer.olcek) },
        wrap: { type: TextWrappingType.NONE }, allowOverlap: true, zIndex: wordSirasi(yeniKimlik()),
      },
    });
  const sekiller = async (s: A4SayfaGoruntusu, vektor: VektorSayfa): Promise<Calistir[]> => {
    const yer = wordYerlesimi(vektor, yatay, tamSayfa);
    // Word şekillerini tanımayan görüntüleyici (telefon önizlemesi, Office 2007) sayfanın resmini gösterir
    let sayfaResmi: Calistir | null = yuzenGorsel({ type: 'png', data: dataUrlToBytes(s.png) }, { x: 0, y: 0, w: vektor.genislik, h: vektor.yukseklik }, yer, 'Sayfa');
    const sonuc: Calistir[] = [];
    for (const p of wordParcalari(vektor, gruplar)) {
      const o = p.ogeler[0];
      if (o?.tur === 'resim') { sonuc.push(yuzenGorsel(await wordGorseli(o.veri, o.bicim), o, yer, p.ad)); continue; }
      const yedek: XmlNesnesi[] = [];
      const xml = parcaXml(p, yer, yeniKimlik, yedek);
      if (!xml) continue;
      sonuc.push(new HazirXml(xml, yedek, sayfaResmi) as unknown as Calistir);
      sayfaResmi = null;
    }
    return sonuc;
  };

  const paragraflar = await Promise.all(sayfalar.map(async (s, i) => {
    if (s.vektor) {
      return new Paragraph({
        pageBreakBefore: i > 0,
        spacing: { before: 0, after: 0 },
        children: await sekiller(s, s.vektor),
      });
    }
    const { g, y } = boyut(s);
    return new Paragraph({
      pageBreakBefore: i > 0,
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 0, line: 240 },
      children: [
        new ImageRun({
          type: 'svg',
          data: xmlToBytes(s.svg),
          transformation: { width: g, height: y },
          fallback: { type: 'png', data: dataUrlToBytes(s.png) },
        }),
      ],
    });
  }));
  const belge = new Document({
    compatabilityModeVersion: 15,
    sections: [
      {
        properties: {
          page: {
            // docx yatayda en ve boyu kendisi çevirir: dikey ölçüler verilir
            size: { width: A4_TWIP.kisa, height: A4_TWIP.uzun, orientation: yatay ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT },
            margin: { top: kenarTwip, right: kenarTwip, bottom: kenarTwip, left: kenarTwip, header: 0, footer: 0, gutter: 0 },
          },
        },
        children: paragraflar,
      },
    ],
  });
  return Packer.toBlob(belge);
}

export async function a4WordIndir(sayfalar: readonly A4SayfaGoruntusu[], baslik = 'geoeba-cizim', gruplar?: ReadonlyMap<string, SekilGrubu>) {
  if (!sayfalar.length) return;
  indir(await a4WordBelgesi(sayfalar, gruplar), `${guvenliAd(baslik)}.docx`);
}

/** Yazdırma: her sayfa kâğıdın tamamı, sayfa sonlarıyla */
export function a4Yazdir(sayfalar: readonly A4SayfaGoruntusu[]): void {
  if (!sayfalar.length) return;
  const yon = sayfalar[0].yatay ? 'landscape' : 'portrait';
  const frame = document.createElement('iframe');
  frame.title = 'Çizimi yazdır';
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  if (!doc) { frame.remove(); throw new Error('Yazdırma görünümü açılamadı.'); }
  frame.onload = () => {
    frame.contentWindow?.addEventListener('afterprint', () => frame.remove(), { once: true });
    frame.contentWindow?.focus(); frame.contentWindow?.print();
  };
  doc.open();
  const govde = sayfalar.map((s) => `<img src="${s.png}" alt="">`).join('');
  doc.write(`<!doctype html><html lang="tr"><head><title>EBA Matematik Çizimi</title><style>@page{size:A4 ${yon};margin:0}html,body{margin:0}img{display:block;width:100vw;height:100vh;object-fit:fill;page-break-after:always;break-after:page;print-color-adjust:exact;-webkit-print-color-adjust:exact}img:last-child{page-break-after:auto;break-after:auto}</style></head><body>${govde}</body></html>`);
  doc.close();
  window.setTimeout(() => frame.remove(), 120_000);
}
