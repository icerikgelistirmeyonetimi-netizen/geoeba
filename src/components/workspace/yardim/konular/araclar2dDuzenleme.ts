/**
 * 2B araç yardımı: Düzenleme Araçları (Seç ve Taşı, Sil, Sürgü) ve tuval şeridindeki Görünümü Kaydır (El). Seçim ve
 * sürükleme kuralları Canvas.tsx (handleObjectMouseDown, kutuSecimineBasla, klavye işleyicisi), contextMenuSelection.ts
 * ve WorkspaceMenuBar.tsx (Ctrl kısayolları); sürgü SliderDialog.tsx, SliderSettingsDialog.tsx ve sürgü sağ tık menüsü.
 */
import type { YardimKonusu } from '../yardimTurleri';
import {
  BOS_ALAN_MENUSU,
  BOS_ALAN_MENUSU_ILK,
  ESITLIK_MADDESI,
  GERI_AL_MADDESI,
  GERI_AL_MADDESI_ILK,
  GRUP,
  ILK,
  LISE,
  OL,
  ORTA,
  kisayolu,
  panelKademeleri,
} from './aracOrtak';

/* ------------------------------------------------------------------ Seç ve Taşı */

const secTasi: YardimKonusu = {
  id: 'arac-select',
  tur: 'arac',
  arac: 'select',
  kategori: GRUP.duzenleme,
  baslik: 'Seç ve Taşı',
  ozet: 'Nesneleri seçer ve sürükleyerek taşır. Shift ya da Ctrl ile birden çok nesne, boş alanda sürükleyerek kutuyla bir grup nesne seçilir; seçime sağ tıklayınca seçime özel işlemler çıkar.',
  kademeler: panelKademeleri('select'),
  anahtarSozcukler: [
    'seç', 'seçme', 'taşı', 'sürükle', 'çoklu seçim', 'birden çok nesne seç', 'kutuyla seç', 'hepsini seç', 'seçimi kaldır', 'imleç', 'ok',
    'noktaları birleştir', 'kopyala yapıştır',
  ],
  kisayol: kisayolu('select'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Tuvalin sol üstündeki ok düğmesine ya da araçlardaki Seç ve Taşı’ya dokun.',
        'Bir şekle ya da noktaya dokun: Seçilir ve renkli çerçeveyle görünür.',
        'Basılı tutup sürükle: Nokta ya da şekil yer değiştirir. Bir köşeyi sürüklersen şeklin biçimi değişir.',
        'Birden çok şekil seçmek için Shift tuşuna basılı tutarak dokun ya da boş bir yerden sürükleyerek şekillerin çevresine kutu çiz.',
        'Seçimi bırakmak için boş bir yere dokun.',
      ],
      gorsel: {
        dosya: 'sec-tasi-ilkokul-kutu.webp',
        aciklama: 'Boş yerden sürükleyerek çizilen kutunun içindeki şekiller birlikte seçilir.',
        cekim: 'Kademe: İlkokul. Sahne: kareli zeminde bir kare (Kare aracı, kenar 2) ve bir üçgen (Çokgen aracı). Seç ve Taşı seçili; boş bir köşeden ikisini de içine alan kutu sürüklenirken (fare bırakılmadan) çek; kutu ve seçili sayısı görünsün.',
        kademeler: ILK,
      },
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Seç ve Taşı’yı seçin: araç panelinden, tuvalin sol üstündeki ok düğmesinden ya da V tuşuyla.',
        'Bir nesneye tıklayın: seçilir; Bağlamlar sekmesi nesnenin bütün ölçülerini, renk paletini ve nesneye özel işlemleri gösterir.',
        'Sürükleyin: nokta taşınır, şekil bütün olarak kayar; nesneye bağlı her şey (ölçüler, inşalar, dönüşüm görüntüleri) birlikte güncellenir.',
        'Shift ya da Ctrl basılıyken tıklayarak nesneyi seçime ekleyin ya da seçimden çıkarın.',
        'Boş alanda sürükleyerek kutu çizin: tanım noktalarından biri kutuya düşen nesneler seçilir (Shift/Ctrl ile var olan seçime eklenir). Fonksiyon ve sürgü kutuyla seçilmez.',
        'Seçimi kaldırmak için boş alana tıklayın.',
      ],
      gorsel: {
        dosya: 'sec-tasi-kutu-secimi.webp',
        aciklama: 'Boş alanda sürükleyerek çizilen kutu, içine düşen nesneleri seçer; seçili nesne sayısı kutunun yanında yazar.',
        cekim: 'Kademe: Ortaokul. Sahne: ABC üçgeni (A(0; 0), B(4; 0), C(1; 3)), D(6; 1) noktası ve (−4; 2) merkezli, yarıçapı 1 olan çember. Seç ve Taşı ile (−1; −1) noktasından (7; 4) noktasına doğru kutu sürüklenirken (bırakılmadan) çek.',
        kademeler: OL,
      },
    },
    {
      baslik: 'Klavyeyle',
      kademeler: OL,
      maddeler: [
        'Ok tuşları seçili nesneleri bir ızgara adımı kaydırır; Shift ile 5 adım, Alt ile adımın onda biri. Tuş bırakılınca tek geri alma adımı yazılır.',
        'Ctrl+A her şeyi seçer; Delete ya da Backspace seçili nesneleri siler.',
        'Ctrl+C kopyalar, Ctrl+X keser, Ctrl+V yapıştırır. Panoda bir resim varsa (ekran görüntüsü, kopyalanan fotoğraf) Ctrl+V onu görsel olarak ekler.',
        'Ctrl+Z geri alır, Ctrl+Y (ya da Ctrl+Shift+Z) yineler.',
      ],
    },
    {
      baslik: 'Klavyeyle',
      kademeler: ILK,
      maddeler: [
        'Seçili şekli ok tuşlarıyla birer kare kaydırabilirsin.',
        'Delete tuşu seçili şekli siler.',
        GERI_AL_MADDESI_ILK,
      ],
    },
    {
      baslik: 'Nesneler sekmesinden düzenlemek',
      kademeler: OL,
      maddeler: [
        'Sol paneldeki Nesneler sekmesi tuvaldeki bütün nesneleri listeler; satırdaki göz düğmesi gizler / gösterir, çöp kutusu siler.',
        'Ada tıklamak not, fonksiyon ve kaydırıcıda düzenleyiciyi (not penceresi, fonksiyon penceresi, Kaydırıcı Ayarları) açar; öteki nesnelerde adı yerinde değiştirir (Enter uygular, Esc vazgeçer).',
        'Satırdaki dişli düğmesi nesnenin renk, çizgi ve dolgu ayarlarını açar.',
        'Basit değerler satırda yerinde değiştirilir: serbest noktanın koordinatları, çemberin yarıçapı, parçanın uzunluğu, açı, kaydırıcının değeri.',
      ],
    },
    {
      baslik: 'Seçime sağ tıklayınca',
      kademeler: OL,
      metin:
        'Sağ tıkladığınız nesne çoklu seçimin içindeyse seçim korunur ve menü seçimin tamamına göre kurulur: «Kopyala» ve «Seçili N nesneyi sil» bütün seçime uygulanır. Seçim dışındaki bir nesneye sağ tıklarsanız seçim o nesneye iner. Dokunmatik ekranda nesneye basılı tutmak sağ tıklamadır.',
    },
    {
      baslik: 'Noktalardan doğrusal fonksiyon ya da polinom',
      kademeler: LISE,
      adimlar: [
        'Shift basılıyken noktalara tıklayın ya da kutuyla seçin.',
        'Seçili noktalardan birine sağ tıklayın.',
        '«Doğrusal fonksiyon uydur» en uygun doğruyu, «Noktalara polinom uydur… (N nokta)» yazdığınız dereceden polinomu çizer. Eğri noktalara bağlıdır; noktaları sürükleyince yeniden uydurulur.',
      ],
      gorsel: {
        dosya: 'sec-tasi-sag-tik-polinom-derece.webp',
        aciklama: '«Noktalara polinom uydur…» seçilince derece kutusu açılır; onaylayınca polinom noktalara uydurulur.',
        cekim: 'Kademe: Lise. Sahne: A(−3; 2), B(−1; −1), C(1; −1,5), D(3; 1,5). Dördü Seç ve Taşı + Shift ile seçili; D’ye sağ tıklanmış ve «Noktalara polinom uydur… (4 nokta)» seçilmiş: «Polinomun derecesi» kutusunda 3 yazıyor. İkinci kare: onaylandıktan sonra eğri çizilmiş ve ipucu çubuğu «Uydurulan fonksiyon: … · R² = 1 (noktalardan tam geçiyor)» yazıyor.',
        kademeler: LISE,
      },
    },
    {
      baslik: 'Noktalardan doğrusal fonksiyon',
      kademeler: ORTA,
      adimlar: [
        'Shift basılıyken noktalara tıklayın ya da kutuyla seçin.',
        'Seçili noktalardan birine sağ tıklayıp «Doğrusal fonksiyon uydur»u seçin: noktalara en uygun doğru çizilir ve denklemi ipucu çubuğunda yazar.',
      ],
    },
    {
      baslik: 'İpuçları ve sık yapılan hatalar',
      kademeler: OL,
      maddeler: [
        'Bağımlı noktalar (orta nokta, kesişim, inşa noktaları) serbestçe sürüklenmez; onları oluşturan noktaları taşıyın.',
        'Bir çizginin ya da grafiğin üzerine konmuş nokta yalnız onun üzerinde kayar; serbest bırakmak için sağ tık > «Kilit çöz».',
        'Sürgüyü taşımak için sürgünün başlığından ya da çubuğundan tutup sürükleyin; değerini değiştirmek için düğmesini kaydırın.',
        'Başka bir araçla çalışırken nesneye sağ tıklayıp «Taşı (V)»yı seçmek de Seç ve Taşı’ya geçer.',
        GERI_AL_MADDESI,
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Seçili nesneler (çoklu seçim)',
      kademeler: ILK,
      maddeler: [
        'Kopyala: Seçtiğin şekillerin hepsinin kopyasını alır; boş bir yere sağ tıklayıp «Yapıştır»a dokun.',
        'Seçili … nesneyi sil: Seçtiğin şekillerin hepsini siler.',
        'Seçili … noktayı birleştir: Seçtiğin noktaları seçtiğin sırayla çizgilerle birleştirir.',
        'Aralarındaki bağlantıları kaldır: Seçili noktalar arasındaki çizgileri siler.',
      ],
    },
    {
      nesne: 'Seçili nesneler (çoklu seçim)',
      kademeler: OL,
      maddeler: [
        'Kopyala: Seçimin tamamını panoya alır; boş yere sağ tıklayıp «Yapıştır» ile kopyalar sağ tıkladığınız yere konur.',
        'Seçili N nesneyi sil: Seçimin tamamını tek geri alma adımıyla siler.',
        'Eşit olarak işaretle: Seçimde iki ya da daha çok doğru parçası (ya da yay) varsa hepsine aynı eşitlik çentiğini koyar.',
        ESITLIK_MADDESI,
      ],
    },
    {
      nesne: 'Seçili noktalar (iki ya da daha çok)',
      kademeler: ORTA,
      maddeler: [
        'Seçili N noktayı birleştir: Noktaları seçtiğiniz sırayla doğru parçalarıyla birleştirir.',
        'Aralarındaki bağlantıları kaldır: İki ucu da seçili doğru parçalarını siler.',
        'Doğrusal fonksiyon uydur: Seçili noktalara en uygun doğruyu fonksiyon olarak çizer; ipucu çubuğu denklemi ve R² değerini yazar.',
        'A ve B noktalarını birleştir (tek nokta yap): Tam iki nokta seçiliyse ikisini tek noktaya indirir.',
        'BD yayını ölç: Seçili iki nokta aynı çemberin üzerindeyse aralarındaki yayı ölçer.',
      ],
    },
    {
      nesne: 'Seçili noktalar (iki ya da daha çok)',
      kademeler: LISE,
      maddeler: [
        'Seçili N noktayı birleştir: Noktaları seçtiğiniz sırayla doğru parçalarıyla birleştirir.',
        'Aralarındaki bağlantıları kaldır: İki ucu da seçili doğru parçalarını siler.',
        'Doğrusal fonksiyon uydur: Seçili noktalara en küçük kareler yöntemiyle en uygun doğruyu (doğrusal regresyon) fonksiyon olarak çizer.',
        'Noktalara polinom uydur… (N nokta): «Polinomun derecesi» kutusunu açar ve o dereceden en uygun polinomu çizer; N noktaya en çok N − 1. derece uyar. Eğri noktalara bağlıdır.',
        'A ve B noktalarını birleştir (tek nokta yap): Tam iki nokta seçiliyse ikisini tek noktaya indirir.',
        'BD yayını ölç: Seçili iki nokta aynı çemberin üzerindeyse aralarındaki yayı ölçer.',
      ],
    },
    BOS_ALAN_MENUSU_ILK,
    BOS_ALAN_MENUSU,
  ],
  komutlar: [
    { ornek: 'tümünü seç' },
    { ornek: 'seçimi kaldır' },
    { ornek: 'ABC seç', kademeler: OL },
    { ornek: 'A ve B\'yi seç', kademeler: OL },
    { ornek: 'tüm noktaları seç', kademeler: OL },
    { ornek: "A'yı (3;4)'e taşı", kademeler: OL },
    { ornek: "ABC'yi 3 birim yukarı kaydır", kademeler: OL },
    { ornek: "ABC'yi kopyala", kademeler: OL },
    { ornek: 'Seç ve Taşı aracını seç' },
    { ornek: 'seçili noktalara doğrusal regresyon uygula', aciklama: 'Önce noktaları seçin.', kademeler: LISE },
  ],
  ilgili: ['arac-delete', 'arac-point', 'kesfet-secme-duzenleme', 'kesfet-polinom', 'kesfet-klavye-kisayollari'],
};

/* ------------------------------------------------------------------ Sil */

const sil: YardimKonusu = {
  id: 'arac-delete',
  tur: 'arac',
  arac: 'delete',
  kategori: GRUP.duzenleme,
  baslik: 'Sil',
  ozet: 'Tıklanan nesneyi siler. Şekil silinince başka nesnelerin kullanmadığı noktaları da gider; yanlış silme Geri Al ile geri gelir.',
  kademeler: panelKademeleri('delete'),
  anahtarSozcukler: ['sil', 'silgi', 'nesne sil', 'kaldır', 'temizle', 'hepsini sil', 'yanlışı sil'],
  kisayol: kisayolu('delete'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Araçlardan Sil’i seç.',
        'Silmek istediğin şekle ya da noktaya dokun; hemen silinir.',
        'Yanlış sildiysen tuvalin sol üstündeki Geri Al düğmesine bas.',
      ],
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Araç panelinden Sil’i seçin (kısayol Shift+S). Alt çubuk «Silmek istediğiniz nesneye tıklayın» der.',
        'Silinecek nesneye tıklayın; onay sorulmadan silinir.',
        'Bir noktayı silerseniz o noktayı kullanan şekiller de silinir. Bir şekli silerseniz başka nesnelerin kullanmadığı kendi noktaları da gider.',
        'Geri almak için Ctrl+Z.',
      ],
      gorsel: {
        dosya: 'sil-yalnizca-sekil.webp',
        aciklama: 'Sağ tık menüsündeki «Yalnızca şekli sil (noktalar kalsın)» şekli siler, köşeleri bırakır.',
        cekim: 'Kademe: Ortaokul. Sahne: A(0; 0), B(4; 0), C(1; 3) köşeli ABC çokgeni. Çokgenin içine sağ tıklanmış; menünün sonunda kırmızı «Sil» ve «Yalnızca şekli sil (noktalar kalsın)» maddeleri görünüyor, fare ikincisinin üstünde.',
        kademeler: OL,
      },
    },
    {
      baslik: 'Başka silme yolları',
      kademeler: OL,
      maddeler: [
        'Nesneyi Seç ve Taşı ile seçip Delete (ya da Backspace) tuşuna basın; çoklu seçimde hepsi tek adımda silinir.',
        'Nesneye sağ tıklayıp «Sil»i seçin. Yalnız şekli silip noktaları bırakmak için «Yalnızca şekli sil (noktalar kalsın)».',
        'Bağlamlar sekmesindeki «Nesneyi Sil» düğmesi seçili nesneyi siler.',
        'Tuvaldeki ölçme aletini (gönye, açıölçer) kaldırmak için alete sağ tıklayıp «Sil»i seçin ya da alt çubuktaki «Sil» düğmesine basın.',
        'Her şeyi silmek için «tümünü sil» yazın; önce onay penceresi açılır.',
      ],
    },
    {
      baslik: 'Başka silme yolları',
      kademeler: ILK,
      maddeler: [
        'Şekle sağ tıklayıp «Sil»e dokunabilirsin.',
        'Seç ve Taşı ile seçtiğin şekli Delete tuşuyla silebilirsin.',
        'Cetveli, gönyeyi, açıölçeri ya da alan modelini kaldırmak için alttaki çubuktan «Sil»e dokun.',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Herhangi bir nesne',
      kademeler: ILK,
      maddeler: [
        'Sil: Şekli siler.',
        'Yalnızca şekli sil (noktalar kalsın): Şekli siler, köşe noktaları yerinde kalır.',
      ],
    },
    {
      nesne: 'Herhangi bir nesne',
      kademeler: OL,
      maddeler: [
        'Sil (çoklu seçimde «Seçili N nesneyi sil»): Nesneyi ya da seçimin tamamını siler; Delete tuşuyla aynı kural.',
        'Yalnızca şekli sil (noktalar kalsın): Şekli siler, noktaları bırakır. Yalnız varsayılan silme görünür bir noktayı da götürecekse çıkar.',
        'Bu Nesnenin İzini Temizle / Tüm İzleri Temizle: Nesneyi değil, yalnız bıraktığı izleri siler.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'son çizileni sil' },
    { ornek: 'tümünü sil', aciklama: 'Onay penceresi açılır; sahne hemen silinmez.' },
    { ornek: 'A noktasını sil', kademeler: OL },
    { ornek: 'tüm çemberleri sil', kademeler: OL },
    { ornek: 'seçili nesneleri sil', kademeler: OL },
    { ornek: 'ABC üçgenini sil, noktalar kalsın', kademeler: OL },
    { ornek: 'f fonksiyonunu sil', kademeler: OL },
  ],
  ilgili: ['arac-select', 'kesfet-secme-duzenleme'],
};

/* ------------------------------------------------------------------ Sürgü */

const surgu: YardimKonusu = {
  id: 'arac-slider',
  tur: 'arac',
  arac: 'slider',
  kategori: GRUP.duzenleme,
  baslik: 'Sürgü',
  ozet: 'a, b, m, α gibi değişkenler için sürgü (kaydırıcı) ekler. Sürgü fonksiyonlarda ve ölçülerde kullanılır; kaydırınca ya da canlandırınca çizim adım adım değişir.',
  kademeler: panelKademeleri('slider'),
  anahtarSozcukler: [
    'sürgü', 'kaydırıcı', 'parametre', 'değişken', 'animasyon', 'canlandırma', 'oynat', 'sürgüye bağla', 'adım adım', 'slider',
  ],
  kisayol: kisayolu('slider'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Araç panelinden Sürgü’yü seçin (kısayol S). «Parametre Kaydırıcısı Ekle» penceresi hemen açılır.',
        'Türü seçin: Sayı (varsayılan −5 ile 5, adım 1, değer 1), Açı (α, 0° ile 360°, değer 45°) ya da Tam Sayı (n, 1 ile 30, değer 5).',
        '«Değişken Adı (Harf)» kutusuna bir harf yazın (isteğe bağlı bir rakamla: a, b, m, a1, α, β); sıradaki boş harf önerilir.',
        '«Minimum Değer», «Maksimum Değer», «Adım (Step)» ve «Başlangıç Değeri»ni girin; ondalık için 0,5 ya da 0.5 yazılabilir.',
        '«Canlandırma Hızı» ve «Canlandırma Türü»nü (⇔ Salınan, ⇒ Artan, ⇐ Azalan, ⇒ Artan (Bir Kere)) seçip «Kaydırıcıyı Ekle»ye basın. Sürgü tuvalde boş bir yere konur.',
      ],
      gorsel: {
        dosya: 'surgu-ekle-penceresi.webp',
        aciklama: '«Parametre Kaydırıcısı Ekle» penceresi: tür, ad, aralık, adım ve canlandırma ayarları.',
        cekim: 'Kademe: Lise. Boş sahne. Sürgü aracı seçilmiş, «Parametre Kaydırıcısı Ekle» penceresi açık: Sayı türü, ad a, Minimum −5, Maksimum 5, Adım 1, Başlangıç 1, Canlandırma Türü «⇔ Salınan».',
      },
    },
    {
      baslik: 'Sürgüyü kullanmak',
      maddeler: [
        'Değeri değiştirmek için çubuktaki düğmeyi sürükleyin; değer adıma göre ilerler.',
        'Sürgünün üzerine gelince ayar (dişli) ve oynat düğmeleri görünür; oynat sürgüyü canlandırır, canlandırma sürerken Durdur düğmesi görünür kalır.',
        'Seç ve Taşı ile sürgüyü başlığından ya da çubuğundan tutup sürükleyerek yerini değiştirin. Bir şeye bağlı olmayan sürgüye kısa basınca «Kaydırıcı Ayarları» açılır.',
        '«Kaydırıcı Ayarları» penceresi: Genel sekmesinde «Başlangıç», «Bitiş», «Adım», «Mevcut değer» ve sürgünün bağlanacağı «Nesne» ile «Özellik» (kenar, açı, yarıçap …); Konum sekmesinde tuvaldeki X ve Y yeri.',
      ],
    },
    {
      baslik: 'Sürgüyü nerede kullanabilirsiniz',
      kademeler: ORTA,
      maddeler: [
        'Doğrusal fonksiyon: Fonksiyon penceresine m*x + n yazın; m ve n için sürgüler kendiliğinden açılır. Sürgüleri kaydırınca eğim ve kesişim değişir.',
        'Ölçüyü sürgüye bağlama: Doğru parçasına, çokgen kenarına, açıya ya da çembere sağ tıklayıp «Sürgüye bağla ▸ …» seçin; yeni bir sürgü açılır ve o ölçüyü değiştirir.',
        'Var olan sürgüyü bir ölçüye bağlamak için «Kaydırıcı Ayarları»nda Nesne ve Özellik seçin.',
      ],
    },
    {
      baslik: 'Sürgüyü nerede kullanabilirsiniz',
      kademeler: LISE,
      maddeler: [
        'Fonksiyonlar: a*x^2 + b*x + c ya da a*sin(b*x + c) + d yazınca eksik her harf için sürgü kendiliğinden açılır.',
        'Tanım aralığı ve parametrik eğri: Sınıra sürgü adı yazılırsa (ör. üst sınır t) sürgü oynadıkça grafik adım adım çizilir.',
        'Ölçüyü sürgüye bağlama: Doğru parçası, çokgen kenarı ya da köşe açısı, çember ve yay yarıçapı ile merkez açı için sağ tık > «Sürgüye bağla ▸ …».',
        'Sürgüye bağlı döndürme: Döndürme paletindeki «Açı yaz» kutusuna sürgü adı (ör. α) yazılırsa şeklin sürgüyle dönen kopyası çizilir.',
        'Koordinatında sürgü geçen nokta: «P = (a; a^2)» yazılırsa nokta sürgüyle birlikte hareket eder.',
      ],
    },
    {
      baslik: 'İpuçları',
      maddeler: [
        'Ad tek harf olmalıdır (isteğe bağlı bir rakamla); aynı adla ikinci sürgü açılmaz.',
        'Minimum değer maksimum değerden küçük, adım sıfırdan büyük olmalıdır.',
        'Sürgü silinince ona bağlı şekiller son değerlerinde kalır.',
        'Bir sürgünün değerini yazarak da verebilirsiniz: «a = 2» ya da «a’yı 3 yap». Değer aralığın dışındaysa aralık genişletilir.',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Sürgü',
      maddeler: [
        'Animasyonu Aç / Animasyonu Durdur: Sürgüyü canlandırır ya da durdurur.',
        'Animasyon hızı ▸ 0,25× · 0,5× · 1× · 2× · 4×: Canlandırmanın hızını seçer (1× hızda bir tur 8 saniye sürer).',
        'Animasyon yönü ▸ Salınan (artar ve azalır) · Artan · Azalan · Artan (bir kez): Değerin nasıl ilerleyeceğini seçer.',
        'Kopyala · Yapıştır: Sürgünün kopyasını alır ve sağ tıkladığınız yere koyar.',
        'Sil: Sürgüyü siler; ona bağlı şekiller son değerlerinde kalır.',
      ],
    },
    {
      nesne: 'Sürgüye bağlı açı (döndürmeyle kurulmuş)',
      maddeler: [
        'Animasyonu Aç (α) / Animasyonu Durdur: Açıyı sürgüsüyle canlandırır.',
        'Sürgü Değişkenini Değiştir (α)…: Açıyı başka bir sürgüye bağlar.',
        'Sürgü Bağlantısını Kaldır: Açının sürgüyle bağını çözer.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'a kaydırıcısı oluştur' },
    { ornek: '0 ile 10 arasında adımı 0,5 olan b kaydırıcısı' },
    { ornek: 'a = 2', aciklama: 'Sürgü yoksa oluşturur, varsa değerini yazar.' },
    { ornek: "a'yı 3 yap" },
    { ornek: 'a kaydırıcısının aralığını -10 ile 10 yap' },
    { ornek: "a'yı oynat" },
    { ornek: 'animasyonu durdur' },
    { ornek: 'a kaydırıcısının hızını 2 yap' },
    { ornek: 'a kaydırıcısını salınan yap' },
    { ornek: 'a kaç?' },
    { ornek: 'sürgülü doğrusal fonksiyon' },
    { ornek: 'sürgülü dikdörtgen çiz', aciklama: 'Kenarları sürgüye bağlı dikdörtgen.' },
    { ornek: 'Üçgen uzunluklarını kaydırıcıya bağla' },
    { ornek: 'sürgülü parabol oluştur', kademeler: LISE },
    { ornek: 'kenarları a, b ve c olan sürgülü üçgen çiz', kademeler: LISE },
  ],
  ilgili: ['arac-function', 'arac-input_box', 'arac-button', 'kesfet-surgu-animasyon', 'kesfet-fonksiyon-yazimi'],
};

/* ------------------------------------------------------------------ Görünümü Kaydır (El) */

/**
 * El aracı panelde değil tuval şeridindedir (kademeDuzeyleri: PANEL_DISI_ARACLAR) ve her kademede açıktır. Konu `arac`
 * taşımaz: yardım arayüzü araç konusunu panel süzgecinden geçirir (aracGorunurMu('pan') hiçbir kademede true değildir),
 * araç yardım düğmesi de El için açılmaz; konu Keşfet'te ve aramada bulunur.
 */
const gorunumuKaydir: YardimKonusu = {
  id: 'arac-pan',
  tur: 'arac',
  kategori: GRUP.tuval,
  baslik: 'Görünümü Kaydır (El)',
  ozet: 'Tuvali sürükleyerek görünümü kaydırır; nesneler yerinden oynamaz. Tuvalin sol üstündeki el simgeli düğmeyle açılır.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: ['el aracı', 'kaydır', 'görünümü kaydır', 'tuvali kaydır', 'yakınlaştır', 'uzaklaştır', 'zoom', 'ana görünüm', 'ekrana sığdır'],
  kisayol: kisayolu('pan'),
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Tuvalin sol üstündeki el simgeli düğmeye dokun.',
        'Tuvali parmağınla ya da fareyle sürükle: Bütün çizim birlikte kayar, şekiller bozulmaz.',
        'Bitince el düğmesine yeniden dokun ya da Seç ve Taşı’yı seç.',
      ],
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Tuvalin sol üstündeki el simgeli «Görünümü Kaydır (El Aracı)» düğmesine basın (kısayol Shift+N).',
        'Tuvali sürükleyin; bir nesnenin üstünden başlasanız da yalnız görünüm kayar.',
        'Düğmeye yeniden basınca Seç ve Taşı’ya dönülür.',
      ],
      gorsel: {
        dosya: 'gorunumu-kaydir-el-dugmesi.webp',
        aciklama: 'El düğmesi tuvalin sol üstünde, Seç ve Taşı düğmesinin yanındadır; sağ alttaki düğmeler ana görünüme döner ve yakınlaştırır.',
        cekim: 'Kademe: Ortaokul. Sahne: ABC üçgeni. El düğmesi basılı (vurgulu), tuval sağ alta doğru kaydırılmış. Tuvalin sol üst köşesi (Seç ve Taşı, El, Geri Al, Yinele) ve sağ alt köşesi (Ana görünüm, Yakınlaştır, Uzaklaştır) görünür olsun.',
        kademeler: OL,
      },
    },
    {
      baslik: 'Başka yollar',
      kademeler: OL,
      maddeler: [
        'Hangi araç seçili olursa olsun farenin orta tuşuyla ya da Alt tuşu basılıyken sürükleyerek görünüm kaydırılır.',
        'Fare tekerleği yakınlaştırır ve uzaklaştırır; tuvalin sağ altındaki «Yakınlaştır (+)» ve «Uzaklaştır» düğmeleri de aynı işi yapar.',
        'Sağ alttaki ev düğmesi («Ana görünüm») koordinat düzlemini ilk konumuna döndürür.',
        'Boş alana sağ tıklayıp «Tüm Nesneleri Göster»i seçerseniz bütün çizim ekrana sığar.',
        'Sol alttaki «Ölçek %…» yazısı yakınlaştırma oranını gösterir.',
      ],
    },
    {
      baslik: 'Başka yollar',
      kademeler: ILK,
      maddeler: [
        'Fare tekerleğiyle ya da sağ alttaki artı ve eksi düğmeleriyle çizimi büyütüp küçültebilirsin.',
        'Sağ alttaki ev düğmesi görünümü ilk hâline döndürür.',
      ],
    },
  ],
  komutlar: [
    { ornek: 'yakınlaştır' },
    { ornek: 'biraz uzaklaştır' },
    { ornek: 'hepsini ekrana sığdır' },
    { ornek: 'görünümü sıfırla' },
    { ornek: '2 kat yakınlaştır', kademeler: OL },
    { ornek: 'tuvali 3 birim sağa kaydır', kademeler: OL },
    { ornek: 'A noktasını ortala', kademeler: OL },
    { ornek: 'orijine dön', kademeler: OL },
  ],
  ilgili: ['arac-select', 'kesfet-gorunum-ayarlar'],
};

export const DUZENLEME_KONULARI: readonly YardimKonusu[] = [secTasi, sil, surgu, gorunumuKaydir];
