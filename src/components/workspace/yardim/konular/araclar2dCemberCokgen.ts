/**
 * 2B araç yardımı: Çember Araçları (Yarıçapla Çember, 3 Noktalı Çember, Yay, Daire Dilimi, Elips) ve Düzgün Çokgenler
 * (Düzgün Çokgen, Kare, Dikdörtgen). Pencereler: CircleRadiusDialog.tsx, RegularPolygonDialog.tsx; kare penceresi ve
 * tıklamayla eklenen standart boyutlar WorkspaceContext.handleCanvasClick; sürükleyerek çizim Canvas.surukleyerekOlustur.
 */
import type { YardimKonusu, YardimSagTik } from '../yardimTurleri';
import {
  ESITLIK_MADDESI,
  ETIKET_MADDELERI,
  GERI_AL_MADDESI,
  GERI_AL_MADDESI_ILK,
  GRUP,
  ILK,
  IZ_MADDELERI,
  LISE,
  OL,
  ORTAK_MADDELER,
  TEMIZLE_MADDESI,
  cokgenSagTik,
  kisayolu,
  panelKademeleri,
  surguyeBaglaMaddesi,
} from './aracOrtak';

/** Yay ve daire diliminin ortak ölçüm maddeleri (Canvas.tsx 'arc' | 'sector' dalı) */
const YAY_DILIM_OLCULERI = [
  'Açısını ölç (merkez açı) / Merkez açıyı gizle: Merkez açıyı gösterir ya da gizler (yarım çemberde 180°).',
  'İç açı / dış açı: Merkez açı görünürken merkez açı ile tamamlayanı (360° − açı) arasında geçer.',
  'Yay uzunluğunu ölç / gizle: Yayın uzunluğunu yazar.',
  'Yarıçap uzunluğunu ölç / gizle: Yarıçapı yazar.',
  'Kiriş / çap uzunluğunu ölç · Kiriş uzunluğunu gizle: Yayın iki ucunu birleştiren kirişin uzunluğunu yazar (yarım çemberde çap).',
];

/** Çember menüsü (Yarıçapla Çember, 3 Noktalı Çember) */
function cemberSagTik(surguVar: boolean): YardimSagTik[] {
  return [
    {
      nesne: 'Çember',
      maddeler: [
        'Alanını ölç: Dairenin alanını yazar.',
        'Çevresini ölç: Çemberin uzunluğunu yazar.',
        'Yarıçap uzunluğunu ölç / gizle: Yarıçap etiketini gösterir ya da gizler.',
        'B – C noktalarından iki yaya ayır: Çemberin üzerinde en az iki nokta varsa çemberi iki yaya böler.',
        'Yay ölç ▸: Çemberin üzerindeki nokta çiftleri arasındaki küçük yayları listeler; çember bölünmeden ölçülür.',
        'Yarıçapı ayarla…: «Yarıçap» kutusuna yazdığınız değere göre çemberi büyütür ya da küçültür (br).',
        ...(surguVar ? [surguyeBaglaMaddesi('Yarıçap')] : []),
        ...IZ_MADDELERI,
        ...ORTAK_MADDELER,
      ],
    },
    { nesne: 'Alan, çevre ya da yarıçap etiketi', maddeler: [...ETIKET_MADDELERI.slice(0, 2)] },
    {
      nesne: 'Çember (denklem)',
      kademeler: LISE,
      maddeler: ['Denklemi göster / gizle: Çemberin denklemini, ör. (x − 1)² + (y − 2)² = 9, çemberin yanına yazar ya da kaldırır; denklemle çizilen çemberde açık gelir.'],
    },
  ];
}

/* ------------------------------------------------------------------ Yarıçapla Çember */

const yaricaplaCember: YardimKonusu = {
  id: 'arac-circle_radius',
  tur: 'arac',
  arac: 'circle_radius',
  kategori: GRUP.cember,
  baslik: 'Yarıçapla Çember',
  ozet: 'Merkeze tıklayıp yarıçapı sayı olarak yazarak tam istenen büyüklükte çember çizer.',
  kademeler: panelKademeleri('circle_radius'),
  anahtarSozcukler: ['yarıçapla çember', 'yarıçapı verilen çember', 'merkez ve yarıçap', 'r = 3 çember', 'birim çember', 'ölçülü çember'],
  kisayol: kisayolu('circle_radius'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Yarıçapla Çember’i seçin (kısayol Shift+C). Alt çubuk «Merkez olacak yere tıklayın» der.',
        'Merkez olacak yere tıklayın. «Çember Çiz (merkez + yarıçap)» penceresi merkezin koordinatlarını yazarak açılır.',
        '«Yarıçap (r)» kutusuna yarıçapı yazın (0,25 ile 12 br arası) ya da 1–6 arasındaki hazır düğmelerden birini seçin.',
        '«Çemberi Çiz»e basın: merkez noktası ve sabit yarıçaplı çember eklenir (ör. «A Çemberi (r = 3)»).',
      ],
      gorsel: {
        dosya: 'yaricapla-cember-penceresi.webp',
        aciklama: 'Merkeze tıklanınca yarıçapın yazıldığı pencere açılır; hazır değer düğmeleri de vardır.',
        cekim: 'Kademe: Lise. Eksenler açık. Yarıçapla Çember seçili; (0; 0) noktasına tıklanmış, «Çember Çiz (merkez + yarıçap)» penceresi açık, kutuda 1 yazıyor (birim çember).',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Merkezi Seç ve Taşı (V) ile sürükleyin; çember yarıçapını koruyarak kayar.',
        'Yarıçapı değiştirmek için çembere sağ tıklayıp «Yarıçapı ayarla…»yı seçin ya da «çemberin yarıçapını 4 yap» yazın.',
        'Yarıçapı bir sürgüye bağlayın (sağ tık > «Sürgüye bağla ▸ Yarıçap») ve sürgüyle büyütüp küçültün.',
        'Alanını, çevresini, yayları sağ tık menüsünden ölçün.',
      ],
    },
    {
      baslik: 'İpuçları',
      maddeler: [
        'Yarıçap bir noktayla belirlenecekse Çember aracını kullanın.',
        'Pencereyi yazarak da açabilirsiniz: «Yarıçapla çember penceresini aç».',
      ],
    },
  ],
  sagTik: cemberSagTik(true),
  komutlar: [
    { ornek: 'Yarıçapı 3 olan çember çiz' },
    { ornek: 'A merkezli, yarıçapı 4 olan çember oluştur' },
    { ornek: 'Merkezi orijin olan 5 birim yarıçaplı çember çiz' },
    { ornek: 'Çevresi 6π olan çember çiz', kademeler: LISE },
    { ornek: 'Birim çember çiz', kademeler: LISE },
    { ornek: 'Yarıçapla çember penceresini aç' },
    { ornek: 'çemberin yarıçapını 4 yap' },
  ],
  ilgili: ['arac-circle', 'arac-circle_3points', 'arac-compass', 'arac-slider'],
};

/* ------------------------------------------------------------------ 3 Noktalı Çember */

const ucNoktaliCember: YardimKonusu = {
  id: 'arac-circle_3points',
  tur: 'arac',
  arac: 'circle_3points',
  kategori: GRUP.cember,
  baslik: '3 Noktalı Çember',
  ozet: 'Üç noktaya tıklayınca bu üç noktadan geçen çemberi (üçgenin çevrel çemberi) çizer; noktalar taşındıkça çember yeniden kurulur.',
  kademeler: panelKademeleri('circle_3points'),
  anahtarSozcukler: ['üç noktadan geçen çember', 'çevrel çember', 'üçgenin çevrel çemberi', '3 noktalı çember'],
  kisayol: kisayolu('circle_3points'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden 3 Noktalı Çember’i seçin (kısayol Shift+O). Alt çubuk «Üç noktaya tıklayın» ve seçilen sayıyı yazar.',
        'Üç noktaya sırayla tıklayın (var olan noktalar ya da boş yerler).',
        'Üç noktadan geçen çember çizilir; üç nokta çemberin üzerindedir ve sürüklenince çember onlara uyar.',
      ],
      gorsel: {
        dosya: 'uc-noktali-cember-cevrel.webp',
        aciklama: 'Üçgenin üç köşesine tıklanınca çevrel çember çizilir.',
        cekim: 'Kademe: Lise. Sahne: A(−3; −1), B(3; −1), C(1; 3) köşeli ABC üçgeni. 3 Noktalı Çember ile A, B, C’ye tıklanmış; çevrel çember çizili ve seçili.',
      },
    },
    {
      baslik: 'İpuçları ve sık yapılan hatalar',
      maddeler: [
        'Yazarak da çizilir: «3 noktalı çember çiz» yazınca nokta yoksa üç nokta kendiliğinden yerleştirilir; noktalar seçiliyse onlar kullanılır.',
        'Üç nokta aynı doğru üzerindeyse çember çizilemez; ipucu çubuğu bunu söyler.',
        'Çevrel çemberin merkezini görmek için «ABC’nin çevrel çemberini çiz» ya da «çevrel çemberin merkezini bul» yazın.',
        'Aynı noktaya iki kez tıklarsanız «Üç FARKLI nokta seçmelisiniz» uyarısı çıkar.',
        TEMIZLE_MADDESI,
      ],
    },
  ],
  sagTik: cemberSagTik(false),
  komutlar: [
    { ornek: '3 noktalı çember çiz', aciklama: 'Nokta yoksa üç noktayı kendisi yerleştirir; noktaları sürükleyerek çemberi değiştirin.' },
    { ornek: 'A, B ve C noktalarından geçen çember çiz', aciklama: 'A, B, C sahnede yoksa üçü de yerleştirilir.' },
    { ornek: "ABC'nin çevrel çemberini çiz" },
    { ornek: 'üçgenin çevrel çemberini merkeziyle birlikte çiz' },
    { ornek: 'çevrel çemberin merkezini bul' },
  ],
  ilgili: ['arac-circle', 'arac-perp_bisector', 'kesfet-yazarak-komut'],
};

/* ------------------------------------------------------------------ Yay */

const yay: YardimKonusu = {
  id: 'arac-arc',
  tur: 'arac',
  arac: 'arc',
  kategori: GRUP.cember,
  baslik: 'Yay',
  ozet: 'Merkez, başlangıç ve bitiş noktasına tıklayınca saat yönünün tersine bir çember yayı çizer; merkez açısı, yay uzunluğu ve kirişi ölçülür.',
  kademeler: panelKademeleri('arc'),
  anahtarSozcukler: ['yay çiz', 'çember yayı', 'merkez açı', 'yay uzunluğu', 'yarım çember', 'kiriş'],
  kisayol: kisayolu('arc'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Yay’ı seçin (kısayol Y). Alt çubuk sırayı ve seçilen sayıyı (0/3 …) yazar.',
        'Önce yayın merkezine tıklayın.',
        'Sonra başlangıç noktasına tıklayın: yarıçapı merkezle bu nokta arasındaki uzaklık belirler.',
        'Son olarak bitiş yönüne tıklayın: yay saat yönünün tersine çizilir. Üçüncü nokta yalnız açıyı belirler; yeni açılmış bir noktaysa yayın üzerine oturtulur.',
      ],
      gorsel: {
        dosya: 'yay-uc-tiklama.webp',
        aciklama: 'Merkez, başlangıç ve bitiş yönüyle saat yönünün tersine yay çizilir.',
        cekim: 'Kademe: Ortaokul. Yay aracıyla M(0; 0), B(3; 0) ve C(0; 3) yönüne tıklanmış; 90°’lik yay çizili. Yaya sağ tıklanmış; menüde «Açısını ölç (merkez açı)», «Yay uzunluğunu ölç», «Yarıçap uzunluğunu ölç», «Kiriş / çap uzunluğunu ölç» görünüyor.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Başlangıç ya da bitiş noktasını sürükleyerek açıyı, merkezi sürükleyerek yayın yerini değiştirin.',
        'Merkez açısını, yay uzunluğunu, yarıçapı ve kirişi sağ tık menüsünden ölçün.',
        'Yarıçapı ya da merkez açısını bir sürgüye bağlayıp yayı sürgüyle açın ve kapatın.',
        'Yayın üzerine nokta koyup yayı o noktadan ikiye ayırabilirsiniz.',
      ],
    },
    { baslik: 'Döndürmek', kademeler: LISE, metin: 'Döndürme aracı yayı kendi merkezi etrafında döndürür; yarıçap ve merkez açı korunur.' },
    {
      baslik: 'İpuçları',
      maddeler: [
        'Yay hep saat yönünün tersine çizilir; ters yöndeki yay için başlangıç ile bitişin sırasını değiştirin.',
        'İçi dolu dilim için Daire Dilimi aracını kullanın.',
        TEMIZLE_MADDESI,
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Yay',
      maddeler: [
        ...YAY_DILIM_OLCULERI,
        'P noktasından ikiye ayır: Yayın üzerinde nokta varsa yayı o noktadan iki yaya böler.',
        ESITLIK_MADDESI,
        surguyeBaglaMaddesi('Yarıçap · Merkez açısı (°)'),
        ...IZ_MADDELERI,
        ...ORTAK_MADDELER,
      ],
    },
  ],
  komutlar: [
    { ornek: 'Yarıçapı 3 olan 90 derecelik yay çiz' },
    { ornek: "A merkezli B'den C'ye yay çiz" },
    { ornek: 'A merkezli 120 derecelik yay çiz' },
    { ornek: 'Yarım çember çiz' },
    { ornek: 'A, B ve C noktalarından geçen yay çiz' },
    { ornek: 'Yay uzunluğunu göster' },
    { ornek: 'Merkez açısını göster' },
  ],
  ilgili: ['arac-sector', 'arac-measure_arc', 'arac-compass', 'arac-circle'],
};

/* ------------------------------------------------------------------ Daire Dilimi */

const daireDilimi: YardimKonusu = {
  id: 'arac-sector',
  tur: 'arac',
  arac: 'sector',
  kategori: GRUP.cember,
  baslik: 'Daire Dilimi',
  ozet: 'Yay aracıyla aynı üç tıklamayla (merkez, başlangıç, bitiş) içi dolu bir daire dilimi çizer; alanı, çevresi ve merkez açısı ölçülür.',
  kademeler: panelKademeleri('sector'),
  anahtarSozcukler: ['daire dilimi', 'pasta dilimi', 'dilimin alanı', 'yarım daire', 'çeyrek daire', 'merkez açı'],
  kisayol: kisayolu('sector'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Daire Dilimi’ni seçin (kısayol Shift+Y).',
        'Merkeze, sonra başlangıç noktasına, sonra bitiş yönüne tıklayın.',
        'İçi dolu dilim saat yönünün tersine çizilir.',
      ],
      gorsel: {
        dosya: 'daire-dilimi-alan.webp',
        aciklama: 'Daire diliminin alanı, merkez açısı ve yay uzunluğu birlikte gösterilebilir.',
        cekim: 'Kademe: Ortaokul. Daire Dilimi ile M(0; 0), B(4; 0) ve 120° yönündeki C noktasına tıklanmış. Sağ tık menüsünden «Alanını ölç» ve «Yay uzunluğunu ölç» seçilmiş; alan, merkez açı ve yay uzunluğu etiketleri görünsün.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Noktaları sürükleyerek dilimin açısını ve yarıçapını değiştirin; ölçüler canlı güncellenir.',
        'Alanını, çevresini, merkez açısını, yay uzunluğunu ve kirişini sağ tık menüsünden ölçün.',
        'Merkez açısını bir sürgüye bağlayıp dilimi sürgüyle büyütün; dairenin alanıyla oranını keşfedin.',
        'Alanı Bul ve Çevre Hesapla araçları da dilime tıklayınca çalışır.',
      ],
    },
    { baslik: 'İpuçları', maddeler: ['Yarım ya da çeyrek daire için yazarak komut verin: «Yarım daire çiz», «Çeyrek daire çiz».', TEMIZLE_MADDESI] },
  ],
  sagTik: [
    {
      nesne: 'Daire dilimi',
      maddeler: [
        ...YAY_DILIM_OLCULERI,
        'Çevresini ölç / Çevre uzunluğunu gizle: Dilimin çevresini (iki yarıçap + yay) yazar.',
        'Alanını ölç: Dilimin alanını yazar.',
        ESITLIK_MADDESI,
        surguyeBaglaMaddesi('Yarıçap · Merkez açısı (°)'),
        ...IZ_MADDELERI,
        ...ORTAK_MADDELER,
      ],
    },
  ],
  komutlar: [
    { ornek: '60 derecelik daire dilimi çiz' },
    { ornek: 'Yarım daire çiz' },
    { ornek: 'Çeyrek daire çiz' },
    { ornek: "A merkezli B'den C'ye daire dilimi oluştur" },
    { ornek: 'Yarıçapı 4 olan 135° daire dilimi çiz' },
    { ornek: 'Daire diliminin alanı nedir' },
  ],
  ilgili: ['arac-arc', 'arac-measure_area', 'arac-measure_perimeter'],
};

/* ------------------------------------------------------------------ Elips */

/** Elips hiçbir kademenin panelinde yoktur; yalnız "Tüm araçlar"da görünür (kademeler boş). */
const elips: YardimKonusu = {
  id: 'arac-ellipse',
  tur: 'arac',
  arac: 'ellipse',
  kategori: GRUP.cember,
  baslik: 'Elips',
  ozet: 'Tuvalde sürükleyerek çizilen kutuya içten teğet bir elips çizer; yarıçapları ve dönme açısı sonradan değiştirilir.',
  kademeler: panelKademeleri('ellipse'),
  anahtarSozcukler: ['elips çiz', 'oval', 'yatay yarıçap', 'dikey yarıçap', 'elipsin alanı', 'büyük eksen', 'küçük eksen'],
  kisayol: kisayolu('ellipse'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Elips’i seçin (kısayol E).',
        'Bir köşeden karşı köşeye sürükleyin: sürüklediğiniz kutuya içten teğet elips çizilir; yarıçaplar kutunun yarı kenarlarıdır (0,1 br’ye yuvarlanır).',
        'Yalnızca tıklarsanız tıkladığınız yer merkez olmak üzere a = 3 br, b = 2 br’lik elips eklenir.',
      ],
      gorsel: {
        dosya: 'elips-kutu-surukleme.webp',
        aciklama: 'Sürüklenen kutuya içten teğet elips çizilir.',
        cekim: 'Kademe: Tüm araçlar. Elips aracıyla (−4; −2)’den (4; 2)’ye kutu sürüklenirken (bırakılmadan) çek; kutu ve elips önizlemesi görünsün.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Merkezi Seç ve Taşı (V) ile sürükleyerek elipsi taşıyın.',
        'Yarıçapları sağ tık menüsündeki «Yatay yarıçapı (a) ayarla…» ve «Dikey yarıçapı (b) ayarla…» ile değiştirin.',
        'Alanını ve çevresini sağ tık menüsünden ölçün.',
        'Döndürme aracıyla elipsi döndürün; yarıçapları ve dönme açısını sürgüye bağlayın.',
        'Elipsin doğrularla kesişimini Kesiştir aracıyla bulun (elips–çember ve elips–elips kesişimi hesaplanmaz).',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Elips',
      maddeler: [
        'Alanını ölç: Elipsin alanını yazar.',
        'Çevresini ölç: Elipsin çevre uzunluğunu yazar.',
        'Yatay yarıçapı (a) ayarla… · Dikey yarıçapı (b) ayarla…: Yarıçapı yazdığınız değere getirir (br).',
        surguyeBaglaMaddesi('Yatay yarıçap · Dikey yarıçap · Dönme açısı (°)'),
        ...IZ_MADDELERI,
        ...ORTAK_MADDELER,
      ],
    },
  ],
  komutlar: [
    { ornek: 'Elips çiz' },
    { ornek: 'Yarıçapları 4 ve 2 olan elips çiz' },
    { ornek: '(2; 1) merkezli, yarıçapları 5 ve 3 olan elips çiz' },
    { ornek: '30 derece eğik elips çiz' },
    { ornek: 'elipsin yarıçaplarını 4 ve 2 yap' },
    { ornek: 'x^2/16 + y^2/9 = 1 elipsini çiz' },
  ],
  ilgili: ['arac-circle', 'arac-rotate', 'arac-intersect'],
};

/* ------------------------------------------------------------------ Düzgün Çokgen */

const duzgunCokgen: YardimKonusu = {
  id: 'arac-regular_polygon',
  tur: 'arac',
  arac: 'regular_polygon',
  kategori: GRUP.cokgen,
  baslik: 'Düzgün Çokgen',
  ozet: 'Kenar sayısını ve büyüklüğünü seçtiğiniz düzgün çokgeni (eşkenar üçgen, kare, beşgen, altıgen …) tabanı yatay olarak çizer.',
  kademeler: panelKademeleri('regular_polygon'),
  anahtarSozcukler: ['düzgün çokgen', 'düzgün beşgen', 'düzgün altıgen', 'düzgün sekizgen', 'eşkenar üçgen', 'kenar sayısı', 'eşit kenarlı çokgen'],
  kisayol: kisayolu('regular_polygon'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Düzgün Çokgen’i seç; «Düzgün Çokgen Çiz» penceresi açılır.',
        '«Kenar Sayısı» kutusunu eksi ve artı düğmeleriyle ayarla ya da «Sık Kullanılan Çokgenler»den birine dokun (3 Gen, 4 Gen, 5 Gen, 6 Gen, 8 Gen).',
        '«Büyüklük» çubuğuyla şeklin büyüklüğünü seç.',
        '«Çokgeni Çiz»e bas. İstersen tuvale dokun: Pencere yeniden açılır ve şekil dokunduğun yere çizilir.',
      ],
      maddeler: ['İlkokulda en çok sekizgen (8 kenar) çizilir.'],
      gorsel: {
        dosya: 'duzgun-cokgen-ilkokul-pencere.webp',
        aciklama: 'İlkokulda pencerede kenar sayısı ve büyüklük seçilir; en çok sekizgen çizilir.',
        cekim: 'Kademe: İlkokul. Düzgün Çokgen aracı seçilmiş, «Düzgün Çokgen Çiz» penceresi açık: Kenar Sayısı 6, «6 Gen» çipi seçili, Büyüklük 3. Pencerede «Matematiksel Özellikler» kartı yok.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Düzgün Çokgen’i seçin (kısayol Shift+P); «Düzgün Çokgen Çiz» penceresi açılır.',
        '«Kenar Sayısı (N)» kutusuna 3 ile 30 arasında bir tam sayı yazın ya da −/+ düğmelerini ve «Sık Kullanılan Çokgenler» çiplerini (3 Gen … 12 Gen) kullanın.',
        '«Büyüklük» kutusu ya da çubuğuyla merkezden köşeye uzaklığı seçin (0,5 ile 10 br).',
        '«Matematiksel Özellikler» kartında bir iç açı, bir dış açı, iç açılar toplamı ve köşegen sayısı yazar.',
        '«Çokgeni Çiz»e basın. Tuvale tıklarsanız pencere tıkladığınız yeri merkez alarak yeniden açılır.',
      ],
      gorsel: {
        dosya: 'duzgun-cokgen-pencere-ozellikler.webp',
        aciklama: 'Pencere kenar sayısına göre iç açıyı, dış açıyı, iç açılar toplamını ve köşegen sayısını yazar.',
        cekim: 'Kademe: Ortaokul. Düzgün Çokgen aracı seçilmiş; pencerede Kenar Sayısı 5, Büyüklük 3; «Matematiksel Özellikler» kartında «Bir İç Açı: 108°», «Bir Dış Açı: 72°», «İç Açılar Toplamı: 540°», «Köşegen Sayısı: 5» görünsün.',
        kademeler: OL,
      },
    },
    {
      baslik: 'Şekil nasıl çizilir',
      kademeler: OL,
      metin: 'Düzgün çokgen ders kitabı düzeninde çizilir: tabanı yataydır, A köşesi sol alttadır, köşeler saat yönünün tersine adlandırılır. Köşe koordinatları yuvarlanmaz; bütün kenarlar eşit kalır.',
    },
    {
      baslik: 'Sonra neler yapabilirsin',
      kademeler: ILK,
      maddeler: [
        'Şekli içinden tutup Seç ve Taşı ile taşı; bir köşeyi sürüklersen şekil artık düzgün olmayabilir.',
        'Kenarlarını ölçmek için şekle sağ tıklayıp «Tüm kenarları ölç»e dokun: Bütün kenarların eşit olduğunu gör.',
        'Simetri doğrularını Simetri Keşfet aracıyla ara.',
      ],
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      kademeler: OL,
      maddeler: [
        'Şekli içinden sürükleyerek taşıyın. Tek bir köşeyi sürüklerseniz köşeler bağımsız olduğu için çokgen düzgünlüğünü kaybeder.',
        'Kenarları, alanı, çevreyi ve köşe açılarını ölçün; eş kenarlar otomatik eşitlik çentiği alır.',
        'Yansıma aracıyla simetriğini çizin.',
      ],
    },
    { baslik: 'Döndürmek', kademeler: LISE, metin: 'Döndürme aracıyla çokgeni merkezi ya da seçtiğiniz bir nokta etrafında döndürün; düzgün n-genin 360°/n döndürülünce kendisiyle çakıştığını gösterin.' },
    { baslik: 'İpuçları', kademeler: ILK, maddeler: [GERI_AL_MADDESI_ILK] },
    {
      baslik: 'İpuçları',
      kademeler: OL,
      maddeler: [
        'Belli bir kenar uzunluğuyla çizmek için yazarak komut verin: «Kenar uzunluğu 2 olan düzgün sekizgen çiz».',
        'Bir kenarı verilen düzgün çokgen için: «AB kenarlı düzgün altıgen çiz».',
        GERI_AL_MADDESI,
      ],
    },
  ],
  sagTik: cokgenSagTik('Düzgün çokgen'),
  komutlar: [
    { ornek: 'Düzgün beşgen çiz' },
    { ornek: 'Düzgün altıgen çiz' },
    { ornek: 'Düzgün çokgen penceresini aç' },
    { ornek: '6 kenarlı düzgün çokgen çiz', kademeler: OL },
    { ornek: 'Kenar uzunluğu 2 olan düzgün sekizgen çiz', kademeler: OL },
    { ornek: 'AB kenarlı düzgün altıgen çiz', kademeler: OL },
    { ornek: '12 kenarlı düzgün çokgen çiz', kademeler: OL },
    { ornek: 'Yarıçapı 3 olan düzgün 7-gen çiz', kademeler: LISE },
  ],
  ilgili: ['arac-polygon', 'arac-square', 'arac-symmetry', 'arac-rotate'],
};

/* ------------------------------------------------------------------ Kare */

const kare: YardimKonusu = {
  id: 'arac-square',
  tur: 'arac',
  arac: 'square',
  kategori: GRUP.cokgen,
  baslik: 'Kare',
  ozet: 'Bir köşeye tıklayıp kenar uzunluğunu yazarak ya da köşeden sürükleyerek kare çizer.',
  kademeler: panelKademeleri('square'),
  anahtarSozcukler: ['kare çiz', 'kenar uzunluğu', 'eşit kenarlı dörtgen', 'kare oluştur', 'kenarı 4 olan kare'],
  kisayol: kisayolu('square'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Kare’yi seç.',
        'Karenin sol alt köşesi olacak yere dokun.',
        'Açılan pencereye kenar uzunluğunu yaz ve onayla: Kare sağa ve yukarı doğru çizilir.',
        'İstersen köşeden basılı tutup sürükleyerek de çizebilirsin.',
      ],
      gorsel: {
        dosya: 'kare-ilkokul-pencere.webp',
        aciklama: 'Köşeye dokununca kenar uzunluğunun yazıldığı pencere açılır.',
        cekim: 'Kademe: İlkokul. Kareli zemin. Kare aracıyla (0; 0) köşesine dokunulmuş; «Kare» penceresi açık, «Kenar uzunluğu» kutusunda 3 yazıyor.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Kare’yi seçin (kısayol K). Alt çubuk «Karenin sol alt köşesine dokunun ve kenar uzunluğunu yazın» der.',
        'Sol alt köşeye tıklayın; «Kare» penceresindeki «Kenar uzunluğu» kutusuna değeri yazın (önerilen 4 br, en çok 100). Sayı yerine işlem ya da sürgü adı da yazılabilir; o anki değeri kullanılır.',
        'Kare sağa ve yukarı doğru çizilir (ör. «Kare oluşturuldu (a = 4 br)»).',
        'Ya da köşeden sürükleyin: sürüklenen yatay ve dikey uzaklıktan büyük olanı kenar olur (0,1 br’ye yuvarlanır).',
      ],
    },
    {
      baslik: 'Sonra neler yapabilirsin',
      kademeler: ILK,
      maddeler: [
        'Kareyi içinden tutup Seç ve Taşı ile taşı.',
        'Bir köşeyi sürüklersen şekil artık kare olmayabilir; bunu dene ve kenarlarını ölç.',
        'Kenarlarını ölçmek için sağ tıklayıp «Tüm kenarları ölç»e, çevresini görmek için «Çevresini ölç»e dokun.',
      ],
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      kademeler: OL,
      maddeler: [
        'Kareyi içinden sürükleyerek taşıyın; köşeler bağımsız olduğu için tek bir köşeyi sürüklerseniz şekil kare olmaktan çıkar.',
        'Kenar uzunluğunu sonradan değiştirmek için «karenin kenarını 5 yap» yazın.',
        'Kenarları, alanı, çevreyi ve köşegenleri ölçün («karenin köşegenlerini çiz»).',
        'Kenarları sürgüye bağlı kare için «sürgülü kare çiz» yazın.',
      ],
    },
  ],
  sagTik: cokgenSagTik('Kare'),
  komutlar: [
    { ornek: 'Kare çiz' },
    { ornek: 'Kenar uzunluğu 4 olan kare çiz' },
    { ornek: 'Alanı 16 olan kare çiz', kademeler: OL },
    { ornek: 'Köşegeni 6 olan kare çiz', kademeler: OL },
    { ornek: 'AB kenarlı kare çiz', kademeler: OL },
    { ornek: 'karenin kenarını 5 yap', kademeler: OL },
    { ornek: 'karenin köşegenlerini çiz', kademeler: OL },
    { ornek: 'sürgülü kare çiz', kademeler: OL },
  ],
  ilgili: ['arac-rectangle', 'arac-regular_polygon', 'arac-polygon', 'arac-measure_area'],
};

/* ------------------------------------------------------------------ Dikdörtgen */

const dikdortgen: YardimKonusu = {
  id: 'arac-rectangle',
  tur: 'arac',
  arac: 'rectangle',
  kategori: GRUP.cokgen,
  baslik: 'Dikdörtgen',
  ozet: 'Bir köşeden karşı köşeye sürükleyerek dikdörtgen çizer; yalnızca tıklanırsa hazır boyutlu bir dikdörtgen eklenir.',
  kademeler: panelKademeleri('rectangle'),
  anahtarSozcukler: ['dikdörtgen çiz', 'en boy', 'uzun kenar kısa kenar', 'dikdörtgen oluştur', 'dörtgen'],
  kisayol: kisayolu('rectangle'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Dikdörtgen’i seç.',
        'Bir köşeden karşı köşeye sürükleyerek çiz.',
        'Yalnızca dokunursan hazır bir dikdörtgen eklenir.',
      ],
      gorsel: {
        dosya: 'dikdortgen-ilkokul-surukle.webp',
        aciklama: 'Bir köşeden karşı köşeye sürükleyerek dikdörtgen çizilir.',
        cekim: 'Kademe: İlkokul. Kareli zemin. Dikdörtgen aracıyla (0; 0)’dan (5; 3)’e sürüklenirken (bırakılmadan) çek; önizleme ve boyut yazısı görünsün.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Dikdörtgen’i seçin (kısayol Shift+D).',
        'Bir köşeden karşı köşeye sürükleyin; boyutlar 0,1 br’ye yuvarlanır (ör. «Dikdörtgen oluşturuldu (5 x 3 br)»).',
        'Yalnızca tıklarsanız tıkladığınız yer merkez olmak üzere 6 × 4 br’lik dikdörtgen eklenir.',
      ],
    },
    {
      baslik: 'Sonra neler yapabilirsin',
      kademeler: ILK,
      maddeler: [
        'Dikdörtgeni içinden tutup Seç ve Taşı ile taşı.',
        'Kenarlarını ölç: Karşılıklı kenarların eşit olduğunu gör.',
        'Gönyeyle köşelerinin dik açı olduğunu sına.',
      ],
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      kademeler: OL,
      maddeler: [
        'Dikdörtgeni içinden sürükleyerek taşıyın; tek bir köşeyi sürüklerseniz şekil dikdörtgen olmaktan çıkar.',
        'Boyutları yazarak değiştirin: «dikdörtgenin boyutlarını 3 ve 6 yap».',
        'Kenarları, alanı ve çevreyi ölçün; köşegenleri «ABCD dörtgeninin köşegenlerini çiz» ile çizin.',
      ],
    },
  ],
  sagTik: cokgenSagTik('Dikdörtgen'),
  komutlar: [
    { ornek: 'Dikdörtgen çiz' },
    { ornek: '3x4 dikdörtgen çiz' },
    { ornek: 'Eni 3 boyu 5 olan dikdörtgen çiz' },
    { ornek: 'Alanı 12, bir kenarı 3 olan dikdörtgen çiz', kademeler: OL },
    { ornek: 'dikdörtgenin boyutlarını 3 ve 6 yap', kademeler: OL },
    { ornek: 'sürgülü dikdörtgen çiz', kademeler: OL },
  ],
  ilgili: ['arac-square', 'arac-polygon', 'arac-area_model', 'arac-measure_area'],
};

export const CEMBER_COKGEN_KONULARI: readonly YardimKonusu[] = [
  yaricaplaCember, ucNoktaliCember, yay, daireDilimi, elips, duzgunCokgen, kare, dikdortgen,
];
