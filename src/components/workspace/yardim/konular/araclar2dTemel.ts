/**
 * 2B araç yardımı: Temel Çizim Araçları (Nokta, Doğru Parçası, Doğru, Işın, Ölçülü Doğru Parçası, Çember, Çokgen,
 * Kalem). Davranışlar Canvas.tsx (handleMouseDown, contextMenuItems), WorkspaceContext.tsx (handleCanvasClick,
 * handlePointClick) ve aracYonergeleri.ts'teki gerçek akışla aynıdır.
 *
 * Konunun özeti ve anahtar sözcükleri konunun BÜTÜN kademelerinde geçerli olmalıdır (aramada süzülmezler); kademeye
 * özgü her şey kademeli bölüme, komuta ya da sağ tık açıklamasına yazılır.
 */
import type { YardimKonusu } from '../yardimTurleri';
import {
  ESITLIK_MADDESI,
  ETIKET_MADDELERI,
  cokgenSagTik,
  GERI_AL_MADDESI,
  GERI_AL_MADDESI_ILK,
  GRUP,
  ILK,
  IZ_MADDELERI,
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

/* ------------------------------------------------------------------ Nokta */

const nokta: YardimKonusu = {
  id: 'arac-point',
  tur: 'arac',
  arac: 'point',
  kategori: GRUP.temel,
  baslik: 'Nokta',
  ozet: 'Tuvale tıklayarak ya da dokunarak nokta koyar. Nokta bir çizginin ya da şeklin üzerine konursa onun üzerinde kalır ve sürüklenince yalnız onun üzerinde kayar.',
  kademeler: panelKademeleri('point'),
  anahtarSozcukler: [
    'nokta koy', 'nokta ekle', 'nokta oluştur', 'nokta çiz', 'köşe noktası', 'şeklin üzerine nokta', 'çember üzerinde nokta',
    'noktayı taşı', 'noktaları birleştir', 'üst üste noktalar', 'nokta kilitle',
  ],
  kisayol: kisayolu('point'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Nokta’yı seç.',
        'Noktanın olacağı yere dokun. Nokta kareli zeminde karelerin köşesine oturur.',
        'Bir çemberin ya da şeklin kenarına dokunursan nokta o çizginin üzerine konur ve orada kalır.',
        'Araç seçili kaldıkça art arda nokta koyabilirsin.',
      ],
      gorsel: {
        dosya: 'nokta-ilkokul-kareli-zemin.webp',
        aciklama: 'İlkokulda noktalar kareli zeminde karelerin köşelerine oturur; noktaların harf adı yoktur.',
        cekim: 'Kademe: İlkokul. Boş 2B sahne, kareli zemin. Nokta aracı seçili; (1; 1), (4; 1) ve (2; 3) ızgara köşelerine dokunularak üç nokta konmuş; imleç (5; 2) köşesinin üstünde. Alttaki yönerge çubuğu «Nokta · Noktanın olacağı yere dokun.» yazısıyla görünsün.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Nokta’yı seçin (kısayol N).',
        'Noktanın olacağı yere tıklayın; nokta sıradaki büyük harfle (A, B, C …) adlandırılır.',
        'Bir doğrunun, doğru parçasının, ışının, çemberin, yayın, elipsin, çokgen kenarının ya da fonksiyon grafiğinin üzerine tıklarsanız nokta o çizginin tam üstüne oturur ve ona bağlanır (ipucu çubuğu «A noktası … üzerine eklendi» der).',
        'Araç seçili kaldıkça art arda nokta koyabilirsiniz; bitince Seç ve Taşı’ya (V) geçin.',
      ],
      gorsel: {
        dosya: 'nokta-sekil-ve-grafik-uzerinde.webp',
        aciklama: 'Çemberin ve fonksiyon grafiğinin üzerine konan noktalar o çizgiye bağlıdır; sürüklenince yalnız onun üzerinde kayar.',
        cekim: 'Kademe: Lise. Sahne: merkezi (0; 0), yarıçapı 3 olan çember ve f(x) = 0,5x² − 2 grafiği. Nokta aracıyla çemberin üzerine (3; 0) yakınına A, grafiğin üzerine x = 2 yakınına B konmuş. Seç ve Taşı ile B grafik boyunca sürükleniyorken çek; ipucu çubuğu görünsün.',
        kademeler: OL,
      },
    },
    {
      baslik: 'Noktayla neler yapabilirsin',
      kademeler: ILK,
      maddeler: [
        'Seç ve Taşı aracıyla noktayı sürükle: Ona bağlı çizgiler ve şekiller de birlikte değişir.',
        'Seç ve Taşı ile Shift tuşuna basılı tutarak birkaç noktaya dokun, sonra birine sağ tıkla ve «Seçili … noktayı birleştir»e dokun: Noktalar seçtiğin sırayla çizgilerle birleşir.',
        'Silmek için Sil aracıyla noktaya dokun ya da noktaya sağ tıklayıp «Sil»i seç.',
      ],
    },
    {
      baslik: 'Noktayla sonra neler yapabilirsiniz',
      kademeler: OL,
      maddeler: [
        'Taşımak: Seç ve Taşı (V) ile noktayı sürükleyin; noktaya bağlı bütün şekiller birlikte değişir. Seçili nokta ok tuşlarıyla bir ızgara adımı kayar (Shift ile 5 adım, Alt ile adımın onda biri).',
        'Bir şeklin ya da grafiğin üzerindeki nokta sürüklenince yalnız onun üzerinde kayar; fonksiyon değişirse (ör. sürgü oynayınca) nokta grafiği izler.',
        'Canlandırmak: Şeklin üzerindeki noktaya sağ tıklayıp «Animasyonu Aç»ı seçin; nokta şeklin üzerinde kendiliğinden dolaşır. «İzi Göster» ile geçtiği yolu çizdirebilirsiniz.',
        'Bağlamlar sekmesi noktanın koordinatlarını yazar; renk paletinden rengini değiştirebilir, kilit düğmesiyle («Konumu Kilitle / Sabitle») noktayı sabitleyebilirsiniz.',
        'Bağlamlar sekmesindeki «Orijine Göre Simetriğini Ekle», «X Eksenine Göre Yansıt» ve «Y Eksenine Göre Yansıt» düğmeleri noktanın simetriğini ekler.',
        'Silmek: Sil aracıyla noktaya tıklayın ya da noktayı seçip Delete tuşuna basın. Noktayı kullanan şekiller de silinir; geri almak için Ctrl+Z.',
      ],
    },
    {
      baslik: 'Noktalardan doğrusal fonksiyon',
      kademeler: ORTA,
      metin: 'Seçili noktalara en uygun doğruyu (y = mx + n biçiminde doğrusal fonksiyon) tek tıkla çizebilirsiniz.',
      adimlar: [
        'Seç ve Taşı (V) aracını seçin.',
        'Shift ya da Ctrl basılıyken noktalara sırayla tıklayın (ya da boş alanda sürükleyerek noktaları bir kutuyla seçin).',
        'Seçili noktalardan birine sağ tıklayın ve «Doğrusal fonksiyon uydur»u seçin.',
        'Doğru, fonksiyon olarak eklenir; ipucu çubuğu denklemini ve uyum ölçüsünü (R²) yazar. Noktalar taşınınca doğru yeniden hesaplanır.',
      ],
    },
    {
      baslik: 'Noktalardan polinom ve doğrusal fonksiyon (regresyon)',
      kademeler: LISE,
      metin:
        'Seçili noktalara en küçük kareler yöntemiyle polinom uydurulur (GeoGebra’daki «UydurPolinom» gibi). Uydurulan eğri noktalara bağlıdır: noktaları sürükledikçe yeniden hesaplanır. Eğriyi o anki hâliyle sabitlemek için eğriye sağ tıklayıp «Noktalardan ayır»ı seçin.',
      adimlar: [
        'Seç ve Taşı (V) aracını seçin.',
        'Shift ya da Ctrl basılıyken noktalara sırayla tıklayın ya da boş alanda sürükleyerek noktaları kutuyla seçin.',
        'Seçili noktalardan birine sağ tıklayın (dokunmatik ekranda basılı tutun).',
        '«Doğrusal fonksiyon uydur» derece sormadan en uygun doğruyu çizer. «Noktalara polinom uydur… (N nokta)» ise «Polinomun derecesi» kutusunu açar: dereceyi yazıp onaylayın (önerilen değer en çok 3’tür).',
        'Eğri yeni bir fonksiyon olarak eklenir ve seçilir; ipucu çubuğu denklemi ve R² değerini 4 basamakla yazar.',
      ],
      maddeler: [
        'N noktaya en çok N − 1. dereceden polinom uydurulabilir; derece N − 1 olduğunda eğri noktaların hepsinden tam geçer ve ipucu «(noktalardan tam geçiyor)» der.',
        'Aynı x değerinde birden çok nokta varsa uydurma yapılamayabilir; dereceyi düşürün.',
        'Yazarak da yapılır: «A, B ve C noktalarına ikinci dereceden polinom uydur».',
      ],
      gorsel: {
        dosya: 'nokta-sag-tik-polinom.webp',
        aciklama: 'Seçili noktalardan birine sağ tıklayınca «Doğrusal fonksiyon uydur» ve «Noktalara polinom uydur…» maddeleri çıkar.',
        cekim: 'Kademe: Lise. Sahne: A(−3; 2), B(−1; −1), C(1; −1,5), D(3; 1,5) noktaları. Seç ve Taşı ile Shift basılı tutularak dördü de seçili; D noktasına sağ tıklanmış, menüde «Seçili 4 noktayı birleştir», «Aralarındaki bağlantıları kaldır», «Doğrusal fonksiyon uydur» ve «Noktalara polinom uydur… (4 nokta)» görünüyor; fare son maddenin üstünde.',
        kademeler: LISE,
      },
    },
    {
      baslik: 'İpuçları',
      kademeler: ILK,
      maddeler: [
        'Noktayı tam bir karenin köşesine koymak için zemindeki çizgilerin kesiştiği yere dokun.',
        GERI_AL_MADDESI_ILK,
      ],
    },
    {
      baslik: 'İpuçları ve sık yapılan hatalar',
      kademeler: OL,
      maddeler: [
        'İki nokta üst üste geldiyse ekranda iki ad yan yana görünür ama sahnede iki nokta vardır; biri sürüklenince çizim ikiye ayrılır. Birine sağ tıklayıp «A ve B noktalarını birleştir»i seçerek tek noktaya indirin.',
        'Izgaraya Sıçra açıksa nokta en yakın ızgara noktasına oturur; kapatmak için boş alana sağ tıklayın.',
        'İki çizginin kesiştiği yere göz kararı nokta koymak yerine Kesiştir aracını kullanın; nokta tam kesişime konur.',
        'Koordinatı belli bir noktayı yazarak oluşturun: «A(2; 3) noktası oluştur».',
        GERI_AL_MADDESI,
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Nokta',
      kademeler: ILK,
      maddeler: [
        '… noktalarını birleştir: İki nokta üst üste geldiyse ikisini tek nokta yapar.',
        'Kilitle: Noktayı yanındaki çizginin ya da şeklin üzerine kilitler; sonra yalnız onun üzerinde kayar. «Kilit çöz» kilidi açar.',
        ...ORTAK_MADDELER_ILK,
      ],
    },
    {
      nesne: 'Nokta',
      kademeler: OL,
      maddeler: [
        'A ve B noktalarını birleştir: İki nokta üst üste geldiyse (ya da tam iki nokta seçiliyse) ikisini tek noktaya indirir; birden çok nokta üst üsteyse «Noktaları birleştir ▸» alt menüsü açılır. Çoklu seçimde madde «(tek nokta yap)» diye biter.',
        'Kilitle (birden çok aday varsa «Kilitle: AB»): Noktayı yakınındaki doğru, doğru parçası, ışın, çember, elips, yay, daire dilimi, çokgen ya da fonksiyon grafiğinin üzerine kilitler.',
        'Kilit çöz: Bir çizgiye kilitli noktayı serbest bırakır.',
        'Yay ölç ▸: Nokta bir çemberin üzerindeyse o çemberdeki diğer noktalarla arasındaki yayları listeler; seçtiğiniz yayın uzunluğu ve ölçüsü yazılır (işaretli yay yeniden seçilince ölçüm kalkar).',
        'Açısını ölç: Noktada iki kol birleşiyorsa açıyı ölçer. Üç ya da daha çok kol varsa «Açı ölç ▸» alt menüsünden hangi kol çiftinin açısının ölçüleceğini seçersiniz; her madde açının adını ve ölçüsünü yazar.',
        'Açısını ölç (merkez açı) / Merkez açıyı gizle: Nokta bir yayın ya da daire diliminin merkeziyse merkez açıyı gösterir ya da gizler.',
        'İç açı / dış açı: Noktadaki ölçülmüş açıyı iç açı ile dış açı (360° − iç açı) arasında değiştirir; birden çok açı varsa hangisi olduğu sorulur.',
        '[AB] uzunluğunu ölç (baştan sona), [AD] uzunluğunu ölç (D noktasına kadar) …: Nokta bir doğru parçasının ya da doğrunun arasındaysa parça parça uzunlukları ölçer ya da gizler.',
        '[AB] kenarını P noktasından ikiye ayır · AB yayını P noktasından ikiye ayır · c çemberini P–Q yaylarına ayır · ABC alanını P–Q kirişinden böl: Nokta bir şeklin üzerindeyse şekli o noktadan böler (çember ve alan için şeklin üzerinde ikinci bir nokta gerekir).',
        'Animasyonu Aç / Animasyonu Durdur: Bir şeklin ya da fonksiyon grafiğinin üzerindeki nokta, şeklin üzerinde kendiliğinden dolaşır.',
        ...IZ_MADDELERI,
        ...ORTAK_MADDELER,
      ],
    },
    {
      nesne: 'Seçili noktalar (iki ya da daha çok)',
      kademeler: ILK,
      maddeler: [
        'Seçili … noktayı birleştir: Seçtiğin noktaları seçtiğin sırayla çizgilerle birleştirir.',
        'Aralarındaki bağlantıları kaldır: Seçili noktalar arasındaki çizgileri siler.',
        'Seçili … nesneyi sil: Seçtiğin bütün noktaları siler.',
      ],
    },
    {
      nesne: 'Seçili noktalar (iki ya da daha çok)',
      kademeler: ORTA,
      maddeler: [
        'Seçili N noktayı birleştir: Noktaları seçtiğiniz sırayla doğru parçalarıyla birleştirir (kırık çizgi); var olan bağlantı yinelenmez.',
        'Aralarındaki bağlantıları kaldır: İki ucu da seçili olan doğru parçalarını siler.',
        'Doğrusal fonksiyon uydur: Seçili noktalara en uygun doğruyu fonksiyon olarak çizer; ipucu çubuğu denklemi ve R² değerini yazar. Doğru noktalara bağlıdır.',
        'BD yayını ölç: Seçili iki nokta aynı çemberin üzerindeyse aralarındaki yayı ölçer.',
        'Kopyala · Seçili N nesneyi sil: Bütün seçime uygulanır.',
      ],
    },
    {
      nesne: 'Seçili noktalar (iki ya da daha çok)',
      kademeler: LISE,
      maddeler: [
        'Seçili N noktayı birleştir: Noktaları seçtiğiniz sırayla doğru parçalarıyla birleştirir (kırık çizgi); var olan bağlantı yinelenmez.',
        'Aralarındaki bağlantıları kaldır: İki ucu da seçili olan doğru parçalarını siler.',
        'Doğrusal fonksiyon uydur: Derece sormadan seçili noktalara en küçük kareler yöntemiyle en uygun doğruyu (doğrusal regresyon) fonksiyon olarak çizer; ipucu çubuğu denklemi ve R² değerini yazar.',
        'Noktalara polinom uydur… (N nokta): «Polinomun derecesi» kutusunu açar; yazdığınız dereceden en uygun polinomu çizer. N noktaya en çok N − 1. derece uyar; N − 1. derecede eğri noktaların hepsinden geçer. Eğri noktalara bağlıdır; noktalar taşınınca yeniden uydurulur.',
        'BD yayını ölç: Seçili iki nokta aynı çemberin üzerindeyse aralarındaki yayı ölçer.',
        'Kopyala · Seçili N nesneyi sil: Bütün seçime uygulanır.',
      ],
    },
  ],
  komutlar: [
    { ornek: '3 nokta koy', aciklama: 'Görünür alana üç nokta koyar.', kademeler: ILK },
    { ornek: 'A(2; 3) noktası oluştur', aciklama: 'Koordinatı verilen nokta.', kademeler: OL },
    { ornek: 'A(0,0), B(4,0) ve C(2,3) noktalarını oluştur', kademeler: OL },
    { ornek: 'P = (-2; 4)', aciklama: 'Kısa yazım: adı ve koordinatı.', kademeler: OL },
    { ornek: 'çemberin üzerine bir nokta koy', aciklama: 'Nokta çembere bağlı oluşur.', kademeler: OL },
    { ornek: 'AB doğru parçası üzerinde bir nokta al', kademeler: OL },
    { ornek: 'f üzerinde bir nokta koy', aciklama: 'Fonksiyon grafiği üzerinde kayan nokta.', kademeler: OL },
    { ornek: 'C noktasını AB doğrusuna kilitle', kademeler: OL },
    { ornek: 'A ve C noktalarını birleştir', aciklama: 'İki noktayı tek noktaya indirir.', kademeler: OL },
    { ornek: 'A, B ve C noktalarına ikinci dereceden polinom uydur', aciklama: 'Noktalardan geçen karesel fonksiyon.', kademeler: LISE },
    { ornek: 'A, B, C, D noktalarına en uygun karesel fonksiyonu uydur', kademeler: LISE },
    { ornek: 'tüm noktalara 3. derece polinom uydur', kademeler: LISE },
  ],
  ilgili: ['arac-select', 'arac-intersect', 'arac-function', 'kesfet-polinom', 'kesfet-yazarak-komut', 'kesfet-secme-duzenleme'],
};

/* ------------------------------------------------------------------ Doğru Parçası */

const dogruParcasi: YardimKonusu = {
  id: 'arac-segment',
  tur: 'arac',
  arac: 'segment',
  kategori: GRUP.temel,
  baslik: 'Doğru Parçası',
  ozet: 'İki noktayı birleştiren doğru parçası çizer. Noktalara tıklayarak ya da başlangıçtan bitişe sürükleyerek çizilir; uzunluğu sonradan ölçülür, ayarlanır ya da sürgüye bağlanır.',
  kademeler: panelKademeleri('segment'),
  anahtarSozcukler: [
    'doğru parçası çiz', 'iki noktayı birleştir', 'çizgi çiz', '[AB]', 'kenar çiz', 'parça uzunluğu', 'uzunluğu ayarla', 'parçayı ikiye ayır',
  ],
  kisayol: kisayolu('segment'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Doğru Parçası’nı seçin (kısayol L). Alttaki çubuk «İki nokta seçin» der.',
        'Başlangıç noktasına tıklayın: var olan bir noktaya tıklarsanız o kullanılır, boş yere tıklarsanız orada yeni nokta açılır.',
        'Bitiş noktasına tıklayın; [AB] doğru parçası çizilir.',
        'Sürükleyerek çizmek için başlangıçta basılı tutup bitişe kadar sürükleyin; uzunluk sürüklerken yazılır ve bıraktığınızda uç bu uzunluğa oturur.',
      ],
      gorsel: {
        dosya: 'dogru-parcasi-surukleyerek.webp',
        aciklama: 'Sürükleyerek çizerken parçanın uzunluğu canlı olarak yazılır.',
        cekim: 'Kademe: Ortaokul. Boş sahne, kareli zemin, eksenler açık. Doğru Parçası aracı seçili; (−2; 1) noktasından basılıp (3; 3) yakınına kadar sürüklenirken (fare bırakılmadan) çek: önizleme parçası ve uzunluk yazısı görünsün.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Uçları Seç ve Taşı (V) ile sürükleyin; parça birlikte değişir. Parçanın gövdesini sürüklerseniz parça bütün olarak kayar.',
        'Uzunluğunu ölçmek için parçaya sağ tıklayıp «Uzunluğunu ölç»ü seçin ya da Uzunluk Ölç / Birimle Ölç aracıyla parçaya tıklayın.',
        'Belli bir uzunluğa getirmek için sağ tık > «Uzunluğu ayarla…» kutusuna yeni uzunluğu yazın.',
        'Parçanın üzerine nokta koyup parçayı o noktadan ikiye ayırabilir, parçanın iki bölümünün uzunluklarını ayrı ayrı ölçebilirsiniz.',
        'Eş parçaları eşitlik çentiğiyle işaretleyin (sağ tık > «Eşitlik işareti»).',
        'Uzunluğu bir sürgüye bağlayıp sürgüyle değiştirebilir, Bağlamlar sekmesinden «Orta Noktayı Bul & Ekle» ile orta noktasını ekleyebilirsiniz.',
      ],
    },
    {
      baslik: 'İpuçları ve sık yapılan hatalar',
      maddeler: [
        'Uzunluğu baştan belli bir parça için Ölçülü Doğru Parçası aracını kullanın.',
        'Kapalı bir şekil çiziyorsanız kenarları tek tek çizmek yerine Çokgen aracını kullanın; alanı ve çevresi doğrudan ölçülür.',
        'Doğru parçalarıyla kapattığınız bölgenin alanını da ölçebilirsiniz: Alanı Bul aracıyla bölgenin içine tıklayın.',
        TEMIZLE_MADDESI,
        GERI_AL_MADDESI,
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Doğru parçası',
      maddeler: [
        'P noktasından ikiye ayır: Parçanın üzerinde nokta varsa parçayı o noktadan iki doğru parçasına böler.',
        'Uzunluğunu ölç: Parçanın uzunluğunu yazar. Parçanın üzerinde noktalar varsa madde «[AB] uzunluğunu ölç (baştan sona)», «[AD] uzunluğunu ölç (D noktasına kadar)» gibi seçeneklere ayrılır; açık olanlar «… uzunluğunu gizle» olur.',
        'Uzunluğu ayarla…: «Uzunluk» kutusuna yazdığınız değere göre parçayı uzatır ya da kısaltır (br).',
        ESITLIK_MADDESI,
        surguyeBaglaMaddesi('Uzunluk'),
        ...IZ_MADDELERI,
        ...ORTAK_MADDELER,
      ],
    },
    {
      nesne: 'Uzunluk etiketi',
      maddeler: [...ETIKET_MADDELERI],
    },
    {
      nesne: 'Seçili doğru parçaları (iki ya da daha çok)',
      maddeler: [
        'Eşit olarak işaretle: Seçili parçaların hepsine aynı (boştaki) sayıda eşitlik çentiği koyar.',
        'Kopyala · Seçili N nesneyi sil: Bütün seçime uygulanır.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'AB doğru parçası çiz' },
    { ornek: '[AB] çiz' },
    { ornek: '(0,0) ile (4,3) arasında doğru parçası çiz' },
    { ornek: "A'dan başlayan 5 birimlik doğru parçası" },
    { ornek: 'A, B, C, D noktalarını sırayla birleştir', aciklama: 'Ardışık noktaları doğru parçalarıyla birleştirir.' },
    { ornek: "AB'nin uzunluğunu 5 yap", aciklama: 'Var olan parçanın uzunluğunu değiştirir.' },
    { ornek: '[AB] uzunluğunu ölç' },
    { ornek: 'AB ile CD\'yi eşit işaretle', aciklama: 'İki parçaya aynı eşitlik çentiğini koyar.' },
  ],
  ilgili: ['arac-segment_length', 'arac-measure_distance', 'arac-midpoint', 'arac-polygon', 'kesfet-olcme'],
};

/* ------------------------------------------------------------------ Doğru */

const dogru: YardimKonusu = {
  id: 'arac-line',
  tur: 'arac',
  arac: 'line',
  kategori: GRUP.temel,
  baslik: 'Doğru',
  ozet: 'İki noktadan geçen ve iki yönde sınırsız uzayan doğru çizer. Denklemi tuvale yazdırılabilir; tanım noktaları sürüklenince doğru da döner ya da kayar.',
  kademeler: panelKademeleri('line'),
  anahtarSozcukler: ['doğru çiz', 'sonsuz doğru', 'iki noktadan geçen doğru', 'doğrunun denklemi', 'yatay doğru', 'dikey doğru', 'eğimli doğru'],
  kisayol: kisayolu('line'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Doğru’yu seçin (kısayol D). Alttaki çubuk «İki nokta seçin; doğru bu iki noktadan geçer» der.',
        'Birinci noktaya tıklayın (var olan nokta ya da boş yer).',
        'İkinci noktaya tıklayın; doğru iki noktadan geçecek biçimde çizilir ve tuvalin iki ucuna kadar uzar.',
      ],
      gorsel: {
        dosya: 'dogru-denklem-goster.webp',
        aciklama: 'Doğruya sağ tıklayıp «Denklemi göster» seçilince denklemi doğrunun yanında yazılır.',
        cekim: 'Kademe: Ortaokul. Sahne: A(−2; −1) ve B(2; 1) noktalarından geçen doğru, eksenler açık. Doğruya sağ tıklanmış; menüde «İki nokta arasındaki mesafeyi ölç», «Denklemi göster», «Sürgüye bağla», «İzi Göster (İz Bırak)» görünüyor, fare «Denklemi göster» üstünde.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Tanım noktalarından birini Seç ve Taşı (V) ile sürükleyin: doğru o noktanın çevresinde döner. Doğrunun kendisini sürüklerseniz doğru paralel kayar.',
        'Denklemini tuvale yazdırmak için sağ tık > «Denklemi göster».',
        'Doğrunun üzerine Nokta aracıyla nokta koyabilir, bu noktalar arasındaki uzunlukları sağ tık menüsünden ölçebilirsiniz.',
        'Bu doğruya dik ya da paralel doğru çizmek için Dik Doğru / Paralel Doğru aracıyla önce bu doğruya tıklayın.',
        'Eğimi ölçmek için Eğim Ölç aracıyla iki tanım noktasına tıklayın.',
      ],
    },
    {
      baslik: 'İpuçları',
      maddeler: [
        'Belli bir eğimle ya da yatay / dikey doğru için yazarak komut verin: «eğimi 2 olan ve A’dan geçen doğru», «x = 3 doğrusu».',
        'İki ucu olan bir çizgi istiyorsanız Doğru Parçası, tek yönde uzayan çizgi istiyorsanız Işın aracını kullanın.',
        TEMIZLE_MADDESI,
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Doğru',
      maddeler: [
        'İki nokta arasındaki mesafeyi ölç / gizle: Doğrunun iki tanım noktası arasındaki uzaklığı yazar.',
        '[AD] uzunluğunu ölç …: Doğrunun üzerine nokta konduysa bu noktalar arasındaki uzunlukları ayrı ayrı ölçer.',
        'Denklemi göster / Denklemi gizle: Doğrunun denklemini tuvale yazar ya da kaldırır.',
        surguyeBaglaMaddesi('Uzunluk'),
        ...IZ_MADDELERI,
        ...ORTAK_MADDELER,
      ],
    },
  ],
  komutlar: [
    { ornek: 'AB doğrusunu çiz' },
    { ornek: "A'dan geçen yatay doğru" },
    { ornek: 'A noktasından geçen dikey doğru çiz' },
    { ornek: "eğimi 2 olan ve A'dan geçen doğru" },
    { ornek: '(1,2) noktasından geçen, eğimi -1/2 olan doğru' },
    { ornek: 'x = 3 doğrusu' },
    { ornek: 'AB doğrusunun denklemini göster' },
  ],
  ilgili: ['arac-segment', 'arac-ray', 'arac-perpendicular', 'arac-parallel', 'arac-measure_slope', 'arac-intersect'],
};

/* ------------------------------------------------------------------ Işın */

const isin: YardimKonusu = {
  id: 'arac-ray',
  tur: 'arac',
  arac: 'ray',
  kategori: GRUP.temel,
  baslik: 'Işın',
  ozet: 'Bir başlangıç noktasından çıkıp ikinci noktadan geçerek tek yönde sınırsız uzayan ışın çizer.',
  kademeler: panelKademeleri('ray'),
  anahtarSozcukler: ['ışın çiz', 'başlangıç noktası', 'tek yönlü çizgi', 'açının kolu', '[AB ışını'],
  kisayol: kisayolu('ray'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Işın’ı seçin (kısayol I).',
        'Önce ışının başlangıç noktasına tıklayın.',
        'Sonra ışının geçeceği noktaya tıklayın; ışın bu yönde tuvalin kenarına kadar uzar.',
      ],
      gorsel: {
        dosya: 'isin-iki-tiklama.webp',
        aciklama: 'Işın, ilk tıklanan noktadan başlar ve ikinci noktadan geçerek tek yönde uzar.',
        cekim: 'Kademe: Ortaokul. Sahne boş, kareli zemin. Işın aracıyla önce (−3; −1), sonra (1; 1) tıklanmış; [AB ışını çizilmiş ve seçili. Alt çubukta Işın yönergesi görünsün.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Başlangıç noktasını sürükleyince ışın kayar, geçtiği noktayı sürükleyince yönü değişir (Seç ve Taşı, V).',
        'İki ışını aynı başlangıç noktasından çizerek bir açı kurabilir, köşe noktasına sağ tıklayıp «Açısını ölç»ü seçebilirsiniz.',
        'Işının uzantısıyla başka şekillerin kesişimini Kesiştir aracıyla bulabilirsiniz.',
      ],
    },
    {
      baslik: 'İpuçları',
      maddeler: [
        'Hazır açı için Açı Oluştur aracı ya da «B’den çıkan 30 derecelik ışın» gibi bir komut daha hızlıdır.',
        TEMIZLE_MADDESI,
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Işın',
      maddeler: [
        'İki nokta arasındaki mesafeyi ölç / gizle: Başlangıç noktası ile geçtiği nokta arasındaki uzaklığı yazar.',
        surguyeBaglaMaddesi('Uzunluk'),
        ...IZ_MADDELERI,
        ...ORTAK_MADDELER,
      ],
    },
  ],
  komutlar: [
    { ornek: 'AB ışını çiz' },
    { ornek: "A'dan başlayan ve B'den geçen ışın çiz" },
    { ornek: "B'den çıkan 30 derecelik ışın" },
    { ornek: "A'dan yukarı doğru ışın çiz" },
  ],
  ilgili: ['arac-line', 'arac-segment', 'arac-angle', 'arac-angle_bisector'],
};

/* ------------------------------------------------------------------ Ölçülü Doğru Parçası */

const olculuParca: YardimKonusu = {
  id: 'arac-segment_length',
  tur: 'arac',
  arac: 'segment_length',
  kategori: GRUP.temel,
  baslik: 'Ölçülü Doğru Parçası',
  ozet: 'Bir başlangıç noktasına tıklayıp uzunluğu sayı olarak yazarak tam istenen uzunlukta doğru parçası çizer.',
  kademeler: panelKademeleri('segment_length'),
  anahtarSozcukler: [
    'uzunluğu verilen doğru parçası', 'belli uzunlukta çizgi', '5 birimlik doğru parçası', 'ölçülü çizim', 'cetvelle çizim', 'uzunluk yazarak çiz',
  ],
  kisayol: kisayolu('segment_length'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Ölçülü Doğru Parçası’nı seçin (kısayol Shift+L). Alt çubuk «Uzunluğu Verilen Doğru Parçası» yazar.',
        'Başlangıç noktasına tıklayın (var olan nokta ya da boş yer).',
        'Açılan pencerede «A noktasından başlayan parçanın uzunluğu» kutusuna uzunluğu yazın (birim br, önerilen 5) ve onaylayın.',
        'Parça başlangıç noktasından yatay olarak sağa doğru çizilir.',
      ],
      gorsel: {
        dosya: 'olculu-parca-penceresi.webp',
        aciklama: 'Başlangıç noktasına tıklayınca uzunluğun yazıldığı pencere açılır.',
        cekim: 'Kademe: Ortaokul. Sahne: A(−3; 0) noktası. Ölçülü Doğru Parçası aracıyla A’ya tıklanmış; «Uzunluğu Verilen Doğru Parçası» penceresi açık, kutuda 7 yazıyor.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Parçanın uç noktasını Seç ve Taşı (V) ile sürükleyerek yönünü değiştirebilirsiniz; uç serbest olduğu için uzunluk da değişir.',
        'Uzunluğu yeniden belli bir değere getirmek için parçaya sağ tıklayıp «Uzunluğu ayarla…»yı seçin.',
        'Uzunluğu sürekli değiştirmek için sağ tık > «Sürgüye bağla ▸ Uzunluk».',
        'Pergel aracıyla bu uzunluğu başka yere taşıyabilir, verilen kenar uzunluklarıyla üçgen inşa edebilirsiniz.',
      ],
    },
    {
      baslik: 'İpuçları',
      maddeler: [
        'Kutuya sayı ya da işlem yazabilirsiniz (ör. 5, 2*3, sqrt(8)). Bir sürgünün adını yazarsanız sürgünün o anki değeri kullanılır.',
        'Uzunluk sıfırdan büyük ve en çok 100 br olmalıdır.',
        'Yazarak da çizebilirsiniz: «A’dan başlayan 5 birimlik doğru parçası».',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Doğru parçası',
      maddeler: [
        'Uzunluğunu ölç: Parçanın uzunluğunu yazar.',
        'Uzunluğu ayarla…: Parçayı yazdığınız uzunluğa getirir (br).',
        ESITLIK_MADDESI,
        surguyeBaglaMaddesi('Uzunluk'),
        ...IZ_MADDELERI,
        ...ORTAK_MADDELER,
      ],
    },
  ],
  komutlar: [
    { ornek: "A'dan başlayan 5 birimlik doğru parçası" },
    { ornek: 'uzunluğu 7 cm olan doğru parçası çiz' },
    { ornek: "A'dan yukarı doğru 3 birimlik doğru parçası çiz" },
    { ornek: "AB'nin uzunluğunu 5 yap" },
  ],
  ilgili: ['arac-segment', 'arac-compass', 'arac-measure_distance'],
};

/* ------------------------------------------------------------------ Çember */

const cember: YardimKonusu = {
  id: 'arac-circle',
  tur: 'arac',
  arac: 'circle',
  kategori: GRUP.temel,
  baslik: 'Çember',
  ozet: 'Merkezine ve üzerinden geçeceği noktaya tıklayarak ya da merkezden sürükleyerek çember çizer. Çember Araçları grubunda «Merkez ve Nokta ile Çember» adıyla da bulunur.',
  kademeler: panelKademeleri('circle'),
  anahtarSozcukler: ['çember çiz', 'daire çiz', 'merkez ve nokta ile çember', 'yuvarlak çiz', 'çember büyüt', 'çember merkezi'],
  kisayol: kisayolu('circle'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Çember’i seç.',
        'Önce çemberin merkezi olacak yere dokun.',
        'Sonra çemberin geçeceği yere dokun; çember çizilir.',
        'İstersen merkezden basılı tutup sürükleyerek de çizebilirsin; bıraktığın yer çemberin büyüklüğünü belirler.',
      ],
      gorsel: {
        dosya: 'cember-ilkokul-suruklerken.webp',
        aciklama: 'Merkezden sürükleyerek çember çizilir; ilkokulda merkez noktası ve adı gösterilmez.',
        cekim: 'Kademe: İlkokul. Boş sahne, kareli zemin. Çember aracı seçili; (0; 0) karesinin köşesinden basılıp sağa doğru 3 kare sürüklenirken (bırakılmadan) çek; önizleme çemberi ve büyüklük yazısı görünsün.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Çember’i seçin (kısayol C). Alt çubuk «Merkez ve Nokta ile Çember» yazar.',
        'Önce merkeze tıklayın (var olan nokta ya da boş yer).',
        'Sonra çemberin geçeceği noktaya tıklayın; bu nokta çemberin yarıçap noktası olur.',
        'Ya da merkezden basılı tutup sürükleyin: sürüklerken yarıçap yazılır, bırakınca sabit yarıçaplı çember çizilir.',
      ],
      gorsel: {
        dosya: 'cember-sag-tik.webp',
        aciklama: 'Çembere sağ tıklayınca alan, çevre, yarıçap ölçümü ve yay işlemleri sunulur.',
        cekim: 'Kademe: Ortaokul. Sahne: A(0; 0) merkezli, B(3; 0) noktasından geçen çember; çemberin üzerinde C(0; 3) noktası. Çemberin çizgisine sağ tıklanmış; menüde «Alanını ölç», «Çevresini ölç», «Yarıçap uzunluğunu ölç», «B – C noktalarından iki yaya ayır», «Yay ölç», «Yarıçapı ayarla…» görünüyor.',
        kademeler: OL,
      },
    },
    {
      baslik: 'Çemberle neler yapabilirsin',
      kademeler: ILK,
      maddeler: [
        'Seç ve Taşı aracıyla çemberi çizgisinden tutup sürükle: Çember yer değiştirir.',
        'Çembere sağ tıklayıp «Yarıçapı ayarla…»yı seçersen çemberi büyütebilir ya da küçültebilirsin.',
        'Silmek için Sil aracıyla çembere dokun.',
      ],
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      kademeler: OL,
      maddeler: [
        'Merkezi Seç ve Taşı (V) ile sürükleyince çember kayar; yarıçap noktasını sürükleyince yarıçap değişir. Sürükleyerek çizilen çemberin yarıçap noktası yoktur, yarıçapı sağ tık > «Yarıçapı ayarla…» ile değişir.',
        'Alanını, çevresini ve yarıçap uzunluğunu sağ tık menüsünden ölçün.',
        'Çemberin üzerine noktalar koyup aralarındaki yayları «Yay ölç» ile ölçebilir, çemberi iki noktadan yaylara ayırabilirsiniz.',
        'Yarıçapı bir sürgüye bağlayabilir, çemberi Kesiştir aracıyla doğrular, başka çemberler ya da fonksiyon grafikleriyle kesiştirebilirsiniz.',
      ],
    },
    {
      baslik: 'İpuçları',
      kademeler: OL,
      maddeler: ['Yarıçapı belli bir çember için Yarıçapla Çember aracını kullanın.', TEMIZLE_MADDESI],
    },
    {
      baslik: 'Lisede',
      kademeler: LISE,
      maddeler: [
        'Üç noktadan geçen çember için 3 Noktalı Çember aracını kullanın.',
        'Çember döndürülünce aynı göründüğü için Döndürme aracıyla döndürülmez; döndürme için yay ya da daire dilimi kullanın.',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Çember',
      kademeler: ILK,
      maddeler: [
        'Yarıçapı ayarla…: Çemberin merkezinden çizgisine olan uzaklığı yazarak çemberi büyütür ya da küçültür.',
        ...ORTAK_MADDELER_ILK,
      ],
    },
    {
      nesne: 'Çember',
      kademeler: OL,
      maddeler: [
        'Alanını ölç: Dairenin alanını çemberin yanına yazar.',
        'Çevresini ölç: Çemberin uzunluğunu (çevresini) yazar.',
        'Yarıçap uzunluğunu ölç / gizle: Yarıçap etiketini gösterir ya da gizler.',
        'B – C noktalarından iki yaya ayır: Çemberin üzerinde en az iki nokta varsa çemberi bu noktalardan iki yaya böler.',
        'Yay ölç ▸: Çemberin üzerindeki her nokta çifti arasındaki küçük yayı listeler; seçilen yayın uzunluğu ve ölçüsü yazılır, çember bölünmez. Üzerinde nokta yoksa madde «Yay ölçmek için çemberin üzerine iki nokta koyun» der.',
        'Yarıçapı ayarla…: «Yarıçap» kutusuna yazdığınız değere göre çemberi büyütür ya da küçültür (br).',
        surguyeBaglaMaddesi('Yarıçap'),
        ...IZ_MADDELERI,
        ...ORTAK_MADDELER,
      ],
    },
    { nesne: 'Alan, çevre ya da yarıçap etiketi', kademeler: OL, maddeler: [...ETIKET_MADDELERI] },
  ],
  komutlar: [
    { ornek: 'Çember çiz', kademeler: ILK },
    { ornek: 'Kırmızı bir çember çiz', kademeler: ILK },
    { ornek: 'Yarıçapı 3 olan çember çiz', kademeler: OL },
    { ornek: "A merkezli ve B'den geçen çember çiz", kademeler: OL },
    { ornek: '(1; 2) merkezli 3 yarıçaplı çember çiz', kademeler: OL },
    { ornek: 'AB çaplı çember çiz', kademeler: OL },
    { ornek: 'Çapı 8 olan çember çiz', kademeler: OL },
    { ornek: 'Yarıçapları 1, 2 ve 3 olan eş merkezli çemberler çiz', kademeler: OL },
    { ornek: 'çemberin yarıçapını 4 yap', kademeler: OL },
    { ornek: 'Çemberin alanını hesapla', kademeler: OL },
    { ornek: 'Birim çember çiz', kademeler: LISE },
    { ornek: 'x² + y² = 16 çemberini çiz', aciklama: 'Denklemi verilen çember.', kademeler: LISE },
  ],
  ilgili: ['arac-circle_radius', 'arac-circle_3points', 'arac-compass', 'arac-arc', 'arac-measure_arc', 'kesfet-olcme'],
};

/* ------------------------------------------------------------------ Çokgen */

const cokgen: YardimKonusu = {
  id: 'arac-polygon',
  tur: 'arac',
  arac: 'polygon',
  kategori: GRUP.temel,
  baslik: 'Çokgen',
  ozet: 'Köşelere sırayla tıklayarak üçgen, dörtgen ya da başka bir çokgen çizer; ilk köşeye yeniden tıklayınca ya da «Tamamla» düğmesine basınca şekil kapanır.',
  kademeler: panelKademeleri('polygon'),
  anahtarSozcukler: [
    'çokgen çiz', 'üçgen çiz', 'dörtgen çiz', 'beşgen çiz', 'dikdörtgen çiz', 'şekil oluştur', 'kapalı şekil', 'köşe ekle', 'kenar uzunlukları', 'şeklin çevresi',
  ],
  kisayol: kisayolu('polygon'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Çokgen’i seç.',
        'Şeklin köşelerine sırayla dokun.',
        'Bitirmek için ilk köşeye yeniden dokun ya da alttaki «Tamamla» düğmesine bas (üç köşeden sonra görünür).',
        'Vazgeçersen «İptal»e bas.',
      ],
      maddeler: ['İlkokulda çokgen en çok 8 köşeli (sekizgen) olur; sekizinci köşeden sonra şekli ilk köşeye dokunarak kapat.'],
      gorsel: {
        dosya: 'cokgen-ilkokul-tamamla.webp',
        aciklama: 'Köşeler konurken altta «Çokgen · … köşe belirlendi» çubuğu ve «Tamamla» düğmesi görünür.',
        cekim: 'Kademe: İlkokul. Boş sahne, kareli zemin. Çokgen aracıyla (0; 0), (4; 0), (4; 3) köşelerine dokunulmuş, imleç (0; 3) köşesinde. Alttaki çubukta «Çokgen · 3 köşe belirlendi», «Tamamla» ve «İptal» görünsün.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Çokgen’i seçin (kısayol P). Alt çubuk «Köşelere sırayla tıklayın» der.',
        'Köşelere sırayla tıklayın; var olan noktalar köşe olarak kullanılabilir, boş yere tıklarsanız yeni köşe açılır.',
        'Kapatmak için ilk köşeye yeniden tıklayın ya da alt çubuktaki «Tamamla»ya basın (üç köşeden sonra görünür). Çokgen köşe adlarıyla adlandırılır (ör. «ABCD Çokgeni»).',
        'Vazgeçmek için «İptal»e basın.',
      ],
      gorsel: {
        dosya: 'cokgen-kenar-sag-tik.webp',
        aciklama: 'Çokgenin bir kenarına sağ tıklayınca o kenarı ölçme, tüm kenarları, alanı ve çevreyi ölçme maddeleri çıkar.',
        cekim: 'Kademe: Ortaokul. Sahne: A(0; 0), B(5; 0), C(4; 3), D(1; 3) köşeli ABCD çokgeni. [AB] kenarının ortasına sağ tıklanmış; menüde «[AB] kenarını ölç (5 br)», «Tüm kenarları ölç», «Alanını ölç», «Çevresini ölç», «Eşitlik işareti», «Sürgüye bağla» görünüyor.',
        kademeler: OL,
      },
    },
    {
      baslik: 'Şekille neler yapabilirsin',
      kademeler: ILK,
      maddeler: [
        'Seç ve Taşı ile bir köşeyi sürükle: Şeklin biçimi değişir. Şeklin içinden tutup sürüklersen şekil yer değiştirir.',
        'Bir kenara sağ tıklayıp «… kenarını ölç»e dokun: O kenarın uzunluğu yazılır. «Tüm kenarları ölç» bütün kenarları yazar.',
        'Çevresini ölçmek için sağ tıklayıp «Çevresini ölç»ü seç ya da Çevre Hesapla aracıyla şekle dokun.',
        'Şekli döndürmek için Şekli Döndür, simetriğini çizmek için Yansıt aracını kullan.',
      ],
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      kademeler: OL,
      maddeler: [
        'Köşeleri Seç ve Taşı (V) ile sürükleyin; ölçüler (kenar, alan, çevre, açı) canlı güncellenir. Çokgenin içinden sürüklerseniz bütün şekil kayar.',
        'Kenarları, alanı ve çevreyi sağ tık menüsünden ölçün; bir köşe noktasına sağ tıklayıp «Açısını ölç» ile iç açıyı gösterin.',
        'Kenarlarına nokta koyup alanı iki kirişle bölebilirsiniz («Alanı böl»).',
        'Bir kenar uzunluğunu ya da köşe açısını sürgüye bağlayıp şekli sürgüyle değiştirin.',
        'Bağlamlar sekmesindeki «Ağırlık Merkezini (G) Ekle» ile ağırlık merkezini ekleyin.',
      ],
    },
    { baslik: 'Dönüşümler', kademeler: ORTA, metin: 'Öteleme ve Yansıma araçlarıyla çokgenin ötelemesini ve yansımasını çizin; görüntü vektöre ya da aynaya bağlı kalır.' },
    { baslik: 'Dönüşümler', kademeler: LISE, metin: 'Döndürme aracıyla çokgeni döndürün; Öteleme ve Yansıma araçlarıyla ötelemesini ve yansımasını çizin (görüntü vektöre ya da aynaya bağlı kalır).' },
    {
      baslik: 'İpuçları ve sık yapılan hatalar',
      kademeler: OL,
      maddeler: [
        'Köşeler aynı doğru üzerindeyse alan sıfır olduğu için şekil kapanmaz; köşelerden birini doğrunun dışına taşıyın.',
        'Zaten seçtiğiniz bir köşeye (ilki dışında) yeniden tıklarsanız ipucu çubuğu uyarır; ilk köşeye tıklamak şekli kapatır.',
        'Kare ve düzgün çokgen için Düzgün Çokgen aracı daha hızlıdır. Dikdörtgeni yazarak da çizebilirsiniz: «Eni 3 boyu 5 olan dikdörtgen çiz».',
        GERI_AL_MADDESI,
      ],
    },
  ],
  sagTik: cokgenSagTik('Çokgen'),
  komutlar: [
    { ornek: 'Üçgen çiz', kademeler: ILK },
    { ornek: 'Dörtgen çiz', kademeler: ILK },
    { ornek: '5 köşeli çokgen çiz', kademeler: ILK },
    { ornek: 'Dikdörtgen çiz' },
    { ornek: 'Eni 3 boyu 5 olan dikdörtgen çiz' },
    { ornek: 'ABCDE çokgenini çiz', kademeler: OL },
    { ornek: '(0; 0), (4; 0), (4; 3), (0; 3) köşeli çokgen çiz', kademeler: OL },
    { ornek: 'A, B, C ve D noktalarından dörtgen oluştur', kademeler: OL },
    { ornek: 'Kenarları 3, 4 ve 5 olan üçgen çiz', kademeler: OL },
    { ornek: 'Paralelkenar çiz', kademeler: OL },
    { ornek: 'Tabanları 6 ve 4, yüksekliği 3 olan yamuk çiz', kademeler: OL },
    { ornek: "ABC'nin alanı kaç?", kademeler: OL },
    { ornek: 'Üçgenin tüm kenarlarını ölç', kademeler: OL },
  ],
  ilgili: ['arac-regular_polygon', 'arac-measure_area', 'arac-measure_perimeter', 'kesfet-olcme'],
};

/* ------------------------------------------------------------------ Kalem */

const kalem: YardimKonusu = {
  id: 'arac-pen',
  tur: 'arac',
  arac: 'pen',
  kategori: GRUP.temel,
  baslik: 'Kalem',
  ozet: 'Tuvale basılı tutup sürükleyerek serbest çizgi çizer: yol çizmek, şekil boyamak, örüntü ya da işaret çizmek için.',
  kademeler: panelKademeleri('pen'),
  anahtarSozcukler: ['kalem', 'serbest çizim', 'elle çiz', 'karalama', 'yol çiz', 'boya', 'çizgi çek'],
  kisayol: kisayolu('pen'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araçlardan Kalem’i seç.',
        'Tuvale basılı tut ve sürükleyerek çiz.',
        'Bırakınca çizgi tamamlanır. Her sürükleme ayrı bir çizgi olur.',
      ],
      gorsel: {
        dosya: 'kalem-ilkokul-yol.webp',
        aciklama: 'Kalemle kareli zeminde bir başlangıç noktasından hedefe giden yol çizilir.',
        cekim: 'Kademe: İlkokul. Sahne: kareli zemin; Nokta aracıyla (−4; −2) ve (4; 2) köşelerine birer nokta konmuş. Kalem aracı seçili; iki nokta arasında karelerin kenarlarını izleyen pembe bir yol çizilmiş. Alttaki çubukta «Kalem · Basılı tutup sürükleyerek çiz; bırakınca çizgi tamamlanır.» yazsın.',
      },
    },
    {
      baslik: 'Çizginle neler yapabilirsin',
      maddeler: [
        'Seç ve Taşı aracıyla çizgiye dokunup sürükle: Çizgi yer değiştirir.',
        'Çizginin rengini Bağlamlar sekmesindeki renklerden değiştirebilirsin.',
        'Silmek için Sil aracıyla çizgiye dokun ya da çizgiye sağ tıklayıp «Sil»i seç.',
      ],
    },
    {
      baslik: 'İpuçları',
      maddeler: [
        'Düz çizgi ve köşeli şekiller için Çokgen aracını kullan; kalem serbest çizim içindir.',
        GERI_AL_MADDESI_ILK,
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Kalem çizgisi',
      maddeler: [
        'Taşı (V): Başka bir araç seçiliyken görünür; çizgiyi seçer ve Seç ve Taşı aracına geçer.',
        'Kopyala: Çizginin kopyasını alır. Boş bir yere sağ tıklayıp «Yapıştır»a dokununca kopya oraya konur.',
        'Sil: Çizgiyi siler.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'kalemle çiz', aciklama: 'Kalem aracını seçer.' },
    { ornek: 'serbest çizim yap' },
  ],
  ilgili: ['arac-select', 'arac-delete', 'arac-polygon'],
};

export const TEMEL_CIZIM_KONULARI: readonly YardimKonusu[] = [nokta, dogruParcasi, dogru, isin, olculuParca, cember, cokgen, kalem];
