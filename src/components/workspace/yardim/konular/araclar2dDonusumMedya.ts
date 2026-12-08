/**
 * 2B araç yardımı: Dönüşüm Araçları (Döndürme, Öteleme, Yansıma, Simetri Keşfet), Etkileşim Araçları (İşaret Kutusu,
 * Düğme, Girdi Kutusu) ve Kesir & Medya (Kesir Göster, Görsel Ekle, Yazı Ekle).
 *
 * Dönüşümler: Canvas.tsx (handleObjectMouseDown, RotateGizmo paleti, donmeAcisiSor «Açı yaz», taşınabilir döndürme
 * merkezi, yansıma çubuğu) ve math/nesneyeGoreDonusum.ts (görüntü aynaya / vektöre bağlı); ilkokul kuralları
 * ilkokulKipi.ts (çeyrek / yarım / tam dönüş, dikey / yatay simetri doğrusu) ve SimetriSinamaArayuzu.tsx.
 * Yazı Ekle: not penceresi (TextNoteDialog) yeniden düzenlenmektedir; anlatım yeni düzene göredir.
 */
import type { YardimKonusu } from '../yardimTurleri';
import {
  GERI_AL_MADDESI_ILK,
  GRUP,
  ILK,
  LISE,
  OL,
  ORTA,
  ORTAK_MADDELER,
  ORTAK_MADDELER_ILK,
  kisayolu,
  panelKademeleri,
} from './aracOrtak';

const ORTAK_SEKILSIZ = ORTAK_MADDELER.filter((m) => !m.startsWith('Yalnızca'));
const ORTAK_SEKILSIZ_ILK = ORTAK_MADDELER_ILK.filter((m) => !m.startsWith('Yalnızca'));

/* ------------------------------------------------------------------ Döndürme */

const dondurme: YardimKonusu = {
  id: 'arac-rotate',
  tur: 'arac',
  arac: 'rotate',
  kategori: GRUP.donusum,
  baslik: 'Döndürme',
  ozet: 'Seçilen şekli bir merkez etrafında döndürür. Şeklin altındaki palette dönme düğmeleri ve döndürme kolu bulunur; ilkokulda bu araç «Şekli Döndür» adıyla görünür.',
  kademeler: panelKademeleri('rotate'),
  anahtarSozcukler: ['döndür', 'döndürme', 'şekli döndür', 'dönme', 'çevir', 'dönüş', 'saat yönünde', 'saat yönünün tersine', 'dönme merkezi'],
  kisayol: kisayolu('rotate'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Şekli Döndür’ü seç.',
        'Döndürmek istediğin şekle dokun; şeklin altında düğmeler belirir.',
        'Önce yönü seç: «↻ Saat yönünde» ya da «↺ Saat yönünün tersine».',
        'Sonra «Çeyrek dönüş», «Yarım dönüş» ya da «Tam dönüş»e dokun: Şekil dönerek yeni yerine gelir. Tam dönüşte şeklin bir tur dönüp aynı yere geldiğini gör.',
        'İstersen şeklin yanındaki döndürme kolunu sürükle: Şekil çeyrek dönüşlerle döner, yanında dönüşün adı yazar (ör. «çeyrek dönüş saat yönünde»).',
      ],
      gorsel: {
        dosya: 'dondurme-ilkokul-ceyrek-donus.webp',
        aciklama: 'İlkokulda şekil çeyrek, yarım ya da tam dönüşle ve seçilen yönde döndürülür.',
        cekim: 'Kademe: İlkokul. Sahne: kareli zeminde L biçimli altıgen (Çokgen aracı: (0; 0), (3; 0), (3; 1), (1; 1), (1; 3), (0; 3)). Şekli Döndür seçili, şekle dokunulmuş; altta «↻ Saat yönünde» seçili, «Çeyrek dönüş», «Yarım dönüş», «Tam dönüş» düğmeleri görünüyor.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: LISE,
      adimlar: [
        'Araç panelinden Döndürme’yi seçin (kısayol R).',
        'Döndürülecek şekle tıklayın: çokgen, doğru parçası, yay, daire dilimi, fonksiyon grafiği ya da görsel. Şeklin çevresinde döndürme paleti belirir.',
        'Hazır açılardan birine tıklayın (30°, 45°, 60°, 90°, 120°, 135°, 180°, 270°: saat yönünün tersine; «↷ 90°»: saat yönünde 90°) ya da döndürme kolunu (iki oklu daire) sürükleyin; Shift basılıyken kol 15° adımlarla döner ve derece yazılır.',
        'Tam bir açı için «Açı yaz»a basın: «Döndürme açısı» penceresine açıyı yazın (pozitif açı saat yönünün tersine, negatif açı ör. −30 saat yönünde).',
      ],
      gorsel: {
        dosya: 'dondurme-palet-aci-yaz.webp',
        aciklama: 'Döndürme paleti: merkez, döndürme kolu, hazır açılar ve «Açı yaz» düğmesi.',
        cekim: 'Kademe: Lise. Sahne: A(1; 1), B(4; 1), C(2; 3) köşeli ABC çokgeni. Döndürme seçili, çokgene tıklanmış: palet (merkez, kol, 30°…270°, ↷ 90°, Açı yaz) görünüyor; «Açı yaz»a basılmış ve «Döndürme açısı» penceresinde 75 yazıyor.',
        kademeler: LISE,
      },
    },
    {
      baslik: 'Döndürme merkezini taşımak',
      kademeler: LISE,
      metin:
        'Şekil varsayılan olarak kendi merkezi etrafında döner: çokgen köşelerinin ortalaması, doğru parçası orta noktası, yay ve daire dilimi kendi merkez noktası, görsel kendi merkezi etrafında.',
      maddeler: [
        'Merkezi (kırmızı nokta) sürükleyin: bir noktanın yakınına bırakırsanız merkez o noktaya bağlanır, nokta taşınınca merkez de gider; boşluğa bırakırsanız merkez o konumda sabitlenir (Izgaraya Sıçra açıksa ızgara noktasına oturur).',
        'Ya da şekil seçiliyken bir noktaya tıklayın (şeklin kendi köşesi de olabilir): merkez o nokta olur; ipucu «Döndürme merkezi A noktası…» der.',
        'Merkeze çift tıklayınca merkez şeklin kendi merkezine döner.',
        'Başka bir şekil seçilince ya da araç değişince taşınmış merkez unutulur.',
      ],
      gorsel: {
        dosya: 'dondurme-merkezi-noktaya.webp',
        aciklama: 'Merkez bir noktaya taşınınca şekil o nokta etrafında döner.',
        cekim: 'Kademe: Lise. Sahne: ABC çokgeni (A(1; 1), B(4; 1), C(2; 3)) ve O(0; 0) noktası. Döndürme seçili, çokgen seçili; merkez O’ya sürüklenmiş (kesikli halka O’da), 90° düğmesine basılmış ve şekil O etrafında dönmüş. İpucu çubuğu görünsün.',
        kademeler: LISE,
      },
    },
    {
      baslik: 'Fonksiyon grafiğini döndürmek',
      kademeler: LISE,
      metin:
        'Fonksiyonun grafiğine tıklayın ve bir açı seçin. Grafik yerinde kalır, dönmüş hâli başka renkle çizilir. Grafik orijin etrafında döner; merkezi sürükleyerek ya da bir noktaya tıklayarak değiştirebilirsiniz.',
      maddeler: [
        'Fonksiyonun formülü değişince dönmüş hâli de değişir.',
        'Dönmüş grafiği yeniden döndürürseniz yeni bir grafik çizilmez, açısı artar.',
      ],
    },
    {
      baslik: 'Sürgüyle adım adım döndürme',
      kademeler: LISE,
      metin:
        '«Açı yaz» kutusuna sayı yerine bir sürgü adı (ör. α, a) yazarsanız şeklin kendisi dönmez; sürgüye bağlı döndürülmüş bir kopyası çizilir. Sürgü yoksa 0°–360° aralığıyla oluşturulur. Merkez bir noktaya taşınmışsa kopya o noktaya bağlı kurulur. Sürgüyü kaydırın ya da sağ tıklayıp «Animasyonu Aç»ı seçin: kopya adım adım döner. Bu yol çokgen, doğru parçası, yay, daire dilimi ve fonksiyon grafiğinde çalışır (görsel için sayı yazın).',
    },
    {
      baslik: 'Bilmeniz gerekenler',
      kademeler: LISE,
      maddeler: [
        'Palet şeklin kendisini döndürür; ayrı bir görüntü çizmez (fonksiyon grafiği dışında). Görüntüyü ayrı çizmek için yazarak komut verin: «ABC üçgenini A etrafında 90 derece döndür» A′B′C′ görüntüsünü çizer ve A’ya bağlar.',
        'Çember döndürülünce aynı göründüğü için döndürülmez; yay ya da daire dilimi kullanın. Doğru ve ışın da bu araçla döndürülmez.',
        'Açı en çok 3600° yazılabilir; işlem de yazılabilir (ör. 90 - 15).',
        'Her döndürme tek bir geri alma adımıdır (Ctrl+Z).',
      ],
    },
    {
      baslik: 'İpuçları',
      kademeler: ILK,
      maddeler: [
        'Şekil dönerken biçiminin ve büyüklüğünün değişmediğine dikkat et; yalnız duruşu değişir.',
        'Görselleri de aynı düğmelerle döndürebilirsin.',
        GERI_AL_MADDESI_ILK,
      ],
    },
  ],
  komutlar: [
    { ornek: 'ABC üçgenini A etrafında 90 derece döndür', kademeler: LISE },
    { ornek: "ABC'yi orijin etrafında 180° döndür", kademeler: LISE },
    { ornek: "[AB]'yi saat yönünde 45° döndür", kademeler: LISE },
    { ornek: "ABC'yi (2, 1) noktası etrafında 60 derece döndür", kademeler: LISE },
    { ornek: "ABC'yi B etrafında saat yönünün tersine çeyrek tur döndür", kademeler: LISE },
    { ornek: "ABC'yi yerinde 90 derece döndür", aciklama: 'Görüntü çizmeden şeklin kendisini döndürür.', kademeler: LISE },
    { ornek: 'seçili şekli kendi merkezi etrafında yarım tur döndür', kademeler: LISE },
    { ornek: 'ABC üçgenini A etrafında α kadar döndür', aciklama: 'Sürgüye bağlı döndürme.', kademeler: LISE },
  ],
  ilgili: ['arac-reflect', 'arac-translate', 'arac-slider', 'arac-image', 'kesfet-donusumler'],
};

/* ------------------------------------------------------------------ Öteleme */

const oteleme: YardimKonusu = {
  id: 'arac-translate',
  tur: 'arac',
  arac: 'translate',
  kategori: GRUP.donusum,
  baslik: 'Öteleme',
  ozet: 'Seçilen şekli bir vektör kadar öteler: görüntü ayrı bir şekil olarak çizilir ve vektörün uçlarına bağlı kalır; vektör değişince görüntü de kayar.',
  kademeler: panelKademeleri('translate'),
  anahtarSozcukler: ['ötele', 'öteleme', 'vektörle ötele', 'kaydır', 'öteleme vektörü', 'görüntü', 'birim sağa birim yukarı'],
  kisayol: kisayolu('translate'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Öteleme’yi seçin (kısayol Shift+V).',
        'Ötelenecek şekle tıklayın (nokta değil, bir şekil: doğru parçası, doğru, ışın, çokgen, çember, yay, daire dilimi, açı, fonksiyon grafiği ya da görsel). İpucu «… seçildi. Şimdi vektörün başlangıç ve bitiş noktasına ya da vektör olacak bir doğru parçasına tıklayın» der.',
        'Vektörün başlangıç noktasına, sonra bitiş noktasına tıklayın (var olan noktalar ya da boş yerler). Ya da vektör olacak bir doğru parçasına ya da ışına tıklayın: başlangıcından ucuna doğru vektör alınır.',
        'Görüntü mor renkle çizilir; noktaları A′, B′ … diye adlandırılır (A′ kullanılmışsa A″).',
      ],
      gorsel: {
        dosya: 'oteleme-vektore-bagli.webp',
        aciklama: 'Görüntü vektörün uçlarına bağlıdır: vektörün ucu sürüklenince görüntü de kayar.',
        cekim: 'Kademe: Ortaokul. Sahne: A(0; 0), B(2; 0), C(1; 2) köşeli ABC çokgeni; D(−3; −2), E(1; −1) noktaları ve [DE]. Öteleme ile önce çokgene, sonra [DE]’ye tıklanmış; mor A′B′C′ görüntüsü çizili. Seç ve Taşı ile E sürüklenirken (bırakılmadan) çek.',
      },
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      maddeler: [
        'Vektörün uçlarını sürükleyin: görüntü canlı kayar. Asıl şekli değiştirirseniz görüntü de ona uyar.',
        'Asıl şekil ile görüntünün karşılıklı noktalarını doğru parçalarıyla birleştirip bu parçaların eş ve paralel olduğunu gösterin.',
        'Fonksiyon grafiğini öteleyince yeni grafiğin formülü de yazılır: f(x) = x², (2; 3) vektörüyle g(x) = (x − 2)² + 3 olur. Vektörün ucunu sürükleyince formül de değişir.',
        'Görselin ötelenmiş kopyası vektöre bağlı değildir; oluştuğu yerde kalır. Görselde vektörü iki noktaya tıklayarak verin.',
      ],
    },
    {
      baslik: 'İpuçları',
      maddeler: [
        'Belli bir miktar ötelemek için yazarak komut verin: «ABC’yi 3 birim sağa 2 birim yukarı ötele».',
        'Önce şekli seçmeden vektör noktalarına tıklarsanız ipucu çubuğu önce şekle tıklamanızı ister.',
        'Vektör için iki farklı nokta gerekir.',
      ],
    },
  ],
  komutlar: [
    { ornek: "ABC'yi (3, 2) vektörüyle ötele" },
    { ornek: 'ABC üçgenini AB vektörü kadar ötele' },
    { ornek: "ABC'yi 3 birim sağa 2 birim yukarı ötele" },
    { ornek: 'A noktasını 4 birim sola ötele' },
    { ornek: 'çemberi (-2; 1) kadar ötele' },
    { ornek: "ABCD'yi A'dan C'ye ötele" },
    { ornek: "[AB]'nin (1, 1) ötelemesini çiz" },
    { ornek: "ABC'yi (a; b) vektörüyle ötele", aciklama: 'Vektörün bileşenleri sürgülere bağlı olur.', kademeler: LISE },
  ],
  ilgili: ['arac-reflect', 'arac-rotate', 'arac-image', 'kesfet-donusumler'],
};

/* ------------------------------------------------------------------ Yansıma */

const yansima: YardimKonusu = {
  id: 'arac-reflect',
  tur: 'arac',
  arac: 'reflect',
  kategori: GRUP.donusum,
  baslik: 'Yansıma',
  ozet: 'Şeklin bir doğruya (ya da noktaya) göre simetriğini çizer; ilkokulda bu araç «Yansıt» adıyla şekli simetriğiyle tamamlar.',
  kademeler: panelKademeleri('reflect'),
  anahtarSozcukler: ['yansıt', 'yansıma', 'simetri', 'simetriğini al', 'simetrik şekil', 'ayna', 'simetri doğrusu', 'simetriğiyle tamamla'],
  kisayol: kisayolu('reflect'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      metin: 'Şekli simetriğiyle tamamla:',
      adimlar: [
        'Araçlardan Yansıt’ı seç.',
        'Simetriğiyle tamamlamak istediğin şekle dokun.',
        'Simetri doğrusu şeklin yanına çizilir ve şeklin simetriği doğrunun öbür yanına konur.',
        'Üstteki «Dikey simetri doğrusu» ya da «Yatay simetri doğrusu» düğmesiyle doğrunun yönünü değiştir.',
      ],
      gorsel: {
        dosya: 'yansima-ilkokul-tamamla.webp',
        aciklama: 'İlkokulda şeklin yanına dikey ya da yatay simetri doğrusu çizilir ve simetriği öbür yana konur.',
        cekim: 'Kademe: İlkokul. Sahne: kareli zeminde (0; 0), (2; 0), (2; 1), (1; 3), (0; 3) köşeli beşgen. Yansıt seçili, şekle dokunulmuş: x = 2 ızgara çizgisinde simetri doğrusu ve sağında simetrik şekil. Üst çubukta «Yansıt · Simetri doğrusunu seç», «Dikey simetri doğrusu» (seçili), «Yatay simetri doğrusu» görünsün.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Yansıma’yı seçin (kısayol Shift+R).',
        'Yansıtılacak nesneye tıklayın: nokta, doğru parçası, doğru, ışın, çokgen, çember, yay, daire dilimi, açı, fonksiyon grafiği ya da görsel. Üstteki «Yansıma» çubuğu «… için ayna seçin» der.',
        'Aynayı seçin: bir doğruya, doğru parçasına ya da ışına tıklayın (doğruya göre yansıma) ya da bir noktaya tıklayın (noktaya göre yansıma). Çubuktaki «x ekseni», «y ekseni», «y = x», «y = −x» ve «Orijin» düğmeleri de ayna olur.',
        'Görüntü mor renkle çizilir (A′, B′ …) ve aynaya bağlı kalır: ayna doğrusu ya da nokta sürüklenince görüntü de değişir; asıl şekil değişince görüntü ona uyar.',
      ],
      gorsel: {
        dosya: 'yansima-aynaya-bagli.webp',
        aciklama: 'Görüntü ayna doğrusuna bağlıdır: ayna sürüklenince görüntü canlı değişir.',
        cekim: 'Kademe: Ortaokul. Sahne: A(−4; 1), B(−2; 1), C(−3; 3) köşeli ABC çokgeni; D(0; −2), E(1; 4) noktalarından geçen DE doğrusu. Yansıma ile önce çokgene, sonra DE doğrusuna tıklanmış; mor A′B′C′ görüntüsü çizili, üst çubuk görünür.',
        kademeler: OL,
      },
    },
    {
      baslik: 'Bilmeniz gerekenler',
      kademeler: OL,
      maddeler: [
        'Sıra tersine de olur: önce ayna doğrusuna, sonra şekle tıklarsanız şekil o doğruya göre yansıtılır.',
        'Fonksiyon grafiğinin yansıması da başka renkle çizilir, formülü yazılır: f(x) = x² − 2, x eksenine göre g(x) = −x² + 2 olur. Görüntü artık bir fonksiyon değilse (ör. y = x² grafiğinin y = x’e göre yansıması) eğri olarak çizilir.',
        'Doğrusal bir fonksiyonun grafiği ayna da olabilir: önce şekle, sonra bu grafiğe tıklayın.',
        'Görsel bir doğruya, bir eksene ya da bir noktaya göre yansıtılabilir; görselin aynalanmış kopyası «… (yansıma)» adıyla eklenir ve aynaya bağlı değildir.',
        'Yalnız şekli yansıtıp görüntü çizmeden yerinde çevirmek için yazın: «ABC’yi yerinde x eksenine göre yansıt».',
      ],
    },
    {
      baslik: 'Çembere göre yansıma (evirtim)',
      kademeler: LISE,
      metin:
        'Bir çokgen seçiliyken ayna olarak bir çembere tıklarsanız çembere göre yansıma (evirtim) çizilir: her köşe, merkezden geçen ışın üzerinde, merkeze uzaklığıyla görüntüsünün merkeze uzaklığının çarpımı r² olacak yere gider; kenarların görüntüsü eğridir. Köşelerden biri çemberin merkezindeyse yansıması yoktur. Evirtim yalnız çokgende yapılır ve görüntü çembere bağlı değildir.',
    },
    {
      baslik: 'İpuçları',
      kademeler: ILK,
      maddeler: [
        'Simetrik şeklin her köşesinin simetri doğrusuna olan uzaklığını kareleri sayarak karşılaştır.',
        'Bir şeklin simetri doğrularını aramak için Simetri Keşfet aracını kullan.',
        GERI_AL_MADDESI_ILK,
      ],
    },
    {
      baslik: 'İpuçları',
      kademeler: OL,
      maddeler: [
        'Asıl şekil ile görüntünün karşılıklı noktalarını birleştiren doğru parçaları aynaya diktir ve ayna onları ortalar; bunu Dik Doğru ve Orta Nokta ile gösterin.',
        'Yanlışlıkla ayna olamayan bir nesneye tıklarsanız ipucu çubuğu yansıtılabilecek nesneleri sayar.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'ABC üçgenini x eksenine göre yansıt', kademeler: OL },
    { ornek: 'A noktasının y eksenine göre simetriğini al', kademeler: OL },
    { ornek: "ABC'yi AB doğrusuna göre yansıt", kademeler: OL },
    { ornek: 'ABC üçgenini y = x doğrusuna göre yansıt', kademeler: OL },
    { ornek: "ABC'yi x = 3 doğrusuna göre yansıt", kademeler: OL },
    { ornek: "[AB]'yi orijine göre yansıt", kademeler: OL },
    { ornek: 'f fonksiyonunu x eksenine göre yansıt', kademeler: LISE },
    { ornek: '(2, 3) noktasının orijine göre simetriğini bul', kademeler: OL },
    { ornek: "ABC'yi yerinde x eksenine göre yansıt", kademeler: OL },
  ],
  ilgili: ['arac-symmetry', 'arac-rotate', 'arac-translate', 'arac-image', 'kesfet-donusumler'],
};

/* ------------------------------------------------------------------ Simetri Keşfet */

const simetriKesfet: YardimKonusu = {
  id: 'arac-symmetry',
  tur: 'arac',
  arac: 'symmetry',
  kategori: GRUP.donusum,
  baslik: 'Simetri Keşfet',
  ozet: 'Bir şeklin simetri doğrularını keşfetmek için kullanılır.',
  kademeler: panelKademeleri('symmetry'),
  anahtarSozcukler: ['simetri keşfet', 'simetri doğrusu', 'simetrik şekil', 'katla', 'katlama', 'örtüşme', 'simetrik mi'],
  kisayol: kisayolu('symmetry'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Simetri Keşfet’i seç.',
        'Simetri doğrusunu aradığın şekle dokun.',
        'Aday simetri doğrusunun iki ucuna dokun: Önce bir ucuna, sonra öbür ucuna.',
        '«Katla»ya bas: Şeklin bir yarısı doğrunun üzerinden katlanır. İki yarı tam örtüşürse «Evet! İki yarı tam örtüştü: Bu bir simetri doğrusu.» yazar ve doğru tuvalde kalır.',
        'Örtüşmezse renkli bölgeler üst üste gelmez; «Yeni doğru» ile başka bir doğru dene.',
      ],
      gorsel: {
        dosya: 'simetri-kesfet-katla.webp',
        aciklama: 'Aday doğru boyunca katlanan yarı, öbür yarıyla örtüşürse doğru bir simetri doğrusudur.',
        cekim: 'Kademe: İlkokul. Sahne: kareli zeminde 4 × 2 dikdörtgen ((0; 0)–(4; 2)). Simetri Keşfet seçili; dikdörtgene dokunulmuş, aday doğrunun uçları (2; −1) ve (2; 3) işaretlenmiş, «Katla»ya basılmış: katlanan yarı ve «Evet! İki yarı tam örtüştü…» iletisi, üst çubukta «Katla», «Yeni doğru», «Bulunan: 1», «Hepsini göster» görünsün.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Sonra neler yapabilirsin',
      kademeler: ILK,
      maddeler: [
        'Üst çubuktaki «Bulunan» sayısı kaç simetri doğrusu bulduğunu gösterir.',
        '«Hepsini göster» şeklin bütün simetri doğrularını çizer ve kaç tane olduğunu söyler (ör. «Bu şeklin 2 simetri doğrusu var.»). Hiç yoksa «Bu şeklin simetri doğrusu yok.» der.',
        'Doğru şeklin içinden geçmiyorsa «Simetri doğrusu şekli iki parçaya ayırır» uyarısını görürsün.',
        GERI_AL_MADDESI_ILK,
      ],
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: LISE,
      metin:
        'Lisede Simetri Keşfet, Yansıma aracıyla aynı çalışır: önce şekle, sonra ayna olacak doğruya, doğru parçasına, ışına ya da noktaya tıklarsınız (üst çubukta «x ekseni», «y ekseni», «y = x», «y = −x», «Orijin» düğmeleri de vardır). Şeklin simetriği aynaya bağlı olarak çizilir.',
      adimlar: [
        'Şeklin simetri doğrusu olduğunu düşündüğünüz yere bir doğru çizin (ör. düzgün altıgende karşılıklı iki köşeden geçen doğru).',
        'Simetri Keşfet ile şekle, sonra bu doğruya tıklayın.',
        'Görüntü şekille tam çakışıyorsa doğru bir simetri doğrusudur. Doğrunun bir tanım noktasını sürükleyerek çakışmanın bozulduğunu gösterin.',
      ],
      gorsel: {
        dosya: 'simetri-kesfet-lise-cakisma.webp',
        aciklama: 'Lisede simetri doğrusu, şeklin bu doğruya göre yansımasının şekille çakışmasıyla sınanır.',
        cekim: 'Kademe: Lise. Sahne: merkezi (0; 0), büyüklüğü 3 olan düzgün altıgen ve karşılıklı iki köşesinden geçen doğru. Simetri Keşfet ile önce altıgene, sonra doğruya tıklanmış; mor görüntü altıgenle çakışıyor.',
        kademeler: LISE,
      },
    },
  ],
  komutlar: [
    { ornek: 'ABC üçgenini y = x doğrusuna göre yansıt', kademeler: LISE },
    { ornek: "ABC'yi AB doğrusuna göre yansıt", kademeler: LISE },
  ],
  ilgili: ['arac-reflect', 'arac-regular_polygon', 'kesfet-donusumler'],
};

/* ------------------------------------------------------------------ İşaret Kutusu */

/** İşaret Kutusu ve Düğme hiçbir kademenin panelinde yoktur; yalnız "Tüm araçlar"da görünür (kademeler boş). */
const isaretKutusu: YardimKonusu = {
  id: 'arac-checkbox',
  tur: 'arac',
  arac: 'checkbox',
  kategori: GRUP.etkilesim,
  baslik: 'İşaret Kutusu',
  ozet: 'Seçili nesneleri gösterip gizleyen bir onay kutusu ekler: kutu kapatılınca nesneler gizlenir, silinmez.',
  kademeler: panelKademeleri('checkbox'),
  anahtarSozcukler: ['işaret kutusu', 'onay kutusu', 'göster gizle', 'nesneyi gizle', 'checkbox', 'adım adım göster'],
  kisayol: kisayolu('checkbox'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Önce gösterip gizleyeceğiniz nesneleri Seç ve Taşı ile seçin (Shift ile birden çok).',
        'Araç panelinden İşaret Kutusu’nu seçin (kısayol Q).',
        'Kutunun duracağı yere tıklayın: «N nesneyi göster» yazılı, işaretli bir kutu eklenir.',
        'Kutuya tıklayınca işaret kalkar ve nesneler gizlenir; yeniden tıklayınca görünürler.',
      ],
      gorsel: {
        dosya: 'isaret-kutusu-goster-gizle.webp',
        aciklama: 'İşaret kutusu bağlı olduğu nesneleri gizler ya da gösterir.',
        cekim: 'Kademe: Tüm araçlar. Sahne: ABC çokgeni ve çevrel çemberi. Çember seçiliyken İşaret Kutusu ile (−6; 4) noktasına tıklanmış; «1 nesneyi göster» kutusu işaretli ve çember görünür.',
      },
    },
    {
      baslik: 'Bilmeniz gerekenler',
      maddeler: [
        'Hiç nesne seçmeden tıklarsanız ipucu çubuğu önce nesne seçmenizi ister.',
        'Kutunun yazısını değiştirmek için yazarak komut verin; yeni kutuyu da yazarak ekleyebilirsiniz: «"Çemberi göster" onay kutusu ekle».',
        'Kutuyu Seç ve Taşı ile sürükleyerek taşıyın; sağ tıklayıp silebilirsiniz.',
      ],
    },
  ],
  sagTik: [{ nesne: 'İşaret kutusu', maddeler: ORTAK_SEKILSIZ }],
  komutlar: [
    { ornek: 'ABC için onay kutusu ekle' },
    { ornek: 'ABC üçgenini gösteren onay kutusu ekle' },
    { ornek: '"Çemberi göster" onay kutusu ekle' },
    { ornek: 'tüm çemberler için onay kutusu ekle' },
  ],
  ilgili: ['arac-button', 'arac-select'],
};

/* ------------------------------------------------------------------ Düğme */

const dugme: YardimKonusu = {
  id: 'arac-button',
  tur: 'arac',
  arac: 'button',
  kategori: GRUP.etkilesim,
  baslik: 'Düğme',
  ozet: 'Tuvale bir düğme ekler: seçili sürgüleri oynatıp durdurur ya da seçili nesneleri gösterip gizler.',
  kademeler: panelKademeleri('button'),
  anahtarSozcukler: ['düğme', 'buton', 'oynat düğmesi', 'göster gizle düğmesi', 'animasyon düğmesi'],
  kisayol: kisayolu('button'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Önce düğmenin etkileyeceği nesneleri ya da sürgüleri Seç ve Taşı ile seçin.',
        'Araç panelinden Düğme’yi seçin (kısayol B).',
        'Düğmenin yerine tıklayın. Seçimde sürgü varsa «Oynat / Durdur» düğmesi eklenir ve sürgülerin canlandırmasını başlatıp durdurur; yoksa «Göster / Gizle» düğmesi seçili nesneleri gösterip gizler.',
      ],
      gorsel: {
        dosya: 'dugme-oynat-durdur.webp',
        aciklama: 'Sürgü seçiliyken eklenen düğme sürgüyü oynatır ve durdurur.',
        cekim: 'Kademe: Tüm araçlar. Sahne: a sürgüsü ve f(x) = a*x^2 grafiği. a sürgüsü seçiliyken Düğme ile sürgünün altına tıklanmış; «Oynat / Durdur» düğmesi görünsün.',
      },
    },
    {
      baslik: 'Bilmeniz gerekenler',
      maddeler: [
        'Hiçbir şey seçmeden tıklarsanız ipucu çubuğu önce nesne ya da sürgü seçmenizi ister.',
        'Düğmenin yazısını yazarak değiştirin: «düğmenin yazısını "Başlat" yap».',
        'Değer veren düğme için yazın: «a’yı 0 yapan düğme».',
      ],
    },
  ],
  sagTik: [{ nesne: 'Düğme', maddeler: ORTAK_SEKILSIZ }],
  komutlar: [
    { ornek: 'a sürgüsünü oynatan düğme ekle' },
    { ornek: "a'yı 0 yapan düğme" },
    { ornek: 'oynat düğmesi ekle' },
    { ornek: 'ABC üçgenini gösteren buton ekle' },
    { ornek: 'düğmenin yazısını "Başlat" yap' },
  ],
  ilgili: ['arac-checkbox', 'arac-slider'],
};

/* ------------------------------------------------------------------ Girdi Kutusu */

const girdiKutusu: YardimKonusu = {
  id: 'arac-input_box',
  tur: 'arac',
  arac: 'input_box',
  kategori: GRUP.etkilesim,
  baslik: 'Girdi Kutusu',
  ozet: 'Bir sürgüye ya da fonksiyona bağlı yazı kutusu ekler: kutuya değer ya da ifade yazılıp Enter’a basılınca sürgü ya da grafik değişir.',
  kademeler: panelKademeleri('input_box'),
  anahtarSozcukler: ['girdi kutusu', 'giriş kutusu', 'değer gir', 'parametre girişi', 'fonksiyon ifadesi yaz', 'input'],
  kisayol: kisayolu('input_box'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Önce bir sürgüyü ya da fonksiyon grafiğini Seç ve Taşı ile seçin.',
        'Araç panelinden Girdi Kutusu’nu seçin (kısayol Shift+I).',
        'Kutunun yerine tıklayın: sürgü için «a =», fonksiyon için «f(x) =» yazılı bir kutu eklenir.',
        'Kutuya yeni değeri (sürgüde) ya da yeni ifadeyi (fonksiyonda) yazıp Enter’a basın.',
      ],
      gorsel: {
        dosya: 'girdi-kutusu-fonksiyon.webp',
        aciklama: 'Fonksiyona bağlı girdi kutusuna yazılan ifade grafiği değiştirir.',
        cekim: 'Kademe: Lise. Sahne: f(x) = x^2 grafiği. Grafik seçiliyken Girdi Kutusu ile (−7; 5) noktasına tıklanmış; «f(x) =» kutusuna «x^2 - 2x» yazılıyor.',
      },
    },
    {
      baslik: 'Bilmeniz gerekenler',
      maddeler: [
        'Girdi kutusu tek bir sürgüye ya da fonksiyona bağlanır; seçimde ikisi de yoksa ipucu çubuğu önce birini seçmenizi ister.',
        'Kutuyu Seç ve Taşı ile taşıyın; sağ tıklayıp silin.',
      ],
    },
  ],
  sagTik: [{ nesne: 'Girdi kutusu', maddeler: ORTAK_SEKILSIZ }],
  komutlar: [
    { ornek: 'a için girdi kutusu ekle' },
    { ornek: 'f fonksiyonu için girdi kutusu' },
    { ornek: 'g(x) için giriş kutusu oluştur' },
    { ornek: 'a ve b için girdi kutuları ekle' },
  ],
  ilgili: ['arac-slider', 'arac-function'],
};

/* ------------------------------------------------------------------ Kesir Göster */

const kesirGoster: YardimKonusu = {
  id: 'arac-fraction',
  tur: 'arac',
  arac: 'fraction',
  kategori: GRUP.medya,
  baslik: 'Kesir Göster',
  ozet: 'Pay ve paydası seçilen kesrin modelini (daire, şerit ya da sayı doğrusu) tuvale koyar.',
  kademeler: panelKademeleri('fraction'),
  anahtarSozcukler: ['kesir', 'kesir modeli', 'pay payda', 'daire modeli', 'şerit modeli', 'sayı doğrusu', 'yarım', 'çeyrek', 'bütün'],
  kisayol: kisayolu('fraction'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Kesir Göster’i seç; tuvalin üstünde kesir çubuğu belirir.',
        'Modeli seç: «Daire», «Şerit» ya da «Sayı doğrusu».',
        'Pay ve Payda sayılarını eksi ve artı düğmeleriyle ayarla.',
        'Modelin duracağı yere dokun: Kesir modeli konur.',
      ],
      maddeler: ['İlkokulda payda 2 ile 12 arasındadır; pay en çok paydanın iki katı olabilir (iki bütüne kadar).'],
      gorsel: {
        dosya: 'kesir-goster-ilkokul-cubuk.webp',
        aciklama: 'Kesir çubuğunda model, pay ve payda seçilir; tuvale dokununca model konur.',
        cekim: 'Kademe: İlkokul. Kesir Göster seçili; üst çubukta «Kesir 3/4 · Tuvale dokun: Bu kesir modeli konur», «Daire» (seçili), «Şerit», «Sayı doğrusu», Pay 3, Payda 4. Tuvalde 3/4 daire modeli konmuş.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ORTA,
      adimlar: [
        'Araç panelinden Kesir Göster’i seçin (kısayol H); tuvalin üstünde kesir çubuğu belirir.',
        'Modeli seçin: «Daire», «Şerit» ya da «Sayı doğrusu».',
        '«Pay» (0–30) ve «Payda» (1–30) sayaçlarını ayarlayın; paydan büyük pay bileşik kesrin modelini birden çok bütünle çizer.',
        'Modelin yerine tıklayın; model eklenir ve seçili kalır.',
      ],
    },
    {
      baslik: 'Sonra neler yapabilirsin',
      kademeler: ILK,
      maddeler: [
        'Modeli Seç ve Taşı ile seçince kesir çubuğu yeniden belirir: Payı, paydayı ya da modeli değiştirirsen seçili model de değişir.',
        'İki modeli yan yana koyup kesirleri karşılaştır.',
        GERI_AL_MADDESI_ILK,
      ],
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      kademeler: ORTA,
      maddeler: [
        'Modeli Seç ve Taşı ile seçince kesir çubuğu «Seçili modeli değiştir» der: pay, payda ya da model değişikliği seçili modele uygulanır.',
        'Denk kesirleri göstermek için aynı modelden iki tane koyup paydalarını değiştirin.',
        'Yazarak da değiştirebilirsiniz: «kesri 3/4 yap», «kesrin paydasını 8 yap», «kesri şerit modeli yap».',
      ],
    },
  ],
  sagTik: [
    { nesne: 'Kesir modeli', kademeler: ILK, maddeler: ORTAK_SEKILSIZ_ILK },
    { nesne: 'Kesir modeli', kademeler: ORTA, maddeler: ORTAK_SEKILSIZ },
  ],
  komutlar: [
    { ornek: '3/4 kesir modeli' },
    { ornek: 'üç bölü dört kesrini göster' },
    { ornek: "2/5'i şerit modeliyle göster" },
    { ornek: 'dörtte üç kesrini çiz' },
    { ornek: '1 tam 1/2 kesir modeli ekle' },
    { ornek: 'kesri 3/4 yap' },
    { ornek: 'kesrin paydasını 8 yap' },
  ],
  ilgili: ['arac-text', 'arac-area_model'],
};

/* ------------------------------------------------------------------ Görsel Ekle */

const gorselEkle: YardimKonusu = {
  id: 'arac-image',
  tur: 'arac',
  arac: 'image',
  kategori: GRUP.medya,
  baslik: 'Görsel Ekle',
  ozet: 'Bilgisayardan seçilen ya da panodan yapıştırılan (Ctrl+V) bir resmi tuvale ekler; görsel taşınır ve dönüşümlerle kullanılır.',
  kademeler: panelKademeleri('image'),
  anahtarSozcukler: ['görsel ekle', 'resim ekle', 'fotoğraf ekle', 'resim yapıştır', 'ekran görüntüsü', 'Ctrl+V', 'görseli döndür'],
  kisayol: kisayolu('image'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Görsel Ekle’yi seç.',
        'Görselin duracağı yere dokun ve açılan pencereden bir görsel seç.',
        'Görsel dokunduğun yere konur. Kopyaladığın bir resmi Ctrl+V tuşlarıyla da yapıştırabilirsin.',
      ],
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Görsel Ekle’yi seçin (kısayol Shift+F).',
        'Tuvalde boş bir yere tıklayın; dosya seçme penceresi açılır.',
        'Bilgisayarınızdan bir resim seçin: görsel tıkladığınız yeri merkez alarak, en çok 6 br genişliğinde ve oranı korunarak eklenir, seçili gelir.',
      ],
    },
    {
      baslik: 'Panodan yapıştırmak (Ctrl+V)',
      kademeler: OL,
      metin:
        'Bir resmi kopyalayın ya da ekran görüntüsü alın, sonra tuvalde Ctrl+V tuşlarına basın: resim görünen alanın ortasına «Yapıştırılan görsel» adıyla eklenir. Panoda resim yoksa Ctrl+V kopyalanan çizim nesnelerini yapıştırır. Büyük fotoğraflar kayıt ve paylaşım bağlantısı şişmesin diye küçültülür (en uzun kenar 1280 piksel).',
      gorsel: {
        dosya: 'gorsel-ekle-yapistir.webp',
        aciklama: 'Panodaki resim Ctrl+V ile görünen alanın ortasına eklenir.',
        cekim: 'Kademe: Ortaokul. Sahne: kareli zemin, eksenler açık. Panoya bir ev / yapı fotoğrafı kopyalanmış ve tuvalde Ctrl+V basılmış; görsel ortada seçili (kesikli çerçeve), ipucu çubuğu «"Yapıştırılan görsel" görseli eklendi» yazıyor.',
        kademeler: OL,
      },
    },
    {
      baslik: 'Görselle neler yapabilirsin',
      kademeler: ILK,
      maddeler: [
        'Seç ve Taşı ile görseli sürükleyip taşı.',
        'Şekli Döndür aracıyla görsele dokun: Görseli çeyrek, yarım ya da tam dönüş döndür.',
        'Silmek için Sil aracıyla görsele dokun.',
      ],
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      kademeler: ORTA,
      maddeler: [
        'Seç ve Taşı ile sürükleyerek taşıyın.',
        'Yansıma aracıyla görsele, sonra bir doğruya, eksen düğmesine ya da bir noktaya tıklayın: görselin aynalanmış kopyası «… (yansıma)» adıyla eklenir.',
        'Öteleme aracıyla görsele tıklayıp bir vektör verin: ötelenmiş kopyası eklenir.',
        'Görsel çizime gömülür: kaydedilen dosyada ve paylaşım bağlantısında birlikte gider.',
      ],
    },
    {
      baslik: 'Sonra neler yapabilirsiniz',
      kademeler: LISE,
      maddeler: [
        'Seç ve Taşı ile sürükleyerek taşıyın.',
        'Döndürme aracıyla görsele tıklayın: palet görselin kendi merkezinde açılır; hazır açılar, döndürme kolu ve «Açı yaz» (sayı) ile döndürün. Merkezi taşırsanız görsel o merkez etrafında konumuyla birlikte döner.',
        'Yansıma aracıyla görsele, sonra bir doğruya, eksen düğmesine ya da bir noktaya tıklayın: aynalanmış kopya «… (yansıma)» adıyla eklenir.',
        'Öteleme aracıyla ötelenmiş kopyasını ekleyin.',
        'Görsel çizime gömülür: kaydedilen dosyada ve paylaşım bağlantısında birlikte gider.',
      ],
      gorsel: {
        dosya: 'gorsel-ekle-dondur-yansit.webp',
        aciklama: 'Görsel döndürülebilir ve bir doğruya göre yansıtılabilir.',
        cekim: 'Kademe: Lise. Sahne: bir ok biçimli görsel (−4; 1) merkezli; y ekseni açık. Döndürme ile görsel 45° döndürülmüş (palet açık); ayrıca Yansıma ile «y ekseni»ne göre aynalanmış kopyası sağda görünüyor.',
        kademeler: LISE,
      },
    },
    {
      baslik: 'İpuçları',
      kademeler: OL,
      maddeler: [
        'Görsel boş alana tıklanınca eklenir; bir nesnenin üstüne tıklamak dosya penceresini açmaz.',
        'Görsel okunamazsa ipucu çubuğu «Görsel okunamadı» der; başka bir dosya biçimi deneyin.',
      ],
    },
  ],
  sagTik: [
    { nesne: 'Görsel', kademeler: ILK, maddeler: ORTAK_SEKILSIZ_ILK },
    { nesne: 'Görsel', kademeler: OL, maddeler: ORTAK_SEKILSIZ },
  ],
  komutlar: [
    { ornek: 'görsel ekle', aciklama: 'Görsel Ekle aracını seçer.' },
    { ornek: 'resim ekle' },
    { ornek: 'fotoğraf yükle' },
  ],
  ilgili: ['arac-rotate', 'arac-reflect', 'arac-translate', 'kesfet-kaydetme-indirme', 'kesfet-paylasma'],
};

/* ------------------------------------------------------------------ Yazı Ekle */

const yaziEkle: YardimKonusu = {
  id: 'arac-text',
  tur: 'arac',
  arac: 'text',
  kategori: GRUP.medya,
  baslik: 'Yazı Ekle',
  ozet: 'Tuvale soru, açıklama ya da matematik notu ekler. Yazı canlı bir düzenleme alanında yazılır; formül kalıplarıyla kesir, üs, kök gibi ifadeler eklenir.',
  kademeler: panelKademeleri('text'),
  anahtarSozcukler: ['yazı ekle', 'not ekle', 'metin', 'soru yaz', 'başlık', 'açıklama', 'formül yaz', 'matematik notu'],
  kisayol: kisayolu('text'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Yazı Ekle’yi seç.',
        'Yazının duracağı yere dokun; yazı penceresi açılır.',
        'Yanıp sönen imlecin olduğu alana yazını yaz. Yeni satıra geçmek için Enter’a bas.',
        'Rengini ve büyüklüğünü (Küçük, Orta, Büyük) seç, sonra «Tuvale Ekle»ye bas.',
      ],
      maddeler: ['Kesir yazmak için «Kesir» kalıbına dokun, sonra üstteki ve alttaki kutulara dokunup sayıları yaz.'],
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Yazı Ekle’yi seçin (kısayol T).',
        'Yazının duracağı yere tıklayın: «Yeni Yazı / Matematik Notu Ekle» penceresi açılır.',
        'Canlı düzenleme alanında yanıp sönen imleçle yazın: düz yazı ve paragraflar yazılır, Enter yeni paragraf açar.',
        'Rengi (Koyu, Mavi, Yeşil, Sarı / Not, Kırmızı) ve boyutu (Küçük, Orta, Büyük) seçin.',
        'Ctrl+Enter’a ya da «Tuvale Ekle»ye basın: not tuvale eklenir ve araç Seç ve Taşı’ya döner.',
      ],
      gorsel: {
        dosya: 'yazi-ekle-formul-kaliplari.webp',
        aciklama: 'Formül kalıbı eklenince kutuları tıklayıp doldurulur; Tab sonraki kutuya geçer.',
        cekim: 'Kademe: Lise. Yazı Ekle ile tuvale tıklanmış; pencerede «Pisagor bağıntısı:» yazılmış, «Üs» kalıbıyla a² + b² = c² yazılıyor: imleç c’nin üs kutusunda. Formül kalıpları satırı ve simgeler satırı görünsün.',
        kademeler: OL,
      },
    },
    {
      baslik: 'Formül yazmak',
      kademeler: ORTA,
      maddeler: [
        'Formül kalıplarından Kesir, Üs, Alt indis, Karekök, Mutlak değer, Büyüyen parantez, Vektör, Doğru parçası, Açının ölçüsü ve Yay kalıplarıyla kesir, üslü ifade, karekök, [AB], m(∠ABC) gibi gösterimleri yazın.',
        'Bir kalıba tıklayınca formül imlecin yerine eklenir; boş kutularına tıklayıp doldurun. Tab bir sonraki kutuya geçer, Enter formülü tamamlar.',
        'Simgeler satırından π, α, β, Δ, ∠, °, ±, ≤, ≥, ≠, ≈, ×, ÷, ⊥, ∥ gibi simgeleri ekleyin.',
        '«Kodu göster» notun LaTeX benzeri kodunu açar (ör. $a^2 + b^2 = c^2$); «Kodu gizle» kapatır.',
      ],
    },
    {
      baslik: 'Formül yazmak',
      kademeler: LISE,
      maddeler: [
        'Formül kalıpları: Kesir, Üs, Alt indis, Karekök, n. dereceden kök, Mutlak değer, Büyüyen parantez, Toplam, İntegral, Limit, Vektör, Doğru parçası, Açının ölçüsü, Yay, Kombinasyon, Logaritma.',
        'Bir kalıba tıklayınca formül imlecin yerine eklenir; boş kutularına tıklayıp doldurun. Tab bir sonraki kutuya geçer, Enter formülü tamamlar.',
        'Simgeler satırından π, θ, α, β, Δ, ∠, °, ±, ≤, ≥, ≠, ≈, ×, ÷, ∞, ∈, ⊂, ∪, ∩, ℝ, ⇒, ⊥, ∥ gibi simgeleri ekleyin.',
        '«Kodu göster» notun LaTeX benzeri kodunu açar (ör. $a^2 + b^2 = c^2$); «Kodu gizle» kapatır.',
      ],
    },
    {
      baslik: 'Tuvaldeki not',
      maddeler: [
        'Not uzunsa alt satıra kayar. Notun sağ kenarındaki tutamacı sürükleyerek genişliğini ayarlayın; yazı yeni genişliğe göre satırlara dizilir.',
        'Seç ve Taşı ile notu sürükleyerek taşıyın.',
        'Düzeltmek için nota çift tıklayın ya da sağ tıklayıp «Metni düzenle…»yi seçin: pencere «Yazı / Notu Düzenle» başlığıyla açılır; «Kaydet» değişikliği yazar, «Sil» notu siler.',
      ],
      gorsel: {
        dosya: 'yazi-ekle-genislik-tutamagi.webp',
        aciklama: 'Notun sağ kenarındaki tutamaç sürüklenince yazı yeni genişliğe göre satırlara dizilir.',
        cekim: 'Kademe: Ortaokul. Tuvalde iki cümlelik bir soru notu («Şekildeki ABCD karesinin alanı 16 br² ise çevresi kaç br’dir? Çözümünüzü yazınız.») seçili; sağ kenardaki genişlik tutamacı sola sürüklenirken (bırakılmadan) çek: yazı üç satıra dizilmiş.',
      },
    },
    {
      baslik: 'İpuçları',
      kademeler: ILK,
      maddeler: ['Vazgeçersen pencereyi kapat; araç Seç ve Taşı’ya döner.', GERI_AL_MADDESI_ILK],
    },
    {
      baslik: 'İpuçları',
      kademeler: OL,
      maddeler: [
        'Yeni not penceresini kapatırsanız da araç Seç ve Taşı’ya döner; yeni not için aracı yeniden seçin (T).',
        'Yazarak da not ekleyebilirsiniz: «"Alan = 12" yazısını kırmızı yaz».',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Yazı (not)',
      kademeler: ILK,
      maddeler: ['Metni düzenle…: Yazı penceresini açar; yazını değiştirebilirsin.', ...ORTAK_SEKILSIZ_ILK],
    },
    {
      nesne: 'Yazı (not)',
      kademeler: OL,
      maddeler: ['Metni düzenle…: Notu not penceresinde açar; değiştirip «Kaydet»e basın.', ...ORTAK_SEKILSIZ],
    },
  ],
  komutlar: [
    { ornek: 'yazı ekle', aciklama: 'Yazı Ekle aracını seçer.' },
    { ornek: '"Merhaba" yazısı ekle' },
    { ornek: '(2,3) noktasına "tepe" yaz', kademeler: OL },
    { ornek: 'A noktasının yanına "köşe" notu ekle', kademeler: OL },
    { ornek: '"Alan = 12" yazısını kırmızı yaz', kademeler: OL },
    { ornek: '"Soru 1" başlığını 24 punto yaz', kademeler: OL },
    { ornek: 'yazıyı "Merhaba" olarak değiştir', kademeler: OL },
    { ornek: 'yazının boyutunu 18 yap', kademeler: OL },
  ],
  ilgili: ['arac-fraction', 'kesfet-yazi-formul'],
};

export const DONUSUM_MEDYA_KONULARI: readonly YardimKonusu[] = [
  dondurme, oteleme, yansima, simetriKesfet, isaretKutusu, dugme, girdiKutusu, kesirGoster, gorselEkle, yaziEkle,
];
