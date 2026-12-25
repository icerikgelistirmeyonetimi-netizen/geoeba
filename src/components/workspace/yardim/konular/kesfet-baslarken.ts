/**
 * Keşfet: Başlarken, Çizim ve düzenleme, Görünüm ve ayarlar, Klavye kısayolları.
 *
 * Her cümle bugünkü arayüzden okunmuştur: oturum ekranı (OturumEkrani, Masaustu "Düzeyi değiştir"), menü çubuğu
 * (WorkspaceMenuBar), sol panel sekmeleri (Toolbar), tuval düğmeleri (Canvas), araç çubuğunun yeri (aracCubuguKonumu),
 * görünüm düzenleri (gorunumDuzenleri), Çalışma Alanı Ayarları ve StylePanel. Kademe kuralları kademeDuzeyleri.ts ve
 * ilkokulKipi.ts'tedir: ilkokulda eksen, koordinat, kısayol harfi ve Cebir düzeni yoktur.
 */
import type { YardimBolumu, YardimKonusu } from '../yardimTurleri';
import { TOOL_SHORTCUTS } from '../../toolShortcuts';
import { gruplariSuz, type KademeId } from '../../kademeDuzeyleri';
import { TREE_TOOL_GROUPS } from '../../treeToolDefinitions';
import type { ToolMode } from '@/types/workspace';

const baslarken: YardimKonusu = {
  id: 'kesfet-baslarken',
  tur: 'kesfet',
  kategori: 'Başlarken',
  baslik: 'Çizim Stüdyosu’na giriş',
  ozet: 'Kademe oturumunu açmak, stüdyonun bölümlerini tanımak, tuvalde gezinmek ve yardım almak.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: [
    'başlarken', 'giriş', 'nasıl başlarım', 'oturum', 'oturum aç', 'oturumu değiştir', 'düzeyi değiştir', 'düzey', 'kademe', 'kademe seçimi',
    'ilkokul', 'ortaokul', 'lise', 'çizim stüdyosu', 'ekran', 'menü', 'araç paneli', 'yakınlaştır', 'uzaklaştır',
    'ana görünüm', 'ev düğmesi', 'kaydır', 'el aracı', 'yardım', 'keşfet', 'kullanım kılavuzu',
  ],
  bolumler: [
    {
      baslik: 'Oturumunu seç',
      kademeler: ['ilkokul'],
      adimlar: [
        'Açılış ekranı bitince üç kart görürsün: İlkokul, Ortaokul ve Lise. Açılışı beklemek istemezsen «Atla»ya dokun.',
        'İlkokul kartına dokun.',
        'Masaüstü açılır ve Çizim Stüdyosu kendiliğinden gelir. Artık çizmeye başlayabilirsin.',
      ],
      gorsel: {
        dosya: 'kesfet-oturum-secimi.webp',
        aciklama: 'Oturum ekranında İlkokul, Ortaokul ve Lise kartları',
        cekim: '#/studyo adresini aç, açılışta «Atla»ya bas; oturum ekranında İlkokul, Ortaokul ve Lise kartları görünürken (hiçbirine basmadan) tam ekran görüntü al.',
      },
    },
    {
      baslik: 'Kademe oturumu',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Çizim Stüdyosu bir kademe oturumunda çalışır. Oturum, araç panelinde yalnız o kademenin matematik programındaki araçları gösterir; menüler, şablonlar ve yazarak komut önerileri de buna göre süzülür.',
      adimlar: [
        'Açılış ekranında «Atla»ya basabilir ya da açılışın bitmesini bekleyebilirsiniz.',
        'Oturum ekranında düzeyinizin kartına basın (ör. «Lise»).',
        'Masaüstü belirir ve Çizim Stüdyosu kendiliğinden açılır. Araç panelinin başındaki rozet hangi kademenin araçlarının gösterildiğini söyler (ör. «Lise araçları»).',
        'Başka bir düzeye geçmek için görev çubuğunun solundaki EBA (Başlat) düğmesine, sonra «Düzeyi değiştir»e basın.',
      ],
      gorsel: {
        dosya: 'kesfet-oturum-rozeti.webp',
        aciklama: 'Araç panelinin başında kademe rozeti',
        cekim: 'Lise oturumu aç; Çizim Stüdyosu açıkken sol paneldeki Araçlar sekmesinin üst kısmını, «Lise araçları» rozeti ve ilk iki araç grubu görünecek biçimde kırparak çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Her oturumun kendi çizimi var',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Çiziminiz bu tarayıcıda kendiliğinden saklanır; sayfayı yenileyince ya da stüdyoyu yeniden açınca kaldığınız yerden devam edersiniz. İlkokul, ortaokul ve lise oturumlarının çizimleri birbirinden ayrıdır. Başka bir bilgisayara taşımak için çizimi dosya olarak kaydedin ya da bağlantıyla paylaşın.',
    },
    {
      baslik: 'Çizimin kaybolmaz',
      kademeler: ['ilkokul'],
      metin: 'Çizdiklerin bu bilgisayarda saklanır. Sayfayı kapatıp yeniden açınca çizimin yerinde durur.',
    },
    {
      baslik: 'Ekranı tanı',
      kademeler: ['ilkokul'],
      maddeler: [
        'Soldaki panelde araçlar var: Nokta, Çember, Çokgen, Düzgün Çokgen, ölçme araçları, Şekli Döndür, Yansıt, Kesir Göster, Görsel Ekle, Yazı Ekle…',
        'Ortadaki geniş alan tuvaldir. Şekillerini oraya çizersin.',
        'Bir araç seçince tuvalin altındaki çubuk ne yapacağını söyler.',
        'Tuvalin sol üstündeki kıvrık oklu düğme geri alır: yanlış bir şey yaptıysan ona dokun.',
        'Sağ alttaki ev düğmesi tuvali ilk hâline getirir. Artı ve eksi düğmeleri yakınlaştırır ve uzaklaştırır.',
      ],
      gorsel: {
        dosya: 'kesfet-ilkokul-ekran.webp',
        aciklama: 'İlkokul oturumunda Çizim Stüdyosu',
        cekim: 'İlkokul oturumu aç; kareli zeminde bir kare (Kare aracı, kenar 4) ve bir çember çiz; Nokta aracı seçili olsun (alttaki yönerge çubuğu görünsün). Stüdyo penceresinin tamamını çek.',
        kademeler: ['ilkokul'],
      },
    },
    {
      baslik: 'Stüdyonun bölümleri',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Menü çubuğu: Dosya, Düzenle, Görünüm, Araçlar, Ekle, Ayarlar ve Yardım.',
        'Sol panelin sekmeleri: Araçlar (gruplar hâlinde çizim, ölçme, inşa ve dönüşüm araçları), Nesneler (tuvaldeki bütün nesneler, adları ve değerleri), Bağlamlar (seçili nesneye özel işlemler, renk, kilit, görünürlük), Görünümler (2B, 3B, Cebir ve yan yana düzenler) ve Ara (araç ve komut arama).',
        'Tuvalin sol üstü: Seç ve Taşı, Görünümü Kaydır (El), Geri Al ve Yinele düğmeleri.',
        'Tuvalin sağ üstü: 2B ve 3B düğmeleri. Sahnede 3B cisim varsa yanlarında «3B cisimler» düğmesi cisimlerin üstten görünümünü açıp kapatır.',
        'Tuvalin altı: seçili aracın yönerge çubuğu. Araç seçilir seçilmez ilk tıklamadan önce ne yapılacağını yazar.',
        'Tuvalin sağ altı: Ana görünüm (ev), Yakınlaştır ve Uzaklaştır düğmeleri; hemen solunda «Yazarak komut ver» (klavye) ve mikrofon düğmeleri.',
      ],
      gorsel: {
        dosya: 'kesfet-studyo-bolumleri.webp',
        aciklama: 'Menü çubuğu, sol panel, tuval düğmeleri ve komut düğmeleri',
        cekim: 'Lise oturumu; 2B Düzlem; sahnede ABC üçgeni (A(0, 0), B(4, 0), C(1, 3)) ve f(x) = x^2 - 2 olsun; Doğru Parçası aracı seçili (yönerge çubuğu görünsün). Stüdyo penceresinin tamamını çek; menü çubuğu, sol paneldeki beş sekme, tuvalin dört köşesindeki düğmeler görünsün.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Araç çubuğu solda ya da üstte',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Görünüm menüsünde «Araç Çubuğu» başlığının altından «Solda» ya da «Üstte»yi seçin; aynı seçim sol paneldeki Görünümler sekmesinde de vardır. Üstteyken her araç grubu tek düğmedir, dokununca grubun araçları açılır; Nesneler, Bağlamlar, Görünümler ve Ara çubuğun sağ ucundadır. Seçim yapmadıysanız Cebir paneli olan düzenlerde çubuk üstte, diğerlerinde solda durur. Seçim bu tarayıcıda hatırlanır. 3B araç paneli her zaman soldadır.',
      gorsel: {
        dosya: 'kesfet-arac-cubugu-ustte.webp',
        aciklama: 'Araç çubuğu üstteyken grup düğmeleri',
        cekim: 'Lise oturumu; Görünüm > Araç Çubuğu > Üstte; «Temel Çizim» grubunun düğmesine bas, açılan araç listesi görünürken tuvalin üst yarısını çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Paletlerim: kendi araç paletiniz',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Araç çubuğunda ya da Görünüm menüsünde «Paletlerim»e basın; palet tuvalin altında açılır. İlk kez «Palet oluştur»a basın.',
        '«Araç ekle» düğmesiyle istediğiniz araçları palete ekleyin. Araç listesindeki bir aracın yanındaki + düğmesi de ekler; aracı fareyle palete sürükleyebilirsiniz.',
        '«Düzenle»ye basınca araçları sürükleyip yerini değiştirir, × ile çıkarırsınız; palete ad verebilir ya da paleti silebilirsiniz.',
        'Birden çok paletiniz olabilir: paletin adına basıp seçin. Paletler bu tarayıcıda saklanır.',
      ],
    },
    {
      baslik: 'Kendi paletini yap',
      kademeler: ['ilkokul'],
      metin:
        'Soldaki «Paletlerim»e, sonra «Palet oluştur»a dokun. Sevdiğin araçları seç; hepsi tuvalin altında yan yana durur. «Düzenle»ye dokununca araçların yerini değiştirebilir ya da çıkarabilirsin.',
    },
    {
      baslik: 'Tuvalde gezinme',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Fare tekerleği imlecin çevresinde yakınlaştırır ve uzaklaştırır; sağ alttaki + ve − düğmeleri de aynı işi yapar.',
        'Görünümü Kaydır (El) aracıyla tuvali sürükleyin; araç, sol üstte Seç ve Taşı’nın yanındadır (kısayol Shift+N).',
        'Sağ alttaki ev düğmesi (Ana görünüm) koordinat düzlemini başlangıç konumuna döndürür. Görünüm > «Görünümü Sıfırla (Yakınlaştır)» da aynı işi yapar.',
        'Boş bir yere sağ tıklayıp «Tüm Nesneleri Göster»i seçerseniz bütün çizim ekrana sığdırılır.',
      ],
    },
    {
      baslik: 'Tuvalde gezin',
      kademeler: ['ilkokul'],
      maddeler: [
        'Artı düğmesi yakınlaştırır, eksi düğmesi uzaklaştırır.',
        'El düğmesiyle tuvali sürükleyip kaydırabilirsin.',
        'Ev düğmesi her şeyi ilk hâline getirir.',
      ],
    },
    {
      baslik: 'Araç seçince ne olur?',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Bir araç seçildiğinde tuvalin altındaki yönerge çubuğu ilk tıklamadan önce ne yapılacağını yazar ve tıkladıkça ilerlemeyi gösterir (ör. «1/2 seçildi»). Yarım kalan bir işlemi çubuktaki «Temizle» düğmesiyle ya da Esc tuşuyla iptal edersiniz. Bir şekli çizerken var olan bir noktaya tıklarsanız şekil o noktaya bağlanır; boş yere tıklarsanız yeni nokta oluşur.',
    },
    {
      baslik: 'Yardım nerede?',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Yardım menüsünde Kullanım Kılavuzu, Klavye Kısayolları ve Keşfet vardır.',
        'Keşfet’te konuları kategorilere göre gezebilir ya da ne yapmak istediğinizi yazarak arayabilirsiniz.',
        'Araç panelinde her aracın satırında, kısayol harfinin yanında yuvarlak bir soru işareti düğmesi vardır (seçili araçta hep, öbürlerinde üzerine gelince görünür): basınca o aracın yardımı tuvalin sağında açılır. Yardım yalnız bulunduğunuz kademenin araçlarını ve özelliklerini anlatır.',
        'Komut kutusuna “yardım” ya da “neler yapabilirsin?” yazarsanız yazarak verilebilecek komutların başlıkları ve örnekleri listelenir.',
      ],
    },
    {
      baslik: 'Keşfet’te arama örnekleri',
      kademeler: ['ortaokul'],
      metin: 'Arama kutusuna örneğin «doğrusal fonksiyon», «bağlantıyla paylaş», «png kaydet», «uzunluk ölç» ya da «yazarak komut» yazın.',
    },
    {
      baslik: 'Keşfet’te arama örnekleri',
      kademeler: ['lise'],
      metin: 'Arama kutusuna örneğin «polinom çizme», «tanım aralığı», «iç içe fonksiyon», «bağlantıyla paylaş», «png kaydet» ya da «yazarak komut» yazın.',
    },
    {
      baslik: 'Yardım nerede?',
      kademeler: ['ilkokul'],
      metin:
        'Yukarıdaki Yardım menüsünde Keşfet’i aç. Merak ettiğin şeyi yaz, örneğin «kare çizme» ya da «kesir». Bir aracı seçtiğinde satırındaki soru işaretine dokunursan o aracın yardımı açılır.',
    },
  ],
  ilgili: ['kesfet-secme-duzenleme', 'kesfet-gorunum-ayarlar', 'kesfet-yazarak-komut', 'kesfet-kaydetme-indirme', 'kesfet-paylasma'],
};

const secmeDuzenleme: YardimKonusu = {
  id: 'kesfet-secme-duzenleme',
  tur: 'kesfet',
  kategori: 'Çizim ve düzenleme',
  baslik: 'Seçme, taşıma, silme ve geri alma',
  ozet: 'Nesneleri seçip sürüklemek, kopyalamak, silmek ve yapılan işlemi geri almak.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: [
    'seç', 'seçme', 'taşı', 'taşıma', 'sürükle', 'sil', 'silme', 'silgi', 'geri al', 'yinele', 'ctrl+z', 'kopyala',
    'yapıştır', 'çoğalt', 'klonla', 'tümünü seç', 'kutuyla seçim', 'çoklu seçim', 'shift', 'kilitle', 'kilit çöz',
    'noktaları birleştir', 'nesneler', 'bağlamlar', 'gizle', 'göster', 'renk', 'temizle', 'yeni çalışma',
    'yeniden adlandır', 'adını değiştir', 'f2', 'nesne ayarları', 'dişli', 'koordinat değiştir', 'nesne listesi',
  ],
  bolumler: [
    {
      baslik: 'Seç ve taşı',
      kademeler: ['ilkokul'],
      maddeler: [
        'Seç ve Taşı aracını seç (tuvalin sol üstündeki ok).',
        'Bir şekle dokunup sürükle: şekil birlikte kayar.',
        'Bir köşeyi sürüklersen şeklin biçimi değişir.',
      ],
    },
    {
      baslik: 'Seçme ve taşıma',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Seç ve Taşı (V) ile bir nesneye tıklayın; sürüklerseniz nesne, bir noktayı sürüklerseniz ona bağlı bütün şekiller birlikte değişir.',
        'Shift ya da Ctrl basılıyken tıkladığınız nesneler seçime eklenir; seçili bir nesneye yeniden tıklamak onu seçimden çıkarır.',
        'Boş bir yerden sürükleyerek kutu çizin: kutunun içinde kalan noktalar ve şekiller seçilir (Shift ya da Ctrl ile başlarsanız seçime eklenir).',
        'Düzenle > Tümünü Seç (Ctrl+A) her şeyi seçer.',
        'Ok tuşları seçili nesneleri bir ızgara aralığı kaydırır; Shift ile beş kat, Alt ile onda bir kadar hassas taşır.',
        'Etiketleri (nokta adları, ölçü yazıları) de sürükleyerek yerlerini değiştirebilirsiniz.',
      ],
      gorsel: {
        dosya: 'kesfet-kutuyla-secim.webp',
        aciklama: 'Seç ve Taşı ile kutuyla seçim',
        cekim: 'Lise oturumu; A(0, 0), B(4, 0), C(1, 3) üçgeni ve D(6, 1) noktası olsun; Seç ve Taşı ile ABC’nin çevresinden kutu sürükle, fare bırakılmadan (kutu ve seçilen nesne sayısı görünürken) tuvali çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Geri al',
      kademeler: ['ilkokul'],
      metin: 'Yanlış bir şey yaptıysan tuvalin sol üstündeki geri al düğmesine dokun ya da Ctrl ve Z tuşlarına birlikte bas. Geri aldığını yeniden yapmak için yanındaki yinele düğmesine dokun.',
    },
    {
      baslik: 'Geri alma ve yineleme',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Geri Al: Ctrl+Z, tuvalin sol üstündeki düğme ya da Düzenle > Geri Al.',
        'Yinele: Ctrl+Y (ya da Ctrl+Shift+Z), sol üstteki düğme ya da Düzenle > Yinele.',
        'Yazarak da yapılır: “geri al”, “2 adım geri al”, “yinele”.',
        'Bağlantıyla açılan bir çizimden sonra Geri Al, kendi çiziminize döner.',
      ],
    },
    {
      baslik: 'Silme',
      kademeler: ['ilkokul'],
      maddeler: [
        'Sil aracını seç ve silmek istediğin şekle dokun.',
        'Ya da şekle sağ tıkla (tahtada parmağını basılı tut) ve «Sil»i seç.',
        'Yanlış sildiysen geri al düğmesine dokun.',
      ],
    },
    {
      baslik: 'Silme',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Sil aracıyla (Shift+S) nesneye tıklayın, ya da seçip Del / Backspace tuşuna basın.',
        'Sağ tık > «Sil» tıklanan nesneyi siler; nesne çoklu seçimin içindeyse menü «Seçili N nesneyi sil» der.',
        'Bir şekli silince yalnız ona ait, başka şeklin kullanmadığı noktalar da gider. Noktalar kalsın istiyorsanız sağ tık > «Yalnızca şekli sil (noktalar kalsın)».',
        'Bir noktayı silmek, o noktaya bağlı şekilleri de siler.',
        'Nesneler sekmesindeki çöp kutusu tek nesneyi, «Tümünü Sil» bütün nesneleri siler. Dosya > Yeni boş bir çalışma açar; kaydedilmemiş değişiklik varsa önce kaydetmek isteyip istemediğiniz sorulur.',
      ],
    },
    {
      baslik: 'Kopyalama ve yapıştırma',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Seçili nesneleri Ctrl+C ile kopyalayıp Ctrl+V ile yapıştırın (Düzenle menüsünde Kes, Kopyala, Yapıştır da vardır).',
        'Sağ tık > «Kopyala», sonra tuvalde boş bir yere sağ tık > «Yapıştır»: kopya tıkladığınız yere konur.',
        'Bağlamlar sekmesindeki «Nesneyi Çoğalt (Klonla)» seçili nesnenin bir kopyasını ekler.',
      ],
    },
    {
      baslik: 'Nesneler ve Bağlamlar sekmeleri',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Nesneler sekmesi tuvaldeki her nesneyi adı ve değeriyle listeler. Arama kutusuna ad ya da tür yazın (ör. «A», «çember»); göz düğmesi gizler ya da gösterir, çöp kutusu siler.',
        'Nota, fonksiyona ya da sürgüye ait satırda ada (ya da formüle) tıklamak veya satıra çift tıklamak kendi düzenleyicisini açar: not düzenleyici, Fonksiyonu Düzenle penceresi ya da Sürgü Ayarları.',
        'Öteki nesnelerde ada tıklamak (ya da satıra çift tıklamak) adı yerinde değiştirir: yeni adı yazıp Enter’a basın, Esc vazgeçer.',
        'Satırdaki değere tıklayınca değer yerinde düzenlenir: serbest noktanın koordinatları (x; y), çemberin yarıçapı, doğru parçasının uzunluğu, açının ölçüsü, sürgünün değeri.',
        'Dişli düğmesi «Nesne Ayarları» penceresini açar: renk, çizgi kalınlığı ve biçimi, dolgu, nokta ya da yazı boyutu, ölçüler ve görünürlük.',
        'Klavyeyle: ↑ ve ↓ satırlar arasında gezer, Enter düzenleyiciyi (yoksa ayarları) açar, F2 adı değiştirir, Delete siler.',
        'Bağlamlar sekmesi seçili nesnenin ölçülerini, rengini, kilidini ve ona özel işlemleri gösterir (ör. doğru parçasında «Orta Noktayı Bul & Ekle», çokgende «Ağırlık Merkezini (G) Ekle»).',
        'Gizlenen nesne silinmez; Nesneler sekmesinden ya da boş alana sağ tık > «Tüm Nesneleri Göster» ile yeniden bulunur.',
      ],
      gorsel: {
        dosya: 'kesfet-nesneler-paneli.webp',
        aciklama: 'Nesneler sekmesi: ad, değer, dişli ve çöp düğmeleri',
        cekim: 'Lise oturumu; A(0, 0), B(4, 0), C(1, 3) üçgeni, yarıçapı 2 olan bir çember, f(x) = x^2 - 4 ve a sürgüsü olsun; Nesneler sekmesini aç, A noktasının değerine tıklayıp (x; y) kutuları açıkken paneli çek.',
      },
    },
    {
      baslik: 'Noktayı bir çizgiye kilitleme ve noktaları birleştirme',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Bir doğrunun, doğru parçasının ya da çemberin üzerine bırakılan noktaya sağ tıklayıp «Kilitle»yi seçerseniz nokta artık o çizginin üzerinde kayar; «Kilit çöz» onu serbest bırakır. Üst üste gelen iki nokta, sağ tık menüsündeki “A ve B noktalarını birleştir” maddesiyle tek noktaya indirilir.',
    },
  ],
  sagTik: [
    {
      nesne: 'Her nesne',
      kademeler: ['ilkokul'],
      maddeler: ['Kopyala: Şekli kopyalar.', 'Yapıştır: Kopyaladığını sağ tıkladığın yere koyar.', 'Sil: Şekli siler.'],
    },
    {
      nesne: 'Her nesne',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Kopyala: Nesneyi (çoklu seçimdeyse bütün seçimi) panoya alır.',
        'Yapıştır: Panodaki nesneleri sağ tıklanan yere koyar.',
        'Taşı (V): Başka bir araç seçiliyken nesneyi seçer ve Seç ve Taşı’ya geçer.',
        'Sil: Nesneyi siler; çoklu seçimde «Seçili N nesneyi sil» olur.',
        'Yalnızca şekli sil (noktalar kalsın): Şekil gider, köşe noktaları tuvalde kalır.',
      ],
    },
    {
      nesne: 'Nokta',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Kilitle: Çizginin ya da çemberin üzerindeki noktayı ona bağlar.',
        'Kilit çöz: Kilitli noktayı serbest bırakır.',
        'A ve B noktalarını birleştir: Üst üste gelen iki noktayı tek noktaya indirir.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'geri al', aciklama: 'Son işlemi geri alır.' },
    { ornek: 'yinele', aciklama: 'Geri alınan işlemi yeniden yapar.', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'tümünü seç', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'A noktasını sil', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'son çizileni sil', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC üçgenini kopyala', kademeler: ['ortaokul', 'lise'] },
    { ornek: "A'yı (3, 4)'e taşı", aciklama: 'Noktayı yazılan konuma taşır.', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC üçgenini kırmızı yap', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'C noktasını AB doğrusuna kilitle', kademeler: ['ortaokul', 'lise'] },
  ],
  ilgili: ['kesfet-baslarken', 'kesfet-yazarak-komut', 'arac-select', 'arac-delete'],
};

const gorunumAyarlar: YardimKonusu = {
  id: 'kesfet-gorunum-ayarlar',
  tur: 'kesfet',
  kategori: 'Görünüm ve ayarlar',
  baslik: 'Görünüm düzenleri, ızgara ve ayarlar',
  ozet: 'Çalışma alanının düzenini, zemini, yazı ve nokta boyutlarını, temayı ve ayrıntı düzeyini değiştirmek.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: [
    'görünüm', 'ayarlar', 'çalışma alanı ayarları', 'ızgara', 'kareli', 'noktalı', 'izometrik', 'zemin', 'arka plan',
    'arkaplan rengi', 'tema', 'koyu tema', 'açık tema', 'yazı boyutu', 'nokta boyutu', 'çizgi kalınlığı', 'etiket kutusu',
    'etiket kutularını kaldır', 'dolgu', 'siyah beyaz', 'sade görünüm', 'ayrıntılı görünüm', '2B + 3B', 'yan yana',
    'düzen', 'ızgaraya sıçra', 'yakalama', 'varsayılana sıfırla', 'eksenleri gizle', 'koordinatları gizle',
  ],
  bolumler: [
    {
      baslik: 'Görünüm düzenleri',
      kademeler: ['ilkokul'],
      metin: 'Görünüm menüsünden üç düzenden birini seç: 2B Düzlem (yalnız çizim), 3B Uzay (katı cisimler) ya da 2B + 3B (ikisi yan yana).',
    },
    {
      baslik: 'Görünüm düzenleri',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Görünüm menüsündeki «Çalışma Alanı Düzenleri» ya da sol paneldeki Görünümler sekmesi yedi düzen sunar: 2B Düzlem, 3B Uzay, 2B + 3B, Cebir, 2B + Cebir, 3B + Cebir ve 2B + 3B + Cebir. Cebir panelinin «Girdi» kutusuna f(x) = x² + 1, A = (3, 4) ya da x² + y² = 25 gibi ifadeler ve yazılı komutlar yazılabilir. Yan yana düzenlerde araç paneli tıkladığınız tuvale (2B ya da 3B) göre kendiliğinden değişir.',
      gorsel: {
        dosya: 'kesfet-gorunum-duzenleri.webp',
        aciklama: 'Görünüm menüsünde çalışma alanı düzenleri ve araç çubuğu seçimi',
        cekim: 'Lise oturumu; 2B + Cebir düzeni açık, sahnede f(x) = x^2 - 4 olsun; Görünüm menüsünü aç ve menü açıkken pencerenin üst yarısını çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Zemin ve ızgara',
      kademeler: ['ilkokul'],
      maddeler: [
        'Tuvalde boş bir yere sağ tıkla (tahtada basılı tut) ve «Izgarayı Göster»den kareli, noktalı ya da izometrik zemini seç.',
        'Kareli zeminde her kare 1 birimdir; noktalar karelerin köşelerine oturur.',
        'Ayarlar menüsündeki «Hızlı Arkaplan» renkleriyle zeminin rengini değiştirebilirsin.',
      ],
    },
    {
      baslik: 'Izgara, eksenler ve yakalama',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Boş alana sağ tık: «Eksenleri Göster», «Izgarayı Göster» (Izgara yok, Kareli, Noktalı, İzometrik), «Izgaraya Sıçra», «Eş Uzunluk ve Açıları İşaretle», «Ayrıntılı Görünüm» / «Sade Görünüm», «Tüm İzleri Temizle», «Tüm Nesneleri Göster», «Ayarlar».',
        'Ayarlar > Hızlı Düzlem Ayarları: Izgara Çizgileri, Koordinat Eksenleri (x, y), Nokta Koordinatları, Bölge İsimleri (1-4), Izgaraya Sıçra.',
        'Çalışma Alanı Ayarları > Görünüm & Düzlem: Nokta Yakalama Modu (Otomatik, Izgaraya Sıçra, Izgaraya Sabitli, Kapalı), ızgara biçimi, Izgara aralığı (Otomatik, 0,5, 1, 2, 5 ya da «Özel aralık»), Izgara saydamlığı, Siyah–Beyaz Mod ve Eşit Uzunlukları İşaretle.',
        'Sade Görünüm koordinatları ve ölçümleri gizler; Ayrıntılı Görünüm geri getirir.',
      ],
      gorsel: {
        dosya: 'kesfet-bos-alan-menusu.webp',
        aciklama: 'Boş alana sağ tıklayınca açılan menü',
        cekim: 'Lise oturumu; sahnede bir üçgen olsun; tuvalde boş bir yere sağ tıkla, «Izgarayı Göster» alt menüsünü de aç; menünün çevresini kırparak çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Çalışma Alanı Ayarları',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Ayarlar > «Çalışma Alanı Ayarları...» üç sekmelidir. Stil & Arkaplan: arka plan rengi (özel renk de seçilir), Dik Açı Sembol Stili (Yay + Nokta, Kare Köşe, Dolu Yay, L-Köşe), Çizgi Kalınlığı, Nokta (Pivot) Boyutu, Yazı Boyutları, Ölçü Yazımı ve Sadeleştirme (Etiket kutularını kaldır, Dolgu rengini kaldır, Nokta koordinatlarını kaldır). Görünüm & Düzlem: yakalama ve ızgara ayarları. Genel & Sistem: arayüz teması ve sayı standartları (ondalık ayırıcı virgül, uzunluk birimi br, açı birimi derece). «Varsayılana Sıfırla» iki basışla bütün ayarları ilk hâline döndürür; çizim silinmez.',
      gorsel: {
        dosya: 'kesfet-calisma-alani-ayarlari.webp',
        aciklama: 'Çalışma Alanı Ayarları, Stil & Arkaplan sekmesi',
        cekim: 'Lise oturumu; Ayarlar > Çalışma Alanı Ayarları...; Stil & Arkaplan sekmesi açık; pencerenin tamamını çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Yazı ve nokta boyutları, etiket kutuları',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Yazı Boyutları: «Tüm yazılar (orantılı)» bütün yazıları birlikte büyütür; «Ayrıntılı boyutlandırma» altında nokta adları, ölçüm kutuları ve eksen sayıları ayrı ayrı ayarlanır.',
        '«Uzaklaşınca yazılar en az» ayarı tuval uzaklaştırılınca yazıların ne kadar küçülebileceğini sınırlar.',
        'Ölçü yazıları varsayılan olarak kutusuz, düz metindir. «Etiket kutularını kaldır» işaretini kaldırırsanız arka plan kutuları geri gelir.',
        'Yazarak da ayarlanır: “yazıları büyüt”, “noktaları küçült”, “çizgileri kalınlaştır”, “etiket kutularını göster”.',
      ],
    },
    {
      baslik: 'Tema',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Açık ya da koyu tema Ayarlar menüsündeki «Tema» satırından, Çalışma Alanı Ayarları > Genel & Sistem’den ya da masaüstü görev çubuğunun sağ köşesindeki düğmeden değiştirilir. Tuvalin zemin rengi temadan ayrıdır; açık bir zeminde yazılar koyu, koyu zeminde açık çizilir.',
    },
    {
      baslik: 'Açık ya da koyu ekran',
      kademeler: ['ilkokul'],
      metin: 'Ekranı açık ya da koyu yapmak için Ayarlar menüsündeki «Tema» satırına dokun.',
    },
  ],
  komutlar: [
    { ornek: 'ızgarayı gizle' },
    { ornek: 'yakınlaştır' },
    { ornek: 'çizimi ekrana sığdır', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'eksenleri gizle', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'sade görünüme geç', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'yazıları büyüt', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'görünümü sıfırla', kademeler: ['ortaokul', 'lise'] },
  ],
  ilgili: ['kesfet-baslarken', 'kesfet-olcme', 'kesfet-klavye-kisayollari', 'kesfet-3b'],
};

/* ---------------------------------------------------------------- klavye kısayolları (kademenin panelinden üretilir) */

/** Kademenin panelindeki araçların kısayolları: "N: Nokta" (panel adlarıyla; ikinci görünüm satırları bir kez) */
export function kademeAracKisayollari(kademe: KademeId): string[] {
  const gorulen = new Set<string>();
  const satirlar: string[] = [];
  for (const grup of gruplariSuz(TREE_TOOL_GROUPS, kademe)) {
    for (const arac of grup.tools) {
      const kisayol = TOOL_SHORTCUTS[arac.id as ToolMode];
      if (!kisayol || gorulen.has(arac.id)) continue;
      gorulen.add(arac.id);
      satirlar.push(`${kisayol}: ${arac.name}`);
    }
  }
  return satirlar;
}

const aracKisayolBolumu = (kademe: KademeId): YardimBolumu => ({
  baslik: 'Araç kısayolları',
  kademeler: [kademe],
  metin:
    kademe === 'ortaokul'
      ? 'Ortaokulda yalnız araç panelindeki araçların kısayolları çalışır. Harfi, tuval seçiliyken (bir yazı kutusunda değilken) basın; «Shift+» ile yazılanlarda Shift tuşu da basılı olmalıdır:'
      : 'Harfi, tuval seçiliyken (bir yazı kutusunda değilken) basın; «Shift+» ile yazılanlarda Shift tuşu da basılı olmalıdır:',
  maddeler: kademeAracKisayollari(kademe),
});

const kisayollar: YardimKonusu = {
  id: 'kesfet-klavye-kisayollari',
  tur: 'kesfet',
  kategori: 'Görünüm ve ayarlar',
  baslik: 'Klavye kısayolları',
  ozet: 'Dosya, düzenleme ve araç seçimi için tuş birleşimleri.',
  kademeler: ['ortaokul', 'lise'],
  anahtarSozcukler: [
    'kısayol', 'klavye', 'tuş', 'ctrl', 'shift', 'esc', 'delete', 'ctrl+z', 'ctrl+s', 'ctrl+k', 'ctrl+p', 'ok tuşları',
    'hızlı', 'harf', 'araç kısayolu',
  ],
  bolumler: [
    {
      baslik: 'Genel kısayollar',
      maddeler: [
        'Ctrl+Z: Geri al · Ctrl+Y ya da Ctrl+Shift+Z: Yinele',
        'Ctrl+S: Çalışmayı kaydet · Ctrl+O: Proje aç · Ctrl+N: Yeni çalışma · Ctrl+P: Çizimi yazdır',
        'Ctrl+C / Ctrl+X / Ctrl+V: Kopyala / Kes / Yapıştır (panoda resim varsa Ctrl+V onu görsel olarak ekler)',
        'Ctrl+A: Tümünü seç · Del ya da Backspace: Seçiliyi sil',
        'Esc: Yarım kalan işlemi iptal et',
        'Ok tuşları: Seçili nesneleri bir ızgara aralığı kaydır (Shift ile beş kat, Alt ile onda bir)',
        'Ctrl+K: Yazarak komut kutusunu aç / kapat',
        'Shift+N: Görünümü kaydır (El aracı)',
      ],
    },
    aracKisayolBolumu('ortaokul'),
    aracKisayolBolumu('lise'),
    {
      baslik: 'Kısayol listesini görmek',
      metin: 'Yardım > Klavye Kısayolları ya da Ayarlar > Kısayollar... bulunduğunuz kademede çalışan bütün kısayolları gösterir. Araç adlarının yanındaki harf de o aracın kısayoludur.',
    },
  ],
  ilgili: ['kesfet-baslarken', 'kesfet-secme-duzenleme', 'kesfet-yazarak-komut'],
};

export const KESFET_BASLARKEN: readonly YardimKonusu[] = [baslarken, secmeDuzenleme, gorunumAyarlar, kisayollar];
