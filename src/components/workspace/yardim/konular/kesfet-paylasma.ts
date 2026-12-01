/**
 * Keşfet: Paylaşma, kaydetme ve indirme.
 *
 * Kaynaklar: adres eşitleyici (sinif/AdresEsitleyici.tsx: Çizim Stüdyosu öndeyken adres çubuğu çizimi taşır),
 * Dosya > Bağlantıyla paylaş (PaylasimModal.tsx, math/cizimPaylasimi.ts: 8 000 karakter uyarısı, 1 000 000 karakter
 * sınırı, 'z' / 'j' biçimleri ve kendi açıcımızla eski tarayıcıda açılış), açılış (sinif/PaylasimAcilisi.tsx: oturum
 * ekranı atlanır, Geri Al kendi çizime döner), Dosya menüsü ve dışa aktarma (WorkspaceMenuBar.tsx, utils/exportCanvas.ts:
 * PNG iki kat çözünürlük, SVG bağımsız vektör, PDF tek sayfa A4, yazdırma A4; dışa aktarma 2D tuvali alır).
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
  baslik: 'Kaydetme, açma, indirme ve yazdırma',
  ozet: 'Çizimi .geoeba dosyası olarak kaydetmek ve açmak; PNG, SVG ya da PDF olarak indirmek; yazdırmak.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: [
    'kaydet', 'kaydetme', 'farklı kaydet', 'dosya', 'proje', '.geoeba', 'aç', 'dosya aç', 'içe aktar', 'dışa aktar',
    'indir', 'indirme', 'png', 'png kaydet', 'resim olarak kaydet', 'görsel olarak kaydet', 'ekran görüntüsü', 'svg',
    'vektör', 'pdf', 'belge', 'yazdır', 'çıktı al', 'yazıcı', 'ctrl+s', 'ctrl+p', 'yeni', 'otomatik kayıt',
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
        'Dosya > Yazdır: Çizimini kâğıda basar.',
      ],
    },
    {
      baslik: 'Kendiliğinden saklama',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Çizim bu tarayıcıda kendiliğinden saklanır; her kademe oturumunun kaydı ayrıdır. Bu kayıt yalnız bu bilgisayarda ve bu tarayıcıdadır: başka bir bilgisayara taşımak için dosya olarak kaydedin ya da bağlantıyla paylaşın.',
    },
    {
      baslik: 'Proje dosyası (.geoeba)',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Dosya > Kaydet (Ctrl+S) ya da «Farklı Kaydet...»: çizim «geoeba-proje-YYYY-AA-GG.geoeba» adıyla indirilir. Dosyada 2D nesneler, 3D cisimler, görünüm ve stil ayarları bulunur.',
        'Dosya > Aç... (Ctrl+O) ya da «İçe Aktar»: .geoeba (ya da .json) dosyasını seçin; çizim tuvale yüklenir.',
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
      baslik: 'Dışa aktarma: PNG, SVG, PDF',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Görsel (PNG): tuvalin o anki görüntüsü ekran çözünürlüğünün iki katı netlikte «EBA-Matematik-Çizimi.png» olarak iner; sunuya, çalışma kâğıdına ya da EBA’ya eklenebilir.',
        'Vektör (SVG): büyütülünce bozulmayan vektör çizim iner; tarayıcıda, Office’te ve çizim programlarında renkleriyle açılır.',
        'Belge (PDF): çizim, başında «EBA Matematik Çizimi» başlığıyla tek sayfalık A4 belgeye sığdırılır; sayfa yatay ya da dikey kendiliğinden seçilir.',
        'İndirilen görüntü tuvalde ne görünüyorsa odur: zemin rengi, ızgara, eksenler ve ölçüler dahil. Önce ev düğmesiyle ya da boş alana sağ tık > «Tüm Nesneleri Göster» ile çizimi ortalayın; ölçüler görünmesin istiyorsanız Sade Görünüm’e geçin.',
      ],
    },
    {
      baslik: 'Yazdırma',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Dosya > Yazdır... (Ctrl+P) yalnız çizimi, menüler ve paneller olmadan A4 sayfaya sığdırarak yazıcıya gönderir; sayfa yönü çizimin biçimine göre seçilir.',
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
        'Kaydetme, dışa aktarma ve yazdırma yazılı ya da sesli komutla yapılmaz; Dosya menüsünü ya da kısayolları kullanın.',
    },
  ],
  ilgili: ['kesfet-paylasma', 'kesfet-gorunum-ayarlar', 'kesfet-baslarken'],
};

export const KESFET_PAYLASMA: readonly YardimKonusu[] = [paylasma, kaydetmeIndirme];
