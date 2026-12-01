/**
 * Keşfet: 3B uzay ve katı cisimler.
 *
 * Kademe (kademeDuzeyleri3B.ts): ilkokulda koni, piramit, yansıtma, öteleme, eksenler, hacim / alan ölçümü ve sürgü
 * yoktur; Cismi Döndür derece yerine çeyrek dönüşle çalışır (ilkokul3B.ts). Ortaokulda Dönel Cisim dışındaki bütün 3B
 * araçlar vardır; Dönel Cisim ve cismin dönme açısını sürgüye bağlamak yalnız lisededir. İlkokul ve ortaokulda 2B ve 3B
 * nesne kümeleri ayrıdır; lisede 2B çizim 3B sahnede de görünür (kademe2BNesneleri3BdeGosterir).
 *
 * Kaynaklar: treeToolDefinitions3D.tsx (araç adları), Toolbar3D.tsx («Tıkla Ekle» / «Zeminde Çiz»), Canvas3D.tsx
 * (açınım çubuğu 0–1, dönel cisim çubuğu 0°–360°, Cismi Döndür, Büyüt ve Küçült, Yansıt, Ötele, Uzunluk Ölçme çubukları,
 * sağ tık «Ölçme», «Açınımı sürgüye bağla», «Ölçüyü sürgüye bağla», «Dönel cisim oluştur», alt bilgi satırı).
 */
import type { YardimKonusu } from '../yardimTurleri';

const ucBoyut: YardimKonusu = {
  id: 'kesfet-3b',
  tur: 'kesfet',
  kategori: '3B',
  baslik: '3B uzay: katı cisimler, açınım ve dönüşümler',
  ozet: '3D uzaya geçmek, katı cisim eklemek, cismi incelemek, ölçmek, açınımını görmek ve dönüştürmek.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: [
    '3b', '3d', 'üç boyut', 'uzay', 'katı cisim', 'cisim', 'küp', 'küre', 'silindir', 'prizma', 'kare prizma',
    'üçgen prizma', 'koni', 'piramit', 'açınım', 'açınımı', 'yüzey', 'yüz', 'ayrıt', 'köşe', 'hacim', 'yüzey alanı',
    'kamera', 'döndür ve incele', 'önden görünüm', 'üstten görünüm', 'mıknatıs', 'dönel cisim', 'dönel', '360 derece',
    'yandan görünüm', '2b görünüm', 'izdüşüm', 'dik izdüşüm', 'farklı yönlerden görünüm', 'kareli kağıt', 'perspektif',
  ],
  bolumler: [
    {
      baslik: '3D uzaya geç',
      kademeler: ['ilkokul'],
      metin: 'Tuvalin sağ üstündeki «3D» düğmesine dokun. Çizime dönmek için aynı yerdeki «2D» düğmesine dokun. Görünüm menüsündeki «2D + 3D» ikisini yan yana açar.',
    },
    {
      baslik: '3D uzaya geçiş',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Tuvalin sağ üstündeki «3D» düğmesine basın ya da Görünüm menüsünden «3D Uzay», «2D + 3D» veya «3D + Cebir» düzenini seçin. 3D araç paneli her zaman soldadır. 2D’ye aynı köşedeki «2D» düğmesiyle dönülür. Yazarak komut kutusu 2D tuvaldedir.',
    },
    {
      baslik: '2D çizim ve 3D cisimler',
      kademeler: ['ortaokul'],
      metin:
        'Ortaokulda 2D çizim ve 3D cisimler ayrı tutulur: 2D’de çizilen noktalar ve şekiller 3D uzayda görünmez. 2D tuvalde sahnede cisim varsa «3B cisimler» düğmesi cisimlerin üstten görünümünü açıp kapatır.',
    },
    {
      baslik: '2D çizim ve 3D cisimler',
      kademeler: ['lise'],
      metin:
        'Lisede 2D çizimdeki noktalar, şekiller ve grafikler 3D uzayda da görünür. 2D tuvalde «3B cisimler» düğmesi cisimlerin üstten görünümünü açıp kapatır.',
    },
    {
      baslik: 'Cisim ekle',
      kademeler: ['ilkokul'],
      adimlar: [
        'Katı Cisimler grubundan bir cisim seç: Küp, Küre, Silindir, Dikdörtgen Prizma, Kare Prizma ya da Üçgen Prizma.',
        'Zeminde cismin duracağı yere dokun.',
        'Taşı aracıyla cismi sürükleyerek yerini değiştir. Mıknatıs açıkken cisimler birbirinin yanına ve üstüne düzgünce oturur.',
      ],
      gorsel: {
        dosya: 'kesfet-ilkokul-3b.webp',
        aciklama: 'İlkokulda küplerle yapı',
        cekim: 'İlkokul oturumu; 3D Uzay; Mıknatıs açık; dört küpü L biçiminde yan yana ve birini üste koy; İzometrik Görünüm; tuvali çek.',
        kademeler: ['ilkokul'],
      },
    },
    {
      baslik: 'Cisim ekleme',
      kademeler: ['ortaokul', 'lise'],
      adimlar: [
        'Katı Cisimler grubundan bir cisim seçin: Küp, Küre, Silindir, Dikdörtgen Prizma, Kare Prizma, Üçgen Prizma, Koni ya da Kare Piramit.',
        'Grubun başındaki seçimle ekleme yolunu belirleyin: «Tıkla Ekle» cismi tıkladığınız konuma koyar; «Zeminde Çiz» ile tabanı zeminde sürükleyerek boyutunu siz çizersiniz.',
        'Taşı aracıyla cismi sürükleyin. Mıknatıs açıkken taşınan cisim yanındakinin yüzüne dayanır, üstüne konunca oturur ve kareli zemine hizalanır; sürüklerken Alt basılı tutarsanız geçici olarak kapanır.',
      ],
      gorsel: {
        dosya: 'kesfet-3b-cisimler.webp',
        aciklama: '3D uzayda katı cisimler ve araç paneli',
        cekim: 'Lise oturumu; 3D Uzay; bir küp, bir silindir ve bir kare piramit ekle; İzometrik Görünüm; araç paneli ve tuval birlikte görünürken pencereyi çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Cismi incele',
      kademeler: ['ilkokul'],
      maddeler: [
        'Döndür ve İncele aracıyla boşlukta sürükle: sahne her yönden çevrilir.',
        'Önden, Üstten, Sağdan ve İzometrik Görünüm düğmeleri cisme o yönden bakar.',
        'Köşeleri Göster, Ayrıtları Göster ve Yüzleri Göster ile cismin parçalarını say.',
        'Yüzü Seç ve Renklendir ile bir yüze dokun, alttaki renklerden birini seç. «Karşı yüzü de boya» karşısındaki yüzü de aynı renge boyar.',
      ],
    },
    {
      baslik: 'Önden, üstten ve yandan görünüm',
      kademeler: ['ilkokul'],
      maddeler: [
        'Sağ alttaki «2B» düğmesine dokun: sağda kareli bir pencere açılır.',
        'Penceredeki «Üstten», «Önden» ve «Yandan» düğmeleri cisimlerin o yönden görünüşünü kareli kâğıda çizilmiş gibi gösterir. Büyük sahne olduğu gibi kalır.',
        'Kareleri sayarak görünümü defterine çizebilirsin. Kapatmak için penceredeki çarpıya dokun.',
      ],
    },
    {
      baslik: 'Kamerayı yönetme',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Döndür ve İncele aracıyla boşlukta sürükleyin; farenin orta tuşuyla sürüklemek de sahneyi döndürür.',
        'Sağ tuşla sürüklemek ya da Görünümü Kaydır aracı sahneyi kaydırır; tekerlek ve sağ alttaki + / − düğmeleri yakınlaştırır.',
        'Görünüm grubunda Önden, Üstten, Sağdan ve İzometrik Görünüm hazır bakış açılarıdır; Zemin Izgarası ve Eksenler açılıp kapatılır.',
        'Görünüm > «Görünümü Sıfırla (Yakınlaştır)» 3D kamerayı varsayılan açıya ve %100 ölçeğe döndürür. Ölçek ve cisim sayısı sol alt köşede yazar.',
      ],
    },
    {
      baslik: '2B görünüm penceresi: üstten, önden, yandan',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Sağ alttaki «2B» düğmesi sağda kare bir pencere açar; büyük 3D görünüm perspektif olarak kalır.',
        'Penceredeki «Üstten», «Önden» ve «Yandan» sekmeleri cisimlerin o yönden dik izdüşümünü (uzaklık küçültmesi olmadan) kareli kâğıt üzerinde gösterir: her kare 1 birimdir, koyu çizgiler eksenlerdir. Önden bakış y ekseni yönünde, yandan bakış sağdan (x ekseninin artı yanından) yapılır.',
        'Pencere bütün cisimleri sığdıracak biçimde kendiliğinden ortalanır; cisim taşındıkça, eklendikçe ya da döndürüldükçe görünüm de değişir. Birim küplerle kurulan yapıların görünümlerini kareleri sayarak çizmek için kullanılır.',
        'Pencerenin çarpısı ya da «2B» düğmesine yeniden basmak pencereyi kapatır.',
      ],
    },
    {
      baslik: 'Cisim Özellikleri ve yüzler',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Köşeleri Göster, Ayrıtları Göster, Yüzleri Göster: cismin köşe, ayrıt ve yüzlerini işaretler.',
        'Yüzü Seç ve Renklendir: bir yüze tıklayın; yüzün adı ve alanı gösterilir, eş ve karşılıklı yüzler bulunur. Paletten renk seçin; «Karşı yüzü de boya» ve «Rengi kaldır» düğmeleri çubuktadır.',
      ],
    },
    {
      baslik: 'Ayrıt uzunluğunu ölç',
      kademeler: ['ilkokul'],
      metin: 'Uzunluk Ölçme aracıyla bir ayrıta dokun: uzunluğu birim olarak yazılır. Aynı ayrıta yeniden dokununca yazı kalkar.',
    },
    {
      baslik: 'Ölçme: ayrıt, hacim, yüzey alanı',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Uzunluk Ölçme aracıyla bir ayrıta tıklayın: uzunluğu birim olarak yazılır; yeniden tıklayınca kalkar. «Tümünü temizle» bütün ayrıt ölçülerini siler.',
        'Cisme sağ tıklayıp «Ölçme» altından «Hacmini ölç» ya da «Yüzey alanını ölç»ü seçin; aynı madde ölçüyü gizler.',
      ],
    },
    {
      baslik: 'Açınım',
      kademeler: ['ilkokul'],
      adimlar: [
        'Bir küpü ya da prizmayı seç, sonra Açınım’a dokun.',
        'Üstteki çubuğun tutamacını sürükle: cisim yavaş yavaş açılır. «Kapalı» ve «Tam açık» düğmeleri iki uçtur.',
        'Oynat düğmesine dokunursan cisim kendi kendine açılır ya da kapanır.',
      ],
    },
    {
      baslik: 'Açınım',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Bir cismi seçip Ölçme ve İnceleme grubundaki «Açınım»a basın. Üstteki çubuk açınım oranını %0 (kapalı) ile %100 (tam açık) arasında gösterir: kaydırıcıyla, %10 aç / %10 kapat düğmeleriyle, «Kapalı» ve «Tam açık» düğmeleriyle ayarlanır; oynat düğmesi açılışı (tam açıksa kapanışı) akıcı oynatır. Kürenin açınımı yoktur.',
      gorsel: {
        dosya: 'kesfet-acinim.webp',
        aciklama: 'Küpün açınımı ve açınım çubuğu',
        cekim: 'Ortaokul oturumu; 3D Uzay; bir küp ekle, seç ve Açınım’a bas; çubuktan oranı %60’a getir; çubuk ve yarı açık küp görünürken tuvali çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Açınımı ve ölçüleri sürgüye bağlama',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Açınım çubuğundaki sürgü düğmesi («Açınımı sürgüye bağla (0 kapalı, 1 açık)») ya da cisme sağ tık > «Açınımı sürgüye bağla» bir sürgü açar; sürgüyü kaydırınca ya da oynatınca cisim açılıp kapanır. «Ölçüyü sürgüye bağla» alt menüsü cismin ölçülerini (kenar, genişlik, derinlik, yükseklik ya da yarıçap; lisede dönme açısı da) sürgüye bağlar.',
    },
    {
      baslik: 'Dönel cisim',
      kademeler: ['lise'],
      adimlar: [
        'Önce 2D’de bir çokgen çizin ya da bir fonksiyon yazın.',
        '3D’de Katı Cisimler grubundan «Dönel Cisim»i seçin. Alttaki çubukta döndürülecek bölgeye tıklayın ya da «Bölge» listesinden seçin.',
        'Fonksiyonda grafik ile x ekseni arasındaki bölge için a ve b sınırlarını yazın (a ≤ x ≤ b).',
        '«x ekseni» ya da «y ekseni»ni seçip «Döndür»e basın.',
        'Üstteki çubukta döndürme açısı 0° ile 360° arasında değişir: 0° yalnız bölgedir, 360° tam cisimdir. Kaydırıcıyla, «0°», «180°», «360°» düğmeleriyle ya da oynat düğmesiyle hacmin oluşumunu izleyin.',
      ],
      metin:
        'Bir çokgene ya da fonksiyon grafiğine 3D uzayda sağ tıklayıp «Dönel cisim oluştur» > «x ekseni etrafında döndür» ya da «y ekseni etrafında döndür»ü seçmek de aynı işi yapar. Döndürme açısı sürgüye bağlanabilir (0° … 360°).',
      gorsel: {
        dosya: 'kesfet-donel-cisim.webp',
        aciklama: 'f(x) = √x grafiğinin x ekseni etrafında döndürülmesi',
        cekim: 'Lise oturumu; 2D + 3D düzeni; “p(x) = sqrt(x), x >= 0” yaz; 3D’de Dönel Cisim ile bölge p, a = 0, b = 4, x ekseni, «Döndür»; açı çubuğu 270° iken 3D tuvali çek.',
        kademeler: ['lise'],
      },
    },
    {
      baslik: 'Cismi döndür, büyüt ve küçült',
      kademeler: ['ilkokul'],
      maddeler: [
        'Cismi Döndür: Cismi seç. Yönü seç («Kendi çevresinde», «Öne doğru», «Yana doğru») ve «Çeyrek dönüş»e dokun. «Ters yöne» öbür yöne çevirir, «Sıfırla» cismi dik duruşuna getirir.',
        'Büyüt ve Küçült: Köşedeki tutamacı sürükle ya da ×2, ×1,5, ×½ düğmelerine dokun.',
      ],
    },
    {
      baslik: 'Dönüşümler',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Cismi Döndür: cisme basıp sürükleyin (Shift ile 15° adım) ya da çubuktan ekseni (X, Y, Z) ve açıyı (30°, 45°, 60°, 90°, 180°) seçip döndürün; «Ters yöne» ve «Sıfırla» da vardır.',
        'Büyüt ve Küçült: köşedeki tutamacı sürükleyin, ×2, ×1,5, ×½ düğmelerine basın ya da «k =» kutusuna oran yazın. Çubuk kenarlar k katına çıkınca hacmin ve yüzey alanının kaç kat olduğunu yazar.',
        'Yansıt: ayna düzlemini (xy, xz ya da yz düzlemi) ve «c =» konumunu seçip «Yansıt»a basın; ayna kopyası mor renkte eklenir.',
        'Ötele: Δx, Δy, Δz değerlerini yazıp «Ötele»ye basın; kopya eklenir ve bir ok özgün cisimle kopyayı birleştirir.',
      ],
    },
    {
      baslik: 'Sil ve geri al',
      kademeler: ['ilkokul'],
      metin: 'Sil aracıyla cisme dokun ya da cisme sağ tıklayıp «Cismi Sil»i seç. Yanlış yaptıysan sol üstteki geri al düğmesine dokun.',
    },
    {
      baslik: 'Silme ve geri alma',
      kademeler: ['ortaokul', 'lise'],
      metin: 'Sil aracıyla cisme dokunun ya da cisme sağ tıklayıp «Cismi Sil»i seçin; seçili cisim Del tuşuyla da silinir. 3D tuvalin sol üstündeki Geri Al ve Yinele düğmeleri son işlemi geri alır ve yineler.',
    },
  ],
  sagTik: [
    {
      nesne: 'Katı cisim',
      kademeler: ['ilkokul'],
      maddeler: ['Taşı: Cismi seçer ve Taşı aracına geçer.', 'Cismi Sil: Cismi siler.'],
    },
    {
      nesne: 'Katı cisim',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Taşı: Cismi seçer ve Taşı aracına geçer.',
        'Ölçme: Hacmini ölç ve Yüzey alanını ölç (açıksa gizle).',
        'Açınımı sürgüye bağla: Açınım oranını yeni bir sürgüye bağlar.',
        'Ölçüyü sürgüye bağla: Cismin bir ölçüsünü sürgüye bağlar.',
        'Cismi Sil.',
      ],
    },
    {
      nesne: 'Boş alan (3D)',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Zemini Göster (Izgara), Eksenleri Göster, Mıknatıs (Yakalama), Düzlem Çizgilerine Yakala (Izgara Snap), Nesneye Yakala (Nesne Snap).',
        'Görünüm Ayarları: Yüzleri, Ayrıtları, Köşeleri Göster; İzometrik, Önden, Üstten, Sağdan Görünüm.',
        'Görünümü Sıfırla ve Ayarlar.',
      ],
    },
    {
      nesne: 'Çokgen ya da fonksiyon grafiği (3D uzayda)',
      kademeler: ['lise'],
      maddeler: ['Dönel cisim oluştur: Bölgeyi x ya da y ekseni etrafında döndürerek dönel cisim oluşturur.'],
    },
  ],
  ilgili: ['kesfet-gorunum-ayarlar', 'kesfet-surgu-animasyon', 'kesfet-fonksiyon-yazimi'],
};

export const KESFET_3B: readonly YardimKonusu[] = [ucBoyut];
