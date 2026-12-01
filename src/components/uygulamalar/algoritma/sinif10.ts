/**
 * Algoritma Laboratuvarı — 10. sınıf (Mantık adası): iki ünite, tezgâhta (robotsuz) çalışır.
 * TEGM geri bildirimi, Kasım 2026. Kazanım kodları güncel numaralandırmayladır (5. tema: Sayma, Algoritma ve Bilişim).
 *
 *   1. Sayma stratejileri          çarpma kuralı (iç içe döngü, ağaç şeması), üç aşama, toplama kuralı,
 *                                  rakamları farklı sayılar, sıfırla başlamayan üç basamaklılar, 5!       MAT.10.5.1
 *   2. Fonksiyonu algoritmayla kur fonksiyon makinesi, değer tablosu, parçalı fonksiyonun sınırı,
 *                                  mutlak değer, yinelemeli toplam, art arda iki algoritma (bileşke)      MAT.10.5.2
 */
import type { Gorev, Unite } from './gorev';
import { tezgah } from './dunya';
import { ATA, EGER, HER, HER_ELEMAN, LISE_ORTAK, tahminKutulari, YAZDIR, cikti, ikililer, k, sonDeger } from './liseOrtak';
import type { KisaBlok } from './program';

const ORTAK = { ...LISE_ORTAK, sinif: 10 };

// ---------------------------------------------------------------------------
// 1. Sayma stratejileri (MAT.10.5.1)
// ---------------------------------------------------------------------------

const agacTezgahi = (id: string, ad: string, adimSiniri?: number) => tezgah(id, ad, { cikti: 'agac', ...(adimSiniri ? { adimSiniri } : {}) });

const SAY = ['ata', 'sayac', ['sayac', '+', 1]] as KisaBlok;
const KOMBIN: KisaBlok[] = [['ata', 'sayac', 0], ['her', 'g', 1, 3, [['her', 'p', 1, 4, [SAY, ['yaz', ['g', 'p']]]]]]];
const SAYAC_KUTUSU = [ATA('sayac', 0), ATA('sayac', ['sayac', '+', 1])];

const SAYMA_GOREVLERI: Gorev[] = [
  {
    id: 's10-sayma-1',
    tur: 'tahmin',
    baslik: 'Çarpma kuralı',
    yonerge: '3 gömlek ve 4 pantolondan kombin yapılıyor. Kod her (gömlek, pantolon) ikilisini yazdırıp sayıyor. Çalıştırmadan tahmin et: sayac kaç olur?',
    dunya: agacTezgahi('s10-kombin', 'Gömlek ve pantolon'),
    hedef: { degiskenler: { sayac: 12 } },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k(KOMBIN, 's10s1b-'),
    cozum: k(KOMBIN, 's10s1-'),
    degiskenler: ['sayac', 'g', 'p'],
    ipuclari: ['Dış döngü 3 tur dönüyor. Her turunda iç döngü kaç tur dönüyor?', 'Her gömlek için 4 pantolon: 4 + 4 + 4.'],
    tahmin: { metin: 'Program bitince sayac kaç olur?', birim: 'kombin', cevap: (iz) => sonDeger(iz, 'sayac'), yonlendirme: 'İç döngü her dış turda baştan döner.' },
    basari: (iz) => `Oldu! 3 × 4 = ${sonDeger(iz, 'sayac')} kombin. Ağaç şemasında her gömlek dalından 4 pantolon dalı çıkıyor: çarpma kuralı.`,
    kazanimlar: ['MAT.10.5.1'],
  },
  {
    id: 's10-sayma-2',
    tur: 'kurgu',
    baslik: 'Üç aşama',
    yonerge: 'Kombine 2 çift ayakkabı da eklendi: (gömlek, pantolon, ayakkabı). Koda üçüncü bir döngü ekle, üçlüleri yazdır. Ağaçta dallar nasıl çoğalıyor?',
    dunya: agacTezgahi('s10-kombin-3', 'Ayakkabı da var'),
    hedef: { degiskenler: { sayac: 24 } },
    bitkiAdi: 'bitki',
    aracKutusu: [...SAYAC_KUTUSU, HER('g', 1, 3), HER('p', 1, 4), HER('a', 1, 2), YAZDIR('g', 'p'), YAZDIR('g', 'p', 'a')],
    baslangic: 'onceki',
    cozum: k([['ata', 'sayac', 0], ['her', 'g', 1, 3, [['her', 'p', 1, 4, [['her', 'a', 1, 2, [SAY, ['yaz', ['g', 'p', 'a']]]]]]]]], 's10s2-'),
    degiskenler: ['sayac', 'g', 'p', 'a'],
    ipuclari: ['Ayakkabı seçimi her (gömlek, pantolon) ikilisinden sonra gelir: En içe yeni bir döngü.', 'HER a İÇİN 1 ≤ a ≤ 2 döngüsünü iç döngünün içine koy; sayacı ve YAZDIR g, p, a’yı onun içine taşı.'],
    basari: (iz) => `Oldu! 3 × 4 × 2 = ${sonDeger(iz, 'sayac')}. Her aşamadaki seçenek sayıları çarpılır; ağacın her dalı bir kez daha ikiye ayrıldı.`,
    kazanimlar: ['MAT.10.5.1'],
  },
  {
    id: 's10-sayma-3',
    tur: 'hata',
    baslik: 'Ya bu ya o',
    yonerge: 'Menüde 3 çorba ve 4 ana yemek var; yalnız BİR yemek seçilecek: ya çorba ya ana yemek. Kod iç içe döngüyle 12 buluyor. Hangi sayma kuralı gerekli? Düzelt.',
    dunya: agacTezgahi('s10-menu', 'Tek yemek'),
    hedef: { degiskenler: { sayac: 7 } },
    bitkiAdi: 'bitki',
    aracKutusu: [...SAYAC_KUTUSU, HER('c', 1, 3), HER('y', 1, 4)],
    baslangic: k([['ata', 'sayac', 0], ['her', 'c', 1, 3, [['her', 'y', 1, 4, [SAY]]]]], 's10s3b-'),
    cozum: k([['ata', 'sayac', 0], ['her', 'c', 1, 3, [SAY]], ['her', 'y', 1, 4, [SAY]]], 's10s3-'),
    degiskenler: ['sayac', 'c', 'y'],
    ipuclari: ['İç içe döngü her (çorba, ana yemek) ikilisini sayar. Ama ikisi birlikte seçilmiyor.', 'Döngüleri art arda koy: önce çorbaları, sonra ana yemekleri say. Her döngünün içinde sayac ← sayac + 1.'],
    basari: (iz) => `Buldun! Seçimler ayrık ve tek yemek seçiliyor: 3 + 4 = ${sonDeger(iz, 'sayac')} (toplama kuralı). Art arda seçim çarpma, "ya o ya bu" toplama ister.`,
    kazanimlar: ['MAT.10.5.1'],
  },
  {
    id: 's10-sayma-4',
    tur: 'yaz',
    baslik: 'Rakamları farklı',
    yonerge: '1, 2, 3, 4 rakamlarıyla rakamları farklı kaç iki basamaklı sayı yazılır? İç döngüyü kur; onlar (a) ile birler (b) farklıysa say ve (a, b) yazdır.',
    dunya: agacTezgahi('s10-iki-basamak', '1, 2, 3, 4'),
    hedef: { degiskenler: { sayac: 12 } },
    bitkiAdi: 'bitki',
    aracKutusu: [...SAYAC_KUTUSU, HER('a', 1, 4), HER('b', 1, 4), EGER(['a', '≠', 'b']), YAZDIR('a', 'b')],
    baslangic: k([['ata', 'sayac', 0], ['her', 'a', 1, 4, []]], 's10s4b-'),
    cozum: k([['ata', 'sayac', 0], ['her', 'a', 1, 4, [['her', 'b', 1, 4, [['eger', ['a', '≠', 'b'], [SAY, ['yaz', ['a', 'b']]]]]]]]], 's10s4-'),
    degiskenler: ['sayac', 'a', 'b'],
    ipuclari: ['Onlar basamağı a için 4 seçenek; birler basamağı b için de 4 rakam var ama biri a ile aynı.', 'a döngüsünün içine HER b İÇİN 1 ≤ b ≤ 4; onun içine EĞER a ≠ b İSE sayac ← sayac + 1 ve YAZDIR a, b.'],
    basari: (iz) => `Oldu! 4 × 3 = ${sonDeger(iz, 'sayac')}: Onlar basamağına 4, birler basamağına kalan 3 rakam. Ağaçta her daldan bir yaprak eksik (11, 22, 33, 44).`,
    kazanimlar: ['MAT.10.5.1'],
  },
  {
    id: 's10-sayma-5',
    tur: 'kurgu',
    zorlu: true,
    baslik: 'Üç basamaklı',
    yonerge: '0, 1, 2, 3 rakamlarıyla rakamları farklı kaç üç basamaklı sayı yazılır? Sayı 0 ile başlayamaz. Üç döngü kur; koşulu VE bağlaçlarıyla yaz.',
    dunya: agacTezgahi('s10-uc-basamak', '0, 1, 2, 3', 900),
    hedef: { degiskenler: { sayac: 18 } },
    bitkiAdi: 'bitki',
    aracKutusu: [...SAYAC_KUTUSU, HER('a', 0, 3), HER('b', 0, 3), HER('c', 0, 3), EGER(['a', '≠', 'b']), YAZDIR('a', 'b'), YAZDIR('a', 'b', 'c')],
    baslangic: 'onceki',
    cozum: k(
      [
        ['ata', 'sayac', 0],
        [
          'her',
          'a',
          0,
          3,
          [['her', 'b', 0, 3, [['her', 'c', 0, 3, [['eger', ['VE', ['VE', ['VE', ['a', '≠', 0], ['a', '≠', 'b']], ['b', '≠', 'c']], ['a', '≠', 'c']], [SAY, ['yaz', ['a', 'b', 'c']]]]]]]]],
        ],
      ],
      's10s5-'
    ),
    degiskenler: ['sayac', 'a', 'b', 'c'],
    ipuclari: ['Dört koşul birlikte doğru olmalı: a ≠ 0, a ≠ b, b ≠ c, a ≠ c.', '"≠" menüsünden "VE ile koşul ekle"yi üç kez kullan; eklenen koşulları değiştir.'],
    basari: (iz) => `Oldu! ${sonDeger(iz, 'sayac')} sayı: Yüzler basamağına 3 (0 olamaz), onlar basamağına kalan 3, birler basamağına kalan 2 rakam: 3 × 3 × 2.`,
    kazanimlar: ['MAT.10.5.1'],
  },
  {
    id: 's10-sayma-6',
    tur: 'tahmin',
    baslik: 'Sıralama sayısı',
    yonerge: '5 öğrenci bir sıraya kaç farklı biçimde oturur? Kod f ← f × i ile 1’den 5’e kadar çarpıyor ve her ara sonucu yazdırıyor. f’nin son değerini tahmin et.',
    dunya: tezgah('s10-faktoriyel', '5 öğrenci', {}),
    hedef: { degiskenler: { f: 120 } },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k([['ata', 'f', 1], ['her', 'i', 1, 5, [['ata', 'f', ['f', '×', 'i']], ['yaz', ['f']]]]], 's10s6b-'),
    cozum: k([['ata', 'f', 1], ['her', 'i', 1, 5, [['ata', 'f', ['f', '×', 'i']], ['yaz', ['f']]]]], 's10s6-'),
    degiskenler: ['f', 'i'],
    ipuclari: ['İlk sandalyeye 5 öğrenciden biri, ikinciye kalan 4’ten biri …', '1 × 2 × 3 × 4 × 5.'],
    tahmin: { metin: 'f kaç olur?', birim: 'sıralama', cevap: (iz) => sonDeger(iz, 'f'), yonlendirme: 'Ara sonuçlar: 1, 2, 6, 24 …' },
    basari: (iz) => `Oldu! 5! = ${sonDeger(iz, 'f')}. Ara sonuçlar ${cikti(iz).join(', ')}: n kişi n! farklı biçimde sıralanır.`,
    kazanimlar: ['MAT.10.5.1'],
  },
];

// ---------------------------------------------------------------------------
// 2. Fonksiyonu algoritmayla kur (MAT.10.5.2)
// ---------------------------------------------------------------------------

const X = [-2, -1, 0, 1, 2, 3, 4];
const fonksiyonTezgahi = (id: string, ad: string, baslik = 'f(x)') => tezgah(id, ad, { listeler: [{ ad: 'X', etiket: 'Girdiler', sayilar: X }], cikti: 'tablo', tabloBasliklari: ['x', baslik] });
/** Değer tablosunun çıktı öğeleri */
const tablo = (f: (x: number) => number) => ikililer(X.map((x) => [x, f(x)] as [number, number]));

const MAKINE = (adim: KisaBlok[], onek: string) => k([['herEleman', 'x', 'X', [...adim, ['yaz', ['x', 'y']]]]], onek);
const FONKSIYON_KUTUSU = [HER_ELEMAN('x', 'X'), ATA('y', [[2, '×', 'x'], '+', 3]), YAZDIR('x', 'y')];

const FONKSIYON_GOREVLERI: Gorev[] = [
  {
    id: 's10-fonk-1',
    tur: 'tahmin',
    baslik: 'Fonksiyon makinesi',
    yonerge: 'Makine: girdi x, işlem y ← 2x + 3, çıktı (x, y). X listesindeki her x için çalışıp değer tablosunu yazıyor. f(4) kaç olur? Tahmin et.',
    dunya: fonksiyonTezgahi('s10-f-2x3', 'f(x) = 2x + 3'),
    hedef: { cikti: tablo((x) => 2 * x + 3), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: MAKINE([['ata', 'y', [[2, '×', 'x'], '+', 3]]], 's10f1b-'),
    cozum: MAKINE([['ata', 'y', [[2, '×', 'x'], '+', 3]]], 's10f1-'),
    degiskenler: ['x', 'y'],
    ipuclari: ['Son girdi x = 4.', '2 × 4 + 3.'],
    tahmin: { metin: 'f(4) kaç?', birim: '', cevap: (iz) => sonDeger(iz, 'y'), yonlendirme: 'x = 4 için önce çarp, sonra topla.' },
    basari: () => 'Oldu! f(x) = 2x + 3: x 1 artınca f(x) 2 artıyor. Değer tablosu algoritmanın çıktısıdır.',
    kazanimlar: ['MAT.10.5.2'],
  },
  {
    id: 's10-fonk-2',
    tur: 'kurgu',
    baslik: 'Kendi makinen',
    yonerge: 'Makineyi f(x) = x² − 4x için değiştir: y ← x × x − 4 × x. Tablonun simetrisine bak: f en küçük değerini hangi x’te alıyor?',
    dunya: fonksiyonTezgahi('s10-f-kare', 'f(x) = x² − 4x'),
    hedef: { cikti: tablo((x) => x * x - 4 * x), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: FONKSIYON_KUTUSU,
    baslangic: 'onceki',
    cozum: MAKINE([['ata', 'y', [['x', '×', 'x'], '-', [4, '×', 'x']]]], 's10f2-'),
    degiskenler: ['x', 'y'],
    ipuclari: ['2 × x + 3’ü değiştir: 2’yi x yap (x × x), sonra + 3’ü − 4 × x yap.', '"+" işaretinden "−" seç; 3’e dokunup "3 × 2" ekle, 3’ü 4, 2’yi x yap.'],
    soru: { metin: 'f en küçük değerini hangi x için alır?', birim: '', cevap: () => 2, sonrasi: 'f(2) = −4: Tablo x = 2’ye göre simetrik (f(1) = f(3), f(0) = f(4)).', yonlendirme: 'Tablodaki en küçük f(x) değerini bul.' },
    basari: () => 'Oldu! f(x) = x² − 4x tablosu x = 2’ye göre simetrik: f(1) = f(3), f(0) = f(4). En küçük değer f(2) = −4.',
    kazanimlar: ['MAT.10.5.2'],
  },
  {
    id: 's10-fonk-3',
    tur: 'hata',
    baslik: 'Parçalı fonksiyon',
    yonerge: 'f(x) = x + 2 (x < 1 için), f(x) = 3x − 1 (x ≥ 1 için). Kod bir x değerinde yanlış dala gidiyor. Tabloyu incele, sınırı düzelt.',
    dunya: fonksiyonTezgahi('s10-f-parcali', 'Parçalı f'),
    hedef: { cikti: tablo((x) => (x < 1 ? x + 2 : 3 * x - 1)), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [HER_ELEMAN('x', 'X'), EGER(['x', '≤', 1], true), ATA('y', ['x', '+', 2]), ATA('y', [[3, '×', 'x'], '-', 1]), YAZDIR('x', 'y')],
    baslangic: MAKINE([['eger', ['x', '≤', 1], [['ata', 'y', ['x', '+', 2]]], [['ata', 'y', [[3, '×', 'x'], '-', 1]]]]], 's10f3b-'),
    cozum: MAKINE([['eger', ['x', '<', 1], [['ata', 'y', ['x', '+', 2]]], [['ata', 'y', [[3, '×', 'x'], '-', 1]]]]], 's10f3-'),
    degiskenler: ['x', 'y'],
    ipuclari: ['x = 1 hangi parçaya ait? Tanımda "x ≥ 1 için 3x − 1" yazıyor.', 'Koşuldaki ≤’yi < yap: x = 1 DEĞİLSE koluna gider ve 3 · 1 − 1 = 2 olur.'],
    basari: () => 'Buldun! x = 1 sınırda: "x < 1" dalına girmez, 3 · 1 − 1 = 2 olur. Parçalı fonksiyonda sınır değeri hangi parçaya aitse koşul ona göre yazılır.',
    kazanimlar: ['MAT.10.5.2'],
  },
  {
    id: 's10-fonk-4',
    tur: 'yaz',
    baslik: 'Mutlak değer',
    yonerge: 'f(x) = |x − 1| fonksiyonunu dallanmayla yaz: y ← x − 1; y negatifse işaretini değiştir (y ← 0 − y). Makine her x için (x, f(x)) yazdırsın.',
    dunya: fonksiyonTezgahi('s10-f-mutlak', 'f(x) = |x − 1|'),
    hedef: { cikti: tablo((x) => Math.abs(x - 1)), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [HER_ELEMAN('x', 'X'), ATA('y', ['x', '-', 1]), EGER(['y', '<', 0]), ATA('y', [0, '-', 'y']), YAZDIR('x', 'y')],
    baslangic: MAKINE([['ata', 'y', ['x', '-', 1]]], 's10f4b-'),
    cozum: MAKINE([['ata', 'y', ['x', '-', 1]], ['eger', ['y', '<', 0], [['ata', 'y', [0, '-', 'y']]]]], 's10f4-'),
    degiskenler: ['x', 'y'],
    ipuclari: ['Tabloda x = −2, −1, 0 için y negatif çıkıyor. Mutlak değer negatif olamaz.', 'y ← x − 1’in altına EĞER y < 0 İSE y ← 0 − y koy; YAZDIR en sonda kalsın.'],
    basari: () => 'Oldu! |x − 1|: x = 1’de 0, iki yana doğru 1’er artıyor. Mutlak değer iki parçalı bir fonksiyondur.',
    kazanimlar: ['MAT.10.5.2'],
  },
  {
    id: 's10-fonk-5',
    tur: 'yaz',
    baslik: 'Yinelemeli toplam',
    yonerge: '1 + 2 + … + n toplamını döngüyle hesapla (n = 20): Her turda toplam ← toplam + i. Sonucu n(n + 1) ÷ 2 ile karşılaştır.',
    dunya: tezgah('s10-toplam-20', 'n = 20', {}, { degiskenler: { n: 20 } }),
    hedef: { degiskenler: { toplam: 210 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('toplam', 0), HER('i', 1, 'n'), ATA('toplam', ['toplam', '+', 1])],
    baslangic: k([['ata', 'toplam', 0], ['her', 'i', 1, 'n', []]], 's10f5b-'),
    cozum: k([['ata', 'toplam', 0], ['her', 'i', 1, 'n', [['ata', 'toplam', ['toplam', '+', 'i']]]]], 's10f5-'),
    degiskenler: ['toplam', 'i'],
    ekSinamalar: [{ dunya: tezgah('s10-toplam-100', 'n = 100', {}, { degiskenler: { n: 100 } }), hedef: { degiskenler: { toplam: 5050 } } }],
    ipuclari: ['Döngünün içinde toplam her turda i kadar artmalı.', 'Şablondaki toplam ← toplam + 1’de 1’i i yap ve döngünün içine koy.'],
    soru: { metin: 'n = 100 olsaydı toplam kaç olurdu?', birim: '', cevap: () => 5050, sonrasi: '100 · 101 ÷ 2 = 5050: Kapalı formül döngüyü çalıştırmadan sonucu verir.', yonlendirme: 'n(n + 1) ÷ 2 formülünü kullan.' },
    basari: (iz) => `Oldu! 1 + 2 + … + 20 = ${sonDeger(iz, 'toplam')} = 20 · 21 ÷ 2. Yinelemeli toplam ile kapalı formül aynı sonucu verir.`,
    kazanimlar: ['MAT.10.5.2'],
  },
  {
    id: 's10-fonk-6',
    tur: 'yaz',
    zorlu: true,
    baslik: 'Art arda iki algoritma',
    yonerge: 'Önce f(x) = 2x + 1, sonra g(x) = x² uygulanıyor: (g ∘ f)(x). İki adımı sırayla yaz: y ← 2x + 1, z ← y × y; sonra (x, z) yazdır.',
    dunya: fonksiyonTezgahi('s10-bileske', '(g ∘ f)(x)', '(g ∘ f)(x)'),
    hedef: { cikti: tablo((x) => (2 * x + 1) ** 2), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [HER_ELEMAN('x', 'X'), ATA('y', [[2, '×', 'x'], '+', 1]), ATA('z', ['y', '×', 'y']), YAZDIR('x', 'y')],
    baslangic: MAKINE([['ata', 'y', [[2, '×', 'x'], '+', 1]]], 's10f6b-'),
    cozum: k([['herEleman', 'x', 'X', [['ata', 'y', [[2, '×', 'x'], '+', 1]], ['ata', 'z', ['y', '×', 'y']], ['yaz', ['x', 'z']]]]], 's10f6-'),
    degiskenler: ['x', 'y', 'z'],
    ipuclari: ['f’nin çıktısı y, g’nin girdisidir. y’yi hesapladıktan sonra z ← y × y.', 'YAZDIR’daki y’ye dokunup z’yi seç.'],
    soru: { metin: '(f ∘ g)(2) kaç olur?', birim: '', cevap: () => 9, sonrasi: 'Önce g: 2² = 4, sonra f: 2 · 4 + 1 = 9. (g ∘ f)(2) = 25 idi: Sıra önemli.', yonlendirme: 'Bu kez önce g’yi, sonra f’yi uygula.' },
    basari: () => 'Oldu! (g ∘ f)(x) = (2x + 1)². Algoritmaların sırası önemli: (f ∘ g)(x) = 2x² + 1 başka bir fonksiyondur.',
    kazanimlar: ['MAT.10.5.2'],
  },
];

// ---------------------------------------------------------------------------
// Üniteler
// ---------------------------------------------------------------------------

export const SINIF10: readonly Unite[] = [
  {
    ...ORTAK,
    id: 's10-sayma',
    no: 1,
    ad: 'Sayma stratejileri',
    tema: 'Tezgâh: ağaç şeması',
    yeniKavram: 'İç içe döngüyle sayma: çarpma kuralı, toplama kuralı, koşullu sayma ve sıralama (n!)',
    oncedenBilinen: 'Bağlaçlar (9. sınıf), sayaç ve iç içe döngü (4–7. sınıf)',
    kalip: 'carpma-kurali',
    kazanimlar: ['MAT.10.5.1'],
    sure: '2 ders saati',
    uygunluk: 'Her YAZDIR ağaç şemasına bir dal ekler; uzun sayma döngüleri yaklaşık 7 saniyede oynatılır, Adım adım ile tek tek izlenir.',
    gorevler: tahminKutulari(SAYMA_GOREVLERI),
    fissiz: {
      ad: 'Kombin ağacı',
      amac: 'Ardışık seçimlerin sayısını ağaç şemasıyla bulmak; çarpma ve toplama kuralını ayırt etmek.',
      sure: '15 dakika',
      roller: ['Gruplar kâğıda ağaç şeması çizer.', 'Bir öğrenci dış döngü, bir öğrenci iç döngü olur ve sesli sayar.'],
      adimlar: [
        'Tahtaya 3 gömlek ve 4 pantolon çizilir. Gruplar her gömlekten pantolon dallarını çizer.',
        'Dış döngü öğrencisi "1. gömlek" der; iç döngü öğrencisi 1’den 4’e sayar. Sonra 2. gömlek …',
        'Dallar sayılır: 3 × 4. 2 ayakkabı eklenince ağaç bir kat daha dallanır.',
        '"Ya çorba ya ana yemek" seçimi verilir: Gruplar ağaç mı, iki ayrı liste mi çizileceğini tartışır.',
        'Rakamları farklı iki basamaklı sayılar ağaçla bulunur: Her daldan bir yaprak eksilir.',
      ],
      hazirlik: 'Her gruba A4 kâğıt, renkli kalem; tahtada gömlek ve pantolon kartları.',
      kartlar: [
        { komut: 'HER … İÇİN', aciklama: 'Her seçenek için içteki kartları uygula.', adet: 3 },
        { komut: 'DEĞİŞKEN', aciklama: 'sayac: kaç dal sayıldı.', adet: 1 },
        { komut: 'İŞLEM', aciklama: 'sayac ← sayac + 1.', adet: 1 },
        { komut: 'EĞER', aciklama: 'Rakamlar farklıysa …', adet: 1 },
        { komut: 'YAZDIR', aciklama: 'Dalı yaz: (a, b).', adet: 1 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci sayma problemlerini algoritmayla çözer: art arda seçimleri iç içe döngüyle (çarpma kuralı), ayrık seçimleri art arda döngülerle (toplama kuralı) sayar; koşullu saymada bağlaçları kullanır; ağaç şemasını algoritmanın çıktısıyla ilişkilendirir.',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "Kombin ağacı" (15 dk), ardından 1–3. görevler: çarpma kuralı (tahmin), üç aşama, toplama kuralı (hatayı bul).' },
        { baslik: '2. ders', metin: '4. görevde rakamları farklı iki basamaklı sayılar; 5. görev (zorlu) üç basamaklılar ve VE zinciri; 6. görevde 5! tahmin edilir.' },
      ],
      yanilgilar: [
        { ad: '"Ya o ya bu"yu çarpmak', metin: 'Ayrık seçimlerde de çarpma kuralını uygulamak. 3. görev bunu hedefler: İç içe döngü 12 bulur, doğrusu 7’dir.' },
        { ad: 'Tekrarlı durumları çıkarmayı unutmak', metin: 'Rakamları farklı sayılarda 4 × 4 = 16 demek. 4. görevde a ≠ b koşulu 11, 22, 33, 44’ü eler.' },
        { ad: 'Başta sıfırı saymak', metin: '0, 1, 2, 3 ile 4 × 3 × 2 = 24 demek; 0 ile başlayanlar üç basamaklı değildir. 5. görevde a ≠ 0 koşulu gerekir.' },
      ],
      sorular: ['İç içe döngülerin tur sayıları neden çarpılır?', 'Ağaç şemasının yaprakları ile sayaç arasındaki ilişki nedir?', '0, 1, 2, 3 ile rakamları farklı üç basamaklı sayıları döngüsüz nasıl sayarsın?', '6 kişi kaç farklı sırada oturur? 6! ile 5! arasındaki ilişki nedir?'],
      celdiriciler: '2. görevin kutusunda iki ve üç ifadeli YAZDIR şablonları vardır. 5. görevde EĞER şablonunda tek koşul durur; öbürleri "VE ile koşul ekle" ile eklenir.',
    },
  },
  {
    ...ORTAK,
    id: 's10-fonksiyon',
    no: 2,
    ad: 'Fonksiyonu algoritmayla kur',
    tema: 'Tezgâh: değer tablosu',
    yeniKavram: 'Fonksiyonu algoritma olarak yazmak: girdi → adımlar → çıktı; parçalı fonksiyon, mutlak değer, yinelemeli toplam, bileşke',
    oncedenBilinen: 'Doğrusal fonksiyon (8. sınıf), karar yapısı',
    kalip: 'fonksiyon',
    kazanimlar: ['MAT.10.5.2'],
    sure: '2 ders saati',
    uygunluk: 'Her girdi için makinenin çıktısı değer tablosuna bir sütun ekler; yanlış değer, iletide hangi öğede olduğuyla bildirilir.',
    gorevler: tahminKutulari(FONKSIYON_GOREVLERI),
    fissiz: {
      ad: 'Fonksiyon makinesi kutusu',
      amac: 'Bir fonksiyonu girdi, adımlar ve çıktıdan oluşan bir makine olarak görmek; makineleri art arda bağlamak.',
      sure: '15 dakika',
      roller: ['Bir öğrenci makinedir; kutunun içindeki kartı (kuralı) yalnız o görür.', 'Sınıf girdi verir, çıktıları tabloya yazar ve kuralı bulmaya çalışır.'],
      adimlar: [
        'Makine öğrenci "2x + 3" kartını alır; sınıf −2’den 4’e kadar girdiler verir, çıktılar tabloya yazılır.',
        'Sınıf tablodan kuralı bulur ve algoritma kartlarıyla yazar.',
        'Parçalı kural kartı verilir: "x < 1 ise x + 2, değilse 3x − 1". x = 1 için hangi parça?',
        'İki makine yan yana konur: Birinin çıktısı öbürünün girdisi olur (bileşke).',
        'Makinelerin sırası değiştirilir: Aynı girdi için çıktı aynı mı?',
      ],
      hazirlik: 'Bir karton kutu, kural kartları, tahtada x ve f(x) satırlı tablo.',
      kartlar: [
        { komut: 'HER … İÇİN', aciklama: 'Her girdi x için içteki kartları uygula.', adet: 1 },
        { komut: 'İŞLEM', aciklama: 'y ← 2x + 3 gibi bir adım.', adet: 2 },
        { komut: 'EĞER', aciklama: 'x’e göre parça seç.', adet: 1 },
        { komut: 'DEĞİLSE', aciklama: 'Öbür parça.', adet: 1 },
        { komut: 'YAZDIR', aciklama: '(x, y) ikilisini tabloya yaz.', adet: 1 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci cebirsel ve fonksiyonel işlemleri algoritmik dille yapılandırır: fonksiyonu girdi–işlem–çıktı adımlarıyla yazar, değer tablosu üretir, parçalı fonksiyonu dallanmayla ve sınır değerine dikkat ederek kurar, yinelemeli toplamı döngüyle hesaplar, iki algoritmayı art arda bağlayarak bileşke fonksiyonu oluşturur.',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "Fonksiyon makinesi kutusu" (15 dk), ardından 1–3. görevler: makine (tahmin), x² − 4x, parçalı fonksiyonun sınırı (hatayı bul).' },
        { baslik: '2. ders', metin: '4. görev mutlak değer, 5. görev yinelemeli toplam ve kapalı formül, 6. görev (zorlu) bileşke ve sıranın önemi.' },
      ],
      yanilgilar: [
        { ad: 'Sınır değerini iki parçaya da vermek ya da yanlış parçaya vermek', metin: '"x < 1" ile "x ≤ 1"i aynı sanmak. 3. görev bunu hedefler: x = 1’de tablo yanlış çıkar.' },
        { ad: 'Bileşkede sırayı önemsememek', metin: '(g ∘ f)(x) ile (f ∘ g)(x)’i aynı sanmak. 6. görevin sorusu (f ∘ g)(2)’yi ister.' },
        { ad: 'Mutlak değeri "eksiyi silmek" sanmak', metin: '|x − 1|’i |x| − 1 gibi hesaplamak. 4. görevde tablo x = 1’e göre simetriktir.' },
      ],
      sorular: ['Bir fonksiyonu algoritma olarak yazmak ne kazandırır?', 'Parçalı fonksiyonun grafiği x = 1’de kopuk mu?', 'Yinelemeli toplam ile kapalı formülün adım sayılarını karşılaştır.', 'f(x) = x² − 4x’in en küçük değerini tablo yerine nasıl bulursun?'],
      celdiriciler: '2. görevin kutusundaki y ← 2x + 3 bir şablondur; işlemleri öğrenci değiştirir. 6. görevde YAZDIR x, y şablonu vardır; öğrenci y’yi z yapar.',
    },
  },
];
