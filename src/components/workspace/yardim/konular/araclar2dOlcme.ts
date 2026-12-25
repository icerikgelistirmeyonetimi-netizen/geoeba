/**
 * 2B araç yardımı: Ölçme Araçları. Uzunluk, birim, alan, çevre, eğim, trigonometri ve yay ölçümleri
 * WorkspaceContext.handlePointClick ve Canvas.handleObjectMouseDown'daki akışla; cetvel, gönye, açıölçer ve alan
 * modeli MeasurementInstruments.tsx ve olcmeAraclari.ts'teki tutamaç ve sağ tık menüleriyle (cetvelMenusu,
 * iletkiMenusu, gonyeMenusu, alanModeliMenusu) aynıdır. Yuvarlama: olcuYuvarlama.ts (ilkokul tam sayı, diğerleri
 * varsayılan 2 ondalık).
 */
import type { YardimKonusu } from '../yardimTurleri';
import {
  ESITLIK_MADDESI,
  ETIKET_MADDELERI,
  GERI_AL_MADDESI,
  GERI_AL_MADDESI_ILK,
  GRUP,
  ILK,
  LISE,
  OL,
  ORTA,
  ORTAK_MADDELER,
  ORTAK_MADDELER_ILK,
  TEMIZLE_MADDESI,
  kisayolu,
  panelKademeleri,
  surguyeBaglaMaddesi,
} from './aracOrtak';

/** Ölçüm doğru parçasının (Uzunluk Ölç / Birimle Ölç sonucu) menüsü */
const OLCUM_PARCASI_MENUSU = [
  'Uzunluğunu gizle / ölç: Ölçüm etiketini gizler ya da yeniden gösterir.',
  'Uzunluğu ayarla…: İki nokta arasındaki uzunluğu yazdığınız değere getirir (br).',
  ESITLIK_MADDESI,
  surguyeBaglaMaddesi('Uzunluk'),
  ...ORTAK_MADDELER,
];

/** Ölçme aracı (cetvel, gönye, açıölçer, alan modeli) her kademede: sağ tık ya da basılı tutma + alt çubuk düğmeleri */
const ALET_MENUSU_YOLU =
  'Aletin menüsünü açmak için alete sağ tıklayın ya da basılı tutun; dokunmatik tahtada alt çubuktaki «Seçenekler» düğmesi aynı menüyü, «Sil» düğmesi aleti kaldırır.';
const ALET_MENUSU_YOLU_ILK =
  'Aletin menüsü için alete sağ tıkla ya da basılı tut; alttaki çubukta da «Seçenekler» ve «Sil» düğmeleri vardır.';

/* ------------------------------------------------------------------ Uzunluk Ölç */

const uzunlukOlc: YardimKonusu = {
  id: 'arac-measure_distance',
  tur: 'arac',
  arac: 'measure_distance',
  kategori: GRUP.olcme,
  baslik: 'Uzunluk Ölç',
  ozet: 'İki nokta, bir doğru parçası ya da çokgenin bir kenarı seçilince aradaki uzunluğu ölçer ve tuvale yazar.',
  kademeler: panelKademeleri('measure_distance'),
  anahtarSozcukler: [
    'uzunluk ölç', 'uzunluğu ölç', 'kenar uzunluğu', 'iki nokta arası uzaklık', 'mesafe ölç', 'uzaklık', 'kaç birim', 'uzunluk ölçme',
  ],
  kisayol: kisayolu('measure_distance'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Uzunluk Ölç’ü seç.',
        'Ölçmek istediğin kenarın iki köşesine ya da iki noktaya sırayla dokun. Bir şeklin kenarına doğrudan dokunursan o kenar ölçülür.',
        'Uzunluk birim (br) olarak yazılır. Ölçü tam sayı değilse «yaklaşık» denir.',
      ],
      gorsel: {
        dosya: 'uzunluk-olc-ilkokul-kenar.webp',
        aciklama: 'İlkokulda uzunluk birim (br) ile ve tam sayı olarak yazılır; tam değilse «yaklaşık» denir.',
        cekim: 'Kademe: İlkokul. Sahne: kareli zeminde (0, 0), (5, 0), (5, 3), (0, 3) köşeli dikdörtgen (Dikdörtgen aracı). Uzunluk Ölç seçili; alt kenara dokunulmuş, kenarın yanında «5 br» yazıyor ve ipucu çubuğu «Uzunluk ölçümü: 5 br» diyor.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Uzunluk Ölç’ü seçin (kısayol U).',
        'İki noktaya (ya da iki köşeye) sırayla tıklayın. Boş yere tıklarsanız orada yeni bir nokta açılır; imleç ikinci noktaya giderken uzunluk canlı yazılır.',
        'Ya da bir doğru parçasına, çokgenin bir kenarına, doğruya, ışına, yaya ya da daire dilimine doğrudan tıklayın: parçanın ya da kenarın uzunluğu, doğruda iki tanım noktası arası, yayda yay uzunluğu ölçülür.',
        'Sonuç tuvalde bir ölçüm etiketi olarak kalır; ipucu çubuğu da yazar. Etiket sürüklenerek taşınabilir ve noktalar taşındıkça güncellenir.',
      ],
      gorsel: {
        dosya: 'uzunluk-olc-iki-nokta.webp',
        aciklama: 'İki noktaya tıklanınca aralarındaki uzunluk ölçüm parçası olarak tuvalde kalır.',
        cekim: 'Kademe: Ortaokul. Sahne: A(−2; −1) ve B(3, 2) noktaları. Uzunluk Ölç seçili; A’ya tıklanmış, imleç B’nin üstünde: canlı uzunluk önizlemesi (≈ 5,83 br) görünsün.',
        kademeler: OL,
      },
    },
    {
      baslik: 'Birim ve yuvarlama',
      kademeler: ORTA,
      maddeler: [
        'Ortaokulda bütün uzunluklar birim (br) ile yazılır; ekrandaki bir kare 1 br’dir.',
        'Ölçüler varsayılan olarak 2 ondalıkla yazılır; yuvarlanan değer «≈» işaretiyle gösterilir. Tam sayı istenirse Ayarlar’da «Ölçüleri tam sayı yaz» kutusunu işaretleyin.',
      ],
    },
    {
      baslik: 'Birim ve yuvarlama',
      kademeler: LISE,
      maddeler: [
        'Lisede aracın adı «Uzunluk Ölç (cm)»dir ve sonuç cm ile yazılır; kareli zemindeki birimle ölçmek için Birimle Ölç (br) aracını kullanın.',
        'Ölçüler varsayılan olarak 2 ondalıkla yazılır; yuvarlanan değer «≈» işaretiyle gösterilir. Tam sayı istenirse Ayarlar’da «Ölçüleri tam sayı yaz» kutusunu işaretleyin.',
      ],
    },
    {
      baslik: 'İpuçları',
      kademeler: ILK,
      maddeler: ['Aynı kenara yeniden dokunursan yeni ölçü eklenmez; uzunluk zaten etikette yazıyordur.', GERI_AL_MADDESI_ILK],
    },
    {
      baslik: 'İpuçları ve sık yapılan hatalar',
      kademeler: OL,
      maddeler: [
        'Aynı kenar zaten ölçülmüşse yeni etiket açılmaz; ipucu çubuğu «(etikette gösteriliyor)» der.',
        'Uzunluğu kenarın kendisine sağ tıklayarak da ölçebilirsiniz: «Uzunluğunu ölç», çokgende «[AB] kenarını ölç».',
        'İki uç ızgara noktasındaysa uzunluk etiketine sağ tıklayıp «Köklü gösterimi aç» ile √13 br gibi yazdırabilirsiniz.',
        TEMIZLE_MADDESI,
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Ölçülen uzunluk',
      kademeler: ILK,
      maddeler: ['Uzunluğunu gizle: Ölçü yazısını kaldırır; «Uzunluğunu ölç» yeniden gösterir.', ...ORTAK_MADDELER_ILK],
    },
    { nesne: 'Ölçüm parçası (iki nokta arası)', kademeler: OL, maddeler: OLCUM_PARCASI_MENUSU },
    { nesne: 'Uzunluk etiketi', kademeler: OL, maddeler: [...ETIKET_MADDELERI] },
  ],
  komutlar: [
    { ornek: 'Uzunluk Ölç aracını seç', kademeler: ILK },
    { ornek: 'A ile B arasındaki mesafeyi ölç', kademeler: OL },
    { ornek: "AB'nin uzunluğu nedir", kademeler: OL },
    { ornek: 'Üçgenin tüm kenarlarını ölç', kademeler: OL },
    { ornek: 'AB kenarının uzunluğunu göster', kademeler: OL },
    { ornek: 'A noktasının BC doğrusuna uzaklığı ne kadar', kademeler: OL },
    { ornek: 'Kenar uzunluklarını gizle', kademeler: OL },
  ],
  ilgili: ['arac-unit_measure', 'arac-ruler', 'arac-segment', 'kesfet-olcme'],
};

/* ------------------------------------------------------------------ Birimle Ölç */

const birimleOlc: YardimKonusu = {
  id: 'arac-unit_measure',
  tur: 'arac',
  arac: 'unit_measure',
  kategori: GRUP.olcme,
  baslik: 'Birimle Ölç (br)',
  ozet: 'Uzunluğu kareli zeminin birimiyle (br) ölçer: iki nokta, bir doğru parçası ya da çokgenin bir kenarı seçilir, uzunluğun kaç birim olduğu yazılır.',
  kademeler: panelKademeleri('unit_measure'),
  anahtarSozcukler: ['birimle ölç', 'birim kare', 'kaç kare', 'kare sayısı', 'birim uzunluk', 'br', 'standart olmayan birim'],
  kisayol: kisayolu('unit_measure'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Birimle Ölç’ü seç.',
        'Kareli zeminde iki köşeye ya da iki noktaya dokun; ya da bir şeklin kenarına dokun.',
        'Uzunluğun kaç kare kenarı (kaç birim) olduğu yazılır.',
      ],
      gorsel: {
        dosya: 'birimle-olc-ilkokul-kare-say.webp',
        aciklama: 'Birimle Ölç, kenarın kaç kare kenarı uzunluğunda olduğunu yazar.',
        cekim: 'Kademe: İlkokul. Sahne: kareli zeminde (0, 0)–(4, 0) arasında bir kenarı olan kare (Kare aracı, kenar 4). Birimle Ölç seçili; alt kenara dokunulmuş, «4 br» etiketi ve ipucu çubuğu «Birim ölçümü: 4 br» görünsün.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Birimle Ölç (br)’ü seçin (kısayol J).',
        'İki noktaya sırayla tıklayın ya da bir doğru parçasına, çokgen kenarına, doğruya, ışına ya da yaya doğrudan tıklayın.',
        'Uzunluk birim (br) olarak tuvale yazılır; ipucu çubuğu «Birim ölçümü: …» der.',
      ],
    },
    {
      baslik: 'Uzunluk Ölç ile farkı',
      kademeler: LISE,
      metin: 'Lisede Uzunluk Ölç sonucu cm ile yazar; Birimle Ölç her zaman koordinat düzleminin birimiyle (br) ölçer. İki nokta arasındaki uzaklığı analitik incelemede bu araçla ölçün.',
    },
    {
      baslik: 'İpuçları',
      kademeler: OL,
      maddeler: ['Ölçüm etiketini sürükleyerek taşıyabilirsiniz; noktalar taşındıkça değer güncellenir.', TEMIZLE_MADDESI, GERI_AL_MADDESI],
    },
  ],
  sagTik: [
    {
      nesne: 'Ölçülen uzunluk',
      kademeler: ILK,
      maddeler: ['Uzunluğunu gizle: Ölçü yazısını kaldırır.', ...ORTAK_MADDELER_ILK],
    },
    { nesne: 'Ölçüm parçası (iki nokta arası)', kademeler: OL, maddeler: OLCUM_PARCASI_MENUSU },
  ],
  komutlar: [
    { ornek: 'Birimle Ölç aracını seç' },
    { ornek: '[AB] uzunluğunu ölç', kademeler: OL },
    { ornek: 'A ile B arasındaki mesafe', kademeler: OL },
  ],
  ilgili: ['arac-measure_distance', 'arac-area_model', 'kesfet-olcme'],
};

/* ------------------------------------------------------------------ Açıölçer */

const aciolcer: YardimKonusu = {
  id: 'arac-measure_angle',
  tur: 'arac',
  arac: 'measure_angle',
  kategori: GRUP.olcme,
  baslik: 'Açıölçer',
  ozet: 'Tuvale sürüklenebilir bir açıölçer (iletki) koyar: gövdesi taşınır, kolu ve tabanı döndürülür.',
  kademeler: panelKademeleri('measure_angle'),
  anahtarSozcukler: ['açıölçer', 'iletki', 'açı ölçer', 'açı ölç', 'açıölçeri döndür'],
  kisayol: kisayolu('measure_angle'),
  bolumler: [
    {
      baslik: 'Açıölçeri tanıyalım',
      kademeler: ILK,
      metin: 'İlkokulda açıölçer yalnız tanıtılır; açıölçerle açı ölçülmez. Açıölçerin parçalarını inceleyelim.',
      adimlar: [
        'Araçlardan Açıölçer’i seç; tuvale bir açıölçer gelir.',
        'Gövdesini sürükleyerek taşı.',
        'Koldaki tutamaçla kolunu döndür.',
        'Alttaki oklu tutamaçla tabanını döndür.',
      ],
      gorsel: {
        dosya: 'aciolcer-ilkokul-tanitim.webp',
        aciklama: 'İlkokulda açıölçerin gövdesi, kolu ve tabanı incelenir.',
        cekim: 'Kademe: İlkokul. Boş sahne, kareli zemin. Açıölçer aracı seçili; açıölçer tuvalin ortasında, kolu yaklaşık 60° konumunda. Alttaki yönerge çubuğu «Açıölçeri tanı: …» metnini ve «Seçenekler», «Sil» düğmelerini göstersin.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Açıölçer’i seçin (kısayol Shift+G); tuvale bir açıölçer gelir.',
        'Gövdeyi sürükleyerek açıölçerin merkezini açının köşesine getirin.',
        'Alttaki oklu tutamaçla tabanı açının bir koluna çevirin (okuma «Taban …°» yazar).',
        'Koldaki tutamacı sürükleyerek kolu açının diğer koluna getirin; açı kolun yanında derece olarak okunur. Shift basılıyken kol ve taban 5° adımlarla döner.',
      ],
      gorsel: {
        dosya: 'aciolcer-kol-okuma.webp',
        aciklama: 'Açıölçerin merkezi açının köşesinde, tabanı bir kolda; kol sürüklenince açı derece olarak okunur.',
        cekim: 'Kademe: Ortaokul. Sahne: köşesi B(0, 0) olan, kolları B’den A(4, 0) ve C(2; 3,46) yönünde iki doğru parçası (60° açı). Açıölçer seçili; merkezi B’de, tabanı [AB] boyunca, kol [BC] boyunca sürüklenirken «60°» okuması görünsün.',
        kademeler: OL,
      },
    },
    {
      baslik: 'Üç noktayla ölçmek',
      kademeler: OL,
      adimlar: [
        'Açıölçer seçiliyken açının bir kolundaki noktaya tıklayın.',
        'Sonra açının köşesine (tepe noktasına) tıklayın.',
        'Son olarak diğer koldaki noktaya tıklayın: açı ölçülür ve tuvalde kalır; ipucu çubuğu «Açı ölçümü: …» der. Noktalar taşındıkça açı güncellenir.',
      ],
    },
    {
      baslik: 'İpuçları',
      kademeler: OL,
      maddeler: [
        ALET_MENUSU_YOLU,
        'Menüdeki «Açıyı tuvale ekle», açıölçerin gösterdiği açıyı tuvale açı olarak çizer (açı 0° iken soluktur).',
        'Bir köşede birden çok açı varsa köşe noktasına sağ tıklayıp «Açı ölç ▸» ile hangi açıyı ölçeceğinizi seçebilirsiniz.',
        'Açıölçeri kaldırmak için başka bir araç seçin ya da menüden «Sil»i seçin.',
      ],
    },
    {
      baslik: 'İpuçları',
      kademeler: ILK,
      maddeler: [ALET_MENUSU_YOLU_ILK, 'Menüdeki «Tabanı yatay yap» açıölçeri düz durur hâle getirir.'],
    },
  ],
  sagTik: [
    {
      nesne: 'Açıölçer',
      kademeler: ILK,
      maddeler: [
        'Tabanı yatay yap: Açıölçerin tabanını düz (yatay) yapar.',
        'Ortaya getir: Açıölçeri ekranın ortasına getirir.',
        'Sil: Açıölçeri kaldırır.',
      ],
    },
    {
      nesne: 'Açıölçer',
      kademeler: OL,
      maddeler: [
        'Açı ▸ 0° · 30° · 45° · 60° · 90° · 120° · 135° · 150° · 180° · Açıyı yaz…: Kolu seçilen açıya getirir; «Açıyı yaz…» 0 ile 180 arasında bir açı ister.',
        'Tabanı yatay yap: Tabanı 0°’ye döndürür.',
        'Ölçüyü göster: Kolun yanındaki derece yazısını açar ya da kapatır.',
        'Açıyı tuvale ekle: Açıölçerin gösterdiği açıyı tuvale açı olarak çizer.',
        'Ortaya getir: Açıölçeri görünen alanın ortasına getirir.',
        'Sil: Açıölçeri kaldırır.',
      ],
    },
    {
      nesne: 'Ölçülen açı (üç noktayla)',
      kademeler: OL,
      maddeler: [
        'Açıyı ayarla…: «Açı (derece)» kutusuna yazdığınız ölçüye göre açının bir kolunu döndürür.',
        'İç açı / dış açı: İç açı ile dış açı (360° − iç açı) arasında geçer.',
        'Açı değerini gizle / göster: Derece yazısını kaldırır ya da geri getirir.',
        ESITLIK_MADDESI,
        surguyeBaglaMaddesi('Açı ölçüsü (°)'),
        ...ORTAK_MADDELER,
      ],
    },
  ],
  komutlar: [
    { ornek: 'açıölçer aracını seç' },
    { ornek: 'açı ölçeri aç' },
    { ornek: 'ABC açısını ölç', kademeler: OL },
    { ornek: 'B açısını ölç', kademeler: OL },
    { ornek: 'Üçgenin tüm açılarını göster', kademeler: OL },
    { ornek: 'A köşesi kaç derecedir', kademeler: OL },
  ],
  ilgili: ['arac-angle', 'arac-setsquare', 'arac-rotate', 'kesfet-olcme'],
};

/* ------------------------------------------------------------------ Açı Oluştur */

const aciOlustur: YardimKonusu = {
  id: 'arac-angle',
  tur: 'arac',
  arac: 'angle',
  kategori: GRUP.olcme,
  baslik: 'Açı Oluştur',
  ozet: 'Üç noktaya sırayla tıklayarak kollarıyla birlikte bir açı çizer ve ölçüsünü yazar; ortadaki nokta açının köşesidir.',
  kademeler: panelKademeleri('angle'),
  anahtarSozcukler: ['açı çiz', 'açı oluştur', 'üç noktadan açı', 'açının kolları', 'açı ölçüsü', 'dar açı', 'geniş açı', 'dik açı', 'açıyı canlandır'],
  kisayol: kisayolu('angle'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Açı Oluştur’u seçin (kısayol A). Alt çubuk «3 nokta seçin» ve seçilen sayıyı (1/3, 2/3) yazar.',
        'Açının bir kolundaki noktaya tıklayın.',
        'Açının köşesine (tepe noktasına) tıklayın.',
        'Diğer koldaki noktaya tıklayın: kollar doğru parçası olarak çizilir, açı yayı ve ölçüsü görünür (ör. «∠ABC = 60° açısı oluşturuldu»).',
      ],
      gorsel: {
        dosya: 'aci-olustur-sag-tik.webp',
        aciklama: 'Açıya sağ tıklayınca ölçüsünü ayarlama, sürgüyle canlandırma ve iç / dış açı seçenekleri çıkar.',
        cekim: 'Kademe: Lise. Sahne: Açı Oluştur ile A(4, 0), B(0, 0), C(2, 3) noktalarından kurulmuş ∠ABC. Açı yayına sağ tıklanmış; menüde «Açıyı ayarla…», «Canlandır (Sürgüye Bağla)…», «İç açı / dış açı», «Açı değerini gizle», «Eşitlik işareti», «Sürgüye bağla» görünüyor.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Noktaları Seç ve Taşı (V) ile sürükleyin; açının ölçüsü canlı değişir.',
        'Sağ tık > «Açıyı ayarla…» ile açıyı tam bir ölçüye (ör. 75°) getirin.',
        'Sağ tık > «Canlandır (Sürgüye Bağla)…» ile açının bir kolunu bir sürgüye bağlayın; sürgü oynadıkça açı açılıp kapanır. Sürgü yoksa yazdığınız adla oluşturulur.',
        'İç açı ile dış açı arasında geçmek için sağ tık > «İç açı / dış açı».',
        'Eş açıları eşitlik işaretiyle gösterin; açıortayını İnşa Araçları’ndaki Açıortay ile çizin.',
      ],
    },
    {
      baslik: 'İpuçları',
      maddeler: [
        'Ölçüsü belli bir açı için yazarak komut verin: «60 derecelik açı çiz», «saat yönünde 75 derecelik açı çiz».',
        'Aynı noktaya iki kez tıklarsanız açı kurulmaz; ipucu «Üç FARKLI nokta seçmelisiniz» der.',
        TEMIZLE_MADDESI,
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Açı',
      maddeler: [
        'Açıyı ayarla…: «Açı (derece)» kutusuna yazdığınız ölçüye göre açının bir kolunu döndürür.',
        'Canlandır (Sürgüye Bağla)…: «Sürgü Değişkeni / Adı» kutusuna bir ad (ör. α) yazın; açının bir kolu o sürgüye bağlanır, sürgü yoksa oluşturulur.',
        'Animasyonu Aç (α) · Sürgü Değişkenini Değiştir (α)… · Sürgü Bağlantısını Kaldır: Açı bir sürgüye bağlıysa görünür.',
        'İç açı / dış açı: İç açı ile dış açı (360° − iç açı) arasında geçer.',
        'Açı değerini gizle / göster: Derece yazısını kaldırır ya da geri getirir.',
        ESITLIK_MADDESI,
        surguyeBaglaMaddesi('Açı ölçüsü (°)'),
        ...ORTAK_MADDELER,
      ],
    },
    { nesne: 'Açı etiketi', maddeler: [...ETIKET_MADDELERI.slice(0, 2)] },
  ],
  komutlar: [
    { ornek: 'ABC açısını çiz' },
    { ornek: '60 derecelik açı çiz' },
    { ornek: 'A köşeli 45 derecelik açı' },
    { ornek: 'dik açı çiz' },
    { ornek: 'saat yönünde 75 derecelik açı çiz' },
    { ornek: 'kolları 6 birim olan 50 derecelik açı çiz' },
    { ornek: 'ABC açısını 60 derece yap' },
    { ornek: 'B açısını dış açı yap' },
  ],
  ilgili: ['arac-measure_angle', 'arac-angle_bisector', 'arac-slider', 'arac-trig_ratios'],
};

/* ------------------------------------------------------------------ Alanı Bul */

const alaniBul: YardimKonusu = {
  id: 'arac-measure_area',
  tur: 'arac',
  arac: 'measure_area',
  kategori: GRUP.olcme,
  baslik: 'Alanı Bul',
  ozet: 'Bir çokgene, çembere ya da daire dilimine tıklayınca alanını hesaplayıp tuvale yazar; doğru parçalarıyla kapalı bir bölgenin içine tıklayınca o bölgenin alanını ölçer.',
  kademeler: panelKademeleri('measure_area'),
  anahtarSozcukler: ['alan bul', 'alan hesapla', 'alanı ölç', 'alan kaç', 'dairenin alanı', 'üçgenin alanı', 'bölgenin alanı', 'br²'],
  kisayol: kisayolu('measure_area'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Alanı Bul’u seçin (kısayol M). Alt çubuk «Alanını görmek istediğiniz çokgene ya da şekle dokunun» der.',
        'Bir çokgene, çembere (daire) ya da daire dilimine tıklayın: alan şeklin yanına ayrı, sürüklenebilir bir etiketle yazılır; ipucu çubuğu da değeri söyler.',
        'Çokgen çizilmemişse köşe noktalarına sırayla tıklayın ve ilk köşeye yeniden tıklayarak bölgeyi kapatın; alan ölçülür.',
        'Doğru parçalarıyla kapatılmış bir bölgenin içine tıklarsanız o bölgenin alanı ölçülür; köşeler taşındıkça ölçü güncellenir.',
      ],
      gorsel: {
        dosya: 'alani-bul-bolge.webp',
        aciklama: 'Doğru parçalarıyla kapanan bölgenin içine tıklanınca bölgenin alanı yazılır.',
        cekim: 'Kademe: Ortaokul. Sahne: A(0, 0), B(5, 0), C(4, 3), D(1, 3) noktalarını sırayla birleştiren dört doğru parçası — çokgen değil, dört ayrı parça. Alanı Bul seçili; bölgenin içine tıklanmış, alan etiketi ve ipucu çubuğu «Kapalı bölgenin ölçüsü tuvale yazıldı…» görünsün.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Şeklin köşelerini sürükleyin; alan etiketi canlı güncellenir.',
        'Alan etiketini sürükleyerek başka yere taşıyın; sağ tıklayıp «Etiketi düzenle…» ile yazısını değiştirin.',
        'Alanı gizlemek için yazarak «ABC’nin alanını gizle» komutunu verin.',
        'Aynı şekle yeniden tıklarsanız yeni etiket açılmaz; var olan etiket kısa süre vurgulanır ve ipucu «(etikette gösteriliyor)» der.',
      ],
    },
    {
      baslik: 'Yuvarlama',
      maddeler: [
        'Alan varsayılan olarak 2 ondalıkla, birim kare (br²) olarak yazılır; yuvarlanan değer «≈» işaretiyle gösterilir.',
        'Ayarlar’daki «Ölçüleri tam sayı yaz» kutusu işaretliyse sonuç tam sayıya yuvarlanır.',
      ],
    },
    {
      baslik: 'İpuçları ve sık yapılan hatalar',
      maddeler: [
        'Köşeler aynı doğru üzerindeyse alan sıfırdır ve bölge kapanmaz.',
        'Bir çokgenin alanını şeklin kendi menüsünden de ölçebilirsiniz: sağ tık > «Alanını ölç».',
        'Bağlamlar sekmesi seçili şeklin alanını, çevresini ve kenarlarını bir arada listeler.',
        TEMIZLE_MADDESI,
      ],
    },
  ],
  sagTik: [{ nesne: 'Alan etiketi', maddeler: [...ETIKET_MADDELERI.slice(0, 2)] }],
  komutlar: [
    { ornek: "ABC'nin alanı kaç?" },
    { ornek: 'Üçgenin alanını yaz' },
    { ornek: 'Çemberin alanını hesapla' },
    { ornek: 'Daire diliminin alanı nedir' },
    { ornek: 'ABC üçgeninin alanını ve çevresini hesapla' },
    { ornek: "ABC'nin alanını gizle" },
    { ornek: "ABC'nin alanını 24 yap", aciklama: 'Şekli büyütüp küçülterek istenen alana getirir.' },
    { ornek: 'Heron formülüyle alanı hesapla', kademeler: LISE },
  ],
  ilgili: ['arac-measure_perimeter', 'arac-area_model', 'arac-polygon', 'kesfet-olcme'],
};

/* ------------------------------------------------------------------ Çevre Hesapla */

const cevreHesapla: YardimKonusu = {
  id: 'arac-measure_perimeter',
  tur: 'arac',
  arac: 'measure_perimeter',
  kategori: GRUP.olcme,
  baslik: 'Çevre Hesapla',
  ozet: 'Bir şekle dokununca kenar uzunluklarının toplamını (çevresini) hesaplar ve tuvale yazar.',
  kademeler: panelKademeleri('measure_perimeter'),
  anahtarSozcukler: ['çevre hesapla', 'çevre uzunluğu', 'çevresini ölç', 'kenarların toplamı', 'şeklin etrafı', 'çevre kaç'],
  kisayol: kisayolu('measure_perimeter'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Çevre Hesapla’yı seçelim.',
        'Çevresini ölçmek istediğimiz şekle dokunalım.',
        'Sonucu birim (br) olarak görelim: Şeklin bütün kenarlarının toplamı yazılır. Sonuç tam sayı değilse «yaklaşık» denir.',
      ],
      maddeler: ['Bu araç üçgen, kare ve dikdörtgen gibi kenarlı şekillerin çevresini ölçer; çemberi ölçmez.'],
      gorsel: {
        dosya: 'cevre-hesapla-ilkokul.webp',
        aciklama: 'Şekle dokununca çevresi birim (br) olarak yazılır.',
        cekim: 'Kademe: İlkokul. Sahne: kareli zeminde 4 × 3 dikdörtgen (Dikdörtgen aracı, (0, 0)’dan (4, 3)’e sürüklenmiş). Çevre Hesapla seçili; dikdörtgene dokunulmuş, çevre etiketi «14 br» ve ipucu çubuğu görünsün.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Çevre Hesapla’yı seçin (kısayol Shift+U).',
        'Bir çokgene, çembere ya da daire dilimine tıklayın: çevre uzunluğu ayrı, sürüklenebilir bir etiketle yazılır.',
        'Çokgen çizilmemişse köşelere sırayla tıklayıp ilk köşeye dönerek bölgeyi kapatın; ya da doğru parçalarıyla kapalı bir bölgenin içine tıklayın.',
      ],
      gorsel: {
        dosya: 'cevre-hesapla-cokgen.webp',
        aciklama: 'Çokgene tıklanınca çevre etiketi şeklin yanında görünür ve köşeler taşındıkça güncellenir.',
        cekim: 'Kademe: Ortaokul. Sahne: A(0, 0), B(5, 0), C(4, 3), D(1, 3) köşeli ABCD çokgeni. Çevre Hesapla ile çokgene tıklanmış; çevre etiketi ve ipucu çubuğu «… — etiketi sürükleyerek taşıyabilirsiniz» görünsün.',
        kademeler: OL,
      },
    },
    {
      baslik: 'Sonra neler yapabilirsin',
      kademeler: ILK,
      maddeler: [
        'Şeklin köşelerini Seç ve Taşı ile sürükle: Çevre de değişir.',
        'Kenarları tek tek görmek için şekle sağ tıklayıp «Tüm kenarları ölç»e dokun; toplamın çevreye eşit olduğunu karşılaştır.',
        GERI_AL_MADDESI_ILK,
      ],
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      kademeler: OL,
      maddeler: [
        'Köşeleri sürükleyin; çevre canlı güncellenir. Etiketi sürükleyerek taşıyabilir, sağ tıklayıp «Etiketi düzenle…» ile yazısını değiştirebilirsiniz.',
        'Aynı şekle yeniden tıklarsanız yeni etiket açılmaz; var olan etiket vurgulanır.',
        'Çevre 2 ondalıkla yazılır («≈» yuvarlanmış değeri gösterir); tam sayı için Ayarlar’daki «Ölçüleri tam sayı yaz».',
      ],
    },
  ],
  sagTik: [
    { nesne: 'Çevre etiketi', kademeler: OL, maddeler: [...ETIKET_MADDELERI.slice(0, 2)] },
  ],
  komutlar: [
    { ornek: 'Şeklin etrafının toplamı ne kadar', kademeler: ILK },
    { ornek: 'ABC çevresini ölç', kademeler: OL },
    { ornek: 'Çemberin çevresini ölç', kademeler: OL },
    { ornek: 'ABC üçgeninin alanını ve çevresini hesapla', kademeler: OL },
  ],
  ilgili: ['arac-measure_area', 'arac-measure_distance', 'arac-polygon', 'kesfet-olcme'],
};

/* ------------------------------------------------------------------ Eğim Ölç */

const egimOlc: YardimKonusu = {
  id: 'arac-measure_slope',
  tur: 'arac',
  arac: 'measure_slope',
  kategori: GRUP.olcme,
  baslik: 'Eğim Ölç',
  ozet: 'İki noktaya tıklayınca bu noktalardan geçen doğrunun eğimini m = Δy/Δx olarak hesaplar ve tuvalde canlı bir etiketle gösterir.',
  kademeler: panelKademeleri('measure_slope'),
  anahtarSozcukler: ['eğim ölç', 'eğim hesapla', 'doğrunun eğimi', 'm = Δy/Δx', 'dikliği ölç', 'eğim kaç'],
  kisayol: kisayolu('measure_slope'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Eğim Ölç’ü seçin (kısayol Shift+E).',
        'Birinci noktaya, sonra ikinci noktaya tıklayın (boş yere tıklarsanız yeni nokta açılır).',
        'Eğim etiketi (ör. «AB eğimi») tuvale eklenir; ipucu çubuğu «AB eğimi = 0,5» gibi değeri yazar. Noktalar taşındıkça etiket güncellenir.',
      ],
      gorsel: {
        dosya: 'egim-olc-etiket.webp',
        aciklama: 'İki noktadan geçen doğrunun eğimi canlı bir etiketle gösterilir.',
        cekim: 'Kademe: Ortaokul. Sahne: A(−2; −1) ve B(2, 1) noktalarından geçen AB doğrusu, eksenler ve kareli zemin açık. Eğim Ölç ile A ve B’ye tıklanmış; eğim etiketi ve ipucu çubuğu «AB eğimi = 0,5» görünsün.',
      },
    },
    {
      baslik: 'Bilmeniz gerekenler',
      maddeler: [
        'Dikey doğrunun eğimi tanımsızdır; ipucu çubuğu bunu söyler.',
        'Noktalara ters sırayla tıklamak aynı doğrunun eğimini verir; eğim ikinci kez ölçülmez («AB eğimi zaten ölçülmüş»).',
        'Eğim etiketine sağ tıklayıp «Ölçümü gizle», «Etiketi düzenle…» seçilebilir.',
      ],
    },
    {
      baslik: 'İpuçları',
      maddeler: ['Doğrunun denklemini de görmek için doğruya sağ tıklayıp «Denklemi göster»i seçin.', TEMIZLE_MADDESI],
    },
  ],
  sagTik: [
    {
      nesne: 'Eğim etiketi',
      maddeler: [
        'Ölçümü gizle / Ölçümü göster: Eğim değerini gizler ya da gösterir.',
        ...ETIKET_MADDELERI.slice(0, 2),
        ...ORTAK_MADDELER.filter((m) => !m.startsWith('Yalnızca')),
      ],
    },
  ],
  komutlar: [
    { ornek: "AB'nin eğimini ölç" },
    { ornek: 'AB doğrusunun eğimi kaç' },
    { ornek: 'AB doğrusunun denklemini göster' },
    { ornek: "eğimi 2 olan ve A'dan geçen doğru" },
  ],
  ilgili: ['arac-line', 'arac-function', 'arac-slider'],
};

/* ------------------------------------------------------------------ Trig. Oranlar */

const trigOranlar: YardimKonusu = {
  id: 'arac-trig_ratios',
  tur: 'arac',
  arac: 'trig_ratios',
  kategori: GRUP.olcme,
  baslik: 'Trig. Oranlar',
  ozet: 'Bir kola, açının köşesine ve diğer kola tıklayınca açının sinüs, cosinüs ve tanjant değerlerini yazar; üçgen dikse kenar oranlarını da gösterir.',
  kademeler: panelKademeleri('trig_ratios'),
  anahtarSozcukler: ['trigonometrik oranlar', 'sin cos tan', 'sinüs', 'cosinüs', 'kosinüs', 'tanjant', 'dik üçgende oranlar', 'karşı kenar bölü hipotenüs'],
  kisayol: kisayolu('trig_ratios'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Trig. Oranlar’ı seçin (kısayol Shift+T).',
        'Açının bir kolundaki noktaya, sonra AÇININ KÖŞESİNE, sonra diğer koldaki noktaya tıklayın.',
        'Açının ölçüsü ve sin, cos, tan değerleri etiket olarak yazılır; üçgen dikse kenar oranları (ör. karşı / hipotenüs) da gösterilir. Noktalar taşındıkça değerler güncellenir.',
      ],
      gorsel: {
        dosya: 'trig-oranlar-dik-ucgen.webp',
        aciklama: 'Dik üçgende açının sin, cos, tan değerleri ve kenar oranları birlikte yazılır.',
        cekim: 'Kademe: Lise. Sahne: A(0, 0), B(4, 0), C(4, 3) köşeli dik üçgen. Trig. Oranlar ile C, A, B noktalarına sırayla tıklanmış (köşe A); oran etiketleri ve ipucu çubuğu «… dik üçgen: kenar oranları da gösteriliyor» görünsün.',
      },
    },
    {
      baslik: 'Bilmeniz gerekenler',
      maddeler: [
        'Üçgenin dik olması gerekmez: oranlar açıdan hesaplanır; dik üçgende kenar oranları ayrıca yazılır.',
        'Oran etiketleri ayrı ayrı gizlenebilir; gizlediklerinizi geri getirmek için ölçüme sağ tıklayıp «Gizlenen oranları göster»i seçin.',
        'Yuvarlanan değerler «≈» işaretiyle yazılır.',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Trigonometrik oran ölçümü',
      maddeler: [
        'Ölçümü gizle / Ölçümü göster: Bütün oranları gizler ya da gösterir.',
        'Gizlenen oranları göster: Tek tek gizlenen oranları geri getirir (gizlenen oran varsa görünür).',
        ...ORTAK_MADDELER.filter((m) => !m.startsWith('Yalnızca')),
      ],
    },
  ],
  komutlar: [
    { ornek: 'ABC açısının trigonometrik oranları' },
    { ornek: 'sin cos tan değerleri' },
    { ornek: 'B açısının sinüsünü hesapla' },
    { ornek: 'ABC açısının sin cos tan değerlerini göster' },
    { ornek: 'trig oranlar aracını aç' },
  ],
  ilgili: ['arac-angle', 'arac-measure_angle', 'arac-function'],
};

/* ------------------------------------------------------------------ Yay Ölç */

const yayOlc: YardimKonusu = {
  id: 'arac-measure_arc',
  tur: 'arac',
  arac: 'measure_arc',
  kategori: GRUP.olcme,
  baslik: 'Yay Ölç',
  ozet: 'Aynı çemberin üzerindeki iki noktaya tıklayınca aralarındaki yayın uzunluğunu ve ölçüsünü (derece) yazar; çember bölünmez.',
  kademeler: panelKademeleri('measure_arc'),
  anahtarSozcukler: ['yay ölç', 'yay uzunluğu', 'yayın ölçüsü', 'merkez açı', 'büyük yay', 'küçük yay', 'yarım çember'],
  kisayol: kisayolu('measure_arc'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Yay Ölç’ü seçin (kısayol Shift+K).',
        'Çemberin üzerindeki bir noktaya tıklayın (çemberin çizgisine değil, noktaya). Nokta bir çemberin üzerinde değilse ipucu uyarır.',
        'Aynı çemberin üzerindeki ikinci noktaya tıklayın: aralarındaki küçük yayın uzunluğu ve derecesi bir rozetle yazılır.',
        'Büyük yayı ölçmek için rozete sağ tıklayıp «Büyük yayı ölç»ü seçin (yarım çemberde «Diğer yarım çemberi ölç»).',
      ],
      gorsel: {
        dosya: 'yay-olc-rozet.webp',
        aciklama: 'İki nokta arasındaki yay rozetle ölçülür; rozete sağ tıklayınca büyük yaya geçilir.',
        cekim: 'Kademe: Ortaokul. Sahne: M(0, 0) merkezli, yarıçapı 3 olan çember; üzerinde B(3, 0) ve D(0, 3) noktaları. Yay Ölç ile B ve D’ye tıklanmış; BD yay rozeti (yay uzunluğu ve 90°) görünüyor, rozete sağ tıklanmış ve «Büyük yayı ölç» maddesi seçili.',
      },
    },
    {
      baslik: 'Başka yollar',
      maddeler: [
        'Çembere sağ tıklayıp «Yay ölç ▸» alt menüsünden bir nokta çiftini seçin.',
        'Bir noktaya sağ tıklayınca o noktanın çemberdeki diğer noktalarla yaptığı yaylar «Yay ölç ▸» altında listelenir.',
        'Seç ve Taşı ile Shift basılıyken iki nokta seçip birine sağ tıklayın: «BD yayını ölç».',
      ],
    },
    {
      baslik: 'İpuçları ve sık yapılan hatalar',
      maddeler: [
        'Çemberin kendisine tıklamak yay ölçmez; çemberin üzerine önce Nokta aracıyla nokta koyun.',
        'İki nokta aynı çemberin üzerinde değilse ilk nokta seçili kalır; doğru ikinci noktaya tıklayın ya da «Temizle» ile baştan başlayın.',
        'Ölçümü kaldırmak için rozete tıklayın ya da sağ tık > «Sil».',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Yay ölçümü (rozet)',
      maddeler: [
        'Büyük yayı ölç / Küçük yayı ölç / Diğer yarım çemberi ölç: Aynı iki nokta arasındaki öbür yaya geçer.',
        ESITLIK_MADDESI,
        ...ORTAK_MADDELER.filter((m) => !m.startsWith('Yalnızca')),
      ],
    },
  ],
  komutlar: [
    { ornek: 'BD yayını ölç' },
    { ornek: 'BD büyük yayını ölç' },
    { ornek: 'B ile D arasındaki yayı ölç' },
    { ornek: 'BD yayı kaç derece' },
    { ornek: 'BD yayının uzunluğunu bul' },
    { ornek: 'BD yayı ölçümünü gizle' },
  ],
  ilgili: ['arac-circle', 'arac-arc', 'arac-sector', 'kesfet-olcme'],
};

/* ------------------------------------------------------------------ Alanı Modelle */

const alaniModelle: YardimKonusu = {
  id: 'arac-area_model',
  tur: 'arac',
  arac: 'area_model',
  kategori: GRUP.olcme,
  baslik: 'Alanı Modelle',
  ozet: 'Tuvale birim karelerden oluşan sürüklenebilir bir alan modeli koyar; sütun ve satır sayısı tutamaçla değişir, alan birim karelerle okunur.',
  kademeler: panelKademeleri('area_model'),
  anahtarSozcukler: ['alan modeli', 'birim kare', 'birim karelerle alan', 'sütun satır', 'kareli model', 'alanı kaplama'],
  kisayol: kisayolu('area_model'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Alanı Modelle’yi seç; tuvale birim karelerden oluşan bir model gelir.',
        'Gövdesinden tutup sürükleyerek taşı.',
        'Sağ üst köşedeki tutamacı sürükle: Sütun ve satır sayısı değişir.',
        'Modelin kaç birim kare olduğu yazılır (ör. «12 birim kare»).',
      ],
      gorsel: {
        dosya: 'alani-modelle-ilkokul.webp',
        aciklama: 'Köşe tutamacı sürüklenince birim kare sayısı yazılır.',
        cekim: 'Kademe: İlkokul. Boş sahne, kareli zemin. Alanı Modelle seçili; model 4 sütun × 3 satır, sağ üst köşe tutamacı sürüklenirken «12 birim kare» okuması görünsün.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ORTA,
      adimlar: [
        'Araç panelinden Alanı Modelle’yi seçin (kısayol Shift+Q); tuvale 4 × 3 birim karelik bir model gelir.',
        'Gövdeyi sürükleyerek taşıyın.',
        'Sağ üst köşedeki tutamaçla sütun ve satır sayısını değiştirin (en çok 15 × 15); okuma «4 × 3 = 12 birim kare» biçimindedir.',
        'Modeli kalıcı bir dikdörtgene çevirmek için sağ tıklayıp «Çokgen olarak ekle»yi seçin.',
      ],
      gorsel: {
        dosya: 'alani-modelle-menu.webp',
        aciklama: 'Alan modelinin menüsünde sütun / satır ekleme, hazır boyutlar, alan ve çevre gösterme seçenekleri vardır.',
        cekim: 'Kademe: Ortaokul. Alanı Modelle seçili; 5 × 4 model, «Alanı göster» ve «Çevreyi göster» açık. Modele sağ tıklanmış; menüde «Sütun ekle», «Sütun çıkar», «Satır ekle», «Satır çıkar», «Hazır boyutlar», «Alanı göster», «Çevreyi göster», «Çokgen olarak ekle», «Ortaya getir», «Sil» görünüyor.',
        kademeler: ORTA,
      },
    },
    {
      baslik: 'İpuçları',
      kademeler: ILK,
      maddeler: [
        ALET_MENUSU_YOLU_ILK,
        'Menüdeki «Sütun ekle», «Satır ekle» ve «Hazır boyutlar» modeli hızlıca değiştirir. «Çevreyi göster» çevresini de yazar.',
        '«Çokgen olarak ekle» modeli tuvalde kalıcı bir dikdörtgen yapar.',
      ],
    },
    {
      baslik: 'İpuçları',
      kademeler: ORTA,
      maddeler: [
        ALET_MENUSU_YOLU,
        'Paralelkenarın alanını keşfetmek için modeli paralelkenarın yanına koyup karşılaştırın.',
        'Yazarak da model oluşturabilirsiniz: «4 x 3 alan modeli oluştur» (bu komut doğrudan dikdörtgen çokgeni ekler).',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Alan modeli',
      maddeler: [
        'Sütun ekle · Sütun çıkar · Satır ekle · Satır çıkar: Modeli birer birim büyütür ya da küçültür (1 ile 15 arası).',
        'Hazır boyutlar ▸ 2 × 3 · 3 × 4 · 4 × 5 · 5 × 6 · 6 × 8 · 10 × 10: Modeli seçilen boyuta getirir.',
        'Alanı göster: Birim kare sayısını gösterir ya da gizler.',
        'Çevreyi göster: Çevre uzunluğunu da yazar ya da gizler.',
        'Çokgen olarak ekle: Modeli tuvalde kalıcı bir dikdörtgen çokgen olarak ekler.',
        'Ortaya getir: Modeli görünen alanın ortasına getirir.',
        'Sil: Modeli kaldırır.',
      ],
    },
  ],
  komutlar: [
    { ornek: '4 x 3 alan modeli oluştur' },
    { ornek: '5 sütun 2 satırlık alan modeli çiz' },
    { ornek: 'alan modeli çiz' },
    { ornek: '2x7 alan modeli oluştur' },
  ],
  ilgili: ['arac-unit_measure', 'arac-measure_perimeter', 'arac-polygon'],
};

/* ------------------------------------------------------------------ Cetvel */

const cetvel: YardimKonusu = {
  id: 'arac-ruler',
  tur: 'arac',
  arac: 'ruler',
  kategori: GRUP.olcme,
  baslik: 'Cetvel',
  ozet: 'Tuvale sürüklenebilir, döndürülebilir bir cetvel koyar; uzunlukları birim çentikleriyle okumak ve cetvelin kenarını doğru parçası olarak eklemek için.',
  kademeler: panelKademeleri('ruler'),
  anahtarSozcukler: ['cetvel', 'cetvelle ölç', 'cetvel döndür', 'cetveli uzat', 'çentik', 'uzunluk okuma'],
  kisayol: kisayolu('ruler'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Cetvel’i seç; tuvale bir cetvel gelir.',
        'Gövdesinden tutup sürükleyerek taşı; sıfır çizgisini ölçeceğin kenarın başına getir.',
        'Sağ uçtaki tutamaçla cetvelin boyunu, alttaki oklu tutamaçla yönünü değiştir.',
        'Kenarın bittiği çentiği oku. Cetvelde tam ve yarım birim çentikleri vardır.',
      ],
      gorsel: {
        dosya: 'cetvel-ilkokul-olcme.webp',
        aciklama: 'Cetvelin sıfır çizgisi kenarın başına konur, kenarın bittiği çentik okunur.',
        cekim: 'Kademe: İlkokul. Sahne: kareli zeminde (0, 0)–(6, 0) kenarlı bir dikdörtgen (6 × 2). Cetvel seçili, sıfırı (0, 0) köşesinde ve alt kenar boyunca yerleştirilmiş; cetvelin 6 çentiği kenarın ucunda görünsün.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ORTA,
      adimlar: [
        'Araç panelinden Cetvel’i seçin (kısayol Z); tuvale 8 br’lik bir cetvel gelir.',
        'Gövdeyi sürükleyerek taşıyın.',
        'Sağ uçtaki tutamaçla boyunu değiştirin (2 ile 35 br arası; okuma «… br»).',
        'Alttaki oklu tutamaçla cetveli döndürün; Shift basılıyken 15° adımlarla döner ve açı okunur.',
      ],
      gorsel: {
        dosya: 'cetvel-menu.webp',
        aciklama: 'Cetvelin menüsünde hazır boylar, yatay / dikey yapma ve doğru parçası olarak ekleme seçenekleri vardır.',
        cekim: 'Kademe: Ortaokul. Cetvel seçili, 10 br, yaklaşık 30° döndürülmüş. Cetvele sağ tıklanmış; menüde «Uzunluk ▸», «1 br uzat», «1 br kısalt», «Yatay yap (0°)», «Dikey yap (90°)», «Doğru parçası olarak ekle», «Ortaya getir», «Sil» görünüyor.',
        kademeler: ORTA,
      },
    },
    {
      baslik: 'İpuçları',
      kademeler: ILK,
      maddeler: [ALET_MENUSU_YOLU_ILK, 'Menüdeki «Yatay yap» ve «Dikey yap» cetveli düz koyar; «Doğru parçası olarak ekle» cetvelin kenarı boyunca bir çizgi çizer.'],
    },
    {
      baslik: 'İpuçları',
      kademeler: ORTA,
      maddeler: [
        ALET_MENUSU_YOLU,
        '«Doğru parçası olarak ekle» cetvelin ölçü kenarı boyunca, cetvelin boyunda bir doğru parçası çizer.',
        'Kesin ölçüm için Uzunluk Ölç aracını kullanın; cetvel okuma ve tahmin çalışması içindir.',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Cetvel',
      kademeler: ILK,
      maddeler: [
        'Uzunluk ▸ 5 br · 8 br · 10 br · 12 br · 15 br · 20 br · Uzunluğu yaz…: Cetvelin boyunu seçer.',
        '1 br uzat · 1 br kısalt: Cetveli bir birim uzatır ya da kısaltır.',
        'Yatay yap · Dikey yap: Cetveli düz ya da dik koyar.',
        'Doğru parçası olarak ekle: Cetvelin kenarı boyunca çizgi çizer.',
        'Ortaya getir: Cetveli ekranın ortasına getirir.',
        'Sil: Cetveli kaldırır.',
      ],
    },
    {
      nesne: 'Cetvel',
      kademeler: ORTA,
      maddeler: [
        'Uzunluk ▸ 5 br · 8 br · 10 br · 12 br · 15 br · 20 br · Uzunluğu yaz…: Cetvelin boyunu seçer ya da yazdırır (2 ile 35 br).',
        '1 br uzat · 1 br kısalt: Boyu bir birim değiştirir.',
        'Yatay yap (0°) · Dikey yap (90°): Cetveli yatay ya da dikey konuma döndürür.',
        'Doğru parçası olarak ekle: Cetvelin ölçü kenarı boyunca doğru parçası çizer.',
        'Ortaya getir: Cetveli görünen alanın ortasına getirir.',
        'Sil: Cetveli kaldırır.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'cetveli getir' },
    { ornek: 'cetveli kaldır' },
  ],
  ilgili: ['arac-setsquare', 'arac-measure_distance', 'arac-unit_measure'],
};

/* ------------------------------------------------------------------ Gönye */

const gonye: YardimKonusu = {
  id: 'arac-setsquare',
  tur: 'arac',
  arac: 'setsquare',
  kategori: GRUP.olcme,
  baslik: 'Gönye',
  ozet: 'Tuvale dik köşeli bir gönye koyar: dik açıları sınamak, dikme ve yükseklik çizimini göstermek için; gövdesi taşınır, dik köşesi etrafında döner.',
  kademeler: panelKademeleri('setsquare'),
  anahtarSozcukler: ['gönye', 'dik açı', 'dik açıyı kontrol et', 'dikme', 'yükseklik', 'üçgen cetvel'],
  kisayol: kisayolu('setsquare'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Gönye’yi seç; tuvale bir gönye gelir.',
        'Gövdesinden tutup sürükleyerek taşı.',
        'Oklu tutamaçla gönyeyi dik köşesi etrafında döndür. Gönye çeyrek dönüşlerle döner.',
        'Gönyenin dik köşesini bir şeklin köşesine koy: Köşe gönyeye tam uyuyorsa dik açıdır.',
      ],
      gorsel: {
        dosya: 'gonye-ilkokul-dik-aci.webp',
        aciklama: 'Gönyenin dik köşesi dikdörtgenin köşesine tam uyar: Bu köşe dik açıdır.',
        cekim: 'Kademe: İlkokul. Sahne: kareli zeminde 5 × 3 dikdörtgen, sol alt köşesi (0, 0). Gönye seçili, dik köşesi dikdörtgenin (0, 0) köşesine oturtulmuş.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Gönye’yi seçin (kısayol Shift+Z); tuvale bir gönye gelir.',
        'Gövdeyi sürükleyerek taşıyın.',
        'Oklu tutamaçla gönyeyi dik köşesi etrafında döndürün; Shift basılıyken 15° adımlarla döner ve açı okunur.',
        'Dik köşeyi bir köşeye, bir kenarı bir doğruya oturtarak dikliği sınayın.',
      ],
      gorsel: {
        dosya: 'gonye-yukseklik.webp',
        aciklama: 'Gönyenin bir kenarı tabana oturtulunca diğer kenarı yükseklik doğrultusunu gösterir.',
        cekim: 'Kademe: Ortaokul. Sahne: A(0, 0), B(6, 0), C(2, 4) köşeli ABC üçgeni. Gönye seçili; dik köşesi (2, 0)’da, bir kenarı [AB] üzerinde, diğer kenarı C’ye doğru dik duruyor.',
        kademeler: OL,
      },
    },
    {
      baslik: 'İpuçları',
      kademeler: ILK,
      maddeler: [ALET_MENUSU_YOLU_ILK, 'Menüdeki «Döndür» ile gönyeyi çeyrek ya da yarım dönüş çevirebilirsin; «Başlangıçtaki gibi» ilk duruşuna döndürür.'],
    },
    {
      baslik: 'İpuçları',
      kademeler: OL,
      maddeler: [
        ALET_MENUSU_YOLU,
        'Gönye bir çizim aracı değil, yönlendirme aletidir; dik doğruyu çizmek için Dik Doğru aracını kullanın.',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Gönye',
      kademeler: ILK,
      maddeler: [
        'Döndür ▸ Çeyrek dönüş (saat yönünde) · Çeyrek dönüş (saat yönünün tersine) · Yarım dönüş · Başlangıçtaki gibi: Gönyeyi çevirir.',
        'Ortaya getir: Gönyeyi ekranın ortasına getirir.',
        'Sil: Gönyeyi kaldırır.',
      ],
    },
    {
      nesne: 'Gönye',
      kademeler: OL,
      maddeler: [
        'Döndür ▸ 0° · 45° · 90° · 135° · 180° · 225° · 270° · 315°: Gönyeyi seçilen açıya döndürür.',
        'Ortaya getir: Gönyeyi görünen alanın ortasına getirir.',
        'Sil: Gönyeyi kaldırır.',
      ],
    },
  ],
  komutlar: [{ ornek: 'gönyeyi getir' }],
  ilgili: ['arac-ruler', 'arac-perpendicular', 'arac-measure_angle'],
};

export const OLCME_KONULARI: readonly YardimKonusu[] = [
  uzunlukOlc, birimleOlc, aciolcer, aciOlustur, alaniBul, cevreHesapla, egimOlc, trigOranlar, yayOlc, alaniModelle, cetvel, gonye,
];
