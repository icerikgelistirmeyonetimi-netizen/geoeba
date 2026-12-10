/**
 * 2B araç yardımı: Cebir & Fonksiyon (Fonksiyon) ve İnşa Araçları (Orta Nokta, Oranda Böl, Orta Dikme, Açıortay, Dik
 * Doğru, Paralel Doğru, Pergel, Kesiştir). Fonksiyon penceresi FunctionDialog.tsx (şablonlar fonksiyonSablonlari.ts,
 * tanım aralığı, parametrik eğri); fonksiyon sağ tık menüsü ve nitel özellikler kartı Canvas.tsx; inşalar
 * WorkspaceContext.handlePointClick, pergel Canvas.pergelAdimi, kesişim Canvas.kesisimNoktalariOlustur.
 */
import type { YardimKonusu } from '../yardimTurleri';
import {
  GERI_AL_MADDESI,
  GRUP,
  IZ_MADDELERI,
  LISE,
  OL,
  ORTA,
  ORTAK_MADDELER,
  TEMIZLE_MADDESI,
  kisayolu,
  panelKademeleri,
  surguyeBaglaMaddesi,
} from './aracOrtak';

/** İnşa araçlarının çizdiği doğrunun menüsü (Canvas.tsx 'line' dalı) */
const DOGRU_MENUSU = [
  'İki nokta arasındaki mesafeyi ölç / gizle: Doğrunun iki tanım noktası arasındaki uzaklığı yazar.',
  'Denklemi göster / Denklemi gizle: Doğrunun denklemini tuvale yazar ya da kaldırır.',
  surguyeBaglaMaddesi('Uzunluk'),
  ...IZ_MADDELERI,
  ...ORTAK_MADDELER,
];

/* ------------------------------------------------------------------ Fonksiyon */

const fonksiyon: YardimKonusu = {
  id: 'arac-function',
  tur: 'arac',
  arac: 'function',
  kategori: GRUP.cebir,
  baslik: 'Fonksiyon',
  ozet: 'Fonksiyon ifadesini yazarak grafiğini çizer; ifadede geçen a, b, m, n gibi harfler için sürgüler kendiliğinden açılır. Grafik sonradan düzenlenir, kesiştirilir ve üzerine nokta konur.',
  kademeler: panelKademeleri('function'),
  anahtarSozcukler: [
    'fonksiyon çiz', 'grafik çiz', 'f(x)', 'y = mx + n', 'doğrusal fonksiyon', 'fonksiyon grafiği', 'denklem çiz', 'fonksiyonu düzenle',
    'grafik üzerinde nokta',
  ],
  kisayol: kisayolu('function'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Fonksiyon’u seçin (kısayol W); «Fonksiyon Grafiği Ekle» penceresi hemen açılır.',
        'Soldaki ad kutusunda sıradaki boş ad (f(x), g(x) …) yazar; isterseniz değiştirin.',
        '«Fonksiyon İfadesi (x değişkenine bağlı)» kutusuna ifadeyi yazın (ör. 2*x + 1). 2x, x² ve 0,5 gibi yazımlar da kabul edilir; mutlak değer |x-2| ya da abs(x-2).',
        'İsterseniz «Editör» düğmesiyle matematik klavyesini açıp kesir, üs, kök, mutlak değer ve parantez kalıplarını düğmeyle ekleyin.',
        '«Grafiği Çiz»e basın. İfadede sürgüsü olmayan harfler (ör. m*x + n’de m ve n) için sürgüler kendiliğinden açılır.',
      ],
      gorsel: {
        dosya: 'fonksiyon-penceresi.webp',
        aciklama: '«Fonksiyon Grafiği Ekle» penceresi: ad, ifade, editör düğmesi ve hızlı şablonlar.',
        cekim: 'Kademe: Ortaokul. Fonksiyon aracı seçilmiş; pencerede ad f(x), ifade «m*x + n», «Hızlı Şablonlar» açık («Doğrusal: 2x + 1», «Eğim ve kesen: mx + n»).',
      },
    },
    {
      baslik: 'Ortaokulda pencere',
      kademeler: ORTA,
      maddeler: [
        'Hızlı Şablonlar’da doğrusal fonksiyonlar vardır: «Doğrusal» (ax + b) ve «Eğim ve kesen» (mx + n).',
        'mx + n şablonu m ve n için sürgü açar: m eğimi, n grafiğin y eksenini kestiği yeri değiştirir.',
      ],
    },
    {
      baslik: 'Lisede pencere',
      kademeler: LISE,
      maddeler: [
        'Hızlı Şablonlar: doğrusal, karesel, mutlak değer, karekök, rasyonel, polinom, üstel, logaritmik; sinüs, cosinüs, tanjant, cotanjant ve bunların tersleri. Hepsi parametrelidir: a, b, c gibi her harf için bir sürgü açılır ve grafiğin yanındaki denklem sürgülerin değerleriyle yazılır.',
        'Trigonometri: sin(x) radyan, sind(x) derece ile hesaplanır; editörde sin, cos, tan, cot (radyan), sin°, cos°, tan°, cot° (derece) ve ters trigonometrik düğmeler vardır.',
        'Başka bir fonksiyonu çağırabilirsiniz: g(x) = f(x) + 1. Ad zaten kullanılıyorsa, tanımsız bir fonksiyon çağrılıyorsa ya da fonksiyon kendine bağlanıyorsa pencere uyarır.',
      ],
    },
    {
      baslik: 'Tanım aralığı',
      kademeler: LISE,
      metin:
        'Pencerenin «Tanım aralığı (isteğe bağlı)» bölümünde x ∈ [alt; üst] yazılır: grafik yalnız bu aralıkta çizilir, uçlar dolu (dahil) ya da boş (dahil değil) daireyle gösterilir. Köşeli parantez düğmesine tıklayınca uç dahil / dahil değil arasında geçer; boş bırakılan sınır sonsuzdur. Sınıra sürgü adı yazılırsa (ör. t) sürgü oynadıkça grafik adım adım çizilir.',
      gorsel: {
        dosya: 'fonksiyon-tanim-araligi.webp',
        aciklama: 'Tanım aralığı verilen grafik yalnız o aralıkta çizilir; uçlar dolu ya da boş daireyle gösterilir.',
        cekim: 'Kademe: Lise. Fonksiyon penceresinde ifade x^2 - 2, «Tanım aralığı» açık: [ −1 ; 3 ) (alt uç dahil, üst uç dahil değil). Arka planda aynı grafik −1’de dolu, 3’te boş daireyle çizilmiş.',
        kademeler: LISE,
      },
    },
    {
      baslik: 'Parametrik eğri',
      kademeler: LISE,
      adimlar: [
        'Pencerenin üstündeki «Parametrik eğri» düğmesine basın (yeni fonksiyon eklerken görünür).',
        '«Ad», «x(t) =», «y(t) =» kutularını ve t ∈ [alt; üst] aralığını doldurun; üç hazır düğme çember, elips ve sarmal (adım adım) örneğiyle kutuları doldurur.',
        '«Eğriyi Çiz»e basın. Sınırlara ya da ifadelere yazdığınız sürgü adları için sürgü açılır (t eğrinin değişkenidir, onun için açılmaz); sürgüyü oynatınca eğri adım adım çizilir.',
      ],
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'İfadeyi değiştirmek için grafiğe sağ tıklayıp «Fonksiyonu Düzenle»yi seçin (ya da Bağlamlar > «Fonksiyon Formülünü Düzenle»); pencere «Fonksiyonu Düzenle» başlığıyla açılır, «Güncelle» aynı grafiği değiştirir.',
        'Sürgüleri kaydırın ya da canlandırın; grafik canlı değişir.',
        'Grafiğin üzerine Nokta aracıyla tıklayın: nokta grafiğe bağlanır ve sürüklenince grafik boyunca kayar.',
        'Kesiştir aracıyla grafiği eksenlerle, doğrularla, çemberlerle ya da başka bir grafikle kesiştirin.',
        'Seçili noktalara sağ tıklayıp «Doğrusal fonksiyon uydur» ile noktalardan geçen en uygun doğruyu fonksiyon olarak çizin.',
      ],
    },
    {
      baslik: 'Uç değerler ve nitel özellikler',
      kademeler: LISE,
      maddeler: [
        '«Uç değerleri işaretle»: Grafiğin görünen bölgesindeki yerel ve mutlak en büyük / en küçük noktalarına kırmızı noktalar koyar (en çok 20); ipucu çubuğu «yerel maksimum: A(…)» gibi listeler. Noktalar sabittir: fonksiyon değişirse yeniden işaretleyin.',
        '«Nitel özellikleri göster»: Tuvalin sağ üstünde bir kart açar: tanım ve görüntü kümesi, artan / azalan olduğu aralıklar, pozitif / negatif olduğu aralıklar, en büyük ve en küçük değer, yerel ekstremumlar, sıfırlar (kökler), birebirlik, örtenlik, teklik / çiftlik ve periyot. Sürgü oynadıkça kart yenilenir; × ile kapanır.',
      ],
      gorsel: {
        dosya: 'fonksiyon-sag-tik-nitel-ozellikler.webp',
        aciklama: 'Grafiğe sağ tıklayınca «Nitel özellikleri göster» ve «Uç değerleri işaretle» maddeleri çıkar; kart tuvalin sağ üstünde açılır.',
        cekim: 'Kademe: Lise. Sahne: f(x) = x³ − 3x grafiği. Önce sağ tık > «Nitel özellikleri göster» seçilmiş (kart sağ üstte açık), sonra «Uç değerleri işaretle» seçilmiş: (−1; 2) ve (1; −2) noktaları kırmızı. Grafiğe yeniden sağ tıklanmış, menü açık («Fonksiyonu Düzenle», «Nitel özellikleri göster» işaretli, «Uç değerleri işaretle»).',
        kademeler: LISE,
      },
    },
    {
      baslik: 'İpuçları ve sık yapılan hatalar',
      maddeler: [
        'Çarpma için * yazmak en güvenlisidir: 2*x, a*x. Bir harfin arkasından parantez yazmak fonksiyon çağrısı sayılır; çarpma için a*(x + 1) yazın.',
        'Ondalık için 0,5 ya da 0.5 yazılabilir.',
        'Grafiği yazarak da çizebilirsiniz: komut kutusuna doğrudan «f(x) = 2x + 1» yazın.',
        GERI_AL_MADDESI,
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Fonksiyon grafiği',
      kademeler: ORTA,
      maddeler: [
        'Fonksiyonu Düzenle: Fonksiyon penceresini bu fonksiyonun ifadesi ve adıyla açar; «Güncelle» grafiği değiştirir.',
        'Noktalardan ayır: Grafik seçili noktalara uydurulmuşsa görünür; grafiği o anki hâliyle sabitler, noktalar taşınınca artık değişmez.',
        ...IZ_MADDELERI.slice(0, 1),
        ...ORTAK_MADDELER.filter((m) => !m.startsWith('Yalnızca')),
      ],
    },
    {
      nesne: 'Fonksiyon grafiği',
      kademeler: LISE,
      maddeler: [
        'Fonksiyonu Düzenle: Fonksiyon penceresini bu fonksiyonun ifadesi, adı ve tanım aralığıyla açar; «Güncelle» grafiği değiştirir.',
        'Nitel özellikleri göster: Fonksiyonun nitel özelliklerini (tanım / görüntü kümesi, artan / azalan, işaret, en büyük / en küçük, ekstremumlar, kökler, birebir / örten, tek / çift, periyot) sağ üstteki kartta açar ya da kapatır.',
        'Uç değerleri işaretle: Görünen bölgedeki yerel ve mutlak uç noktalarına (tepe, çukur) kırmızı nokta koyar.',
        'Noktalardan ayır: Grafik noktalara uydurulmuş polinomsa görünür; eğriyi o anki hâliyle sabitler.',
        ...IZ_MADDELERI.slice(0, 1),
        ...ORTAK_MADDELER.filter((m) => !m.startsWith('Yalnızca')),
      ],
    },
  ],
  komutlar: [
    { ornek: 'f(x) = 2x + 1' },
    { ornek: 'y = mx + n doğrusunu çiz', aciklama: 'm ve n için sürgüler açılır.' },
    { ornek: 'y eşittir 2x artı 1' },
    { ornek: 'fonksiyon çiz', aciklama: 'Fonksiyon penceresini açar.' },
    { ornek: 'sürgülü doğrusal fonksiyon' },
    { ornek: 'f(3) değerini bul' },
    { ornek: 'f üzerinde bir nokta koy' },
    { ornek: 'f fonksiyonunu 2 birim yukarı kaydır' },
    { ornek: 'f(x) = x^2', kademeler: LISE },
    { ornek: 'g(x)=sin(x) grafiğini çiz', kademeler: LISE },
    { ornek: 'h(x) = |x-2|', kademeler: LISE },
    { ornek: 'x kare eksi 4 fonksiyonunu çiz', kademeler: LISE },
    { ornek: 'sürgülü karesel fonksiyon oluştur', kademeler: LISE },
    { ornek: 'f’nin tanım aralığını [-1; 3) yap', kademeler: LISE },
    { ornek: 'f yi -2 ile 2 arasında çiz', kademeler: LISE },
    { ornek: 'f’nin uç değerlerini işaretle', kademeler: LISE },
    { ornek: 'fonksiyonun tepe noktasını bul', kademeler: LISE },
    { ornek: 'f’nin nitel özelliklerini göster', kademeler: LISE },
    { ornek: 'f artan mı', kademeler: LISE },
    { ornek: 'f’nin görüntü kümesi nedir', kademeler: LISE },
    { ornek: 'x = 3cos(t), y = 3sin(t)', aciklama: 'Parametrik eğri.', kademeler: LISE },
    { ornek: 'f ve g fonksiyonlarının kesişim noktalarını bul', kademeler: LISE },
  ],
  ilgili: ['arac-slider', 'arac-intersect', 'arac-point', 'arac-input_box', 'kesfet-fonksiyon-yazimi', 'kesfet-polinom', 'kesfet-tanim-araligi', 'kesfet-fonksiyon-inceleme'],
};

/* ------------------------------------------------------------------ Orta Nokta */

const ortaNokta: YardimKonusu = {
  id: 'arac-midpoint',
  tur: 'arac',
  arac: 'midpoint',
  kategori: GRUP.insa,
  baslik: 'Orta Nokta',
  ozet: 'İki noktaya tıklayınca aralarındaki orta noktayı oluşturur; eş uzunluklar aynı çentikle gösterilir ve nokta uçlar taşındıkça ortada kalır.',
  kademeler: panelKademeleri('midpoint'),
  anahtarSozcukler: ['orta nokta', 'ortasını bul', 'doğru parçasının ortası', 'kenarortay', 'ikiye böl', 'eşit uzaklık'],
  kisayol: kisayolu('midpoint'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Orta Nokta’yı seçin (kısayol O).',
        'İki noktaya tıklayın (ya da boş yerlere tıklayıp yeni noktalar açın).',
        'Orta nokta oluşur (ör. «M, [AB] parçasının orta noktasıdır»); parçanın iki yarısı aynı eşitlik çentiğiyle işaretlenir.',
      ],
      gorsel: {
        dosya: 'orta-nokta-centik.webp',
        aciklama: 'Orta nokta iki uca eşit uzaklıktadır; eş parçalar aynı çentikle gösterilir.',
        cekim: 'Kademe: Ortaokul. Sahne: A(−3; −1) ve B(3; 2) noktaları ve [AB]. Orta Nokta ile A ve B’ye tıklanmış; orta nokta ve iki yarıdaki çentikler görünsün; alt çubuk inşa adımlarını yazsın.',
      },
    },
    {
      baslik: 'Bilmeniz gerekenler',
      maddeler: [
        'Orta nokta bağımlıdır: A ya da B taşınınca orta noktada kalır; kendisi serbestçe sürüklenmez.',
        'Orta noktada zaten bir nokta varsa (ör. Orta Dikme’nin noktası) yeni harf açılmaz; yalnız eş uzunluklar işaretlenir.',
        'Bir doğru parçasının orta noktası için Bağlamlar sekmesindeki «Orta Noktayı Bul & Ekle» düğmesi de kullanılabilir.',
        TEMIZLE_MADDESI,
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Orta nokta',
      maddeler: [
        'Orta nokta da bir noktadır: nokta menüsündeki ölçme maddeleri (yay ölç, açı ölç, parça uzunlukları) geçerlidir.',
        ...IZ_MADDELERI.slice(0, 1),
        ...ORTAK_MADDELER.filter((m) => !m.startsWith('Yalnızca')),
      ],
    },
  ],
  komutlar: [
    { ornek: 'AB orta noktasını oluştur' },
    { ornek: "AB'nin orta noktasını bul" },
    { ornek: "[AB]'nin orta noktası M olsun" },
    { ornek: "A ile B'nin ortasını bul" },
    { ornek: 'ABC üçgeninin kenar orta noktalarını oluştur' },
    { ornek: "A'dan kenarortay çiz" },
  ],
  ilgili: ['arac-perp_bisector', 'arac-divide_ratio', 'arac-segment'],
};

/* ------------------------------------------------------------------ Oranda Böl */

const orandaBol: YardimKonusu = {
  id: 'arac-divide_ratio',
  tur: 'arac',
  arac: 'divide_ratio',
  kategori: GRUP.insa,
  baslik: 'Oranda Böl',
  ozet: 'İki noktaya tıklayıp m:n oranını yazınca aralarındaki doğru parçasını bu oranda bölen noktayı oluşturur.',
  kademeler: panelKademeleri('divide_ratio'),
  anahtarSozcukler: ['oranda böl', 'm:n oranı', '2:1 oranında bölen nokta', 'iç bölme', 'Tales', 'eşit parçalara böl'],
  kisayol: kisayolu('divide_ratio'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Oranda Böl’ü seçin (kısayol Shift+B).',
        'Parçanın iki ucuna sırayla tıklayın; ilk tıkladığınız uç oranın «m» tarafıdır.',
        '«Oranda Böl» penceresinde «[AB] parçasını böl» kutusuna oranı m:n biçiminde yazın (önerilen 1:1, ör. 2:1) ve onaylayın.',
        'Bölen nokta oluşur: 2:1 oranı, noktayı A ucuna 2 birim, B ucuna 1 birim uzaklığa koyar.',
      ],
      gorsel: {
        dosya: 'oranda-bol-penceresi.webp',
        aciklama: 'İki uç seçilince oranın yazıldığı pencere açılır; ilk seçilen uç oranın ilk sayısına karşılık gelir.',
        cekim: 'Kademe: Lise. Sahne: A(0; 0) ve B(6; 0) ile [AB]. Oranda Böl ile A ve B’ye tıklanmış; «Oranda Böl» penceresi açık, kutuda 2:1 yazıyor, ipucu metni görünüyor.',
      },
    },
    {
      baslik: 'Bilmeniz gerekenler',
      maddeler: [
        'Oran 2:1, 2;1 ya da 2/1 biçiminde yazılabilir; iki sayı da negatif olmamalı ve toplamları sıfır olmamalıdır.',
        'Bölen nokta oluşturulduğu andaki konuma konur; A ya da B sonradan taşınırsa kendiliğinden kaymaz, gerekirse yeniden bölün.',
        'Bir parçayı eşit parçalara bölmek için yazarak komut verin: «AB’yi 3 eşit parçaya böl».',
        TEMIZLE_MADDESI,
      ],
    },
  ],
  komutlar: [
    { ornek: "AB'yi 2:1 oranında böl" },
    { ornek: "AB'yi 3 eşit parçaya böl" },
    { ornek: "[AB] doğru parçasını 2'ye 3 oranında bölen P noktasını bul" },
    { ornek: 'AB doğru parçasını dıştan 3:1 oranında böl' },
    { ornek: 'ABC üçgeninde 2:1 oranında Tales şekli kur' },
  ],
  ilgili: ['arac-midpoint', 'arac-parallel', 'arac-segment'],
};

/* ------------------------------------------------------------------ Orta Dikme */

const ortaDikme: YardimKonusu = {
  id: 'arac-perp_bisector',
  tur: 'arac',
  arac: 'perp_bisector',
  kategori: GRUP.insa,
  baslik: 'Orta Dikme',
  ozet: 'İki noktaya tıklayınca aralarındaki parçanın orta noktasından geçen dik doğruyu çizer; üzerindeki her nokta iki uca eşit uzaklıktadır.',
  kademeler: panelKademeleri('perp_bisector'),
  anahtarSozcukler: ['orta dikme', 'kenar orta dikmesi', 'dik ortay', 'eşit uzaklıktaki noktalar', 'pergelle orta dikme', 'çevrel çemberin merkezi'],
  kisayol: kisayolu('perp_bisector'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Orta Dikme’yi seçin (kısayol Shift+M). Alt çubuk inşanın pergel adımlarını da yazar.',
        'Parçanın iki ucuna sırayla tıklayın.',
        'Orta noktadan geçen dik doğru çizilir; orta noktada nokta yoksa açılır, varsa (ör. Orta Nokta aracıyla konmuşsa) o kullanılır. Eş parça çentikleri ve dik açı işareti görünür.',
      ],
      gorsel: {
        dosya: 'orta-dikme-insa-adimlari.webp',
        aciklama: 'Sağ tık > «İnşa adımlarını göster» açılınca pergel çemberleri ve kesişim noktaları da çizilir.',
        cekim: 'Kademe: Ortaokul. Sahne: A(−3; 0), B(3; 0). Orta Dikme ile A ve B’ye tıklanmış; doğruya sağ tıklanıp «İnşa adımlarını göster» işaretlenmiş: A ve B merkezli eş çemberler, kesişim noktaları ve dik açı işareti görünsün.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'A ya da B’yi sürükleyin; orta dikme hep parçayı ortalar ve ona dik kalır.',
        'Pergel adımlarını görmek için doğruya sağ tıklayıp «İnşa adımlarını göster»i işaretleyin.',
        'Üçgenin üç kenarının orta dikmelerini çizip kesişimlerini Kesiştir ile bulun: çevrel çemberin merkezi.',
      ],
    },
    { baslik: 'İpuçları', maddeler: ['İki nokta çakışıksa orta dikme kurulamaz; ipucu çubuğu bunu söyler.', TEMIZLE_MADDESI] },
  ],
  sagTik: [
    {
      nesne: 'Orta dikme',
      maddeler: [
        'İnşa adımlarını göster: Pergel adımlarını (eş yarıçaplı iki çember ve kesişim noktaları) gösterir ya da gizler; varsayılan olarak gizlidir.',
        ...DOGRU_MENUSU,
      ],
    },
  ],
  komutlar: [
    { ornek: "AB'nin orta dikmesini çiz" },
    { ornek: '[AB] doğru parçasının orta dikmesi' },
    { ornek: 'A ile B noktalarının orta dikmesini çiz' },
    { ornek: 'üçgenin kenar orta dikmelerini çiz' },
  ],
  ilgili: ['arac-midpoint', 'arac-perpendicular', 'arac-compass', 'arac-circle_3points'],
};

/* ------------------------------------------------------------------ Açıortay */

const aciortay: YardimKonusu = {
  id: 'arac-angle_bisector',
  tur: 'arac',
  arac: 'angle_bisector',
  kategori: GRUP.insa,
  baslik: 'Açıortay',
  ozet: 'Açının bir koluna, köşesine ve diğer koluna tıklayınca açıyı iki eş açıya bölen ışını çizer.',
  kademeler: panelKademeleri('angle_bisector'),
  anahtarSozcukler: ['açıortay', 'açıyı ikiye böl', 'eş açılar', 'iç teğet çemberin merkezi', 'pergelle açıortay'],
  kisayol: kisayolu('angle_bisector'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Açıortay’ı seçin (kısayol Shift+A). Alt çubuk sırayı ve inşa adımlarını yazar.',
        'Sırayla açının bir kolundaki noktaya, açının köşesine ve diğer koldaki noktaya tıklayın.',
        'Açıyı iki eş parçaya bölen ışın köşeden çizilir.',
      ],
      gorsel: {
        dosya: 'aciortay-isin.webp',
        aciklama: 'Açıortay ışını açının köşesinden çıkar ve açıyı iki eş açıya böler.',
        cekim: 'Kademe: Ortaokul. Sahne: B(0; 0) köşeli, kolları A(5; 0) ve C(2; 4) yönünde iki doğru parçası. Açıortay ile A, B, C’ye tıklanmış; açıortay ışını ve iki yarım açının ölçüleri (B köşesine sağ tık > «Açı ölç») görünsün.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Noktaları sürükleyin; ışın hep açıyı ikiye böler.',
        'Pergelle inşa adımlarını görmek için ışına sağ tıklayıp «İnşa adımlarını göster»i işaretleyin.',
        'Üçgenin üç açıortayını çizip kesişimlerini bulun: iç teğet çemberin merkezi.',
      ],
    },
    { baslik: 'İpuçları', maddeler: ['Kollar aynı doğru üzerinde ve ters yönlüyse açıortay kurulamaz.', TEMIZLE_MADDESI] },
  ],
  sagTik: [
    {
      nesne: 'Açıortay ışını',
      maddeler: [
        'İnşa adımlarını göster: Köşe merkezli çemberi, eş açıklıklı yayları ve kesişimlerini gösterir ya da gizler; varsayılan olarak gizlidir.',
        'İki nokta arasındaki mesafeyi ölç / gizle: Işının başlangıcı ile tanım noktası arasındaki uzaklığı yazar.',
        ...IZ_MADDELERI,
        ...ORTAK_MADDELER,
      ],
    },
  ],
  komutlar: [
    { ornek: 'ABC açısının açıortayını çiz' },
    { ornek: 'B köşesinin açıortayını çiz' },
    { ornek: 'üçgenin açıortaylarını çiz' },
    { ornek: 'ABC açısını ikiye bölen ışını çiz' },
    { ornek: 'ABC açısının dış açıortayını çiz', kademeler: LISE },
    { ornek: 'açıortay teoremini göster', kademeler: LISE },
  ],
  ilgili: ['arac-angle', 'arac-measure_angle', 'arac-compass'],
};

/* ------------------------------------------------------------------ Dik Doğru */

const dikDogru: YardimKonusu = {
  id: 'arac-perpendicular',
  tur: 'arac',
  arac: 'perpendicular',
  kategori: GRUP.insa,
  baslik: 'Dik Doğru',
  ozet: 'Bir doğruya (ya da doğru parçasına, çokgen kenarına) dik olan ve seçilen noktadan geçen doğruyu çizer: dikme ve yükseklik çizimi için.',
  kademeler: panelKademeleri('perpendicular'),
  anahtarSozcukler: ['dik doğru', 'dikme', 'dikme indir', 'yükseklik çiz', 'dik açı', 'noktadan doğruya dik'],
  kisayol: kisayolu('perpendicular'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Dik Doğru’yu seçin (kısayol Shift+H).',
        'Önce doğrultuyu verin: bir doğruya, doğru parçasına, ışına ya da çokgenin bir kenarına tıklayın (ya da doğrultuyu veren iki noktaya). Çizginin üstüne tıklamak yeni nokta açmaz; ipucu «[AB] seçildi. Şimdi dik doğrunun geçeceği noktaya dokunun» der.',
        'Sonra dik doğrunun geçeceği noktaya tıklayın: doğru çizilir, kesişimde dik açı karesi görünür.',
        'Sıra tersine de olur: önce noktaya, sonra çizgiye tıklarsanız doğru hemen kurulur.',
      ],
      gorsel: {
        dosya: 'dik-dogru-yukseklik.webp',
        aciklama: 'Üçgenin tabanına, sonra karşı köşeye tıklayınca yükseklik doğrultusu çizilir.',
        cekim: 'Kademe: Ortaokul. Sahne: A(0; 0), B(6; 0), C(2; 4) köşeli ABC çokgeni. Dik Doğru ile önce [AB] kenarına, sonra C’ye tıklanmış; C’den geçen dik doğru ve dik açı karesi görünsün.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Noktaları sürükleyin; doğru hep diktir.',
        'Dik doğru ile taban doğrusunun kesişimini Kesiştir ile bulun: dikme ayağı.',
        'Dikme ayağına kadar olan uzaklığı ölçmek için «A noktasının BC doğrusuna uzaklığı ne kadar» yazın.',
      ],
    },
    { baslik: 'İpuçları', maddeler: ['Üçgenin yüksekliğini doğrudan çizmek için «C köşesinden yükseklik çiz» yazın.', TEMIZLE_MADDESI] },
  ],
  sagTik: [{ nesne: 'Dik doğru', maddeler: DOGRU_MENUSU }],
  komutlar: [
    { ornek: "A'dan BC'ye dik doğru çiz" },
    { ornek: 'AB doğrusuna B noktasında dik doğru çiz' },
    { ornek: 'C noktasından [AB] doğru parçasına dik doğru çizer misin' },
    { ornek: "B'den AC'ye dikme indir" },
    { ornek: 'C köşesinden yükseklik çiz' },
    { ornek: 'üçgenin tüm yüksekliklerini çiz' },
  ],
  ilgili: ['arac-parallel', 'arac-perp_bisector', 'arac-setsquare', 'arac-intersect'],
};

/* ------------------------------------------------------------------ Paralel Doğru */

const paralelDogru: YardimKonusu = {
  id: 'arac-parallel',
  tur: 'arac',
  arac: 'parallel',
  kategori: GRUP.insa,
  baslik: 'Paralel Doğru',
  ozet: 'Bir doğruya (ya da doğru parçasına, çokgen kenarına) paralel olan ve seçilen noktadan geçen doğruyu çizer.',
  kademeler: panelKademeleri('parallel'),
  anahtarSozcukler: ['paralel doğru', 'paralel çiz', 'aynı eğimli doğru', 'kesen', 'yöndeş açılar', 'iç ters açılar'],
  kisayol: kisayolu('parallel'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Paralel Doğru’yu seçin (kısayol Shift+J).',
        'Önce doğrultuyu verin: bir doğruya, doğru parçasına, ışına ya da çokgenin bir kenarına tıklayın (ya da iki noktaya).',
        'Sonra paralel doğrunun geçeceği noktaya tıklayın; doğru çizilir. Önce noktaya, sonra çizgiye tıklamak da olur.',
      ],
      gorsel: {
        dosya: 'paralel-dogru-kesen.webp',
        aciklama: 'Paralel iki doğru ve bir kesenle oluşan açılar ölçülerek karşılaştırılabilir.',
        cekim: 'Kademe: Ortaokul. Sahne: A(−4; 0), B(4; 0) doğrusu (Doğru aracı) ve C(0; 3) noktası. Paralel Doğru ile AB doğrusuna, sonra C’ye tıklanmış; ayrıca iki doğruyu kesen bir doğru çizilmiş ve kesişim noktalarındaki iki açı ölçülmüş.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Tanım noktalarını sürükleyin; doğru hep paralel kalır.',
        'Paralel doğruları bir kesenle kesip açıları ölçün: yöndeş, iç ters ve dış ters açıların eşitliğini gösterin.',
        'Denklemlerini «Denklemi göster» ile yazdırıp eğimlerin eşit olduğunu karşılaştırın.',
      ],
    },
    { baslik: 'İpuçları', maddeler: [TEMIZLE_MADDESI, GERI_AL_MADDESI] },
  ],
  sagTik: [{ nesne: 'Paralel doğru', maddeler: DOGRU_MENUSU }],
  komutlar: [
    { ornek: 'd doğrusuna A noktasından paralel çiz' },
    { ornek: "AB'ye C'den geçen paralel doğru çiz" },
    { ornek: 'A noktasından geçen ve BC doğrusuna paralel doğru çiz' },
    { ornek: "(1; 2) noktasından AB'ye paralel doğru çiz" },
    { ornek: 'Tales şekli çiz', kademeler: LISE },
  ],
  ilgili: ['arac-perpendicular', 'arac-line', 'arac-measure_angle'],
};

/* ------------------------------------------------------------------ Pergel */

const pergel: YardimKonusu = {
  id: 'arac-compass',
  tur: 'arac',
  arac: 'compass',
  kategori: GRUP.insa,
  baslik: 'Pergel',
  ozet: 'Gerçek bir pergel gibi çalışır: iğne saplanır, açıklık ayarlanır, yayın başlangıcı seçilir ve iki yöne de yay çizilir; tam turda çember olur.',
  kademeler: panelKademeleri('compass'),
  anahtarSozcukler: ['pergel', 'pergelle çiz', 'pergel açıklığı', 'yay çiz', 'çember çiz', 'cetvel pergel inşası', 'uzunluk taşı'],
  kisayol: kisayolu('compass'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Pergel’i seçin (kısayol G).',
        'İğneyi saplayın: merkez olacak yere tıklayın (Izgaraya Sıçra açıksa ızgara noktasına oturur).',
        'İmleci iğneden uzaklaştırıp açıklığı ayarlayın ve tıklayın; ipucu açıklığı yazar (ör. «Açıklık 3 br»).',
        'İmleci çemberin çevresinde gezdirip yayın başlangıcını istediğiniz yere bırakın (tıklayın).',
        'İstediğiniz yöne dönerek yayı çizin ve tıklayarak bitirin; tam tura getirirseniz çember olur. Esc ile vazgeçersiniz.',
      ],
      gorsel: {
        dosya: 'pergel-yay-cizimi.webp',
        aciklama: 'İğne saplanır, açıklık ayarlanır, başlangıç bırakılır ve pergel döndürülerek yay çizilir.',
        cekim: 'Kademe: Ortaokul. Sahne: A(0; 0) ve B(4; 0) ile [AB]. Pergel seçili; iğne A’da, açıklık 4 br, başlangıç B’de bırakılmış; imleç saat yönünün tersine yaklaşık 70° döndürülmüş, yay önizlemesi görünsün.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Pergelle çizilen yay ya da çember sıradan bir yay / çember gibi ölçülür, kesiştirilir ve sürüklenir.',
        'Eşkenar üçgen inşası: A ve B merkezli, açıklığı |AB| olan iki yay çizin, kesişimlerini Kesiştir ile bulun.',
        'Pergel ara nokta üretmez: yalnız merkez noktası, yayın uç noktaları ve yay (ya da çember) eklenir.',
      ],
    },
    {
      baslik: 'İpuçları',
      maddeler: [
        'Açıklık çok küçükse ipucu uyarır; iğneden biraz uzaklaşıp tıklayın.',
        'Bir uzunluğu taşımak için açıklığı o uzunluğa ayarlayın; yazarak da olur: «Pergeli A noktasına koy ve 3 birim açıklıkla çember çiz».',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Pergel yayı ya da çemberi',
      maddeler: [
        'Yay ya da çember menüsü: Pergelle çizilen yayda yay menüsü (merkez açı, yay uzunluğu, yarıçap, kiriş), çemberde çember menüsü (alan, çevre, yarıçap, yay ölç) çıkar.',
        ...IZ_MADDELERI.slice(0, 1),
        ...ORTAK_MADDELER,
      ],
    },
  ],
  komutlar: [
    { ornek: 'Pergeli A noktasına koy ve 3 birim açıklıkla çember çiz' },
    { ornek: 'Pergelin ucunu B\'ye koy, yarıçapı 2 olan çember çiz' },
    { ornek: 'Pergeli C noktasına yerleştir ve 60 derecelik yay çiz' },
    { ornek: 'pergeli aç', aciklama: 'Pergel aracını seçer.' },
  ],
  ilgili: ['arac-circle', 'arac-arc', 'arac-intersect', 'arac-perp_bisector'],
};

/* ------------------------------------------------------------------ Kesiştir */

const kesistir: YardimKonusu = {
  id: 'arac-intersect',
  tur: 'arac',
  arac: 'intersect',
  kategori: GRUP.insa,
  baslik: 'Kesiştir',
  ozet: 'İki şekle sırayla tıklayınca ortak noktalarını oluşturur. Doğru, ışın, doğru parçası, çember, yay ve fonksiyon grafiği desteklenir; eksenler üstteki düğmelerle seçilir.',
  kademeler: panelKademeleri('intersect'),
  anahtarSozcukler: ['kesiştir', 'kesişim noktası', 'kesiştiği nokta', 'ortak nokta', 'eksenle kesişim', 'x eksenini kestiği nokta', 'kök bul'],
  kisayol: kisayolu('intersect'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Kesiştir’i seçin (kısayol X).',
        'Birinci şekle tıklayın (noktaya değil, çizgiye); şekil seçilir ve ipucu «… seçildi. Şimdi kesiştirmek istediğiniz ikinci şekle tıklayın» der.',
        'İkinci şekle tıklayın: kesişim noktaları kırmızı noktalar olarak eklenir; ipucu çubuğu adlarını ve koordinatlarını yazar.',
        'Eksenle kesiştirmek için birinci şekilden sonra üstte beliren çubuktaki «x ekseni» ya da «y ekseni» düğmesine basın.',
      ],
      gorsel: {
        dosya: 'kesistir-eksen-cubugu.webp',
        aciklama: 'Birinci şekil seçilince üstte «x ekseni» ve «y ekseni» düğmeleri belirir.',
        cekim: 'Kademe: Lise. Sahne: f(x) = x² − 4 grafiği, eksenler açık. Kesiştir seçili; grafiğe tıklanmış, üstteki çubukta «Kesiştir · f seçildi. İkinci şekle tıklayın ya da bir eksen seçin:», «x ekseni», «y ekseni» görünsün. İkinci kare: «x ekseni»ne basıldıktan sonra (−2; 0) ve (2; 0) kırmızı noktaları.',
      },
    },
    {
      baslik: 'Bilmeniz gerekenler',
      maddeler: [
        'Doğru parçası, ışın ve yay uzantısıyla kesiştirilir; nokta şeklin dışında kalırsa bildirim bunu «uzantısı» diye söyler.',
        'Fonksiyon grafiği eksenle, doğruyla, çemberle ya da başka bir grafikle kesiştirilir; grafiğin görünen bölümü ve iki yanı aranır. Kesişim bulunamazsa uzaklaştırıp yeniden deneyin.',
        'Görünür alanın dışında kalan kesişim noktaları da bildirimde adıyla söylenir.',
        'Aynı şekle iki kez tıklarsanız «İki FARKLI şekil seçmelisiniz» uyarısı çıkar; noktaya tıklarsanız şekle tıklamanız istenir.',
      ],
    },
    {
      baslik: 'İpuçları',
      maddeler: [
        'Göz kararı nokta koymak yerine bu aracı kullanın; kesişim noktası tam yerine konur.',
        'Yazarak da kesiştirebilirsiniz: «AB ve CD doğrularının kesişim noktasını bul».',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Kesişim noktası',
      maddeler: [
        'Nokta menüsü: Kesişim noktası da bir noktadır; nokta menüsündeki yay ölç, açı ölç, parça uzunlukları ve noktadan bölme maddeleri geçerlidir.',
        ...ORTAK_MADDELER.filter((m) => !m.startsWith('Yalnızca')),
      ],
    },
  ],
  komutlar: [
    { ornek: 'AB ve CD doğrularının kesişim noktasını bul' },
    { ornek: 'iki çemberin kesişim noktalarını bul' },
    { ornek: 'çember ile doğrunun kesişim noktalarını işaretle' },
    { ornek: 'seçili iki nesnenin kesişim noktalarını oluştur' },
    { ornek: 'f’nin x eksenini kestiği noktaları bul' },
    { ornek: 'f ve g fonksiyonlarının kesişim noktalarını bul' },
    { ornek: 'orta dikme ile açıortayın kesişim noktasını bul', kademeler: OL },
  ],
  ilgili: ['arac-point', 'arac-function', 'arac-circle', 'arac-line'],
};

export const CEBIR_INSA_KONULARI: readonly YardimKonusu[] = [
  fonksiyon, ortaNokta, orandaBol, ortaDikme, aciortay, dikDogru, paralelDogru, pergel, kesistir,
];
