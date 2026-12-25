/**
 * 5. sınıf: aritmetik işlem adımları ve tarla. Programlarda değişken ve atama (←) yoktur; sayaç, toplayıcı ve
 * örüntü kuralı 6. sınıftadır (sinif6Degisken.ts).
 * Doğal dil, sözde kod, akış şeması ve gerçek işlem tablosu aynı programı gösterir.
 * Tamamlanma için çalışan kodun yanında işlem sonucu ve matematiksel açıklama aranır.
 *
 *   1. İşlem adımları         kırtasiye tutarı: adımları sıraya diz, erken toplama       MAT.5.2.4 · 5.1.2
 *   2. Tarlayı ek             alanı sıra sıra tarama                                     MAT.5.4.2 · 5.4.3 · 5.4.4
 */
import { ifadeKur, programKur, type BlokSablonu, type KisaBlok } from './program';
import { bahce, type DunyaTanimi, type Hedef } from './dunya';
import type { Iz } from './yorumlayici';
import type { Gorev, Unite } from './gorev';

const k = (liste: KisaBlok[], onek: string) => programKur(liste, onek);

const ILERI: BlokSablonu = { tur: 'eylem', eylem: 'ileri' };
const SAGA: BlokSablonu = { tur: 'eylem', eylem: 'sagaDon' };
const SOLA: BlokSablonu = { tur: 'eylem', eylem: 'solaDon' };
const EK: BlokSablonu = { tur: 'eylem', eylem: 'ek' };

// ---------------------------------------------------------------------------
// 1. İşlem adımları
// ---------------------------------------------------------------------------

/** Adlı işlem adımı: "Kalem tutarını bul: 3 × 15" */
const KALEM: KisaBlok = ['yaz', [[3, '×', 15]], 'Kalem tutarını bul'];
const DEFTER: KisaBlok = ['yaz', [[2, '×', 40]], 'Defter tutarını bul'];
const TUTARLAR: KisaBlok = ['yaz', [[45, '+', 80]], 'İki tutarı topla'];
const SONUC: KisaBlok = ['yaz', [125], 'Sonucu yaz'];

const ISLEM_KUTUSU: BlokSablonu[] = [
  { tur: 'yaz', ifadeler: [ifadeKur([45, '+', 80])], etiket: 'İki tutarı topla' },
  { tur: 'yaz', ifadeler: [ifadeKur([2, '×', 40])], etiket: 'Defter tutarını bul' },
  { tur: 'yaz', ifadeler: [ifadeKur(125)], etiket: 'Sonucu yaz' },
  { tur: 'yaz', ifadeler: [ifadeKur([3, '×', 15])], etiket: 'Kalem tutarını bul' },
];
const KALEM_45 = 'Kalem tutarını bul: 45';
const DEFTER_80 = 'Defter tutarını bul: 80';
const SON_IKI = ['İki tutarı topla: 125', 'Sonucu yaz: 125'];
/** İlk iki adım (kalem ve defter tutarı) yer değiştirebilir: ikisi de yalnız verilen sayıları kullanır */
const TUTAR_HEDEFI: Hedef = { cikti: [KALEM_45, DEFTER_80, ...SON_IKI], ciktiSirasiz: 2, ciktiGizli: true };
const kirtasiye = (id: string): DunyaTanimi => ({ id, ad: 'Kırtasiye', bitkiler: [], tezgah: { adimListesi: true } });
const TUTAR_CUMLESI = '3 × 15 = 45 lira, 2 × 40 = 80 lira; 45 + 80 = 125 lira.';

const ISLEM_GOREVLERI: Gorev[] = [
  {
    id: 's5-islem-1',
    tur: 'yaz',
    baslik: 'Kırtasiye tutarı',
    yonerge: 'Kırtasiyede bir kalem 15 lira, bir defter 40 lira. 3 kalem ve 2 defterin tutarını bulan adımları sıraya diz.',
    dunya: kirtasiye('s5-islem-d1'),
    hedef: TUTAR_HEDEFI,
    bitkiAdi: 'bitki',
    aracKutusu: ISLEM_KUTUSU,
    baslangic: 'bos',
    cozum: k([KALEM, DEFTER, TUTARLAR, SONUC], 's5i1-'),
    ipuclari: ['Soruda 15 ve 40 verilmiş; 45 ve 80 verilmemiş. 45’i ve 80’i hangi adımlar buluyor?', 'Önce kalemlerin ve defterlerin tutarını bul. Sonra iki tutarı topla, en sonda sonucu yaz.'],
    basari: () => `Oldu! ${TUTAR_CUMLESI}`,
    kazanimlar: ['MAT.5.2.4', 'MAT.5.1.2'],
  },
  {
    id: 's5-islem-2',
    tur: 'hata',
    baslik: 'Erken toplama',
    yonerge: 'Bu kod 3 kalem (tanesi 15 lira) ve 2 defterin (tanesi 40 lira) tutarını bulacak. Bir adımın yeri yanlış. Hatayı bul, düzelt.',
    dunya: kirtasiye('s5-islem-d2'),
    hedef: TUTAR_HEDEFI,
    bitkiAdi: 'bitki',
    aracKutusu: ISLEM_KUTUSU,
    baslangic: k([KALEM, TUTARLAR, DEFTER, SONUC], 's5i2h-'),
    cozum: k([KALEM, DEFTER, TUTARLAR, SONUC], 's5i2-'),
    ipuclari: ['"İki tutarı topla" adımında 80 var. 80’i hangi adım buluyor?', '"Defter tutarını bul" adımını "İki tutarı topla" adımının üstüne taşı.'],
    basari: () => `Buldun! Toplamadan önce iki tutar da bulunmalı: ${TUTAR_CUMLESI}`,
    kazanimlar: ['MAT.5.2.4', 'MAT.5.1.2'],
  },
  {
    id: 's5-islem-3',
    tur: 'kurgu',
    baslik: 'Önce defter',
    yonerge: 'Aynı alışverişte bu kez önce defterlerin tutarını bul. Kodunu düzelt. Sonuç değişecek mi?',
    dunya: kirtasiye('s5-islem-d3'),
    hedef: { cikti: [DEFTER_80, KALEM_45, ...SON_IKI], ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: ISLEM_KUTUSU,
    baslangic: 'onceki',
    cozum: k([DEFTER, KALEM, TUTARLAR, SONUC], 's5i3-'),
    ipuclari: ['Hangi iki adımın yeri değişirse defter başa gelir?', '"Defter tutarını bul" adımını en üste taşı; öbür adımlar yerinde kalsın.'],
    basari: () => 'Oldu! Sonuç değişmedi: 125 lira. İki tutarı bulma adımları yer değiştirebilir; toplama ise ikisinden sonra gelmeli.',
    kazanimlar: ['MAT.5.2.4', 'MAT.5.1.2'],
  },
];

// ---------------------------------------------------------------------------
// 2. Tarlayı ek
// ---------------------------------------------------------------------------

const TARLA_KUTUSU: BlokSablonu[] = [ILERI, SAGA, SOLA, EK, { tur: 'tekrarlaKez', kez: 4 }];
const TARLA_HEDEFI: Hedef = { boyamayiTamamla: true, cikistaBitir: false };
const TARLA = { boyaTuru: 'ek' as const, adimIzi: false };

/** Ekilecek alanın eni ve boyu (hedef karelerin kapladığı dikdörtgen) ve ekilen kare sayısı */
function tarla(iz: Iz): { en: number; boy: number; alan: number } {
  const g = iz.son.izgara;
  const xs = new Set<number>();
  const ys = new Set<number>();
  g.boyaHedef.forEach((v, h) => {
    if (v) {
      xs.add(h % g.en);
      ys.add(Math.floor(h / g.en));
    }
  });
  return { en: xs.size, boy: ys.size, alan: iz.son.boyali.length };
}

/** Bir sıra: `adim` kez (ek, ileri), sonra son kareye ek */
const sira = (adim: number): KisaBlok[] => [['kez', adim, ['ek', 'ileri']], 'ek'];
/** Gidiş ve dönüş sırası; sonunda robot bir alttaki sıranın başına geçer */
const ciftSira = (adim: number): KisaBlok[] => [...sira(adim), 'sagaDon', 'ileri', 'sagaDon', ...sira(adim), 'solaDon', 'ileri', 'solaDon'];

// Tarlanın çevresi yol: sıra sonunda yapılan fazladan dönüş robotu çite çarptırmaz
const TARLA_IKI = bahce('s5-tarla-d1', 'İki sıralık tarla', ['.......', '.boooo.', '.ooooo.', '.......'], TARLA);
const TARLA_DORT = bahce('s5-tarla-d2', 'Dört sıralık tarla', ['.......', '.boooo.', '.ooooo.', '.ooooo.', '.ooooo.', '.......'], TARLA);
// Doğu ve batı yanı çit: fazladan adım robotu çite çarptırır
const TARLA_CITLI = bahce('s5-tarla-d3', 'Çitli tarla', ['booooo', 'oooooo', 'oooooo', 'oooooo', '......'], TARLA);
const TARLA_BUYUK = bahce('s5-tarla-d4', 'Büyük tarla', ['boooooo', 'ooooooo', 'ooooooo', 'ooooooo', '.......'], TARLA);

const TARLA_TAHMIN_KODU = k([['kez', 2, ciftSira(6)]], 's5e5-');

const TARLA_GOREVLERI: Gorev[] = [
  {
    id: 's5-tarla-1',
    tur: 'yaz',
    baslik: 'İki sıra',
    yonerge: 'Robot tarlanın her karesine bir tohum eksin. Önce birinci sırayı ek; sıranın sonunda dön, ikinci sırayı geri gelerek ek.',
    dunya: TARLA_IKI,
    hedef: TARLA_HEDEFI,
    bitkiAdi: 'bitki',
    aracKutusu: TARLA_KUTUSU,
    baslangic: 'bos',
    cozum: k([...sira(4), 'sagaDon', 'ileri', 'sagaDon', ...sira(4)], 's5e1-'),
    ipuclari: [
      'Bir sırada 5 kare var. Robot kaç kez ilerlemeli? İlk kareden son kareye 4 adım var.',
      '"4 kez tekrarla" içine "tohum ek" ve "ileri git" koy; tekrardan sonra son kareye de tohum ek.',
      'Sıranın sonunda: Sağa dön, ileri git, sağa dön. Sonra aynı sırayı yeniden kur.',
    ],
    basari: (iz) => {
      const t = tarla(iz);
      return `Oldu! Robot ${t.alan} kareye tohum ekti: ${t.en} × ${t.boy} = ${t.en * t.boy}.`;
    },
    soru: {
      metin: 'Tarlanın alanı kaç birim kare?',
      birim: 'birim kare',
      cevap: (iz) => tarla(iz).alan,
      sonrasi: 'Alan = en × boy = 5 × 2 = 10 birim kare.',
      yonlendirme: 'Ekilen her kare 1 birim karedir. Kaç kare ekildi?',
    },
    kazanimlar: ['MAT.5.4.2'],
  },
  {
    id: 's5-tarla-2',
    tur: 'kurgu',
    baslik: 'Dört sıra',
    yonerge: 'Bu tarla dört sıra. Kodunu düzelt. Aynı blokları yeniden dizme: İki sıralık parçayı tekrarla.',
    dunya: TARLA_DORT,
    hedef: TARLA_HEDEFI,
    bitkiAdi: 'bitki',
    aracKutusu: TARLA_KUTUSU,
    baslangic: 'onceki',
    cozum: k([['kez', 2, ciftSira(4)]], 's5e2-'),
    enCokBlok: 16,
    ipuclari: [
      'İki sıra ekince robotu bir alttaki sıranın başına getir: Sola dön, ileri git, sola dön.',
      'Bütün kodu "2 kez tekrarla" bloğunun içine al.',
    ],
    basari: (iz) => {
      const t = tarla(iz);
      return `Oldu! İki sıralık parça 2 kez tekrarlandı: ${t.en} × ${t.boy} = ${t.alan} kare ekildi.`;
    },
    soru: {
      metin: 'Tarla bir sıra daha uzun olsaydı kaç kareye tohum ekilirdi?',
      birim: 'kare',
      cevap: (iz) => tarla(iz).en * (tarla(iz).boy + 1),
      sonrasi: '5 × 5 = 25 birim kare.',
      yonlendirme: 'Yeni tarlanın eni 5, boyu 5 kare olurdu.',
    },
    kazanimlar: ['MAT.5.4.2', 'MAT.5.4.4'],
  },
  {
    id: 's5-tarla-3',
    tur: 'hata',
    baslik: 'Yanlış dönüş',
    yonerge: 'Robot bir sıranın sonunda yanlış yöne dönüyor. Adım adım çalıştır, hatayı bul, düzelt.',
    dunya: TARLA_DORT,
    hedef: TARLA_HEDEFI,
    bitkiAdi: 'bitki',
    aracKutusu: TARLA_KUTUSU,
    baslangic: k([['kez', 2, [...sira(4), 'solaDon', 'ileri', 'solaDon', ...sira(4), 'solaDon', 'ileri', 'solaDon']]], 's5e3h-'),
    cozum: k([['kez', 2, ciftSira(4)]], 's5e3-'),
    ipuclari: ['Robotun yerine geç: Birinci sıranın sonunda ikinci sıra senin hangi yanında?', 'Birinci sıranın sonunda iki kez sağa dönülür: Sağa dön, ileri git, sağa dön.'],
    basari: (iz) => `Buldun! Sıranın sonunda robot tarlanın içine doğru dönmeli. ${tarla(iz).alan} kare ekildi.`,
    kazanimlar: ['MAT.5.4.2'],
  },
  {
    id: 's5-tarla-4',
    tur: 'hata',
    baslik: 'Çite çarpan robot',
    yonerge: 'Bu tarlanın her sırasında 6 kare var. Robot çite çarpıyor. Hatayı bul, düzelt.',
    dunya: TARLA_CITLI,
    hedef: TARLA_HEDEFI,
    bitkiAdi: 'bitki',
    aracKutusu: TARLA_KUTUSU,
    baslangic: k([['kez', 2, ciftSira(6)]], 's5e4h-'),
    cozum: k([['kez', 2, ciftSira(5)]], 's5e4-'),
    ipuclari: ['6 kareyi ekmek için robot kaç adım atmalı? Parmağınla say: ilk kareden son kareye.', '6 kare için 5 adım yeter: "6 kez tekrarla" bloklarındaki sayıyı 5 yap.'],
    basari: (iz) => {
      const t = tarla(iz);
      return `Buldun! ${t.en} kare için ${t.en - 1} adım yeter. ${t.en} × ${t.boy} = ${t.alan} kare ekildi.`;
    },
    kazanimlar: ['MAT.5.4.2'],
  },
  {
    id: 's5-tarla-5',
    tur: 'tahmin',
    baslik: 'Kaç tohum?',
    yonerge: 'Kodu oku: Robot her sırada kaç kareye tohum ekiyor, kaç sıra var? Sonra çalıştır.',
    dunya: TARLA_BUYUK,
    hedef: TARLA_HEDEFI,
    bitkiAdi: 'bitki',
    aracKutusu: TARLA_KUTUSU,
    baslangic: TARLA_TAHMIN_KODU,
    cozum: TARLA_TAHMIN_KODU,
    ipuclari: ['Bir sırada 6 adım var; kaç kareye ekiliyor?', 'Bir sıradaki kare sayısını sıra sayısıyla çarp.'],
    basari: (iz) => {
      const t = tarla(iz);
      return `Oldu! ${t.en} × ${t.boy} = ${t.alan} kare ekildi.`;
    },
    tahmin: {
      metin: 'Robot kaç kareye tohum ekecek?',
      birim: 'kare',
      cevap: (iz) => tarla(iz).alan,
      sonrasi: 'Bir sırada 7 kare, 4 sıra: 7 × 4 = 28.',
      yonlendirme: '6 adımda 7 kare ekilir. Kaç sıra var?',
    },
    soru: {
      metin: 'Tarlanın çevresine tel çekilecek. Kaç birim tel gerekir?',
      birim: 'birim',
      cevap: (iz) => 2 * (tarla(iz).en + tarla(iz).boy),
      // Uzman (4. tur, satır 115): parantez içi açıklama "alan yüzey büyüklüğünü, çevre kenar uzunluklarını ölçer"
      sonrasi: 'Çevre = 7 + 4 + 7 + 4 = 22 birim. Alan yüzeyin büyüklüğünü ölçer (28 birim kare), çevre ise kenar uzunluklarını ölçer (22 birim).',
      yonlendirme: 'Çevre, dört kenarın uzunlukları toplamıdır: 7 + 4 + 7 + 4.',
    },
    kazanimlar: ['MAT.5.4.3', 'MAT.5.4.4'],
  },
];

// ---------------------------------------------------------------------------
// Üniteler
// ---------------------------------------------------------------------------

const ORTAK = { sinif: 5, kademe: 'Mühendis adası', gorunum: 'blok' as const, sesliYonerge: false };

export const SINIF5: readonly Unite[] = [
  {
    ...ORTAK,
    id: 's5-islem',
    no: 1,
    ad: 'İşlem adımları',
    tema: 'Kırtasiye',
    yeniKavram: 'Bir hesabı işlem adımlarına ayırma ve adımların sırası',
    oncedenBilinen: 'Adımları sıraya dizme (1. sınıf), çarpma ve toplama',
    kalip: 'islem-adimlari',
    kazanimlar: ['MAT.5.2.4', 'MAT.5.1.2'],
    sure: '1 ders saati',
    gorevler: ISLEM_GOREVLERI,
    fissiz: {
      ad: 'Kırtasiye fişi',
      amac: 'Bir hesabın adımlarını sıraya dizmek; bir adımın, kullandığı sayıyı bulan adımdan sonra gelmesi gerektiğini görmek.',
      sure: '10 dakika',
      roller: ['Dört öğrenci birer adım kartı taşır ve kendi adımını hesaplar.', 'Sınıf programcıdır; kartların sırasını söyler.'],
      adimlar: [
        'Tahtaya soruyu yazın: Bir kalem 15 lira, bir defter 40 lira. 3 kalem ve 2 defterin tutarı kaç lira?',
        'Dört adım kartını karışık sırayla dağıtın; öğrenciler kartları görünecek biçimde tutar.',
        'Sınıf kartların sırasını söyler. Her öğrenci sırası gelince işlemini yapar, bulduğu sayıyı tahtaya yazar.',
        '"İki tutarı topla" kartını öne alın. Sınıf bu adımın neden hesaplanamadığını açıklar.',
        'Kalem ve defter kartlarının yerini değiştirin; sonucun değişip değişmediğini konuşun.',
      ],
      hazirlik: 'Adım kartlarını kesin. Tahtaya kalem ve defterin fiyatını yazın.',
      kartlar: [
        { komut: 'İŞLEM', aciklama: 'Kalem tutarını bul: 3 × 15.', adet: 1 },
        { komut: 'İŞLEM', aciklama: 'Defter tutarını bul: 2 × 40.', adet: 1 },
        { komut: 'İŞLEM', aciklama: 'İki tutarı topla: 45 + 80.', adet: 1 },
        { komut: 'YAZDIR', aciklama: 'Sonucu yaz: 125.', adet: 1 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci bir alışveriş hesabını işlem adımlarına ayırır, adımları doğru sıraya dizer ve hangi adımların yer değiştirebileceğini açıklar.',
      dersler: [
        { baslik: '1 ders', metin: 'Fişsiz "Kırtasiye fişi" (10 dk), ardından 1. görev bireysel, 2. görev (hatayı bul) ikişerli. 3. görevde iki adımın yeri değişir; sonucun neden aynı kaldığı sınıfça konuşulur.' },
      ],
      yanilgilar: [
        { ad: 'Bulunmamış sayıyı kullanmak', metin: 'Toplamayı iki tutar bulunmadan yapmak. 80 soruda verilmemiştir; "Defter tutarını bul" adımında ortaya çıkar (2. görev).' },
        { ad: 'Sıranın hep tek olduğunu sanmak', metin: 'Kalem ve defter adımları birbirine bağlı değildir, yer değiştirebilir (3. görev). Toplama ikisine de bağlıdır.' },
        { ad: 'Adedi unutmak', metin: '15 + 40 = 55 yazmak: Bu, bir kalem ile bir defterin tutarıdır. Soru 3 kalem ve 2 defteri sorar.' },
      ],
      sorular: [
        '45 ve 80 soruda yok. Bu sayılar nereden geldi?',
        'Hangi adımların yeri değişince sonuç aynı kalıyor?',
        '"İki tutarı topla" adımı neden en başta olamaz?',
        'Bütün hesabı tek satırda nasıl yazarsınız?',
      ],
      celdiriciler: 'Araç kutusunda yalnız gereken dört adım vardır, ama sıraları karışıktır. Öğrenci işlemi değil, adımların birbirine bağlı olduğunu düşünür.',
    },
  },
  {
    ...ORTAK,
    id: 's5-tarla',
    no: 2,
    ad: 'Tarlayı ek',
    tema: 'Tarla',
    yeniKavram: 'Alanı sıra sıra tarama (yılan deseni)',
    oncedenBilinen: 'Tekrarla ve iç içe tekrar (4. sınıf)',
    kalip: 'yilan',
    kazanimlar: ['MAT.5.4.2', 'MAT.5.4.3', 'MAT.5.4.4'],
    sure: '2 ders saati',
    gorevler: TARLA_GOREVLERI,
    fissiz: {
      ad: 'İnsan traktör',
      amac: 'Bir alanı eksiksiz ve üst üste gelmeden dolaşmanın yolunu bedenle bulmak; ekilen kare sayısının alan olduğunu görmek.',
      sure: '15 dakika',
      roller: ['Bir öğrenci traktör olur; her karede bir fasulye (tohum) bırakır.', 'Sınıf programcıdır; kartları tahtaya dizer.'],
      adimlar: [
        'Yere bantla 4 × 3 karelik bir tarla çizin.',
        'Programcılar birinci sırayı kodlar: tohum ek, ileri git… Sıranın sonunda traktör nasıl döner?',
        'Traktör programı uygular; bir kare boş kalırsa ya da iki kez ekilirse sınıf söyler.',
        'Sınıf tekrar eden parçayı bulur: gidiş sırası, dönüş, geliş sırası, dönüş.',
        'Ekilen tohumlar sayılır ve en × boy ile karşılaştırılır. Tarlanın çevresi de adımlanarak ölçülür.',
      ],
      hazirlik: 'Yere bantla karelik bir tarla çizin; her kareye bırakılacak fasulye ya da düğme hazırlayın.',
      kartlar: [
        { komut: 'TOHUM EK', aciklama: 'Bulunduğun kareye tohum bırak.', adet: 4 },
        { komut: 'İLERİ', aciklama: 'Bir kare ileri git.', adet: 4 },
        { komut: 'SAĞA DÖN', aciklama: 'Yerinde sağına dön.', adet: 2 },
        { komut: 'SOLA DÖN', aciklama: 'Yerinde soluna dön.', adet: 2 },
        { komut: 'TEKRARLA', aciklama: 'İçteki kartları yazılan sayı kadar uygula.', adet: 2 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci dikdörtgen bir alanı sıra sıra tarayan bir algoritma kurar, onu tekrarla kısaltır; ekilen kare sayısından alanı (en × boy) bulur ve alanı çevreden ayırır.',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "İnsan traktör" (15 dk), ardından 1–2. görevler. 2. görevde kod en çok 16 blok olabilir; tekrar eden parçayı bulmak gerekir.' },
        { baslik: '2. ders', metin: '3–4. görevler (hatayı bul) ikişerli; 5. görevde önce tahmin, sonra çevre sorusu. Ders "alan içi, çevre kenarı ölçer" tartışmasıyla kapanır.' },
      ],
      yanilgilar: [
        { ad: 'Yanlış yöne dönmek', metin: 'Sıranın sonunda robotun bakış yönünü düşünmeden dönmek. 3. görevde robot tarlanın dışına çıkar ve oraya tohum eker.' },
        { ad: 'Kare ile adımı karıştırmak', metin: '6 kare için 6 adım atmak (direk hatası). 6 kare arasında 5 adım vardır; 4. görevde robot çite çarpar.' },
        { ad: 'Alan ile çevreyi karıştırmak', metin: 'Ekilen kare sayısını çevre sanmak. 5. görevde alan 28 birim kare, çevre 22 birimdir.' },
      ],
      sorular: [
        'Robot kaç kareye tohum ekti? Saymadan nasıl bulabiliriz?',
        'Sıranın sonunda robot neden bir kez sağa, bir kez sola dönüyor?',
        'Tarla iki kat uzun olsaydı kod nasıl değişirdi? Alan nasıl değişirdi?',
        'Alanı 12 birim kare olan başka hangi tarlaları kurabiliriz?',
      ],
      celdiriciler: 'Araç kutusunda hem "sağa dön" hem "sola dön" vardır; sıra sonlarında ikisi sırayla gerekir. Tekrar bloğunun sayısı öğrenciye bilerek 4 verilir: Kare ile adım sayısı ayrı düşünülmelidir.',
    },
  },
];
