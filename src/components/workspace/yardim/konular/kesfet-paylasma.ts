/**
 * Keşfet: Paylaşma, kaydetme ve indirme.
 *
 * Kaynaklar: adres eşitleyici (sinif/AdresEsitleyici.tsx: Çizim Stüdyosu öndeyken adres çubuğu çizimi taşır),
 * Dosya > Bağlantıyla paylaş (PaylasimModal.tsx, math/cizimPaylasimi.ts: 8 000 karakter uyarısı, 1 000 000 karakter
 * sınırı, 'z' / 'j' biçimleri ve kendi açıcımızla eski tarayıcıda açılış), açılış (sinif/PaylasimAcilisi.tsx: oturum
 * ekranı atlanır, Geri Al kendi çizime döner), Dosya menüsü ve dışa aktarma (WorkspaceMenuBar.tsx, utils/exportCanvas.ts:
 * PNG iki kat çözünürlük, SVG bağımsız vektör, PDF tek sayfa A4, Word .docx (her şekil ayrı Word şekli), yazdırma A4; dışa
 * aktarma 2D tuvali alır). A4 sayfa düzeni (components/workspace/a4Sayfa.ts; Görünüm > A4 Sayfa): taşan çizim komşu
 * sayfalara geçer, Word ve PDF tek belgede sayfa sayfa, PNG ve SVG sayfa başına bir dosya iner (kullanıcı, 2026-12-01).
 */
import type { YardimKonusu } from '../yardimTurleri';

const paylasma: YardimKonusu = {
  id: 'kesfet-paylasma',
  tur: 'kesfet',
  kategori: 'Paylaşma, kaydetme ve indirme',
  baslik: 'Çizimi bağlantıyla paylaşma',
  ozet: 'Adres çubuğundaki bağlantı çizimin kendisidir; kopyalanıp gönderilince açan kişi aynı çizimi görür.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: [
    'paylaş', 'paylaşma', 'paylaşım', 'bağlantı', 'link', 'url', 'adres', 'adres çubuğu', 'bağlantıyla paylaş',
    'linki kopyala', 'gönder', 'öğrenciye gönder', 'başka bilgisayar', 'whatsapp', 'e-posta', 'uzun bağlantı',
    'bağlantı açılmıyor', 'eski tarayıcı', 'akıllı tahta', 'giriş yapmadan',
  ],
  bolumler: [
    {
      baslik: 'Çizimini arkadaşına gönder',
      kademeler: ['ilkokul'],
      adimlar: [
        'Yukarıdaki Dosya menüsünü aç ve «Bağlantıyla paylaş»a dokun.',
        'Bağlantı kendiliğinden kopyalanır. Kopyalanmazsa «Kopyala» düğmesine dokun.',
        'Bağlantıyı öğretmenine ya da arkadaşına gönder. Bağlantıyı açan kişi senin çizimini görür.',
      ],
    },
    {
      baslik: 'Adres çubuğu çizimi taşır',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Çizim Stüdyosu öndeyken tarayıcının adres çubuğu çizimle birlikte güncellenir: her değişiklikten yarım saniye kadar sonra adres «…#/studyo/paylas/…» biçimini alır (ör. lise oturumunda «…#/studyo/paylas/lise/…»). Bu adresi kopyalayıp gönderdiğinizde bağlantıyı açan kişi aynı çizimi başka bir bilgisayarda görür; kullanıcı adı ya da şifre gerekmez. Sayfayı yenilediğinizde de çizim bu adresten geri gelir. Stüdyo küçültülünce, kapatılınca ya da öne başka bir uygulama gelince adres yeniden «#/studyo» olur.',
      gorsel: {
        dosya: 'kesfet-adres-cubugu.webp',
        aciklama: 'Adres çubuğunda çizimi taşıyan bağlantı',
        cekim: 'Lise oturumu; sahnede A(0; 0), B(4; 0), C(1; 3) üçgeni olsun; tarayıcı penceresinin üst kısmını, «#/studyo/paylas/lise/…» adresi ve stüdyonun menü çubuğu birlikte görünecek biçimde çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Dosya > Bağlantıyla paylaş',
      kademeler: ['ortaokul', 'lise'],
      adimlar: [
        'Dosya menüsünden «Bağlantıyla paylaş»ı seçin.',
        'Bağlantı hazırlanır ve panoya kopyalanır: «Bağlantı panoya kopyalandı» yazar.',
        'Pano izin vermediyse «Kopyala» düğmesine basın ya da bağlantı kutusunu seçip kopyalayın.',
        'Bağlantıyı bir iletiye, e-postaya ya da ders sayfasına yapıştırın.',
      ],
      metin:
        'Pencere, bağlantıyı açan kişinin stüdyoyu hangi oturumda ve hangi görünümde (2B ya da 3B) göreceğini söyler. Bağlantıda 2D nesneler, 3D cisimler, açık olan görünüm, yakınlaştırma ve kaydırma, ızgara ve stil ayarları bulunur.',
      gorsel: {
        dosya: 'kesfet-baglantiyla-paylas.webp',
        aciklama: 'Bağlantıyla paylaş penceresi',
        cekim: 'Lise oturumu; sahnede ABC üçgeni ve f(x) = x^2 - 4 olsun; Dosya > Bağlantıyla paylaş; «Bağlantı panoya kopyalandı» iletisi görünürken pencereyi çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Bağlantının içinde ne var?',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Paylaşım bağlantısı «…#/studyo/paylas/<kademe>/<çizim>» biçimindedir: <kademe> stüdyonun hangi oturumda açılacağını (ilkokul, ortaokul, lise) söyler, sondaki uzun kısım da sıkıştırılmış çizimin kendisidir. Çizim bir sunucuda saklanmaz; bağlantı onu taşır. Bu yüzden paylaştıktan sonra yaptığınız değişiklikler eski bağlantıda görünmez: değişiklikten sonra yeniden paylaşın.',
      maddeler: [
        'Bağlantıda olanlar: noktalar, şekiller, fonksiyonlar, sürgüler ve değerleri, sürgü bağları, yazılar ve formüller (genişlikleriyle), görseller, 3D cisimler.',
        'Görünüm de taşınır: yakınlaştırma ve kaydırma, ızgara, eksenler, ölçüler, stil ayarları ve açıksa A4 sayfa düzeni.',
        'Bağlantıyı açan herkes çizimi görebilir; kişisel bilgi taşımaz ama paylaşmak istemediğiniz bir şey eklemeyin.',
      ],
    },
    {
      baslik: 'Bağlantı açılınca',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Bağlantıyı açan kişi oturum ekranını görmez: stüdyo bağlantıdaki kademenin oturumunda (ör. lise) ve paylaşılan görünümde açılır.',
        'Açanın kendi çizimi silinmez: «Paylaşılan çizim açıldı. Kendi çiziminize Geri Al ile dönebilirsiniz.» yazar.',
        'Bağlantının bir kısmı kopyalanmadıysa «Paylaşılan çizim açılamadı» uyarısı çıkar ve açanın çizimi korunur. Bağlantının tamamını kopyaladığınızdan emin olun.',
      ],
    },
    {
      baslik: 'Uzun bağlantılar ve görseller',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Çizim büyüdükçe bağlantı uzar. Bağlantı 8 000 karakteri aşınca uyarı çıkar: bazı ileti uygulamaları uzun bağlantıları kesebilir; kesilen bağlantı açılmaz.',
        'Görseller bağlantıyı en çok uzatan şeydir: eklenen resim çizimin içinde taşınır (büyük fotoğraflar eklenirken küçültülür).',
        'Çizim bağlantıya sığmayacak kadar büyükse bağlantı verilmez; adres çubuğu da güncellenmez. Bu durumda Dosya > Kaydet ile .geoeba dosyası olarak paylaşın.',
      ],
      gorsel: {
        dosya: 'kesfet-uzun-baglanti-uyarisi.webp',
        aciklama: 'Uzun bağlantı uyarısı',
        cekim: 'Lise oturumu; Görsel Ekle ile büyük bir fotoğraf (en az 2 MB) ekle; Dosya > Bağlantıyla paylaş; sarı «Bağlantı çok uzun» uyarısı görünürken pencereyi çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Eski tarayıcılarda da açılır',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Bağlantı sıkıştırılmış olarak hazırlanır ve stüdyonun kendi açıcısıyla çözülür; bu yüzden akıllı tahtalardaki eski tarayıcılarda da açılır. Sıkıştırmayı bilmeyen eski bir tarayıcıda hazırlanan bağlantı daha uzun olur ama yine açılır.',
    },
  ],
  ilgili: ['kesfet-kaydetme-indirme', 'kesfet-gorsel', 'kesfet-baslarken'],
};

const kaydetmeIndirme: YardimKonusu = {
  id: 'kesfet-kaydetme-indirme',
  tur: 'kesfet',
  kategori: 'Paylaşma, kaydetme ve indirme',
  baslik: 'Kaydetme, indirme (PNG, SVG, PDF, Word), A4 sayfa ve paylaşma',
  ozet: 'Çizimi dosya olarak kaydetmek ve açmak; PNG, SVG, PDF ya da Word (.docx) olarak indirmek; A4 sayfa düzeniyle sayfalara bölmek; yazdırmak ve bağlantıyla paylaşmak.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: [
    'kaydet', 'kaydetme', 'farklı kaydet', 'dosya', 'proje', '.geoeba', 'aç', 'dosya aç', 'içe aktar', 'dışa aktar',
    'indir', 'indirme', 'png', 'png kaydet', 'resim olarak kaydet', 'görsel olarak kaydet', 'ekran görüntüsü', 'svg',
    'vektör', 'pdf', 'belge', 'yazdır', 'çıktı al', 'yazıcı', 'ctrl+s', 'ctrl+p', 'yeni', 'otomatik kayıt',
    'word', 'docx', 'word belgesi', 'word indir', 'docx indir', 'a4', 'a4 sayfa', 'sayfa düzeni', 'sayfalara böl',
    'çok sayfa', 'sayfa sonu', 'taşan', 'excel gibi', '1 birim 1 cm', 'santimetre', 'kenar boşluğu', 'sayfa yönü',
    'dikey sayfa', 'yatay sayfa', 'çözünürlük', 'paylaşım bağlantısı', 'url', 'a4e sığdır', 'sığdır', 'sütun', 'iki sütun',
    'çalışma kâğıdı', 'önizleme', 'baskı önizleme', 'renksiz', 'siyah beyaz', 'dolguları kaldır', 'dolgusuz', 'ızgarasız',
    'koordinat düzlemi olmadan', 'eksensiz', 'vektör pdf',
  ],
  bolumler: [
    {
      baslik: 'Kaydet ve aç',
      kademeler: ['ilkokul'],
      maddeler: [
        'Çizimin bu bilgisayarda kendiliğinden saklanır.',
        'Dosya > Kaydet çizimini bir dosya olarak indirir. Bu dosyayı Dosya > Aç ile yeniden açabilirsin.',
      ],
    },
    {
      baslik: 'Resim olarak indir ve yazdır',
      kademeler: ['ilkokul'],
      maddeler: [
        'Dosya > Görsel (PNG): Tuvalde gördüğün çizim resim olarak iner.',
        'Dosya > Word belgesi ya da Belge (PDF): Önce önizleme açılır ve tuvalde bir A4 kâğıdı belirir. Belge siyah–beyazdır; renkli istersen «Renksiz» kutusunu kapat. Izgarayı ekleyebilir, «Dolguları kaldır» ile şekillerin içini boş bırakabilirsin. Sonra «İndir»e dokun.',
        'Dosya > Yazdır: Çizimini kâğıda basar.',
        'Sol üstteki A4 düğmesi: Tuvalde bir kâğıt belirir. Kâğıdın içindekiler indirilir ve yazdırılır. Düğmeye yeniden dokununca kâğıt kapanır.',
        'Kâğıt açıkken üstte yazı araçları çıkar: T düğmesine dokun, sonra kâğıtta bir yere dokunup yaz. Yazını büyütebilir, kalın yapabilir, ortalayabilir, rengini değiştirebilirsin.',
      ],
    },
    {
      baslik: 'Kendiliğinden saklama',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Çizim bu tarayıcıda kendiliğinden saklanır; her kademe oturumunun kaydı ayrıdır. Bu kayıt yalnız bu bilgisayarda ve bu tarayıcıdadır: başka bir bilgisayara taşımak için dosya olarak kaydedin ya da bağlantıyla paylaşın.',
    },
    {
      baslik: 'Çalışmayı dosyaya kaydetme ve açma',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Dosya > Kaydet (Ctrl+S) ya da «Farklı Kaydet...»: çalışmanın adını yazın, dosya türünü seçin ve Kaydet’e basın. Dosyada 2D nesneler, 3D cisimler, görünüm ve stil ayarları bulunur.',
        'Çift tıklayınca açılan dosya (.html): dosyaya çift tıklayınca çizim tarayıcıda açılır. Başka öğretmenlere göndermeye uygundur.',
        'Çalışma dosyası (.geoeba): yalnız Çizim Stüdyosu’nda, Dosya > Aç ile açılır.',
        'Kaydedilen yeri seçtiyseniz sonraki Kaydet (Ctrl+S) aynı dosyaya yazar.',
        'Dosya > Aç... (Ctrl+O) ya da «İçe Aktar»: kaydettiğiniz dosyayı seçin; çizim tuvale yüklenir.',
        'Dosya bozuksa «Dosya açılamadı» uyarısı çıkar ve o anki çalışmanız korunur.',
        'Dosya > Yeni (Ctrl+N): boş bir çalışma açar. Kaydedilmemiş değişiklik varsa önce kaydetmek isteyip istemediğiniz sorulur; ayarlarınız korunur.',
      ],
      gorsel: {
        dosya: 'kesfet-dosya-menusu.webp',
        aciklama: 'Dosya menüsü: Kaydet, Aç, Bağlantıyla paylaş, Dışa Aktar ve Yazdır',
        cekim: 'Lise oturumu; sahnede bir üçgen olsun; Dosya menüsünü aç ve açıkken menünün çevresini kırparak çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Dışa aktarma: PNG, SVG, PDF, Word',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Görsel (PNG): tuvalin o anki görüntüsü ekran çözünürlüğünün iki katı netlikte «EBA-Matematik-Çizimi.png» olarak iner; sunuya, çalışma kâğıdına ya da EBA’ya eklenebilir. A4 sayfa düzeni açıkken her sayfa baskı çözünürlüğünde (uzun kenarı yaklaşık 3500 piksel, 300 dpi) ayrı bir dosyadır: «…-sayfa-1.png», «…-sayfa-2.png».',
        'Vektör (SVG): büyütülünce bozulmayan vektör çizim iner; tarayıcıda, Office’te ve çizim programlarında renkleriyle açılır. A4 düzeninde sayfa başına bir SVG iner.',
        'Belge (PDF): şekiller ve yazılar vektör olarak eklenir (resim olarak değil): büyütünce bulanıklaşmaz, yazılar seçilip aranabilir; Türkçe harfler gömülü yazı tipiyle basılır. A4 düzeni kapalıysa kendiliğinden açılır; her sayfa kâğıdın tamamına, ölçek korunarak basılır ve bütün sayfalar tek PDF’tedir. Gömülü yazı tipinde olmayan nadir simgeler (∠ gibi) küçük yüksek çözünürlüklü görüntü olarak konur.',
        'Word belgesi (.docx): her şekil, nokta, yazı ve eşitlik çentiği Word’de ayrı bir parçadır (Word 2010 ve sonrası): tıklanıp rengi ve kalınlığı değişir, silinir; yazının içine tıklanıp metni düzeltilir. Birbirine bağlı olanlar (üçgen, köşeleri, adları, ölçüleri, açıları, çentikleri) gruptur ve birlikte taşınır; ayırmak için gruba sağ tık > Gruplandır > Grubu Çöz. Izgara tek parça, eksenler sayılarıyla tek parçadır. Çizim kâğıttaki yerinde durur, boş yere yazı yazılabilir. Her A4 sayfa Word’de ayrı bir sayfadır.',
        'Word, PDF ve A4 sayfaları soru kâğıdı ölçüsündedir: çizgiler yaklaşık 1 punto, noktalar 1,4 mm, yazılar 10–11 punto; eksenlerin ucunda x ve y yazar, zemin beyazdır.',
        'A4 düzeni kapalıyken PNG ve SVG’de tuvalde ne görünüyorsa o iner: zemin rengi, ızgara, eksenler ve ölçüler dahil. Önce ev düğmesiyle ya da boş alana sağ tık > «Tüm Nesneleri Göster» ile çizimi ortalayın; ölçüler görünmesin istiyorsanız Sade Görünüm’e geçin.',
      ],
    },
    {
      baslik: 'Word ve PDF önizlemesi',
      kademeler: ['ortaokul', 'lise'],
      adimlar: [
        'Dosya > «Word belgesi» ya da «Belge (PDF)»yi seçin: indirmeden önce önizleme penceresi açılır. Görünüm, A4 düğmesine basılmış gibi kendiliğinden A4 sayfaya geçer: çizim sayfanın ortasında ve 1 birim = 1 cm ölçeğindedir; sığmazsa yatay sayfa seçilir ya da ölçek küçülür. Sol üstteki A4 düğmesine dokununca sayfa kapanır, tuval eski yerine döner. Penceredeki «Word» / «PDF» düğmesiyle biçim değiştirilir.',
        'Koordinat düzlemi: «Izgara» ve «Eksenler ve sayılar» kapalı gelir; belgede yalnız şekiller, yazılar ve ölçüler olur. İşaretleyince belge koordinat düzlemiyle hazırlanır.',
        'Renk: belge siyah–beyaz gelir. «Renksiz (siyah–beyaz)» bütün çizgi, nokta ve yazıları siyah yapar, soluk dolguları kaldırır (siyah–beyaz yazıcı ve fotokopi için); renkli belge için kutuyu kapatın. «Dolguları kaldır» çokgen, çember ve elipslerin içini boş bırakır, yalnız çizgileri kalır.',
        'Sayfalar küçük resim olarak görünür; seçenek değişince yeniden hazırlanır; her sayfa ayrı gösterilir.',
        '«Word olarak indir» ya da «PDF olarak indir»e basın. Seçenekler yalnız belgeye uygulanır: tuvaldeki ızgara, eksenler ve renkler değişmez.',
      ],
    },
    {
      baslik: 'Sayfada yazı araçları',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Sayfa görünümü açıkken tuvalin üstünde yazı araçları çıkar. T düğmesine, sonra kâğıtta yazının yerine dokunun; açılan pencerede yazın.',
        'Seçili yazı varsa araçlar onu değiştirir; yoksa bundan sonra eklenecek yazının biçimini belirler. Birden çok yazı birlikte seçilip değiştirilebilir.',
        'Boy puntodur ve kâğıttaki boydur: 12 punto yazı Word’de de 12 puntodur. K kalın, T eğik, A altı çizili yapar; renk düğmesi yazının rengini değiştirir.',
        'Hizalama, yazıyı Word’deki gibi sayfanın sol kenarına, ortasına ya da sağ kenarına götürür. Genişliği sağ kenarındaki tutamakla ayarlanmış yazı yerinde kalır; satırları kendi içinde hizalanır.',
        'Uzun yazı, sayfanın kenar çizgisine gelince alt satıra geçer. Word’de yazı tek metin kutusudur: tıklayıp düzenlenir.',
      ],
    },
    {
      baslik: 'A4 sayfa düzeni ve sayfalara bölme',
      kademeler: ['ortaokul', 'lise'],
      adimlar: [
        'Sol üstte, yinele düğmesinin yanındaki A4 düğmesine dokunun (ya da Görünüm > A4 Sayfa > «Dikey sayfa» / «Yatay sayfa»yı seçin): tuvalde A4 kâğıt belirir, dışı soluklaşır, içteki kesikli çizgi 1 cm baskı payıdır.',
        'Kâğıt çizimle birlikte kayar ve yakınlaşır: kâğıdın içinde ne varsa kâğıda o çıkar. Çizimi kâğıda göre yerleştirin.',
        'Sayfa açıkken ızgara kâğıtta nasılsa öyle çizilir: yakınlaşınca ya da uzaklaşınca karelerin kaç birim olduğu değişmez.',
        '«1 birim = 1 cm» seçilirse kâğıt 21 × 29,7 birim olur (yatayda 29,7 × 21): ızgaranın her karesi kâğıtta gerçek 1 cm’dir. Görünüm kâğıda odaklanır.',
        'Çizim kâğıttan taşarsa taşan bölüm, Excel’deki gibi komşu kâğıtlara geçer: kesikli çerçeveli yeni sayfalar ve köşelerinde «Sayfa 2», «Sayfa 3» yazar. Boş kalan ara sayfalar basılmaz; sıra soldan sağa, yukarıdan aşağıdır.',
        'Dosya > Word belgesi ya da Belge (PDF): önizleme açılır, bütün sayfalar tek belgede, sırayla iner. PNG ve SVG’de her sayfa ayrı bir dosyadır. Hazırlanırken «Sayfa 2 / 3 hazırlanıyor…» yazar.',
        'Kapatmak için A4 düğmesine yeniden dokunun: görünüm, sayfayı açmadan önceki yerine döner.',
      ],
      maddeler: [
        '«Sayfaya odaklan»: görünümü kâğıda ortalar. «Sayfayı ekrana yerleştir»: kâğıdı görünen alanın ortasına taşır (ölçek değişebilir).',
        'Yön değişince (dikeyden yataya ya da yataydan dikeye) kâğıdın ortası ve ölçeği korunur.',
        '«A4’e sığdır»: A4 düzeni açıkken şekilleri seçip birine sağ tıklayın (ya da boş alana sağ tıklayıp bütün şekiller için seçin). Şekiller çalışma kâğıdı gibi dizilir: hepsi yarım sayfaya sığıyorsa iki sütun, sığmıyorsa tek sütun; sayfa dolunca sonraki sayfaya geçilir. Şekillerin biçimi ve boyu değişmez, yalnız yerleri değişir; en büyük şekil sığmıyorsa sayfanın ölçeği büyür. Geri Al eski yerlerine döndürür.',
        'A4 düzeni dosyaya ve paylaşım bağlantısına da yazılır: bağlantıyı açan kişi aynı kâğıdı görür.',
      ],
    },
    {
      baslik: 'Yazdırma',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Dosya > Yazdır... (Ctrl+P) yalnız çizimi, menüler ve paneller olmadan yazıcıya gönderir. A4 düzeni kapalıyken çizim bir A4 sayfaya sığdırılır ve sayfa yönü çizimin biçimine göre seçilir; A4 düzeni açıkken her sayfa ayrı bir kâğıda, kenar boşluksuz basılır.',
    },
    {
      baslik: 'Bağlantıyla paylaşma',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Dosya > «Bağlantıyla paylaş» çizimi taşıyan bir bağlantı (URL) hazırlar ve panoya kopyalar: «…#/studyo/paylas/<kademe>/<çizim>». Bağlantıyı açan kişi aynı çizimi, aynı kademe oturumunda görür; dosya indirmesi gerekmez. Çizim büyüdükçe bağlantı uzar; görseller bağlantıyı en çok uzatandır. Ayrıntılar «Çizimi bağlantıyla paylaşma» konusundadır.',
    },
    {
      baslik: '2D tuvali dışa aktarın',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Dışa aktarma ve yazdırma 2D çizim düzlemini alır. 3D uzay etkinken «Dışa aktarılacak çizim alanı bulunamadı» uyarısı çıkar: önce 2D düğmesiyle (ya da yan yana düzende 2D tuvale tıklayarak) 2D’ye geçin.',
    },
    {
      baslik: 'Yazarak kaydedilmez',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Kaydetme, dışa aktarma ve yazdırma yazılı ya da sesli komutla yapılmaz; Dosya menüsünü ya da kısayolları kullanın. A4 sayfa düzeni ise yazarak da açılır ve ayarlanır (aşağıdaki örnekler).',
    },
  ],
  komutlar: [
    { ornek: 'A4 sayfa görünümünü aç', aciklama: 'Çizimi A4 kâğıdın ortasına alır (A4 düğmesi gibi).' },
    { ornek: 'sayfayı yatay yap' },
    { ornek: '1 birim 1 cm olsun', aciklama: 'Kâğıtta ızgaranın her karesi 1 cm olur.' },
    { ornek: 'A4 görünümünü kapat' },
  ],
  ilgili: ['kesfet-paylasma', 'kesfet-gorunum-ayarlar', 'kesfet-baslarken'],
};

export const KESFET_PAYLASMA: readonly YardimKonusu[] = [paylasma, kaydetmeIndirme];
