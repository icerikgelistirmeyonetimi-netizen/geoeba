/**
 * Yardım > Kullanım Kılavuzu metinleri (alan uzmanı, atölye inceleme 4. tur, ortaokul: "Kılavuz yalnızca 3 kısa madde
 * içeriyor; araç gruplarını, dosya kaydetme / dışa aktarmayı, kademe seçimini ve Yazarak Oluştur'u anlatmıyor;
 * 'Sol menü' maddesi Görünümler sekmesini saymıyor").
 *
 * Araç grupları seçili kademenin PANELİNDEN üretilir (gruplariSuz): kılavuz yalnız panelde gerçekten bulunan grupları ve
 * araç adlarını sayar, örnekler de o kademede bulunan bir araçla verilir. İlkokulda kılavuz eski üç maddedir (ilkokul
 * kipinde kısayol harfi ve koordinat gösterilmez; ilkokulKipi.ts) — yalnız "Sol menü" maddesi düzeltildi.
 */
import type { KademeDuzeyi } from './kademeDuzeyleri';
import { ARAC_SECIMI_SUZULEN_KADEMELER, aracGorunurMu, gruplariSuz, kademeEtiketi } from './kademeDuzeyleri';
import { TREE_TOOL_GROUPS } from './treeToolDefinitions';
import { GORUNUM_DUZENLERI } from './gorunumDuzenleri';
import { ARAC_CUBUGU_SECENEKLERI } from './aracCubuguKonumu';
import { TOOL_SHORTCUTS } from './toolShortcuts';

export interface KilavuzBolumu {
  baslik: string;
  /** Paragraflar */
  metin: string[];
  /** Madde listesi (varsa) */
  maddeler?: string[];
}

/** Grup başına örnek: ilk bulunan aracın örneği kullanılır (kademede olmayan araçla örnek verilmez). */
const GRUP_ORNEKLERI: Record<string, readonly (readonly [string, string])[]> = {
  temel_cizim: [
    ['segment', 'Doğru Parçası aracıyla iki noktaya dokunun; aralarına doğru parçası çizilir.'],
    ['point', 'Nokta aracıyla tuvale dokunun; A noktası oluşur.'],
  ],
  duzenleme: [['select', 'Seç ve Taşı ile bir köşeyi sürükleyin; şekil de birlikte değişir.']],
  olcme: [
    ['measure_angle', 'Açıölçeri açının köşesine yerleştirin, kolunu çevirerek açıyı okuyun.'],
    ['measure_distance', 'Uzunluk Ölç ile iki noktaya dokunun; aradaki uzunluk yazılır.'],
  ],
  cember: [
    ['circle', 'Merkez ve Nokta ile Çember ile önce merkeze, sonra çemberin geçeceği noktaya dokunun.'],
    ['circle_radius', 'Yarıçapla Çember ile merkeze dokunun, yarıçapa 3 yazın.'],
    ['arc', 'Yay aracıyla merkeze, sonra yayın başına ve sonuna dokunun.'],
  ],
  // "Çokgen Araçları" kaldırıldı; Düzgün Çokgen, Kare ve Dikdörtgen tek başlıkta (TEGM geri bildirimi, Kasım 2026)
  duzgun_cokgenler: [
    ['regular_polygon', 'Düzgün Çokgen ile kenar sayısına 6 yazın; düzgün altıgen çizilir.'],
    ['square', 'Kare ile sol alt köşeye dokunun, kenar uzunluğuna 4 yazın.'],
    ['rectangle', 'Dikdörtgen ile bir köşeden karşı köşeye sürükleyin.'],
  ],
  cebir_fonksiyon: [['function', 'Fonksiyon penceresine 2x + 1 yazın; doğrusal fonksiyonun grafiği çizilir.']],
  insa: [
    ['perp_bisector', 'Orta Dikme ile bir doğru parçasının iki ucuna dokunun; orta dikme çizilir.'],
    ['midpoint', 'Orta Nokta ile iki noktaya dokunun; aralarındaki orta nokta oluşur.'],
  ],
  donusum: [
    ['reflect', 'Yansıma ile şekli seçin, sonra x eksenine dokunun; şeklin yansıması çizilir.'],
    ['translate', 'Öteleme ile şekli seçin, sonra vektörün başına ve sonuna dokunun.'],
    ['rotate', 'Döndürme ile şekli seçin; tutamacı sürükleyin ya da «Açı yaz» ile açıyı girin.'],
  ],
  etkilesim: [['input_box', 'Girdi Kutusu ile tuvale bir değer kutusu ekleyin; yazılan sayı çizime bağlanır.']],
  kesir_medya: [
    ['fraction', 'Kesir Göster ile payı 3, paydayı 4 yapın; kesir modeli çizilir.'],
    ['text', 'Yazı Ekle ile tuvale dokunup soruyu yazın.'],
  ],
};

/** Yazarak Oluştur (komut kutusu) örnekleri: hepsi komut motorunda çalışır (kullanimKilavuzu.test.ts denetler). */
export const YAZARAK_OLUSTUR_ORNEKLERI: readonly string[] = [
  'A(2, 3) noktası oluştur',
  'AB doğru parçası çiz',
  'Yarıçapı 2 olan çember çiz',
  'Kenar uzunluğu 4 olan kare çiz',
  'f(x) = 2x + 1',
];

const kisayol = (arac: keyof typeof TOOL_SHORTCUTS) => TOOL_SHORTCUTS[arac];

function solPanelBolumu(): KilavuzBolumu {
  return {
    baslik: 'Sol panel',
    metin: ['Sol şeritte beş sekme vardır:'],
    maddeler: [
      'Araçlar: çizim, ölçme, inşa ve dönüşüm araçları gruplar hâlinde.',
      'Nesneler: tuvaldeki bütün şekiller, adları ve konumları.',
      'Bağlamlar: seçili nesneye özel işlemler ve ayarlar.',
      'Görünümler: 2D, 3D, Cebir ve çoklu yerleşimler.',
      'Ara: araç ve komut arama.',
    ],
  };
}

/** Kılavuzun bölümleri, seçili kademeye göre. */
export function kilavuzBolumleri(kademe: KademeDuzeyi): KilavuzBolumu[] {
  if (kademe === 'ilkokul') {
    return [
      {
        baslik: '1. Sol Menü (Araçlar, Nesneler, Bağlamlar, Görünümler)',
        metin: [
          'Sol taraftaki ağaç menüden dilediğiniz çizim aracını seçebilir, nesneler sekmesinden koordinatları inceleyebilirsiniz. Görünümler sekmesinden çalışma alanının yerleşimini değiştirebilirsiniz.',
        ],
      },
      {
        baslik: '2. 2D ve 3D Görünümler',
        metin: ['Üstteki Görünüm menüsünden veya sol taraftaki Görünümler sekmesinden 2D, 3D veya yan yana çoklu görünümleri seçebilirsiniz.'],
      },
      {
        baslik: '3. Çalışma Alanı ve Düzlem Ayarları',
        metin: ['Üst menüdeki Ayarlar seçeneğinden ızgara, koordinat eksenleri, bölge isimleri, dik açı stili, çizim kalınlıkları ve arkaplan ayarlarını kontrol edebilirsiniz.'],
      },
    ];
  }

  const gruplar = gruplariSuz(TREE_TOOL_GROUPS, kademe);
  const grupMaddeleri = gruplar.map((grup) => {
    const adlar = grup.tools.map((t) => t.name).join(', ');
    const ornek = (GRUP_ORNEKLERI[grup.id] ?? []).find(([arac]) => aracGorunurMu(kademe, arac));
    return `${grup.name}: ${adlar}.${ornek ? ` Örnek: ${ornek[1]}` : ''}`;
  });
  const kademeAdi = kademeEtiketi(kademe);

  return [
    solPanelBolumu(),
    {
      baslik: 'Kademe seçimi',
      metin: [
        `Üst menüdeki Kademe menüsünden İlkokul, Ortaokul ya da Lise seçin; araç paneli ve Araçlar menüsü o kademenin araçlarını gösterir. Şu an: ${kademeAdi}. Bütün araçlar için «Tüm araçlar»ı seçin.`,
        ...(kademe !== 'tum' && ARAC_SECIMI_SUZULEN_KADEMELER.includes(kademe)
          ? [`${kademeAdi} kademesinde panelde olmayan araçlar klavye kısayoluyla ve yazılı komutla da seçilmez.`]
          : []),
      ],
    },
    {
      baslik: 'Araç grupları',
      metin: ['Araçlar sekmesindeki her grup bir iş içindir:'],
      maddeler: grupMaddeleri,
    },
    {
      baslik: 'Görünümler',
      metin: [
        `Görünüm menüsünden ya da sol paneldeki Görünümler sekmesinden ${GORUNUM_DUZENLERI.length} yerleşimden birini seçin: ${GORUNUM_DUZENLERI.map((d) => d.ad).join(', ')}. «Görünümü Sıfırla» çizimi orijin merkezde gösterir.`,
        // Araç çubuğunun yeri (TEGM geri bildirimi, Kasım 2026; kural: aracCubuguKonumu.ts)
        `Araç çubuğu: Görünüm menüsünden ya da Görünümler sekmesinden ${ARAC_CUBUGU_SECENEKLERI.map((s) => `«${s.ad}»`).join(' ya da ')} seçin. Üstteyken her araç grubu tek düğmedir; dokununca grubun araçları açılır. Nesneler, Bağlamlar, Görünümler ve Ara çubuğun sağ ucundadır. Seçim yapılmadıysa Cebir paneli açıkken çubuk üstte durur.`,
      ],
    },
    // Paletlerim (kullanıcı, 7 Aralık 2026; kurallar: paletler.ts)
    {
      baslik: 'Paletlerim',
      metin: ['Sık kullandığınız araçları tuvalin altındaki bir palette toplayın. Paletler bu tarayıcıda saklanır.'],
      maddeler: [
        'Açma: Araç çubuğundaki ya da Görünüm menüsündeki «Paletlerim»e, sonra «Palet oluştur»a basın. Paletin adına basınca paletleriniz listelenir.',
        'Ekleme: «Araç ekle»den araçları seçin. Araç satırındaki + düğmesi de ekler; satırı fareyle palete sürükleyebilirsiniz.',
        'Düzenleme: «Düzenle»ye basın; araçları sürükleyip yerini değiştirin, × ile çıkarın, palete ad verin ya da çöp kutusuyla paleti silin. Bitince «Bitti»ye basın.',
      ],
    },
    // Araç seçilince alttaki çubuk ne yapılacağını söyler; burada çubukta görünmeyen yollar anlatılır (TEGM, Kasım 2026)
    {
      baslik: 'Görünüm ve görseller',
      metin: [],
      maddeler: [
        'Ana görünüm: Kaydırdıktan ya da yakınlaştırdıktan sonra tuvalin sağ altındaki ev düğmesi koordinat düzlemini ilk konumuna döndürür.',
        'Görsel yapıştırma: Bir resmi kopyalayıp (ya da ekran görüntüsü alıp) tuvalde Ctrl+V tuşlarına basın; resim görünen alanın ortasına eklenir.',
        'Araç yönergesi: Bir araç seçildiğinde tuvalin altındaki çubuk ilk tıklamadan önce ne yapılacağını yazar.',
      ],
    },
    ...(aracGorunurMu(kademe, 'function') || aracGorunurMu(kademe, 'slider')
      ? [{
          baslik: 'Fonksiyonlar ve sürgüler',
          metin: [],
          maddeler: [
            'Yazım: arcsin(x), arccot(x), log_2(x), sin(30°), |x − 2|, √x yazılabilir. a·x² + b·x + c ya da mx + n yazınca a, b, c (m, n) için sürgüler kendiliğinden açılır.',
            'Nitel özellikler: Fonksiyona sağ tıklayıp «Nitel özellikleri göster»i seçin; tanım ve görüntü kümesi, artan / azalan aralıklar, kökler, en büyük / en küçük değer, birebirlik, tek / çiftlik ve periyot bir kartta yazılır. Sürgü oynadıkça kart yenilenir; × ile kapanır.',
            'Kesiştir: İki şekle ya da fonksiyon grafiğine tıklayın; eksenle kesiştirmek için ilk seçimden sonra üstteki «x ekseni» ya da «y ekseni» düğmesine basın.',
            'Polinom uydurma: Noktaları seçip sağ tıklayın, «Noktalara polinom uydur…»u seçin. Noktaları taşıyınca eğri yeniden uydurulur; sabitlemek için eğriye sağ tıklayıp «Noktalardan ayır»ı seçin.',
            'Sürgü animasyonu: Sürgüye sağ tıklayıp «Animasyonu Aç»ı seçin; «Animasyon hızı» ve «Animasyon yönü» (salınan, artan, azalan) aynı menüdedir.',
          ],
        }]
      : []),
    {
      baslik: 'Kaydetme ve dışa aktarma',
      metin: [],
      maddeler: [
        'Dosya > Kaydet (Ctrl+S): Çalışma, verdiğiniz adla dosya olarak kaydedilir; Dosya > Aç (Ctrl+O) ile yeniden açılır.',
        'Dosya > Dışa Aktar: Görsel (PNG), Vektör (SVG), Belge (PDF) ya da Word belgesi (.docx). Dosya > Yazdır (Ctrl+P).',
        'Word ve PDF önce önizleme açar ve görünüm kendiliğinden A4 sayfaya geçer; çizim soru kâğıdındaki gibi ince çizgi ve küçük noktalarla basılır. Belge siyah–beyaz gelir, renkli istenirse «Renksiz (siyah–beyaz)» kapatılır; Izgara ile Eksenler ve sayılar kapalı gelir, istenirse açılır; «Dolguları kaldır» seçilebilir; sayfalar küçük resim olarak görünür.',
        'Şekiller ve yazılar belgeye vektör olarak eklenir: PDF’te büyütünce bulanıklaşmaz ve yazılar seçilebilir; Word’de şekil; noktaları, yazıları ve işaretleriyle gruptur, birlikte taşınır; grubun içindeki her parça ayrı seçilip değiştirilir.',
        'Sayfa görünümü: sol üstteki A4 düğmesi (yinele düğmesinin yanında) sayfayı açar ve kapatır. Sayfa açıkken üstte yazı araçları çıkar: yazı ekleme, boy (punto), kalın, eğik, altı çizili, sola / ortaya / sağa hizalama ve renk. Seçili yazı değişir; seçili yazı yoksa sonraki yazının biçimi belirlenir. Word ve PDF’te aynı görünür.',
        'Görünüm > A4 Sayfa: sayfanın yönü ve ölçeği; taşan çizim komşu sayfalara geçer ve Word, PDF, PNG ile yazdırma sayfa sayfa yapılır. A4 açıkken şekillere sağ tıklayıp «A4’e sığdır» ile şekiller 1 ya da 2 sütun hâlinde sayfalara dizilir.',
        'Dosya > Yeni (Ctrl+N): Kaydedilmemiş değişiklik varsa önce kaydetmek isteyip istemediğiniz sorulur.',
      ],
    },
    {
      baslik: 'Yazarak Oluştur',
      metin: [
        'Tuvalin sağ altındaki klavye düğmesi (Ctrl+K) komut kutusunu açar. Ne çizmek istediğinizi Türkçe yazıp Enter\'a basın. Örnekler:',
      ],
      maddeler: YAZARAK_OLUSTUR_ORNEKLERI.map((o) => `«${o}»`),
    },
    {
      baslik: 'Kısayollar',
      metin: [
        `Araç adlarının yanındaki harf, o aracın kısayoludur (ör. ${kisayol('point')}: Nokta, ${kisayol('segment')}: Doğru Parçası, ${kisayol('select')}: Seç ve Taşı). Ctrl+Z geri alır, Ctrl+Y yineler, Del seçiliyi siler. Tam liste: Yardım > Klavye Kısayolları.`,
      ],
    },
    {
      baslik: 'Ayarlar',
      metin: [
        'Ayarlar > Çalışma Alanı Ayarları: arka plan, ızgara, eksenler, dik açı stili, nokta ve yazı boyutları. «Varsayılana Sıfırla» hepsini ilk hâline döndürür.',
      ],
    },
  ];
}
