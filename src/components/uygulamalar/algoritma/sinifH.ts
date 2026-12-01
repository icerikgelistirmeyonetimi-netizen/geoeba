/**
 * Algoritma Laboratuvarı — lise hazırlık sınıfı (Mantık adası): üç ünite, tezgâhta (robotsuz) çalışır.
 * TEGM geri bildirimi, Kasım 2026: algoritma uygulaması lisenin algoritma çıktılarını da karşılamalı.
 *
 *   1. Sayı örüntüleri  terimleri üret, farktan kurala, genel terim, 100'ü aşan ilk terim   MAT.H.3.1
 *   2. Şifreyi çöz      Sezar şifresini oku, geri kaydır, alfabenin başında 29 ekle,
 *                        örnek çiftten anahtarı bul (tümevarım)                              MAT.H.3.2
 *   3. Şifre kur        çözmenin tersiyle şifrele, kayan anahtar, ayna şifre, sınır hatası,
 *                        çarpımlı şifre (analoji)                                            MAT.H.3.3
 *
 * Harfler 29 harfli Türk alfabesindeki sıralarıyla işlenir (A = 1 … Z = 29); kazanım içeriklerindeki
 * (public/kazanim-icerikleri/MAT.H.3.2-a.html) "Döngüsel alfabe çarkı" ve "Toplam > 29 mu? 29 çıkar" kuralıyla aynı.
 * Kod paneli çalıştırılabilir Türkçe sözde kod ve salt okunur Python görünümüdür.
 */
import { HAZIRLIK, type Gorev, type Unite } from './gorev';
import { tezgah } from './dunya';
import { ATA, EGER, HER, HER_ELEMAN, KADAR, KEZ, LISE_ORTAK, tahminKutulari, YAZDIR, aynala, carp, cikti, ciktiYazisi, ciktidakiSira, harfler, k, kaydir, kayanKaydir, sayilar, sonDeger } from './liseOrtak';

const ORTAK = { ...LISE_ORTAK, sinif: HAZIRLIK };

// ---------------------------------------------------------------------------
// 1. Sayı örüntüleri (MAT.H.3.1)
// ---------------------------------------------------------------------------

const ORUNTU_1 = tezgah('sh-oruntu-4-3', 'Artan örüntü', {});
const ORUNTU_2 = tezgah('sh-oruntu-5-4', 'Yeni örüntü', {});
const ORUNTU_3 = tezgah('sh-oruntu-genel', 'Genel terim', {});
const ORUNTU_4 = tezgah('sh-oruntu-ucgen', 'Üçgensel sayılar', {});
const ORUNTU_5 = tezgah('sh-oruntu-kare', 'Kareden bir fazla', {});
const ORUNTU_6 = tezgah('sh-oruntu-asim', '100’ü aşan terim', {}, { degiskenler: { a: 4, d: 3 } });

const ORUNTU_KUTUSU = [ATA('terim', 4), KEZ(5), YAZDIR('terim'), ATA('terim', ['terim', '+', 1])];

const ORUNTU_GOREVLERI: Gorev[] = [
  {
    id: 'sh-oruntu-1',
    tur: 'yaz',
    baslik: 'Örüntüyü üret',
    yonerge: 'Hedef örüntü: 4, 7, 10, 13, 16. Kod ilk terimi beş kez yazdırıyor. Döngüye bir sonraki terimi hesaplayan satırı ekle.',
    dunya: ORUNTU_1,
    hedef: { cikti: sayilar([4, 7, 10, 13, 16]) },
    bitkiAdi: 'bitki',
    aracKutusu: ORUNTU_KUTUSU,
    baslangic: k([['ata', 'terim', 4], ['kez', 5, [['yaz', ['terim']]]]], 'sho1b-'),
    cozum: k([['ata', 'terim', 4], ['kez', 5, [['yaz', ['terim']], ['ata', 'terim', ['terim', '+', 3]]]]], 'sho1-'),
    degiskenler: ['terim'],
    ipuclari: ['Ardışık iki terimin farkına bak: 7 − 4, 10 − 7, 13 − 10. Fark hep aynı mı?', 'Terimi yazdırdıktan sonra 3 ekle: terim ← terim + 3 satırını YAZDIR’ın altına koy.'],
    basari: (iz) => `Oldu! ${ciktiYazisi(iz)}. Fark hep 3: Kural "bir önceki terime 3 ekle". Birkaç terimden kurala varmak tümevarımsal akıl yürütmedir.`,
    kazanimlar: ['MAT.H.3.1'],
  },
  {
    id: 'sh-oruntu-2',
    tur: 'kurgu',
    baslik: 'Yeni örüntü',
    yonerge: 'Hedef değişti: 5, 9, 13, 17, 21, 25. Aynı kodu bu örüntüye uyarla: İlk terim, fark ve terim sayısı ne olmalı?',
    dunya: ORUNTU_2,
    hedef: { cikti: sayilar([5, 9, 13, 17, 21, 25]) },
    bitkiAdi: 'bitki',
    aracKutusu: ORUNTU_KUTUSU,
    baslangic: 'onceki',
    cozum: k([['ata', 'terim', 5], ['kez', 6, [['yaz', ['terim']], ['ata', 'terim', ['terim', '+', 4]]]]], 'sho2-'),
    degiskenler: ['terim'],
    ipuclari: ['Üç şeyi değiştir: başlangıç değeri, tekrar sayısı ve her turda eklenen sayı.', 'Üç değişiklik: terim ← 5, 6 KEZ TEKRARLA ve terim ← terim + 4.'],
    basari: (iz) => `Oldu! ${ciktiYazisi(iz)}. Aynı algoritma, üç farklı sayıyla: ilk terim, fark ve terim sayısı.`,
    soru: { metin: 'Bu örüntünün 10. terimi kaçtır?', birim: '', cevap: (iz) => Number(cikti(iz)[0]) + 9 * (Number(cikti(iz)[1]) - Number(cikti(iz)[0])), sonrasi: '5 + 9 × 4 = 41: 10. terime 9 adımda varılır.', yonlendirme: '1. terimden 10. terime kaç kez 4 eklenir?' },
    kazanimlar: ['MAT.H.3.1'],
  },
  {
    id: 'sh-oruntu-3',
    tur: 'tahmin',
    baslik: 'Genel terim',
    yonerge: 'Bu kod terimleri sıra numarasından hesaplıyor: n. terim 3n − 1. Çalıştırmadan önce son yazılacak terimi tahmin et.',
    dunya: ORUNTU_3,
    hedef: { cikti: sayilar([2, 5, 8, 11, 14, 17]), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k([['her', 'n', 1, 6, [['yaz', [[[3, '×', 'n'], '-', 1]]]]]], 'sho3b-'),
    cozum: k([['her', 'n', 1, 6, [['yaz', [[[3, '×', 'n'], '-', 1]]]]]], 'sho3-'),
    degiskenler: ['n'],
    ipuclari: ['Döngü n = 1’den 6’ya kadar dönüyor. Son turda n kaç?', 'n = 6 için 3 × 6 − 1 hesapla.'],
    tahmin: { metin: '6. terim kaç?', birim: '', cevap: (iz) => Number(cikti(iz).at(-1)), yonlendirme: 'Son turda n = 6: 3 × 6 − 1.' },
    basari: (iz) => `Oldu! aₙ = 3n − 1: ${ciktiYazisi(iz)}. n’nin katsayısı 3, ardışık terimlerin farkıdır.`,
    kazanimlar: ['MAT.H.3.1'],
  },
  {
    id: 'sh-oruntu-4',
    tur: 'hata',
    baslik: 'Farklar değişiyor',
    yonerge: 'Hedef: 1, 3, 6, 10, 15 (üçgensel sayılar). Kod her adımda 2 ekliyor. Ardışık terimlerin farklarına bak ve hatayı düzelt.',
    dunya: ORUNTU_4,
    hedef: { cikti: sayilar([1, 3, 6, 10, 15]) },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('terim', 0), HER('n', 1, 5), ATA('terim', ['terim', '+', 1]), YAZDIR('terim')],
    baslangic: k([['ata', 'terim', 0], ['her', 'n', 1, 5, [['ata', 'terim', ['terim', '+', 2]], ['yaz', ['terim']]]]], 'sho4b-'),
    cozum: k([['ata', 'terim', 0], ['her', 'n', 1, 5, [['ata', 'terim', ['terim', '+', 'n']], ['yaz', ['terim']]]]], 'sho4-'),
    degiskenler: ['terim', 'n'],
    ipuclari: ['Farkları yaz: 3 − 1, 6 − 3, 10 − 6, 15 − 10. Fark sabit mi?', 'Farklar 2, 3, 4, 5: n. turda n ekleniyor. 2 yerine n’yi seç: terim ← terim + n.'],
    basari: () => 'Buldun! Farklar 1, 2, 3, 4, 5 diye artıyor: n. terim 1 + 2 + … + n. Fark sabit değilse farkların örüntüsüne bakılır.',
    kazanimlar: ['MAT.H.3.1'],
  },
  {
    id: 'sh-oruntu-5',
    tur: 'yaz',
    baslik: 'Kareden bir fazla',
    yonerge: 'Hedef: 2, 5, 10, 17, 26. Her terimi sıra numarası n’den hesaplayan kuralı bul ve YAZDIR satırına yaz.',
    dunya: ORUNTU_5,
    hedef: { cikti: sayilar([2, 5, 10, 17, 26]) },
    bitkiAdi: 'bitki',
    aracKutusu: [HER('n', 1, 5), YAZDIR('n')],
    baslangic: k([['her', 'n', 1, 5, [['yaz', ['n']]]]], 'sho5b-'),
    cozum: k([['her', 'n', 1, 5, [['yaz', [[['n', '×', 'n'], '+', 1]]]]]], 'sho5-'),
    degiskenler: ['n'],
    ipuclari: [
      'Farklar 3, 5, 7, 9: sabit değil. Terimleri kare sayılarla karşılaştır: 1, 4, 9, 16, 25.',
      'Her terim n × n’den 1 fazla. YAZDIR’daki n’ye dokunup "n + 1" seç; sonra soldaki n’ye dokunup "× 2" ekle ve 2’yi n yap.',
    ],
    basari: (iz) => `Oldu! aₙ = n² + 1: ${ciktiYazisi(iz)}. Farklar ardışık tek sayılar (3, 5, 7, 9); kare sayıların farkları da böyle büyür.`,
    kazanimlar: ['MAT.H.3.1'],
  },
  {
    id: 'sh-oruntu-6',
    tur: 'yaz',
    zorlu: true,
    baslik: '100’ü aşan ilk terim',
    yonerge: 'İlk terimi a = 4, farkı d = 3 olan örüntünün kaçıncı terimi 100’ü ilk kez geçer? Terim 100’den büyük olana kadar tekrarla; n sırayı saysın.',
    dunya: ORUNTU_6,
    hedef: { degiskenler: { n: 34, terim: 103 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('terim', 'a'), ATA('n', 1), KADAR(['terim', '>', 100]), ATA('terim', ['terim', '+', 'd']), ATA('n', ['n', '+', 1])],
    baslangic: k([['ata', 'terim', 'a'], ['ata', 'n', 1]], 'sho6b-'),
    cozum: k([['ata', 'terim', 'a'], ['ata', 'n', 1], ['kadar', ['terim', '>', 100], [['ata', 'terim', ['terim', '+', 'd']], ['ata', 'n', ['n', '+', 1]]]]], 'sho6-'),
    degiskenler: ['terim', 'n'],
    ekSinamalar: [{ dunya: tezgah('sh-oruntu-asim-2', 'a = 5, d = 4', {}, { degiskenler: { a: 5, d: 4 } }), hedef: { degiskenler: { n: 25, terim: 101 } } }],
    ipuclari: ['Döngü her turda terime d eklesin ve n’yi 1 artırsın; terim 100’ü geçince dursun.', 'Döngü: terim > 100 OLANA KADAR TEKRARLA; içinde terim ← terim + d ve n ← n + 1.'],
    basari: (iz) => `Oldu! ${sonDeger(iz, 'n')}. terim ${sonDeger(iz, 'terim')}: 4 + 3 × (n − 1) > 100 eşitsizliğini sağlayan en küçük n.`,
    kazanimlar: ['MAT.H.3.1'],
  },
];

// ---------------------------------------------------------------------------
// 2. Şifreyi çöz (MAT.H.3.2)
// ---------------------------------------------------------------------------

/** Şifreli metin M; çark çözme yönünde (okunan şifreli harf iç halkada) */
const cozmeTezgahi = (id: string, ad: string, sifreli: string, kaydirma: number) =>
  tezgah(id, ad, { listeler: [{ ad: 'M', etiket: 'Şifreli metin', harfler: sifreli }], cark: { kaydirma: 'k', yon: 'coz' } }, { degiskenler: { k: kaydirma } });

const COZ_1 = tezgah('sh-coz-sifrele', 'KEDİ, k = 3', { listeler: [{ ad: 'M', etiket: 'Açık metin', harfler: 'KEDİ' }], cark: { kaydirma: 'k' } }, { degiskenler: { k: 3 } });
const COZ_2 = cozmeTezgahi('sh-coz-kalem', 'Üç geri', kaydir('KALEM', 3), 3);
const COZ_3 = cozmeTezgahi('sh-coz-yavas', 'Alfabenin başı', kaydir('YAVAŞ', 3), 3);
const COZ_4 = cozmeTezgahi('sh-coz-kitap', 'Beş geri', kaydir('KİTAP', 5), 5);
const COZ_5 = tezgah('sh-coz-anahtar', 'Anahtarı bul', {
  listeler: [
    { ad: 'AÇIK', etiket: 'Örnek: açık metin', harfler: 'ELMA' },
    { ad: 'ŞİFRELİ', etiket: 'Örnek: şifreli metin', harfler: kaydir('ELMA', 4) },
    { ad: 'M', etiket: 'Çözülecek metin', harfler: kaydir('ÜZÜM', 4) },
  ],
  cark: { kaydirma: 'k', yon: 'coz' },
});

/** Şifrelemenin sözde kodu: x ← SIRA(h); y ← x + k; 29'u aşarsa 29 çıkar; YAZDIR HARF(y) */
const SIFRELE = (onek: string) =>
  k([['herEleman', 'h', 'M', [['ata', 'x', ['SIRA', 'h']], ['ata', 'y', ['x', '+', 'k']], ['eger', ['y', '>', 29], [['ata', 'y', ['y', '-', 29]]]], ['yaz', [['HARF', 'y']]]]]], onek);
/** Çözmenin sözde kodu: y ← x − k; 1'den küçükse 29 ekle */
const COZ = (onek: string, basa: KisaBasa = []) =>
  k([...basa, ['herEleman', 'h', 'M', [['ata', 'x', ['SIRA', 'h']], ['ata', 'y', ['x', '-', 'k']], ['eger', ['y', '<', 1], [['ata', 'y', ['y', '+', 29]]]], ['yaz', [['HARF', 'y']]]]]], onek);
type KisaBasa = Parameters<typeof k>[0];

const COZME_KUTUSU = [HER_ELEMAN('h', 'M'), ATA('x', ['SIRA', 'h']), ATA('y', ['x', '-', 'k']), EGER(['y', '<', 1]), ATA('y', ['y', '+', 29]), YAZDIR(['HARF', 'y'])];

const COZME_GOREVLERI: Gorev[] = [
  {
    id: 'sh-coz-1',
    tur: 'tahmin',
    baslik: 'Şifreleme algoritması',
    yonerge: 'Kod her harfi alfabede k = 3 harf ileri kaydırıyor. K’nin sırası 14. Çalıştırmadan tahmin et: K’nin şifresi olan harfin sırası kaç?',
    dunya: COZ_1,
    hedef: { cikti: harfler(kaydir('KEDİ', 3)), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: SIFRELE('shc1b-'),
    cozum: SIFRELE('shc1-'),
    degiskenler: ['x', 'y'],
    ipuclari: ['x ← SIRA(h): K için x = 14. Sonra y ← x + k.', '14 + 3 = 17: 29’u aşmıyor. Alfabenin 17. harfi hangisi?'],
    tahmin: { metin: 'Şifreli harfin sırası kaç?', birim: '', cevap: (iz) => ciktidakiSira(iz, 0), yonlendirme: 'K’nin sırası 14; 3 ileri kaydır.' },
    basari: (iz) => `Oldu! KEDİ → ${ciktiYazisi(iz)}. Her harf 3 ileri kaydı: Çarkta iç halka 3 harf döndü.`,
    kazanimlar: ['MAT.H.3.2'],
  },
  {
    id: 'sh-coz-2',
    tur: 'yaz',
    baslik: 'Geri kaydır',
    yonerge: 'Bu metin her harf 3 ileri kaydırılarak şifrelendi (k = 3). Çözmek için geri kaydır: y ← x satırını y ← x − k yap.',
    dunya: COZ_2,
    hedef: { cikti: harfler('KALEM'), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: COZME_KUTUSU,
    baslangic: k([['herEleman', 'h', 'M', [['ata', 'x', ['SIRA', 'h']], ['ata', 'y', 'x'], ['yaz', [['HARF', 'y']]]]]], 'shc2b-'),
    cozum: k([['herEleman', 'h', 'M', [['ata', 'x', ['SIRA', 'h']], ['ata', 'y', ['x', '-', 'k']], ['yaz', [['HARF', 'y']]]]]], 'shc2-'),
    degiskenler: ['x', 'y'],
    ipuclari: ['Şifrelemede sıraya 3 eklenmişti. Çözmek için hangi işlem gerekir?', 'y ← x satırında x’e dokun, "x − 1" seç, sonra 1’i k yap.'],
    basari: (iz) => `Oldu! ${kaydir('KALEM', 3)} → ${ciktiYazisi(iz)}. Şifreleme 3 ileri kaydırıyordu; çözme 3 geri kaydırır: ters işlem.`,
    kazanimlar: ['MAT.H.3.2'],
  },
  {
    id: 'sh-coz-3',
    tur: 'kurgu',
    baslik: 'Alfabenin başı',
    yonerge: 'Yeni şifreli metni çöz. Bir harfte sıra 1’den küçük oluyor ve HARF( ) alfabenin dışına çıkıyor. Böyle olunca 29 ekleyerek sona dön.',
    dunya: COZ_3,
    hedef: { cikti: harfler('YAVAŞ'), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: COZME_KUTUSU,
    baslangic: 'onceki',
    cozum: COZ('shc3-'),
    degiskenler: ['x', 'y'],
    ipuclari: ['B’nin sırası 2. 3 geri gidince −1 oluyor. Alfabede −1. harf yok.', 'Çarkı düşün: A’dan bir geri Z’dir. EĞER y < 1 İSE y ← y + 29 bloğunu YAZDIR’dan önceye koy.'],
    basari: (iz) => `Oldu! ${kaydir('YAVAŞ', 3)} → ${ciktiYazisi(iz)}. A’dan geri gidilince Z’ye dönülür: Alfabe bir çember gibidir.`,
    kazanimlar: ['MAT.H.3.2'],
  },
  {
    id: 'sh-coz-4',
    tur: 'hata',
    baslik: 'Yön hatası',
    yonerge: 'Bu metin 5 harf ileri kaydırılarak şifrelendi; kod onu çözmek yerine yine ileri kaydırıyor. Hatayı bul, düzelt.',
    dunya: COZ_4,
    hedef: { cikti: harfler('KİTAP'), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [...COZME_KUTUSU, ATA('y', ['x', '+', 'k']), EGER(['y', '>', 29]), ATA('y', ['y', '-', 29])],
    baslangic: SIFRELE('shc4b-'),
    cozum: COZ('shc4-'),
    degiskenler: ['x', 'y'],
    ipuclari: ['Çark iç halkadaki şifreli harfi dıştaki açık harfe götürmeli. Kod hangi yöne kaydırıyor?', 'y ← x + k yerine y ← x − k; taşma koşulu da y < 1 olur, 29 eklenir.'],
    basari: (iz) => `Buldun! ${kaydir('KİTAP', 5)} → ${ciktiYazisi(iz)}. Şifreleme y = x + 5 ise çözme x = y − 5’tir.`,
    kazanimlar: ['MAT.H.3.2'],
  },
  {
    id: 'sh-coz-5',
    tur: 'yaz',
    baslik: 'Anahtarı bul',
    yonerge: 'Anahtar bilinmiyor; kodda k ← 1 yazıyor. Tezgâhta bir örnek var: ELMA şifrelenince ne olmuş? Harflerin sıra farkından k’yı bul, k ← 1’i düzelt.',
    dunya: COZ_5,
    hedef: { cikti: harfler('ÜZÜM'), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('k', 1), ...COZME_KUTUSU],
    baslangic: COZ('shc5b-', [['ata', 'k', 1]]),
    cozum: COZ('shc5-', [['ata', 'k', 4]]),
    degiskenler: ['k', 'x', 'y'],
    ipuclari: ['Örnekte E harfi H olmuş. E’nin sırası 6, H’nin sırası 10. Fark kaç?', 'Öbür çiftlere de bak: L → Ö, M → P, A → D. Hepsinde fark 4 ise k ← 4 yaz.'],
    basari: (iz) => `Oldu! Anahtar 4: Örnekteki her harf çifti aynı farkı veriyor. ${kaydir('ÜZÜM', 4)} → ${ciktiYazisi(iz)}.`,
    kazanimlar: ['MAT.H.3.2'],
  },
];

// ---------------------------------------------------------------------------
// 3. Şifre kur (MAT.H.3.3)
// ---------------------------------------------------------------------------

const sifreleTezgahi = (id: string, ad: string, metin: string, kaydirma?: number, cark = true) =>
  tezgah(id, ad, { listeler: [{ ad: 'M', etiket: 'Açık metin', harfler: metin }], ...(cark ? { cark: { kaydirma: 'k' } } : {}) }, kaydirma === undefined ? {} : { degiskenler: { k: kaydirma } });

const KUR_1 = sifreleTezgahi('sh-kur-okul', 'OKUL, k = 4', 'OKUL', 4);
const KUR_2 = sifreleTezgahi('sh-kur-kara', 'Kayan anahtar', 'KARA', 1);
const KUR_3 = sifreleTezgahi('sh-kur-deniz', 'Ayna şifre', 'DENİZ', undefined, false);
const KUR_4 = sifreleTezgahi('sh-kur-kutu', 'Sınırda bir harf', 'KUTU', 4);
const KUR_5 = sifreleTezgahi('sh-kur-kuzu', 'Çarpımlı şifre', 'KUZU', 4, false);

const SIFRELEME_KUTUSU = [HER_ELEMAN('h', 'M'), ATA('x', ['SIRA', 'h']), ATA('y', ['x', '+', 'k']), EGER(['y', '>', 29]), ATA('y', ['y', '-', 29]), YAZDIR(['HARF', 'y'])];

const KURMA_GOREVLERI: Gorev[] = [
  {
    id: 'sh-kur-1',
    tur: 'yaz',
    baslik: 'Çözmenin tersi',
    yonerge: 'Çözerken y ← x − k yazdın, sıra 1’den küçükse 29 ekledin. Şimdi tersini kur: OKUL’u k = 4 ile şifrele. Sıra 29’u aşarsa ne yapmalısın?',
    dunya: KUR_1,
    hedef: { cikti: harfler(kaydir('OKUL', 4)) },
    bitkiAdi: 'bitki',
    aracKutusu: SIFRELEME_KUTUSU,
    baslangic: k([['herEleman', 'h', 'M', [['ata', 'x', ['SIRA', 'h']], ['yaz', [['HARF', 'x']]]]]], 'shk1b-'),
    cozum: SIFRELE('shk1-'),
    degiskenler: ['x', 'y'],
    ekSinamalar: [{ dunya: sifreleTezgahi('sh-kur-zeytin', 'ZEYTİN', 'ZEYTİN', 4), hedef: { cikti: harfler(kaydir('ZEYTİN', 4)) } }],
    ipuclari: ['Çözmenin her adımını tersine çevir: çıkarma yerine toplama; 1’den küçükse 29 eklemek yerine 29’dan büyükse 29 çıkarmak.', 'y ← x + k, EĞER y > 29 İSE y ← y − 29, YAZDIR HARF(y). Kod Z gibi sondaki harflerde de çalışmalı.'],
    basari: (iz) => `Oldu! OKUL → ${ciktiYazisi(iz)}. Çözmenin kalıbını tersine çevirerek şifreleme kuruldu: aynı adımlar, ters işlemler.`,
    kazanimlar: ['MAT.H.3.3'],
  },
  {
    id: 'sh-kur-2',
    tur: 'kurgu',
    baslik: 'Kayan anahtar',
    yonerge: 'Yeni kural: 1. harf 1, 2. harf 2, 3. harf 3 … kaydırılsın. KARA’yı şifrele: Her harften sonra anahtarı 1 artır (k ← k + 1).',
    dunya: KUR_2,
    hedef: { cikti: harfler(kayanKaydir('KARA', 1)) },
    bitkiAdi: 'bitki',
    aracKutusu: [...SIFRELEME_KUTUSU, ATA('k', ['k', '+', 1])],
    baslangic: 'onceki',
    cozum: k([['herEleman', 'h', 'M', [['ata', 'x', ['SIRA', 'h']], ['ata', 'y', ['x', '+', 'k']], ['eger', ['y', '>', 29], [['ata', 'y', ['y', '-', 29]]]], ['yaz', [['HARF', 'y']]], ['ata', 'k', ['k', '+', 1]]]]], 'shk2-'),
    degiskenler: ['x', 'y', 'k'],
    ipuclari: ['Sabit kaydırmada k hiç değişmiyordu. Şimdi her turun sonunda büyümeli.', 'Döngünün en sonuna k ← k + 1 ekle; çark her harfte bir adım döner.'],
    basari: (iz) => `Oldu! KARA → ${ciktiYazisi(iz)}. A harfi iki kez geçiyor ama farklı şifrelendi; sabit kaydırmada bu olmazdı.`,
    kazanimlar: ['MAT.H.3.3'],
  },
  {
    id: 'sh-kur-3',
    tur: 'tahmin',
    baslik: 'Ayna şifre',
    yonerge: 'Bu kod her harfi alfabenin öbür ucundaki harfle değiştiriyor: y ← 30 − x (A ile Z, B ile Y yer değiştirir). DENİZ’in 2. harfi E: Şifresinin sırası kaç?',
    dunya: KUR_3,
    hedef: { cikti: harfler(aynala('DENİZ')), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k([['herEleman', 'h', 'M', [['ata', 'x', ['SIRA', 'h']], ['ata', 'y', [30, '-', 'x']], ['yaz', [['HARF', 'y']]]]]], 'shk3b-'),
    cozum: k([['herEleman', 'h', 'M', [['ata', 'x', ['SIRA', 'h']], ['ata', 'y', [30, '-', 'x']], ['yaz', [['HARF', 'y']]]]]], 'shk3-'),
    degiskenler: ['x', 'y'],
    ipuclari: ['E’nin sırası 6.', '30 − 6 = 24.'],
    tahmin: { metin: 'E’nin şifresinin sırası kaç?', birim: '', cevap: (iz) => ciktidakiSira(iz, 1), yonlendirme: 'E’nin sırası 6: 30 − 6 hesapla.' },
    basari: (iz) => `Oldu! DENİZ → ${ciktiYazisi(iz)}. Ayna şifreyi iki kez uygularsan metin geri gelir: 30 − (30 − x) = x. Şifreleme ile çözme aynı algoritmadır.`,
    kazanimlar: ['MAT.H.3.3'],
  },
  {
    id: 'sh-kur-4',
    tur: 'hata',
    baslik: 'Sınırda bir harf',
    yonerge: 'Kod KUTU’yu k = 4 ile şifreliyor ama bir harfte duruyor. Başa sarma koşuluna bak: Sıra tam 29 olursa ne olmalı? Z alfabede var mı?',
    dunya: KUR_4,
    hedef: { cikti: harfler(kaydir('KUTU', 4)) },
    bitkiAdi: 'bitki',
    aracKutusu: [...SIFRELEME_KUTUSU, EGER(['y', '≥', 29])],
    baslangic: k([['herEleman', 'h', 'M', [['ata', 'x', ['SIRA', 'h']], ['ata', 'y', ['x', '+', 'k']], ['eger', ['y', '≥', 29], [['ata', 'y', ['y', '-', 29]]]], ['yaz', [['HARF', 'y']]]]]], 'shk4b-'),
    cozum: SIFRELE('shk4-'),
    degiskenler: ['x', 'y'],
    ipuclari: ['U’nun sırası 25; 25 + 4 = 29. Kod 29’dan 29 çıkarıp HARF(0) istiyor.', 'Z alfabenin 29. harfi: Yalnız 29’u AŞAN sıralar başa sarılır. ≥ yerine > seç.'],
    basari: (iz) => `Buldun! KUTU → ${ciktiYazisi(iz)}. U + 4 = 29, yani Z; yalnız 29’u aşan sıralar başa sarılır.`,
    kazanimlar: ['MAT.H.3.3'],
  },
  {
    id: 'sh-kur-5',
    tur: 'yaz',
    zorlu: true,
    baslik: 'Çarpımlı şifre',
    yonerge: 'Kaydırmaya benzeterek yeni bir şifre kur: Toplama yerine çarpma, y ← 2 × x. Sıra 29’u aşınca yine 29 çıkar. KUZU’yu şifrele.',
    dunya: KUR_5,
    hedef: { cikti: harfler(carp('KUZU', 2)) },
    bitkiAdi: 'bitki',
    aracKutusu: [...SIFRELEME_KUTUSU, ATA('y', [2, '×', 'x'])],
    baslangic: 'onceki',
    cozum: k([['herEleman', 'h', 'M', [['ata', 'x', ['SIRA', 'h']], ['ata', 'y', [2, '×', 'x']], ['eger', ['y', '>', 29], [['ata', 'y', ['y', '-', 29]]]], ['yaz', [['HARF', 'y']]]]]], 'shk5-'),
    degiskenler: ['x', 'y'],
    ekSinamalar: [{ dunya: sifreleTezgahi('sh-kur-sut', 'SÜT', 'SÜT', 4, false), hedef: { cikti: harfler(carp('SÜT', 2)) } }],
    ipuclari: ['x en çok 29, 2 × x en çok 58: Bir kez 29 çıkarmak yetiyor mu?', 'y ← x + k satırını y ← 2 × x yap; taşma satırı aynı kalsın.'],
    basari: (iz) => `Oldu! KUZU → ${ciktiYazisi(iz)}. Kaydırmada toplama, burada çarpma; ikisinde de alfabe çemberinde başa sarılır. 29 asal olduğu için her harfin şifresi farklıdır.`,
    kazanimlar: ['MAT.H.3.3'],
  },
];

// ---------------------------------------------------------------------------
// Üniteler
// ---------------------------------------------------------------------------

export const SINIF_H: readonly Unite[] = [
  {
    ...ORTAK,
    id: 'sh-oruntu',
    no: 1,
    ad: 'Sayı örüntüleri',
    tema: 'Tezgâh: örüntü şeridi',
    yeniKavram: 'Sonlu sayı örüntüsünden kurala: fark, genel terim, döngüyle terim üretme',
    oncedenBilinen: 'Örüntü ve genel terim (6. sınıf), değişken ve tekrar (5–8. sınıf)',
    kalip: 'tumevarim',
    kazanimlar: ['MAT.H.3.1'],
    sure: '2 ders saati',
    uygunluk: 'Hedef örüntü tezgâhta görünür; çıktı her terimde hedefle karşılaştırılır (doğru terim yeşil, yanlış terim mercan).',
    gorevler: tahminKutulari(ORUNTU_GOREVLERI),
    fissiz: {
      ad: 'Örüntü makinesi',
      amac: 'Birkaç terimden kurala varmak (tümevarım) ve kuralı adım adım bir algoritmaya dökmek.',
      sure: '15 dakika',
      roller: ['Bir öğrenci makine olur; kart dizisini uygular, sesli sayar.', 'Sınıf terimleri tahtaya yazar, farkları altına not eder.'],
      adimlar: [
        'Tahtaya 4, 7, 10 yazılır. Sınıf sonraki iki terimi tahmin eder ve nedenini söyler.',
        'DEĞİŞKEN kartına terim = 4 yazılır; TEKRARLA kartının altına YAZDIR ve İŞLEM (terim + 3) kartları dizilir.',
        'Makine kartları uygular; yazdırılan terimler tahmine uyuyor mu?',
        '1, 3, 6, 10 örüntüsü verilir: Farklar sabit değil. Sınıf İŞLEM kartını nasıl değiştireceğini tartışır.',
        'Kart dizisi tek bir kurala (genel terim) çevrilir: n. terim = 3n + 1.',
      ],
      hazirlik: 'Her grup için birer DEĞİŞKEN, TEKRARLA, YAZDIR ve İŞLEM kartı; tahtada terim ve fark satırları.',
      kartlar: [
        { komut: 'BAŞLA', aciklama: 'Algoritma buradan başlar.', adet: 1 },
        { komut: 'DEĞİŞKEN', aciklama: 'terim = 4: ilk terim.', adet: 1 },
        { komut: 'TEKRARLA', aciklama: 'İçteki kartları yazılan sayı kadar uygula.', adet: 1 },
        { komut: 'YAZDIR', aciklama: 'terimi tahtaya yaz.', adet: 1 },
        { komut: 'İŞLEM', aciklama: 'terim ← terim + 3.', adet: 2 },
        { komut: 'BİTİR', aciklama: 'Algoritma burada biter.', adet: 1 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci sonlu bir sayı örüntüsünün terimlerinden kuralı çıkarır (tümevarımsal akıl yürütme), kuralı hem "bir öncekine ekle" (yineleme) hem genel terim (aₙ) biçiminde algoritmaya döker ve kuralı yeni terimlerle sınar.',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "Örüntü makinesi" (15 dk), ardından 1–3. görevler: terim üretme, örüntüyü değiştirme, genel terimi okuma.' },
        { baslik: '2. ders', metin: '4. görev (hatayı bul) ikişerli: farkların örüntüsü. 5. görevde genel terim n² + 1 kurulur; 6. görev (zorlu) eşitsizliği döngüyle çözer.' },
      ],
      yanilgilar: [
        { ad: 'Her örüntüyü sabit farklı sanmak', metin: '1, 3, 6, 10’da da hep 2 eklemek. 4. görev bunu hedefler: Kod 2, 4, 6, 8, 10 yazar.' },
        { ad: 'Terim ile sıra numarasını karıştırmak', metin: 'n. terimi n ile aynı sanmak. 5. görevde YAZDIR n önce 1, 2, 3, 4, 5 yazar; çıktı hedefle yan yana görünür.' },
        { ad: 'Birkaç terimin her şeyi kanıtladığını düşünmek', metin: 'Tümevarımsal akıl yürütme bir sanı (genelleme) üretir; kural yeni terimlerle sınanmalıdır. Hedef şeridi bu sınamadır.' },
      ],
      sorular: ['4, 7, 10, … örüntüsünün 50. terimini kodu 50 kez çalıştırmadan nasıl bulursun?', 'Fark sabit değilse kurala nasıl yaklaşırsın?', '"Bir öncekine 3 ekle" ile "3n + 1" kuralı aynı terimleri mi üretir? Neden?', '100’ü aşan ilk terimi eşitsizlikle bulup kodla karşılaştır.'],
      celdiriciler: 'Araç kutusundaki "terim ← terim + 1" bir şablondur: işlemi ve sayıyı öğrenci seçer. 6. görevde "OLANA KADAR" döngüsü sayılı döngünün yerini alır: kaç tur döneceği önceden bilinmez.',
    },
  },
  {
    ...ORTAK,
    id: 'sh-sifre-coz',
    no: 2,
    ad: 'Şifreyi çöz',
    tema: 'Tezgâh: şifre çarkı',
    yeniKavram: 'Harf kaydırma (Sezar) şifresini çözme: ters işlem ve alfabede başa sarma (29 harf)',
    oncedenBilinen: 'Sayı örüntüleri (1. ünite), kalan ve bölünebilme',
    kalip: 'geri-kaydir',
    kazanimlar: ['MAT.H.3.2'],
    sure: '2 ders saati',
    uygunluk: 'Çözülecek metin öğrenciye söylenmez: Çıktı anlamlı bir sözcük olunca çözülmüştür. Çark, okunan harfin dilimini gösterir.',
    gorevler: tahminKutulari(COZME_GOREVLERI),
    fissiz: {
      ad: 'Kâğıt şifre çarkı',
      amac: 'Kaydırma şifresini elle çözmek; ters işlemi ve alfabede başa sarmayı görmek.',
      sure: '15 dakika',
      roller: ['Her ikili bir şifre çarkı kurar.', 'Bir ikili şifreli mesaj yazar, öbür ikili çözer.'],
      adimlar: [
        'Öğrenciler iki çember keser; dış çembere 29 harfi, iç çembere yine 29 harfi yazar.',
        'İç çember 3 harf döndürülür: A’nın altında Ç görünür. Sınıf KEDİ’yi şifreler.',
        'İkililer şifreli bir sözcük ve anahtarı değiş tokuş eder; çarkla çözer.',
        'Anahtarı söylenmeyen bir mesaj ile bir örnek çift verilir: Sınıf anahtarı örnekten bulur.',
        'Çarktaki adımlar algoritma kartlarıyla yazılır: harfin sırasını al, anahtarı çıkar, 1’den küçükse 29 ekle, harfi yazdır.',
      ],
      hazirlik: 'Her ikiliye iki çember kalıbı, raptiye; tahtada 29 harfli alfabe ve sıraları (A = 1 … Z = 29).',
      kartlar: [
        { komut: 'HER … İÇİN', aciklama: 'Metnin her harfi için içteki kartları uygula.', adet: 1 },
        { komut: 'DEĞİŞKEN', aciklama: 'x = harfin sırası; y = yeni sıra.', adet: 2 },
        { komut: 'İŞLEM', aciklama: 'y ← x − k.', adet: 1 },
        { komut: 'EĞER', aciklama: 'y 1’den küçükse …', adet: 1 },
        { komut: 'YAZDIR', aciklama: 'y. harfi yaz.', adet: 1 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci kaydırma şifresiyle şifrelenmiş metni çözen algoritmayı kurar; şifrelemenin tersini (çıkarma) ve alfabede başa sarmayı (29 ekleme) kullanır; örnek açık-şifreli çiftlerden anahtarı bulur (tümevarımsal akıl yürütme).',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "Kâğıt şifre çarkı" (15 dk), ardından 1–2. görevler: şifrelemeyi oku, geri kaydırarak çöz.' },
        { baslik: '2. ders', metin: '3. görevde alfabenin başında 29 eklenir; 4. görev (hatayı bul) yön hatası; 5. görevde anahtar örnek çiftten bulunur.' },
      ],
      yanilgilar: [
        { ad: 'Çözerken de ileri kaydırmak', metin: 'Şifreleme ile çözmenin aynı işlem olduğunu sanmak. 4. görev bunu hedefler: Kod anlamsız bir metin yazar.' },
        { ad: 'Alfabenin sonsuz olduğunu sanmak', metin: 'B’den 3 geri gidince "−1. harf" aramak. 3. görevde HARF(−1) hatası ve çark, alfabenin çember olduğunu gösterir.' },
        { ad: 'Anahtarı tek çiftten genellemek', metin: 'Bir harf çiftine bakıp anahtarı kesin sanmak. 5. görevde bütün çiftler aynı farkı verir; tümevarım birden çok örnekle güçlenir.' },
        { ad: 'Harfle sayı gibi işlem yapmak', metin: 'h + 3 yazmak. Kod "h bir harf; SIRA(h) ile sırasını al" iletisini verir.' },
      ],
      sorular: ['Şifreleme kuralı y = x + k ise çözme kuralı nedir?', 'Neden 29 ekliyoruz da 26 eklemiyoruz?', 'Anahtar 29 olsaydı şifreli metin nasıl olurdu?', 'Bir şifreli metnin anahtarını bilmeseydin kaç deneme yeterdi?'],
      celdiriciler: 'Araç kutusunda 2. görevde de "EĞER y < 1" bloğu vardır: KALEM’in şifresinde gerekmez, 3. görevde gerekir. 4. görevde hem şifreleme hem çözme blokları vardır.',
    },
  },
  {
    ...ORTAK,
    id: 'sh-sifre-kur',
    no: 3,
    ad: 'Şifre kur',
    tema: 'Tezgâh: şifre çarkı',
    yeniKavram: 'Analojiyle şifre tasarlamak: ters yön, kayan anahtar, ayna ve çarpımlı şifre',
    oncedenBilinen: 'Şifreyi çöz (2. ünite)',
    kalip: 'analoji',
    kazanimlar: ['MAT.H.3.3'],
    sure: '2 ders saati',
    uygunluk: 'Şifrelemede hedef çıktı görünür; kod başka bir sözcükte de sınanır (sondaki harfler: Z, Y).',
    gorevler: tahminKutulari(KURMA_GOREVLERI),
    fissiz: {
      ad: 'Şifre atölyesi',
      amac: 'Bilinen bir şifreden benzetmeyle yeni şifre kuralları üretmek ve sınamak.',
      sure: '20 dakika',
      roller: ['Gruplar bir şifre kuralı tasarlar.', 'Öbür grup kuralı bilmeden çözmeye çalışır; sonra kural açıklanır.'],
      adimlar: [
        'Sınıf kaydırma şifresinin adımlarını hatırlar: sırayı al, işlemi uygula, alfabede başa sar, harfi yaz.',
        'Her grup yalnız işlemi değiştirir: kayan anahtar, ayna (30 − x) ya da çarpma (2x).',
        'Gruplar kendi kurallarıyla bir sözcük şifreler ve kuralı kartlarla yazar.',
        'Gruplar şifreli sözcükleri değiş tokuş eder; çözmeye çalışır.',
        'Hangi kurallarda iki harf aynı şifreye gidiyor? (Ör. 3x mod 29 değil, 2x mod 29 her harfi farklı yapar.)',
      ],
      hazirlik: 'Her gruba alfabe şeridi (A = 1 … Z = 29) ve algoritma kartları.',
      kartlar: [
        { komut: 'HER … İÇİN', aciklama: 'Metnin her harfi için içteki kartları uygula.', adet: 1 },
        { komut: 'DEĞİŞKEN', aciklama: 'x = harfin sırası; k = anahtar.', adet: 2 },
        { komut: 'İŞLEM', aciklama: 'y ← x + k ya da y ← 2 × x.', adet: 2 },
        { komut: 'EĞER', aciklama: 'y 29’dan büyükse 29 çıkar.', adet: 1 },
        { komut: 'YAZDIR', aciklama: 'y. harfi yaz.', adet: 1 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci çözme algoritmasından benzetmeyle (analojik akıl yürütme) şifreleme algoritması kurar; kuralın tek bir parçasını değiştirerek kayan anahtar, ayna ve çarpımlı şifreler tasarlar; sınır durumlarını (sıra tam 29) sınar.',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "Şifre atölyesi"nin ilk iki adımı, ardından 1–2. görevler: şifrele, kayan anahtar.' },
        { baslik: '2. ders', metin: '3. görev ayna şifre (tahmin), 4. görev (hatayı bul) sınırdaki harf, 5. görev (zorlu) çarpımlı şifre; atölyenin son adımı.' },
      ],
      yanilgilar: [
        { ad: 'Sınırı yanlış seçmek', metin: '"29 ve üstü"nü başa sarmak: Z kaybolur. 4. görev bunu hedefler (U + 4 = 29).' },
        { ad: 'Benzetmeyi körü körüne uygulamak', metin: 'Her yeni kuralın çözülebilir olduğunu sanmak. Çarpımlı şifrede 29 asal olduğu için harfler karışmaz; tartışma sorusu bunu açar.' },
        { ad: 'Kayan anahtarı turun başında artırmak', metin: 'k ← k + 1’i döngünün başına koyunca ilk harf 2 kayar. 2. görevin hedefi bunu yakalar.' },
      ],
      sorular: ['Ayna şifreyi neden iki kez uygulayınca metin geri gelir?', 'Kayan anahtarlı şifre neden sabit kaydırmalıdan daha zor kırılır?', 'y ← 3 × x kuralında iki farklı harf aynı şifreye gidebilir mi? 29’un asal olması neden önemli?', 'Kendi şifreni çözen algoritmayı nasıl yazarsın?'],
      celdiriciler: '1. görevin kutusunda çözme blokları yoktur; öğrenci yönü kendisi kurar. 4. görevde hem "y ≥ 29" hem "y > 29" koşulları kutudadır.',
    },
  },
];
