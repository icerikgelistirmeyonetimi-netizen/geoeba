/**
 * Algoritma Laboratuvarı — lise hazırlık sınıfı (Mantık adası): altı ünite, tezgâhta (robotsuz) çalışır.
 * TEGM geri bildirimi, Kasım 2026: algoritma uygulaması lisenin algoritma çıktılarını da karşılamalı.
 * Aralık 2026: her kazanıma ikinci bir ünite (başka bağlam, başka algoritma fikri) eklendi.
 *
 *   1. Sayı örüntüleri  terimleri üret, farktan kurala, genel terim, 100'ü aşan ilk terim   MAT.H.3.1
 *   2. Sanı ve sınama   kâğıt katlama (oran), tek sayıların toplamı = n², sanıyı sına,
 *                        merdiven yolları (iki değişken), çemberde bölgeler (karşı örnek),
 *                        ardışık terimlerin oranı                                            MAT.H.3.1
 *   3. Şifreyi çöz      Sezar şifresini oku, geri kaydır, alfabenin başında 29 ekle,
 *                        örnek çiftten anahtarı bul (tümevarım)                              MAT.H.3.2
 *   4. Gizli notlar     hazine avı: sayı kodu, iki kat kodu, atlamalı okuma, bütün
 *                        anahtarları dene (kaba kuvvet), ileri kaydırarak çöz, artan anahtar  MAT.H.3.2
 *   5. Şifre kur        çözmenin tersiyle şifrele, kayan anahtar, ayna şifre, sınır hatası,
 *                        çarpımlı şifre (analoji)                                            MAT.H.3.3
 *   6. Harflerin yeri   sınıf postası: iki raylı çit, sayacı sıfırla, ikili takas, tek kalan
 *                        harf, kendi kendini çözen şifre, üç raylı çit (analoji)              MAT.H.3.3
 *
 * Harfler 29 harfli Türk alfabesindeki sıralarıyla işlenir (A = 1 … Z = 29); kazanım içeriklerindeki
 * (public/kazanim-icerikleri/MAT.H.3.2-a.html) "Döngüsel alfabe çarkı" ve "Toplam > 29 mu? 29 çıkar" kuralıyla aynı.
 * Kod paneli çalıştırılabilir Türkçe sözde kod ve salt okunur Python görünümüdür.
 */
import { HAZIRLIK, type Gorev, type Unite } from './gorev';
import { tezgah } from './dunya';
import { sayiMetni } from './program';
import type { Iz } from './yorumlayici';
import { ATA, EGER, HER, HER_ELEMAN, KADAR, KEZ, LISE_ORTAK, tahminKutulari, YAZDIR, aynala, carp, cikti, ciktiYazisi, ciktidakiSira, harfler, ikililer, k, kaydir, kayanKaydir, sayilar, sonDeger } from './liseOrtak';

const ORTAK = { ...LISE_ORTAK, sinif: HAZIRLIK };

// ---------------------------------------------------------------------------
// Ek ünitelerin yardımcıları (beklenen çıktılar; testler de kullanır)
// ---------------------------------------------------------------------------

/** Çıktı öğelerinin i. parçaları: değer tablosunun i. satırı ("1", "4" …) */
const satir = (iz: Iz, i: number): string[] => iz.son.cikti.map((o) => o.parcalar[i] ?? '');
/** Sıralı n'lilerin çıktı öğeleri: "(1, 1, 1)" */
const nliler = (l: number[][]): string[] => l.map((x) => `(${x.map(sayiMetni).join(', ')})`);

/** Ardışık iki terim ve oranları: her turda (b, b ÷ a) yazılır, sonra a, b ← b, a + b (yorumlayıcı gibi yuvarlanır) */
export function oranlar(a: number, b: number, n: number): string[] {
  const l: string[] = [];
  for (let i = 0; i < n; i++) {
    l.push(`(${sayiMetni(b)}, ${sayiMetni(Math.round((b / a) * 1e6) / 1e6)})`);
    [a, b] = [b, a + b];
  }
  return l;
}

/** Bütün anahtarları deneme: her k = 1 … son için şifreli metnin k geri kaydırılmış harfleri, "(k, H)" öğeleri */
export function adaylar(sifreli: string, son: number): string[] {
  const l: string[] = [];
  for (let a = 1; a <= son; a++) for (const h of kaydir(sifreli, -a)) l.push(`(${a}, ${h})`);
  return l;
}

/** Kaba kuvvet çıktısında sözcüğü veren anahtar (ağacın dalı); yoksa 0 */
function anahtari(iz: Iz, sozcuk: string): number {
  const dallar = new Map<string, string>();
  for (const o of iz.son.cikti) dallar.set(o.parcalar[0], (dallar.get(o.parcalar[0]) ?? '') + (o.parcalar[1] ?? ''));
  for (const [a, s] of dallar) if (s === sozcuk) return Number(a);
  return 0;
}

/** Çit şifresi: harfler sırayla `ray` raya dağıtılır (1. harf 1. raya …), raylar sırayla okunur */
export function citSifresi(metin: string, ray: number): string {
  const h = [...metin];
  let s = '';
  for (let r = 0; r < ray; r++) s += h.filter((_, i) => i % ray === r).join('');
  return s;
}

/** İkili takas: her ikilinin iki harfi yer değiştirir; tek kalan son harf yerinde kalır */
export function ikiliTakas(metin: string): string {
  const h = [...metin];
  let s = '';
  for (let i = 0; i + 1 < h.length; i += 2) s += h[i + 1] + h[i];
  return h.length % 2 ? s + h[h.length - 1] : s;
}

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
// 1b. Sanı ve sınama (MAT.H.3.1): kâğıt, tek sayılar, merdiven, çember
// ---------------------------------------------------------------------------

/** Çemberde n nokta (n = 1 … 6) birbirine bağlanınca oluşan en çok bölge sayısı: 1, 2, 4, 8, 16, sonra 31 */
const CEMBER = [1, 2, 4, 8, 16, 31];
const ORAN_BASLIKLARI = ['terim', 'oran'];

const SANI_1 = tezgah('sh-sani-katla', 'Kâğıt katlama', { cikti: 'tablo', tabloBasliklari: ['katlama', 'katman'] });
const SANI_2 = tezgah('sh-sani-tek', 'Tek sayılar', { cikti: 'tablo', tabloBasliklari: ['n', 'toplam'] });
const SANI_3 = tezgah('sh-sani-sekiz', 'Sekiz terim', { cikti: 'tablo', tabloBasliklari: ['n', 'toplam', 'n × n'] });
const SANI_4 = tezgah('sh-sani-merdiven', 'Merdiven yolları', {});
const SANI_5 = tezgah('sh-sani-cember', 'Çemberde bölgeler', { listeler: [{ ad: 'B', etiket: 'Sayılan bölgeler (1–6 nokta)', sayilar: CEMBER }], cikti: 'tablo', tabloBasliklari: ['sayılan', 'sanı'] });
const SANI_6 = tezgah('sh-sani-oran', 'Oranlar', { cikti: 'tablo', tabloBasliklari: ORAN_BASLIKLARI }, { degiskenler: { a: 1, b: 2 } });

/** İlk n tek sayının toplamı, her turda (n, toplam) */
const TEK_TOPLAM = (son: number, onek: string) =>
  k([['ata', 'toplam', 0], ['her', 'n', 1, son, [['ata', 'toplam', ['toplam', '+', [[2, '×', 'n'], '-', 1]]], ['yaz', ['n', 'toplam']]]]], onek);
const TEK_KUTUSU = [ATA('toplam', 0), HER('n', 1, 6), ATA('toplam', ['toplam', '+', [[2, '×', 'n'], '-', 1]])];

const SANI_GOREVLERI: Gorev[] = [
  {
    id: 'sh-sani-1',
    tur: 'yaz',
    baslik: 'İkiye katla',
    yonerge: 'Bir kâğıdı her katlayışta katman sayısı 2 katına çıkar: 1, 2, 4, 8, 16, 32. Kod her turda 1 ekliyor. Farka değil orana bak; katmanı güncelleyen satırı düzelt.',
    dunya: SANI_1,
    hedef: { cikti: ikililer([0, 1, 2, 3, 4, 5].map((n) => [n, 2 ** n] as [number, number])), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('katman', 1), HER('n', 0, 5), YAZDIR('n', 'katman'), ATA('katman', ['katman', '+', 1])],
    baslangic: k([['ata', 'katman', 1], ['her', 'n', 0, 5, [['yaz', ['n', 'katman']], ['ata', 'katman', ['katman', '+', 1]]]]], 'shs1b-'),
    cozum: k([['ata', 'katman', 1], ['her', 'n', 0, 5, [['yaz', ['n', 'katman']], ['ata', 'katman', ['katman', '×', 2]]]]], 'shs1-'),
    degiskenler: ['katman', 'n'],
    ipuclari: ['Farklar 1, 2, 4, 8, 16: sabit değil. Ardışık terimleri böl: 2 ÷ 1, 4 ÷ 2, 8 ÷ 4. Bölüm hep aynı mı?', 'Son satırdaki katman ← katman + 1 ifadesinde + işaretine dokunup × seç, 1’i 2 yap.'],
    basari: (iz) => `Oldu! Katmanlar ${satir(iz, 1).join(', ')}. Oran hep 2: n katlamada 2ⁿ katman olur. Fark sabit değilse ardışık terimlerin oranına bakılır.`,
    soru: { metin: '10 katlamada kaç katman olur?', birim: 'katman', cevap: (iz) => Number(satir(iz, 1).at(-1)) * 2 ** 5, sonrasi: '2¹⁰ = 1024: Her katlama katmanları 2 katına çıkarır.', yonlendirme: '5 katlamada 32 katman var. 5 katlama daha: 32’yi 5 kez 2 ile çarp.' },
    kazanimlar: ['MAT.H.3.1'],
  },
  {
    id: 'sh-sani-2',
    tur: 'tahmin',
    baslik: 'Tek sayıların toplamı',
    yonerge: 'Kod ilk n tek sayıyı topluyor (1, 1 + 3, 1 + 3 + 5 …) ve her toplamı tabloya yazıyor. Çalıştırmadan tahmin et: İlk 6 tek sayının toplamı kaç?',
    dunya: SANI_2,
    hedef: { cikti: ikililer([1, 2, 3, 4, 5, 6].map((n) => [n, n * n] as [number, number])), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: TEK_TOPLAM(6, 'shs2b-'),
    cozum: TEK_TOPLAM(6, 'shs2-'),
    degiskenler: ['toplam', 'n'],
    ipuclari: ['n. tek sayı 2 × n − 1. 6. tek sayı kaç?', 'Toplamları sırayla bul: 1, 4, 9, 16 … Bu sayılar hangi sayıların dizisi?'],
    tahmin: { metin: 'İlk 6 tek sayının toplamı kaç?', birim: '', cevap: (iz) => Number(satir(iz, 1).at(-1)), yonlendirme: '6. tek sayı 11: 1 + 3 + 5 + 7 + 9 + 11 topla.' },
    basari: (iz) => `Oldu! Toplamlar ${satir(iz, 1).join(', ')}: hepsi kare sayı. Sanı: İlk n tek sayının toplamı n × n. Altı terim bir sanı verir; sanı daha çok terimde sınanmalı.`,
    kazanimlar: ['MAT.H.3.1'],
  },
  {
    id: 'sh-sani-3',
    tur: 'kurgu',
    baslik: 'Sanıyı sına',
    yonerge: 'Sanı: İlk n tek sayının toplamı n × n. Sanıyı 8 terimde sına: Döngü 8’e kadar dönsün; her satırda toplamın yanına n × n de yazılsın.',
    dunya: SANI_3,
    hedef: { cikti: nliler([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [n, n * n, n * n])), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [...TEK_KUTUSU, YAZDIR('n', 'toplam'), YAZDIR('n', 'toplam', 'n')],
    baslangic: 'onceki',
    cozum: k([['ata', 'toplam', 0], ['her', 'n', 1, 8, [['ata', 'toplam', ['toplam', '+', [[2, '×', 'n'], '-', 1]]], ['yaz', ['n', 'toplam', ['n', '×', 'n']]]]]], 'shs3-'),
    degiskenler: ['toplam', 'n'],
    ipuclari: ['Döngünün sonunu 6’dan 8’e çıkar; YAZDIR’ı üç değerli YAZDIR ile değiştir.', 'Üçüncü değer n: ona dokunup "n × 2" seç, sonra 2’yi n yap.'],
    basari: (iz) =>
      `Oldu! ${satir(iz, 0).length} satırın hepsinde toplam = n × n. Sanı güçlendi ama kanıtlanmadı. Kanıtın fikri: n × n’lik kareye 2n + 1 kare (bir L şeridi) eklenince (n + 1) × (n + 1)’lik kare olur.`,
    kazanimlar: ['MAT.H.3.1'],
  },
  {
    id: 'sh-sani-4',
    tur: 'hata',
    baslik: 'Merdiven yolları',
    yonerge: 'Merdiveni birer ya da ikişer basamak çıkmanın yolları: 1, 2, 3, 5, 8, 13. Her terim önceki ikisinin toplamı. Kod 1, 2, 4, 8 yazdırıyor: a’nın eski değeri nerede kayboluyor?',
    dunya: SANI_4,
    hedef: { cikti: sayilar([1, 2, 3, 5, 8, 13]) },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('a', 1), ATA('b', 2), KEZ(6), YAZDIR('a'), ATA('c', ['a', '+', 'b']), ATA('a', 'b'), ATA('b', ['a', '+', 'b']), ATA('b', 'c')],
    baslangic: k([['ata', 'a', 1], ['ata', 'b', 2], ['kez', 6, [['yaz', ['a']], ['ata', 'a', 'b'], ['ata', 'b', ['a', '+', 'b']]]]], 'shs4b-'),
    cozum: k([['ata', 'a', 1], ['ata', 'b', 2], ['kez', 6, [['yaz', ['a']], ['ata', 'c', ['a', '+', 'b']], ['ata', 'a', 'b'], ['ata', 'b', 'c']]]], 'shs4-'),
    degiskenler: ['a', 'b', 'c'],
    ipuclari: ['İzleme tablosuna bak: a ← b satırından sonra a’nın eski değeri silindi; b ← a + b yeni a’yı kullanıyor.', 'Toplamı önce yeni bir değişkende tut: c ← a + b; sonra a ← b ve b ← c.'],
    basari: (iz) => `Buldun! ${ciktiYazisi(iz)}: Her terim önceki iki terimin toplamı. İki değişkenle yürüyen örüntüde atamaların sırası önemlidir; eski değer silinmeden önce saklanır.`,
    kazanimlar: ['MAT.H.3.1'],
  },
  {
    id: 'sh-sani-5',
    tur: 'yaz',
    baslik: 'Sanı yanılabilir',
    yonerge: 'Çemberde n nokta birbirine bağlanınca oluşan bölgeler sayıldı: B listesi. Sanı: Her yeni noktada bölgeler 2 katına çıkar. Sanının değerini her sayılan değerin yanına yazdır.',
    dunya: SANI_5,
    hedef: { cikti: ikililer(CEMBER.map((b, i) => [b, 2 ** i] as [number, number])), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('sani', 1), HER_ELEMAN('b', 'B'), YAZDIR('b', 'sani'), ATA('sani', ['sani', '+', 1])],
    baslangic: k([['ata', 'sani', 1], ['herEleman', 'b', 'B', [['yaz', ['b', 'sani']]]]], 'shs5b-'),
    cozum: k([['ata', 'sani', 1], ['herEleman', 'b', 'B', [['yaz', ['b', 'sani']], ['ata', 'sani', ['sani', '×', 2]]]]], 'shs5-'),
    degiskenler: ['sani'],
    ipuclari: ['Kâğıt katlamada katmanı nasıl 2 katına çıkardın? Aynı satırı döngünün sonuna ekle.', 'YAZDIR’dan sonra sani ← sani × 2.'],
    basari: (iz) => `Oldu! İlk beş terimde sanı tuttu, 6. terimde tutmadı: Sanı ${satir(iz, 1).at(-1)} diyor, sayılan ${satir(iz, 0).at(-1)}. Birkaç terim bir kuralı kanıtlamaz; tek bir karşı örnek çürütür.`,
    soru: {
      metin: 'Sanı kaç noktada ilk kez bozuldu?',
      birim: 'nokta',
      cevap: (iz) => {
        const s = satir(iz, 1);
        return satir(iz, 0).findIndex((x, i) => x !== s[i]) + 1;
      },
      sonrasi: '6 noktada sanı 32 der, sayılan 31: Bu bir karşı örnektir.',
      yonlendirme: 'Tablonun iki satırını soldan sağa karşılaştır: İlk farklı sütun kaçıncı?',
    },
    kazanimlar: ['MAT.H.3.1'],
  },
  {
    id: 'sh-sani-6',
    tur: 'yaz',
    zorlu: true,
    baslik: 'Oran nereye gidiyor?',
    yonerge: 'Merdiven yollarında ardışık iki terimin oranı b ÷ a: 2 ÷ 1, 3 ÷ 2, 5 ÷ 3 … Her turda terimi (b) ve oranı tabloya yazdır. Oranlar hangi sayıya yaklaşıyor?',
    dunya: SANI_6,
    hedef: { cikti: oranlar(1, 2, 7), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [KEZ(7), YAZDIR('b', 'b'), ATA('c', ['a', '+', 'b']), ATA('a', 'b'), ATA('b', 'c')],
    baslangic: k([['kez', 7, [['ata', 'c', ['a', '+', 'b']], ['ata', 'a', 'b'], ['ata', 'b', 'c']]]], 'shs6b-'),
    cozum: k([['kez', 7, [['yaz', ['b', ['b', '÷', 'a']]], ['ata', 'c', ['a', '+', 'b']], ['ata', 'a', 'b'], ['ata', 'b', 'c']]]], 'shs6-'),
    degiskenler: ['a', 'b', 'c'],
    ekSinamalar: [{ dunya: tezgah('sh-sani-oran-2', 'a = 2, b = 1', { cikti: 'tablo', tabloBasliklari: ORAN_BASLIKLARI }, { degiskenler: { a: 2, b: 1 } }), hedef: { cikti: oranlar(2, 1, 7) } }],
    ipuclari: ['YAZDIR’ı güncellemelerden önce koy: Tablonun ilk sütunu (2, 2) olmalı.', 'YAZDIR’ın ikinci değeri b: ona dokunup "b ÷ 2" seç, sonra 2’yi a yap.'],
    basari: (iz) =>
      `Oldu! Oranlar sırayla ${satir(iz, 1).join('; ')}. Oranlar 1,62’ye yaklaşıyor (altın oran, yaklaşık 1,618). Gizli sınamada başka başlangıç değerleriyle de aynı sayıya yaklaştı: Sanı güçlendi.`,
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
// 2b. Gizli notlar (MAT.H.3.2): hazine avı; her not başka bir kuralla yazılmış
//     KANTİN → BAHÇE → SERA → SALON → DOLAP → KUPA (hazine)
// ---------------------------------------------------------------------------

const KANTIN_KODU = [14, 1, 17, 24, 12, 17];
/** BAHÇE: her harfin sırası 2 ile çarpılmış */
const BAHCE_KODU = [4, 2, 20, 8, 12];
/** SERA: asıl harfler çift sıralarda, aradakiler süs */
const SUSLU_NOT = 'PSHEJRCA';
/** SALON, k = 4 (öğrenci bilmez; anahtar 1–6 arasında) */
const SALON_SIFRELI = kaydir('SALON', 4);
/** Kaba kuvvette denenen anahtarlar: 1 … ANAHTAR_SONU (ağaç tezgâha sığsın diye 6) */
const ANAHTAR_SONU = 6;
/** DOLAP, aynı anahtar */
const DOLAP_SIFRELI = kaydir('DOLAP', 4);
/** KUPA (hazine), anahtar her harfte 1 artar (1, 2, 3, 4) */
const KUPA_SIFRELI = kayanKaydir('KUPA', 1);

// Örnek çift tek listede: harflerin altında sıraları, etikette kodu (tezgâh yüksekliği çıktıya yer bıraksın)
const NOT_1 = tezgah('sh-not-kantin', '1. not', {
  listeler: [
    { ad: 'AÇIK', etiket: 'Örnek: ADA = 1 5 1', harfler: 'ADA' },
    { ad: 'S', etiket: 'Not', sayilar: KANTIN_KODU },
  ],
});
const NOT_2 = tezgah('sh-not-bahce', '2. not', {
  listeler: [
    { ad: 'AÇIK', etiket: 'Örnek: KEDİ = 28 12 10 24', harfler: 'KEDİ' },
    { ad: 'S', etiket: 'Not', sayilar: BAHCE_KODU },
  ],
});
const NOT_3 = tezgah('sh-not-sera', '3. not', {
  listeler: [
    { ad: 'ŞİFRELİ', etiket: 'Örnek: TEKV içinde EV gizli', harfler: 'TEKV' },
    { ad: 'M', etiket: 'Not', harfler: SUSLU_NOT },
  ],
});
const NOT_4 = tezgah('sh-not-salon', '4. not', { listeler: [{ ad: 'M', etiket: `Şifreli not (anahtar 1–${ANAHTAR_SONU})`, harfler: SALON_SIFRELI }], cikti: 'agac' });
const NOT_5 = tezgah('sh-not-dolap', '5. not', { listeler: [{ ad: 'M', etiket: 'Şifreli not', harfler: DOLAP_SIFRELI }] }, { degiskenler: { k: 4 } });
const NOT_6 = tezgah('sh-not-kupa', 'Son not', {
  listeler: [
    { ad: 'AÇIK', etiket: 'Örnek: açık metin', harfler: 'ELMA' },
    { ad: 'ŞİFRELİ', etiket: 'Örnek: şifreli metin', harfler: kayanKaydir('ELMA', 1) },
    { ad: 'M', etiket: 'Şifreli not', harfler: KUPA_SIFRELI },
  ],
  cark: { kaydirma: 'k', yon: 'coz' },
});

const SAYI_KODU_KUTUSU = [HER_ELEMAN('s', 'S'), YAZDIR('s'), YAZDIR(['HARF', 's'])];
/** Tek anahtarla geri kaydırarak çözme (k ← 1): kaba kuvvetin ve artan anahtarın başlangıcı */
const TEK_ANAHTAR = (onek: string, sona: Parameters<typeof k>[0] = []) =>
  k([['ata', 'k', 1], ['herEleman', 'h', 'M', [['ata', 'y', [['SIRA', 'h'], '-', 'k']], ['eger', ['y', '<', 1], [['ata', 'y', ['y', '+', 29]]]], ['yaz', [['HARF', 'y']]], ...sona]]], onek);

const NOT_GOREVLERI: Gorev[] = [
  {
    id: 'sh-not-1',
    tur: 'yaz',
    baslik: 'Sayılarla not',
    yonerge: 'Hazine avı başladı! 1. not sayılarla yazılmış. Tezgâhtaki örnek, harflerin hangi sayılarla yazıldığını gösteriyor. Notun her sayısını harfe çevirip yazdır.',
    dunya: NOT_1,
    hedef: { cikti: harfler('KANTİN'), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: SAYI_KODU_KUTUSU,
    baslangic: 'bos',
    cozum: k([['herEleman', 's', 'S', [['yaz', [['HARF', 's']]]]]], 'shn1-'),
    ipuclari: ['Örnekte A → 1, D → 5. Her harfin altındaki sıra numarasına bak.', 'Her sayı bir harfin sırası: HER s ∈ S İÇİN döngüsünün içine YAZDIR HARF(s) koy.'],
    basari: (iz) => `Oldu! ${KANTIN_KODU.join(' ')} → ${ciktiYazisi(iz)}. Her sayı, harfin alfabedeki sırası. Sıradaki not kantinde!`,
    kazanimlar: ['MAT.H.3.2'],
  },
  {
    id: 'sh-not-2',
    tur: 'kurgu',
    baslik: 'Sayılar iki katı',
    yonerge: 'Kantindeki 2. not da sayılarla yazılmış ama kural değişmiş. Örnek çifte bak: KEDİ hangi sayılara dönüşmüş? Kuralı bul, kodu yeni kurala uyarla.',
    dunya: NOT_2,
    hedef: { cikti: harfler('BAHÇE'), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: SAYI_KODU_KUTUSU,
    baslangic: 'onceki',
    cozum: k([['herEleman', 's', 'S', [['yaz', [['HARF', ['s', '÷', 2]]]]]]], 'shn2-'),
    ipuclari: ['K’nin sırası 14, kodu 28. E’nin sırası 6, kodu 12. Sayı ile sıra arasında nasıl bir ilişki var?', 'Her sayı, sıranın 2 katı. Çözmek için ters işlem: HARF(s) içindeki s’ye dokun, "s ÷ 2" seç.'],
    basari: (iz) => `Oldu! ${BAHCE_KODU.join(' ')} → ${ciktiYazisi(iz)}. Şifrelerken sıra 2 ile çarpılmış; çözerken 2’ye bölündü. Örnek çiftlerden kuralı çıkarmak tümevarımdır.`,
    kazanimlar: ['MAT.H.3.2'],
  },
  {
    id: 'sh-not-3',
    tur: 'hata',
    baslik: 'Süs harfler',
    yonerge: 'Bahçedeki 3. notta harflerin arasına süs harfler karışmış. Örneğe bak: Asıl harfler hangi sıralarda? Kod süs harfleri yazdırıyor; koşulu düzelt.',
    dunya: NOT_3,
    hedef: { cikti: harfler('SERA'), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('i', 0), HER_ELEMAN('h', 'M'), ATA('i', ['i', '+', 1]), EGER([['i', 'mod', 2], '=', 1]), YAZDIR('h')],
    baslangic: k([['ata', 'i', 0], ['herEleman', 'h', 'M', [['ata', 'i', ['i', '+', 1]], ['eger', [['i', 'mod', 2], '=', 1], [['yaz', ['h']]]]]]], 'shn3b-'),
    cozum: k([['ata', 'i', 0], ['herEleman', 'h', 'M', [['ata', 'i', ['i', '+', 1]], ['eger', [['i', 'mod', 2], '=', 0], [['yaz', ['h']]]]]]], 'shn3-'),
    degiskenler: ['i'],
    ipuclari: ['Örnekte TEKV’den EV çıkıyor: E 2., V 4. sırada. Asıl harfler tek sıralarda mı, çift sıralarda mı?', 'Çift sıradaki harfte i mod 2 = 0 olur. Koşuldaki 1’i 0 yap.'],
    basari: (iz) => `Buldun! ${SUSLU_NOT} → ${ciktiYazisi(iz)}: Asıl harfler 2., 4., 6. ve 8. sıralarda. i mod 2 = 0 koşulu çift sıraları seçer.`,
    kazanimlar: ['MAT.H.3.2'],
  },
  {
    id: 'sh-not-4',
    tur: 'yaz',
    baslik: 'Bütün anahtarlar',
    yonerge: 'Seradaki 4. notun anahtarı bilinmiyor; yalnız 1 ile 6 arasında olduğu biliniyor. Her k için çözülen harfleri k ile birlikte yazdır. Hangi dalda anlamlı bir sözcük var?',
    dunya: NOT_4,
    hedef: { cikti: adaylar(SALON_SIFRELI, ANAHTAR_SONU), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [HER('k', 1, ANAHTAR_SONU), ATA('k', 1), HER_ELEMAN('h', 'M'), ATA('y', [['SIRA', 'h'], '-', 'k']), EGER(['y', '<', 1]), ATA('y', ['y', '+', 29]), YAZDIR(['HARF', 'y']), YAZDIR('k', ['HARF', 'y'])],
    baslangic: TEK_ANAHTAR('shn4b-'),
    cozum: k([['her', 'k', 1, ANAHTAR_SONU, [['herEleman', 'h', 'M', [['ata', 'y', [['SIRA', 'h'], '-', 'k']], ['eger', ['y', '<', 1], [['ata', 'y', ['y', '+', 29]]]], ['yaz', ['k', ['HARF', 'y']]]]]]]], 'shn4-'),
    degiskenler: ['k', 'y'],
    ipuclari: [`Hazır kod yalnız k = 1 ile çözüyor. Harf döngüsünü HER k İÇİN 1 ≤ k ≤ ${ANAHTAR_SONU} döngüsünün içine al; k ← 1 satırını sil.`, 'YAZDIR HARF(y) yerine iki değerli YAZDIR k, HARF(y) kullan: Her k ağaçta bir dal olur.'],
    basari: (iz) => `Oldu! ${ANAHTAR_SONU} anahtar denendi; yalnız k = ${anahtari(iz, 'SALON')} dalında anlamlı bir sözcük var: SALON. Bütün anahtarları denemek (kaba kuvvet) kaydırma şifresini kırar.`,
    kazanimlar: ['MAT.H.3.2'],
  },
  {
    id: 'sh-not-5',
    tur: 'tahmin',
    baslik: 'Geri 4, ileri 25',
    yonerge: 'Salondaki 5. not da aynı anahtarla (k = 4) şifrelenmiş. Bu kod 4 geri kaydırmak yerine 29 − 4 = 25 ileri kaydırıyor. İlk harf Ğ: Çözülünce kaçıncı harf çıkar?',
    dunya: NOT_5,
    hedef: { cikti: harfler('DOLAP'), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k([['ata', 'ileri', [29, '-', 'k']], ['herEleman', 'h', 'M', [['ata', 'y', [['SIRA', 'h'], '+', 'ileri']], ['eger', ['y', '>', 29], [['ata', 'y', ['y', '-', 29]]]], ['yaz', [['HARF', 'y']]]]]], 'shn5b-'),
    cozum: k([['ata', 'ileri', [29, '-', 'k']], ['herEleman', 'h', 'M', [['ata', 'y', [['SIRA', 'h'], '+', 'ileri']], ['eger', ['y', '>', 29], [['ata', 'y', ['y', '-', 29]]]], ['yaz', [['HARF', 'y']]]]]], 'shn5-'),
    degiskenler: ['ileri', 'y'],
    ipuclari: ['Ğ’nin sırası 9; ileri = 29 − 4 = 25.', '9 + 25 = 34. 34, 29’u aşıyor: 34 − 29 = ?'],
    tahmin: { metin: 'İlk harfin sırası kaç olur?', birim: '', cevap: (iz) => ciktidakiSira(iz, 0), yonlendirme: 'Ğ’nin sırası 9: 9 + 25 = 34; 29’u aştığı için 29 çıkar.' },
    basari: (iz) => `Oldu! ${DOLAP_SIFRELI} → ${ciktiYazisi(iz)}. 25 ileri kaydırmak 4 geri kaydırmakla aynı: Alfabe çemberinde 4 + 25 = 29 adım tam bir turdur. Sıradaki not dolapta!`,
    kazanimlar: ['MAT.H.3.2'],
  },
  {
    id: 'sh-not-6',
    tur: 'yaz',
    zorlu: true,
    baslik: 'Artan anahtar',
    yonerge: 'Dolaptaki son not! Bu kez anahtar her harfte değişiyor. Örnek çifte bak: ELMA’nın her harfi kaç kaydırılmış? Anahtarın örüntüsünü bul, kodu ona göre düzelt.',
    dunya: NOT_6,
    hedef: { cikti: harfler('KUPA'), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('k', 1), HER_ELEMAN('h', 'M'), ATA('y', [['SIRA', 'h'], '-', 'k']), EGER(['y', '<', 1]), ATA('y', ['y', '+', 29]), YAZDIR(['HARF', 'y'])],
    baslangic: TEK_ANAHTAR('shn6b-'),
    cozum: TEK_ANAHTAR('shn6-', [['ata', 'k', ['k', '+', 1]]]),
    degiskenler: ['k', 'y'],
    ekSinamalar: [{ dunya: tezgah('sh-not-odul', 'ÖDÜL', { listeler: [{ ad: 'M', harfler: kayanKaydir('ÖDÜL', 1) }] }), hedef: { cikti: harfler('ÖDÜL') } }],
    ipuclari: [
      'Sıra farklarını yaz: E (6) → F (7), L (15) → N (17), M (16) → Ö (19), A (1) → D (5). Farklar 1, 2, 3, 4.',
      'Anahtar her harften sonra 1 artmalı. Döngünün sonuna bir k ← 1 bloğu koy; 1’e dokunup önce k’yi, sonra "k + 1"i seç.',
    ],
    basari: (iz) => `Oldu! ${KUPA_SIFRELI} → ${ciktiYazisi(iz)}: Hazine bir kupa! Anahtar 1, 2, 3, 4 diye artan bir örüntü.`,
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
// 3b. Harflerin yeri (MAT.H.3.3): sınıf postası; harfler aynı, yerleri değişir
// ---------------------------------------------------------------------------

const metinTezgahi = (id: string, ad: string, metin: string, etiket = 'Açık metin') => tezgah(id, ad, { listeler: [{ ad: 'M', etiket, harfler: metin }] });

const YER_1 = metinTezgahi('sh-yer-kantinde', 'İki raylı çit', 'KANTİNDE');
const YER_2 = metinTezgahi('sh-yer-bahcede', 'Tek sayıda harf', 'BAHÇEDE');
const YER_3 = metinTezgahi('sh-yer-mektup', 'İkili takas', 'MEKTUP');
const YER_4 = metinTezgahi('sh-yer-kitap', 'Tek harf kaldı', 'KİTAP');
const YER_5 = metinTezgahi('sh-yer-bulusalim', 'Gelen mesaj', ikiliTakas('BULUŞALIM'), 'Şifreli metin');
const YER_6 = metinTezgahi('sh-yer-geometri', 'Üç raylı çit', 'GEOMETRİ');

/** Bir ray: i sayılır, i mod 2 = kalan olan harfler yazılır */
const RAY = (kalan: number): Parameters<typeof k>[0] => [['ata', 'i', 0], ['herEleman', 'h', 'M', [['ata', 'i', ['i', '+', 1]], ['eger', [['i', 'mod', 2], '=', kalan], [['yaz', ['h']]]]]]];
/** İkili takas: tek sıradaki harf onceki'de bekler, çift sırada önce h sonra onceki yazılır */
const TAKAS: Parameters<typeof k>[0] = [['ata', 'i', 0], ['herEleman', 'h', 'M', [['ata', 'i', ['i', '+', 1]], ['eger', [['i', 'mod', 2], '=', 1], [['ata', 'onceki', 'h']], [['yaz', ['h']], ['yaz', ['onceki']]]]]]];
const TAKAS_SONU: Parameters<typeof k>[0] = [['eger', [['i', 'mod', 2], '=', 1], [['yaz', ['onceki']]]]];

const RAY_KUTUSU = [ATA('i', 0), HER_ELEMAN('h', 'M'), ATA('i', ['i', '+', 1]), EGER([['i', 'mod', 2], '=', 1]), YAZDIR('h')];
const TAKAS_KUTUSU = [ATA('i', 0), HER_ELEMAN('h', 'M'), ATA('i', ['i', '+', 1]), EGER([['i', 'mod', 2], '=', 1], true), ATA('onceki', 'h'), YAZDIR('h'), YAZDIR('onceki')];

const YER_GOREVLERI: Gorev[] = [
  {
    id: 'sh-yer-1',
    tur: 'yaz',
    baslik: 'İki raylı çit',
    yonerge: 'Çit şifresi: Harfler sırayla iki satıra (raya) dağıtılır; önce 1. raydakiler, sonra 2. raydakiler yazılır. Kod yalnız 1. rayı yazıyor. 2. rayı da ekle.',
    dunya: YER_1,
    hedef: { cikti: harfler(citSifresi('KANTİNDE', 2)) },
    bitkiAdi: 'bitki',
    aracKutusu: RAY_KUTUSU,
    baslangic: k(RAY(1), 'shy1b-'),
    cozum: k([...RAY(1), ...RAY(0)], 'shy1-'),
    degiskenler: ['i'],
    ipuclari: ['1. rayda tek sıradaki harfler var (i mod 2 = 1). 2. rayda hangileri?', 'İlk döngünün altına ikinci bir döngü kur: i ← 0, HER h ∈ M, i ← i + 1, EĞER i mod 2 = 0 İSE YAZDIR h.'],
    basari: (iz) => `Oldu! KANTİNDE → ${ciktiYazisi(iz)}. Harfler aynı, yalnız yerleri değişti: 1. rayda tek sıradakiler (K, N, İ, D), 2. rayda çift sıradakiler (A, T, N, E).`,
    kazanimlar: ['MAT.H.3.3'],
  },
  {
    id: 'sh-yer-2',
    tur: 'hata',
    baslik: 'Sayacı sıfırla',
    yonerge: 'Bu kod KANTİNDE’yi doğru şifreliyordu, BAHÇEDE’de bozuluyor: 2. rayda yine 1. rayın harfleri çıkıyor. İkinci döngü başlarken i kaç? Hatayı bul.',
    dunya: YER_2,
    hedef: { cikti: harfler(citSifresi('BAHÇEDE', 2)) },
    bitkiAdi: 'bitki',
    aracKutusu: [...RAY_KUTUSU, EGER([['i', 'mod', 2], '=', 0])],
    baslangic: k([...RAY(1), ...RAY(0).slice(1)], 'shy2b-'),
    cozum: k([...RAY(1), ...RAY(0)], 'shy2-'),
    degiskenler: ['i'],
    ipuclari: ['İzleme tablosuna bak: İkinci döngü başlarken i = 7. İlk harfte i 8 olur ve 8 çift.', 'İkinci döngüden önce sayacı sıfırla: i ← 0.'],
    basari: (iz) => `Buldun! BAHÇEDE → ${ciktiYazisi(iz)}. Her döngüden önce sayaç sıfırlanmalı. 8 harfte sayaç 9’dan devam etse de tek ve çift sıralar bozulmuyordu; 7 harfte hata ortaya çıktı.`,
    kazanimlar: ['MAT.H.3.3'],
  },
  {
    id: 'sh-yer-3',
    tur: 'yaz',
    baslik: 'İkili takas',
    yonerge: 'Yeni şifre: Harfleri ikişer grupla, her ikilide iki harfin yerini değiştir: ME KT UP → EM TK PU. İkilinin ilk harfini, ikincisi gelene kadar bir değişkende tutman gerekecek.',
    dunya: YER_3,
    hedef: { cikti: harfler(ikiliTakas('MEKTUP')) },
    bitkiAdi: 'bitki',
    aracKutusu: TAKAS_KUTUSU,
    baslangic: k([['ata', 'i', 0], ['herEleman', 'h', 'M', [['ata', 'i', ['i', '+', 1]], ['yaz', ['h']]]]], 'shy3b-'),
    cozum: k(TAKAS, 'shy3-'),
    degiskenler: ['i', 'onceki'],
    ipuclari: ['Tek sıradaki harfi hemen yazdırma; onceki ← h ile sakla. Çift sıradaki harf gelince önce h’yi, sonra onceki’yi yazdır.', 'EĞER i mod 2 = 1 İSE onceki ← h; DEĞİLSE YAZDIR h ve YAZDIR onceki.'],
    basari: (iz) => `Oldu! MEKTUP → ${ciktiYazisi(iz)}. Çit şifresi harfleri raylara ayırıyordu; bu şifre komşu harflerin yerini değiştiriyor. İkisinde de harfin yerini i mod 2 belirliyor.`,
    kazanimlar: ['MAT.H.3.3'],
  },
  {
    id: 'sh-yer-4',
    tur: 'kurgu',
    baslik: 'Tek harf kaldı',
    yonerge: 'KİTAP’ta 5 harf var: Son harf bir ikiliye girmiyor ve kod onu hiç yazdırmıyor. Döngü bittiğinde bekleyen bir harf kaldıysa onu da yazdır.',
    dunya: YER_4,
    hedef: { cikti: harfler(ikiliTakas('KİTAP')) },
    bitkiAdi: 'bitki',
    aracKutusu: [...TAKAS_KUTUSU, EGER([['i', 'mod', 2], '=', 1])],
    baslangic: 'onceki',
    cozum: k([...TAKAS, ...TAKAS_SONU], 'shy4-'),
    degiskenler: ['i', 'onceki'],
    ekSinamalar: [{ dunya: metinTezgahi('sh-yer-defter', 'DEFTER', 'DEFTER'), hedef: { cikti: harfler(ikiliTakas('DEFTER')) } }],
    ipuclari: ['Döngü bitince i = 5. Son harf onceki’de bekliyor ama yazdırılmadı.', 'Döngünün altına EĞER i mod 2 = 1 İSE YAZDIR onceki ekle. Çift sayıda harfte bu koşul sağlanmaz.'],
    basari: (iz) => `Oldu! KİTAP → ${ciktiYazisi(iz)}. Tek kalan son harf yerinde kaldı. Kod gizli sınamada çift sayıda harfle de (DEFTER → ${ikiliTakas('DEFTER')}) doğru çalıştı.`,
    kazanimlar: ['MAT.H.3.3'],
  },
  {
    id: 'sh-yer-5',
    tur: 'tahmin',
    baslik: 'Kendi kendini çözer',
    yonerge: 'Bir arkadaşın aynı şifreyle bir mesaj yollamış. Şifreli metne aynı kodu uyguluyoruz. Çalıştırmadan tahmin et: Çıktının ilk harfinin alfabedeki sırası kaç?',
    dunya: YER_5,
    hedef: { cikti: harfler('BULUŞALIM'), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k([...TAKAS, ...TAKAS_SONU], 'shy5b-'),
    cozum: k([...TAKAS, ...TAKAS_SONU], 'shy5-'),
    degiskenler: ['i', 'onceki'],
    ipuclari: ['İlk ikili U ve B. Kod ikilinin hangi harfini önce yazdırır?', 'B alfabenin kaçıncı harfi?'],
    tahmin: { metin: 'Çıktının ilk harfinin sırası kaç?', birim: '', cevap: (iz) => ciktidakiSira(iz, 0), yonlendirme: 'İlk ikili UB: Kod önce ikinci harfi (B) yazdırır.' },
    basari: (iz) => `Oldu! ${ikiliTakas('BULUŞALIM')} → ${ciktiYazisi(iz)}. Aynı kod mesajı geri getirdi: İkililer iki kez yer değiştirince başa döner. Bu şifrenin çözücüsü kendisidir, ayna şifre gibi.`,
    kazanimlar: ['MAT.H.3.3'],
  },
  {
    id: 'sh-yer-6',
    tur: 'yaz',
    zorlu: true,
    baslik: 'Üç raylı çit',
    yonerge: 'Üç raylı çit: Harfler sırayla üç raya dağıtılır, raylar sırayla yazılır. Her ray için ayrı döngü yazma; rayları da bir döngüyle dolaş (en çok 8 blok).',
    dunya: YER_6,
    hedef: { cikti: harfler(citSifresi('GEOMETRİ', 3)) },
    bitkiAdi: 'bitki',
    aracKutusu: [HER('r', 0, 2), ...RAY_KUTUSU],
    baslangic: k([...RAY(1), ...RAY(0)], 'shy6b-'),
    cozum: k([['her', 'r', 0, 2, [['ata', 'i', 0], ['herEleman', 'h', 'M', [['eger', [['i', 'mod', 3], '=', 'r'], [['yaz', ['h']]]], ['ata', 'i', ['i', '+', 1]]]]]]], 'shy6-'),
    enCokBlok: 8,
    degiskenler: ['i', 'r'],
    ekSinamalar: [{ dunya: metinTezgahi('sh-yer-kantinde-3', 'KANTİNDE', 'KANTİNDE'), hedef: { cikti: harfler(citSifresi('KANTİNDE', 3)) } }],
    ipuclari: [
      'Sayacı 0’dan başlat ve harften sonra artır: 1., 4., 7. harflerde i = 0, 3, 6 olur; hepsinde i mod 3 = 0 (1. ray).',
      'Dış döngü HER r İÇİN 0 ≤ r ≤ 2; içinde i ← 0 ve harf döngüsü. Koşul i mod 3 = r; i ← i + 1 EĞER’den sonra gelir.',
    ],
    basari: (iz) => `Oldu! GEOMETRİ → ${ciktiYazisi(iz)}. r = 0, 1, 2 için i mod 3 = r olan harfler aynı rayda. İki raydan üç raya: Aynı kalıba bir döngü eklendi; ray sayısı da şifrenin anahtarı olur.`,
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
    id: 'sh-sani',
    no: 2,
    ad: 'Sanı ve sınama',
    tema: 'Tezgâh: değer tablosu',
    yeniKavram: 'Sanı kurmak ve sınamak: oran, iki terimli örüntü, karşı örnek',
    oncedenBilinen: 'Sayı örüntüleri (1. ünite), üslü ifadeler',
    kalip: 'sani-sina',
    kazanimlar: ['MAT.H.3.1'],
    sure: '2 ders saati',
    uygunluk: 'Terimler değer tablosuna sütun sütun yazılır; hedefle uyuşmayan değer mercan zeminle işaretlenir. Sanının değeri ile sayılan değer tabloda alt alta görünür.',
    gorevler: tahminKutulari(SANI_GOREVLERI),
    fissiz: {
      ad: 'Kâğıt ve çember',
      amac: 'Birkaç terimden sanı kurmak, sanıyı yeni terimlerle sınamak ve bir karşı örnekle çürütmek.',
      sure: '20 dakika',
      roller: ['İkililer kâğıt katlar, katmanları sayar.', 'Gruplar çemberdeki noktaları birleştirip bölgeleri sayar; tahtaya sanı ve sayılan değer yan yana yazılır.'],
      adimlar: [
        'İkililer bir kâğıdı 1, 2, 3 kez katlar, her seferinde katmanları sayar: 2, 4, 8. Sınıf 4. katlamayı tahmin eder, sonra katlayıp sınar.',
        'Tahtaya katlama ve katman satırlı bir tablo çizilir. Sınıf kuralı kartlarla yazar: katman ← katman × 2.',
        'Gruplar çembere 1, 2, 3, 4, 5 nokta koyar, her noktayı ötekilerle birleştirir ve bölgeleri sayar: 1, 2, 4, 8, 16.',
        'Sınıf bir sanı kurar ("her seferinde 2 katı") ve 6 nokta için tahmin eder: 32.',
        'Gruplar 6 noktayı (üç doğru aynı noktadan geçmeyecek biçimde) dikkatle çizip sayar: 31. Sınıf tartışır: Sanı neden çürüdü, birkaç terim neyi gösterir?',
      ],
      hazirlik: 'Her ikiliye bir A4 kâğıt; her gruba üzerinde çember çizili kâğıtlar ve renkli kalem; tahtada iki satırlı tablo.',
      kartlar: [
        { komut: 'BAŞLA', aciklama: 'Algoritma buradan başlar.', adet: 1 },
        { komut: 'DEĞİŞKEN', aciklama: 'katman = 1: katlamadan önce tek katman.', adet: 1 },
        { komut: 'HER … İÇİN', aciklama: 'Her katlama için içteki kartları uygula.', adet: 1 },
        { komut: 'YAZDIR', aciklama: 'Katlamayı ve katmanı tabloya yaz.', adet: 1 },
        { komut: 'İŞLEM', aciklama: 'katman ← katman × 2.', adet: 1 },
        { komut: 'BİTİR', aciklama: 'Algoritma burada biter.', adet: 1 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci sonlu bir örüntünün terimlerinden sanı kurar (tümevarımsal akıl yürütme) ve sanıyı algoritmayla çok sayıda terimde sınar. Oranı sabit olan (geometrik) ve önceki iki terime bağlı (Fibonacci türü) örüntüleri iki değişkenli algoritmalarla üretir; birkaç terimin bir kuralı kanıtlamadığını karşı örnekle görür.',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "Kâğıt ve çember"in ilk iki adımı (10 dk), ardından 1–3. görevler: oran, tek sayıların toplamı (tahmin), sanıyı 8 terimde sınama.' },
        { baslik: '2. ders', metin: '4. görev (hatayı bul) ikişerli: atamaların sırası. Fişsiz etkinliğin çember adımları ve 5. görev: Sanı 6. terimde çürür. 6. görev (zorlu): Ardışık terimlerin oranı 1,62’ye yaklaşır.' },
      ],
      yanilgilar: [
        { ad: 'Her örüntüde farka bakmak', metin: '1, 2, 4, 8’de sabit fark aramak ve "1 ekle" ile üretmeye çalışmak. 1. görevde kod 1, 2, 3, 4 yazar; tablodaki yanlış hücreler orana bakmaya yöneltir.' },
        { ad: 'Atamada eski değerin kaybolması', metin: 'a ← b’den sonra b ← a + b yazınca a’nın eski değeri gitmiştir; kod 1, 2, 4, 8 üretir. 4. görev bunu hedefler: Toplam önce c’de saklanır.' },
        { ad: 'Birkaç uyan terimi kanıt sanmak', metin: '1, 2, 4, 8, 16’dan "hep 2 katı" demek. 5. görevde sayılan 31, sanı 32: Tek bir karşı örnek sanıyı çürütür. 3. görevde 8 terimin uyması da kanıt değildir.' },
      ],
      sorular: [
        'Bir sanıyı 100 terimde sınamak onu kanıtlar mı? Neden?',
        'İlk n tek sayının toplamının n × n olduğunu kareli kâğıtta nasıl gösterirsin?',
        '1, 2, 4 ile başlayan iki farklı kural bulabilir misin? (1, 2, 4, 8 … ile 1, 2, 4, 7 …)',
        'Merdiven yollarında başlangıç değerleri değişince oranlar neden yine aynı sayıya yaklaşıyor olabilir?',
      ],
      celdiriciler: '1. görevin kutusunda yalnız "katman ← katman + 1" vardır; öğrenci işlemi × yapar. 4. görevde hem "b ← a + b" hem "b ← c" kutudadır: Atamaların sırası tartışılır. 6. görevde (zorlu) YAZDIR’ın yeri (güncellemelerden önce ya da sonra) tablonun ilk sütununu değiştirir.',
    },
  },
  {
    ...ORTAK,
    id: 'sh-sifre-coz',
    no: 3,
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
    id: 'sh-gizli-not',
    no: 4,
    ad: 'Gizli notlar',
    tema: 'Tezgâh: hazine avı notları',
    yeniKavram: 'Örnekten kuralı çıkarıp çözmek: sayı kodu, atlamalı okuma, bütün anahtarları denemek',
    oncedenBilinen: 'Şifreyi çöz (3. ünite), kalan (mod)',
    kalip: 'anahtar-dene',
    kazanimlar: ['MAT.H.3.2'],
    sure: '2 ders saati',
    uygunluk: 'Çözülecek sözcük söylenmez: Çıktı anlamlı bir yer adı olunca not çözülmüştür. Bütün anahtarlar denenirken her anahtar ağaç şemasında bir dal olur; anlamlı dal gözle bulunur.',
    gorevler: tahminKutulari(NOT_GOREVLERI),
    fissiz: {
      ad: 'Hazine avı',
      amac: 'Örnek açık–şifreli çiftlerden şifreleme kuralını çıkarmak (tümevarım) ve bilinmeyen anahtarı bütün adayları deneyerek bulmak.',
      sure: '20 dakika',
      roller: ['Öğretmen okulun dört yerine şifreli notlar bırakır; her notta bir örnek çift vardır.', 'Gruplar notu çözer, çıkan yere gidip sıradaki notu alır.'],
      adimlar: [
        '1. not sayılarla yazılmıştır (A = 1 … Z = 29); örnek çift ADA = 1 5 1. Gruplar kuralı bulur, notu çözer.',
        '2. notta sayılar sıranın 2 katıdır; örnek çiftten kural bulunur, sayılar 2’ye bölünür.',
        '3. notta asıl harfler çift sıralardadır; aralarında süs harfler vardır.',
        '4. notun anahtarı bilinmez: Her grup bir anahtar alır (1–6) ve notu o anahtarla çözer. Sonuçlar tahtaya alt alta yazılır; anlamlı satır seçilir.',
        'Sınıf tartışır: Kaydırma şifresinde en çok kaç deneme gerekir? Anahtar her harfte değişseydi örnekten nasıl bulunurdu?',
      ],
      hazirlik: 'Dört not kartı (sayı kodu, iki kat kodu, süslü not, anahtarı bilinmeyen not); tahtada 29 harfli alfabe ve sıraları.',
      kartlar: [
        { komut: 'HER … İÇİN', aciklama: 'Dışta her anahtar için, içte her harf için.', adet: 2 },
        { komut: 'DEĞİŞKEN', aciklama: 'k = anahtar; y = yeni sıra.', adet: 2 },
        { komut: 'İŞLEM', aciklama: 'y ← SIRA(h) − k.', adet: 1 },
        { komut: 'EĞER', aciklama: 'y 1’den küçükse 29 ekle.', adet: 1 },
        { komut: 'YAZDIR', aciklama: 'k ve HARF(y).', adet: 1 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci örnek açık–şifreli çiftleri karşılaştırarak şifreleme kuralını bulur (tümevarımsal akıl yürütme): sayı kodu, iki katına çıkarma, çift sıradaki harfler, her harfte artan anahtar. Kuralın tersini algoritmaya döker; anahtar bilinmediğinde bütün anahtarları deneyen algoritmayı (kaba kuvvet) kurar; geri kaydırmanın 29’a tamamlayan ileri kaydırmayla aynı olduğunu görür.',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "Hazine avı"nın ilk üç notu (15 dk), ardından 1–3. görevler: sayı kodu, iki kat kodu, süslü not (hatayı bul).' },
        { baslik: '2. ders', metin: '4. görevde bütün anahtarlar denenir; fişsiz etkinliğin 4. notuyla karşılaştırılır. 5. görev (tahmin) ileri kaydırarak çözme, 6. görev (zorlu) artan anahtarın örüntüsü.' },
      ],
      yanilgilar: [
        { ad: 'Kuralı tek çiftten çıkarmak', metin: '2. görevde yalnız A → 2’ye bakıp "1 ekle" demek. K → 28 ve E → 12 de denenince kuralın "2 katı" olduğu görülür.' },
        { ad: 'Tek ve çift sırayı karıştırmak', metin: 'Asıl harflerin yerini örnekten okumadan koşul yazmak. 3. görev bunu hedefler: Kod süs harfleri yazar (PHJC).' },
        { ad: 'Anahtar bilinmeden çözülemez sanmak', metin: 'Kaydırmada yalnız 28 anahtar vardır. 4. görevde 6 anahtarın hepsi denenir; anlamlı aday tektir.' },
        { ad: 'İleri ve geri kaydırmayı ayrı işlemler sanmak', metin: '5. görevde 23 ileri kaydırmak 6 geri kaydırmayla aynı sonucu verir: Alfabe bir çemberdir.' },
      ],
      sorular: [
        'Bir kuralı bulmak için kaç örnek çift yeterlidir? Tek çift neden yetmeyebilir?',
        'Kaydırma şifresinde bütün anahtarları denemek en çok kaç deneme gerektirir?',
        'Anahtar her harfte 1 artıyorsa şifreyi kırmak neden zorlaşır?',
        'k geri kaydırmak hangi ileri kaydırmayla aynıdır? Neden?',
      ],
      celdiriciler: '1. görevin kutusunda hem "YAZDIR s" hem "YAZDIR HARF(s)" vardır. 4. görevde tek değerli "YAZDIR HARF(y)" de kutudadır; ağaç, her adayın anahtarıyla yazılması gerektiğini gösterir. 6. görevde (zorlu) "k ← k + 1" şablonu verilmez: Öğrenci onu k ← 1 bloğundan kurar.',
    },
  },
  {
    ...ORTAK,
    id: 'sh-sifre-kur',
    no: 5,
    ad: 'Şifre kur',
    tema: 'Tezgâh: şifre çarkı',
    yeniKavram: 'Analojiyle şifre tasarlamak: ters yön, kayan anahtar, ayna ve çarpımlı şifre',
    oncedenBilinen: 'Şifreyi çöz (3. ünite)',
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
  {
    ...ORTAK,
    id: 'sh-yer-degistir',
    no: 6,
    ad: 'Harflerin yeri',
    tema: 'Tezgâh: sınıf postası',
    yeniKavram: 'Yer değiştirme şifresi tasarlamak: çit şifresi, ikili takas, ray sayısını genellemek',
    oncedenBilinen: 'Şifre kur (5. ünite), kalan (mod)',
    kalip: 'yerini-degistir',
    kazanimlar: ['MAT.H.3.3'],
    sure: '2 ders saati',
    uygunluk: 'Şifrelemede hedef çıktı görünür. Kod başka bir sözcükte de sınanır (tek ve çift sayıda harf); harflerin kendisi değişmez, yalnız yerleri değişir.',
    gorevler: tahminKutulari(YER_GOREVLERI),
    fissiz: {
      ad: 'Kart çiti',
      amac: 'Harfleri değiştirmeden yerlerini karıştıran şifreler tasarlamak; kuralı tek ve çift sayıda harfte sınamak.',
      sure: '20 dakika',
      roller: ['Her grup bir sözcüğün harflerini ayrı kartlara yazar ve kartları kurala göre dizer.', 'Öbür grup kuralı bilmeden şifreli sözcüğü çözmeye çalışır.'],
      adimlar: [
        'Gruplar 8 harfli bir sözcüğü kartlara yazar, kartları sırayla iki sıraya (raya) dağıtır: 1. kart üste, 2. kart alta, 3. kart üste …',
        'Önce üst sıra, sonra alt sıra okunur: Çit şifresi. Sınıf kuralı kartlarla yazar: sayaç ve i mod 2.',
        'Aynı kural 7 harfli bir sözcükte denenir. İkinci sıra sayılırken sayaç sıfırlanmazsa ne olur?',
        'Gruplar yeni bir kural tasarlar: Komşu iki kartın yerini değiştir (ikili takas). Tek kalan son kart ne olacak?',
        'Gruplar şifreli sözcükleri değiş tokuş eder. İkili takası iki kez uygulayınca ne olur? Üç raylı çit nasıl kurulur?',
      ],
      hazirlik: 'Her gruba 10 boş kart ve kalem; tahtada iki sıralı ray çizimi.',
      kartlar: [
        { komut: 'DEĞİŞKEN', aciklama: 'i = harfin sırası; onceki = bekleyen harf.', adet: 2 },
        { komut: 'HER … İÇİN', aciklama: 'Metnin her harfi için içteki kartları uygula.', adet: 2 },
        { komut: 'İŞLEM', aciklama: 'i ← i + 1.', adet: 1 },
        { komut: 'EĞER', aciklama: 'i mod 2 = 1 ise …', adet: 1 },
        { komut: 'DEĞİLSE', aciklama: '… değilse.', adet: 1 },
        { komut: 'YAZDIR', aciklama: 'Harfi yaz.', adet: 2 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci harfleri değiştiren şifrelerden (kaydırma, ayna) benzetmeyle harflerin yerini değiştiren şifreler kurar (analojik akıl yürütme): iki raylı çit ve ikili takas. Harfin yerini sayaç ve kalanla (i mod 2) belirler, kuralı tek ve çift sayıda harfte sınar, iki raylı çiti iç içe döngüyle üç raya genelleştirir.',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "Kart çiti"nin ilk üç adımı (10 dk), ardından 1–2. görevler: iki raylı çit ve sayacı sıfırlama (hatayı bul).' },
        { baslik: '2. ders', metin: '3–4. görevler ikili takas (çift ve tek sayıda harf), 5. görev (tahmin) şifrenin kendi kendini çözmesi, 6. görev (zorlu) üç raylı çit; fişsiz etkinliğin son adımı.' },
      ],
      yanilgilar: [
        { ad: 'Sayacı sıfırlamayı unutmak', metin: 'İkinci döngüde sayaç kaldığı yerden devam eder. Çift sayıda harfte fark edilmez; 2. görevde (7 harf) 2. raya yine 1. rayın harfleri gelir.' },
        { ad: 'Kodu tek örnekte sınamak', metin: 'Kod 6 harfte doğru çalışınca her sözcükte çalışacağını sanmak. 4. görevde 5 harfli KİTAP’ın son harfi kaybolur.' },
        { ad: 'Yer değiştirmeyi harf değiştirmekle karıştırmak', metin: 'Çit şifresinde harflerin sırasına sayı eklemeye çalışmak. Bu şifrede harfler aynı kalır; yalnız yerleri değişir.' },
      ],
      sorular: [
        'Kaydırma şifresi ile çit şifresi arasında ne benzerlik, ne fark var?',
        'İkili takası iki kez uygulayınca neden metin geri gelir? Çit şifresinde de böyle mi?',
        'Çit şifresinin çözücüsünü nasıl kurarsın? Ray sayısını bilmeseydin ne yapardın?',
        'İki şifreyi art arda uygularsan (önce kaydırma, sonra çit) şifre daha mı güçlü olur?',
      ],
      celdiriciler: '1. görevin kutusunda tek bir EĞER şablonu (i mod 2 = 1) vardır; öğrenci 2. ray için kalanı 0 yapar. 3. görevde "değilse" kollu EĞER kutudadır. 6. görevde (zorlu) 8 blok sınırı her ray için ayrı döngü yazmayı engeller.',
    },
  },
];
