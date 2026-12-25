/**
 * Algoritma Laboratuvarı — 10. sınıf (Mantık adası): dört ünite, tezgâhta (robotsuz) çalışır.
 * TEGM geri bildirimi, Kasım 2026. Kazanım kodları güncel numaralandırmayladır (5. tema: Sayma, Algoritma ve Bilişim).
 * Aralık 2026: her kazanıma ikinci bir ünite eklendi (etkinlikler çeşitlendirildi; bağlamlar ve algoritmik fikirler farklı).
 *
 *   1. Sayma stratejileri          çarpma kuralı (iç içe döngü, ağaç şeması), üç aşama, toplama kuralı,
 *                                  rakamları farklı sayılar, sıfırla başlamayan üç basamaklılar, 5!       MAT.10.5.1
 *   2. Seçim, tekrar, kesişim      tokalaşma (i < j), takımı iki kez saymak, tekrarlı seçim (bisiklet
 *                                  kilidi), "en az bir" ve tümleyen, 3’e ya da 5’e bölünenler, kurul      MAT.10.5.1
 *   3. Fonksiyonu algoritmayla kur fonksiyon makinesi, değer tablosu, parçalı fonksiyonun sınırı,
 *                                  mutlak değer, yinelemeli toplam, art arda iki algoritma                MAT.10.5.2
 *   4. Cebir algoritmaları         fonksiyonun değeri, ters makine (taksi ücreti), doğrusal fonksiyonun
 *                                  sıfırı, ortalama alarak yaklaşma, işaret değişimi, basamak sayma       MAT.10.5.2
 *
 * Taksi ücreti ve kilit örnekleri kurgusaldır.
 */
import type { Gorev, Unite } from './gorev';
import { tezgah } from './dunya';
import { ATA, EGER, HER, HER_ELEMAN, KADAR, KEZ, LISE_ORTAK, tahminKutulari, YAZDIR, cikti, ikililer, k, sayilar, sonDeger } from './liseOrtak';
import type { IfadeKisa, KisaBlok, KosulKisa } from './program';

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
// 2. Seçim, tekrar, kesişim (MAT.10.5.1)
// ---------------------------------------------------------------------------

/** HER j İÇİN i + 1 ≤ j ≤ son: sıranın önemsiz olduğu seçim (her grup bir kez sayılır) */
const SONRAKI = (degisken: string, onceki: string, son: IfadeKisa, govde: KisaBlok[]): KisaBlok => ['her', degisken, [onceki, '+', 1], son, govde];
/** n kişiden 2 kişilik takımlar: (i, j), i < j */
const TAKIM = (n: number): KisaBlok[] => [['ata', 'sayac', 0], ['her', 'i', 1, n, [SONRAKI('j', 'i', n, [SAY, ['yaz', ['i', 'j']]])]]];
/** Üç çarklı kilit: her çarkta 1 … n */
const kilitTezgahi = (id: string, ad: string, n: number) => tezgah(id, ad, { cikti: 'agac' }, { degiskenler: { n } });
const KILIT = (ic: KisaBlok[]): KisaBlok => ['her', 'a', 1, 'n', [['her', 'b', 1, 'n', [['her', 'c', 1, 'n', ic]]]]];
/** Hiç 3 yok: a ≠ 3 VE b ≠ 3 VE c ≠ 3 */
const UCU_DE_3_DEGIL: KosulKisa = ['VE', ['VE', ['a', '≠', 3], ['b', '≠', 3]], ['c', '≠', 3]];
const bolunenTezgahi = (id: string, ad: string, n: number) => tezgah(id, ad, {}, { degiskenler: { n } });
/** Sayılan sayı çıktıya da yazılır: iki kez sayılan sayı şeritte iki kez görünür */
const SAY_YAZ: KisaBlok[] = [SAY, ['yaz', ['i']]];

const SECIM_GOREVLERI: Gorev[] = [
  {
    id: 's10-secim-1',
    tur: 'tahmin',
    baslik: 'Tokalaşma',
    yonerge: '5 arkadaş buluşuyor; her biri öbürleriyle birer kez tokalaşıyor. Kod j’yi i + 1’den başlatıp her (i, j) ikilisini yazdırıyor ve sayıyor. Çalıştırmadan tahmin et: sayac kaç olur?',
    dunya: agacTezgahi('s10-tokalasma', '5 arkadaş'),
    hedef: { degiskenler: { sayac: 10 } },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k(TAKIM(5), 's10e1b-'),
    cozum: k(TAKIM(5), 's10e1-'),
    degiskenler: ['sayac', 'i', 'j'],
    ipuclari: ['i = 1 iken j 2’den 5’e döner: 4 tokalaşma. i = 2 iken j 3’ten 5’e …', '4 + 3 + 2 + 1. i = 5 iken iç döngü hiç dönmez: 6 ≤ j ≤ 5 aralığı boş.'],
    tahmin: { metin: 'Program bitince sayac kaç olur?', birim: 'tokalaşma', cevap: (iz) => sonDeger(iz, 'sayac'), yonlendirme: 'i büyüdükçe iç döngü bir tur kısalıyor.' },
    basari: (iz) => `Oldu! 4 + 3 + 2 + 1 = ${sonDeger(iz, 'sayac')} tokalaşma. j, i + 1’den başladığı için her ikili bir kez sayıldı: (1, 2) var, (2, 1) yok.`,
    kazanimlar: ['MAT.10.5.1'],
  },
  {
    id: 's10-secim-2',
    tur: 'hata',
    baslik: 'İki kez sayılan takım',
    yonerge: '6 öğrenciden 2 kişilik bir takım seçilecek. Kod i ≠ j olan her ikiliyi sayıyor. (1, 2) ile (2, 1) farklı takımlar mı? Kodu her takımı bir kez sayacak biçimde düzelt.',
    dunya: agacTezgahi('s10-takim', '6 öğrenci'),
    hedef: { degiskenler: { sayac: 15 } },
    bitkiAdi: 'bitki',
    aracKutusu: [...SAYAC_KUTUSU, HER('i', 1, 6), HER('j', 1, 6), EGER(['i', '≠', 'j']), YAZDIR('i', 'j')],
    baslangic: k([['ata', 'sayac', 0], ['her', 'i', 1, 6, [['her', 'j', 1, 6, [['eger', ['i', '≠', 'j'], [SAY, ['yaz', ['i', 'j']]]]]]]]], 's10e2b-'),
    cozum: k(TAKIM(6), 's10e2-'),
    degiskenler: ['sayac', 'i', 'j'],
    ipuclari: ['Ağaçta hem (1, 2) hem (2, 1) var: Aynı takım iki kez sayılıyor. Yalnız i < j olanları say.', 'HER j İÇİN satırında başlangıçtaki 1’e dokunup i’yi seç, sonra i’ye dokunup "i + 1"i seç. EĞER’e artık gerek yok.'],
    soru: { metin: 'Sıra önemli olsaydı (başkan ve yardımcı) kaç seçim olurdu?', birim: 'seçim', cevap: () => 30, sonrasi: '6 × 5 = 30 sıralı seçim. Her takım iki sırada yazılır: 30 ÷ 2 = 15.', yonlendirme: 'Başkan için 6, yardımcı için kalan 5 kişi.' },
    basari: (iz) => `Buldun! ${sonDeger(iz, 'sayac')} takım. i ≠ j her takımı iki kez sayıyordu: (1, 2) ve (2, 1). Sıra önemsizse j, i + 1’den başlar; ağaç üçgene döner.`,
    kazanimlar: ['MAT.10.5.1'],
  },
  {
    id: 's10-secim-3',
    tur: 'yaz',
    baslik: 'Bisiklet kilidi',
    yonerge: 'Bisiklet kilidinin 3 çarkı var; her çarkta 1’den n’ye kadar rakamlar yazılı (n = 3). Rakamlar tekrar edebilir. Üç döngü kur; her şifreyi (a, b, c) yazdırıp say.',
    dunya: kilitTezgahi('s10-kilit', 'Rakamlar 1, 2, 3', 3),
    hedef: { degiskenler: { sayac: 27 } },
    bitkiAdi: 'bitki',
    aracKutusu: [...SAYAC_KUTUSU, HER('a', 1, 'n'), HER('b', 1, 'n'), HER('c', 1, 'n'), EGER(['a', '≠', 'b']), YAZDIR('a', 'b', 'c')],
    baslangic: k([['ata', 'sayac', 0], ['her', 'a', 1, 'n', []]], 's10e3b-'),
    cozum: k([['ata', 'sayac', 0], KILIT([SAY, ['yaz', ['a', 'b', 'c']]])], 's10e3-'),
    degiskenler: ['sayac', 'a', 'b', 'c'],
    ekSinamalar: [{ dunya: kilitTezgahi('s10-kilit-4', 'Rakamlar 1, 2, 3, 4', 4), hedef: { degiskenler: { sayac: 64 } } }],
    ipuclari: ['Her çark için bir döngü: a, b, c. Rakamlar tekrar edebildiği için koşul gerekmez.', 'a döngüsünün içine HER b, onun içine HER c; en içe sayac ← sayac + 1 ve YAZDIR a, b, c.'],
    soru: { metin: 'Her çarkta 0’dan 9’a 10 rakam olsaydı kaç şifre olurdu?', birim: 'şifre', cevap: () => 1000, sonrasi: '10 × 10 × 10 = 10³ = 1000: 000’dan 999’a kadar.', yonlendirme: 'Her çark 10 seçenek sunar; seçenekler çarpılır.' },
    basari: (iz) => `Oldu! 3 × 3 × 3 = 3³ = ${sonDeger(iz, 'sayac')} şifre. Rakamlar tekrar edebildiği için koşul yok: Her çark yine 3 seçenek sunar.`,
    kazanimlar: ['MAT.10.5.1'],
  },
  {
    id: 's10-secim-4',
    tur: 'kurgu',
    baslik: 'En az bir 3',
    yonerge: 'Kaç şifrede en az bir 3 var? Bütün şifreleri zaten sayıyorsun. Hiç 3 olmayanları hic ile say; döngüden sonra sonuc ← sayac − hic.',
    dunya: kilitTezgahi('s10-kilit-3lu', 'En az bir 3', 3),
    hedef: { degiskenler: { sonuc: 19 } },
    bitkiAdi: 'bitki',
    aracKutusu: [...SAYAC_KUTUSU, ATA('hic', 0), ATA('hic', ['hic', '+', 1]), ATA('sonuc', ['sayac', '-', 'hic']), HER('a', 1, 'n'), HER('b', 1, 'n'), HER('c', 1, 'n'), EGER(['a', '≠', 3]), YAZDIR('a', 'b', 'c')],
    baslangic: 'onceki',
    cozum: k(
      [
        ['ata', 'sayac', 0],
        ['ata', 'hic', 0],
        KILIT([SAY, ['eger', UCU_DE_3_DEGIL, [['ata', 'hic', ['hic', '+', 1]]]], ['yaz', ['a', 'b', 'c']]]),
        ['ata', 'sonuc', ['sayac', '-', 'hic']],
      ],
      's10e4-'
    ),
    degiskenler: ['sayac', 'hic', 'sonuc', 'a', 'b', 'c'],
    ekSinamalar: [{ dunya: kilitTezgahi('s10-kilit-3lu-4', 'Rakamlar 1, 2, 3, 4', 4), hedef: { degiskenler: { sonuc: 37 } } }],
    ipuclari: ['"En az bir 3"ün tersi "hiç 3 yok": a, b, c’nin üçü de 3’ten farklı.', 'En içe EĞER a ≠ 3 VE b ≠ 3 VE c ≠ 3 İSE hic ← hic + 1. En başa hic ← 0, döngüden sonra sonuc ← sayac − hic.'],
    soru: { metin: 'Hiç 3 olmayan kaç şifre var?', birim: 'şifre', cevap: () => 8, sonrasi: 'Her çarkta 3 dışında 2 rakam: 2 × 2 × 2 = 8. 27 − 8 = 19.', yonlendirme: 'Her çarkta 1 ya da 2 olabilir.' },
    basari: (iz) => `Oldu! 27 − 8 = ${sonDeger(iz, 'sonuc')}: Bütün şifrelerden hiç 3 olmayanları (2 × 2 × 2 = 8) çıkardın. "En az bir"i saymanın kısa yolu tümleyendir.`,
    kazanimlar: ['MAT.10.5.1'],
  },
  {
    id: 's10-secim-5',
    tur: 'hata',
    baslik: '3’e ya da 5’e',
    yonerge: '1’den 30’a kadar 3’e ya da 5’e bölünen kaç sayı var? Kod iki ayrı EĞER ile sayıyor ve sayılan her sayıyı yazdırıyor. Çıktıya bak: Bazı sayılar iki kez sayılmış. Kodu düzelt.',
    dunya: bolunenTezgahi('s10-bolunen-30', '1’den 30’a kadar', 30),
    hedef: { degiskenler: { sayac: 14 } },
    bitkiAdi: 'bitki',
    aracKutusu: [...SAYAC_KUTUSU, HER('i', 1, 'n'), EGER([['i', 'mod', 3], '=', 0]), YAZDIR('i')],
    baslangic: k([['ata', 'sayac', 0], ['her', 'i', 1, 'n', [['eger', [['i', 'mod', 3], '=', 0], SAY_YAZ], ['eger', [['i', 'mod', 5], '=', 0], SAY_YAZ]]]], 's10e5b-'),
    cozum: k([['ata', 'sayac', 0], ['her', 'i', 1, 'n', [['eger', ['VEYA', [['i', 'mod', 3], '=', 0], [['i', 'mod', 5], '=', 0]], SAY_YAZ]]]], 's10e5-'),
    degiskenler: ['sayac', 'i'],
    ekSinamalar: [
      { dunya: bolunenTezgahi('s10-bolunen-100', '1’den 100’e kadar', 100), hedef: { degiskenler: { sayac: 47 } } },
      { dunya: bolunenTezgahi('s10-bolunen-60', '1’den 60’a kadar', 60), hedef: { degiskenler: { sayac: 28 } } },
    ],
    ipuclari: ['Çıktıda 15 ve 30 ikişer kez var. Bu sayılar hem 3’e hem 5’e bölünüyor.', 'İki EĞER’i tek EĞER’de birleştir: i mod 3 = 0 VEYA i mod 5 = 0. "=" işaretine dokunup "VEYA ile koşul ekle"yi seç; ikinci EĞER’i sil.'],
    soru: { metin: '1’den 100’e kadar 3’e ya da 5’e bölünen kaç sayı var?', birim: 'sayı', cevap: () => 47, sonrasi: '33 + 20 − 6 = 47: 15’in katları (15, 30, …, 90) bir kez çıkarılır. Kodda n’yi 100 yaparak sağla.', yonlendirme: '3’ün katı 33, 5’in katı 20 sayı var; ikisinin de katı olanlar 15’in katlarıdır.' },
    basari: (iz) => `Buldun! 10 + 6 − 2 = ${sonDeger(iz, 'sayac')}. 15 ve 30 hem 3’e hem 5’e bölünür; iki ayrı EĞER onları iki kez sayıyordu. Kesişen kümelerde ortak elemanlar bir kez sayılır: s(A ∪ B) = s(A) + s(B) − s(A ∩ B).`,
    kazanimlar: ['MAT.10.5.1'],
  },
  {
    id: 's10-secim-6',
    tur: 'yaz',
    zorlu: true,
    baslik: 'Üç kişilik kurul',
    yonerge: '6 kişiden 3 kişilik bir kurul seçilecek; üyelerin görevi aynı, sıra önemsiz. Kod 2 kişilik takımları sayıyor. Üçüncü döngüyü ekle: k, j + 1’den başlasın.',
    dunya: agacTezgahi('s10-kurul', '6 kişi'),
    hedef: { degiskenler: { sayac: 20 } },
    bitkiAdi: 'bitki',
    aracKutusu: [...SAYAC_KUTUSU, HER('i', 1, 6), HER('j', ['i', '+', 1], 6), HER('k', ['j', '+', 1], 6), YAZDIR('i', 'j'), YAZDIR('i', 'j', 'k')],
    baslangic: k(TAKIM(6), 's10e6b-'),
    cozum: k([['ata', 'sayac', 0], ['her', 'i', 1, 6, [SONRAKI('j', 'i', 6, [SONRAKI('k', 'j', 6, [SAY, ['yaz', ['i', 'j', 'k']]])])]]], 's10e6-'),
    degiskenler: ['sayac', 'i', 'j', 'k'],
    ipuclari: ['Üçüncü üye k, j’den sonra gelir: k, j + 1’den 6’ya döner.', 'j döngüsünün içine HER k İÇİN j + 1 ≤ k ≤ 6 koy; sayacı ve YAZDIR i, j, k’yi onun içine taşı.'],
    soru: { metin: '7 kişiden 3 kişilik kaç kurul seçilir?', birim: 'kurul', cevap: () => 35, sonrasi: '7 × 6 × 5 ÷ 6 = 35. Kodda 6’ları 7 yapman yeter.', yonlendirme: 'Sıralı seçimleri say, sonra 3! = 6’ya böl.' },
    basari: (iz) => `Oldu! ${sonDeger(iz, 'sayac')} kurul: i < j < k ile her üçlü bir kez sayıldı. 6 × 5 × 4 = 120 sıralı seçimde her kurul 3! = 6 kez geçer: 120 ÷ 6 = 20.`,
    kazanimlar: ['MAT.10.5.1'],
  },
];

// ---------------------------------------------------------------------------
// 3. Fonksiyonu algoritmayla kur (MAT.10.5.2)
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
    yonerge: 'Bir makine sayıyı 2 ile çarpıp 1 ekliyor, sonra çıkan sayının karesini alıyor. İki adımı sırayla yaz: y ← 2x + 1, z ← y × y; sonra (x, z) yazdır.',
    dunya: fonksiyonTezgahi('s10-bileske', 'Art arda iki makine', 'z'),
    hedef: { cikti: tablo((x) => (2 * x + 1) ** 2), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [HER_ELEMAN('x', 'X'), ATA('y', [[2, '×', 'x'], '+', 1]), ATA('z', ['y', '×', 'y']), YAZDIR('x', 'y')],
    baslangic: MAKINE([['ata', 'y', [[2, '×', 'x'], '+', 1]]], 's10f6b-'),
    cozum: k([['herEleman', 'x', 'X', [['ata', 'y', [[2, '×', 'x'], '+', 1]], ['ata', 'z', ['y', '×', 'y']], ['yaz', ['x', 'z']]]]], 's10f6-'),
    degiskenler: ['x', 'y', 'z'],
    ipuclari: ['Birinci adımın çıktısı y, ikinci adımın girdisidir. y’yi hesapladıktan sonra z ← y × y.', 'YAZDIR’daki y’ye dokunup z’yi seç.'],
    soru: { metin: 'Makine önce kare alıp sonra 2 ile çarpıp 1 ekleseydi 2 için kaç verirdi?', birim: '', cevap: () => 9, sonrasi: 'Önce kare: 2² = 4, sonra 2 · 4 + 1 = 9. Bu makine 2 için 25 veriyordu: Sıra önemli.', yonlendirme: 'Bu kez önce karesini al, sonra 2 ile çarpıp 1 ekle.' },
    basari: () => 'Oldu! Makine her x için (2x + 1)² yazıyor. Adımların sırası önemli: Önce kare alınsaydı 2x² + 1 çıkardı.',
    kazanimlar: ['MAT.10.5.2'],
  },
];

// ---------------------------------------------------------------------------
// 4. Cebir algoritmaları (MAT.10.5.2)
// ---------------------------------------------------------------------------

/** y ← 2 × x × x − 3 × x + 4 */
const F_DEGERI: KisaBlok[] = [['ata', 'y', [[[[2, '×', 'x'], '×', 'x'], '-', [3, '×', 'x']], '+', 4]], ['yaz', ['y']]];

/** Taksi ücreti f(x) = 5x + 15 (açılış 15 TL, kilometresi 5 TL; kurgusal) ve ters makine */
const UCRETLER = [20, 25, 35, 50, 65];
const taksiTezgahi = (id: string, ad: string, Y: number[]) =>
  tezgah(id, ad, { listeler: [{ ad: 'Y', etiket: 'Ücretler (TL)', sayilar: Y }], cikti: 'tablo', tabloBasliklari: ['y', 'f⁻¹(y)'] });
const tersTablo = (Y: number[]) => ikililer(Y.map((y) => [y, (y - 15) / 5] as [number, number]));
const TERS_MAKINE = (ifade: IfadeKisa, onek: string) => k([['herEleman', 'y', 'Y', [['ata', 'x', ifade], ['yaz', ['y', 'x']]]]], onek);

const dogrusalTezgahi = (id: string, ad: string, a: number, b: number) => tezgah(id, ad, {}, { degiskenler: { a, b } });

/** f(x) = x² − 2 */
const F_KARE: IfadeKisa = [['x', '×', 'x'], '-', 2];
/** 1 ile 2 arasında beş kez ortalama alınca bulunan değerler */
const YARILAMALAR = [1.5, 1.25, 1.375, 1.4375, 1.40625];
const YARILAMA = (ic: KisaBlok[]): KisaBlok[] => [
  ['ata', 'sol', 1],
  ['ata', 'sağ', 2],
  ['kez', 5, [['ata', 'orta', [['sol', '+', 'sağ'], '÷', 2]], ...ic]],
];
const girdiTezgahi = (id: string, ad: string, girdiler: number[]) => tezgah(id, ad, { listeler: [{ ad: 'X', etiket: 'Girdiler', sayilar: girdiler }] });
const ARALIK = [-3, -2, -1, 0, 1, 2, 3];

/** Son basamağı siler: n ← (n − n mod 10) ÷ 10 (10’a bölmenin tam bölümü) */
const BASAMAK_SIL: IfadeKisa = [['n', '-', ['n', 'mod', 10]], '÷', 10];
const basamakTezgahi = (id: string, n: number) => tezgah(id, `n = ${n}`, {}, { degiskenler: { n } });
const BASAMAK_KODU = (kosul: KosulKisa, onek: string) => k([['ata', 'basamak', 1], ['kadar', kosul, [['ata', 'n', BASAMAK_SIL], ['ata', 'basamak', ['basamak', '+', 1]]]]], onek);

const CEBIR_GOREVLERI: Gorev[] = [
  {
    id: 's10-cebir-1',
    tur: 'tahmin',
    baslik: 'Fonksiyonun değerini hesapla',
    yonerge: 'f(x) = 2x² − 3x + 4 için x = 2 değerini hesaplayan kodu izle. Çalıştırmadan önce tahmin et: y kaç olur?',
    dunya: tezgah('s10-fonksiyon-degeri', 'f(x) = 2x² − 3x + 4, x = 2', {}, { degiskenler: { x: 2 } }),
    hedef: { cikti: sayilar([6]), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k(F_DEGERI, 's10c1b-'),
    cozum: k(F_DEGERI, 's10c1-'),
    degiskenler: ['x', 'y'],
    ipuclari: ['x yerine 2 yaz: 2 × 2 × 2 − 3 × 2 + 4.', 'Önce çarpmaları yap: 8 ve 6. Sonra 8 − 6 + 4.'],
    tahmin: { metin: 'f(2) kaç olur?', birim: '', cevap: (iz) => sonDeger(iz, 'y'), yonlendirme: 'Önce çarpmaları yap, sonra soldan sağa çıkar ve topla.' },
    basari: (iz) => `Oldu! f(2) = 2 × 2 × 2 − 3 × 2 + 4 = 8 − 6 + 4 = ${sonDeger(iz, 'y')}. Kod x’in başka bir değeri için de aynı adımlarla çalışır.`,
    kazanimlar: ['MAT.10.5.2'],
  },
  {
    id: 's10-cebir-2',
    tur: 'hata',
    baslik: 'Ters makine',
    yonerge: 'Taksi: açılış 15 TL, kilometresi 5 TL; ücret f(x) = 5x + 15. Ters makine ücretten km’yi bulmalı ama x ← y ÷ 5 − 15 yanlış sonuç veriyor. Düzelt.',
    dunya: taksiTezgahi('s10-taksi', 'f(x) = 5x + 15', UCRETLER),
    hedef: { cikti: tersTablo(UCRETLER), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [HER_ELEMAN('y', 'Y'), ATA('x', [['y', '÷', 5], '-', 15]), YAZDIR('y', 'x')],
    baslangic: TERS_MAKINE([['y', '÷', 5], '-', 15], 's10c2b-'),
    cozum: TERS_MAKINE([['y', '-', 15], '÷', 5], 's10c2-'),
    degiskenler: ['x', 'y'],
    ekSinamalar: [{ dunya: taksiTezgahi('s10-taksi-2', 'Başka ücretler', [15, 40, 100]), hedef: { cikti: tersTablo([15, 40, 100]), ciktiGizli: true } }],
    ipuclari: ['f önce 5 ile çarpıyor, sonra 15 ekliyor. Tersine giderken son yapılan işlem ilk geri alınır.', 'Önce 15 çıkar, sonra 5’e böl: x ← (y − 15) ÷ 5. İşaretlere ve sayılara dokunup değiştir.'],
    soru: { metin: 'Taksi 90 TL tuttuysa kaç km gidilmiş?', birim: 'km', cevap: () => 15, sonrasi: 'f⁻¹(90) = (90 − 15) ÷ 5 = 15. Sağlama: f(15) = 5 × 15 + 15 = 90.', yonlendirme: 'Ters makineyi 90 için çalıştır: önce 15 çıkar, sonra 5’e böl.' },
    basari: () => 'Buldun! f önce 5 ile çarpıp sonra 15 ekliyor; ters makine işlemleri ters sırada geri alır: f⁻¹(y) = (y − 15) ÷ 5. Sağlama: f(1) = 20.',
    kazanimlar: ['MAT.10.5.2'],
  },
  {
    id: 's10-cebir-3',
    tur: 'yaz',
    baslik: 'Doğrusal fonksiyonun sıfırı',
    yonerge: 'f(x) = ax + b (a ≠ 0) fonksiyonunun sıfırını bulan algoritmayı yaz: x0’ı hesapla ve yazdır. Kod başka a ve b değerleriyle de sınanır.',
    dunya: dogrusalTezgahi('s10-dogrusal-sifir', 'f(x) = 2x − 6', 2, -6),
    hedef: { cikti: sayilar([3]), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('x0', ['b', '÷', 'a']), YAZDIR('x0')],
    baslangic: 'bos',
    // İfadelerde tek işlenenli eksi yok: −b, 0 − b diye yazılır (s10-fonk-4’teki y ← 0 − y gibi)
    cozum: k([['ata', 'x0', [[0, '-', 'b'], '÷', 'a']], ['yaz', ['x0']]], 's10c3-'),
    degiskenler: ['x0'],
    ekSinamalar: [{ dunya: dogrusalTezgahi('s10-dogrusal-sifir-2', 'f(x) = −4x + 2', -4, 2), hedef: { cikti: sayilar([0.5]), ciktiGizli: true } }],
    ipuclari: ['Fonksiyonun sıfırı, f(x) = 0 yapan x değeridir: ax + b = 0 ise ax = −b.', 'İki yanı a’ya böl: x0 ← −b ÷ a. −b’yi 0 − b diye yaz: x0 ← (0 − b) ÷ a; sonra YAZDIR x0.'],
    basari: (iz) => `Oldu! 2x − 6 = 0 ise x0 = 6 ÷ 2 = ${cikti(iz)[0]}. Sağlama: f(3) = 2 × 3 − 6 = 0. Aynı kod f(x) = −4x + 2 için 0,5 buldu.`,
    kazanimlar: ['MAT.10.5.2'],
  },
  {
    id: 's10-cebir-4',
    tur: 'yaz',
    baslik: 'Ortalama alarak yaklaş',
    yonerge: 'f(x) = x² − 2 fonksiyonunun 1 ile 2 arasındaki sıfırına ortalama alarak yaklaş: orta × orta > 2 ise sağ ← orta, değilse sol ← orta. Her turda orta’yı yazdır.',
    dunya: tezgah('s10-yarilama', 'f(x) = x² − 2, 1 ile 2 arası', {}),
    hedef: { cikti: sayilar(YARILAMALAR), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('sol', 1), ATA('sağ', 2), KEZ(5), ATA('orta', [['sol', '+', 'sağ'], '÷', 2]), EGER([['orta', '×', 'orta'], '>', 2], true), ATA('sağ', 'orta'), ATA('sol', 'orta'), YAZDIR('orta')],
    baslangic: k(YARILAMA([]), 's10c4b-'),
    cozum: k(YARILAMA([['eger', [['orta', '×', 'orta'], '>', 2], [['ata', 'sağ', 'orta']], [['ata', 'sol', 'orta']]], ['yaz', ['orta']]]), 's10c4-'),
    degiskenler: ['sol', 'sağ', 'orta'],
    ipuclari: ['1. turda orta = 1,5 ve 1,5 × 1,5 = 2,25 > 2: Aranan sayı 1,5’ten küçük, sağ uç 1,5 olur.', 'Döngünün içine EĞER orta × orta > 2 İSE sağ ← orta DEĞİLSE sol ← orta koy; altına, yine döngünün içine YAZDIR orta ekle.'],
    basari: (iz) => `Oldu! ${cikti(iz).join(' · ')}: Aralık her turda yarıya indi. 1,40625 × 1,40625 ≈ 1,98; tur sayısı arttıkça √2 ≈ 1,41’e yaklaşılır.`,
    kazanimlar: ['MAT.10.5.2'],
  },
  {
    id: 's10-cebir-5',
    tur: 'kurgu',
    zorlu: true,
    baslik: 'Kök nerede?',
    yonerge: 'x² − 2 = 0 denkleminin tam sayı kökü yok; tabloda y = 0 çıkmaz. Ardışık iki y’nin işareti değişirse arada kök var. Önceki y’yi oy’da tut; oy × y < 0 ise x − 1, x yazdır.',
    dunya: girdiTezgahi('s10-isaret', 'f(x) = x² − 2', ARALIK),
    hedef: { cikti: ikililer([[-2, -1], [1, 2]]), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [HER_ELEMAN('x', 'X'), ATA('y', F_KARE), ATA('oy', 0), ATA('oy', 'y'), EGER([['oy', '×', 'y'], '<', 0]), YAZDIR('x'), YAZDIR(['x', '-', 1], 'x')],
    baslangic: k([['herEleman', 'x', 'X', [['ata', 'y', F_KARE]]]], 's10c5b-'),
    cozum: k([['ata', 'oy', 0], ['herEleman', 'x', 'X', [['ata', 'y', F_KARE], ['eger', [['oy', '×', 'y'], '<', 0], [['yaz', [['x', '-', 1], 'x']]]], ['ata', 'oy', 'y']]]], 's10c5-'),
    degiskenler: ['x', 'y', 'oy'],
    ekSinamalar: [{ dunya: girdiTezgahi('s10-isaret-2', 'Başka girdiler', [-1, 0, 1, 2, 3]), hedef: { cikti: ikililer([[1, 2]]), ciktiGizli: true } }],
    ipuclari: ['Tabloda y: 7, 2, −1, −2, −1, 2, 7. İşaret 2’den −1’e ve −1’den 2’ye geçerken değişiyor.', 'Döngüden önce oy ← 0. Döngüde y’yi hesapla; EĞER oy × y < 0 İSE YAZDIR x − 1, x; en sonda oy ← y.'],
    soru: { metin: 'x² − 10 = 0 denkleminin pozitif kökü hangi iki ardışık tam sayı arasında? Küçüğünü yaz.', birim: '', cevap: () => 3, sonrasi: '3² = 9 < 10 < 16 = 4²: Kök 3 ile 4 arasında (√10 ≈ 3,16).', yonlendirme: 'Hangi tam sayının karesi 10’dan küçük, bir sonrakininki büyük?' },
    basari: () => 'Oldu! f(−2) = 2 ve f(−1) = −1: İşaret değişti, kök −2 ile −1 arasında. Öbürü 1 ile 2 arasında: √2 ≈ 1,41. Ardışık değerlerin işareti değişirse grafik x eksenini arada keser.',
    kazanimlar: ['MAT.10.5.2'],
  },
  {
    id: 's10-cebir-6',
    tur: 'hata',
    baslik: 'Kaç basamaklı?',
    yonerge: 'Bir doğal sayının kaç basamaklı olduğunu bulan kodda hatayı düzelt. Her tur son basamağı siliyor; ama n = 1000 için basamak 4 yerine 3 çıkıyor.',
    dunya: basamakTezgahi('s10-basamak-1000', 1000),
    hedef: { degiskenler: { basamak: 4 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('basamak', 1), KADAR(['n', '≤', 10]), ATA('n', BASAMAK_SIL), ATA('basamak', ['basamak', '+', 1])],
    baslangic: BASAMAK_KODU(['n', '≤', 10], 's10c6b-'),
    cozum: BASAMAK_KODU(['n', '<', 10], 's10c6-'),
    degiskenler: ['basamak'],
    ekSinamalar: [
      { dunya: basamakTezgahi('s10-basamak-10', 10), hedef: { degiskenler: { basamak: 2 } } },
      { dunya: basamakTezgahi('s10-basamak-7', 7), hedef: { degiskenler: { basamak: 1 } } },
    ],
    ipuclari: ['İzleme tablosunda n’ye bak: 100, 10 ve dur. 10 kaç basamaklı?', 'Döngü ancak tek basamak kalınca bitmeli: n ≤ 10 yerine n < 10 OLANA KADAR TEKRARLA.'],
    basari: (iz) => `Buldun! 1000 → 100 → 10 → 1: ${sonDeger(iz, 'basamak')} basamak. Sınır değerine dikkat: 10 iki basamaklıdır, döngü n ≥ 10 olduğu sürece dönmelidir. Kod 10 için 2, 7 için 1 buldu.`,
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
    id: 's10-secim',
    no: 2,
    ad: 'Seçim, tekrar, kesişim',
    tema: 'Tezgâh: seçim ağacı',
    yeniKavram: 'Sırasız seçim (i < j), tekrarlı seçim (nʳ), "en az bir"i tümleyenle sayma, kesişimi bir kez sayma',
    oncedenBilinen: 'Çarpma ve toplama kuralı (Sayma stratejileri), bağlaçlar ve kümeler (9. sınıf)',
    kalip: 'sirasiz-secim',
    kazanimlar: ['MAT.10.5.1'],
    sure: '2 ders saati',
    uygunluk: 'Her YAZDIR ağaç şemasına bir dal ekler; çok yapraklı ağaçta son seçimler küçük çipler olarak yan yana çizilir. 5. görevde sayılan her sayı çıktı şeridine yazılır; iki kez sayılan sayı şeritte iki kez görünür.',
    gorevler: tahminKutulari(SECIM_GOREVLERI),
    fissiz: {
      ad: 'Tokalaşma ve kilit',
      amac: 'Sıranın önemli olup olmadığını, tekrarın serbest olup olmadığını ve iki kez sayılan durumları somut olarak ayırt etmek.',
      sure: '15 dakika',
      roller: ['5 öğrenci tahtanın önünde tokalaşır; bir öğrenci sayaçtır ve ikilileri tahtaya yazar.', 'Gruplar kâğıda (i, j) tablosunu ve kilit ağacını çizer.'],
      adimlar: [
        '5 öğrenci 1’den 5’e numara alır. 1 numara 2, 3, 4, 5 ile tokalaşır; sayaç (1, 2), (1, 3) … yazar.',
        '2 numara yalnız kendinden büyük numaralarla tokalaşır: (2, 1) zaten yapıldı. Sayaç 4 + 3 + 2 + 1 = 10 olur.',
        'Gruplar 5 × 5’lik tablo çizer; köşegeni ve (2, 1) gibi tekrarları siler. Kalan 10 hücre köşegenin üstündedir.',
        'Üç çarklı kilit kartı dağıtılır (her çarkta 1, 2, 3): Gruplar 27 şifreyi ağaçla bulur, içinde 3 olmayanları (8) sayıp çıkarır.',
        '1’den 30’a kadar 3’e bölünenler bir renkle, 5’e bölünenler öbür renkle boyanır: İki kez boyanan 15 ve 30 tartışılır.',
      ],
      hazirlik: 'Numara kartları (1–5), üç çarklı kilit kartları, A4 kâğıt, iki renk kalem; tahtada 1’den 30’a sayı şeridi.',
      kartlar: [
        { komut: 'HER … İÇİN', aciklama: 'Dış döngü i, iç döngü j: j, i + 1’den başlar.', adet: 2 },
        { komut: 'DEĞİŞKEN', aciklama: 'sayac: kaç seçim sayıldı.', adet: 1 },
        { komut: 'İŞLEM', aciklama: 'sayac ← sayac + 1.', adet: 1 },
        { komut: 'EĞER', aciklama: '3’e ya da 5’e bölünüyorsa …', adet: 1 },
        { komut: 'VEYA', aciklama: 'İki koşuldan biri yeter; ikisi birden doğruysa sayı yine bir kez sayılır.', adet: 1 },
        { komut: 'YAZDIR', aciklama: 'Seçimi yaz: (i, j).', adet: 1 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci sayma problemlerini algoritmayla çözer: sıranın önemsiz olduğu seçimde iç döngüyü dış döngü değişkeninin bir fazlasından başlatır (her grup bir kez), tekrarlı seçimde koşulsuz iç içe döngü kurar (nʳ), "en az bir" sorusunu tümleyenle (tümü − hiç) sayar, ayrık olmayan kümelerde ortak elemanları bir kez sayar.',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "Tokalaşma ve kilit" (15 dk), ardından 1–3. görevler: tokalaşma (tahmin), takımı iki kez saymak (hatayı bul), bisiklet kilidi (tekrarlı seçim).' },
        { baslik: '2. ders', metin: '4. görevde "en az bir 3" tümleyenle sayılır; 5. görevde 3’e ya da 5’e bölünenler (hatayı bul); 6. görev (zorlu) 6 kişiden üç kişilik kurul: i < j < k.' },
      ],
      yanilgilar: [
        { ad: 'Sırasız seçimde sırayı saymak', metin: '(1, 2) ile (2, 1)’i iki ayrı takım saymak: 6 × 5 = 30 demek. 2. görev bunu hedefler: i ≠ j koşulu her takımı iki kez sayar; doğrusu 30 ÷ 2 = 15.' },
        { ad: 'Kesişimi iki kez saymak', metin: '3’ün katlarıyla 5’in katlarını ayrı ayrı sayıp toplamak: 1–30 arasında 10 + 6 = 16. 5. görevin çıktısında 15 ve 30 iki kez görünür; doğrusu 14 (1–100 arasında 53 değil 47).' },
        { ad: '"En az bir"i parça parça saymak', metin: 'Bir, iki ve üç tane 3 olan şifreleri ayrı ayrı sayarken bazılarını atlamak ya da iki kez saymak. 4. görev tümleyeni kullandırır: 27 − 8 = 19.' },
        { ad: 'Tekrarlı seçimde seçenek eksiltmek', metin: 'Kilitte rakamlar tekrar edebildiği hâlde 3 × 2 × 1 demek. 3. görevde koşul yoktur: 3 × 3 × 3.' },
      ],
      sorular: [
        'Tokalaşmada j neden i + 1’den başlıyor? j 1’den başlasaydı sayaç kaç olurdu?',
        '10 kişilik bir grupta herkes birbiriyle bir kez tokalaşırsa kaç tokalaşma olur? Döngüsüz nasıl hesaplarsın?',
        'Kilitte "en az bir 3" yerine "en az bir çift rakam" sorulsaydı tümleyen ne olurdu?',
        '1–100 arasında 3’e, 5’e ya da 7’ye bölünenleri sayarken hangi sayılar birden çok kez sayılır?',
      ],
      celdiriciler: '3. görevin kutusundaki EĞER a ≠ b, rakamların tekrar edebildiği kilitte gereksizdir (rakamları farklı sayılarla karşılaştırılır). 2. görevde HER j İÇİN 1 ≤ j ≤ 6 şablonu durur; öğrenci başlangıcı i + 1 yapar. 6. görevde iki ifadeli YAZDIR şablonu da vardır.',
    },
  },
  {
    ...ORTAK,
    id: 's10-fonksiyon',
    no: 3,
    ad: 'Fonksiyonu algoritmayla kur',
    tema: 'Tezgâh: değer tablosu',
    yeniKavram: 'Fonksiyonu algoritma olarak yazmak: girdi → adımlar → çıktı; parçalı fonksiyon, mutlak değer, yinelemeli toplam, art arda iki makine',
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
        'İki makine yan yana konur: Birinin çıktısı öbürünün girdisi olur.',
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
      hedef: 'Öğrenci cebirsel ve fonksiyonel işlemleri algoritmik dille yapılandırır: fonksiyonu girdi–işlem–çıktı adımlarıyla yazar, değer tablosu üretir, parçalı fonksiyonu dallanmayla ve sınır değerine dikkat ederek kurar, yinelemeli toplamı döngüyle hesaplar, iki algoritmayı art arda bağlar.',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "Fonksiyon makinesi kutusu" (15 dk), ardından 1–3. görevler: makine (tahmin), x² − 4x, parçalı fonksiyonun sınırı (hatayı bul).' },
        { baslik: '2. ders', metin: '4. görev mutlak değer, 5. görev yinelemeli toplam ve kapalı formül, 6. görev (zorlu) art arda iki makine ve sıranın önemi.' },
      ],
      yanilgilar: [
        { ad: 'Sınır değerini iki parçaya da vermek ya da yanlış parçaya vermek', metin: '"x < 1" ile "x ≤ 1"i aynı sanmak. 3. görev bunu hedefler: x = 1’de tablo yanlış çıkar.' },
        { ad: 'Adımların sırasını önemsememek', metin: 'Önce 2 ile çarpıp 1 eklemekle önce kare almayı aynı sanmak. 6. görevin sorusu aynı adımları ters sırayla ister.' },
        { ad: 'Mutlak değeri "eksiyi silmek" sanmak', metin: '|x − 1|’i |x| − 1 gibi hesaplamak. 4. görevde tablo x = 1’e göre simetriktir.' },
      ],
      sorular: ['Bir fonksiyonu algoritma olarak yazmak ne kazandırır?', 'Parçalı fonksiyonun grafiği x = 1’de kopuk mu?', 'Yinelemeli toplam ile kapalı formülün adım sayılarını karşılaştır.', 'f(x) = x² − 4x’in en küçük değerini tablo yerine nasıl bulursun?'],
      celdiriciler: '2. görevin kutusundaki y ← 2x + 3 bir şablondur; işlemleri öğrenci değiştirir. 6. görevde YAZDIR x, y şablonu vardır; öğrenci y’yi z yapar.',
    },
  },
  {
    ...ORTAK,
    id: 's10-cebir',
    no: 4,
    ad: 'Cebir algoritmaları',
    tema: 'Tezgâh: katsayılar ve kökler',
    yeniKavram: 'Fonksiyonun değeri ve sıfırı, ters fonksiyon, ortalama alarak yaklaşma, kökü işaret değişiminde arama, döngünün sınır değeri',
    oncedenBilinen: 'Fonksiyon makinesi ve değer tablosu (Fonksiyonu algoritmayla kur), ikinci dereceden ifadeler',
    kalip: 'onceki-deger',
    kazanimlar: ['MAT.10.5.2'],
    sure: '2 ders saati',
    uygunluk: 'Girdiler tezgâhta liste ya da değişken olarak durur; okunan eleman halkayla gösterilir. Ters makinenin çıktısı değer tablosuna, öbür görevlerinki çıktı şeridine ya da izleme tablosuna yazılır.',
    gorevler: tahminKutulari(CEBIR_GOREVLERI),
    fissiz: {
      ad: 'Sıfırı yakala',
      amac: 'Bir fonksiyonun sıfırına, aralığı her turda ortadan bölerek yaklaşmak; uçların değerini saklamanın neden gerektiğini görmek.',
      sure: '15 dakika',
      roller: ['Üç öğrenci sol, sağ ve orta değişkenidir: Değerini yapışkan nota yazar, yenisini eskisinin üstüne yapıştırır.', 'Sınıf orta × orta değerini hesaplar ve hangi ucun yer değiştireceğini söyler.'],
      adimlar: [
        'x² − 2 için −3’ten 3’e değer tablosu kurulur; işaretin değiştiği ardışık sütunlar işaretlenir.',
        'Yere 1 ile 2 arasında bir sayı doğrusu çizilir. sol 1’de, sağ 2’de durur; orta ikisinin ortasına geçer: 1,5.',
        '1,5 × 1,5 = 2,25 > 2 olduğu için sağ, 1,5’e gelir. orta yeniden ortaya geçer: 1,25.',
        'Aynı adımlar yinelenir: 1,375, sonra 1,4375, sonra 1,40625. Sınıf her turda aralığın yarıya indiğini görür.',
        'Yanlış uç yer değiştirirse ne olur? Sınıf 1. turu sol ← orta ile canlandırır ve sıfırın aralığın dışında kaldığını görür.',
      ],
      hazirlik: 'Yere çizilmiş 1–2 arası sayı doğrusu, yapışkan not, tahtada x ve f(x) satırlı tablo.',
      kartlar: [
        { komut: 'DEĞİŞKEN', aciklama: 'sol, sağ, orta: değerini yapışkan nota yaz.', adet: 3 },
        { komut: 'TEKRARLA', aciklama: 'İçteki kartları 5 kez uygula.', adet: 1 },
        { komut: 'İŞLEM', aciklama: 'orta ← (sol + sağ) ÷ 2.', adet: 1 },
        { komut: 'EĞER', aciklama: 'orta × orta > 2 ise sağ ← orta.', adet: 1 },
        { komut: 'DEĞİLSE', aciklama: 'sol ← orta.', adet: 1 },
        { komut: 'YAZDIR', aciklama: 'orta’nın değerini yaz.', adet: 1 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci cebirsel işlemleri algoritmik dille yapılandırır: bir fonksiyonun değerini hesaplayan kodu izler, bir fonksiyonun tersini işlemleri ters sırada geri alarak yazar, doğrusal fonksiyonun sıfırını bulan algoritmayı kurar, x² − 2’nin sıfırına ortalama alarak yaklaşır ve yerini işaret değişiminde arar, basamak sayan döngünün sınır hatasını düzeltir.',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "Sıfırı yakala" (15 dk), ardından 1–3. görevler: fonksiyonun değeri (tahmin), ters makine (hatayı bul), doğrusal fonksiyonun sıfırı.' },
        { baslik: '2. ders', metin: '4. görevde x² − 2’nin sıfırına ortalama alarak yaklaşılır; 5. görev (zorlu) tam sayı olmayan kökün yerini işaret değişimiyle bulur; 6. görevde basamak sayan döngünün sınır hatası düzeltilir.' },
      ],
      yanilgilar: [
        { ad: 'Ters fonksiyonda işlem sırasını korumak', metin: 'f(x) = 5x + 15 için f⁻¹(y) = y ÷ 5 − 15 yazmak. 2. görev bunu hedefler: Ters makine son işlemi ilk geri alır: (y − 15) ÷ 5.' },
        { ad: 'Yanlış ucu değiştirmek', metin: 'orta × orta > 2 iken sol ← orta yazmak. 4. görevde sıfır hep iki ucun arasında kalmalıdır; büyük çıkan orta, sağ uç olur.' },
        { ad: 'Döngünün sınır değerini unutmak', metin: '"n ≤ 10 olana kadar" ile "n < 10 olana kadar"ı aynı sanmak. 6. görev bunu hedefler: 10 iki basamaklıdır, döngü bir tur daha dönmelidir.' },
      ],
      sorular: [
        'Bulduğun x0’ın gerçekten f’nin sıfırı olduğunu nasıl sağlarsın?',
        'Ters makineyi bulduktan sonra nasıl sağlarsın? f(f⁻¹(y)) = y ne demek?',
        'Değer tablosunda y = 0 hiç çıkmazsa denklemin kökü yok mu demektir?',
        '4. görevde 5 yerine 10 tur dönseydi sonuç √2’ye daha yakın olur muydu? Neden?',
      ],
      celdiriciler: '3. görevin kutusundaki x0 ← b ÷ a şablonunda b’nin işareti eksiktir; öğrenci düzeltir. 5. görevde YAZDIR x şablonu durur; kökün aralığı için YAZDIR x − 1, x gerekir. 6. görevde döngü şablonu hatalı kodun koşuluyla (n ≤ 10) gelir.',
    },
  },
];
