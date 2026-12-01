/**
 * Algoritma Laboratuvarı — 9. sınıf (Mantık adası): üç ünite, tezgâhta (robotsuz) çalışır.
 * TEGM geri bildirimi, Kasım 2026. Kazanım kodları güncel numaralandırmayladır (5. tema: Algoritma ve Bilişim).
 *
 *   1. Algoritmayla problem çöz   Öklid (EBOB), basamak toplamı ve sayısı, durmayan döngü, bölen sayısı   MAT.9.5.1
 *   2. Bağlaçlar ve niceleyiciler VE ile sayma, DEĞİL / De Morgan, VE–VEYA hatası, HER ve EN AZ BİR,
 *                                 niceleyiciyi döngüyle kurma, "son eleman kazanır" hatası                 MAT.9.5.2
 *   3. Mantığı yansıt             artık yıl kuralı, birleşim (VEYA) ve kesişim, 12’ye bölünme kuralının
 *                                 karşı örneği, bir önermenin ilk karşı örneği                              MAT.9.5.3
 *
 * Sıcaklık listeleri örnek (kurgusal) veridir. Doğruluk değerleri 1 (doğru) ve 0 (yanlış) ile tutulur.
 */
import type { Gorev, Unite } from './gorev';
import { tezgah } from './dunya';
import { ATA, EGER, HER, HER_ELEMAN, KADAR, LISE_ORTAK, tahminKutulari, k, sonDeger } from './liseOrtak';
import type { KisaBlok, KosulKisa } from './program';

const ORTAK = { ...LISE_ORTAK, sinif: 9 };

// ---------------------------------------------------------------------------
// 1. Algoritmayla problem çöz (MAT.9.5.1)
// ---------------------------------------------------------------------------

const sayilarTezgahi = (id: string, ad: string, degiskenler: Record<string, number>) => tezgah(id, ad, {}, { degiskenler });

const OKLID: KisaBlok[] = [['kadar', ['b', '=', 0], [['ata', 'k', ['a', 'mod', 'b']], ['ata', 'a', 'b'], ['ata', 'b', 'k']]]];
const BASAMAK_DONGUSU = (ic: KisaBlok[]): KisaBlok => ['kadar', ['n', '=', 0], [['ata', 'son', ['n', 'mod', 10]], ['ata', 'n', [['n', '-', 'son'], '÷', 10]], ...ic]];

const PROBLEM_GOREVLERI: Gorev[] = [
  {
    id: 's9-problem-1',
    tur: 'tahmin',
    baslik: 'Öklid algoritması',
    yonerge: 'Bu algoritma iki sayının EBOB’unu buluyor: a = 84, b = 36. Her turu izleme tablosunda düşün. Program bitince a kaç olur?',
    dunya: sayilarTezgahi('s9-oklid-84-36', 'a = 84, b = 36', { a: 84, b: 36 }),
    hedef: { degiskenler: { a: 12 } },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k(OKLID, 's9p1b-'),
    cozum: k(OKLID, 's9p1-'),
    degiskenler: ['k'],
    ipuclari: ['1. tur: 84 mod 36 = 12; a ← 36, b ← 12.', '2. tur: 36 mod 12 = 0; a ← 12, b ← 0. b = 0 olunca döngü biter.'],
    tahmin: { metin: 'Program bitince a kaç olur?', birim: '', cevap: (iz) => sonDeger(iz, 'a'), yonlendirme: 'İzleme tablosunu satır satır doldur: k, a, b.' },
    basari: (iz) => `Oldu! EBOB(84, 36) = ${sonDeger(iz, 'a')}. Her turda büyük sayı küçüğe bölünüp kalan alındı; kalan 0 olunca son bölen EBOB’dur.`,
    kazanimlar: ['MAT.9.5.1'],
  },
  {
    id: 's9-problem-2',
    tur: 'yaz',
    baslik: 'Basamakların toplamı',
    yonerge: 'n = 4726. Döngü her turda son basamağı ayırıyor (son ← n mod 10) ve onu siliyor. Basamakları toplayan satırı ekle: toplam ← toplam + son.',
    dunya: sayilarTezgahi('s9-basamak-4726', 'n = 4726', { n: 4726 }),
    hedef: { degiskenler: { toplam: 19 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('toplam', 0), KADAR(['n', '=', 0]), ATA('son', ['n', 'mod', 10]), ATA('n', [['n', '-', 'son'], '÷', 10]), ATA('toplam', ['toplam', '+', 1])],
    baslangic: k([['ata', 'toplam', 0], BASAMAK_DONGUSU([])], 's9p2b-'),
    cozum: k([['ata', 'toplam', 0], BASAMAK_DONGUSU([['ata', 'toplam', ['toplam', '+', 'son']]])], 's9p2-'),
    degiskenler: ['toplam', 'son'],
    ekSinamalar: [{ dunya: sayilarTezgahi('s9-basamak-90503', 'n = 90503', { n: 90503 }), hedef: { degiskenler: { toplam: 17 } } }],
    ipuclari: ['İzleme tablosunda son sütununa bak: 6, 2, 7, 4. Bunları biriktiren bir toplayıcı gerekli.', 'Döngünün içine toplam ← toplam + son ekle (araç kutusundaki şablonda 1’i son yap).'],
    basari: (iz) => `Oldu! 4 + 7 + 2 + 6 = ${sonDeger(iz, 'toplam')}. mod 10 son basamağı verir; n’den çıkarıp 10’a bölünce o basamak silinir.`,
    kazanimlar: ['MAT.9.5.1'],
  },
  {
    id: 's9-problem-3',
    tur: 'kurgu',
    baslik: 'Basamak sayısı',
    yonerge: 'Aynı döngüyü başka bir soruya uyarla: n = 90503 kaç basamaklı? Toplam yerine basamak adlı bir sayaç kullan.',
    dunya: sayilarTezgahi('s9-sayac-90503', 'n = 90503', { n: 90503 }),
    hedef: { degiskenler: { basamak: 5 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('basamak', 0), ATA('basamak', ['basamak', '+', 1]), ATA('toplam', 0), KADAR(['n', '=', 0]), ATA('son', ['n', 'mod', 10]), ATA('n', [['n', '-', 'son'], '÷', 10]), ATA('toplam', ['toplam', '+', 1])],
    baslangic: 'onceki',
    cozum: k([['ata', 'basamak', 0], BASAMAK_DONGUSU([['ata', 'basamak', ['basamak', '+', 1]]])], 's9p3-'),
    degiskenler: ['basamak', 'toplam', 'son'],
    ekSinamalar: [
      { dunya: sayilarTezgahi('s9-sayac-7', 'n = 7', { n: 7 }), hedef: { degiskenler: { basamak: 1 } } },
      { dunya: sayilarTezgahi('s9-sayac-1000', 'n = 1000', { n: 1000 }), hedef: { degiskenler: { basamak: 4 } } },
    ],
    ipuclari: ['Her tur bir basamak siliyor. Kaç tur döndüğünü sayan bir sayaç yeter.', 'Önce basamak ← 0; döngünün içine basamak ← basamak + 1 koy.'],
    basari: (iz) => `Oldu! 90503 ${sonDeger(iz, 'basamak')} basamaklı: Döngü ${sonDeger(iz, 'basamak')} tur döndü. Aynı yapı, farklı soru: toplayıcı yerine sayaç.`,
    kazanimlar: ['MAT.9.5.1'],
  },
  {
    id: 's9-problem-4',
    tur: 'hata',
    baslik: 'Algoritma durur mu?',
    yonerge: 'Kod 47’den 5’i tekrar tekrar çıkararak bölümü ve kalanı buluyor; ama hiç durmuyor. İzleme tablosunda a’ya bak, bitiş koşulunu düzelt.',
    dunya: sayilarTezgahi('s9-bolme-47-5', 'a = 47, b = 5', { a: 47, b: 5 }),
    hedef: { degiskenler: { bolum: 9, a: 2 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('bolum', 0), KADAR(['a', '=', 0]), KADAR(['a', '<', 'b']), ATA('a', ['a', '-', 'b']), ATA('bolum', ['bolum', '+', 1])],
    baslangic: k([['ata', 'bolum', 0], ['kadar', ['a', '=', 0], [['ata', 'a', ['a', '-', 'b']], ['ata', 'bolum', ['bolum', '+', 1]]]]], 's9p4b-'),
    cozum: k([['ata', 'bolum', 0], ['kadar', ['a', '<', 'b'], [['ata', 'a', ['a', '-', 'b']], ['ata', 'bolum', ['bolum', '+', 1]]]]], 's9p4-'),
    degiskenler: ['bolum'],
    ekSinamalar: [{ dunya: sayilarTezgahi('s9-bolme-30-6', 'a = 30, b = 6', { a: 30, b: 6 }), hedef: { degiskenler: { bolum: 5, a: 0 } } }],
    ipuclari: ['a hangi değerleri alıyor? 47, 42, 37, … 2, −3 … Hiç 0 oluyor mu?', 'a, b’den küçük olunca bir çıkarma daha yapılamaz: a < b OLANA KADAR TEKRARLA.'],
    basari: (iz) => `Oldu! 47 = 5 × ${sonDeger(iz, 'bolum')} + ${sonDeger(iz, 'a')}. "a = 0" koşulu yalnız 5’in katlarında sağlanırdı; algoritma her girdide durmalı.`,
    kazanimlar: ['MAT.9.5.1'],
  },
  {
    id: 's9-problem-5',
    tur: 'yaz',
    baslik: 'Bölen sayısı',
    yonerge: '91 asal mı? 1’den n’ye kadar her d için n mod d = 0 ise bolen sayacını 1 artır. Bölen sayısı tam 2 ise sayı asaldır.',
    dunya: sayilarTezgahi('s9-bolen-91', 'n = 91', { n: 91 }),
    hedef: { degiskenler: { bolen: 4 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('bolen', 0), HER('d', 1, 'n'), EGER([['n', 'mod', 'd'], '=', 0]), ATA('bolen', ['bolen', '+', 1])],
    baslangic: k([['ata', 'bolen', 0], ['her', 'd', 1, 'n', []]], 's9p5b-'),
    cozum: k([['ata', 'bolen', 0], ['her', 'd', 1, 'n', [['eger', [['n', 'mod', 'd'], '=', 0], [['ata', 'bolen', ['bolen', '+', 1]]]]]]], 's9p5-'),
    degiskenler: ['bolen', 'd'],
    ekSinamalar: [{ dunya: sayilarTezgahi('s9-bolen-97', 'n = 97', { n: 97 }), hedef: { degiskenler: { bolen: 2 } } }],
    ipuclari: ['Döngünün içine bir EĞER koy: n, d’ye kalansız bölünüyor mu?', 'EĞER n mod d = 0 İSE bolen ← bolen + 1.'],
    soru: { metin: '91 asal mı? (Evet: 1, hayır: 0)', birim: '', cevap: (iz) => (sonDeger(iz, 'bolen') === 2 ? 1 : 0), sonrasi: '91 = 7 × 13: Bölenleri 1, 7, 13 ve 91.', yonlendirme: 'Asal sayının tam 2 böleni vardır.' },
    basari: (iz) => `Oldu! 91’in ${sonDeger(iz, 'bolen')} böleni var. Asal sayının tam 2 böleni olur (1 ve kendisi).`,
    kazanimlar: ['MAT.9.5.1'],
  },
];

// ---------------------------------------------------------------------------
// 2. Bağlaçlar ve niceleyiciler (MAT.9.5.2)
// ---------------------------------------------------------------------------

const sicaklikTezgahi = (id: string, ad: string, sayilar: number[], etiket = 'Öğle sıcaklıkları (°C, örnek veri)') => tezgah(id, ad, { listeler: [{ ad: 'L', etiket, sayilar }] });

const HAFTA_1 = [18, 22, 31, 25, 30, 19, 27];
const HAFTA_2 = [3, 12, 38, 25, 36, 8, 4];

const SAY_VE: KisaBlok[] = [['ata', 'sayac', 0], ['herEleman', 'x', 'L', [['eger', ['VE', ['x', '≥', 20], ['x', '≤', 30]], [['ata', 'sayac', ['sayac', '+', 1]]]]]]];

const BAGLAC_GOREVLERI: Gorev[] = [
  {
    id: 's9-baglac-1',
    tur: 'tahmin',
    baslik: 'VE ile say',
    yonerge: 'Kod, sıcaklığın 20 ile 30 arasında (uçlar dahil) olduğu günleri sayıyor. VE bağlacına dikkat: Çalıştırmadan önce sayacın son değerini tahmin et.',
    dunya: sicaklikTezgahi('s9-hafta-1', 'Bir hafta', HAFTA_1),
    hedef: { degiskenler: { sayac: 4 } },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k(SAY_VE, 's9b1b-'),
    cozum: k(SAY_VE, 's9b1-'),
    degiskenler: ['sayac', 'x'],
    ipuclari: ['Her sıcaklık için iki soru: 20’ye eşit ya da büyük mü? 30’a eşit ya da küçük mü?', 'İkisi de doğru olan günler: 22, 25, 30, 27.'],
    tahmin: { metin: 'Program bitince sayac kaç olur?', birim: 'gün', cevap: (iz) => sonDeger(iz, 'sayac'), yonlendirme: '30 ≤ 30 doğrudur: uçlar dahil.' },
    basari: (iz) => `Oldu! ${sonDeger(iz, 'sayac')} gün: 22, 25, 30 ve 27. VE ile kurulan koşul ancak iki koşul da doğruysa doğrudur.`,
    kazanimlar: ['MAT.9.5.2'],
  },
  {
    id: 's9-baglac-2',
    tur: 'kurgu',
    baslik: 'DEĞİL ile',
    yonerge: 'Şimdi bu aralığın DIŞINDAKİ günleri say. İki yol var: Bağlacın menüsünden başına DEĞİL koy ya da x < 20 VEYA x > 30 yaz.',
    dunya: sicaklikTezgahi('s9-hafta-1b', 'Aynı hafta', HAFTA_1),
    hedef: { degiskenler: { sayac: 3 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('sayac', 0), HER_ELEMAN('x', 'L'), EGER(['VE', ['x', '≥', 20], ['x', '≤', 30]]), ATA('sayac', ['sayac', '+', 1])],
    baslangic: 'onceki',
    cozum: k([['ata', 'sayac', 0], ['herEleman', 'x', 'L', [['eger', ['DEĞİL', ['VE', ['x', '≥', 20], ['x', '≤', 30]]], [['ata', 'sayac', ['sayac', '+', 1]]]]]]], 's9b2-'),
    degiskenler: ['sayac', 'x'],
    ekSinamalar: [{ dunya: sicaklikTezgahi('s9-hafta-x', 'Başka bir hafta', [15, 20, 33, 26]), hedef: { degiskenler: { sayac: 2 } } }],
    ipuclari: ['Aralığın dışı: 20’den küçük ya da 30’dan büyük. Hangi günler?', 'VE çipine dokun, "Tamamının başına DEĞİL koy" seç. Ya da ≥’yi <, ≤’yi >, VE’yi VEYA yap.'],
    basari: (iz) => `Oldu! ${sonDeger(iz, 'sayac')} gün: 18, 31 ve 19. DEĞİL (x ≥ 20 VE x ≤ 30) ile x < 20 VEYA x > 30 aynı günleri seçer (De Morgan kuralı).`,
    soru: { metin: 'Aralıktaki ve aralık dışındaki günler toplam kaç?', birim: 'gün', cevap: () => HAFTA_1.length, sonrasi: '4 + 3 = 7: Bir koşul ve değili birlikte her günü bir kez sayar.' },
    kazanimlar: ['MAT.9.5.2'],
  },
  {
    id: 's9-baglac-3',
    tur: 'hata',
    baslik: 'VE mi, VEYA mı?',
    yonerge: 'Sıcaklık 5’ten düşük ya da 35’ten yüksekse uyarı verilecek. Kod hiç uyarı vermiyor. Bağlaca bak: Bir sayı hem 5’ten küçük hem 35’ten büyük olabilir mi?',
    dunya: sicaklikTezgahi('s9-hafta-2', 'Uç değerler', HAFTA_2),
    hedef: { degiskenler: { uyari: 4 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('uyari', 0), HER_ELEMAN('x', 'L'), EGER(['VE', ['x', '<', 5], ['x', '>', 35]]), ATA('uyari', ['uyari', '+', 1])],
    baslangic: k([['ata', 'uyari', 0], ['herEleman', 'x', 'L', [['eger', ['VE', ['x', '<', 5], ['x', '>', 35]], [['ata', 'uyari', ['uyari', '+', 1]]]]]]], 's9b3b-'),
    cozum: k([['ata', 'uyari', 0], ['herEleman', 'x', 'L', [['eger', ['VEYA', ['x', '<', 5], ['x', '>', 35]], [['ata', 'uyari', ['uyari', '+', 1]]]]]]], 's9b3-'),
    degiskenler: ['uyari', 'x'],
    ipuclari: ['Adım adım çalıştır: 3 için x < 5 doğru, x > 35 yanlış. VE ne veriyor?', 'Bağlaç çipine dokun, VE’yi VEYA yap: En az biri doğruysa uyarı verilir.'],
    basari: (iz) => `Buldun! "x < 5 VE x > 35" hiçbir sayı için doğru değildir; uyarı için VEYA gerekir: ${sonDeger(iz, 'uyari')} gün (3, 38, 36, 4).`,
    kazanimlar: ['MAT.9.5.2'],
  },
  {
    id: 's9-baglac-4',
    tur: 'tahmin',
    baslik: 'Her biri mi?',
    yonerge: 'Niceleyiciyi oku: Listedeki her sayı 0’dan büyük mü? Doğruysa hepsi 1, yanlışsa 0 olur. Tahmin et, sonra çalıştır ve karşı örneği gör.',
    dunya: sicaklikTezgahi('s9-olcum', 'Dört ölçüm', [12, 7, 0, 15], 'Bir deneyin ölçümleri (örnek veri)'),
    hedef: { degiskenler: { hepsi: 0 } },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k([['eger', ['HER', 'x', 'L', ['x', '>', 0]], [['ata', 'hepsi', 1]], [['ata', 'hepsi', 0]]]], 's9b4b-'),
    cozum: k([['eger', ['HER', 'x', 'L', ['x', '>', 0]], [['ata', 'hepsi', 1]], [['ata', 'hepsi', 0]]]], 's9b4-'),
    degiskenler: ['hepsi', 'x'],
    ipuclari: ['Her eleman için x > 0 mı diye bak: 12, 7, 0, 15.', '0 > 0 yanlıştır.'],
    tahmin: { metin: 'Program bitince hepsi kaç olur? (1: doğru, 0: yanlış)', birim: '', cevap: (iz) => sonDeger(iz, 'hepsi'), yonlendirme: 'Tek bir karşı örnek "her" önermesini yanlış yapar.' },
    basari: () => 'Oldu! 0 > 0 yanlış: 0 bir karşı örnek. "Her" önermesini çürütmek için tek karşı örnek yeter.',
    kazanimlar: ['MAT.9.5.2'],
  },
  {
    id: 's9-baglac-5',
    tur: 'yaz',
    baslik: 'Döngüyle EN AZ BİR',
    yonerge: 'Listede 35’ten büyük en az bir sayı var mı? Niceleyiciyi döngüyle kur: var ← 0 ile başla; 35’ten büyük bir sayı görünce var ← 1 yap.',
    dunya: sicaklikTezgahi('s9-sicak-gun', 'Sıcak gün var mı?', [28, 33, 37, 30]),
    hedef: { degiskenler: { var: 1 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('var', 0), HER_ELEMAN('x', 'L'), EGER(['x', '>', 35]), ATA('var', 1)],
    baslangic: k([['ata', 'var', 0], ['herEleman', 'x', 'L', []]], 's9b5b-'),
    cozum: k([['ata', 'var', 0], ['herEleman', 'x', 'L', [['eger', ['x', '>', 35], [['ata', 'var', 1]]]]]], 's9b5-'),
    degiskenler: ['var', 'x'],
    ekSinamalar: [
      { dunya: sicaklikTezgahi('s9-sicak-yok', 'Serin hafta', [28, 33, 30, 21]), hedef: { degiskenler: { var: 0 } } },
      { dunya: sicaklikTezgahi('s9-sicak-ilk', 'İlk gün sıcak', [36, 20]), hedef: { degiskenler: { var: 1 } } },
    ],
    ipuclari: ['Döngünün içinde her x’e bak: 35’ten büyük mü?', 'EĞER x > 35 İSE var ← 1. Kod her listede doğru çalışmalı: 35’i aşan sayı yoksa var 0 kalmalı.'],
    basari: () => 'Oldu! 37 > 35: Bir örnek yetti. Bu döngü (EN AZ BİR x ∈ L İÇİN x > 35) koşuluyla aynı işi yapar.',
    kazanimlar: ['MAT.9.5.2'],
  },
  {
    id: 's9-baglac-6',
    tur: 'hata',
    baslik: 'Son eleman kazanmasın',
    yonerge: 'Listede 35’ten büyük bir sayı var ama kod var = 0 buluyor. İzleme tablosunda var’ın nasıl değiştiğine bak: Hangi satır bulunan örneği siliyor?',
    dunya: sicaklikTezgahi('s9-son-eleman', 'Ortada sıcak bir gün', [28, 37, 33, 30]),
    hedef: { degiskenler: { var: 1 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('var', 0), HER_ELEMAN('x', 'L'), EGER(['x', '>', 35]), EGER(['x', '>', 35], true), ATA('var', 1)],
    baslangic: k([['ata', 'var', 0], ['herEleman', 'x', 'L', [['eger', ['x', '>', 35], [['ata', 'var', 1]], [['ata', 'var', 0]]]]]], 's9b6b-'),
    cozum: k([['ata', 'var', 0], ['herEleman', 'x', 'L', [['eger', ['x', '>', 35], [['ata', 'var', 1]]]]]], 's9b6-'),
    degiskenler: ['var', 'x'],
    ekSinamalar: [{ dunya: sicaklikTezgahi('s9-son-eleman-2', 'İlk gün sıcak', [36, 20]), hedef: { degiskenler: { var: 1 } } }],
    ipuclari: ['37’de var 1 oluyor; 33’te ne oluyor?', 'DEĞİLSE kolundaki var ← 0 her yeni sayıda sonucu siliyor. O satırı kaldır.'],
    basari: () => 'Buldun! DEĞİLSE kolu her sayıda var’ı sıfırlıyordu; sonuç yalnız son sayıya bağlı kalıyordu. "En az bir" bulununca değişmemeli.',
    kazanimlar: ['MAT.9.5.2'],
  },
];

// ---------------------------------------------------------------------------
// 3. Mantığı yansıt (MAT.9.5.3)
// ---------------------------------------------------------------------------

/** Artık yıl: 4'e bölünür VE (100'e bölünmez VEYA 400'e bölünür) */
const ARTIK_KOSULU: KosulKisa = ['VE', [['yil', 'mod', 4], '=', 0], ['VEYA', [['yil', 'mod', 100], '≠', 0], [['yil', 'mod', 400], '=', 0]]];
const ARTIK: KisaBlok[] = [['eger', ARTIK_KOSULU, [['ata', 'artik', 1]], [['ata', 'artik', 0]]]];

const YANSIT_GOREVLERI: Gorev[] = [
  {
    id: 's9-yansit-1',
    tur: 'tahmin',
    baslik: 'Artık yıl',
    yonerge: 'Takvim kuralı: 4’e bölünen yıl artık yıldır; ama 100’e bölünüp 400’e bölünmeyen yıl değildir. Kod kuralı VE ile VEYA’yla yazıyor. 1900 için tahmin et.',
    dunya: sayilarTezgahi('s9-yil-1900', 'yil = 1900', { yil: 1900 }),
    hedef: { degiskenler: { artik: 0 } },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k(ARTIK, 's9y1b-'),
    cozum: k(ARTIK, 's9y1-'),
    degiskenler: ['artik'],
    ipuclari: ['1900 mod 4 = 0: VE’nin solu doğru.', '1900 mod 100 = 0 (≠ 0 yanlış), 1900 mod 400 = 300 (= 0 yanlış): VEYA yanlış.'],
    tahmin: { metin: 'Program bitince artik kaç olur? (1: artık yıl, 0: değil)', birim: '', cevap: (iz) => sonDeger(iz, 'artik'), yonlendirme: 'Parantezin içi (VEYA) önce bulunur, sonra VE.' },
    basari: () => 'Oldu! 1900 4’e bölünüyor ama 100’e bölünüp 400’e bölünmüyor: artık yıl değil. 2000 ise 400’e bölündüğü için artık yıldır.',
    kazanimlar: ['MAT.9.5.3'],
  },
  {
    id: 's9-yansit-2',
    tur: 'kurgu',
    baslik: 'Artık yılları say',
    yonerge: 'Aynı koşulla 2000 ile 2100 arasındaki (ikisi dahil) artık yılları say: Koşulu HER yil İÇİN 2000 ≤ yil ≤ 2100 döngüsüne koy, sayacı artır.',
    dunya: tezgah('s9-yil-2000-2100', '2000–2100', {}),
    hedef: { degiskenler: { sayac: 25 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('sayac', 0), HER('yil', 2000, 2100), EGER(ARTIK_KOSULU), EGER(ARTIK_KOSULU, true), ATA('artik', 1), ATA('sayac', ['sayac', '+', 1])],
    baslangic: 'onceki',
    cozum: k([['ata', 'sayac', 0], ['her', 'yil', 2000, 2100, [['eger', ARTIK_KOSULU, [['ata', 'sayac', ['sayac', '+', 1]]]]]]], 's9y2-'),
    degiskenler: ['sayac', 'artik', 'yil'],
    ipuclari: ['Önce sayac ← 0; sonra HER yil İÇİN döngüsünü ekle ve EĞER bloğunu içine sürükle.', 'Koşul doğruysa sayac ← sayac + 1. artik satırları kalabilir ya da silinebilir.'],
    basari: (iz) => `Oldu! 2000–2100 arasında ${sonDeger(iz, 'sayac')} artık yıl var: 4’ün katları 26 tane, 2100 kuralın istisnası. Bir kez yazılan koşul 101 yıla uygulandı.`,
    kazanimlar: ['MAT.9.5.3'],
  },
  {
    id: 's9-yansit-3',
    tur: 'yaz',
    baslik: 'Birleşim',
    yonerge: '1’den 60’a kadar 4’e VEYA 6’ya bölünen kaç sayı var? Kod şimdilik yalnız 4’e bölünenleri sayıyor. Karşılaştırmanın menüsünden VEYA ile ikinci koşulu ekle.',
    dunya: tezgah('s9-birlesim', '1–60', {}),
    hedef: { degiskenler: { sayac: 20 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('sayac', 0), HER('n', 1, 60), EGER([['n', 'mod', 4], '=', 0]), ATA('sayac', ['sayac', '+', 1])],
    baslangic: k([['ata', 'sayac', 0], ['her', 'n', 1, 60, [['eger', [['n', 'mod', 4], '=', 0], [['ata', 'sayac', ['sayac', '+', 1]]]]]]], 's9y3b-'),
    cozum: k([['ata', 'sayac', 0], ['her', 'n', 1, 60, [['eger', ['VEYA', [['n', 'mod', 4], '=', 0], [['n', 'mod', 6], '=', 0]], [['ata', 'sayac', ['sayac', '+', 1]]]]]]], 's9y3-'),
    degiskenler: ['sayac', 'n'],
    ipuclari: ['"=" işaretine dokun: Menüde "VEYA ile koşul ekle" var.', 'Eklenen koşulda 4’ü 6 yap: n mod 4 = 0 VEYA n mod 6 = 0.'],
    soru: { metin: '4’e VE 6’ya bölünen kaç sayı var?', birim: '', cevap: () => 5, sonrasi: '15 + 10 − 5 = 20: İkisinin de katı olanlar iki kez sayılmasın diye bir kez çıkarılır.', yonlendirme: 'Hem 4’e hem 6’ya bölünen sayılar 12’nin katlarıdır.' },
    basari: (iz) => `Oldu! ${sonDeger(iz, 'sayac')} sayı. 4’ün 15, 6’nın 10 katı var; 12’nin 5 katı iki listede de: 15 + 10 − 5 = 20. VEYA kümelerin birleşimidir.`,
    kazanimlar: ['MAT.9.5.3'],
  },
  {
    id: 's9-yansit-4',
    tur: 'hata',
    baslik: '12’ye bölünme kuralı',
    yonerge: 'Öneri: "2’ye VE 6’ya bölünen sayı 12’ye bölünür." Kod 1–60 arasında bunları sayıyor; ama 12’nin katı yalnız 5 tane. Karşı örnek bul, koşulu düzelt.',
    dunya: tezgah('s9-bolunme-12', '1–60', {}),
    hedef: { degiskenler: { sayac: 5 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('sayac', 0), HER('n', 1, 60), EGER(['VE', [['n', 'mod', 2], '=', 0], [['n', 'mod', 6], '=', 0]]), ATA('sayac', ['sayac', '+', 1])],
    baslangic: k([['ata', 'sayac', 0], ['her', 'n', 1, 60, [['eger', ['VE', [['n', 'mod', 2], '=', 0], [['n', 'mod', 6], '=', 0]], [['ata', 'sayac', ['sayac', '+', 1]]]]]]], 's9y4b-'),
    cozum: k([['ata', 'sayac', 0], ['her', 'n', 1, 60, [['eger', ['VE', [['n', 'mod', 3], '=', 0], [['n', 'mod', 4], '=', 0]], [['ata', 'sayac', ['sayac', '+', 1]]]]]]], 's9y4-'),
    degiskenler: ['sayac', 'n'],
    ipuclari: ['6 sayısı 2’ye de 6’ya da bölünüyor. 12’ye bölünüyor mu? 6 bir karşı örnek.', '12 = 3 × 4 ve 3 ile 4’ün 1’den başka ortak böleni yok: n mod 3 = 0 VE n mod 4 = 0.'],
    basari: () => 'Buldun! 6 ve 18 karşı örnek: 2’ye ve 6’ya bölünüyor ama 12’ye bölünmüyor. 3 ile 4 aralarında asal olduğu için "3’e VE 4’e bölünme" 12’ye bölünmeyi verir.',
    kazanimlar: ['MAT.9.5.3'],
  },
  {
    id: 's9-yansit-5',
    tur: 'yaz',
    zorlu: true,
    baslik: 'İlk karşı örnek',
    yonerge: 'Önerme: Her n için 2ⁿ > n². Kod n = 1’den 10’a kadar 2ⁿ’yi (iki) hesaplıyor. İlk karşı örneği bul: Henüz bulunmadıysa VE önerme yanlışsa karsit ← n.',
    dunya: tezgah('s9-karsi-ornek', '2ⁿ > n² mi?', {}),
    hedef: { degiskenler: { karsit: 2 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('iki', 1), ATA('bulundu', 0), HER('n', 1, 10), ATA('iki', ['iki', '×', 2]), EGER(['VE', ['bulundu', '=', 0], ['iki', '>', ['n', '×', 'n']]]), ATA('karsit', 'n'), ATA('bulundu', 1)],
    baslangic: k([['ata', 'iki', 1], ['ata', 'bulundu', 0], ['her', 'n', 1, 10, [['ata', 'iki', ['iki', '×', 2]]]]], 's9y5b-'),
    cozum: k(
      [
        ['ata', 'iki', 1],
        ['ata', 'bulundu', 0],
        ['her', 'n', 1, 10, [['ata', 'iki', ['iki', '×', 2]], ['eger', ['VE', ['bulundu', '=', 0], ['DEĞİL', ['iki', '>', ['n', '×', 'n']]]], [['ata', 'karsit', 'n'], ['ata', 'bulundu', 1]]]]],
      ],
      's9y5-'
    ),
    degiskenler: ['iki', 'bulundu', 'karsit', 'n'],
    ipuclari: [
      'n = 2 için 2² = 4 ve n² = 4: 4 > 4 doğru mu?',
      'EĞER bloğundaki "iki > n × n" önermenin kendisi; karşı örnekte yanlıştır. ">" menüsünden "Başına DEĞİL koy". EĞER’in içine karsit ← n ve bulundu ← 1.',
    ],
    basari: (iz) => `Oldu! İlk karşı örnek n = ${sonDeger(iz, 'karsit')}: 2ⁿ = 4 ve n² = 4, 4 > 4 yanlış. Önerme "her n için" doğru değil (n ≥ 5 için doğrudur).`,
    kazanimlar: ['MAT.9.5.3'],
  },
];

// ---------------------------------------------------------------------------
// Üniteler
// ---------------------------------------------------------------------------

export const SINIF9: readonly Unite[] = [
  {
    ...ORTAK,
    id: 's9-problem',
    no: 1,
    ad: 'Algoritmayla problem çöz',
    tema: 'Tezgâh: izleme tablosu',
    yeniKavram: 'Algoritmayı izleme tablosuyla yürütmek; döngünün bitişi ve doğruluğu (Öklid, basamaklar, bölenler)',
    oncedenBilinen: 'Değişken, sayaç ve toplayıcı (5–6. sınıf), EBOB ve bölünebilme (6. sınıf)',
    kalip: 'izleme',
    kazanimlar: ['MAT.9.5.1'],
    sure: '2 ders saati',
    uygunluk: 'Her değişim izleme tablosuna bir satır yazar; kod başka girdilerle de sınanır (gizli tezgâhlar).',
    gorevler: tahminKutulari(PROBLEM_GOREVLERI),
    fissiz: {
      ad: 'İnsan izleme tablosu',
      amac: 'Bir algoritmayı değişkenlerin değerlerini tabloya yazarak elle yürütmek; durup durmadığını görmek.',
      sure: '15 dakika',
      roller: ['Üç öğrenci a, b ve k değişkenidir; ellerindeki kartlara değerlerini yazar.', 'Bir öğrenci algoritmayı satır satır okur; sınıf izleme tablosunu tahtada doldurur.'],
      adimlar: [
        'Tahtaya Öklid algoritması yazılır; a = 84, b = 36 verilir.',
        'Okuyucu her satırı okur; değişken öğrenciler kartlarını silip yeni değeri yazar.',
        'Sınıf her turdan sonra tabloya bir satır ekler; b = 0 olunca durulur ve a okunur.',
        'Aynı tablo a = 47, b = 5 için "a = 0 olana kadar çıkar" algoritmasıyla doldurulur: a hiç 0 olmuyor.',
        'Sınıf durmayan algoritmanın koşulunu düzeltir.',
      ],
      hazirlik: 'Üç silinebilir kart (a, b, k), tahtada boş bir izleme tablosu.',
      kartlar: [
        { komut: 'DEĞİŞKEN', aciklama: 'a, b ve k: değerini kartına yaz.', adet: 3 },
        { komut: 'TEKRARLA', aciklama: 'b = 0 olana kadar içteki kartları uygula.', adet: 1 },
        { komut: 'İŞLEM', aciklama: 'k ← a mod b; a ← b; b ← k.', adet: 3 },
        { komut: 'BİTİR', aciklama: 'Algoritma burada biter.', adet: 1 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci bir problemi çözen algoritmayı adım adım yürütür ve izleme tablosuyla denetler; algoritmayı yeni bir soruya uyarlar; döngünün her girdide durup durmadığını sınar; bölen sayısıyla asallığa karar veren bir algoritma kurar.',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "İnsan izleme tablosu" (15 dk), ardından 1–3. görevler: Öklid (tahmin), basamak toplamı, basamak sayısı.' },
        { baslik: '2. ders', metin: '4. görev (hatayı bul): durmayan döngü. 5. görevde bölen sayacı; 91’in asal olmadığı karşı örnek bölenlerle görülür.' },
      ],
      yanilgilar: [
        { ad: 'Döngü koşulunu "eşit olunca dur" sanmak', metin: '"a = 0 olana kadar" yalnız bazı girdilerde durur. 4. görev bunu hedefler: 47’de hiç durmaz, 30’da durur.' },
        { ad: 'Değişkenin eski değerini kaybetmek', metin: 'Öklid’de a ← b yapmadan önce kalanı ayrı bir değişkende tutmamak. Algoritmada k bu yüzden vardır.' },
        { ad: 'Örnekle doğrulamayı kanıt sanmak', metin: 'Bir girdide doğru çalışan kodu her girdide doğru sanmak. Gizli tezgâhlar kodu başka girdilerle sınar.' },
      ],
      sorular: ['Öklid algoritması neden her zaman durur?', 'Basamak toplamı ile basamak sayısı algoritmaları neyle ayrılır?', '"a = 0 olana kadar" hangi girdilerde durur?', 'Bölen sayısı algoritmasını daha az turla nasıl yazarsın?'],
      celdiriciler: '4. görevin kutusunda iki döngü şablonu vardır: "a = 0" ve "a < b". 3. görevin kutusunda toplayıcı da durur; sayaç ile toplayıcıyı öğrenci ayırt eder.',
    },
  },
  {
    ...ORTAK,
    id: 's9-baglac',
    no: 2,
    ad: 'Bağlaçlar ve niceleyiciler',
    tema: 'Tezgâh: veri listesi',
    yeniKavram: 'Koşullarda VE, VEYA, DEĞİL; HER ve EN AZ BİR niceleyicileri; niceleyiciyi döngüyle kurmak',
    oncedenBilinen: 'Karar yapısı ve sayaç, karşılaştırma işaretleri',
    kalip: 'niceleyici',
    kazanimlar: ['MAT.9.5.2'],
    sure: '2 ders saati',
    uygunluk: 'Bileşik koşulun her parçasının doğruluk değeri adım anlatımında yazılır; niceleyicinin karşı örneği tezgâhta işaretlenir.',
    gorevler: tahminKutulari(BAGLAC_GOREVLERI),
    fissiz: {
      ad: 'Doğruluk kartları',
      amac: 'VE, VEYA, DEĞİL bağlaçlarının ve "her", "en az bir" niceleyicilerinin bir veri listesinde nasıl çalıştığını görmek.',
      sure: '15 dakika',
      roller: ['Her öğrenci bir sıcaklık kartı tutar.', 'Bir öğrenci koşulu okur; koşulu sağlayanlar ayağa kalkar.'],
      adimlar: [
        'Yedi öğrenci tahtadaki sıcaklık kartlarını alır: 18, 22, 31, 25, 30, 19, 27.',
        '"x ≥ 20 VE x ≤ 30" okunur; sağlayanlar kalkar ve sayılır. Sonra koşul VEYA ile okunur.',
        'Koşulun başına DEĞİL konur: Kimler kalkar? Sınıf x < 20 VEYA x > 30 ile karşılaştırır.',
        '"Her x için x > 15" ve "En az bir x için x > 30" önermeleri tartışılır: Tek karşı örnek ya da tek örnek yeter mi?',
        'Sınıf "en az bir" kararını bir bayrakla (0 / 1) veren algoritmayı kartlarla kurar.',
      ],
      hazirlik: 'Yedi sıcaklık kartı; VE, VEYA, DEĞİL kartları.',
      kartlar: [
        { komut: 'HER … İÇİN', aciklama: 'Listedeki her x için içteki kartları uygula.', adet: 1 },
        { komut: 'EĞER', aciklama: 'Koşul doğruysa içteki kartı uygula.', adet: 1 },
        { komut: 'VE', aciklama: 'İki koşul da doğru.', adet: 1 },
        { komut: 'VEYA', aciklama: 'En az bir koşul doğru.', adet: 1 },
        { komut: 'DEĞİL', aciklama: 'Doğruluk değerini değiştir.', adet: 1 },
        { komut: 'DEĞİŞKEN', aciklama: 'sayac ya da var: değerini tut.', adet: 1 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci algoritmalardaki bileşik koşulları (VE, VEYA, DEĞİL) ve niceleyicileri (her, en az bir) çözümler: koşulun her parçasının doğruluk değerini bulur, De Morgan kuralını kullanır, niceleyiciyi döngü ve bayrak değişkeniyle kurar, bağlaç ve bayrak hatalarını ayıklar.',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "Doğruluk kartları" (15 dk), ardından 1–3. görevler: VE ile say, DEĞİL / De Morgan, VE–VEYA hatası.' },
        { baslik: '2. ders', metin: '4. görev HER niceleyicisi (tahmin) ve karşı örnek; 5. görevde EN AZ BİR döngüyle kurulur; 6. görev (hatayı bul) bayrağı sıfırlayan DEĞİLSE.' },
      ],
      yanilgilar: [
        { ad: 'Günlük dildeki "ve" ile mantıktaki VE’yi karıştırmak', metin: '"5’ten küçük ve 35’ten büyük günler" demek. 3. görev bunu hedefler: VE hiçbir günü seçmez.' },
        { ad: 'DEĞİL’i parçalara yanlış dağıtmak', metin: 'DEĞİL (A VE B) yerine DEĞİL A VE DEĞİL B yazmak. De Morgan: DEĞİL (A VE B) = DEĞİL A VEYA DEĞİL B. 2. görev iki yolu da kabul eder.' },
        { ad: 'Bayrağı her turda yeniden kurmak', metin: '"En az bir" için DEĞİLSE kolunda bayrağı sıfırlamak; sonuç son elemana bağlı kalır. 6. görev bunu hedefler.' },
        { ad: '"Her" önermesini örneklerle kanıtlamak', metin: 'Birkaç doğru örnekle "her" önermesini doğru sanmak; tek karşı örnek yanlışlamaya yeter. 4. görevde 0 karşı örnektir.' },
      ],
      sorular: ['DEĞİL (x ≥ 20 VE x ≤ 30) koşulunu DEĞİL kullanmadan yaz.', '"Her x için p" önermesinin değili nedir?', 'VE’de sol taraf yanlışsa sağ tarafa bakmak gerekir mi? Neden?', 'Boş bir listede "her x için x > 0" doğru mu?'],
      celdiriciler: '6. görevin kutusunda hem DEĞİLSE’li hem DEĞİLSE’siz EĞER vardır. Bağlaçlar karşılaştırma işaretinin menüsünden eklenir; bağlacın menüsü onu değiştirir ya da kaldırır.',
    },
  },
  {
    ...ORTAK,
    id: 's9-yansit',
    no: 3,
    ad: 'Mantığı yansıt',
    tema: 'Tezgâh: izleme tablosu',
    yeniKavram: 'Bağlaç ve niceleyicileri başka matematik problemlerine aktarmak: takvim kuralı, birleşim–kesişim, bölünebilme, karşı örnek',
    oncedenBilinen: 'Bağlaçlar ve niceleyiciler (2. ünite), bölünebilme kuralları',
    kalip: 'karsi-ornek',
    kazanimlar: ['MAT.9.5.3'],
    sure: '2 ders saati',
    uygunluk: 'Döngüler 60–101 tur döner; izleme tablosunda son satırlar görünür, öncekiler sayıyla belirtilir.',
    gorevler: tahminKutulari(YANSIT_GOREVLERI),
    fissiz: {
      ad: 'Kural avcıları',
      amac: 'Bir önermeyi ya da kuralı bağlaçlarla yazmak ve karşı örnek arayarak sınamak.',
      sure: '15 dakika',
      roller: ['Gruplar bir kural önerir.', 'Öbür gruplar karşı örnek arar.'],
      adimlar: [
        'Artık yıl kuralı tahtaya bağlaçlarla yazılır: 4’e bölünür VE (100’e bölünmez VEYA 400’e bölünür).',
        'Gruplar 1900, 2000, 2024 ve 2100 için kuralı uygular.',
        'Öneri verilir: "2’ye ve 6’ya bölünen sayı 12’ye bölünür." Gruplar karşı örnek arar.',
        'Gruplar "4’e veya 6’ya bölünen" sayıları 1–60 arasında sayar; kesişimi iki kez saymamayı tartışır.',
        'Sınıf "ilk karşı örnek" arayan algoritmanın kartlarını dizer: bulundu bayrağı ve VE.',
      ],
      hazirlik: '1–60 sayı şeridi; VE, VEYA, DEĞİL kartları.',
      kartlar: [
        { komut: 'HER … İÇİN', aciklama: 'Her n için içteki kartları uygula.', adet: 1 },
        { komut: 'EĞER', aciklama: 'Koşul doğruysa içteki kartları uygula.', adet: 1 },
        { komut: 'VE', aciklama: 'İki koşul da doğru.', adet: 1 },
        { komut: 'VEYA', aciklama: 'En az bir koşul doğru.', adet: 1 },
        { komut: 'DEĞİL', aciklama: 'Doğruluk değerini değiştir.', adet: 1 },
        { komut: 'DEĞİŞKEN', aciklama: 'sayac, bulundu, karsit.', adet: 3 },
      ],
    },
    ogretmenNotu: {
      hedef: 'Öğrenci algoritmalarda bağlaç ve niceleyici kullanma deneyimini farklı problemlere yansıtır: takvim kuralını bileşik koşulla yazar, kümelerin birleşimini VEYA ile sayar, bölünebilme önerisini karşı örnekle çürütür, bir önermenin ilk karşı örneğini arayan algoritmayı kurar.',
      dersler: [
        { baslik: '1. ders', metin: 'Fişsiz "Kural avcıları"nın ilk iki adımı, ardından 1–2. görevler: artık yıl (tahmin) ve 2000–2100 arası artık yıllar.' },
        { baslik: '2. ders', metin: '3. görev birleşim (VEYA) ve kesişim sorusu, 4. görev (hatayı bul) 12’ye bölünme, 5. görev (zorlu) ilk karşı örnek.' },
      ],
      yanilgilar: [
        { ad: 'Bölünebilmeyi çarpanlara körü körüne bölmek', metin: '12 = 2 × 6 diye "2’ye ve 6’ya bölünen 12’ye bölünür" demek. 4. görev bunu hedefler: 6 ve 18 karşı örnektir.' },
        { ad: 'Birleşimde kesişimi iki kez saymak', metin: '4’ün ve 6’nın katlarını ayrı ayrı sayıp toplamak (15 + 10 = 25). 3. görevin sorusu kesişimi ister.' },
        { ad: 'Parantezsiz bileşik koşul yazmak', metin: '"A VE B VEYA C" yazıp parantezi düşünmemek. Artık yıl kuralında VEYA parantez içindedir; kod bunu parantezle gösterir.' },
      ],
      sorular: ['2100 neden artık yıl değil?', '4’e VEYA 6’ya bölünenlerin sayısını hiç döngü kurmadan nasıl bulursun?', 'Hangi a, b için "a’ya VE b’ye bölünen sayı a × b’ye bölünür" doğrudur?', '2ⁿ > n² önermesi hangi n’den sonra hep doğru? Bunu nasıl gösterirsin?'],
      celdiriciler: '5. görevin kutusundaki koşul şablonu önermenin kendisidir (iki > n × n); öğrenci onu DEĞİL ve VE ile değiştirir.',
    },
  },
];
