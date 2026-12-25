/**
 * Keşfet: Ölçme.
 *
 * Kademe kuralları: ilkokulda bütün uzunluklar birim (br) ve tam sayıdır, tam olmayan değer «yaklaşık» der; alan birim
 * karelerle (Alanı Modelle) bulunur, açıölçer yalnız tanıtılır (ilkokulKipi.ts, aracYonergeleri.ts). Ortaokulda Uzunluk
 * Ölç br yazar, lisede cm (olcuYuvarlama.uzunlukOlcBirimi); ikisinde de ölçüler varsayılan 2 ondalıktır ve «Ölçüleri tam
 * sayı yaz» kutusu kademenin kendi ayarıdır. Cetvel ve Alanı Modelle lisede, Trig. Oranlar ortaokulda yoktur
 * (kademeDuzeyleri.ts). Sağ tık maddeleri Canvas.tsx contextMenuItems'tan, etiket davranışı measurementLabelClick.ts'ten.
 */
import type { YardimKonusu } from '../yardimTurleri';

const olcme: YardimKonusu = {
  id: 'kesfet-olcme',
  tur: 'kesfet',
  kategori: 'Ölçme',
  baslik: 'Uzunluk, açı, alan ve çevre ölçme',
  ozet: 'Ölçme araçlarıyla ve sağ tık menüsüyle ölçmek; ölçü yazılarını taşımak, gizlemek ve düzenlemek.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: [
    'ölç', 'ölçme', 'uzunluk', 'uzunluk ölçme', 'kenar uzunluğu', 'mesafe', 'uzaklık', 'açı', 'açı ölçme', 'açıölçer',
    'iletki', 'alan', 'alan hesapla', 'çevre', 'çevre hesapla', 'birim', 'br', 'birim kare', 'cetvel', 'gönye',
    'eğim', 'yay', 'yay uzunluğu', 'yarıçap', 'kiriş', 'etiket', 'ölçü yazısı', 'tam sayı', 'ondalık', 'köklü gösterim',
    'cm', 'santimetre',
  ],
  bolumler: [
    {
      baslik: 'Uzunluk ölç',
      kademeler: ['ilkokul'],
      maddeler: [
        'Uzunluk Ölç aracını seç, sonra iki köşeye ya da iki noktaya dokun. Uzunluk birim (br) olarak yazılır.',
        'Uzunluk tam sayı değilse en yakın tam sayı yazılır ve önüne «yaklaşık» eklenir.',
        'Birimle Ölç (br) aracıyla kareli zeminde iki köşeye dokun: aradaki uzunluğun kaç kare kenarı olduğunu görürsün.',
        'Bir şeklin kenarına sağ tıklayıp (tahtada basılı tutup) «Bu kenarı ölç»ü ya da «Tüm kenarları ölç»ü seçebilirsin.',
      ],
      gorsel: {
        dosya: 'kesfet-ilkokul-uzunluk.webp',
        aciklama: 'İlkokulda kenar uzunlukları birim olarak',
        cekim: 'İlkokul oturumu; kareli zeminde Dikdörtgen aracıyla 4 × 3 dikdörtgen çiz; dikdörtgene sağ tıkla > «Tüm kenarları ölç»; kenar yazıları görünürken şekli ve çevresini çek.',
        kademeler: ['ilkokul'],
      },
    },
    {
      baslik: 'Çevre ve alan',
      kademeler: ['ilkokul'],
      maddeler: [
        'Çevre Hesapla aracını seç ve şekle dokun: çevre birim (br) olarak yazılır.',
        'Alanı Modelle aracı birim karelerden bir ızgara koyar. Sağ üst köşesindeki tutamacı sürükleyerek sütun ve satır sayısını değiştir; kaç birim kare olduğunu say.',
      ],
    },
    {
      baslik: 'Cetvel, gönye ve açıölçer',
      kademeler: ['ilkokul'],
      maddeler: [
        'Cetvel: Gövdesini sürükleyerek taşı. Sağ uçtaki tutamaçla boyunu, alttaki oklu tutamaçla yönünü değiştir. Çentikler tam ve yarım birimdir.',
        'Gönye: Dik köşesini şeklin köşesine koy; köşe dik mi, bak. Oklu tutamaçla döndürebilirsin.',
        'Açıölçer: Onu tanı. Gövdesini sürükle, kolunu ve tabanını tutamaçlarla çevir. İlkokulda açıölçerle açı ölçmeyiz.',
        'Bu araçları kaldırmak için üzerlerine sağ tıkla (tahtada basılı tut) ve «Sil»i seç; alttaki çubukta «Seçenekler» ve «Sil» düğmeleri de var.',
      ],
    },
    {
      baslik: 'Ölçme araçları',
      kademeler: ['ortaokul'],
      maddeler: [
        'Uzunluk Ölç: iki köşe ya da nokta, bir doğru parçası ya da çokgenin bir kenarı seçilir; uzunluk br olarak yazılır.',
        'Birimle Ölç (br): iki köşe ya da nokta, bir doğru parçası ya da çokgenin bir kenarı seçilir; uzunluk birim (br) olarak yazılır.',
        'Açıölçer: gövdeyi sürükleyip taşıyın, koldaki tutamaçla açıyı okuyun, alttaki oklu tutamaçla tabanı döndürün; üç noktaya sırayla dokunarak da ölçebilirsiniz.',
        'Açı Oluştur: üç noktaya tıklayın; ortadaki nokta köşedir.',
        'Alanı Bul ve Çevre Hesapla: çokgene, çembere ya da şekle dokunun.',
        'Eğim Ölç: iki noktaya tıklayın; aradaki doğrunun eğimi m = Δy/Δx olarak yazılır.',
        'Yay Ölç: aynı çemberin üzerindeki iki noktaya tıklayın; aralarındaki küçük yayın uzunluğu ve derecesi yazılır, çember bölünmez.',
        'Alanı Modelle: birim kareli ızgarayı tutamaçla büyütüp küçültün; alanın kaç birim kare olduğu görünür.',
        'Cetvel ve Gönye: ekrandaki ölçme takımıdır; gövdeden sürüklenir, tutamaçlarla döndürülür.',
      ],
    },
    {
      baslik: 'Ölçme araçları',
      kademeler: ['lise'],
      maddeler: [
        'Uzunluk Ölç (cm): iki köşe ya da nokta, bir doğru parçası ya da çokgenin bir kenarı seçilir.',
        'Birimle Ölç (br): iki köşe ya da nokta, bir doğru parçası ya da çokgenin bir kenarı seçilir; uzunluk birim (br) olarak yazılır.',
        'Açıölçer: gövdeyi sürükleyip taşıyın, koldaki tutamaçla açıyı okuyun, alttaki oklu tutamaçla tabanı döndürün; üç noktaya sırayla dokunarak da ölçebilirsiniz.',
        'Açı Oluştur: üç noktaya tıklayın; ortadaki nokta köşedir.',
        'Alanı Bul ve Çevre Hesapla: çokgene, çembere ya da şekle dokunun.',
        'Eğim Ölç: iki noktaya tıklayın; aradaki doğrunun eğimi m = Δy/Δx olarak yazılır.',
        'Trig. Oranlar: sırayla bir kola, açının köşesine ve diğer kola tıklayın; sin, cos, tan değerleri yazılır. Üçgen dikse kenar oranları da gösterilir.',
        'Yay Ölç: aynı çemberin üzerindeki iki noktaya tıklayın; aralarındaki küçük yayın uzunluğu ve derecesi yazılır. Büyük yay için rozete sağ tıklayın.',
        'Gönye: dik açıyı denetlemek için gövdeden sürüklenir, oklu tutamaçla dik köşesi etrafında döndürülür.',
      ],
      gorsel: {
        dosya: 'kesfet-trig-oranlar.webp',
        aciklama: 'Trig. Oranlar aracıyla dik üçgende oranlar',
        cekim: 'Lise oturumu; A(4, 0), B(0, 0), C(0, 3) noktaları ve ABC üçgeni; Trig. Oranlar aracıyla sırayla A, B, C’ye tıkla; oranlar görünürken üçgeni ve yazıları çek.',
        kademeler: ['lise'],
      },
    },
    {
      baslik: 'Sağ tıkla ölçme',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Ölçme aracı seçmeden de ölçebilirsiniz: nesneye sağ tıklayın (dokunmatik tahtada basılı tutun). Menü yalnız o nesnede anlamlı ölçüleri sunar ve ölçünün ekrandaki durumunu söyler: ölçü görünüyorsa aynı madde «gizle» olur. Sağ tıklanan çokgen kenarının uzunluğu menüde yazar (ör. «[AB] kenarını ölç (5 br)»).',
      gorsel: {
        dosya: 'kesfet-sag-tik-olcme.webp',
        aciklama: 'Çokgen kenarına sağ tıklayınca ölçme maddeleri',
        cekim: 'Ortaokul oturumu; A(0, 0), B(5, 0), C(5, 3), D(0, 3) dikdörtgeni; [AB] kenarına sağ tıkla; menü açıkken menüyü ve dikdörtgeni çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Ölçü yazılarını taşıma, gizleme ve düzenleme',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Ölçü yazısını sürükleyerek yerini değiştirin. Yazı ölçtüğü kenarın ya da açının yanındayken yalnız değer (5 br), uzaklaştırınca adıyla birlikte (|AB| = 5 br) yazılır.',
        'Şekle ait bir ölçü yazısına (uzunluk, alan, çevre, yarıçap…) tıklamak yazıyı gizler; menüden yeniden açılır.',
        'Açının derece rozetine tıklamak açıyı siler. Yalnız değeri gizlemek için açıya sağ tıklayıp «Açı değerini gizle»yi seçin.',
        'Ölçü yazısına sağ tık > «Etiketi düzenle…» yazıyı elle değiştirir; «Hesaplanan yazıya dön» geri getirir.',
        'Uzunluğu kök içeren bir değerse sağ tık > «Köklü gösterimi aç» yazıyı √13 br gibi gösterir.',
      ],
    },
    {
      baslik: 'Birimler ve ondalıklar',
      kademeler: ['ortaokul'],
      metin:
        'Ortaokulda bütün uzunluklar birim (br), alanlar birim kare (br²) ile yazılır; açılar derecedir. Ölçüler virgülden sonra 2 basamakla yazılır. Çalışma Alanı Ayarları > Stil & Arkaplan > Ölçü Yazımı’ndaki «Ölçüleri tam sayı yaz» işaretlenirse ölçüler tam sayıya yuvarlanır ve önlerinde ≈ durur.',
    },
    {
      baslik: 'Birimler ve ondalıklar',
      kademeler: ['lise'],
      metin:
        'Lisede Uzunluk Ölç santimetre (cm), Birimle Ölç ve diğer ölçüler birim (br) yazar; alanlar birim kare (br²), açılar derecedir. Ölçüler virgülden sonra 2 basamakla yazılır. Çalışma Alanı Ayarları > Stil & Arkaplan > Ölçü Yazımı’ndaki «Ölçüleri tam sayı yaz» işaretlenirse ölçüler tam sayıya yuvarlanır ve önlerinde ≈ durur.',
    },
    {
      baslik: 'Ölçü yazımı (MEB)',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Ölçü yazımı: «Adıyla» (|AB| = 5 br) ya da «Yalnızca değer» (5 br).',
        'Açı yazımı: «Şapkalı (MEB)» ya da «∠ işaretli» (m(∠ABC) = 60°).',
        'Eş kenar ve açılar çentikle (|, ||, |||) kendiliğinden işaretlenir. Kapatmak için boş alana sağ tık > «Eş Uzunluk ve Açıları İşaretle»; bir parçaya sağ tıklayıp «Eşitlik işareti» ile çentiği elle seçebilirsiniz.',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Çokgen (şekil)',
      kademeler: ['ilkokul'],
      maddeler: [
        'Kenarını ölç: Dokunduğun kenarın uzunluğunu yazar.',
        'Tüm kenarları ölç: Bütün kenarların uzunluğunu yazar.',
        'Çevresini ölç: Şeklin çevresini birim olarak yazar.',
      ],
    },
    {
      nesne: 'Çokgen',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        '[AB] kenarını ölç (5 br): Sağ tıklanan kenarın uzunluğunu gösterir.',
        'Tüm kenarları ölç / Kenar uzunluklarını gizle: Bütün kenar yazılarını açar ya da kapatır.',
        'Alanını ölç: Alanı yazar.',
        'Çevresini ölç: Çevre uzunluğunu yazar.',
        'Alanı böl: Kenarlarında iki nokta varsa alanı bu noktalardan geçen kirişle ikiye böler.',
      ],
    },
    {
      nesne: 'Doğru parçası',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Uzunluğunu ölç / [AB] uzunluğunu ölç: Uzunluğu gösterir; üzerinde nokta varsa parçalar ayrı ayrı sunulur.',
        'Uzunluğu ayarla…: Parçaya yazdığınız uzunluğu verir.',
      ],
    },
    {
      nesne: 'Doğru ya da ışın',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'İki nokta arasındaki mesafeyi ölç: Tanım noktaları arasındaki uzaklığı yazar.',
        'Denklemi göster: Doğrunun denklemini yazar (yalnız doğruda).',
      ],
    },
    {
      nesne: 'Çember',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Alanını ölç ve Çevresini ölç.',
        'Yarıçap uzunluğunu ölç: Yarıçap yazısını açar ya da kapatır.',
        'Yay ölç: Çemberin üzerindeki iki nokta arasındaki yayları listeler.',
        'Yarıçapı ayarla…: Yarıçapı yazarak değiştirir.',
      ],
    },
    {
      nesne: 'Nokta (köşe)',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Açısını ölç: Noktada iki kol birleşiyorsa açıyı ölçer.',
        'Açı ölç: Üç ya da daha çok kol birleşiyorsa hangi açının ölçüleceğini sorar.',
        'Açısını ölç (merkez açı): Nokta bir yayın ya da dilimin merkeziyse merkez açıyı gösterir.',
        'Yay ölç: Nokta bir çemberin üzerindeyse o çemberdeki yayları listeler.',
        'İç açı / dış açı: Ölçülmüş açının iç ya da dış açısını gösterir.',
      ],
    },
    {
      nesne: 'Açı',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Açıyı ayarla…: Açının ölçüsünü yazarak değiştirir.',
        'İç açı / dış açı: Açının tamamlayanını (360° − açı) gösterir.',
        'Açı değerini gizle / göster: Açıyı silmeden yalnız derece yazısını gizler.',
      ],
    },
    {
      nesne: 'Yay ya da daire dilimi',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Açısını ölç (merkez açı), Yay uzunluğunu ölç, Yarıçap uzunluğunu ölç, Kiriş / çap uzunluğunu ölç.',
        'Daire diliminde ayrıca Alanını ölç ve Çevresini ölç.',
      ],
    },
    {
      nesne: 'Ölçü yazısı',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Etiketi düzenle…: Yazıyı elle değiştirir.',
        'Hesaplanan yazıya dön: Elle yazılan metnin yerine yeniden ölçüyü yazar.',
        'Köklü gösterimi aç / kapat: Uzunluğu √ ile gösterir.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'ABC üçgeninin alanını hesapla', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC üçgeninin çevresini hesapla', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC açısını ölç', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'Üçgenin tüm açılarını göster', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'AB uzunluğunu ölç', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'A ile B arasını birimle ölç', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'AB doğrusunun eğimi kaç', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'ABC açısının trigonometrik oranlarını göster', kademeler: ['lise'] },
    { ornek: 'BD yayını ölç', aciklama: 'Aynı çemberin üzerindeki B ve D arasındaki yayı ölçer.', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'eşit kenarları işaretle', kademeler: ['ortaokul', 'lise'] },
    { ornek: '4 x 3 alan modeli oluştur', aciklama: '4 sütun, 3 satırlık birim kare ızgarası koyar.', kademeler: ['ilkokul', 'ortaokul'] },
  ],
  ilgili: ['kesfet-gorunum-ayarlar', 'kesfet-yazarak-komut', 'arac-measure_distance', 'arac-measure_angle', 'arac-measure_area', 'arac-area_model'],
};

export const KESFET_OLCME: readonly YardimKonusu[] = [olcme];
