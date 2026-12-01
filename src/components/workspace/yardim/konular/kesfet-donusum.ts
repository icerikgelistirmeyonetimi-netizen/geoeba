/**
 * Keşfet: Dönüşümler; Sürgü ve animasyon.
 *
 * Kademe: ilkokulda Şekli Döndür (çeyrek / yarım / tam dönüş, derece yok), Yansıt (simetriğiyle tamamlama, dikey ya
 * da yatay simetri doğrusu) ve Simetri Keşfet (katlama sınaması) vardır; sürgü yoktur (ilkokulKipi.ts,
 * SimetriSinamaArayuzu.tsx, RotateGizmo.tsx). Ortaokulda Öteleme ve Yansıma vardır, Döndürme aracı yoktur (MAT.8.5).
 * Lisede Döndürme, Öteleme, Yansıma ve Simetri Keşfet vardır; büyütme / küçültme (homoteti) yazılı komutladır
 * (transforms/core.ts). Görüntüler aynaya, merkeze ya da vektöre bağlı kurulur (nesneyeGoreDonusum.ts).
 *
 * Sürgü: Sürgü aracı ve Ekle > Etkileşimli Sürgü (SliderDialog), Kaydırıcı Ayarları (SliderSettingsDialog), sağ tık
 * «Animasyonu Aç», «Animasyon hızı», «Animasyon yönü», «Sürgüye bağla», «İzi Göster (İz Bırak)» (Canvas.tsx). Oynatma
 * bütün kaydırıcılar içindir (useSliderPlayback).
 */
import type { YardimKonusu } from '../yardimTurleri';

const donusumler: YardimKonusu = {
  id: 'kesfet-donusumler',
  tur: 'kesfet',
  kategori: 'Dönüşümler',
  baslik: 'Dönüşümler ve simetri',
  ozet: 'Şekilleri ve görselleri kademenin dönüşüm araçlarıyla dönüştürmek; görüntüyü ve simetriyi incelemek.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: [
    'dönüşüm', 'dönüşümler', 'yansıma', 'yansıt', 'simetri', 'simetrik', 'simetriğini al', 'simetri doğrusu', 'ayna',
    'öteleme', 'ötele', 'vektör', 'döndür', 'döndürme', 'dönme', 'çeyrek dönüş', 'yarım dönüş', 'saat yönü', 'katla',
    'eksene göre yansıma', 'x ekseni', 'y ekseni', 'orijin', 'görüntü', 'büyüt', 'küçült', 'homoteti', 'benzerlik',
  ],
  bolumler: [
    {
      baslik: 'Şekli döndür',
      kademeler: ['ilkokul'],
      adimlar: [
        'Şekli Döndür aracını seç ve döndürmek istediğin şekle dokun.',
        'Şeklin altındaki düğmelerden yönü seç: «Saat yönünde» ya da «Saat yönünün tersine».',
        '«Çeyrek dönüş», «Yarım dönüş» ya da «Tam dönüş»e dokun. Şekil döner, biçimi ve büyüklüğü değişmez.',
        'Tutamacı sürükleyerek de döndürebilirsin; şekil en yakın çeyrek dönüşe oturur.',
      ],
      gorsel: {
        dosya: 'kesfet-ilkokul-dondur.webp',
        aciklama: 'Şekli Döndür: yön ve dönüş düğmeleri',
        cekim: 'İlkokul oturumu; Çokgen aracıyla L biçimli altıgen çiz; Şekli Döndür aracını seç ve şekle dokun; yön ve dönüş düğmeleri görünürken şekli ve düğmeleri çek.',
        kademeler: ['ilkokul'],
      },
    },
    {
      baslik: 'Simetriğiyle tamamla',
      kademeler: ['ilkokul'],
      adimlar: [
        'Yansıt aracını seç ve şekle dokun.',
        'Simetri doğrusu şeklin yanına çizilir, şeklin simetriği doğrunun öbür yanına konur.',
        'Üstteki düğmelerle «Dikey simetri doğrusu» ya da «Yatay simetri doğrusu»nu seç.',
        'Kareli zeminde iki yarının aynı karelere oturduğunu gör.',
      ],
      gorsel: {
        dosya: 'kesfet-ilkokul-yansit.webp',
        aciklama: 'Yansıt: şekil ve dikey simetri doğrusuyla simetriği',
        cekim: 'İlkokul oturumu; kareli zeminde Çokgen aracıyla bir bayrak biçimi çiz; Yansıt aracıyla şekle dokun, «Dikey simetri doğrusu»nu seç; şekil, doğru ve simetriği görünürken çek.',
        kademeler: ['ilkokul'],
      },
    },
    {
      baslik: 'Simetri doğrusunu bul',
      kademeler: ['ilkokul'],
      adimlar: [
        'Simetri Keşfet aracını seç ve şekle dokun.',
        'Simetri doğrusu olabileceğini düşündüğün çizginin iki ucuna dokun.',
        '«Katla»ya bas: iki yarı örtüşürse bu bir simetri doğrusudur.',
        '«Yeni doğru» ile başka bir çizgi dene. «Bulunan» kaç simetri doğrusu bulduğunu gösterir; «Hepsini göster» hepsini çizer.',
      ],
    },
    {
      baslik: 'Yansıma',
      kademeler: ['ortaokul', 'lise'],
      adimlar: [
        'Yansıma aracını (Shift+R) seçin.',
        'Önce yansıtılacak nesneye tıklayın: nokta, doğru parçası, doğru, ışın, çokgen, çember, yay, açı ya da görsel.',
        'Sonra aynaya tıklayın: bir doğru, doğru parçası, ışın ya da nokta. Ya da üstteki çubuktan «x ekseni», «y ekseni», «y = x», «y = −x» ya da «Orijin»i seçin.',
        'Görüntü A′B′C′ gibi üslü adlarla çizilir.',
      ],
      gorsel: {
        dosya: 'kesfet-yansima.webp',
        aciklama: 'Yansıma: üstteki eksen düğmeleri ve görüntü',
        cekim: 'Ortaokul oturumu; A(1; 1), B(4; 1), C(1; 3) üçgeni; Yansıma aracıyla üçgene tıkla, üstteki çubuktan «y ekseni»ni seç; üçgen, görüntüsü ve üstteki çubuk görünürken çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Çembere göre yansıma',
      kademeler: ['lise'],
      metin:
        'Çokgen bir çembere göre de yansıtılabilir (evirtim): önce çokgene, sonra çembere tıklayın. Diğer nesneler için ayna olarak bir doğru ya da nokta seçin.',
    },
    {
      baslik: 'Öteleme',
      kademeler: ['ortaokul', 'lise'],
      adimlar: [
        'Öteleme aracını (Shift+V) seçin ve ötelenecek şekle tıklayın.',
        'Vektörün başlangıç noktasına, sonra bitiş noktasına tıklayın (var olan noktalara ya da boş yere).',
        'Ya da vektör olacak bir doğru parçasına veya ışına tıklayın: şekil, başlangıcından bitişine doğru ötelenir.',
      ],
      gorsel: {
        dosya: 'kesfet-oteleme.webp',
        aciklama: 'Öteleme: şekil, vektör ve görüntü',
        cekim: 'Ortaokul oturumu; A(0; 0), B(2; 0), C(0; 2) üçgeni ve D(1; -3), E(5; -1) noktaları; Öteleme aracıyla üçgene, sonra D ve E’ye tıkla; üçgen, vektör ve görüntü görünürken çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Döndürme',
      kademeler: ['lise'],
      adimlar: [
        'Döndürme aracını (R) seçin ve şekle tıklayın: çokgen, doğru parçası, yay, daire dilimi ya da görsel.',
        'Döndürme merkezi (kırmızı nokta) şeklin merkezindedir. Merkezi sürükleyin ya da bir noktaya tıklayın; merkeze çift tıklayınca yeniden şeklin merkezine döner.',
        'Tutamacı çevirin (Shift ile 15° adımlarla), hazır derecelere (30°, 45°, 60°, 90°, 120°, 135°, 180°, 270°) tıklayın ya da «Açı yaz» ile açıyı girin.',
        'Pozitif açı saat yönünün tersine, negatif açı (ör. −30) saat yönünde döndürür. Döndürme aracı şeklin kendisini döndürür.',
      ],
      gorsel: {
        dosya: 'kesfet-dondurme.webp',
        aciklama: 'Döndürme paleti: merkez, tutamaç, hazır dereceler ve Açı yaz',
        cekim: 'Lise oturumu; A(0; 0), B(3; 0), C(0; 2) üçgeni; Döndürme aracıyla üçgene tıkla; palet (merkez, tutamaç, hazır dereceler, «Açı yaz») görünürken üçgenin çevresini çek.',
        kademeler: ['lise'],
      },
    },
    {
      baslik: 'Sürgüyle adım adım döndürme',
      kademeler: ['lise'],
      metin:
        '«Açı yaz» kutusuna sayı yerine bir sürgü adı yazın (ör. α). Şeklin sürgüye bağlı döndürülmüş bir kopyası çizilir; sürgü yoksa 0 ile 360 arasında açılır. Sürgüyü kaydırınca ya da sağ tıklayıp «Animasyonu Aç»ı seçince kopya adım adım döner. Bu yol çokgen, doğru parçası, yay ve daire diliminde kullanılır.',
    },
    {
      baslik: 'Görüntüler canlıdır',
      kademeler: ['ortaokul'],
      metin:
        'Yansıma ve öteleme görüntüleri aynaya ya da vektöre bağlı kurulur: ayna doğrusu, ayna noktası ya da vektörün uçları sürüklenince görüntü de değişir; kaynak şeklin köşeleri oynatılınca görüntü onu izler. Yazarak verilen yansıtma ve öteleme de aynı bağlı görüntüyü kurar.',
    },
    {
      baslik: 'Görüntüler canlıdır',
      kademeler: ['lise'],
      metin:
        'Yansıma ve öteleme görüntüleri aynaya ya da vektöre bağlı kurulur: ayna doğrusu, ayna noktası ya da vektörün uçları sürüklenince görüntü de değişir; kaynak şeklin köşeleri oynatılınca görüntü onu izler. Yazarak verilen dönüşümler de (yansıt, ötele, döndür, büyüt) görüntüyü aynaya, merkeze ya da vektöre bağlı kurar.',
    },
    {
      baslik: 'Noktayı hızlı yansıtma',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Bir nokta seçiliyken Bağlamlar sekmesinde «Orijine Göre Simetriğini Ekle», «X Eksenine Göre Yansıt» ve «Y Eksenine Göre Yansıt» düğmeleri vardır.',
    },
    {
      baslik: 'Büyütme ve küçültme (homoteti)',
      kademeler: ['lise'],
      metin:
        'Merkezli büyütme ve küçültme yazarak yapılır: “ABC’yi A merkezli 2 kat büyüt”, “ABC’yi O merkezli 1/2 oranında küçült”, “ABC üçgenine k = 3 homotetisi uygula”. Oran yerine sürgü adı yazarsanız (“ABC üçgenini O merkezli k oranında büyüt”) k sürgüsü açılır; k 1’den büyükken büyütür, 0 ile 1 arasında küçültür, eksi değerde görüntüyü merkezin öbür yanına geçirir.',
    },
  ],
  komutlar: [
    { ornek: 'ABC üçgenini x eksenine göre yansıt', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC üçgeninin y eksenine göre simetriğini çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: "ABC'nin O noktasına göre simetriğini çiz", kademeler: ['ortaokul', 'lise'] },
    { ornek: 'A noktasının y eksenine göre simetriğini al', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC üçgenini y = x doğrusuna göre yansıt', kademeler: ['lise'] },
    { ornek: "ABC'yi (3, 2) vektörüyle ötele", kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC üçgenini AB vektörü kadar ötele', kademeler: ['ortaokul', 'lise'] },
    { ornek: "ABC'yi 3 birim sağa 2 birim yukarı ötele", kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC üçgenini A etrafında 90 derece döndür', kademeler: ['lise'] },
    { ornek: "ABC'yi orijin etrafında 180° döndür", kademeler: ['lise'] },
    { ornek: "ABC'yi A merkezli 2 kat büyüt", kademeler: ['lise'] },
    { ornek: "ABC'yi O merkezli 1/2 oranında küçült", kademeler: ['lise'] },
  ],
  ilgili: ['kesfet-surgu-animasyon', 'kesfet-gorsel', 'arac-reflect', 'arac-translate', 'arac-rotate', 'arac-symmetry'],
};

const surguAnimasyon: YardimKonusu = {
  id: 'kesfet-surgu-animasyon',
  tur: 'kesfet',
  kategori: 'Sürgü ve animasyon',
  baslik: 'Sürgü, animasyon ve iz bırakma',
  ozet: 'Sürgü (kaydırıcı) oluşturmak, nesnelerin ölçülerini sürgüye bağlamak, animasyonu açmak ve iz bırakmak.',
  kademeler: ['ortaokul', 'lise'],
  anahtarSozcukler: [
    'sürgü', 'kaydırıcı', 'slider', 'parametre', 'sürgü oluştur', 'sürgüye bağla', 'animasyon', 'animasyonu aç', 'oynat',
    'durdur', 'canlandır', 'hız', 'yön', 'salınan', 'artan', 'azalan', 'iz', 'iz bırak', 'izi göster', 'izleri temizle',
    'adım adım', 'sürgülü üçgen', 'sürgülü dönüşüm', 'kaydırıcı ayarları', 'girdi kutusu',
  ],
  bolumler: [
    {
      baslik: 'Sürgü oluşturma',
      adimlar: [
        'Sürgü aracını (S) seçin ya da Ekle > «Etkileşimli Sürgü»ye basın; «Parametre Kaydırıcısı Ekle» penceresi açılır.',
        'Türü seçin: Sayı, Açı ya da Tam Sayı.',
        '«Değişken Adı (Harf)», «Minimum Değer», «Maksimum Değer», «Adım (Step)» ve «Başlangıç Değeri»ni yazın.',
        'İsterseniz «Canlandırma Hızı» ve «Canlandırma Türü»nü (Salınan, Artan, Azalan, Artan (Bir Kere)) seçin, sonra «Kaydırıcıyı Ekle»ye basın.',
      ],
      gorsel: {
        dosya: 'kesfet-surgu-penceresi.webp',
        aciklama: 'Parametre Kaydırıcısı Ekle penceresi',
        cekim: 'Lise oturumu; Ekle > Etkileşimli Sürgü; pencerenin tamamını çek.',
      },
    },
    {
      baslik: 'Sürgü başka yollarla da açılır',
      maddeler: [
        'Fonksiyon ifadesindeki her harf (a, b, m, n …) kendiliğinden sürgü olur.',
        'Cebir girdisine ya da komut kutusuna “a = 2” yazmak a sürgüsünü oluşturur.',
        'Yazarak: “a kaydırıcısı oluştur”, “0 ile 10 arasında adımı 0,5 olan b kaydırıcısı ekle”.',
      ],
    },
    {
      baslik: 'Sürgüyü kullanma',
      maddeler: [
        'Tutamacı sürükleyerek değeri değiştirin; sürgüye bağlı her şey canlı değişir.',
        'Sürgüyü yerinden sürükleyerek taşıyabilirsiniz; üzerine gelince yanında ayarlar ve oynat düğmeleri belirir.',
        'Ayarlar düğmesi «Kaydırıcı Ayarları»nı açar: Genel sekmesinde Başlangıç, Bitiş, Adım ve Mevcut değer ile sürgünün bağlanacağı Nesne ve Özellik; Konum sekmesinde sürgünün yeri ayarlanır. Nesneler sekmesinde kaydırıcının adına tıklamak da bu pencereyi açar; değerine tıklayınca değer yerinde yazılır.',
      ],
    },
    {
      baslik: 'Animasyon',
      maddeler: [
        'Sürgüye sağ tıklayıp «Animasyonu Aç»ı seçin ya da sürgünün yanındaki oynat düğmesine basın. Animasyon açıkken tuvaldeki sürgüler kendi hız ve yönleriyle oynar; aynı maddeyle (Animasyonu Durdur) durur.',
        '«Animasyon hızı»: 0,25×, 0,5×, 1×, 2×, 4× (1× ile bir tur 8 saniyedir).',
        '«Animasyon yönü»: Salınan (artar ve azalır), Artan, Azalan, Artan (bir kez).',
        'Bir şeklin üzerine konan noktaya sağ tıklayıp «Animasyonu Aç»ı seçerseniz nokta şeklin üzerinde dolaşır.',
        'Yazarak: “a’yı oynat”, “animasyonu durdur”, “a kaydırıcısının hızını 2 yap”, “k’nın animasyon yönünü azalan yap”.',
      ],
      gorsel: {
        dosya: 'kesfet-surgu-sag-tik.webp',
        aciklama: 'Sürgünün sağ tık menüsü: animasyon, hız ve yön',
        cekim: 'Lise oturumu; “f(x) = a*x^2” yaz; a sürgüsüne sağ tıkla, «Animasyon yönü» alt menüsünü aç; menü ve sürgü görünürken çek.',
      },
    },
    {
      baslik: 'Nesnenin ölçüsünü sürgüye bağlama',
      metin:
        'Bir doğru parçasına, açıya, çokgene, çembere, yaya ya da daire dilimine sağ tıklayıp «Sürgüye bağla»nın altından bir ölçü seçin (ör. Uzunluk, Açı ölçüsü (°), AB kenar uzunluğu, Yarıçap, Merkez açısı (°); düzgün çokgende Kenar sayısı). Ölçünün şimdiki değeriyle yeni bir sürgü konur ve ona bağlanır: sürgüyü kaydırınca nesne değişir. Var olan bir sürgüye bağlamak için Kaydırıcı Ayarları’nı kullanın.',
      gorsel: {
        dosya: 'kesfet-surguye-bagla.webp',
        aciklama: 'Çokgene sağ tık: Sürgüye bağla alt menüsü',
        cekim: 'Ortaokul oturumu; Düzgün Çokgen ile düzgün altıgen çiz; çokgene sağ tıkla, «Sürgüye bağla» alt menüsünü aç; menü ve şekil görünürken çek.',
      },
    },
    {
      baslik: 'Açıyı sürgüyle canlandırma',
      metin:
        'Bir açıya sağ tıklayıp «Canlandır (Sürgüye Bağla)…»yı seçin ve sürgünün adını yazın (ör. α). Açı sürgüye bağlanır; sürgüyle ya da animasyonla açı açılıp kapanır.',
    },
    {
      baslik: 'İz bırakma',
      maddeler: [
        'Noktaya, doğru parçasına, doğruya, ışına, çembere, çokgene, yaya, daire dilimine ya da fonksiyon grafiğine sağ tıklayıp «İzi Göster (İz Bırak)»ı seçin: nesne hareket ettikçe geçtiği yerler tuvalde kalır.',
        'İz sürgüyle, animasyonla ya da sürükleyerek oluşur; «İzi Gizle (İz Açık)» izi durdurur.',
        '«Bu Nesnenin İzini Temizle», «Tüm İzleri Temizle» (boş alana sağ tık menüsünde de vardır) ya da bir iz çizgisine sağ tık > «… noktasının izini sil».',
        'Yazarak: “A noktasının izini aç”, “izleri temizle”.',
      ],
      gorsel: {
        dosya: 'kesfet-iz-birakma.webp',
        aciklama: 'Çember üzerinde dolaşan noktanın izi',
        cekim: 'Lise oturumu; merkezi O(0; 0), yarıçapı 3 çember ve üzerinde P noktası; P’ye sağ tıkla > «İzi Göster», sonra «Animasyonu Aç»; yarım tur dönünce iz ve nokta görünürken çek.',
      },
    },
    {
      baslik: 'Sürgülü şekiller ve dönüşümler',
      maddeler: [
        'Sürgülü şekiller: “kenarları a, b ve c olan sürgülü üçgen çiz”, “sürgülü dik üçgen çiz”, “sürgülü paralelkenar çiz”, “sürgülü kare çiz”. Sürgüleri değiştirdikçe şekil yeniden kurulur; kenar ve açılar canlı ölçülür.',
        'Sürgülü öteleme: “ABC’yi (a; b) vektörüyle ötele”, “ABC üçgenini a birim sağa b birim yukarı ötele”.',
        'Canlı bağıntı yazısı: “ABC üçgeninde Pisagor bağıntısını canlı göster”; köşeler ya da sürgüler değiştikçe yazı güncellenir.',
      ],
    },
    {
      baslik: 'Sürgülü dönüşümler ve şablonlar',
      kademeler: ['lise'],
      maddeler: [
        'Döndürme: “ABC üçgenini A etrafında α kadar döndür”. Büyütme: “ABC üçgenini O merkezli k oranında büyüt”.',
        'Sürgülü fonksiyon şablonları: “sürgülü parabol oluştur”, “sürgülü sinüs fonksiyonu çiz”, “sürgülü kübik polinom çiz”; Fonksiyon penceresinin Hızlı Şablonları da (ax² + bx + c, a·sin(bx + c) + d) sürgü açar.',
        'Tanım aralığının ya da parametrik eğrinin sınırına sürgü adı yazmak grafiği adım adım çizer.',
        'Kosinüs ve sinüs teoremini canlı gösterme: “kosinüs teoremini canlı göster”.',
      ],
    },
    {
      baslik: 'Girdi Kutusu',
      kademeler: ['lise'],
      metin:
        'Girdi Kutusu aracıyla önce bir sürgü ya da fonksiyon seçin, sonra kutunun yerine tıklayın. Kutuya değer ya da ifade yazıp Enter’a basınca sürgü (ya da fonksiyon) değişir. Yazarak: “a için girdi kutusu ekle”.',
    },
  ],
  sagTik: [
    {
      nesne: 'Sürgü',
      maddeler: [
        'Animasyonu Aç / Animasyonu Durdur: Sürgüleri oynatır ya da durdurur.',
        'Animasyon hızı: 0,25× ile 4× arasında seçilir.',
        'Animasyon yönü: Salınan, Artan, Azalan ya da Artan (bir kez).',
      ],
    },
    {
      nesne: 'Doğru parçası, açı, çokgen, çember, yay, daire dilimi',
      maddeler: [
        'Sürgüye bağla: Seçtiğiniz ölçü için yeni bir sürgü açar ve bağlar.',
        'İzi Göster (İz Bırak): Nesne hareket ettikçe izini bırakır.',
      ],
    },
    {
      nesne: 'Açı',
      maddeler: [
        'Canlandır (Sürgüye Bağla)…: Açıyı adını yazdığınız sürgüye bağlar.',
        'Animasyonu Aç (α), Sürgü Değişkenini Değiştir (α)…, Sürgü Bağlantısını Kaldır: Sürgüye bağlı açıda görünür.',
      ],
    },
    {
      nesne: 'Şeklin üzerindeki nokta',
      maddeler: [
        'Animasyonu Aç / Animasyonu Durdur: Noktayı şeklin üzerinde dolaştırır.',
        'İzi Göster (İz Bırak): Noktanın geçtiği yolu çizer.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'a kaydırıcısı oluştur' },
    { ornek: '0 ile 10 arasında adımı 0,5 olan b kaydırıcısı ekle' },
    { ornek: 'k = 3' },
    { ornek: "a'yı oynat" },
    { ornek: 'animasyonu durdur' },
    { ornek: 'a kaydırıcısının hızını 2 yap' },
    { ornek: 'a kaydırıcısını salınan yap' },
    { ornek: 'A noktasının izini aç' },
    { ornek: 'izleri temizle' },
    { ornek: 'kenarları a, b ve c olan sürgülü üçgen çiz' },
    { ornek: 'sürgülü paralelkenar çiz' },
    { ornek: "ABC'yi (a; b) vektörüyle ötele" },
    { ornek: 'ABC üçgeninde Pisagor bağıntısını canlı göster' },
    { ornek: 'ABC üçgenini A etrafında α kadar döndür', kademeler: ['lise'] },
    { ornek: 'ABC üçgenini O merkezli k oranında büyüt', kademeler: ['lise'] },
    { ornek: 'sürgülü parabol oluştur', kademeler: ['lise'] },
    { ornek: 'a için girdi kutusu ekle', kademeler: ['lise'] },
  ],
  ilgili: ['kesfet-donusumler', 'kesfet-fonksiyon-yazimi', 'kesfet-tanim-araligi', 'kesfet-3b', 'arac-slider'],
};

export const KESFET_DONUSUM: readonly YardimKonusu[] = [donusumler, surguAnimasyon];
