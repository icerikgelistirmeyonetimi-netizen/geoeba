/**
 * STANDART GEOMETRİK ÇİZİM (kullanıcı, 7 Aralık 2026: "bir matematik geometri sorusunda çizim nasıl kalınlıkta olmalıysa …
 * öyle görünmeli"). Tuvalin çizgileri ekranda parmakla seçilecek kadar kalındır (2–3 px). Belge 96 dpi kâğıt ölçüsünde
 * çizilir (a4Sayfa.belgeSayfasiGorunumu); yakalama anında çizgiler soru kâğıdındaki kalınlığa iner: şekil 1–1,5 px
 * (yaklaşık 1 punto), ızgara kılcal. Oran korunur: kullanıcının kalın seçtiği çizgi yine ötekilerden kalındır.
 * Yazılara, kesir çizgilerine ve geniş boyalara (8 px üstü) dokunulmaz. Noktalar katmanda küçülür (noktaBelgeYaricapi).
 */

const SEKIL_ORANI = 0.5;
const IZGARA_ORANI = 0.6;
/** Bundan kalın çizgi bir şeklin kenarı değil boyadır (kesir şeridi, kalın kalem): olduğu gibi kalır */
const BOYA_SINIRI = 8;
const EN_INCE = 0.4;

/** Ekrandaki çizgi kalınlığının belgedeki karşılığı (px, 96 dpi) */
export function standartKalinlik(ekran: number, izgara = false): number {
  if (!(ekran > 0) || ekran > BOYA_SINIRI) return ekran;
  return Number(Math.max(EN_INCE, ekran * (izgara ? IZGARA_ORANI : SEKIL_ORANI)).toFixed(2));
}

/** Canlı SVG'nin çizgilerini standart kalınlığa indirir; dönen işlev eski hâline getirir. Yakalama aynı kare içinde yapılır. */
export function standartCizimUygula(svg: SVGSVGElement): () => void {
  const degisecek: { el: SVGElement; kalinlik: number }[] = [];
  svg.querySelectorAll<SVGElement>('line, path, polyline, polygon, rect, circle, ellipse').forEach((el) => {
    if (el.closest('defs, [data-yazim], [data-a4-cerceve]')) return;
    const cs = window.getComputedStyle(el);
    if (!cs.stroke || cs.stroke === 'none') return;
    const kalinlik = parseFloat(cs.strokeWidth);
    const yeni = standartKalinlik(kalinlik, !!el.closest('.grid-lines'));
    if (yeni !== kalinlik && Number.isFinite(yeni)) degisecek.push({ el, kalinlik: yeni });
  });
  const eski = degisecek.map(({ el, kalinlik }) => {
    const onceki = el.style.strokeWidth;
    el.style.strokeWidth = `${kalinlik}px`;
    return { el, onceki };
  });
  const gizlenen = ortulenEksenSayilari(svg);
  gizlenen.forEach((el) => { el.style.display = 'none'; });
  return () => {
    eski.forEach(({ el, onceki }) => { el.style.strokeWidth = onceki; });
    gizlenen.forEach((el) => { el.style.display = ''; });
  };
}

/**
 * Nesnelerin yazılarıyla (nokta adı, uzunluk, açı …) üst üste gelen eksen sayıları: kâğıtta nesnenin yazısı kalır, sayı
 * basılmaz ("0" ile orijindeki A, "3" ile eksenin altındaki "6 br").
 */
function ortulenEksenSayilari(svg: SVGSVGElement): SVGElement[] {
  const sayilar = [...svg.querySelectorAll<SVGElement>('[data-belge-eksenleri] text')];
  if (!sayilar.length) return [];
  const yazilar = [...svg.querySelectorAll('[data-object-id] text, [data-measurement] text, [data-konik-denklemi] text')]
    .map((el) => el.getBoundingClientRect())
    .filter((k) => k.width > 0 && k.height > 0);
  return sayilar.filter((el) => {
    const k = el.getBoundingClientRect();
    return yazilar.some((y) => k.left < y.right && y.left < k.right && k.top < y.bottom && y.top < k.bottom);
  });
}
