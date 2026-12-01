/**
 * Yardım arayüzü testlerinin küçük içerik örneği (gerçek içerik konular/*.ts'te). Kademe süzgecinin bütün düzeylerini
 * kapsar: konu, bölüm, görsel, komut, sağ tık açıklaması kademesi ve araç konusunda panel görünürlüğü.
 */
import type { YardimKonusu } from '../yardimTurleri';

export const FIKSTUR: readonly YardimKonusu[] = [
  {
    id: 'arac-point',
    tur: 'arac',
    arac: 'point',
    kategori: 'Temel çizim',
    baslik: 'Nokta',
    ozet: 'Tuvale dokunarak nokta koyar; noktalar şekillerin köşesi olur.',
    kademeler: ['ilkokul', 'ortaokul', 'lise'],
    anahtarSozcukler: ['nokta koy', 'nokta oluştur'],
    bolumler: [
      {
        baslik: 'Nokta koymak',
        adimlar: ['Araç panelinden Nokta aracını seçin.', 'Tuvalde noktanın olacağı yere dokunun.'],
        gorsel: { dosya: 'nokta-koymak.webp', aciklama: 'Tuvale konan A noktası', cekim: 'Lise oturumu, boş sahne' },
      },
      {
        baslik: 'Koordinatla nokta',
        metin: 'Noktaya sağ tıklayıp koordinatını yazabilirsiniz.',
        kademeler: ['ortaokul', 'lise'],
      },
      {
        baslik: 'Yalnız görsel',
        gorsel: { dosya: 'yalniz-lise.webp', aciklama: 'Lise görseli', cekim: '-', kademeler: ['lise'] },
      },
    ],
    komutlar: [
      { ornek: 'A(2, 3) noktası oluştur', aciklama: 'Koordinatla nokta', kademeler: ['ortaokul', 'lise'] },
      { ornek: 'nokta koy' },
    ],
    sagTik: [
      { nesne: 'Nokta', maddeler: ['Adını değiştir: noktaya yeni ad verir', 'Sil: noktayı siler'] },
      {
        nesne: 'Seçili noktalar',
        maddeler: ['Noktalara polinom uydur…: seçili noktalardan geçen polinom fonksiyonu kurar', 'Doğrusal fonksiyon uydur: en uygun doğruyu çizer'],
        kademeler: ['lise'],
      },
    ],
    kisayol: 'N',
    ilgili: ['kesfet-polinom', 'arac-ellipse', 'kesfet-yok', 'kesfet-paylasma'],
  },
  {
    id: 'arac-ellipse',
    tur: 'arac',
    arac: 'ellipse',
    kategori: 'Çember',
    baslik: 'Elips',
    ozet: 'Odaklar ve bir noktayla elips çizer.',
    kademeler: ['lise'],
    anahtarSozcukler: ['elips'],
    bolumler: [{ baslik: 'Elips çizmek', metin: 'İki odağa ve elipsin geçeceği noktaya dokunun.' }],
  },
  {
    id: 'arac-function',
    tur: 'arac',
    arac: 'function',
    kategori: 'Cebir ve fonksiyon',
    baslik: 'Fonksiyon',
    ozet: 'Fonksiyonun kuralını yazarak grafiğini çizer.',
    kademeler: ['ortaokul', 'lise'],
    anahtarSozcukler: ['fonksiyon yaz', 'grafik çiz'],
    bolumler: [{ baslik: 'Kural yazmak', metin: 'Fonksiyon penceresine 2x + 1 yazın.' }],
    komutlar: [{ ornek: 'f(x) = 2x + 1' }],
  },
  {
    id: 'kesfet-polinom',
    tur: 'kesfet',
    kategori: 'Fonksiyonlar ve polinomlar',
    baslik: 'Noktalardan polinom',
    ozet: 'Seçili noktalardan geçen polinom ya da en uygun doğru kurulur.',
    kademeler: ['lise'],
    anahtarSozcukler: ['polinom çiz', 'noktalardan eğri', 'regresyon', 'polinom uydur'],
    bolumler: [
      {
        baslik: 'Sağ tıkla polinom',
        adimlar: ['Noktaları seçin.', 'Sağ tıklayıp Noktalara polinom uydur… maddesini seçin.', 'Dereceyi seçin.'],
      },
    ],
    komutlar: [{ ornek: 'A, B, C noktalarına 2. dereceden polinom uydur' }],
    ilgili: ['arac-point', 'kesfet-tanim'],
  },
  {
    id: 'kesfet-tanim',
    tur: 'kesfet',
    kategori: 'Fonksiyonlar ve polinomlar',
    baslik: 'Tanım aralığı ve iç içe fonksiyonlar',
    ozet: 'Fonksiyonu bir aralıkta çizmek ve fonksiyonları iç içe yazmak.',
    kademeler: ['lise'],
    anahtarSozcukler: ['tanım aralığı', 'iç içe fonksiyon', 'bileşke'],
    bolumler: [{ baslik: 'Aralık yazmak', metin: 'f(x) = x^2, -2 ≤ x ≤ 3 biçiminde yazın; sınırlar kapalı ya da açık olabilir.' }],
  },
  {
    id: 'kesfet-paylasma',
    tur: 'kesfet',
    kategori: 'Paylaşma, kaydetme ve indirme',
    baslik: 'Bağlantıyla paylaşmak',
    ozet: 'Çizimin tamamı bir bağlantıya yazılır; bağlantıyı açan aynı çizimi görür.',
    kademeler: ['ilkokul', 'ortaokul', 'lise'],
    anahtarSozcukler: ['url ile paylaş', 'bağlantı', 'link'],
    bolumler: [
      { baslik: 'Paylaşmak', adimlar: ['Dosya menüsünü açın.', 'Bağlantıyla paylaş maddesini seçin.', 'Bağlantı panoya kopyalanır.'] },
      { baslik: 'PNG olarak kaydetmek', maddeler: ['Dosya > Dışa aktar > PNG: tuvalin resmini indirir.'] },
    ],
  },
  {
    id: 'kesfet-yazarak',
    tur: 'kesfet',
    kategori: 'Başlarken',
    baslik: 'Yazarak komut vermek',
    ozet: 'Ne istediğinizi Türkçe yazın ya da söyleyin; çizim kendiliğinden yapılır.',
    kademeler: ['ortaokul', 'lise'],
    anahtarSozcukler: ['yazarak komut', 'sesli komut', 'mikrofon'],
    bolumler: [{ baslik: 'Komut kutusu', metin: 'Tuvalin sağ altındaki klavye düğmesine basın.' }],
  },
];
