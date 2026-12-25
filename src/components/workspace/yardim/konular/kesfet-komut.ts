/**
 * Keşfet: Yazarak ve sesle komut.
 *
 * Kaynaklar: CommandAssistant.tsx (tuvalin sağ altındaki klavye ve mikrofon düğmeleri, Ctrl+K, mikrofon kapatılana
 * kadar açık, «Söyleyince hemen uygula», yarım cümlede 2,5 s bekleme), CommandPanel.tsx (Enter uygular, Shift+Enter yeni
 * satır, boş kutuda ↑ son komut, öneriler, «Komut örnekleri» ve «Örneklerde ara», başarısızlıkta en çok 3 öneri,
 * ortaokul ve ilkokulda panelde olmayan aracın komutla seçilmemesi), engine.ts (birden çok işlem; biri uygulanamazsa
 * hiçbiri uygulanmaz), text.ts splitClauses (ve, virgül, sonra, ardından, noktalı virgül, satır sonu, -ip), app/help.ts
 * (yardım konuları; kaydetme, dışa aktarma ve 3B'ye geçiş yazılı komutla yapılmaz). Komut kutusu yalnız 2D tuvaldedir.
 *
 * Bütün örnekler kesfetKonulari.test.ts'te komut motorunda çalıştırılır.
 */
import type { YardimKonusu } from '../yardimTurleri';

const yazarakKomut: YardimKonusu = {
  id: 'kesfet-yazarak-komut',
  tur: 'kesfet',
  kategori: 'Yazarak ve sesle komut',
  baslik: 'Yazarak komut verme',
  ozet: 'Ne çizileceğini ya da ölçüleceğini Türkçe yazmak: «Yazarak komut ver» kutusu cümleyi anlayıp tuvale uygular.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: [
    'yazarak komut', 'yazarak komut ver', 'komut', 'komut kutusu', 'türkçe komut', 'yazarak çiz', 'yazarak oluştur',
    'ctrl+k', 'klavye düğmesi', 'komut örnekleri', 'birden çok işlem', 'çok adımlı', 've', 'sonra', 'anlayamadım',
    'öneri', 'hata', 'yardım komutu', 'neler yapabilirsin', 'cebir girdisi',
  ],
  bolumler: [
    {
      baslik: 'Yazarak çiz',
      kademeler: ['ilkokul'],
      adimlar: [
        'Tuvalin sağ altındaki klavye düğmesine dokun. Bir yazı kutusu açılır.',
        'Ne çizmek istediğini yaz, örneğin “kenar uzunluğu 4 olan kare çiz”.',
        'Enter’a bas. Şeklin tuvalde çizilir.',
        'Anlaşılmazsa kutunun altında ne yazabileceğine dair örnekler çıkar; birine dokunup dene.',
      ],
      gorsel: {
        dosya: 'kesfet-ilkokul-yazarak-komut.webp',
        aciklama: 'İlkokulda yazarak kare çizmek',
        cekim: 'İlkokul oturumu; tuvalin sağ altındaki klavye düğmesine dokun; kutuya “kenar uzunluğu 4 olan kare çiz” yaz ve Enter’a bas; kare ve kutudaki yanıt görünürken tuvalin alt yarısını çek.',
        kademeler: ['ilkokul'],
      },
    },
    {
      baslik: 'Komut kutusunu açma',
      kademeler: ['ortaokul', 'lise'],
      adimlar: [
        'Tuvalin sağ altındaki klavye düğmesine («Yazarak komut ver») basın ya da Ctrl+K’ye basın; kutu düğmenin yanında açılır.',
        'Cümleyi yazın ve Enter’a basın (ya da yukarı oklu düğmeye). Shift+Enter yeni satır açar.',
        'Yazarken altta öneriler çıkar: ↑ ve ↓ ile gezip Enter ya da Tab ile seçin. Kutu boşken ↑ son komutu geri getirir.',
        'Yanıt kutunun altında MEB yazımıyla yazar (ör. m(∠ABC) ≈ 71,57°); yanındaki düğmeyle yanıtı kopyalayabilirsiniz.',
        'Kutuyu × düğmesiyle ya da Esc ile kapatın. Komutlar 2B tuvalde çalışır.',
      ],
      gorsel: {
        dosya: 'kesfet-komut-kutusu.webp',
        aciklama: 'Yazarak komut ver kutusu, öneriler ve yanıt',
        cekim: 'Lise oturumu; A(0, 0), B(4, 0), C(1, 3) üçgeni; Ctrl+K ile kutuyu aç, “ABC üçgeninin alanını hesapla” yazıp Enter’a bas; yanıt satırı görünürken tuvalin sağ alt çeyreğini çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Komut örnekleri listesi',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Kutunun başlığındaki «Komut örnekleri» düğmesi örnekleri başlıklar hâlinde açar: nokta, doğru ve açı; çember; üçgen ve çokgenler; inşalar; dönüşümler; ölçme; düzenleme; cebir ve sürgü; görünüm. «Örneklerde ara» kutusuna «çember», «yansıt», «alan» gibi bir sözcük yazarak süzün; bir örneğe tıklamak onu kutuya yazar. Kutuya “yardım” ya da “neler yapabilirsin?” yazarsanız konu başlıkları ve birer örnek yanıt olarak gelir.',
    },
    {
      baslik: 'Nasıl cümleler anlaşılır?',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Şekli, ölçüyü ve yapılacak işi yazın: “yarıçapı 3 olan çember çiz”, “ABC üçgeninin alanını hesapla”.',
        'Fiilin ekli biçimleri de anlaşılır: çiz, çizer misin, çizin, çizelim; oluştur, ekle, koy, bul, ölç, hesapla, göster, gizle, sil, taşı, yansıt, ötele.',
        'Nesneleri adlarıyla anın: A noktası, AB doğru parçası, ABC üçgeni, c1 çemberi, f fonksiyonu. Sahnede tek üçgen varsa “üçgenin alanını göster” de yeter.',
        'Sorular da sorulur: “ABC’nin alanı kaç?”, “A ile B arasındaki mesafe nedir”, “f(5) kaç”.',
        'Seçili nesnelere «seçili» diyerek başvurun: “seçili şekli y eksenine göre yansıt”.',
        'Sayılarda ondalık virgül kullanın (2,5); koordinatlar A(2, 3) ya da A(2, 3) biçiminde yazılır.',
      ],
    },
    {
      baslik: 'Birden çok işlem',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'İşlemleri «ve», virgül, «sonra», «ardından», noktalı virgül ya da yeni satırla birleştirin: “kenarları 3, 4 ve 5 olan üçgen çiz ve alanını göster”, “yarıçapı 3 olan çember çiz sonra alanını hesapla”. “üçgen çizip alanını göster” gibi -ip ekli yazım da ikiye bölünür. Tek seferde en çok 40 işlem yazılabilir. İşlemlerden biri yapılamazsa hiçbiri uygulanmaz ve ileti hangi işlemde takıldığını söyler («2. işlem (…): …»).',
    },
    {
      baslik: 'Anlaşılmayan cümleler ve öneriler',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Hiçbir komut tanınmazsa «Bu ifadeyi anlayamadım» yazar ve altında en yakın üç örnek bağlantı olarak çıkar; birine tıklamak onu kutuya yazar.',
        'Cümle anlaşılıp uygulanamıyorsa nedeni yazar (ör. «Sahnede fonksiyon yok. Önce bir fonksiyon tanımlayın»).',
        'Yazarken çıkan önerilerde «Bunu mu demek istediniz?» yazım düzeltmesidir; «Anlam eşleşmesi» cümlenizin anlamına en yakın komuttur.',
        'Olumsuz cümleler («… çizme») işlem olarak uygulanmaz.',
      ],
    },
    {
      baslik: 'Kademe ve sınırlar',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Ortaokulda araç panelinde olmayan iş komutla da yapılmaz. Komut kutusu «Bu kurulum lise araçlarında.» ya da «… aracı ortaokulda kapalı» yazar, çizim değişmez.',
        'Kaydetme, dışa aktarma, yazdırma ve 3B’ye geçiş yazılı komutla yapılmaz; dosya seçtiren araçlar (Görsel Ekle) yalnız seçilir.',
        'Cebir panelindeki «Girdi» kutusu da aynı komutları anlar.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'Kenar uzunluğu 4 olan kare çiz', kademeler: ['ilkokul'] },
    { ornek: 'Eni 3 boyu 5 olan dikdörtgen çiz', kademeler: ['ilkokul'] },
    { ornek: 'Yarıçapı 3 olan çember çiz', kademeler: ['ilkokul'] },
    { ornek: 'Düzgün altıgen çiz', kademeler: ['ilkokul'] },
    { ornek: 'dörtte üç kesrini çiz', kademeler: ['ilkokul'] },
    { ornek: 'geri al', kademeler: ['ilkokul'] },
    { ornek: 'kenarları 3, 4 ve 5 olan üçgen çiz ve alanını göster', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'yarıçapı 3 olan çember çiz sonra alanını hesapla', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC üçgeninin alanını hesapla', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'seçili şekli y eksenine göre yansıt', aciklama: 'Önce bir şekil seçin.', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'yardım', aciklama: 'Konu başlıklarını ve örnekleri listeler.', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'neler yapabilirsin?', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'çember için yardım', kademeler: ['ortaokul', 'lise'] },
  ],
  ilgili: ['kesfet-komut-ornekleri', 'kesfet-sesle-komut', 'kesfet-polinom', 'kesfet-fonksiyon-yazimi'],
};

const komutOrnekleri: YardimKonusu = {
  id: 'kesfet-komut-ornekleri',
  tur: 'kesfet',
  kategori: 'Yazarak ve sesle komut',
  baslik: 'Komut örnekleri',
  ozet: 'Yazarak ya da söyleyerek verilebilecek komutlar, konu konu ve çalışır örnekleriyle.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: [
    'komut örnekleri', 'örnek komut', 'komut listesi', 'ne yazabilirim', 'nokta oluştur', 'doğru çiz', 'çember çiz',
    'üçgen çiz', 'kare çiz', 'dikdörtgen çiz', 'orta nokta', 'dikme', 'paralel', 'açıortay', 'kesişim', 'teorem',
    'ölç', 'sil', 'renk', 'kesir', 'alan modeli',
  ],
  bolumler: [
    {
      baslik: 'Neler yazabilirsin?',
      kademeler: ['ilkokul'],
      maddeler: [
        'Şekil çiz: kare, dikdörtgen, üçgen, çember, düzgün altıgen …',
        'Kesir göster: “dörtte üç kesrini çiz”, “2/5’i şerit modeliyle göster”.',
        'Alan modeli koy: “4 x 3 alan modeli oluştur”.',
        'Ekranı ayarla: “geri al”, “yakınlaştır”, “ızgarayı gizle”.',
        'Araç seç: “kalemle çiz”, “cetveli getir”, “resim ekle”.',
      ],
    },
    {
      baslik: 'Konu konu komutlar',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Aşağıdaki örneklerin hepsi komut kutusunda çalışır. Adı geçen noktalar ve şekiller (A, B, C, ABC üçgeni, f fonksiyonu) tuvalde yoksa önce onları oluşturun; ya da birden çok işlemi tek cümlede yazın: “A(0, 0), B(4, 0) ve C(1, 3) noktalarını oluştur, ABC üçgenini çiz”.',
    },
    {
      baslik: 'Nokta, doğru ve açı',
      kademeler: ['ortaokul', 'lise'],
      maddeler: ['Nokta (koordinatla, bir şeklin üzerinde), doğru parçası, doğru, ışın, dikey doğru (x = 3), açı (üç noktayla ya da ölçüsüyle).'],
    },
    {
      baslik: 'Çember, yay ve daire dilimi',
      kademeler: ['ortaokul', 'lise'],
      maddeler: ['Merkezli ve yarıçaplı çember, iki noktası verilen çember, çaplı çember, yay, daire dilimi, yarım daire; lisede denklemle çember ve üç noktadan çember.'],
    },
    {
      baslik: 'Üçgen ve çokgenler',
      kademeler: ['ortaokul', 'lise'],
      maddeler: ['Kenarları, açıları ya da tabanı ve yüksekliği verilen üçgen; kare, dikdörtgen, paralelkenar, yamuk, eşkenar dörtgen, deltoid; düzgün çokgenler; köşeleri verilen çokgen.'],
    },
    {
      baslik: 'İnşalar',
      kademeler: ['ortaokul', 'lise'],
      maddeler: ['Orta nokta, orta dikme, açıortay, dikme, paralel, yükseklik, kenarortay, kesişim noktası; lisede çevrel ve iç teğet çember, teğet, oranda bölme.'],
    },
    {
      baslik: 'Teoremler ve klasik şekiller',
      kademeler: ['lise'],
      maddeler: ['Öklid üçgeni, Pisagor şekli, Tales şekli ve çemberi, orta taban, açıortay ve kenarortay teoremleri, Stewart, Ceva, Menelaus, sinüs ve cosinüs teoremleri, Heron formülü, üçgen eşitsizliği, dış teğet çember, Euler doğrusu, dokuz nokta çemberi, kiriş, kesen, kuvvet, çevre açı, teğet-kiriş açısı, ortak teğetler.'],
    },
    {
      baslik: 'Düzenleme',
      kademeler: ['ortaokul', 'lise'],
      maddeler: ['Silme, renk, dolgu, kalınlık, gizleme, adlandırma, taşıma, kopyalama, uzunluğu ya da açıyı değiştirme, noktayı kilitleme, eşitlik çentikleri.'],
    },
  ],
  komutlar: [
    // İlkokul
    { ornek: 'Kenarı 6 olan eşkenar üçgen çiz', kademeler: ['ilkokul'] },
    { ornek: 'Düzgün beşgen çiz', kademeler: ['ilkokul'] },
    { ornek: "2/5'i şerit modeliyle göster", kademeler: ['ilkokul'] },
    { ornek: '3/4 kesir modeli', kademeler: ['ilkokul', 'ortaokul'] },
    { ornek: '4 x 3 alan modeli oluştur', kademeler: ['ilkokul'] },
    { ornek: 'yakınlaştır', kademeler: ['ilkokul'] },
    { ornek: 'ızgarayı gizle', kademeler: ['ilkokul'] },
    { ornek: 'Merhaba yazısı ekle', kademeler: ['ilkokul'] },
    { ornek: 'kalemle çiz', kademeler: ['ilkokul'] },
    { ornek: 'cetveli getir', kademeler: ['ilkokul', 'ortaokul'] },
    { ornek: 'resim ekle', kademeler: ['ilkokul'] },
    // Nokta, doğru, açı
    { ornek: 'A(2, 3) noktası oluştur', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'A(0,0), B(4,0) ve C(2,3) noktalarını oluştur', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'AB doğru parçası çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'A ve B noktalarını birleştir', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'AB doğrusunu çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'AB ışını çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'x = 3 doğrusunu çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'eğimi 2 olan ve A noktasından geçen doğru çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: '60 derecelik açı çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC açısını çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'AB doğru parçası üzerinde bir nokta al', kademeler: ['ortaokul', 'lise'] },
    // Çember
    { ornek: 'Yarıçapı 3 olan çember çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'A merkezli ve B noktasından geçen çember çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'Çapı 8 olan çember çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: '60 derecelik daire dilimi çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'Yarıçapı 3 olan 90 derecelik yay çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'A, B ve C noktalarından geçen çember çiz', kademeler: ['lise'] },
    { ornek: '(x-1)^2 + (y-2)^2 = 9 çemberini çiz', kademeler: ['lise'] },
    // Üçgen ve çokgenler
    { ornek: 'Kenarları 3, 4 ve 5 olan üçgen çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'Dik kenarları 3 ve 4 olan dik üçgen çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'Tabanı 6 yüksekliği 4 olan üçgen çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'Kenar uzunluğu 4 olan kare çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'Eni 3 boyu 5 olan dikdörtgen çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'Tabanları 6 ve 4, yüksekliği 3 olan yamuk çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'Kenarları 5 ve 3, açısı 60 derece olan paralelkenar çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'Düzgün altıgen çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: '(0, 0), (4, 0), (4, 3), (0, 3) köşeli çokgen çiz', kademeler: ['ortaokul', 'lise'] },
    // İnşalar
    { ornek: "AB'nin orta noktasını bul", kademeler: ['ortaokul', 'lise'] },
    { ornek: "AB'nin orta dikmesini çiz", kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC açısının açıortayını çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'A noktasından BC doğrusuna dik doğru çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'A noktasından geçen ve BC doğrusuna paralel doğru çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'C köşesinden yükseklik çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'üçgenin kenarortaylarını çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC üçgeninin ağırlık merkezini bul', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'AB ve CD doğrularının kesişim noktasını bul', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC üçgeninin çevrel çemberini çiz', kademeler: ['lise'] },
    { ornek: 'ABC üçgeninin iç teğet çemberini çiz', kademeler: ['lise'] },
    { ornek: 'AB doğru parçasını 2:1 oranında böl', kademeler: ['lise'] },
    { ornek: 'P noktasından çembere teğet doğru çiz', kademeler: ['lise'] },
    // Teoremler
    { ornek: 'Pisagor şekli çiz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'dik kenarları 6 ve 8 olan Öklid üçgeni çiz', kademeler: ['lise'] },
    { ornek: 'Tales teoremi şekli çiz', kademeler: ['lise'] },
    { ornek: 'ABC üçgeninin orta tabanını çiz', kademeler: ['lise'] },
    { ornek: 'sinüs teoremini göster', kademeler: ['lise'] },
    { ornek: 'Heron formülüyle alanı hesapla', kademeler: ['lise'] },
    { ornek: 'kenarları 2, 3 ve 7 olan üçgen çizilebilir mi', kademeler: ['lise'] },
    { ornek: 'çevre açı teoremini göster', kademeler: ['lise'] },
    { ornek: 'ABC üçgeninin Euler doğrusunu çiz', kademeler: ['lise'] },
    // Ölçme
    { ornek: "ABC'nin alanı kaç?", kademeler: ['ortaokul', 'lise'] },
    { ornek: 'A ile B arasındaki mesafe nedir', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'B açısını ölç', kademeler: ['ortaokul', 'lise'] },
    { ornek: "A'nın koordinatları nedir", kademeler: ['ortaokul', 'lise'] },
    // Düzenleme
    { ornek: 'ABC üçgenini sil, noktalar kalsın', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'tüm noktaları maviye boya', kademeler: ['ortaokul', 'lise'] },
    { ornek: "ABC'nin içini sarıya boya", kademeler: ['ortaokul', 'lise'] },
    { ornek: 'A noktasını gizle', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'A noktasının adını P yap', kademeler: ['ortaokul', 'lise'] },
    { ornek: "AB'nin uzunluğunu 5 yap", kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC üçgenini 5 birim sağa kopyala', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'eşit kenarları işaretle', kademeler: ['ortaokul', 'lise'] },
    // Görünüm ve araçlar
    { ornek: '2 kat yakınlaştır', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC üçgenine yakınlaştır', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'kareli düzleme geç', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'pergeli aç', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'Düzgün Çokgen aracını seç', kademeler: ['ortaokul', 'lise'] },
  ],
  ilgili: ['kesfet-yazarak-komut', 'kesfet-sesle-komut', 'kesfet-olcme', 'kesfet-donusumler', 'kesfet-fonksiyon-yazimi', 'kesfet-polinom'],
};

const sesleKomut: YardimKonusu = {
  id: 'kesfet-sesle-komut',
  tur: 'kesfet',
  kategori: 'Yazarak ve sesle komut',
  baslik: 'Sesle komut verme',
  ozet: 'Mikrofonu açıp komutları söylemek: söylenen her cümle yazıya çevrilir ve sırayla uygulanır.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: [
    'ses', 'sesle', 'sesli komut', 'mikrofon', 'konuşarak', 'söyle', 'dikte', 'ses tanıma', 'mikrofon açık kalsın',
    'söyleyince hemen uygula', 'mikrofon çalışmıyor', 'izin',
  ],
  bolumler: [
    {
      baslik: 'Söyleyerek çiz',
      kademeler: ['ilkokul'],
      adimlar: [
        'Tuvalin sağ altında, klavye düğmesinin yanındaki mikrofon düğmesine dokun. Tarayıcı mikrofon için izin isterse izin ver.',
        'Düğme kırmızı olur ve «Dinliyorum» yazar. Ne çizmek istediğini söyle: “yarıçapı üç olan çember çiz”.',
        'Söylediğin cümle yazılır ve şekil çizilir. İşin bitince mikrofona yeniden dokun.',
      ],
    },
    {
      baslik: 'Mikrofonu açma',
      kademeler: ['ortaokul', 'lise'],
      adimlar: [
        'Tuvalin sağ altında klavye düğmesinin yanındaki mikrofon düğmesine basın. Tarayıcı ilk seferde mikrofon izni ister.',
        'Düğme kırmızı olur ve üstünde «Dinliyorum — komutlarınızı söyleyin» balonu çıkar; ses düzeyi çubuklarla görünür.',
        'Komutları art arda söyleyin: her cümle yazıya çevrilir, balonda işaretlenir ve sırayla uygulanır.',
        'Mikrofon siz kapatana kadar açık kalır; kapatmak için düğmeye yeniden basın.',
      ],
      gorsel: {
        dosya: 'kesfet-sesli-komut.webp',
        aciklama: 'Mikrofon açıkken dinleme balonu',
        cekim: 'Lise oturumu; mikrofon düğmesine bas ve “yarıçapı üç olan çember çiz” de; balonda duyulan cümle ve çizilen çember görünürken tuvalin sağ alt bölümünü çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Söyleyince hemen uygula',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Komut kutusunun başlığındaki ses ayarları düğmesinde «Söyleyince hemen uygula» seçeneği vardır (açık gelir). Kapatırsanız söylenen cümle kutuya yazılır; denetleyip Enter’a siz basarsınız.',
    },
    {
      baslik: 'Nasıl söylemeli?',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Yazar gibi söyleyin: “kenarları üç dört ve beş olan üçgen çiz”, “A noktasını sil”.',
        'Matematik ifadeleri sözle söylenebilir: “y eşittir iki x artı bir”, “x kare fonksiyonunu çiz”, “üç bölü dört kesrini göster”.',
        'Cümlenin ortasında duraksarsanız yarım kalan cümlenin devamı kısa bir süre beklenir.',
        'Tarayıcı birkaç olası metin verirse komut motorunun anladığı ilki seçilir.',
      ],
    },
    {
      baslik: 'Mikrofon çalışmıyorsa',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Düğme soluksa tarayıcı ses tanımayı desteklemiyor demektir («Bu tarayıcı mikrofonu desteklemiyor»).',
        'İzin verilmediyse tarayıcının adres çubuğundaki mikrofon simgesinden izni açın.',
        'Ses tarayıcının kendi ses tanımasıyla yazıya çevrilir; sayfaya ayrıca bir model yüklenmez.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'yarıçapı üç olan çember çiz', aciklama: 'Sayılar sözle de söylenebilir.' },
    { ornek: 'y eşittir 2x artı 1', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'x kare fonksiyonunu çiz', kademeler: ['lise'] },
    { ornek: 'üç bölü dört kesrini göster', kademeler: ['ilkokul', 'ortaokul'] },
  ],
  ilgili: ['kesfet-yazarak-komut', 'kesfet-komut-ornekleri'],
};

export const KESFET_KOMUT: readonly YardimKonusu[] = [yazarakKomut, komutOrnekleri, sesleKomut];
