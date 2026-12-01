/**
 * Keşfet: Yazı ve formül; Görseller.
 *
 * Not düzenleyici (TEGM, Aralık 2026: "yazı/not düzenleyicide matematik formül yazma editörü olmalı") yeniden
 * düzenleniyor; burada SON davranış anlatılır: Yazı Ekle → tuvale tıkla → canlı, yanıp sönen imleçli düzenleme alanı;
 * Enter yeni paragraf; Ctrl+Enter ya da «Tuvale Ekle» kaydeder; formül kalıpları boş kutularla eklenir, kutuya tıklanır
 * ya da Tab ile geçilir, her parça yerinde düzenlenir (Enter tamam, Esc vazgeç); simgeler şeridi; (x+1)/(x-1), x^2,
 * sqrt(x), <=, >= gibi hesap makinesi yazımı formüle döner; «Kodu göster» $ … $ kodunu gösterir. Tuvalde not satır
 * kırar, sağ kenardaki tutamaçla genişliği ayarlanır, çift tıklayınca düzenlenir.
 *
 * Görseller: Görsel Ekle aracı ve Ekle > Görsel (her kademe), Ctrl+V ile panodan yapıştırma (panoYapistirma.ts),
 * büyük fotoğrafın küçültülmesi (gorselKucultme.ts), Döndürme / Şekli Döndür paleti ve Yansıma (Canvas.tsx,
 * gorselDonusumu.ts). İlkokulda Yansıt yalnız çokgen seçer; ortaokulda Döndürme aracı yoktur.
 */
import type { YardimKonusu } from '../yardimTurleri';

const yaziFormul: YardimKonusu = {
  id: 'kesfet-yazi-formul',
  tur: 'kesfet',
  kategori: 'Yazı ve formül',
  baslik: 'Yazı, not ve formül yazma',
  ozet: 'Tuvale soru, açıklama ve matematik formülü yazmak; formül kalıpları, simgeler ve notu düzenleme.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: [
    'yazı', 'yazı yaz', 'yazı ekle', 'metin', 'not', 'not ekle', 'soru yaz', 'açıklama', 'formül', 'formül yaz',
    'matematik yazısı', 'kesir yaz', 'üs', 'karekök yaz', 'kök', 'mutlak değer', 'integral', 'limit', 'toplam sembolü',
    'vektör', 'simge', 'sembol', 'pi', 'paragraf', 'satır', 'notu düzenle', 'latex', 'kodu göster', 'yazı genişliği',
  ],
  bolumler: [
    {
      baslik: 'Yazı ekle',
      kademeler: ['ilkokul'],
      adimlar: [
        'Yazı Ekle aracını seç.',
        'Yazının duracağı yere dokun. Bir pencere açılır ve yazma alanında imleç yanıp söner.',
        'Yazını yaz. Yeni satıra geçmek için Enter’a bas.',
        '«Tuvale Ekle»ye dokun. Yazın tuvalde görünür.',
      ],
      gorsel: {
        dosya: 'kesfet-ilkokul-yazi.webp',
        aciklama: 'İlkokulda tuvale yazı eklemek',
        cekim: 'İlkokul oturumu; kareli zeminde bir kare çiz; Yazı Ekle ile karenin üstüne «Bu karenin çevresi kaç birim?» yaz ve ekle; yazı ve kare görünürken çek.',
        kademeler: ['ilkokul'],
      },
    },
    {
      baslik: 'Kesir yaz',
      kademeler: ['ilkokul'],
      metin: 'Yazı penceresindeki «Kesir» düğmesine dokun: üstte ve altta iki boş kutu gelir. Üstteki kutuya payı, alttakine paydayı yaz. 3/4 yazarsan da kesre dönüşür.',
    },
    {
      baslik: 'Yazını düzelt',
      kademeler: ['ilkokul'],
      maddeler: [
        'Yazının üzerine iki kez dokun: pencere yeniden açılır.',
        'Yazıyı sürükleyerek başka yere taşıyabilirsin.',
        'Yazının sağ kenarındaki tutamacı sürükleyerek genişliğini değiştir; yazı yeni satırlara kendiliğinden geçer.',
      ],
    },
    {
      baslik: 'Yazı ve not ekleme',
      kademeler: ['ortaokul', 'lise'],
      adimlar: [
        'Yazı Ekle aracını (T) seçin ya da Ekle > «Metin»e basın.',
        'Notun duracağı yere tıklayın. Açılan pencerede canlı bir düzenleme alanı vardır; imleç yanıp söner, yazdığınız not tuvalde göründüğü gibi görünür.',
        'Düz metni ve paragrafları doğrudan yazın; Enter yeni paragraf açar.',
        'Ctrl+Enter’a ya da «Tuvale Ekle»ye basınca not tuvale eklenir.',
      ],
      gorsel: {
        dosya: 'kesfet-not-duzenleyici.webp',
        aciklama: 'Not düzenleyici: düzenleme alanı, formül kalıpları ve simgeler',
        cekim: 'Lise oturumu; Yazı Ekle ile tuvale tıkla; «Pisagor bağıntısı:» yaz, Enter, sonra Üs kalıbıyla a² + b² = c² formülünü kur; c kutusu seçiliyken pencerenin tamamını çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Formül kalıpları',
      kademeler: ['ortaokul'],
      maddeler: [
        'Pencerenin formül şeridinde Kesir, Üs, Alt indis, Karekök, n. dereceden kök, Mutlak değer, Parantez, Vektör, Doğru parçası, Açının ölçüsü ve Yay kalıpları vardır.',
        'Kalıba basınca formül boş kutularla eklenir. Kutuya tıklayın ya da Tab ile sonraki kutuya geçip doldurun.',
        'Formülün herhangi bir parçasına tıklayınca o parça yerinde düzenlenir: Enter tamam, Esc vazgeç.',
      ],
    },
    {
      baslik: 'Formül kalıpları',
      kademeler: ['lise'],
      maddeler: [
        'Formül şeridinde Kesir, Üs, Alt indis, Karekök, n. dereceden kök, Mutlak değer, Parantez, Toplam, İntegral, Limit, Vektör, Doğru parçası, Açının ölçüsü, Yay, Kombinasyon ve Logaritma kalıpları vardır.',
        'Kalıba basınca formül boş kutularla eklenir. Kutuya tıklayın ya da Tab ile sonraki kutuya geçip doldurun.',
        'Formülün herhangi bir parçasına tıklayınca o parça yerinde düzenlenir: Enter tamam, Esc vazgeç.',
      ],
      gorsel: {
        dosya: 'kesfet-formul-kaliplari.webp',
        aciklama: 'Formül kalıpları şeridi ve boş kutulu integral',
        cekim: 'Lise oturumu; Yazı Ekle ile tuvale tıkla; İntegral kalıbına bas, alt sınır kutusu seçili ve boş kalsın; kalıp şeridi ile düzenleme alanını kırparak çek.',
        kademeler: ['lise'],
      },
    },
    {
      baslik: 'Simgeler ve hesap makinesi yazımı',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Simgeler şeridinde π, θ, α, β, Δ, ∠, °, ±, ≤, ≥, ≠, ≈, ×, ÷, ∞, ∈, ⊂, ∪, ∩, ∅, ℝ, ℕ, ℤ, ℚ, ⇒, ⇔, ⊥, ∥, ², ³ gibi simgeler vardır; basınca imlecin olduğu yere eklenir.',
        'Hesap makinesindeki gibi yazdıklarınız da formüle döner: (x+1)/(x-1) kesir, x^2 üs, sqrt(x) karekök olur; <= ve >= yazınca ≤ ve ≥ görünür.',
      ],
    },
    {
      baslik: 'Kodu göster',
      kademeler: ['ortaokul', 'lise'],
      metin:
        '«Kodu göster» notun yazı kodunu açar: formüller $ … $ arasında LaTeX’e benzer bir yazımla durur (ör. $\\frac{a}{b}$, $\\sqrt{x}$, $m(\\widehat{ABC})$). Kodu doğrudan da düzenleyebilirsiniz; «Kodu gizle» düzenleme alanına döner.',
    },
    {
      baslik: 'Not tuvalde',
      kademeler: ['ortaokul', 'lise'],
      maddeler: [
        'Not kendi genişliğinde yeni satırlara geçer. Notun sağ kenarındaki tutamacı sürükleyerek genişliğini ayarlayın.',
        'Notu düzenlemek için üzerine çift tıklayın, sağ tıklayıp «Metni düzenle…»yi seçin ya da Nesneler sekmesinde notun adına tıklayın.',
        'Notu Seç ve Taşı ile sürükleyerek taşıyın; Sil aracıyla ya da sağ tık > «Sil» ile silin.',
      ],
      gorsel: {
        dosya: 'kesfet-not-tuvalde.webp',
        aciklama: 'Formüllü not ve genişlik tutamacı',
        cekim: 'Lise oturumu; tuvale iki paragraflık, içinde kesir ve karekök olan bir not ekle; notu seç; sağ kenardaki genişlik tutamacı görünürken notu çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
  ],
  sagTik: [
    {
      nesne: 'Yazı (not)',
      kademeler: ['ortaokul', 'lise'],
      maddeler: ['Metni düzenle…: Not penceresini açar.', 'Kopyala, Sil.'],
    },
  ],
  komutlar: [
    { ornek: 'Merhaba yazısı ekle' },
    { ornek: '"Merhaba" yazısı ekle', kademeler: ['ortaokul', 'lise'] },
    { ornek: '(2,3) noktasına "tepe" yaz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'A noktasının yanına "köşe" notu ekle', kademeler: ['ortaokul', 'lise'] },
    { ornek: '"Alan = 12" yazısını kırmızı yaz', kademeler: ['ortaokul', 'lise'] },
    { ornek: 'yazıyı "Merhaba" olarak değiştir', kademeler: ['ortaokul', 'lise'] },
  ],
  ilgili: ['kesfet-gorsel', 'kesfet-secme-duzenleme', 'arac-text'],
};

const gorsel: YardimKonusu = {
  id: 'kesfet-gorsel',
  tur: 'kesfet',
  kategori: 'Görseller',
  baslik: 'Görsel ekleme, yapıştırma ve dönüştürme',
  ozet: 'Bilgisayardan resim eklemek, Ctrl+V ile yapıştırmak; görseli taşımak ve dönüştürmek.',
  kademeler: ['ilkokul', 'ortaokul', 'lise'],
  anahtarSozcukler: [
    'görsel', 'resim', 'fotoğraf', 'görsel ekle', 'resim ekle', 'yapıştır', 'ctrl+v', 'ekran görüntüsü', 'pano',
    'resmi döndür', 'resmi yansıt', 'ayna görüntüsü', 'örüntü', 'süsleme', 'desen',
  ],
  bolumler: [
    {
      baslik: 'Resim ekle',
      kademeler: ['ilkokul'],
      adimlar: [
        'Görsel Ekle aracını seç.',
        'Resmin duracağı yere dokun ve bilgisayardan bir resim seç.',
        'Resim tuvale gelir. Seç ve Taşı ile sürükleyerek yerini değiştirebilirsin.',
      ],
    },
    {
      baslik: 'Resmi döndür',
      kademeler: ['ilkokul'],
      metin: 'Şekli Döndür aracını seç ve resme dokun. Yönü seç, sonra «Çeyrek dönüş», «Yarım dönüş» ya da «Tam dönüş»e dokun.',
    },
    {
      baslik: 'Görsel ekleme',
      kademeler: ['ortaokul', 'lise'],
      adimlar: [
        'Görsel Ekle aracını (Shift+F) seçin ya da Ekle > «Görsel»e basın.',
        'Görselin duracağı yere tıklayın ve bilgisayarınızdan bir resim dosyası seçin.',
        'Görsel tıkladığınız yerde, en çok 6 birim genişliğinde ve oranı korunarak açılır; adı dosya adıdır.',
      ],
    },
    {
      baslik: 'Resmi yapıştır',
      kademeler: ['ilkokul'],
      metin: 'Bir resmi kopyaladıysan tuvale dokun ve Ctrl ile V tuşlarına birlikte bas. Resim tuvalin ortasına gelir.',
    },
    {
      baslik: 'Kopyalayıp yapıştırma',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Bir resmi kopyalayın ya da ekran görüntüsü alın, sonra tuvale tıklayıp Ctrl+V’ye basın. Resim görünen alanın ortasına «Yapıştırılan görsel» adıyla eklenir.',
    },
    {
      baslik: 'Büyük fotoğraflar küçültülür',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Büyük fotoğraflar eklenirken en uzun kenarı 1280 piksel olacak biçimde küçültülür; böylece kayıt dosyası ve paylaşım bağlantısı gereksiz büyümez. Yine de görseller bağlantıyı en çok uzatan şeydir.',
    },
    {
      baslik: 'Döndürme',
      kademeler: ['lise'],
      metin:
        'Döndürme aracıyla görsele tıklayın: palet görselin kendi merkezinde açılır. Tutamacı çevirin, hazır derecelere tıklayın ya da «Açı yaz» ile açıyı girin. Merkezi bir noktaya taşırsanız görsel o nokta etrafında döner.',
      gorsel: {
        dosya: 'kesfet-gorsel-dondurme.webp',
        aciklama: 'Görselin döndürme paleti',
        cekim: 'Lise oturumu; tuvale bir ok resmi yapıştır (Ctrl+V); Döndürme aracıyla görsele tıkla, 45° döndür; palet ve görsel görünürken çek.',
        kademeler: ['lise'],
      },
    },
    {
      baslik: 'Yansıtma',
      kademeler: ['ortaokul', 'lise'],
      metin:
        'Yansıma aracıyla önce görsele, sonra bir doğruya, doğru parçasına, ışına ya da noktaya tıklayın; ya da üstteki çubuktan «x ekseni», «y ekseni», «y = x», «y = −x» ya da «Orijin»i seçin. Görselin ayna görüntüsü «… (yansıma)» adıyla yeni bir görsel olarak eklenir.',
      gorsel: {
        dosya: 'kesfet-gorsel-yansima.webp',
        aciklama: 'Görselin bir doğruya göre yansıması',
        cekim: 'Ortaokul oturumu; tuvale bir kelebek kanadı resmi yapıştır; x = 0 dikey doğrusunu çiz (“x = 0 doğrusunu çiz”); Yansıma ile görsele, sonra doğruya tıkla; iki görsel ve doğru görünürken çek.',
        kademeler: ['ortaokul', 'lise'],
      },
    },
    {
      baslik: 'Örüntü kurma',
      kademeler: ['ortaokul'],
      metin:
        'Görseli seçip Ctrl+C ve Ctrl+V ile kopyalayın, kopyaları sürükleyerek dizin; yansıtarak yönlerini değiştirin ve örüntü ya da süsleme kurun. Kopyaları yerleştirirken ızgara ve eksenler yol gösterir.',
    },
    {
      baslik: 'Örüntü kurma',
      kademeler: ['lise'],
      metin:
        'Görseli seçip Ctrl+C ve Ctrl+V ile kopyalayın, kopyaları sürükleyerek dizin; yansıtma ve döndürmeyle yönlerini değiştirerek örüntü, süsleme ya da dönüşüm dizisi kurun. Kopyaları yerleştirirken ızgara ve eksenler yol gösterir.',
    },
    {
      baslik: 'Örüntü yap',
      kademeler: ['ilkokul'],
      metin: 'Resmi kopyala, yapıştır ve kopyayı yanına sürükle. Kopyaları Şekli Döndür ile çevirerek bir örüntü oluştur.',
    },
  ],
  komutlar: [
    { ornek: 'resim ekle', aciklama: 'Görsel Ekle aracını seçer; dosyayı siz seçersiniz.' },
    { ornek: 'görsel ekle' },
  ],
  ilgili: ['kesfet-donusumler', 'kesfet-paylasma', 'kesfet-yazi-formul', 'arac-image'],
};

export const KESFET_YAZI_GORSEL: readonly YardimKonusu[] = [yaziFormul, gorsel];
