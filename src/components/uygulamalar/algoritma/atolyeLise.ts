/**
 * Algoritma Laboratuvarı — lise (hazırlık, 9, 10) Atölye projeleri (TEGM, Aralık 2026: lisede etkinlikler çeşitlendirildi).
 * Tezgâh dünyalarında çalışır; atolyeler.ts bu diziyi ATOLYELER'in sonuna ekler.
 *
 * Atölye adım adım görev değildir: yönerge amacı söyler, yöntemi söylemez. Kod birkaç tezgâhta sınanır; her
 * tezgâhın verisi (liste, anahtar, n, fiyatlar …) başkadır, bu yüzden beklenen sonuç da her tezgâhta başkadır
 * (`hedefler`, dünya sırasıyla). Birinci tezgâhın sonucunu ezbere yazan kod ★ alır, ★★ alamaz.
 * Kod paneli lise görevleri gibi sözde kod ve Python'dur. Veriler kurgusaldır (örnek veri).
 * Projeler ünitelerin görevlerini tekrarlamaz; görevlerde öğrenilen kalıpları yeni bir bağlamda birleştirir.
 *
 *   Hazırlık  ah-oruntu-surdur     Örüntüyü sürdür   listedeki ilk terimlerden farkı kod bulsun, sonraki n terimi yaz MAT.H.3.1
 *             ah-sifre-kirici      Şifre kırıcı      örnek çiftten anahtarı kod bulsun (fark eksiyse + 29), mesajı çöz MAT.H.3.2
 *             ah-sifre-makinesi    Şifre makinesi    y = a × x + b: kaydırma ve çarpma tek makinede; 29 birkaç kez çıkar MAT.H.3.3
 *   9. sınıf  a9-asal-suzgec       Asal süzgeç       listedeki asal sayıları yaz (iç içe döngü, her sayıda sıfırlanan sayaç) MAT.9.5.1
 *             a9-fidan-takvimi     Fidan takvimi     VE ile aralıktaki günleri say; art arda iki don günü (önceki gün) MAT.9.5.2
 *             a9-onerme-sinayici   Önerme sınayıcı   "a’ya bölünen b’ye de bölünür": destek sayısı ve ilk karşı örnek MAT.9.5.3
 *   10. sınıf a10-bayrak-tasarimi  Bayrak tasarımı   3 şerit, k renk, komşu şeritler farklı: k(k − 1)²             MAT.10.5.1
 *             a10-otopark-ucreti   Otopark ücreti    ilk saat + (x − 1) × ek, günlük tavan (parçalı fonksiyon)      MAT.10.5.2
 *             a10-kahvalti-tabagi  Kahvaltı tabağı   üç fiyat listesinden birer seçim, toplam en çok bütçe          MAT.10.5.1
 */
import type { Atolye } from './gorev';
import { HAZIRLIK } from './gorev';
import { harfSirasi, siradakiHarf, tezgah, type DunyaTanimi, type Hedef } from './dunya';
import type { SahneAdi } from './sahneAdi';
import { ATA, EGER, HER, HER_ELEMAN, KADAR, YAZDIR, harfler, ikililer, k, kaydir, sayilar } from './liseOrtak';

/** Lise atölyelerinin ortak alanları */
const ORTAK = { bitkiAdi: 'bitki' as const, gorunum: 'ifade' as const };

/** Sahnenin ekrandaki adı ve çekimleri (elle yazılır; bkz. sahneAdi.ts) */
const sahne = (yalin: string, bulunma: string, tamlayan: string, cogul: string, cogulBulunma: string): SahneAdi => ({ yalin, bulunma, tamlayan, cogul, cogulBulunma });
const ORUNTU = sahne('örüntü', 'örüntüde', 'örüntünün', 'örüntüler', 'örüntülerde');
const MESAJ = sahne('mesaj', 'mesajda', 'mesajın', 'mesajlar', 'mesajlarda');
const MAKINE = sahne('makine', 'makinede', 'makinenin', 'makineler', 'makinelerde');
const LISTE = sahne('liste', 'listede', 'listenin', 'listeler', 'listelerde');
const HAFTA = sahne('hafta', 'haftada', 'haftanın', 'haftalar', 'haftalarda');
const ONERME = sahne('önerme', 'önermede', 'önermenin', 'önermeler', 'önermelerde');
const PALET = sahne('palet', 'palette', 'paletin', 'paletler', 'paletlerde');
const OTOPARK = sahne('otopark', 'otoparkta', 'otoparkın', 'otoparklar', 'otoparklarda');
const KANTIN = sahne('kantin', 'kantinde', 'kantinin', 'kantinler', 'kantinlerde');

/** Tezgâh ve hedefi birlikte: dünyalar ve hedefler aynı sırada kalır */
type Sinama = { dunya: DunyaTanimi; hedef: Hedef };
const dunyalar = (l: Sinama[]) => l.map((s) => s.dunya);
const hedefler = (l: Sinama[]) => l.map((s) => s.hedef);

// ===========================================================================
// Hazırlık
// ===========================================================================

// --- Örüntüyü sürdür: farkı sabit örüntünün ilk terimleri listede, sonraki n terim ------------------

/** Sonraki n terim: son iki terimin farkı her adımda eklenir */
function surdur(l: number[], n: number): number[] {
  const fark = l[l.length - 1] - l[l.length - 2];
  return Array.from({ length: n }, (_, i) => l[l.length - 1] + (i + 1) * fark);
}
const oruntu = (id: string, ad: string, terimler: number[], n: number, sinar: string): Sinama => ({
  dunya: tezgah(id, ad, { listeler: [{ ad: 'L', etiket: 'İlk terimler', sayilar: terimler }] }, { degiskenler: { n }, sinar }),
  hedef: { cikti: sayilar(surdur(terimler, n)) },
});
const ORUNTULER = [
  oruntu('ah-oruntu-d1', 'Artan örüntü', [4, 7, 10], 4, 'Fark 3; sonraki 4 terim'),
  oruntu('ah-oruntu-d2', 'Azalan örüntü', [30, 26, 22, 18], 5, 'Fark −4; terimler eksiye iner'),
  oruntu('ah-oruntu-d3', 'Yalnız iki terim', [-8, -5], 6, 'İki terimden fark 3; eksiden başlar'),
  oruntu('ah-oruntu-d4', 'Büyük adımlar', [15, 40, 65, 90, 115], 3, 'Fark 25; beş terim verilmiş'),
];

const AH_ORUNTU: Atolye = {
  ...ORTAK,
  id: 'ah-oruntu-surdur',
  sinif: HAZIRLIK,
  ad: 'Örüntüyü sürdür',
  aciklama: 'Listede bir örüntünün ilk terimleri var. Kod kuralı kendisi bulsun, sonraki terimleri yazsın.',
  yonerge: 'Her listede, ardışık iki teriminin farkı hep aynı olan bir örüntünün ilk terimleri var. Kod örüntünün sonraki n terimini yazdırsın. Terimler ve n her örüntüde farklı.',
  dunyalar: dunyalar(ORUNTULER),
  hedef: ORUNTULER[0].hedef,
  hedefler: hedefler(ORUNTULER),
  sahne: ORUNTU,
  aracKutusu: [HER_ELEMAN('t', 'L'), ATA('son', 0), ATA('fark', ['t', '-', 1]), HER('i', 1, 'n'), ATA('son', ['son', '+', 1]), YAZDIR('son')],
  enCokBlok: 8,
  cozum: k(
    [
      ['ata', 'son', 0],
      ['herEleman', 't', 'L', [['ata', 'fark', ['t', '-', 'son']], ['ata', 'son', 't']]],
      ['her', 'i', 1, 'n', [['ata', 'son', ['son', '+', 'fark']], ['yaz', ['son']]]],
    ],
    'aho-'
  ),
  degiskenler: ['son', 'fark', 't', 'i'],
  kazanimlar: ['MAT.H.3.1'],
  kalip: 'tumevarim',
  ipucu: 'Kod önce listeden kuralı çıkarsın: son terim ve iki terim arasındaki fark. Sonra son terimden başlayıp n kez ilerlesin.',
  ipuclari: [
    'Listeyi dolaşırken her turda fark ← t − son ve son ← t yap. Döngü bitince son, listenin son terimi; fark da son iki terimin farkıdır.',
    'Başta son ← 0 yaz: İlk turdaki fark yanlış çıkar ama sonraki tur onu düzeltir. Sonra HER i İÇİN 1 ≤ i ≤ n: son ← son + fark ve YAZDIR son.',
  ],
};

// --- Şifre kırıcı: örnek çiftten anahtarı bul, mesajı çöz ---------------------------------------

const mesaj = (id: string, ad: string, ornek: string, gizli: string, anahtar: number, sinar: string): Sinama => ({
  dunya: tezgah(
    id,
    ad,
    {
      listeler: [
        { ad: 'AÇIK', etiket: 'Örnek: açık', harfler: ornek },
        { ad: 'ŞİFRELİ', etiket: 'Örnek: şifreli', harfler: kaydir(ornek, anahtar) },
        { ad: 'M', etiket: 'Şifreli mesaj', harfler: kaydir(gizli, anahtar) },
      ],
      cark: { kaydirma: 'k', yon: 'coz' },
    },
    { sinar }
  ),
  hedef: { cikti: harfler(gizli), ciktiGizli: true },
});
const MESAJLAR = [
  mesaj('ah-kirici-d1', 'Kısa mesaj', 'KUŞ', 'BALIK', 5, 'k = 5; çözerken başa sarma gerekmez'),
  mesaj('ah-kirici-d2', 'Uzun mesaj', 'GÖL', 'YAĞMUR', 12, 'k = 12; çözerken üç harfte 29 eklenir'),
  mesaj('ah-kirici-d3', 'İki harfli örnek', 'SU', 'ÖDEV', 17, 'k = 17; örnekteki iki harf de başa sarmış: fark eksi çıkar'),
];

const AH_KIRICI: Atolye = {
  ...ORTAK,
  id: 'ah-sifre-kirici',
  sinif: HAZIRLIK,
  ad: 'Şifre kırıcı',
  aciklama: 'Bir sözcüğün şifresi biliniyor. Kod anahtarı bu örnekten bulsun ve gizli mesajı çözsün.',
  yonerge: 'Her mesajda bir örnek sözcük (AÇIK) ve onun kaydırma şifresi (ŞİFRELİ) var; anahtar k her mesajda farklı. Kod k’yı örnekten bulsun, sonra M’deki mesajı çözüp yazdırsın.',
  dunyalar: dunyalar(MESAJLAR),
  hedef: MESAJLAR[0].hedef,
  hedefler: hedefler(MESAJLAR),
  sahne: MESAJ,
  aracKutusu: [
    HER_ELEMAN('a', 'AÇIK'),
    HER_ELEMAN('s', 'ŞİFRELİ'),
    HER_ELEMAN('h', 'M'),
    ATA('x', ['SIRA', 'a']),
    ATA('k', 0),
    ATA('y', [['SIRA', 'h'], '-', 'k']),
    EGER(['y', '<', 1]),
    ATA('y', ['y', '+', 29]),
    YAZDIR(['HARF', 'y']),
  ],
  enCokBlok: 12,
  cozum: k(
    [
      ['herEleman', 'a', 'AÇIK', [['ata', 'x', ['SIRA', 'a']]]],
      ['herEleman', 's', 'ŞİFRELİ', [['ata', 'k', [['SIRA', 's'], '-', 'x']]]],
      ['eger', ['k', '<', 0], [['ata', 'k', ['k', '+', 29]]]],
      ['herEleman', 'h', 'M', [['ata', 'y', [['SIRA', 'h'], '-', 'k']], ['eger', ['y', '<', 1], [['ata', 'y', ['y', '+', 29]]]], ['yaz', [['HARF', 'y']]]]],
    ],
    'ahk-'
  ),
  degiskenler: ['x', 'k', 'y', 'a', 's', 'h'],
  kazanimlar: ['MAT.H.3.2'],
  kalip: 'geri-kaydir',
  ipucu: 'Örnekte her harf aynı miktarda kaymış. Aynı yerdeki iki harfin sıra farkı anahtarı verir; sonra bildiğin çözme kalıbını kullan.',
  ipuclari: [
    'Döngüler bitince a ve s, iki sözcüğün son harfleridir. AÇIK döngüsünde x ← SIRA(a), ŞİFRELİ döngüsünde k ← SIRA(s) − x yaz.',
    'Fark eksi çıktıysa şifrelenen harf alfabenin sonundan başa sarmıştır: k < 0 ise k ← k + 29. Sonra M’nin her harfini k geri kaydır; sıra 1’den küçükse 29 ekle.',
  ],
};

// --- Şifre makinesi: y = a × x + b, sıra 29'u aştıkça başa sarılır -------------------------------

/** Doğrusal şifre: x → a·x + b, 29'u aştıkça 29 çıkarılır (A = 1 … Z = 29) */
function makineSifresi(metin: string, a: number, b: number): string {
  return [...metin].map((h) => siradakiHarf(((a * harfSirasi(h) + b - 1) % 29) + 1)).join('');
}
const makine = (id: string, ad: string, metin: string, a: number, b: number, sinar: string): Sinama => ({
  dunya: tezgah(id, ad, { listeler: [{ ad: 'M', etiket: 'Açık metin', harfler: metin }] }, { degiskenler: { a, b }, sinar }),
  hedef: { cikti: harfler(makineSifresi(metin, a, b)) },
});
const MAKINELER = [
  makine('ah-makine-d1', 'Kaydırma ayarı', 'KİTAP', 1, 4, 'a = 1: kaydırma şifresi; başa sarma yok'),
  makine('ah-makine-d2', 'Çarpma ayarı', 'ZEYTİN', 2, 0, 'b = 0: çarpımlı şifre; en çok bir kez 29 çıkar'),
  makine('ah-makine-d3', 'Karma ayar', 'ŞEKER', 3, 5, 'Ş ve R’de iki kez 29 çıkar'),
  makine('ah-makine-d4', 'Büyük çarpan', 'ÜZÜM', 5, 2, 'Beş kez 29 çıkaran harfler var'),
];

const AH_MAKINE: Atolye = {
  ...ORTAK,
  id: 'ah-sifre-makinesi',
  sinif: HAZIRLIK,
  ad: 'Şifre makinesi',
  aciklama: 'Kaydırma ve çarpma şifrelerini tek makinede birleştir: y = a × x + b. Her makinenin ayarı farklı.',
  yonerge: 'Makine M’deki her harfin sırasını x olarak alıp y = a × x + b kuralıyla şifreliyor; y 29’u aşarsa alfabede başa sarılır. a ve b her makinede farklı. Makinenin kodunu kur.',
  dunyalar: dunyalar(MAKINELER),
  hedef: MAKINELER[0].hedef,
  hedefler: hedefler(MAKINELER),
  sahne: MAKINE,
  aracKutusu: [HER_ELEMAN('h', 'M'), ATA('y', [['a', '×', ['SIRA', 'h']], '+', 'b']), EGER(['y', '>', 29]), KADAR(['y', '≤', 29]), ATA('y', ['y', '-', 29]), YAZDIR(['HARF', 'y'])],
  enCokBlok: 6,
  cozum: k([['herEleman', 'h', 'M', [['ata', 'y', [['a', '×', ['SIRA', 'h']], '+', 'b']], ['kadar', ['y', '≤', 29], [['ata', 'y', ['y', '-', 29]]]], ['yaz', [['HARF', 'y']]]]]], 'ahm-'),
  degiskenler: ['y', 'h'],
  kazanimlar: ['MAT.H.3.3'],
  kalip: 'analoji',
  ipucu: 'Kaydırma şifresinde 29’u aşan sıradan bir kez 29 çıkarıyordun. Çarpınca sıra çok büyüyebilir: Bir kez çıkarmak yeter mi?',
  ipuclari: [
    'En büyük sıra 29. a = 3, b = 5 ise y en çok 3 × 29 + 5 = 92 olur: 29’u birkaç kez çıkarmak gerekebilir.',
    'y ≤ 29 OLANA KADAR TEKRARLA döngüsünün içine y ← y − 29 koy; YAZDIR HARF(y) döngüden sonra gelsin.',
  ],
};

// ===========================================================================
// 9. sınıf
// ===========================================================================

// --- Asal süzgeç: listedeki asal sayıları yaz ----------------------------------------------------

const asalMi = (n: number) => n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d !== 0);
/** İç içe sayma döngüleri uzundur (her sayı için 1'den sayıya kadar): adım sınırı yükseltilir */
const SUZGEC_ADIMI = 2000;
const suzgec = (id: string, ad: string, l: number[], sinar: string): Sinama => ({
  dunya: tezgah(id, ad, { listeler: [{ ad: 'L', etiket: 'Sayılar', sayilar: l }], adimSiniri: SUZGEC_ADIMI }, { sinar }),
  hedef: { cikti: sayilar(l.filter(asalMi)), ciktiGizli: true },
});
const SUZGECLER = [
  suzgec('a9-suzgec-d1', 'Karışık sayılar', [12, 7, 15, 2, 21, 13], 'Asallar 7, 2, 13; 2 tek çift asal'),
  suzgec('a9-suzgec-d2', 'Bir ve kareler', [1, 4, 17, 25, 29, 9], '1 asal değil (tek böleni var); kareler asal değil'),
  suzgec('a9-suzgec-d3', 'Ardışık tek sayılar', [23, 25, 27, 29], 'Asallar 23 ve 29'),
  suzgec('a9-suzgec-d4', 'Asal görünenler', [39, 41, 49], '39 = 3 × 13, 49 = 7 × 7; yalnız 41 asal'),
];

const A9_SUZGEC: Atolye = {
  ...ORTAK,
  id: 'a9-asal-suzgec',
  sinif: 9,
  ad: 'Asal süzgeç',
  aciklama: 'Listedeki sayılardan yalnız asal olanları geçiren bir süzgeç kur.',
  yonerge: 'Her listede birkaç doğal sayı var. Kod listedeki asal sayıları listedeki sırasıyla yazdırsın. Listeler farklı; bazı sayılar asal gibi görünse de asal değil.',
  dunyalar: dunyalar(SUZGECLER),
  hedef: SUZGECLER[0].hedef,
  hedefler: hedefler(SUZGECLER),
  sahne: LISTE,
  aracKutusu: [HER_ELEMAN('x', 'L'), ATA('bolen', 0), HER('d', 1, 'x'), EGER([['x', 'mod', 'd'], '=', 0]), ATA('bolen', ['bolen', '+', 1]), EGER(['bolen', '=', 2]), YAZDIR('x')],
  enCokBlok: 8,
  cozum: k(
    [
      [
        'herEleman',
        'x',
        'L',
        [['ata', 'bolen', 0], ['her', 'd', 1, 'x', [['eger', [['x', 'mod', 'd'], '=', 0], [['ata', 'bolen', ['bolen', '+', 1]]]]]], ['eger', ['bolen', '=', 2], [['yaz', ['x']]]]],
      ],
    ],
    'a9s-'
  ),
  degiskenler: ['bolen', 'x', 'd'],
  kazanimlar: ['MAT.9.5.1'],
  kalip: 'izleme',
  ipucu: 'Asal sayının tam iki böleni vardır: 1 ve kendisi. Her sayının bölenlerini yeniden say.',
  ipuclari: [
    'Dış döngü listedeki her x’i alsın. İçeride HER d İÇİN 1 ≤ d ≤ x döngüsü x mod d = 0 olan d’leri saysın.',
    'Sayaç her sayı için sıfırdan başlamalı: bolen ← 0 dış döngünün içinde, iç döngüden önce olsun. İç döngüden sonra bolen = 2 ise YAZDIR x.',
  ],
};

// --- Fidan takvimi: aralıktaki günleri say (VE); art arda iki don günü var mı (önceki gün) -------

const ILIK_EN_AZ = 5;
const ILIK_EN_COK = 15;
const hafta = (id: string, ad: string, l: number[], sinar: string): Sinama => ({
  dunya: tezgah(id, ad, { listeler: [{ ad: 'L', etiket: 'En düşük sıcaklıklar (°C, örnek veri)', sayilar: l }] }, { sinar }),
  hedef: {
    degiskenler: {
      uygun: l.filter((x) => x >= ILIK_EN_AZ && x <= ILIK_EN_COK).length,
      tehlike: l.some((x, i) => i > 0 && x < 0 && l[i - 1] < 0) ? 1 : 0,
    },
  },
});
const HAFTALAR = [
  hafta('a9-fidan-d1', 'Değişken hafta', [3, 7, -2, 12, 15, -1, 18], 'Uygun 3 gün (15 dahil); iki don günü var ama art arda değil'),
  hafta('a9-fidan-d2', 'Ilık hafta', [6, 5, 16, 11, 4, 14, 8], 'Uygun 5 gün (5 dahil, 16 değil); don yok'),
  hafta('a9-fidan-d3', 'Soğuk hafta', [-1, -4, 2, 0, 1, -3, 5], 'Uygun 1 gün; ilk iki gün art arda don'),
  hafta('a9-fidan-d4', 'Sıfırın çevresi', [2, -3, 0, -1, -2, 9, 12], 'Uygun 2 gün; −3 ile −1 arasında 0 var, −1 ve −2 art arda'),
];

const A9_FIDAN: Atolye = {
  ...ORTAK,
  id: 'a9-fidan-takvimi',
  sinif: 9,
  ad: 'Fidan takvimi',
  aciklama: 'Haftanın sıcaklıklarından fidan dikmeye uygun günleri say; art arda iki don günü var mı, bul.',
  yonerge: 'Listede bir haftanın en düşük sıcaklıkları var. Kod iki şey bulsun: uygun, 5 ile 15 °C arasındaki (uçlar dahil) gün sayısı; tehlike, art arda iki gün 0 °C’nin altındaysa 1, değilse 0.',
  dunyalar: dunyalar(HAFTALAR),
  hedef: HAFTALAR[0].hedef,
  hedefler: hedefler(HAFTALAR),
  sahne: HAFTA,
  aracKutusu: [ATA('uygun', 0), ATA('tehlike', 0), ATA('onceki', 0), HER_ELEMAN('x', 'L'), EGER(['x', '≥', 5]), ATA('uygun', ['uygun', '+', 1])],
  enCokBlok: 10,
  cozum: k(
    [
      ['ata', 'uygun', 0],
      ['ata', 'tehlike', 0],
      ['ata', 'onceki', 0],
      [
        'herEleman',
        'x',
        'L',
        [
          ['eger', ['VE', ['x', '≥', ILIK_EN_AZ], ['x', '≤', ILIK_EN_COK]], [['ata', 'uygun', ['uygun', '+', 1]]]],
          ['eger', ['VE', ['x', '<', 0], ['onceki', '<', 0]], [['ata', 'tehlike', 1]]],
          ['ata', 'onceki', 'x'],
        ],
      ],
    ],
    'a9f-'
  ),
  degiskenler: ['uygun', 'tehlike', 'onceki', 'x'],
  kazanimlar: ['MAT.9.5.2'],
  kalip: 'niceleyici',
  ipucu: 'İki ayrı soru var: Biri sayma, öbürü "art arda iki don günü var mı?" sorusu. İkinci soru için bir önceki günü de hatırlaman gerekir.',
  ipuclari: [
    'Uygun gün için iki koşul birlikte doğru olmalı: x ≥ 5 VE x ≤ 15. Karşılaştırma işaretinin menüsünde "VE ile koşul ekle" var.',
    'Bir önceki günün sıcaklığını onceki’de tut: Döngünün en sonunda onceki ← x. Tehlike koşulu x < 0 VE onceki < 0; bulununca tehlike ← 1 olur ve bir daha sıfırlanmaz.',
  ],
};

// --- Önerme sınayıcı: "a'ya bölünen her sayı b'ye de bölünür" ------------------------------------

const onerme = (id: string, ad: string, l: number[], a: number, b: number, sinar: string): Sinama => ({
  dunya: tezgah(id, ad, { listeler: [{ ad: 'L', etiket: 'Sınanacak sayılar', sayilar: l }] }, { degiskenler: { a, b }, sinar }),
  hedef: { degiskenler: { destek: l.filter((x) => x % a === 0 && x % b === 0).length, karsit: l.find((x) => x % a === 0 && x % b !== 0) ?? 0 } },
});
const ONERMELER = [
  onerme('a9-onerme-d1', 'a = 4, b = 8', [16, 24, 12, 40, 20, 7], 4, 8, 'İlk karşı örnek 12; 20 da karşı örnek ama ilk değil'),
  onerme('a9-onerme-d2', 'a = 10, b = 5', [30, 15, 50, 7, 100, 20], 10, 5, 'Önerme doğru: karşı örnek yok (karsit = 0)'),
  onerme('a9-onerme-d3', 'a = 6, b = 9', [6, 18, 36, 27, 12], 6, 9, 'Karşı örnek ilk eleman: 6'),
  onerme('a9-onerme-d4', 'a = 3, b = 6', [6, 12, 9, 15, 18, 21], 3, 6, 'İlk karşı örnek 9; 15 ve 21 de karşı örnek'),
];

const A9_ONERME: Atolye = {
  ...ORTAK,
  id: 'a9-onerme-sinayici',
  sinif: 9,
  ad: 'Önerme sınayıcı',
  aciklama: '"a’ya bölünen her sayı b’ye de bölünür" önermesini bir listede sına: örnekleri say, karşı örneği bul.',
  yonerge: 'Önerme: a’ya bölünen her sayı b’ye de bölünür. Kod, önermeyi destekleyen (hem a’ya hem b’ye bölünen) sayıları destek’te saysın; ilk karşı örneği karsit’e yazsın, karşı örnek yoksa karsit = 0 olsun.',
  dunyalar: dunyalar(ONERMELER),
  hedef: ONERMELER[0].hedef,
  hedefler: hedefler(ONERMELER),
  sahne: ONERME,
  aracKutusu: [ATA('destek', 0), ATA('karsit', 0), HER_ELEMAN('x', 'L'), EGER([['x', 'mod', 'a'], '=', 0]), ATA('destek', ['destek', '+', 1]), ATA('karsit', 'x')],
  enCokBlok: 8,
  cozum: k(
    [
      ['ata', 'destek', 0],
      ['ata', 'karsit', 0],
      [
        'herEleman',
        'x',
        'L',
        [
          ['eger', ['VE', [['x', 'mod', 'a'], '=', 0], [['x', 'mod', 'b'], '=', 0]], [['ata', 'destek', ['destek', '+', 1]]]],
          ['eger', ['VE', ['VE', ['karsit', '=', 0], [['x', 'mod', 'a'], '=', 0]], [['x', 'mod', 'b'], '≠', 0]], [['ata', 'karsit', 'x']]],
        ],
      ],
    ],
    'a9o-'
  ),
  degiskenler: ['destek', 'karsit', 'x'],
  kazanimlar: ['MAT.9.5.3'],
  kalip: 'karsi-ornek',
  ipucu: 'Bu önermenin karşı örneği, a’ya bölünüp b’ye bölünmeyen bir sayıdır. Bulunan ilk karşı örneği sonraki sayılar silmemeli.',
  ipuclari: [
    'Destek için iki koşul birlikte: x mod a = 0 VE x mod b = 0. Karşı örnek için x mod a = 0 VE x mod b ≠ 0.',
    'Yalnız ilk karşı örneği tutmak için koşula karsit = 0 da ekle: Karşı örnek bir kez bulununca karsit değişmez.',
  ],
};

// ===========================================================================
// 10. sınıf
// ===========================================================================

/** İç içe üç döngü (k = 5: 125 tur) ve üç listeli seçim uzun sürer: adım sınırı yükseltilir */
const SAYMA_ADIMI = 3000;

// --- Bayrak tasarımı: 3 şerit, k renk, komşu iki şerit aynı renk olamaz ---------------------------

const palet = (id: string, ad: string, renk: number, sinar: string): Sinama => ({
  dunya: tezgah(id, ad, { cikti: 'agac', adimSiniri: SAYMA_ADIMI }, { degiskenler: { k: renk }, sinar }),
  hedef: { degiskenler: { sayac: renk * (renk - 1) * (renk - 1) } },
});
const PALETLER = [
  palet('a10-bayrak-d1', '3 renkli palet', 3, '3 × 2 × 2 = 12'),
  palet('a10-bayrak-d2', '4 renkli palet', 4, '4 × 3 × 3 = 36'),
  palet('a10-bayrak-d3', '2 renkli palet', 2, '2 × 1 × 1 = 2: (1, 2, 1) ve (2, 1, 2)'),
  palet('a10-bayrak-d4', '5 renkli palet', 5, '5 × 4 × 4 = 80'),
];

const A10_BAYRAK: Atolye = {
  ...ORTAK,
  id: 'a10-bayrak-tasarimi',
  sinif: 10,
  ad: 'Bayrak tasarımı',
  aciklama: 'Üç şeritli bayrakta komşu şeritler aynı renk olamaz. Kaç farklı bayrak yapılabilir?',
  yonerge: 'Bayrakta yukarıdan aşağı üç şerit var; her şerit 1’den k’ye numaralı renklerden biriyle boyanır. Komşu iki şerit aynı renk olamaz. Kod yapılabilecek bayrakları saysın (sayac). k her palette farklı.',
  dunyalar: dunyalar(PALETLER),
  hedef: PALETLER[0].hedef,
  hedefler: hedefler(PALETLER),
  sahne: PALET,
  aracKutusu: [ATA('sayac', 0), ATA('sayac', ['sayac', '+', 1]), HER('ust', 1, 'k'), HER('orta', 1, 'k'), HER('alt', 1, 'k'), EGER(['ust', '≠', 'orta']), YAZDIR('ust', 'orta', 'alt')],
  enCokBlok: 8,
  cozum: k(
    [
      ['ata', 'sayac', 0],
      [
        'her',
        'ust',
        1,
        'k',
        [['her', 'orta', 1, 'k', [['her', 'alt', 1, 'k', [['eger', ['VE', ['ust', '≠', 'orta'], ['orta', '≠', 'alt']], [['ata', 'sayac', ['sayac', '+', 1]], ['yaz', ['ust', 'orta', 'alt']]]]]]]]],
      ],
    ],
    'a10b-'
  ),
  degiskenler: ['sayac', 'ust', 'orta', 'alt'],
  kazanimlar: ['MAT.10.5.1'],
  kalip: 'carpma-kurali',
  ipucu: 'Her şerit için bir döngü kur: İç içe üç döngü her bayrağı bir kez üretir. Sonra kurala uyanları say.',
  ipuclari: [
    'Kural iki karşılaştırmadır: üst ile orta farklı VE orta ile alt farklı. Üst ve alt şerit aynı renk olabilir.',
    'Sonucu çarpma kuralıyla denetle: Üst şeride k, ortaya k − 1, alta yine k − 1 renk kalır.',
  ],
};

// --- Otopark ücreti: ilk saat + (x − 1) × ek, günlük tavan -------------------------------------

const otoparkUcreti = (x: number, ilk: number, ek: number, tavan: number) => Math.min(ilk + (x - 1) * ek, tavan);
const otopark = (id: string, ad: string, saatler: number[], ilk: number, ek: number, tavan: number, sinar: string): Sinama => ({
  dunya: tezgah(
    id,
    ad,
    { listeler: [{ ad: 'X', etiket: 'Park süreleri (saat)', sayilar: saatler }], cikti: 'tablo', tabloBasliklari: ['saat', 'ücret (TL)'] },
    { degiskenler: { ilk, ek, tavan }, sinar }
  ),
  hedef: { cikti: ikililer(saatler.map((x) => [x, otoparkUcreti(x, ilk, ek, tavan)] as [number, number])), ciktiGizli: true },
});
const OTOPARKLAR = [
  otopark('a10-otopark-d1', 'Çarşı otoparkı', [1, 2, 3, 5, 8], 30, 20, 120, '5 saat 110 TL; 8 saatte tavan (120)'),
  otopark('a10-otopark-d2', 'Hastane otoparkı', [1, 3, 5, 6, 10], 20, 10, 60, '5 saat tam tavanda (60); sonra hep 60'),
  otopark('a10-otopark-d3', 'Uzun süreli otopark', [1, 2, 4, 9], 25, 15, 500, 'Tavana hiç ulaşılmaz'),
  otopark('a10-otopark-d4', 'Havalimanı otoparkı', [1, 2, 4, 7, 12, 24], 50, 25, 200, '7 saat tam tavanda (200); sonra hep 200'),
];

const A10_OTOPARK: Atolye = {
  ...ORTAK,
  id: 'a10-otopark-ucreti',
  sinif: 10,
  ad: 'Otopark ücreti',
  aciklama: 'Park süresinden ücreti hesaplayan bir fonksiyon makinesi kur; günlük ücretin bir tavanı var.',
  yonerge: 'Otoparkta ilk saat ilk TL, sonraki her saat ek TL tutar; ama günlük ücret tavan TL’yi geçemez. Kod X’teki her park süresi için (saat, ücret) ikilisini yazdırsın. Ücretler örnek veridir.',
  dunyalar: dunyalar(OTOPARKLAR),
  hedef: OTOPARKLAR[0].hedef,
  hedefler: hedefler(OTOPARKLAR),
  sahne: OTOPARK,
  aracKutusu: [HER_ELEMAN('x', 'X'), ATA('ucret', ['ilk', '+', 1]), EGER(['ucret', '<', 0]), YAZDIR('x', 'ucret')],
  enCokBlok: 6,
  cozum: k([['herEleman', 'x', 'X', [['ata', 'ucret', ['ilk', '+', [['x', '-', 1], '×', 'ek']]], ['eger', ['ucret', '>', 'tavan'], [['ata', 'ucret', 'tavan']]], ['yaz', ['x', 'ucret']]]]], 'a10o-'),
  degiskenler: ['ucret', 'x'],
  kazanimlar: ['MAT.10.5.2'],
  kalip: 'fonksiyon',
  ipucu: 'Bir fonksiyon makinesi kur: Girdi park süresi, çıktı ücret. Önce kuralı formüle çevir, sonra tavan kuralını uygula.',
  ipuclari: [
    'İlk saatten sonra x − 1 saat kalır: ucret ← ilk + (x − 1) × ek. Şablondaki 1’e dokunup işlem ekleyerek kur.',
    'Ücret tavanı aşarsa ücret tavan olmalı: EĞER ucret > tavan İSE ucret ← tavan. YAZDIR x, ucret döngünün en sonunda olsun.',
  ],
};

// --- Kahvaltı tabağı: üç fiyat listesinden birer seçim, toplam en çok bütçe ----------------------

const kantin = (id: string, ad: string, a: number[], b: number[], c: number[], butce: number, sinar: string): Sinama => {
  let tabak = 0;
  for (const x of a) for (const y of b) for (const z of c) if (x + y + z <= butce) tabak += 1;
  return {
    dunya: tezgah(
      id,
      ad,
      {
        listeler: [
          { ad: 'A', etiket: 'Unlu mamuller (TL, örnek veri)', sayilar: a },
          { ad: 'B', etiket: 'Kahvaltılıklar (TL)', sayilar: b },
          { ad: 'C', etiket: 'İçecekler (TL)', sayilar: c },
        ],
        adimSiniri: SAYMA_ADIMI,
      },
      { degiskenler: { butce }, sinar }
    ),
    hedef: { degiskenler: { tabak } },
  };
};
const KANTINLER = [
  kantin('a10-kantin-d1', 'Okul kantini', [15, 25], [30, 45, 60], [10, 20], 80, '7 tabak; ikisi tam 80 TL'),
  kantin('a10-kantin-d2', 'Spor salonu kantini', [10, 20, 35], [40, 55], [15, 25, 30], 90, '10 tabak; dördü tam 90 TL'),
  kantin('a10-kantin-d3', 'Dar bütçe', [20, 30], [50, 65], [25, 35], 90, 'En ucuz tabak 95 TL: hiç tabak yok'),
  kantin('a10-kantin-d4', 'Bol bütçe', [12, 18], [35, 48], [14], 100, 'Bütün tabaklar bütçede: 2 × 2 × 1 = 4'),
];

const A10_KANTIN: Atolye = {
  ...ORTAK,
  id: 'a10-kahvalti-tabagi',
  sinif: 10,
  ad: 'Kahvaltı tabağı',
  aciklama: 'Üç listeden birer yiyecek seç: Bütçeyi aşmayan kaç farklı kahvaltı tabağı var?',
  yonerge: 'Kahvaltı tabağı için bir unlu mamul (A), bir kahvaltılık (B) ve bir içecek (C) seçilir. Kod, toplam fiyatı en çok butce TL olan tabakları saysın (tabak). Fiyatlar ve bütçe her kantinde farklı.',
  dunyalar: dunyalar(KANTINLER),
  hedef: KANTINLER[0].hedef,
  hedefler: hedefler(KANTINLER),
  sahne: KANTIN,
  // Çıktı (ağaç) yok: üç fiyat listesi tezgâhı doldurur; sayılan tabaklar izleme tablosunda görünür
  aracKutusu: [ATA('tabak', 0), ATA('tabak', ['tabak', '+', 1]), HER_ELEMAN('a', 'A'), HER_ELEMAN('b', 'B'), HER_ELEMAN('c', 'C'), EGER([['a', '+', 'b'], '≤', 'butce'])],
  enCokBlok: 7,
  cozum: k(
    [
      ['ata', 'tabak', 0],
      ['herEleman', 'a', 'A', [['herEleman', 'b', 'B', [['herEleman', 'c', 'C', [['eger', [[['a', '+', 'b'], '+', 'c'], '≤', 'butce'], [['ata', 'tabak', ['tabak', '+', 1]]]]]]]]]],
    ],
    'a10k-'
  ),
  degiskenler: ['tabak', 'a', 'b', 'c'],
  kazanimlar: ['MAT.10.5.1'],
  kalip: 'carpma-kurali',
  ipucu: 'Her seçim için bir döngü: İç içe üç döngü bütün tabakları bir kez üretir. Sonra bütçeye uyanları say.',
  ipuclari: [
    'Tabağın tutarı a + b + c. Kutudaki koşulda b’ye dokunup "b + 1" seç, 1’i c yap.',
    'Tutar tam bütçe kadar olabilir: "En çok butce TL" demek a + b + c ≤ butce demektir.',
  ],
};

/** Sınıf sırasıyla: hazırlık, 9, 10 (her sınıfa üç proje) */
export const ATOLYELER_LISE: readonly Atolye[] = [AH_ORUNTU, AH_KIRICI, AH_MAKINE, A9_SUZGEC, A9_FIDAN, A9_ONERME, A10_BAYRAK, A10_OTOPARK, A10_KANTIN];
