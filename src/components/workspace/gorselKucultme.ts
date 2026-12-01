/**
 * Tuvale eklenen görselin (dosya seçici ya da Ctrl+V) küçültülmesi.
 *
 * Görsel çizimin içinde DataURL olarak saklanır: tarayıcı kaydı, .geoeba dosyası ve adres çubuğundaki paylaşım
 * bağlantısı (math/cizimPaylasimi.ts; kullanıcı isteği, Aralık 2026: "url kopyalayıp gönderdiğimde çizim aynen başka
 * bilgisayarda açılsın") onu taşır. Telefon fotoğrafı ya da ekran görüntüsü birkaç MB olabildiği için bağlantı tarayıcı
 * sınırını aşıyor, adres güncellenmiyordu. Görsel en uzun kenarı GORSEL_EN_BUYUK_KENAR pikseli geçmeyecek biçimde
 * küçültülür ve WebP'ye (saydamlık korunur) çevrilir; sonuç özgününden büyükse özgün kalır.
 */

/** Saklanan görselin en uzun kenarı (piksel): akıllı tahtada tam ekranda bile yeterince keskin */
export const GORSEL_EN_BUYUK_KENAR = 1280;
/** WebP kalitesi (0–1) */
export const GORSEL_KALITESI = 0.82;

/** Küçültülmüş boyut: oran korunur, en uzun kenar sınırı aşmaz; zaten küçükse aynı kalır. */
export function kucukBoyut(genislik: number, yukseklik: number, sinir = GORSEL_EN_BUYUK_KENAR): { genislik: number; yukseklik: number } {
  if (!(genislik > 0) || !(yukseklik > 0)) return { genislik: Math.max(1, genislik || 1), yukseklik: Math.max(1, yukseklik || 1) };
  const oran = Math.min(1, sinir / Math.max(genislik, yukseklik));
  return { genislik: Math.max(1, Math.round(genislik * oran)), yukseklik: Math.max(1, Math.round(yukseklik * oran)) };
}

/** İki adaydan kısa olanı (eşitse özgün). */
export function kisaOlan(ozgun: string, aday: string | null): string {
  return aday && aday.length < ozgun.length ? aday : ozgun;
}

/**
 * Yüklenmiş görseli küçültüp sıkıştırır; tarayıcı (canvas) yoksa ya da bir şey ters giderse özgün DataURL döner.
 * SVG ve GIF olduğu gibi kalır (vektörün keskinliği, hareketli görsel).
 */
export function gorseliKucult(img: HTMLImageElement, ozgunSrc: string): string {
  if (/^data:image\/(?:svg\+xml|gif)/i.test(ozgunSrc)) return ozgunSrc;
  try {
    const { genislik, yukseklik } = kucukBoyut(img.naturalWidth || img.width, img.naturalHeight || img.height);
    const tuval = document.createElement('canvas');
    tuval.width = genislik;
    tuval.height = yukseklik;
    const baglam = tuval.getContext('2d');
    if (!baglam) return ozgunSrc;
    baglam.imageSmoothingQuality = 'high';
    baglam.drawImage(img, 0, 0, genislik, yukseklik);
    const webp = tuval.toDataURL('image/webp', GORSEL_KALITESI);
    // WebP desteklemeyen tarayıcı PNG döndürür: o zaman küçültülmüş PNG adaydır
    return kisaOlan(ozgunSrc, webp.startsWith('data:image/') ? webp : null);
  } catch {
    return ozgunSrc;
  }
}
