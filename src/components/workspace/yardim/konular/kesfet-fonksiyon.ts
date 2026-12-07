/**
 * Keşfet: Fonksiyonlar ve polinomlar.
 *
 * Kademe: ilkokulda fonksiyon ve sürgü yoktur. Ortaokulda Fonksiyon ve Sürgü araçları doğrusal fonksiyon içindir
 * (MAT.8.2.2-8.2.3): pencerenin hızlı şablonları yalnız «Doğrusal» ve «Eğim ve kesen»dir, ipucu satırında trigonometri
 * anlatılmaz (fonksiyonSablonlari.ts). Bu yüzden ortaokul bölümleri yalnız doğrusal fonksiyonu ve noktalardan doğru
 * uydurmayı anlatır; iç içe fonksiyon, tanım aralığı, parametrik eğri, inceleme kartı ve polinom lise konularıdır.
 *
 * Kaynaklar: FunctionDialog.tsx (Fonksiyon y = f(x) / Parametrik eğri, ad kutusu, Editör, Tanım aralığı, Hızlı
 * Şablonlar), parser.ts (fonksiyon tablosu ve yazımlar), functionNames.ts (f, g, h … ve çağrılar), fonksiyonAraligi.ts
 * (dolu / boş uç, sürgülü sınır, ifadeli nokta), Canvas.tsx sağ tık (Fonksiyonu Düzenle, Nitel özellikleri göster, Uç
 * değerleri işaretle, Noktalardan ayır, Doğrusal fonksiyon uydur, Noktalara polinom uydur…), WorkspaceContext
 * fitPolynomialToPoints (R² iletisi) ve komut aileleri handlers/algebra/{functions,analysis}.ts. Komut örneklerinin
 * hepsi kesfetKonulari.test.ts'te motorda çalıştırılır.
 */
import type { YardimKonusu } from '../yardimTurleri';

const fonksiyonYazimi: YardimKonusu = {
  id: 'kesfet-fonksiyon-yazimi',
  tur: 'kesfet',
  kategori: 'Fonksiyonlar ve polinomlar',
  baslik: 'Fonksiyon yazma ve grafik çizme',
  ozet: 'Fonksiyon penceresiyle, Cebir girdisiyle ya da yazarak grafik çizmek; yazım kuralları, adlar ve kendiliğinden açılan sürgüler.',
  kademeler: ['ortaokul', 'lise'],
  anahtarSozcukler: [
    'fonksiyon', 'fonksiyon yaz', 'fonksiyon çiz', 'grafik', 'grafik çiz', 'f(x)', 'y =', 'doğrusal fonksiyon',
    'doğru denklemi', 'eğim', 'parabol', 'ifade', 'yazım', 'üs', 'kare', 'karekök', 'mutlak değer', 'kesir',
    'trigonometri', 'sin', 'cos', 'arcsin', 'logaritma', 'ln', 'log', 'pi', 'e sayısı', 'parametre', 'sürgü', 'kaydırıcı',
    'mx + n', 'ax^2 + bx + c', 'şablon', 'matematik editörü', 'fonksiyonu düzenle', 'cebir', 'girdi',
  ],
  bolumler: [
    {
      baslik: 'Doğrusal fonksiyon çizme',
      kademeler: ['ortaokul'],
      adimlar: [
        'Fonksiyon aracını (W) seçin ya da Ekle > «Denklem / Fonksiyon»a basın; «Fonksiyon Grafiği Ekle» penceresi açılır.',
        'Sol küçük kutuda fonksiyonun adı (f(x)) yazar; sağdaki kutuya ifadeyi yazın: 2x + 1, -3x + 4, 0,5x - 2 ya da x/2 + 1.',
        'İsterseniz «Hızlı Şablonlar»dan «Doğrusal» (ax + b) ya da «Eğim ve kesen» (mx + n) şablonunu seçin.',
        '«Grafiği Çiz»e basın. Grafik koordinat düzlemine çizilir; adı ve denklemi grafiğin yanında ve sağ alttaki renkli listede yazar (Görünüm > «Fonksiyon Listesi»).',
      ],
      gorsel: {
        dosya: 'kesfet-fonksiyon-penceresi-ortaokul.webp',
        aciklama: 'Ortaokulda Fonksiyon Grafiği Ekle penceresi ve hızlı şablonlar',
        cekim: 'Ortaokul oturumu; Fonksiyon aracını seç; pencerede ifade 2x + 1 olsun, Hızlı Şablonlar açık; pencerenin tamamını çek.',
        kademeler: ['ortaokul'],
      },
    },
    {
      baslik: 'Eğim ve sabit terim sürgüyle',
      kademeler: ['ortaokul'],
      metin:
        'İfadeye harf yazarsanız (ör. mx + n) her harf için bir sürgü kendiliğinden açılır: −5 ile 5 arasında, adımı 1, başlangıç değeri 1. Sürgüyü kaydırdıkça doğrunun eğimi ya da y eksenini kestiği nokta değişir. Sürgünün aralığını ve adımını Sürgü Ayarları’ndan değiştirebilirsiniz.',
      gorsel: {
        dosya: 'kesfet-mx-n-surgu.webp',
        aciklama: 'y = mx + n doğrusu ve m, n sürgüleri',
        cekim: 'Ortaokul oturumu; yazarak “y = mx + n doğrusunu çiz”; m sürgüsünü 2, n sürgüsünü −1 yap; doğru ve iki sürgü görünürken tuvali çek.',
        kademeler: ['ortaokul'],
      },
    },
    {
      baslik: 'Noktalardan doğru',
      kademeler: ['ortaokul'],
      metin:
        'Seç ve Taşı ile Shift basılı tutarak iki ya da daha çok noktayı seçin, seçili noktalardan birine sağ tıklayıp «Doğrusal fonksiyon uydur»u seçin. Noktalar aynı doğru üzerindeyse doğru hepsinden geçer; değilse noktalara en yakın doğru çizilir. Noktaları sürükleyince doğru da yeniden çizilir.',
    },
    {
      baslik: 'Fonksiyon penceresi',
      kademeler: ['lise'],
      adimlar: [
        'Fonksiyon aracını (W) seçin ya da Ekle > «Denklem / Fonksiyon»a basın; «Fonksiyon Grafiği Ekle» penceresi açılır.',
        'Üstte «Fonksiyon y = f(x)» seçili olsun («Parametrik eğri» x(t), y(t) içindir).',
        'Sol kutuda sıradaki boş ad yazar (f(x), g(x) …); isterseniz değiştirin. Sağdaki kutuya ifadeyi yazın.',
        '«Editör» düğmesi tuş takımını açar: «Tuşlar»da kesir, üs, kök, mutlak değer ve parantez; «İşlevler»de sin, cos, tan, cot (radyan ve derece), arcsin, arccos, arctan, arccot, sec, csc, ln, log, n. dereceden kök, π ve e vardır. Bir bölümü seçip kök ya da kesir içine alabilirsiniz.',
        '«Tanım aralığı (isteğe bağlı)» ile grafiği bir aralıkla sınırlayın; «Hızlı Şablonlar» parametreli hazır fonksiyonlar sunar.',
        '«Grafiği Çiz»e basın; denklem grafiğin yanında ve sağ alttaki renkli listede yazar (Görünüm > «Fonksiyon Listesi»). İfade hatalıysa kutunun altında nedeni yazar ve düğme kapalı kalır.',
      ],
      gorsel: {
        dosya: 'kesfet-fonksiyon-penceresi.webp',
        aciklama: 'Lisede Fonksiyon Grafiği Ekle penceresi, Editör açık',
        cekim: 'Lise oturumu; Fonksiyon aracını seç; ifade kutusuna a*sin(b*x + c) + d yaz; «Editör»e bas ve «İşlevler» sekmesini aç; pencerenin tamamını çek.',
        kademeler: ['lise'],
      },
    },
    {
      baslik: 'Yazım kuralları',
      kademeler: ['ortaokul'],
      maddeler: [
        'Çarpma işareti yazmadan katsayı: 2x, -3x, 0,5x (ondalık için virgül ya da nokta).',
        'Kesirli katsayı: x/2 + 1 ya da (2/3)x - 1.',
        'Üs ve kök: x^2 ya da x², sqrt(x) ya da √x; mutlak değer |x - 2| ya da abs(x - 2).',
        'y = 2x + 1 yazarsanız grafiğin adı «y = …» olur; f(x) = 2x + 1 yazarsanız f adını alır.',
      ],
    },
    {
      baslik: 'Yazım kuralları',
      kademeler: ['lise'],
      maddeler: [
        'Örtük çarpım: 2x, x sin(x), (x + 1)(x - 1), a·x. Ondalık için virgül ya da nokta: 0,5x = 0.5x.',
        'Üs: x^2, x², 2^x, x^(1/3), e^x ya da exp(x). «-x^2», -(x²) demektir.',
        'Kök: sqrt(x) ya da √x (kok(x) da olur), cbrt(x) küpkök, root(x; n) n. dereceden kök.',
        'Mutlak değer: |x - 2|, abs(x - 2) ya da mutlak(x - 2).',
        'Trigonometri radyandır: sin, cos, tan, cot, sec, csc (cosec); tg ve ctg (cotg) da yazılır. Derece için sind(x), cosd(x), tand(x), cotd(x) ya da derece işareti: sin(30°).',
        'Ters trigonometrik: arcsin, arccos, arctan, arccot; sonuçlar radyandır.',
        'Logaritma: ln(x) doğal, log(x) 10 tabanında, log_2(x) = log2(x) = log(2; x) tabanlı; lg(x) de 10 tabanıdır.',
        'Sabitler: π (pi) ve e. Diğer işlevler: sgn(x), floor(x), ceil(x), round(x), min(a; b), max(a; b).',
        'Yunan harfleri (α, β, θ …) değişken olarak kullanılabilir. «asin(» her zaman arcsin’dir; a ile sinüsün çarpımı için a*sin(x) yazın.',
      ],
    },
    {
      baslik: 'Parametreler kendiliğinden sürgü olur',
      kademeler: ['lise'],
      metin:
        'İfadede x’ten başka bir harf varsa (a*x^2 + b*x + c, m*x + n, a*sin(b*x + c) + d) her harf için bir sürgü açılır: −5 ile 5 arasında, adımı 1, başlangıç değeri 1. «ax^2 + bx + c» yazımı da a, b ve c sürgülerini verir. Sürgüyü kaydırdıkça grafik ve yanındaki denklem (2x² − 3x + 1 gibi) canlı değişir; sürgüye sağ tıklayıp «Animasyonu Aç» ile oynatabilirsiniz.',
      gorsel: {
        dosya: 'kesfet-parametre-surguleri.webp',
        aciklama: 'a·x² + b·x + c fonksiyonu ve a, b, c sürgüleri',
        cekim: 'Lise oturumu; yazarak “f(x) = a*x^2 + b*x + c”; a = 1, b = −2, c = −3 yap; grafik ve üç sürgü görünürken tuvali çek.',
        kademeler: ['lise'],
      },
    },
    {
      baslik: 'Adlar: f, g, h …',
      kademeler: ['lise'],
      metin:
        'Yeni fonksiyonlar sırayla f, g, h, p, q, r, s, u, v, w adlarını alır; hepsi doluysa f1, g1 … gelir. Ad kutusuna kendiniz de ad yazabilirsiniz; aynı ad ikinci kez kullanılamaz, bir sürgünün adı da fonksiyona verilemez. Her yeni fonksiyon farklı bir renkle çizilir.',
    },
    {
      baslik: 'Cebir girdisiyle ve yazarak',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Cebir panelli bir düzende (Görünüm > 2D + Cebir) «Girdi» kutusuna f(x) = 2x + 1 yazıp Enter’a basın; “a = 2” bir sürgü oluşturur. Girdi kutusu yazılı komutları da anlar.',
        'Girdi kutusunun yanındaki √ düğmesi matematik editörünü açar: üs, kök, kesir ve işlevler tuşla yazılır. Listedeki fonksiyonun kalem düğmesi formülü düzenletir.',
        'Tuvalin sağ altındaki «Yazarak komut ver» kutusu da aynı yazımları anlar: “f(x) = 2x - 3”, “y = 2x + 1 doğrusunu çiz”, “y eşittir 2x artı 1”.',
      ],
    },
    {
      baslik: 'Fonksiyonu düzenleme',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Grafiğe sağ tıklayıp «Fonksiyonu Düzenle»yi seçin: pencere fonksiyonun formülü ve adıyla açılır; «Güncelle» aynı grafiği değiştirir.',
        'Bağlamlar sekmesindeki «Fonksiyon Formülünü Düzenle» de aynı işi yapar; Nesneler sekmesinde fonksiyonun formülüne tıklamak (ya da satırına çift tıklamak) da aynı pencereyi açar.',
        'Grafiğin rengini, kalınlığını ve çizgi biçimini Nesneler sekmesindeki dişli düğmesiyle açılan «Nesne Ayarları»ndan değiştirebilirsiniz; yazarak da olur: “f fonksiyonunu kırmızı yap”, “f fonksiyonunun kalınlığı 5 olsun”.',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Fonksiyon grafiği',
      kademeler: ['ortaokul'],
      maddeler: [
        'Fonksiyonu Düzenle: Fonksiyon penceresini formülüyle açar.',
        'İzi Göster (İz Bırak): Sürgü oynarken grafiğin önceki konumlarını tuvalde bırakır.',
        'Sil: Grafiği siler.',
      ],
    },
    {
      nesne: 'Seçili noktalar (en az iki)',
      kademeler: ['ortaokul'],
      maddeler: [
        'Seçili N noktayı birleştir: Noktaları seçim sırasıyla doğru parçalarıyla birleştirir.',
        'Aralarındaki bağlantıları kaldır: Bu noktalar arasındaki doğru parçalarını siler.',
        'Doğrusal fonksiyon uydur: Noktalardan geçen (ya da onlara en yakın) doğruyu çizer.',
      ],
    },
    {
      nesne: 'Fonksiyon grafiği',
      kademeler: ['lise'],
      maddeler: [
        'Fonksiyonu Düzenle: Fonksiyon penceresini formülüyle açar.',
        'Nitel özellikleri göster: Tanım ve görüntü kümesi, artan ve azalan aralıklar, kökler, uç değerler, birebirlik, teklik / çiftlik ve periyodu bir kartta gösterir.',
        'Uç değerleri işaretle: Görünen bölgedeki yerel maksimum ve minimum noktalarını koyar.',
        'Noktalardan ayır: Noktalara uydurulmuş polinomu o anki hâliyle sabitler (yalnız uydurulmuş grafikte).',
        'İzi Göster (İz Bırak): Sürgü oynarken grafiğin önceki konumlarını tuvalde bırakır.',
        'Kopyala ve Sil.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'f(x) = 2x - 3', aciklama: 'f adıyla doğrusal fonksiyon çizer.' },
    { ornek: 'y = 2x + 1 doğrusunu çiz' },
    { ornek: 'y eşittir 2x artı 1', aciklama: 'Sözle yazılan ifade de anlaşılır.' },
    { ornek: 'y = mx + n doğrusunu çiz', aciklama: 'm ve n için sürgü açar.' },
    { ornek: 'sürgülü doğrusal fonksiyon' },
    { ornek: 'fonksiyon çiz', aciklama: 'Fonksiyon penceresini açar.' },
    { ornek: 'f(x) = x^2', kademeler: ['lise'] },
    { ornek: 'g(x)=sin(x) grafiğini çiz', kademeler: ['lise'] },
    { ornek: 'h(x) = |x-2|', kademeler: ['lise'] },
    { ornek: 'f(x) = a*x^2 + b*x + c', aciklama: 'a, b ve c için sürgü açar.', kademeler: ['lise'] },
    { ornek: 'h(x) = log_2(x)', kademeler: ['lise'] },
    { ornek: 'k(x) = arccot(x)', kademeler: ['lise'] },
    { ornek: 'p(x) = sqrt(x) çizer misin', kademeler: ['lise'] },
    { ornek: 'f(x) = 0,5x² - 3 fonksiyonunu kırmızı çiz', kademeler: ['lise'] },
    { ornek: 'x kare fonksiyonunu çiz', kademeler: ['lise'] },
    { ornek: 'karekök x fonksiyonunu çizer misin', kademeler: ['lise'] },
    { ornek: 'sürgülü sinüs fonksiyonu çiz', kademeler: ['lise'] },
  ],
  ilgili: ['kesfet-ic-ice-fonksiyonlar', 'kesfet-tanim-araligi', 'kesfet-polinom', 'kesfet-fonksiyon-inceleme', 'kesfet-surgu-animasyon', 'arac-function', 'arac-slider'],
};

const icIceFonksiyonlar: YardimKonusu = {
  id: 'kesfet-ic-ice-fonksiyonlar',
  tur: 'kesfet',
  kategori: 'Fonksiyonlar ve polinomlar',
  baslik: 'İç içe fonksiyonlar ve fonksiyon değeri',
  ozet: 'Bir fonksiyonu başka bir fonksiyonun içinde kullanmak: g(x) = f(x) + 1, h(x) = f(g(x)), f(5), a = f(2).',
  kademeler: ['lise'],
  anahtarSozcukler: [
    'iç içe fonksiyon', 'bileşke', 'bileşke fonksiyon', 'f(g(x))', 'fog', 'g(x) = f(x) + 1', 'fonksiyon değeri', 'f(5)',
    'fonksiyonu çağır', 'öteleme f(x - 2)', 'dönüşüm', 'fonksiyon adı', 'f g h',
  ],
  bolumler: [
    {
      baslik: 'Fonksiyonu başka bir ifadede kullanma',
      metin:
        'Adı olan her fonksiyon (f, g, h …) başka bir ifadenin içinde çağrılabilir. f değişince ona bağlı fonksiyonlar da kendiliğinden yeniden çizilir.',
      maddeler: [
        'g(x) = f(x) + 1: f’nin grafiğini 1 birim yukarı öteler.',
        'g(x) = f(x - 2): f’nin grafiğini 2 birim sağa öteler; g(x) = -f(x) x eksenine göre yansıtır, g(x) = f(-x) y eksenine göre.',
        'g(x) = 2f(x), g(x) = f(x)^2, g(x) = |f(x)|: dikey uzatma, kare ve mutlak değer.',
        'h(x) = f(g(x)): bileşke fonksiyon (f ∘ g). Önce g, sonra f uygulanır.',
        'p(x) = f(x) + g(x): iki fonksiyonun toplamı.',
      ],
      gorsel: {
        dosya: 'kesfet-ic-ice-fonksiyon.webp',
        aciklama: 'f(x) = x² − 4 ve g(x) = f(x − 2) + 1',
        cekim: 'Lise oturumu; yazarak “f(x) = x^2 - 4” ve “g(x) = f(x - 2) + 1”; iki grafik ve etiketleri görünürken tuvali çek.',
      },
    },
    {
      baslik: 'Fonksiyon değeri',
      maddeler: [
        'Yazarak sorun: “f(5) kaç”, “f’nin 4’teki değeri nedir”, “x = 2 iken f kaç”, “f(2) + g(1) hesapla”.',
        '“a = f(2)” a sürgüsünü oluşturur ve değerini f(2) yapar.',
        '“(2, f(2)) noktasını çiz” grafiğin x = 2’deki noktasını koyar.',
      ],
    },
    {
      baslik: 'İzin verilmeyen tanımlar',
      maddeler: [
        'Bir fonksiyon kendisine bağlı olamaz: f(x) = g(x) − 1 varken g(x) = f(x) + 1 yazılamaz; pencere döngüyü gösterir (g(x) → f(x) → g(x)).',
        'Tanımlanmamış bir adı çağırmak hata verir: «h(x) tanımlı değil. Önce onu tanımlayın». Çarpma kastediliyorsa h*(x + 1) yazın.',
        'Başka fonksiyonların kullandığı bir fonksiyonun adı değiştirilemez; önce onları güncelleyin.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'g(x) = f(x) + 1', aciklama: 'f tanımlıysa onu 1 birim yukarı öteler.' },
    { ornek: 'h(x) = f(g(x))', aciklama: 'f ile g’nin bileşkesi.' },
    { ornek: 'f(5) kaç' },
    { ornek: "f'nin 4'teki değeri nedir" },
    { ornek: 'x = 2 iken f kaç' },
    { ornek: 'a = f(2)' },
    { ornek: '(2, f(2)) noktasını çiz' },
  ],
  ilgili: ['kesfet-fonksiyon-yazimi', 'kesfet-tanim-araligi', 'kesfet-fonksiyon-inceleme'],
};

const tanimAraligi: YardimKonusu = {
  id: 'kesfet-tanim-araligi',
  tur: 'kesfet',
  kategori: 'Fonksiyonlar ve polinomlar',
  baslik: 'Tanım aralığı: grafiği bir aralıkta çizmek',
  ozet: 'Grafiği x ∈ [a; b) gibi bir aralıkla sınırlamak; açık ve kapalı uçlar, sürgüyle adım adım çizim.',
  kademeler: ['lise'],
  anahtarSozcukler: [
    'tanım aralığı', 'tanım kümesi', 'aralık', 'kısıtla', 'sınırla', 'x ∈', 'açık aralık', 'kapalı aralık', 'yarı açık',
    'uç nokta', 'dolu nokta', 'boş nokta', 'boş daire', 'köşeli parantez', 'adım adım çizim', 'x >= 0', '-1 <= x < 3',
  ],
  bolumler: [
    {
      baslik: 'Fonksiyon penceresinde',
      adimlar: [
        'Fonksiyon penceresinde «Tanım aralığı (isteğe bağlı)» başlığını açın: x ∈ [ … ; … ] satırı görünür.',
        'Alt ve üst sınırı yazın. Boş bırakılan sınır sonsuzdur (−∞ ya da +∞).',
        'Sınırların yanındaki köşeli parantez düğmesine basarak ucu dahil [ ] ya da dahil değil ( ) yapın.',
        '«Grafiği Çiz» ya da «Güncelle»ye basın.',
      ],
      gorsel: {
        dosya: 'kesfet-tanim-araligi-penceresi.webp',
        aciklama: 'Fonksiyon penceresinde tanım aralığı satırı',
        cekim: 'Lise oturumu; Fonksiyon penceresinde ifade x^2 - 4, «Tanım aralığı» açık, alt sınır −1 köşeli [, üst sınır 3 normal ) olsun; pencerenin orta bölümünü çek.',
      },
    },
    {
      baslik: 'Uçlar nasıl çizilir?',
      metin:
        'Grafik yalnız aralıkta çizilir. Dahil olan (kapalı) uç dolu, dahil olmayan (açık) uç boş (içi beyaz) daireyle gösterilir. Böylece g(x) = x² − 4, x ∈ [−1; 3) grafiğinde x = −1’de dolu, x = 3’te boş daire görürsünüz.',
      gorsel: {
        dosya: 'kesfet-acik-kapali-uc.webp',
        aciklama: 'Kapalı uç dolu, açık uç boş daireyle',
        cekim: 'Lise oturumu; yazarak “g(x) = x^2 - 4, x ∈ [-1; 3)”; grafiğin iki ucu yakından görünecek biçimde yakınlaştırıp çek.',
      },
    },
    {
      baslik: 'Yazarak tanım aralığı',
      maddeler: [
        'Tanımın sonuna virgülle: g(x) = x^2 - 4, x ∈ [-1; 3) ya da f(x) = 2x + 1, -1 <= x < 3 ya da p(x) = sqrt(x), x >= 0.',
        'Var olan fonksiyona: “f’nin tanım aralığını [-1; 3) yap”, “f’yi -2 ile 2 arasında çiz”, “g’nin tanım kümesini x >= 0 olarak kısıtla”.',
        'Kaldırmak için: “f’nin tanım aralığını kaldır”; grafik yeniden bütün gerçel sayılarda çizilir.',
        '≤ ve ≥ işaretleri ya da <= ve >= yazılabilir; ∞ yerine sınırı boş bırakın ya da «sonsuz» yazın.',
      ],
    },
    {
      baslik: 'Sürgüyle adım adım çizim',
      metin:
        'Sınıra sayı yerine bir sürgü adı yazın (ör. [0; t]). Pencerede yazılan ad için sürgü kendiliğinden açılır; yazarak verirken önce sürgüyü oluşturun (“t = 0”). t sürgüsünü kaydırdıkça ya da «Animasyonu Aç» ile oynattıkça grafik soldan sağa adım adım çizilir. Sınırlarda işlem de kullanılabilir: [a; a + 2].',
      gorsel: {
        dosya: 'kesfet-adim-adim-cizim.webp',
        aciklama: 'Üst sınırı t sürgüsüne bağlı grafik',
        cekim: 'Lise oturumu; yazarak “t = 2” sonra “f(x) = sin(x), 0 <= x <= t”; t sürgüsünün aralığını 0–7 yap, t = 4 iken tuvali çek.',
      },
    },
  ],
  komutlar: [
    { ornek: 'g(x) = x^2 - 4, x ∈ [-1; 3)' },
    { ornek: 'f(x) = 2x + 1, -1 <= x < 3' },
    { ornek: 'p(x) = sqrt(x), x >= 0' },
    { ornek: 'f’nin tanım aralığını [-1; 3) yap' },
    { ornek: 'f yi -2 ile 2 arasında çiz' },
    { ornek: 'g’nin tanım kümesini x >= 0 olarak kısıtla' },
    { ornek: 'f’nin tanım aralığı (0; 5] olsun' },
    { ornek: 'f’nin tanım aralığını kaldır' },
    { ornek: "f'nin tanım aralığını [0; t] yap", aciklama: 't sürgüsü varsa grafik sürgüyle adım adım çizilir.' },
  ],
  ilgili: ['kesfet-fonksiyon-yazimi', 'kesfet-parametrik-parcali', 'kesfet-surgu-animasyon'],
};

const parametrikParcali: YardimKonusu = {
  id: 'kesfet-parametrik-parcali',
  tur: 'kesfet',
  kategori: 'Fonksiyonlar ve polinomlar',
  baslik: 'Parametrik eğri, parçalı fonksiyon, limit ve bölgeler',
  ozet: 'x(t), y(t) eğrileri, tanım aralıklı parçalarla parçalı fonksiyon, sürgülü noktayla limit benzetimi, eşitsizlik bölgeleri.',
  kademeler: ['lise'],
  anahtarSozcukler: [
    'parametrik', 'parametrik eğri', 'x(t)', 'y(t)', 'sarmal', 'parçalı', 'parçalı fonksiyon', 'limit', 'süreklilik',
    'sağdan limit', 'soldan limit', 'yaklaşma', 'h sıfıra giderken', 'ifadeli nokta', 'eşitsizlik', 'bölge', 'yarı düzlem',
    'taralı bölge', 'çember denklemi', 'elips denklemi',
  ],
  bolumler: [
    {
      baslik: 'Parametrik eğri',
      adimlar: [
        'Fonksiyon penceresinde üstteki «Parametrik eğri»yi seçin.',
        'Ad, x(t) = ve y(t) = kutularını doldurun; t ∈ [ … ; … ] için başlangıç ve bitiş değerini yazın.',
        'Hazır örnekler: «Çember» (cos(t), sin(t)), «Elips» (3cos(t), 2sin(t)) ve «Sarmal (adım adım)» (t·cos(t), t·sin(t), üst sınır a).',
        '«Eğriyi Çiz»e basın. Sınıra sürgü adı yazdıysanız (ör. üst sınır a) sürgüyü oynatınca eğri adım adım çizilir.',
      ],
      gorsel: {
        dosya: 'kesfet-parametrik-egri.webp',
        aciklama: 'Fonksiyon penceresinde Parametrik eğri formu',
        cekim: 'Lise oturumu; Fonksiyon penceresinde «Parametrik eğri»yi seç, «Sarmal (adım adım)» örneğine bas; pencerenin tamamını çek.',
      },
    },
    {
      baslik: 'Parçalı fonksiyon',
      metin:
        'Her parçayı ayrı bir fonksiyon olarak kendi tanım aralığıyla yazın; uçlardaki dolu ve boş daireler fonksiyonun hangi parçada tanımlı olduğunu gösterir. Örnek: f(x) = x + 2, x < 0 ve g(x) = x^2, x >= 0. Parçaların uçları aynı noktada buluşuyorsa grafik süreklidir; buluşmuyorsa sıçrama görünür.',
    },
    {
      baslik: 'Limit benzetimi',
      adimlar: [
        'f fonksiyonunu tanımlayın (ör. f(x) = (x^2 - 1)/(x - 1)).',
        'a ve h sürgülerini oluşturun: “a = 1” ve “0 ile 1 arasında adımı 0,01 olan h sürgüsü oluştur”.',
        'Yazarak iki nokta koyun: “P = (a + h; f(a + h))” ve “Q = (a - h; f(a - h))”. Bu noktalar ifadeleriyle canlıdır: sürgü değişince yeni yerlerine geçerler.',
        'h sürgüsüne sağ tıklayıp «Animasyon yönü» > «Azalan»ı, sonra «Animasyonu Aç»ı seçin. h küçüldükçe P sağdan, Q soldan x = a’ya yaklaşır; y değerlerinin yaklaştığı sayı limittir.',
      ],
      gorsel: {
        dosya: 'kesfet-limit-benzetimi.webp',
        aciklama: 'P ve Q noktaları x = a’ya sağdan ve soldan yaklaşıyor',
        cekim: 'Lise oturumu; f(x) = (x^2 - 1)/(x - 1), a = 1, h = 0,3 sürgüleri; “P = (a + h; f(a + h))” ve “Q = (a - h; f(a - h))”; P ve Q’ya sağ tıklayıp «İzi Göster» aç; h’yi 0,3’ten 0,05’e azalt; iz ve noktalar görünürken çek.',
      },
    },
    {
      baslik: 'Eşitsizlik bölgeleri ve denklemler',
      maddeler: [
        'Yarı düzlem: “y >= 2x + 1” sınır doğrusunu çizer; ileti bölgenin hangi tarafta olduğunu ve sınırın dahil olup olmadığını söyler (yarı düzlem taranmaz).',
        'Daire ve elips bölgesi: “x^2 + y^2 <= 9” içi dolu daireyi, “x^2/9 + y^2/4 <= 1” elips bölgesini çizer.',
        'Çember ve elips denklemi: “(x-1)^2 + (y-2)^2 = 9”, “x^2 + y^2 - 4x + 6y - 12 = 0”, “x^2/16 + y^2/9 = 1 elipsini çiz”.',
        'Denklemle çizilen çember ve elipsin denklemi tuvalde, eğrinin yanında yazılı kalır; merkezi ya da yarıçapı değişince denklem de değişir. Gizlemek için çembere sağ tıklayıp «Denklemi gizle»yi, yeniden göstermek için «Denklemi göster»i seçin.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'x = 3cos(t), y = 3sin(t)', aciklama: 'Parametrik çember çizer.' },
    { ornek: 'x = 2 + 3cos(t) ve y = 1 + 3sin(t) eğrisini çiz' },
    { ornek: 'f(x) = x + 2, x < 0', aciklama: 'Parçalı fonksiyonun sol parçası.' },
    { ornek: 'g(x) = x^2, x >= 0', aciklama: 'Parçalı fonksiyonun sağ parçası.' },
    { ornek: '0 ile 1 arasında adımı 0,01 olan h sürgüsü oluştur' },
    { ornek: 'P = (a + h; f(a + h))', aciklama: 'a, h sürgüleri ve f varken sürgüyle kayan nokta.' },
    { ornek: 'y >= 2x + 1' },
    { ornek: 'x^2 + y^2 <= 9' },
    { ornek: '(x-1)^2 + (y-2)^2 = 9' },
  ],
  ilgili: ['kesfet-tanim-araligi', 'kesfet-surgu-animasyon', 'kesfet-fonksiyon-yazimi'],
};

const fonksiyonInceleme: YardimKonusu = {
  id: 'kesfet-fonksiyon-inceleme',
  tur: 'kesfet',
  kategori: 'Fonksiyonlar ve polinomlar',
  baslik: 'Fonksiyonu incelemek: nitel özellikler, kökler, uç değerler',
  ozet: 'Nitel özellikler kartı, uç değerleri işaretleme, kökler ve kesişimler, grafik üzerinde kayan nokta.',
  kademeler: ['lise'],
  anahtarSozcukler: [
    'nitel özellik', 'nitel özellikler', 'inceleme', 'analiz', 'artan', 'azalan', 'artan mı', 'birebir', 'örten',
    'tek fonksiyon', 'çift fonksiyon', 'periyot', 'görüntü kümesi', 'tanım kümesi', 'uç değer', 'ekstremum', 'maksimum',
    'minimum', 'tepe noktası', 'kök', 'kökler', 'sıfırlar', 'x eksenini kestiği', 'kesişim', 'grafik üzerinde nokta',
    'en büyük değer', 'en küçük değer', 'işaret',
  ],
  bolumler: [
    {
      baslik: 'Nitel özellikler kartı',
      metin:
        'Grafiğe sağ tıklayıp «Nitel özellikleri göster»i seçin. Kartta tanım kümesi, görüntü kümesi, artan ve azalan olduğu aralıklar, pozitif ve negatif olduğu aralıklar, en büyük ve en küçük değer, yerel ekstremumlar, sıfırlar (kökler), birebirlik, örtenlik, teklik / çiftlik ve periyot yazar. Sürgü oynadıkça kart yenilenir; tanım aralığı verilmişse ona göre hesaplanır. Kart × düğmesiyle ya da aynı maddeyle kapanır.',
      gorsel: {
        dosya: 'kesfet-nitel-ozellikler.webp',
        aciklama: 'f(x) = x³ − 3x için nitel özellikler kartı',
        cekim: 'Lise oturumu; yazarak “f(x) = x^3 - 3x”; grafiğe sağ tıkla > «Nitel özellikleri göster»; kart ve grafik birlikte görünürken çek.',
      },
    },
    {
      baslik: 'Uç değerler',
      metin:
        'Grafiğe sağ tıklayıp «Uç değerleri işaretle»yi seçin ya da “f’nin uç değerlerini işaretle” yazın: görünen bölgedeki yerel maksimum ve minimum noktaları konur ve iletide koordinatları yazılır. Bu noktalar sabittir; fonksiyon ya da sürgü değişirse yeniden işaretleyin. Karesel fonksiyonda “fonksiyonun tepe noktasını bul” da olur.',
    },
    {
      baslik: 'Kökler ve kesişimler',
      maddeler: [
        'Kesiştir aracıyla grafiğe tıklayın, sonra üstteki çubuktan «x ekseni»ni seçin: kökler işaretlenir. «y ekseni» y eksenini kestiği noktayı verir.',
        'İki grafiğe sırayla tıklarsanız ortak noktaları bulunur.',
        'Yazarak: “f’nin köklerini bul”, “f ve g fonksiyonlarının kesişim noktalarını bul”. Fonksiyonlu kesişim noktaları sayısal bulunur ve sabittir.',
      ],
    },
    {
      baslik: 'Soru sorma',
      metin:
        'Kartı açmadan tek bir özelliği sorabilirsiniz: “f artan mı”, “f birebir mi”, “f tek mi çift mi”, “f’nin görüntü kümesi nedir”, “g’nin periyodu kaç”, “f’nin en büyük değeri kaç”. Yanıt komut kutusunun altında yazar.',
    },
    {
      baslik: 'Grafik üzerinde kayan nokta',
      metin:
        '“f üzerinde x = 2 olan P noktası oluştur” yazın: P grafiğin üzerine konur ve sürükleyince grafik boyunca kayar. x yazmazsanız nokta görünen bölgenin ortasına yakın bir yere konur.',
    },
  ],
  sagTik: [
    {
      nesne: 'Fonksiyon grafiği',
      maddeler: [
        'Nitel özellikleri göster: Özellik kartını açar ya da kapatır.',
        'Uç değerleri işaretle: Yerel maksimum ve minimum noktalarını koyar.',
      ],
    },
  ],
  komutlar: [
    { ornek: "f'nin nitel özelliklerini göster" },
    { ornek: 'f yi incele' },
    { ornek: 'f’nin özellik kartını kapat' },
    { ornek: "f'nin uç değerlerini işaretle" },
    { ornek: 'fonksiyonun tepe noktasını bul', aciklama: 'Sahnede tek bir karesel fonksiyon varken.' },
    { ornek: "f'nin köklerini bul" },
    { ornek: 'f’nin x eksenini kestiği noktaları bul' },
    { ornek: 'f ve g fonksiyonlarının kesişim noktalarını bul' },
    { ornek: 'f artan mı' },
    { ornek: 'f birebir mi' },
    { ornek: 'f tek mi çift mi' },
    { ornek: 'f’nin görüntü kümesi nedir' },
    { ornek: 'f üzerinde x = 2 olan P noktası oluştur' },
    { ornek: 'f üzerinde bir nokta koy' },
  ],
  ilgili: ['kesfet-polinom', 'kesfet-fonksiyon-yazimi', 'kesfet-tanim-araligi', 'arac-intersect'],
};

const polinom: YardimKonusu = {
  id: 'kesfet-polinom',
  tur: 'kesfet',
  kategori: 'Fonksiyonlar ve polinomlar',
  baslik: 'Polinom çizme ve noktalardan polinom oluşturma',
  ozet: 'Seçili noktalara sağ tıklayıp polinom uydurmak; polinomu yazarak, sürgüyle çizmek ve incelemek.',
  kademeler: ['lise'],
  anahtarSozcukler: [
    'polinom', 'polinom çiz', 'polinom çizme', 'polinom oluştur', 'polinom uydur', 'noktalardan polinom',
    'noktalardan eğri', 'noktalardan geçen eğri', 'eğri uydurma', 'regresyon', 'doğrusal regresyon', 'en uygun doğru',
    'en uygun parabol', 'interpolasyon', 'derece', 'ikinci dereceden', 'kübik', 'üçüncü dereceden', 'parabol', 'R²',
    'R kare', 'belirtme katsayısı', 'noktalardan ayır', 'sürgülü polinom', 'kökler', 'uç değerler',
  ],
  bolumler: [
    {
      baslik: 'Noktalardan polinom (sağ tık)',
      adimlar: [
        'Nokta aracıyla polinomun geçmesini istediğiniz noktaları koyun (ya da var olan noktaları kullanın).',
        'Seç ve Taşı ile Shift (ya da Ctrl) basılı tutarak noktalara tek tek tıklayın ya da noktaların çevresinden kutu sürükleyin.',
        'Seçili noktalardan birine sağ tıklayın (dokunmatik tahtada basılı tutun).',
        '«Noktalara polinom uydur… (N nokta)»yı seçin; menüde «Polinomun derecesi» kutusu açılır. Önerilen derece nokta sayısının bir eksiğidir (en çok 3).',
        'Dereceyi yazıp «Uygula»ya basın. Polinom sıradaki adla (ör. g(x) = …) çizilir ve seçilir; ipucu satırında denklemi ve R² değeri yazar.',
      ],
      gorsel: {
        dosya: 'kesfet-polinom-sag-tik.webp',
        aciklama: 'Üç nokta seçiliyken sağ tık menüsünde polinom uydurma',
        cekim: 'Lise oturumu; A(-2; 1), B(0; -1), C(2; 3) noktaları; Seç ve Taşı ile Shift basılı A, B, C’yi seç; C’ye sağ tıkla; «Doğrusal fonksiyon uydur» ve «Noktalara polinom uydur… (3 nokta)» görünürken menüyü ve noktaları çek.',
      },
    },
    {
      baslik: 'Derece ve R²',
      maddeler: [
        'n nokta için derece n − 1 seçilirse polinom noktaların hepsinden tam geçer (3 noktadan karesel, 4 noktadan kübik); ileti «noktalardan tam geçiyor» der.',
        'Daha düşük bir derece seçilirse noktalara en yakın polinom (en küçük kareler regresyonu) çizilir.',
        'R² uyumun ölçüsüdür: 1’e yaklaştıkça polinom noktalara daha yakındır. 4 basamakla yazılır.',
        'Bir derece için en az derece + 1 nokta gerekir. Aynı x değerinde birden çok nokta varsa uydurulamaz; dereceyi düşürün.',
        '«Doğrusal fonksiyon uydur» derece sormadan en uygun doğruyu (doğrusal regresyon) çizer.',
      ],
      gorsel: {
        dosya: 'kesfet-polinom-sonuc.webp',
        aciklama: 'Uydurulan polinom ve ipucu satırında R²',
        cekim: 'Lise oturumu; A(-2; 1), B(0; -1), C(2; 3), D(4; 0) noktalarına sağ tıkla > «Noktalara polinom uydur…», derece 3; eğri ve alttaki «Uydurulan fonksiyon: … · R² = 1 (noktalardan tam geçiyor)» satırı görünürken çek.',
      },
    },
    {
      baslik: 'Polinom noktalara bağlıdır',
      metin:
        'Uydurulan polinom canlıdır: noktalardan birini sürükleyince eğri aynı dereceyle yeniden uydurulur. Eğriyi o anki hâliyle sabitlemek için grafiğe sağ tıklayıp «Noktalardan ayır»ı seçin; bundan sonra noktalar taşınınca eğri değişmez.',
    },
    {
      baslik: 'Polinomu yazarak çizme',
      maddeler: [
        'Fonksiyon penceresine ya da komut kutusuna: “f(x) = x^3 - 2x + 1”, “x^3 - 2x + 1 polinomunu çiz”.',
        'Noktalara yazarak uydurma: “A, B, C noktalarına 2. dereceden polinom uydur”, “A, B, C ve D noktalarına 3. dereceden polinom uydur”, “tüm noktalara 2. derece polinom uydur”, “seçili noktalara doğrusal regresyon uygula”.',
        'Derece yazılmazsa en çok 2 alınır ve ileti bunu söyler.',
      ],
    },
    {
      baslik: 'Sürgülü polinom',
      metin:
        '“sürgülü kübik polinom çiz” a·x³ + b·x² + c·x + d polinomunu a, b, c, d sürgüleriyle; “sürgülü karesel fonksiyon oluştur” a·x² + b·x + c’yi çizer. Katsayıları sürgülerle değiştirip grafiğin nasıl değiştiğini izleyin.',
    },
    {
      baslik: 'Polinomu inceleme',
      maddeler: [
        'Uç değerler: grafiğe sağ tık > «Uç değerleri işaretle» ya da “f’nin uç değerlerini işaretle”.',
        'Kökler: “f’nin köklerini bul” ya da Kesiştir aracı + «x ekseni».',
        'Nitel özellikler: sağ tık > «Nitel özellikleri göster»; “f artan mı”, “f birebir mi” gibi sorular.',
        'Grafik üzerinde nokta: “f üzerinde x = 2 olan P noktası oluştur”.',
        'Tanım aralığı: “f’nin tanım aralığını [-1; 3) yap”.',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Seçili noktalar (en az iki)',
      maddeler: [
        'Seçili N noktayı birleştir: Noktaları seçim sırasıyla doğru parçalarıyla birleştirir.',
        'Aralarındaki bağlantıları kaldır: Bu noktalar arasındaki doğru parçalarını siler.',
        'Doğrusal fonksiyon uydur: Derece sormadan en uygun doğruyu çizer.',
        'Noktalara polinom uydur… (N nokta): Derecesini sorar; noktalardan geçen ya da onlara en yakın polinomu çizer.',
      ],
    },
    {
      nesne: 'Noktalara uydurulmuş polinom',
      maddeler: [
        'Noktalardan ayır: Eğriyi sabitler; noktalar taşınınca artık değişmez.',
        'Fonksiyonu Düzenle: Formülü pencerede açar.',
        'Nitel özellikleri göster ve Uç değerleri işaretle.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'A, B, C noktalarına 2. dereceden polinom uydur' },
    { ornek: 'A, B, C ve D noktalarına 3. dereceden polinom uydur' },
    { ornek: 'A, B, C, D noktalarına en uygun karesel fonksiyonu uydur' },
    { ornek: 'ABCD noktalarından geçen kübik polinomu bul' },
    { ornek: 'tüm noktalara 2. derece polinom uydur' },
    { ornek: 'seçili noktalara doğrusal regresyon uygula', aciklama: 'Önce noktaları seçin.' },
    { ornek: 'x^3 - 2x + 1 polinomunu çiz' },
    { ornek: 'f(x) = x^3 - 3x' },
    { ornek: 'sürgülü kübik polinom çiz' },
    { ornek: 'sürgülü karesel fonksiyon oluştur' },
    { ornek: "f'nin uç değerlerini işaretle" },
    { ornek: "f'nin köklerini bul" },
    { ornek: "f'nin nitel özelliklerini göster" },
    { ornek: 'f üzerinde x = 2 olan P noktası oluştur' },
  ],
  ilgili: ['kesfet-fonksiyon-inceleme', 'kesfet-fonksiyon-yazimi', 'kesfet-secme-duzenleme', 'kesfet-yazarak-komut', 'arac-point'],
};

export const KESFET_FONKSIYON: readonly YardimKonusu[] = [
  fonksiyonYazimi, icIceFonksiyonlar, tanimAraligi, parametrikParcali, fonksiyonInceleme, polinom,
];
