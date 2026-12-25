/**
 * Algoritma Laboratuvarı — 9. sınıf (Mantık adası): altı ünite, tezgâhta (robotsuz) çalışır.
 * TEGM geri bildirimi, Kasım 2026. Kazanım kodları güncel numaralandırmayladır (5. tema: Algoritma ve Bilişim).
 * Aralık 2026: Her kazanıma başka bağlamda ikinci bir ünite eklendi ("örnek etkinlikleri çeşitlendir").
 *
 *   1. Algoritmayla problem çöz   basamak toplamı ve sayısı, durmayan döngü, bölen sayısı; Öklid (EBOB)
 *                                 zenginleştirme görevi olarak sonda (programda da öyle)                   MAT.9.5.1
 *   2. Gezi planı                 kumbara (eşitsizlik ve döngü), ≥ ile > sınırı, artan birikim, ortak
 *                                 kalkış (EKOK), para üstü (açgözlü yaklaşım), her paradan kaç tane        MAT.9.5.1
 *   3. Bağlaçlar ve niceleyiciler VE ile sayma, DEĞİL / De Morgan, VE–VEYA hatası, HER ve EN AZ BİR,
 *                                 niceleyiciyi döngüyle kurma, "son eleman kazanır" hatası                 MAT.9.5.2
 *   4. Akıllı ev mantığı          doğruluk tablosu (iç içe döngü), "ya da", "hiçbiri", "hepsi aşmadı"
 *                                 tuzağı, koşullu önerme ve karşıtı, üç anahtar (tek sayıda doğru)         MAT.9.5.2
 *   5. Mantığı yansıt             artık yıl kuralı, birleşim (VEYA) ve kesişim, 12’ye bölünme kuralının
 *                                 karşı örneği, bir önermenin ilk karşı örneği                              MAT.9.5.3
 *   6. Üçgen kur                  üçgen eşitsizliği (VE), tek koşul hatası, üçüncü kenarın aralığı, dik
 *                                 üçgen (VEYA), çevresi 12 cm olan üçgenler, hipotenüsü 25 cm olanlar      MAT.9.5.3
 *
 * Sıcaklık ve CO₂ listeleri, kumbara ve gişe tutarları örnek (kurgusal) veridir. Doğruluk değerleri 1 (doğru) ve
 * 0 (yanlış) ile tutulur.
 */
import type { Gorev, Unite } from './gorev';
import { tezgah, type TezgahTanimi } from './dunya';
import { ATA, EGER, HER, HER_ELEMAN, KADAR, LISE_ORTAK, YAZDIR, cikti, ikililer, sayilar as sayiOgeleri, tahminKutulari, k, sonDeger } from './liseOrtak';
import type { KisaBlok, KosulKisa } from './program';
import type { Iz } from './yorumlayici';

const ORTAK = { ...LISE_ORTAK, sinif: 9 };

// ---------------------------------------------------------------------------
// 1. Algoritmayla problem çöz (MAT.9.5.1)
// ---------------------------------------------------------------------------

const sayilarTezgahi = (id: string, ad: string, degiskenler: Record<string, number>) => tezgah(id, ad, {}, { degiskenler });

const OKLID: KisaBlok[] = [['kadar', ['b', '=', 0], [['ata', 'k', ['a', 'mod', 'b']], ['ata', 'a', 'b'], ['ata', 'b', 'k']]]];
const BASAMAK_DONGUSU = (ic: KisaBlok[]): KisaBlok => ['kadar', ['n', '=', 0], [['ata', 'son', ['n', 'mod', 10]], ['ata', 'n', [['n', '-', 'son'], '÷', 10]], ...ic]];

const PROBLEM_GOREVLERI: Gorev[] = [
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
  {
    id: 's9-problem-1',
    tur: 'tahmin',
    baslik: 'Zenginleştirme: Öklid algoritması',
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
// Ek üniteler (TEGM, Aralık 2026: "örnek etkinlikleri çeşitlendir"). Her kazanımın ikinci ünitesi başka bir
// bağlamda, başka algoritmik fikirlerle çalışır: günlük problemler, doğruluk tablosu, üçgen.
// ---------------------------------------------------------------------------

// --- Gezi planı (MAT.9.5.1): kumbara, otobüs saatleri, para üstü ---------------

const kumbaraTezgahi = (id: string, ad: string, para: number, ek: number, hedef: number) => sayilarTezgahi(id, ad, { para, ek, hedef });
/** hafta ← 0; para ≥ hedef OLANA KADAR: para ← para + ek, (iç satırlar), hafta ← hafta + 1 */
const KUMBARA = (op: '≥' | '>' = '≥', ic: KisaBlok[] = []): KisaBlok[] => [
  ['ata', 'hafta', 0],
  ['kadar', ['para', op, 'hedef'], [['ata', 'para', ['para', '+', 'ek']], ...ic, ['ata', 'hafta', ['hafta', '+', 1]]]],
];
const KUMBARA_KUTUSU = [ATA('hafta', 0), KADAR(['para', '≥', 'hedef']), ATA('para', ['para', '+', 'ek']), ATA('hafta', ['hafta', '+', 1])];

const otobusTezgahi = (id: string, a: number, b: number) => sayilarTezgahi(id, `${a} ve ${b} dakikada bir`, { a, b });
/** t ← a; t mod b = 0 OLANA KADAR: t ← t + a (a’nın katlarını dener; ilk b katı EKOK’tur) */
const ORTAK_KAT: KisaBlok[] = [['ata', 't', 'a'], ['kadar', [['t', 'mod', 'b'], '=', 0], [['ata', 't', ['t', '+', 'a']]]]];

/** Gişedeki paralar (TL), büyükten küçüğe */
const PARALAR = [50, 20, 10, 5, 1];
const paraTezgahi = (id: string, tutar: number, tablo = false) =>
  tezgah(
    id,
    `Para üstü ${tutar} TL`,
    { listeler: [{ ad: 'P', etiket: 'Banknot ve madeni paralar (TL)', sayilar: PARALAR }], ...(tablo ? { cikti: 'tablo' as const, tabloBasliklari: ['Para (TL)', 'Adet'] } : {}) },
    { degiskenler: { tutar } }
  );
/** Açgözlü para üstü: verilen paralar, sırayla */
export function paraUstu(tutar: number): number[] {
  const l: number[] = [];
  let kalan = tutar;
  for (const b of PARALAR) {
    while (kalan >= b) {
      kalan -= b;
      l.push(b);
    }
  }
  return l;
}
/** Her paradan kaç tane verildiği: (para, adet) */
export const paraAdetleri = (tutar: number): [number, number][] => PARALAR.map((b) => [b, paraUstu(tutar).filter((x) => x === b).length]);
const PARA_USTU: KisaBlok[] = [['herEleman', 'b', 'P', [['kadar', ['tutar', '<', 'b'], [['ata', 'tutar', ['tutar', '-', 'b']], ['yaz', ['b']]]]]]];

const GEZI_GOREVLERI: Gorev[] = [
  {
    id: 's9-gezi-1',
    tur: 'tahmin',
    baslik: 'Kumbara',
    yonerge: 'Sınıf, bilim merkezi gezisi için kumbarada para biriktiriyor: Başta 150 TL var, her hafta 120 TL ekleniyor, gezi için 900 TL gerekli. Kod kaç hafta gerektiğini buluyor. Tahmin et.',
    dunya: kumbaraTezgahi('s9-kumbara-150', 'Kumbara', 150, 120, 900),
    hedef: { degiskenler: { hafta: 7 } },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k(KUMBARA(), 's9g1b-'),
    cozum: k(KUMBARA(), 's9g1-'),
    degiskenler: ['hafta'],
    ipuclari: ['Her turda para 120 TL artıyor: 150, 270, 390 … Döngü para ≥ 900 olunca durur.', '6 hafta sonra 150 + 6 × 120 = 870 TL: yetmez. 7 hafta sonra 990 TL.'],
    tahmin: { metin: 'Program bitince hafta kaç olur?', birim: 'hafta', cevap: (iz) => sonDeger(iz, 'hafta'), yonlendirme: 'İzleme tablosunu hafta hafta doldur: para ve hafta.' },
    basari: (iz) => `Oldu! 150 + 120 × ${sonDeger(iz, 'hafta')} = ${sonDeger(iz, 'para')} ≥ 900; 6 hafta yetmezdi (870 TL). Döngü, 150 + 120n ≥ 900 eşitsizliğini sağlayan en küçük n’yi buldu: n = ${sonDeger(iz, 'hafta')}.`,
    kazanimlar: ['MAT.9.5.1'],
  },
  {
    id: 's9-gezi-2',
    tur: 'hata',
    baslik: 'Tam sınırda',
    yonerge: 'Başka bir sınıf: Başta 300 TL var, her hafta 150 TL ekleniyor, gezi için 900 TL gerekli. Kod 5 hafta buluyor; oysa 4 hafta sonra kumbarada tam 900 TL var ve bu yeter. Koşulu düzelt.',
    dunya: kumbaraTezgahi('s9-kumbara-300', 'Başka bir kumbara', 300, 150, 900),
    hedef: { degiskenler: { hafta: 4 } },
    bitkiAdi: 'bitki',
    aracKutusu: KUMBARA_KUTUSU,
    baslangic: k(KUMBARA('>'), 's9g2b-'),
    cozum: k(KUMBARA(), 's9g2-'),
    degiskenler: ['hafta'],
    ekSinamalar: [
      { dunya: kumbaraTezgahi('s9-kumbara-0', 'Boş kumbara', 0, 250, 1000), hedef: { degiskenler: { hafta: 4 } } },
      { dunya: kumbaraTezgahi('s9-kumbara-100', 'Az para', 100, 200, 950), hedef: { degiskenler: { hafta: 5 } } },
    ],
    ipuclari: ['İzleme tablosunda para: 300, 450, 600, 750, 900. 900 > 900 doğru mu?', '"En az 900 TL" para ≥ 900 demektir. > işaretine dokun, ≥ yap.'],
    basari: (iz) => `Buldun! 300 + 150 × 4 = ${sonDeger(iz, 'para')} TL: Para hedefe tam eşit olunca da yeter. "En az" ≥ demektir; > ile kod bir hafta fazla bekliyordu.`,
    kazanimlar: ['MAT.9.5.1'],
  },
  {
    id: 's9-gezi-3',
    tur: 'kurgu',
    baslik: 'Artan birikim',
    yonerge: 'Yeni plan: İlk hafta 100 TL atılıyor, sonra her hafta bir öncekinden 20 TL fazla (100, 120, 140 …). Gezi için 1000 TL gerekli. Döngüye ek’i her hafta 20 artıran satırı ekle.',
    dunya: kumbaraTezgahi('s9-kumbara-artan', 'Artan birikim', 0, 100, 1000),
    hedef: { degiskenler: { hafta: 7 } },
    bitkiAdi: 'bitki',
    aracKutusu: [...KUMBARA_KUTUSU, ATA('ek', ['ek', '+', 1])],
    baslangic: 'onceki',
    cozum: k(KUMBARA('≥', [['ata', 'ek', ['ek', '+', 20]]]), 's9g3-'),
    degiskenler: ['hafta'],
    ekSinamalar: [{ dunya: kumbaraTezgahi('s9-kumbara-artan-2', 'Başka bir plan', 0, 50, 600), hedef: { degiskenler: { hafta: 6 } } }],
    ipuclari: ['Döngünün her turunda iki değer değişmeli: para ve ek. Hangisi önce?', 'İlk hafta 100 TL eklenmeli: ek ← ek + 20 satırını para ← para + ek satırının altına koy (şablondaki 1’i 20 yap).'],
    soru: { metin: 'Her hafta sabit 100 TL atılsaydı kaç hafta sürerdi?', birim: 'hafta', cevap: () => 10, sonrasi: '100 × 10 = 1000: Artan birikim 3 hafta kazandırdı.' },
    basari: (iz) => `Oldu! 100 + 120 + 140 + 160 + 180 + 200 + 220 = ${sonDeger(iz, 'para')} ≥ 1000: ${sonDeger(iz, 'hafta')} hafta. Eklenen paralar bir aritmetik dizi; birikim, bu dizinin terimlerinin toplamıdır.`,
    kazanimlar: ['MAT.9.5.1'],
  },
  {
    id: 's9-gezi-4',
    tur: 'yaz',
    baslik: 'Ortak kalkış',
    yonerge: 'Bilim merkezine iki otobüs hattı gidiyor: Biri 12, öbürü 18 dakikada bir kalkıyor. 08.00’de birlikte kalktılar. t’yi 12’nin katlarında ilerlet; 18’e bölünen ilk katta dur.',
    dunya: otobusTezgahi('s9-otobus-12-18', 12, 18),
    hedef: { degiskenler: { t: 36 } },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('t', 'a'), KADAR([['t', 'mod', 'b'], '=', 0]), ATA('t', ['t', '+', 'a']), ATA('t', ['t', '+', 1])],
    baslangic: k([['ata', 't', 'a']], 's9g4b-'),
    cozum: k(ORTAK_KAT, 's9g4-'),
    degiskenler: ['t'],
    ekSinamalar: [
      { dunya: otobusTezgahi('s9-otobus-8-6', 8, 6), hedef: { degiskenler: { t: 24 } } },
      { dunya: otobusTezgahi('s9-otobus-15-10', 15, 10), hedef: { degiskenler: { t: 30 } } },
      { dunya: otobusTezgahi('s9-otobus-5-7', 5, 7), hedef: { degiskenler: { t: 35 } } },
    ],
    ipuclari: ['12’nin katlarını sırayla dene: 12, 24, 36 … Hangisi 18’e de kalansız bölünüyor?', 't mod b = 0 OLANA KADAR TEKRARLA: t ← t + a. t’yi 1 artırmak 12’nin katı olmayan sayıları da dener.'],
    soru: { metin: 'EBOB(12, 18) = 6. EBOB ile EKOK’un çarpımı kaçtır?', birim: '', cevap: (iz) => 6 * sonDeger(iz, 't'), sonrasi: '6 × 36 = 216 = 12 × 18: İki sayının EBOB’u ile EKOK’unun çarpımı, sayıların çarpımına eşittir.' },
    basari: (iz) => `Oldu! 12, 24, 36: 36 ilk kez 18’e de bölündü. EKOK(12, 18) = ${sonDeger(iz, 't')}: Otobüsler 08.36’da yine birlikte kalkar.`,
    kazanimlar: ['MAT.9.5.1'],
  },
  {
    id: 's9-gezi-5',
    tur: 'yaz',
    baslik: 'Para üstü',
    yonerge: 'Gişede 113 TL’lik bilete 200 TL verildi; para üstü 87 TL. Paraları büyükten küçüğe dene: Tutar b’den küçük olana kadar b’yi ver (YAZDIR b) ve tutardan çıkar.',
    dunya: paraTezgahi('s9-ustu-87', 87),
    hedef: { cikti: sayiOgeleri(paraUstu(87)), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [HER_ELEMAN('b', 'P'), KADAR(['tutar', '<', 'b']), EGER(['tutar', '≥', 'b']), ATA('tutar', ['tutar', '-', 'b']), YAZDIR('b')],
    baslangic: k([['herEleman', 'b', 'P', []]], 's9g5b-'),
    cozum: k(PARA_USTU, 's9g5-'),
    degiskenler: ['tutar'],
    ekSinamalar: [
      { dunya: paraTezgahi('s9-ustu-68', 68), hedef: { cikti: sayiOgeleri(paraUstu(68)), ciktiGizli: true } },
      { dunya: paraTezgahi('s9-ustu-45', 45), hedef: { cikti: sayiOgeleri(paraUstu(45)), ciktiGizli: true } },
    ],
    ipuclari: ['87 TL’de kaç tane 50 TL var? Ya 1 TL? Bazı paralardan birden çok verilir.', 'EĞER yalnız bir kez bakar. İçteki işi tutar < b OLANA KADAR TEKRARLA döngüsüne koy: tutar ← tutar − b ve YAZDIR b.'],
    soru: {
      metin: 'Paralar yalnız 4, 3 ve 1 TL olsaydı bu algoritma 6 TL’yi kaç parçayla verirdi?',
      birim: 'parça',
      cevap: () => 3,
      sonrasi: '4 + 1 + 1: 3 parça. Oysa 3 + 3 yalnız 2 parça: Açgözlü yaklaşım her para sisteminde en az parçayı vermez.',
      yonlendirme: 'Önce sığan en büyük para verilir: 4. Kalan 2 TL.',
    },
    basari: (iz) => `Oldu! 87 = 50 + 20 + 10 + 5 + 1 + 1: ${cikti(iz).length} parça. Her adımda sığan en büyük parayı vermek (açgözlü yaklaşım) bu paralarla en az parçayı verir.`,
    kazanimlar: ['MAT.9.5.1'],
  },
  {
    id: 's9-gezi-6',
    tur: 'kurgu',
    zorlu: true,
    baslik: 'Kaçar tane?',
    yonerge: 'Bu kez para üstü 178 TL. Görevli her paradan kaç tane vereceğini tabloda görmek istiyor. Her para için adet’i say; YAZDIR b, adet ile tabloya yaz.',
    dunya: paraTezgahi('s9-ustu-178', 178, true),
    hedef: { cikti: ikililer(paraAdetleri(178)), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [HER_ELEMAN('b', 'P'), ATA('adet', 0), KADAR(['tutar', '<', 'b']), ATA('tutar', ['tutar', '-', 'b']), ATA('adet', ['adet', '+', 1]), YAZDIR('b'), YAZDIR('b', 'adet')],
    baslangic: 'onceki',
    cozum: k(
      [['herEleman', 'b', 'P', [['ata', 'adet', 0], ['kadar', ['tutar', '<', 'b'], [['ata', 'tutar', ['tutar', '-', 'b']], ['ata', 'adet', ['adet', '+', 1]]]], ['yaz', ['b', 'adet']]]]],
      's9g6-'
    ),
    degiskenler: ['tutar', 'adet'],
    ekSinamalar: [
      { dunya: paraTezgahi('s9-ustu-87-tablo', 87, true), hedef: { cikti: ikililer(paraAdetleri(87)), ciktiGizli: true } },
      { dunya: paraTezgahi('s9-ustu-40-tablo', 40, true), hedef: { cikti: ikililer(paraAdetleri(40)), ciktiGizli: true } },
    ],
    ipuclari: ['Her para türünün adedi ayrı sayılır: Sayaç her yeni b’de 0’dan başlamalı.', 'HER b ∈ P döngüsünün içinde en başa adet ← 0, içteki döngüye adet ← adet + 1 koy. YAZDIR b, adet içteki döngünün dışında kalsın.'],
    basari: () => 'Oldu! 178 = 50 × 3 + 20 × 1 + 10 × 0 + 5 × 1 + 1 × 3. Sayaç her para türünde 0’dan başladı: İç içe döngüde sayacın yeri sonucu değiştirir.',
    kazanimlar: ['MAT.9.5.1'],
  },
];

const GEZI_UNITESI: Unite = {
  ...ORTAK,
  id: 's9-gezi',
  no: 2,
  ad: 'Gezi planı',
  tema: 'Tezgâh: okul gezisi',
  yeniKavram: 'Günlük bir problemi modellemek: eşitsizlikten döngü koşulu, sınır durumu, deneyerek arama (EKOK), açgözlü yaklaşım',
  oncedenBilinen: 'Koşullu döngü, sayaç ve toplayıcı; ortak bölen ve ortak kat (6. sınıf); birinci dereceden eşitsizlikler',
  kalip: 'ilk-saglayan',
  kazanimlar: ['MAT.9.5.1'],
  sure: '2 ders saati',
  uygunluk: 'Kumbara ve otobüs görevleri değişkenlerle, para üstü bir listeyle çalışır; kod başka tutar ve sürelerle de sınanır (gizli tezgâhlar).',
  gorevler: tahminKutulari(GEZI_GOREVLERI),
  fissiz: {
    ad: 'Kumbara ve gişe',
    amac: 'Günlük bir problemi çözen algoritmayı elle yürütmek: hedefe ulaşana kadar biriktirmek ve para üstünü en büyük paradan başlayarak vermek.',
    sure: '15 dakika',
    roller: ['Bir öğrenci kumbaradır: Her hafta kartına yeni toplamı yazar.', 'Bir öğrenci gişe görevlisidir: Para kartlarından her seferinde sığan en büyüğünü verir.'],
    adimlar: [
      'Tahtaya kumbara problemi yazılır: Başta 150 TL var, her hafta 120 TL eklenir, gezi 900 TL.',
      'Kumbara öğrencisi her hafta toplamı kartına yazar; sınıf her seferinde "Para yetti mi?" diye sorar ve haftaları sayar.',
      'Başta 300 TL, haftada 150 TL alınır: 4. haftada tam 900 TL olur. Sınıf "Durmalı mı?" sorusunu tartışır (≥ ile >).',
      'Gişe: Para üstü 87 TL; kartlar 50, 20, 10, 5 ve 1 TL. Görevli her seferinde sığan en büyük kartı verir, sınıf kalanı yazar.',
      'Para kartları yalnız 4, 3 ve 1 TL olsa 6 TL nasıl verilir? Sınıf en az parçayı arar.',
    ],
    hazirlik: 'Silinebilir bir kumbara kartı; 50, 20, 10, 5 ve 1 TL yazılı para kartları (her birinden birkaç tane).',
    kartlar: [
      { komut: 'DEĞİŞKEN', aciklama: 'para, hafta, tutar: değerini kartına yaz.', adet: 3 },
      { komut: 'TEKRARLA', aciklama: 'Koşul sağlanana kadar içteki kartları uygula.', adet: 1 },
      { komut: 'İŞLEM', aciklama: 'para ← para + ek; hafta ← hafta + 1; tutar ← tutar − b.', adet: 3 },
      { komut: 'HER … İÇİN', aciklama: 'Her para türü için, büyükten küçüğe.', adet: 1 },
      { komut: 'YAZDIR', aciklama: 'Verilen parayı yaz.', adet: 1 },
    ],
  },
  ogretmenNotu: {
    hedef: 'Öğrenci günlük bir problemi (birikim, otobüs saatleri, para üstü) algoritmayla modeller: eşitsizliği döngü koşuluna çevirir, sınır durumunu sınar, döngüde değişen artışı izler, ortak katı deneyerek bulur, para üstünü açgözlü yaklaşımla verir ve iç içe döngüde sayacı doğru yere koyar.',
    dersler: [
      { baslik: '1. ders', metin: 'Fişsiz "Kumbara ve gişe"nin ilk üç adımı (15 dk), ardından 1–3. görevler: kumbara (tahmin), tam sınırda (hatayı bul), artan birikim.' },
      { baslik: '2. ders', metin: '4. görev ortak kalkış (EKOK) ve EBOB × EKOK sorusu; fişsiz etkinliğin son iki adımı; 5. görev para üstü, 6. görev (zorlu) her paradan kaç tane.' },
    ],
    yanilgilar: [
      { ad: '"En az" yerine ">" kullanmak', metin: 'Hedefe tam eşit olunca da para yeter: "En az 900 TL" para ≥ 900’dür. 2. görev bunu hedefler: > ile kod bir hafta fazla bekler. Sınır değeri (tam 900) ayrıca sınanmalıdır.' },
      { ad: 'Döngüdeki satırların sırasını önemsememek', metin: 'Artan birikimde ek’i para eklenmeden önce artırmak ilk haftayı 120 TL yapar; sonuç 6 hafta çıkar. 3. görev bunu sınar.' },
      { ad: 'Tekrar yerine bir kez bakmak', metin: 'Para üstünde EĞER kullanmak her paradan en çok bir tane verir; 87 TL’de bir 1 TL eksik kalır. 5. görevin kutusundaki EĞER bu yüzden çeldiricidir.' },
      { ad: 'Sayacı yanlış yerde sıfırlamak', metin: 'İç içe döngüde adet ← 0 dış döngünün dışında kalırsa adetler birikir. 6. görevde sayaç her para türünde 0’dan başlamalıdır.' },
    ],
    sorular: [
      '150 + 120n ≥ 900 eşitsizliğini döngü kurmadan nasıl çözersin? Bulduğun sayıyı döngününkiyle karşılaştır.',
      'Ortak kalkışta t’yi a yerine 1 artırsak kod neyi bulur? Hangi girdilerde yine doğru sonuç çıkar?',
      'Açgözlü para üstü hangi para sistemlerinde en az parçayı vermez? Bir örnek bul.',
      'Her paradan kaç tane verileceğini döngüsüz, bölme ve kalanla nasıl bulursun?',
    ],
    celdiriciler: '4. görevin kutusunda t ← t + 1 vardır: 12’nin katı olmayan sayıları da dener ve 18’de durur. 5. görevin kutusunda EĞER tutar ≥ b vardır; her paradan en çok bir tane verir. 6. görevin kutusunda tek öğeli YAZDIR b de durur.',
  },
};

// --- Akıllı ev mantığı (MAT.9.5.2): doğruluk tablosu, "ya da", "hiçbiri", koşullu önerme ---

const tabloTezgahi = (id: string, ad: string, basliklar: string[]) => tezgah(id, ad, { cikti: 'tablo', tabloBasliklari: basliklar });
/** n önermenin bütün doğruluk durumları, iç içe döngülerin sırasıyla: (0, 0), (0, 1), (1, 0), (1, 1) */
export const durumlar = (n: number): number[][] => (n === 0 ? [[]] : [0, 1].flatMap((v) => durumlar(n - 1).map((d) => [v, ...d])));
/** Doğruluk tablosunun çıktı öğeleri: "(p, q, sonuç)" */
export const dogrulukTablosu = (n: number, f: (d: number[]) => boolean): string[] => durumlar(n).map((d) => `(${[...d, f(d) ? 1 : 0].join(', ')})`);
/** HER p, HER q İÇİN (0 ve 1): EĞER koşul İSE sonuç ← 1 DEĞİLSE sonuç ← 0; YAZDIR p, q, sonuç */
const IKI_ANAHTAR = (kosul: KosulKisa, sonuc = 'lamba'): KisaBlok[] => [
  ['her', 'p', 0, 1, [['her', 'q', 0, 1, [['eger', kosul, [['ata', sonuc, 1]], [['ata', sonuc, 0]]], ['yaz', ['p', 'q', sonuc]]]]]],
];
const ikiAnahtarKutusu = (kosul: KosulKisa, sonuc = 'lamba') => [HER('p', 0, 1), HER('q', 0, 1), EGER(kosul, true), ATA(sonuc, 1), ATA(sonuc, 0), YAZDIR('p', 'q', sonuc)];
const UC_ANAHTAR: KisaBlok[] = [
  [
    'her',
    'p',
    0,
    1,
    [['her', 'q', 0, 1, [['her', 'r', 0, 1, [['ata', 's', [['p', '+', 'q'], '+', 'r']], ['eger', [['s', 'mod', 2], '=', 1], [['ata', 'lamba', 1]], [['ata', 'lamba', 0]]], ['yaz', ['p', 'q', 'r', 'lamba']]]]]]],
  ],
];
/** Tabloda lambanın yandığı (son değeri 1 olan) durum sayısı */
const yananlar = (iz: Iz) => cikti(iz).filter((s) => s.endsWith(', 1)')).length;

const co2Tezgahi = (id: string, ad: string, sayilar: number[]) => tezgah(id, ad, { listeler: [{ ad: 'L', etiket: 'Yatak odasında CO₂ (ppm, örnek veri)', sayilar }] });
const TEMIZ = (kosul: KosulKisa): KisaBlok[] => [['eger', kosul, [['ata', 'temiz', 1]], [['ata', 'temiz', 0]]]];
const TEMIZ_KUTUSU = (kosul: KosulKisa) => [EGER(kosul, true), ATA('temiz', 1), ATA('temiz', 0)];
const EN_AZ_BIRI_ASTI: KosulKisa = ['ENAZBIR', 'x', 'L', ['x', '>', 1000]];
const HEPSI_ASTI: KosulKisa = ['HER', 'x', 'L', ['x', '>', 1000]];

const EV_GOREVLERI: Gorev[] = [
  {
    id: 's9-ev-1',
    tur: 'tahmin',
    baslik: 'Koridor lambası',
    yonerge: 'Koridor lambası, hareket varsa (p) VEYA kapı açıksa (q) yanar. İç içe iki döngü p ve q’ya 0 ile 1’i verip lambayı tabloya yazıyor. Tahmin et: Lamba kaç durumda yanar?',
    dunya: tabloTezgahi('s9-koridor', 'Koridor lambası', ['p', 'q', 'p VEYA q']),
    hedef: { cikti: dogrulukTablosu(2, ([p, q]) => p === 1 || q === 1), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k(IKI_ANAHTAR(['VEYA', ['p', '=', 1], ['q', '=', 1]]), 's9e1b-'),
    cozum: k(IKI_ANAHTAR(['VEYA', ['p', '=', 1], ['q', '=', 1]]), 's9e1-'),
    degiskenler: ['lamba'],
    ipuclari: ['Dört durum var: (0, 0), (0, 1), (1, 0), (1, 1). Her birinde p = 1 VEYA q = 1 doğru mu?', 'Yalnız (0, 0) durumunda iki önerme de yanlış.'],
    tahmin: { metin: 'Lamba kaç durumda yanar (lamba = 1)?', birim: 'durum', cevap: yananlar, yonlendirme: 'VEYA, önermelerden en az biri doğruysa doğrudur.' },
    basari: () => 'Oldu! 4 durumun 3’ünde lamba yanıyor: p VEYA q yalnız ikisi de yanlışken yanlıştır. İç içe iki döngü 2 × 2 = 4 durumun hepsini denedi; bu bir doğruluk tablosu.',
    kazanimlar: ['MAT.9.5.2'],
  },
  {
    id: 's9-ev-2',
    tur: 'kurgu',
    baslik: 'Merdiven lambası',
    yonerge: 'Merdivenin altında ve üstünde birer anahtar var (p, q). Lamba, anahtarlardan ya biri ya öbürü açıkken yanar; ikisi birden açıksa söner. Koşulu bu "ya da"ya göre değiştir.',
    dunya: tabloTezgahi('s9-merdiven', 'Merdiven lambası', ['p', 'q', 'p ya da q']),
    hedef: { cikti: dogrulukTablosu(2, ([p, q]) => p !== q), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: ikiAnahtarKutusu(['VEYA', ['p', '=', 1], ['q', '=', 1]]),
    baslangic: 'onceki',
    cozum: k(IKI_ANAHTAR(['p', '≠', 'q']), 's9e2-'),
    degiskenler: ['lamba'],
    ipuclari: ['Tabloda (1, 1) durumunda lamba 0 olmalı; VEYA orada 1 veriyor.', 'Lamba iki anahtar farklıyken yanar: Bağlacı kaldır, koşulu p ≠ q yap. Ya da (p = 1 VE q = 0) VEYA (p = 0 VE q = 1) yaz.'],
    basari: () => 'Oldu! "Ya da" (dışlayan veya) yalnız bir önerme doğruyken doğrudur: İki anahtar farklıysa lamba yanar, p ≠ q. VEYA’dan tek farkı (1, 1) durumu.',
    kazanimlar: ['MAT.9.5.2'],
  },
  {
    id: 's9-ev-3',
    tur: 'yaz',
    baslik: 'Hiçbiri aşmadı mı?',
    yonerge: 'Yatak odasındaki CO₂ ölçümleri listede. Kod "En az biri 1000 ppm’i aştı mı?" diye soruyor. Kodu "Hiçbiri 1000’i aşmadı mı?" sorusuna çevir; temiz bu sorunun cevabı olsun.',
    dunya: co2Tezgahi('s9-co2-1', 'Bir gece', [620, 840, 910, 760, 980]),
    hedef: { degiskenler: { temiz: 1 } },
    bitkiAdi: 'bitki',
    aracKutusu: TEMIZ_KUTUSU(EN_AZ_BIRI_ASTI),
    baslangic: k(TEMIZ(EN_AZ_BIRI_ASTI), 's9e3b-'),
    cozum: k(TEMIZ(['HER', 'x', 'L', ['x', '≤', 1000]]), 's9e3-'),
    degiskenler: ['temiz', 'x'],
    ekSinamalar: [
      { dunya: co2Tezgahi('s9-co2-1b', 'Havasız bir gece', [700, 1150, 900]), hedef: { degiskenler: { temiz: 0 } } },
      { dunya: co2Tezgahi('s9-co2-1c', 'Tek ölçüm', [1020]), hedef: { degiskenler: { temiz: 0 } } },
    ],
    ipuclari: ['Hiçbiri aşmadıysa temiz 1 olmalı. Şimdiki kod bunun tersini soruyor.', 'İki yol var: Kollardaki 1 ile 0’ı yer değiştir ya da EN AZ BİR’i HER, > işaretini ≤ yap: HER x ∈ L İÇİN x ≤ 1000.'],
    basari: () => 'Oldu! "Hiçbiri aşmadı" = DEĞİL (en az biri aştı) = her ölçüm 1000 ya da altında. Niceleyicinin değilinde EN AZ BİR, HER olur; koşul da değilini alır (> yerine ≤).',
    kazanimlar: ['MAT.9.5.2'],
  },
  {
    id: 's9-ev-4',
    tur: 'hata',
    baslik: '"Hepsi aşmadı" tuzağı',
    yonerge: 'Başka bir gece. Kodu yazan "hepsi 1000’i aşmadı" diye düşünüp DEĞİL (HER x > 1000) yazmış. Ama 1150 ppm’lik bir ölçüm var ve kod temiz = 1 buluyor. Niceleyiciyi düzelt.',
    dunya: co2Tezgahi('s9-co2-2', 'Başka bir gece', [640, 720, 1150, 880, 930]),
    hedef: { degiskenler: { temiz: 0 } },
    bitkiAdi: 'bitki',
    aracKutusu: TEMIZ_KUTUSU(['DEĞİL', HEPSI_ASTI]),
    baslangic: k(TEMIZ(['DEĞİL', HEPSI_ASTI]), 's9e4b-'),
    cozum: k(TEMIZ(['DEĞİL', EN_AZ_BIRI_ASTI]), 's9e4-'),
    degiskenler: ['temiz', 'x'],
    ekSinamalar: [
      { dunya: co2Tezgahi('s9-co2-2b', 'Temiz bir gece', [600, 700, 800]), hedef: { degiskenler: { temiz: 1 } } },
      { dunya: co2Tezgahi('s9-co2-2c', 'Havasız bir gece', [1200, 1300]), hedef: { degiskenler: { temiz: 0 } } },
    ],
    ipuclari: ['Adım adım çalıştır: HER x > 1000 ilk ölçümde (640) yanlış olur, DEĞİL onu doğru yapar. Ama 1150 aşmıştı!', 'HER yazısına dokun, EN AZ BİR seç. DEĞİL (EN AZ BİR x > 1000) "hiçbiri aşmadı" demektir.'],
    basari: () => 'Buldun! DEĞİL (HER x > 1000) "hepsi aşmadı" demektir; bazı ölçümler aşmış olabilir. "Hiçbiri aşmadı" ise DEĞİL (EN AZ BİR x > 1000) ile yazılır; 1150 onu yanlış yapan örnek.',
    kazanimlar: ['MAT.9.5.2'],
  },
  {
    id: 's9-ev-5',
    tur: 'yaz',
    baslik: 'Kural ne zaman çiğnenir?',
    yonerge: 'Akıllı ev kuralı: "Yağmur yağıyorsa (p) pencere kapalıdır (q)." Kural yalnız yağmur yağarken pencere açıksa çiğnenir. p ⇒ q’nun doğruluk tablosunu yazdıran koşulu kur.',
    dunya: tabloTezgahi('s9-pencere', 'Yağmur ve pencere', ['p', 'q', 'p ⇒ q']),
    hedef: { cikti: dogrulukTablosu(2, ([p, q]) => p === 0 || q === 1), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: ikiAnahtarKutusu(['p', '=', 1], 'kural'),
    baslangic: k(IKI_ANAHTAR(['p', '=', 1], 'kural'), 's9e5b-'),
    cozum: k(IKI_ANAHTAR(['VEYA', ['p', '=', 0], ['q', '=', 1]], 'kural'), 's9e5-'),
    degiskenler: ['kural'],
    ipuclari: ['Yağmur yağmıyorsa (p = 0) kural çiğnenmez: Pencere açık da olabilir, kapalı da.', 'p ⇒ q, (DEĞİL p) VEYA q demektir. "=" işaretine dokun, "VEYA ile koşul ekle" seç: p = 0 VEYA q = 1.'],
    soru: {
      metin: 'Karşıtı q ⇒ p ile p ⇒ q kaç durumda farklı değer alır?',
      birim: 'durum',
      cevap: () => 2,
      sonrasi: '(0, 1) ve (1, 0) durumlarında. Bir önerme ile karşıtı aynı şeyi söylemez: "Pencere kapalıysa yağmur yağıyordur" yanlış olabilir.',
      yonlendirme: 'q ⇒ p yalnız q = 1 ve p = 0 iken yanlıştır.',
    },
    basari: () => 'Oldu! p ⇒ q yalnız (1, 0) durumunda yanlış: Yağmur yağıyor ama pencere açık. p yanlışken koşullu önerme doğrudur; kural çiğnenmiş olmaz.',
    kazanimlar: ['MAT.9.5.2'],
  },
  {
    id: 's9-ev-6',
    tur: 'kurgu',
    zorlu: true,
    baslik: 'Üç anahtar',
    yonerge: 'Uzun koridorda üç anahtar var (p, q, r); hangisine basılsa lamba durum değiştirir. Lamba, tek sayıda anahtar açıkken yanar. Üçüncü döngüyü ekleyip 8 durumluk tabloyu yazdır.',
    dunya: tabloTezgahi('s9-uc-anahtar', 'Üç anahtar', ['p', 'q', 'r', 'lamba']),
    hedef: { cikti: dogrulukTablosu(3, ([p, q, r]) => (p + q + r) % 2 === 1), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [
      HER('p', 0, 1),
      HER('q', 0, 1),
      HER('r', 0, 1),
      ATA('s', [['p', '+', 'q'], '+', 'r']),
      EGER(['p', '≠', 'q'], true),
      EGER([['s', 'mod', 2], '=', 1], true),
      ATA('lamba', 1),
      ATA('lamba', 0),
      YAZDIR('p', 'q', 'lamba'),
      YAZDIR('p', 'q', 'r', 'lamba'),
    ],
    baslangic: k(IKI_ANAHTAR(['p', '≠', 'q']), 's9e6b-'),
    cozum: k(UC_ANAHTAR, 's9e6-'),
    degiskenler: ['lamba', 's'],
    ipuclari: ['Önce iç döngünün içine HER r İÇİN 0 ≤ r ≤ 1 ekle; YAZDIR dört değer (p, q, r, lamba) yazsın.', 'Kaç anahtar açık? s ← p + q + r. s tekse lamba yanar: EĞER s mod 2 = 1.'],
    basari: () => 'Oldu! 2 × 2 × 2 = 8 durum; lamba 1 ya da 3 anahtar açıkken yanıyor. "p ya da q ya da r", ancak tek sayıda önerme doğruyken doğrudur.',
    kazanimlar: ['MAT.9.5.2'],
  },
];

const EV_UNITESI: Unite = {
  ...ORTAK,
  id: 's9-ev',
  no: 4,
  ad: 'Akıllı ev mantığı',
  tema: 'Tezgâh: doğruluk tablosu',
  yeniKavram: 'Doğruluk tablosunu iç içe döngüyle üretmek; "ya da" (dışlayan veya), koşullu önerme (⇒) ve karşıtı; "hiçbiri" niceleyicisi',
  oncedenBilinen: 'VE, VEYA, DEĞİL; HER ve EN AZ BİR (Bağlaçlar ve niceleyiciler ünitesi)',
  kalip: 'dogruluk-tablosu',
  kazanimlar: ['MAT.9.5.2'],
  sure: '2 ders saati',
  uygunluk: 'Doğruluk tablosu çıktıda değer tablosu olarak çizilir; yanlış sütun işaretlenir. Niceleyicinin örneği ya da karşı örneği tezgâhta halkayla gösterilir.',
  gorevler: tahminKutulari(EV_GOREVLERI),
  fissiz: {
    ad: 'Anahtar ve lamba',
    amac: 'Bağlaçların doğruluk tablosunu iki "anahtar" öğrenciyle kurmak; "ya da", "ise" ve "hiçbiri" sözcüklerinin mantıktaki anlamını tartışmak.',
    sure: '15 dakika',
    roller: ['İki öğrenci anahtardır: Kartlarının 1 (açık) ya da 0 (kapalı) yüzünü gösterir.', 'Bir öğrenci lambadır: Kurala göre ayağa kalkar (1) ya da oturur (0); sınıf tabloyu tahtaya yazar.'],
    adimlar: [
      'Anahtarlar dört durumu sırayla gösterir: (0, 0), (0, 1), (1, 0), (1, 1).',
      'Kural "p VEYA q" okunur; lamba her durumda kalkar ya da oturur. Sınıf tabloyu yazar.',
      'Kural "ya p ya q" olur: (1, 1) durumunda ne değişti?',
      'Beş ölçüm kartı (ppm) dağıtılır: "Hiçbiri 1000’i aşmadı" ile "hepsi 1000’i aşmadı" cümleleri tartışılır.',
      '"Yağmur yağıyorsa pencere kapalıdır" kuralı için sınıf, kuralın çiğnendiği tek durumu bulur.',
    ],
    hazirlik: 'İki yüzü 1 ve 0 yazılı iki anahtar kartı; beş ölçüm kartı (ppm); VE, VEYA, DEĞİL kartları.',
    kartlar: [
      { komut: 'HER … İÇİN', aciklama: 'p için 0 ve 1; her p için q’ya 0 ve 1.', adet: 2 },
      { komut: 'EĞER', aciklama: 'Koşul doğruysa lamba ← 1.', adet: 1 },
      { komut: 'DEĞİLSE', aciklama: 'Koşul yanlışsa lamba ← 0.', adet: 1 },
      { komut: 'VEYA', aciklama: 'En az biri doğru.', adet: 1 },
      { komut: 'DEĞİL', aciklama: 'Doğruluk değerini değiştir.', adet: 1 },
      { komut: 'YAZDIR', aciklama: 'p, q ve lambayı tabloya yaz.', adet: 1 },
    ],
  },
  ogretmenNotu: {
    hedef: 'Öğrenci bağlaçları algoritmanın içinde çözümler: iç içe döngülerle doğruluk tablosu üretir, VEYA ile "ya da"yı (dışlayan veya) ayırır, "hiçbiri" niceleyicisini DEĞİL ve EN AZ BİR ile yazar ve "hepsi değil" ile karıştırmaz, koşullu önermeyi (DEĞİL p) VEYA q ile kurar ve karşıtıyla karşılaştırır.',
    dersler: [
      { baslik: '1. ders', metin: 'Fişsiz "Anahtar ve lamba"nın ilk üç adımı (15 dk), ardından 1–2. görevler: koridor lambası (tahmin), merdiven lambası ("ya da").' },
      { baslik: '2. ders', metin: 'Fişsiz etkinliğin son iki adımı; 3. görev hiçbiri, 4. görev (hatayı bul) "hepsi aşmadı" tuzağı, 5. görev koşullu önerme ve karşıtı, 6. görev (zorlu) üç anahtar.' },
    ],
    yanilgilar: [
      { ad: 'VEYA’yı "ya … ya …" sanmak', metin: 'Günlük dilde "ya … ya …" çoğu zaman ikisinden yalnız biri demektir; mantıktaki VEYA ikisi birden doğruyken de doğrudur. 2. görev bu farkı (1, 1) durumunda gösterir.' },
      { ad: '"Hepsi değil" ile "hiçbiri"ni karıştırmak', metin: '"Ölçümlerin hepsi 1000’i aşmadı" iki anlama gelebilir. DEĞİL (HER x > 1000) bazı ölçümlerin aşmasına izin verir. 4. görev bunu hedefler.' },
      { ad: 'p yanlışken p ⇒ q’yu yanlış sanmak', metin: 'Yağmur yokken kural çiğnenmiş olmaz; önerme doğrudur. Öğrenciler (0, 0) ve (0, 1) durumlarına çoğu zaman 0 yazar.' },
      { ad: 'Koşullu önermeyi karşıtıyla karıştırmak', metin: '"Yağmur yağıyorsa pencere kapalıdır" ile "Pencere kapalıysa yağmur yağıyordur" aynı sanılır. 5. görevin sorusu iki önermenin iki durumda ayrıldığını gösterir.' },
    ],
    sorular: ['p VEYA q ile "ya p ya q" hangi durumda ayrılır?', '"Hiçbir ölçüm 1000’i aşmadı" önermesinin değili nedir?', 'p ⇒ q’nun değilini DEĞİL kullanmadan yaz.', 'Dört anahtarlı koridorda tabloda kaç durum olur? Lamba kaçında yanar?'],
    celdiriciler: '3. görevde iki çözüm vardır: kollardaki 1 ile 0’ı yer değiştirmek ya da HER x ∈ L İÇİN x ≤ 1000 yazmak. 6. görevin kutusunda iki anahtarlı p ≠ q koşulu ve üç öğeli YAZDIR da durur.',
  },
};

// --- Üçgen kur (MAT.9.5.3): üçgen eşitsizliği, üçüncü kenarın aralığı, dik üçgen, tekrarsız sayma ---

const kenarTezgahi = (id: string, ad: string, degiskenler: Record<string, number>, t: TezgahTanimi = {}) => tezgah(id, ad, t, { degiskenler });
/** Üçgen eşitsizliği: a + b > c VE a + c > b VE b + c > a */
const UCGEN_KOSULU: KosulKisa = ['VE', ['VE', [['a', '+', 'b'], '>', 'c'], [['a', '+', 'c'], '>', 'b']], [['b', '+', 'c'], '>', 'a']];
const UCGEN_MI = (kosul: KosulKisa): KisaBlok[] => [['eger', kosul, [['ata', 'ucgen', 1]], [['ata', 'ucgen', 0]]]];
/** Pisagor: a × a + b × b = c × c */
const DIK: KosulKisa = [[['a', '×', 'a'], '+', ['b', '×', 'b']], '=', ['c', '×', 'c']];
/** a × a + b × b = kare (kare ← c × c döngülerden önce bir kez hesaplanır) */
const DIK_KARE: KosulKisa = [[['a', '×', 'a'], '+', ['b', '×', 'b']], '=', 'kare'];
/** c hipotenüs VEYA b hipotenüs */
const DIK_IKI_DURUM: KosulKisa = ['VEYA', DIK, [[['a', '×', 'a'], '+', ['c', '×', 'c']], '=', ['b', '×', 'b']]];
const ucgenMi = (a: number, b: number, c: number) => a + b > c && a + c > b && b + c > a;
/** Üçüncü kenarın adayları: 1–20 cm */
const ADAYLAR = Array.from({ length: 20 }, (_, i) => i + 1);
export const ucuncuKenarlar = (a: number, b: number): number[] => ADAYLAR.filter((c) => ucgenMi(a, b, c));
export const dikUcuncuKenarlar = (a: number, b: number): number[] => ADAYLAR.filter((c) => a * a + b * b === c * c || a * a + c * c === b * b);
/** Çevresi verilen, kenarları tam sayı üçgenler (a ≤ b ≤ c) */
export function cevreUcgenleri(cevre: number): number[][] {
  const l: number[][] = [];
  for (let a = 1; a <= cevre; a++) {
    for (let b = a; b <= cevre; b++) {
      const c = cevre - a - b;
      if (b <= c && a + b > c) l.push([a, b, c]);
    }
  }
  return l;
}
/** Hipotenüsü c olan, dik kenarları tam sayı dik üçgenler (a < b) */
export function hipotenusUcgenleri(c: number): [number, number][] {
  const l: [number, number][] = [];
  for (let a = 1; a <= c; a++) for (let b = a; b <= c; b++) if (a * a + b * b === c * c) l.push([a, b]);
  return l;
}
const ucluler = (l: number[][]): string[] => l.map((x) => `(${x.join(', ')})`);
/** HER a İÇİN 1 ≤ a ≤ cevre, HER b İÇİN a ≤ b ≤ cevre − a (c eksi olmasın): c ← cevre − a − b */
const CEVRE = (ic: KisaBlok[]): KisaBlok[] => [['her', 'a', 1, 'cevre', [['her', 'b', 'a', ['cevre', '-', 'a'], [['ata', 'c', [['cevre', '-', 'a'], '-', 'b']], ...ic]]]]];
const hipotenusTezgahi = (id: string, c: number) => kenarTezgahi(id, `Hipotenüs ${c} cm`, { c }, { adimSiniri: 1400 });

const UCGEN_GOREVLERI: Gorev[] = [
  {
    id: 's9-ucgen-1',
    tur: 'tahmin',
    baslik: 'Üçgen olur mu?',
    yonerge: 'Üç çubuk: 3, 4 ve 8 cm. Üçgen eşitsizliği: Her iki kenarın toplamı üçüncü kenardan büyük olmalı. Kod üç koşulu VE ile bağlıyor. Tahmin et: Program bitince ucgen kaç olur?',
    dunya: kenarTezgahi('s9-cubuk-3-4-8', '3, 4 ve 8 cm', { a: 3, b: 4, c: 8 }),
    hedef: { degiskenler: { ucgen: 0 } },
    bitkiAdi: 'bitki',
    aracKutusu: [],
    baslangic: k(UCGEN_MI(UCGEN_KOSULU), 's9u1b-'),
    cozum: k(UCGEN_MI(UCGEN_KOSULU), 's9u1-'),
    degiskenler: ['ucgen'],
    ipuclari: ['İlk koşul: 3 + 4 > 8 mi? 7 > 8 yanlış.', 'VE’de tek bir koşul yanlışsa sonuç yanlıştır; kod sağdaki koşullara bakmaz.'],
    tahmin: { metin: 'Program bitince ucgen kaç olur? (1: üçgen olur, 0: olmaz)', birim: '', cevap: (iz) => sonDeger(iz, 'ucgen'), yonlendirme: '3 + 4 > 8 doğru mu?' },
    basari: () => 'Oldu! 3 + 4 = 7 < 8: Kısa iki çubuk uç uca eklense de 8 cm’ye yetmez. VE’de tek yanlış koşul yeter; kod sağdaki koşullara bakmadı bile.',
    kazanimlar: ['MAT.9.5.3'],
  },
  {
    id: 's9-ucgen-2',
    tur: 'hata',
    baslik: 'Tek koşul yetmez',
    yonerge: 'Bu kod yalnız a + b > c koşuluna bakıyor ve 9, 3 ve 4 cm’lik çubuklara "üçgen olur" diyor; oysa 3 + 4 < 9. Eksik koşulları VE ile ekle.',
    dunya: kenarTezgahi('s9-cubuk-9-3-4', '9, 3 ve 4 cm', { a: 9, b: 3, c: 4 }),
    hedef: { degiskenler: { ucgen: 0 } },
    bitkiAdi: 'bitki',
    aracKutusu: [EGER([['a', '+', 'b'], '>', 'c'], true), ATA('ucgen', 1), ATA('ucgen', 0)],
    baslangic: k(UCGEN_MI([['a', '+', 'b'], '>', 'c']), 's9u2b-'),
    cozum: k(UCGEN_MI(UCGEN_KOSULU), 's9u2-'),
    degiskenler: ['ucgen'],
    ekSinamalar: [
      { dunya: kenarTezgahi('s9-cubuk-3-9-4', '3, 9 ve 4 cm', { a: 3, b: 9, c: 4 }), hedef: { degiskenler: { ucgen: 0 } } },
      { dunya: kenarTezgahi('s9-cubuk-5-6-7', '5, 6 ve 7 cm', { a: 5, b: 6, c: 7 }), hedef: { degiskenler: { ucgen: 1 } } },
      { dunya: kenarTezgahi('s9-cubuk-2-3-5', '2, 3 ve 5 cm', { a: 2, b: 3, c: 5 }), hedef: { degiskenler: { ucgen: 0 } } },
    ],
    ipuclari: ['Kod 9 + 3 > 4’e bakıyor; ama en uzun çubuk 9. 3 + 4 > 9 mu?', '">" işaretine dokun, "VE ile koşul ekle" seç ve yeni koşulu b + c > a yap. Aynı yolla a + c > b’yi de ekle.'],
    basari: () => 'Buldun! a + b > c tek başına ancak c en uzun kenarsa yeter. Kenarların sırasını bilmeyen kod üç koşula da bakmalı: 3 + 4 > 9 yanlış.',
    kazanimlar: ['MAT.9.5.3'],
  },
  {
    id: 's9-ucgen-3',
    tur: 'yaz',
    baslik: 'Üçüncü kenar',
    yonerge: 'İki çubuk 5 ve 8 cm. Üçüncü çubuk 1 ile 20 cm arasında bir tam sayı. Kod hepsini yazdırıyor; yalnız üçgen kuranları yazdırsın. Üçgen koşulunu döngünün içine koy.',
    dunya: kenarTezgahi('s9-ucuncu-5-8', '5 ve 8 cm', { a: 5, b: 8 }),
    hedef: { cikti: sayiOgeleri(ucuncuKenarlar(5, 8)), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [HER('c', 1, 20), EGER(UCGEN_KOSULU), YAZDIR('c')],
    baslangic: k([['her', 'c', 1, 20, [['yaz', ['c']]]]], 's9u3b-'),
    cozum: k([['her', 'c', 1, 20, [['eger', UCGEN_KOSULU, [['yaz', ['c']]]]]]], 's9u3-'),
    ekSinamalar: [
      { dunya: kenarTezgahi('s9-ucuncu-7-3', '7 ve 3 cm', { a: 7, b: 3 }), hedef: { cikti: sayiOgeleri(ucuncuKenarlar(7, 3)), ciktiGizli: true } },
      { dunya: kenarTezgahi('s9-ucuncu-6-6', '6 ve 6 cm', { a: 6, b: 6 }), hedef: { cikti: sayiOgeleri(ucuncuKenarlar(6, 6)), ciktiGizli: true } },
    ],
    ipuclari: ['c = 3 için: 5 + 3 > 8 mi? 8 > 8 yanlış.', 'Üçgen koşullu EĞER bloğunu döngünün içine koy; YAZDIR c’yi EĞER’in içine taşı.'],
    soru: { metin: 'Çubuklar 7 ve 3 cm olsaydı üçüncü kenar kaç farklı tam sayı olabilirdi?', birim: '', cevap: () => ucuncuKenarlar(7, 3).length, sonrasi: '4 < c < 10: c = 5, 6, 7, 8 ya da 9.', yonlendirme: '|7 − 3| < c < 7 + 3' },
    basari: (iz) => `Oldu! c = 4, 5, …, 12: ${cikti(iz).length} değer. 8 − 5 < c < 8 + 5, yani |a − b| < c < a + b: Üç koşul bir aralık verdi.`,
    kazanimlar: ['MAT.9.5.3'],
  },
  {
    id: 's9-ucgen-4',
    tur: 'kurgu',
    baslik: 'Dik üçgen',
    yonerge: 'Şimdi üçgen dik açılı olsun; kenarlar 5 ve 13 cm. Pisagor: Dik kenarların kareleri toplamı hipotenüsün karesine eşit. Hipotenüs c de olabilir, 13 de: İki durumu VEYA ile bağla.',
    dunya: kenarTezgahi('s9-dik-5-13', '5 ve 13 cm', { a: 5, b: 13 }),
    hedef: { cikti: sayiOgeleri(dikUcuncuKenarlar(5, 13)), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [HER('c', 1, 20), EGER(UCGEN_KOSULU), EGER(DIK), YAZDIR('c')],
    baslangic: 'onceki',
    cozum: k([['her', 'c', 1, 20, [['eger', DIK_IKI_DURUM, [['yaz', ['c']]]]]]], 's9u4-'),
    ekSinamalar: [
      { dunya: kenarTezgahi('s9-dik-6-8', '6 ve 8 cm', { a: 6, b: 8 }), hedef: { cikti: sayiOgeleri(dikUcuncuKenarlar(6, 8)), ciktiGizli: true } },
      { dunya: kenarTezgahi('s9-dik-3-5', '3 ve 5 cm', { a: 3, b: 5 }), hedef: { cikti: sayiOgeleri(dikUcuncuKenarlar(3, 5)), ciktiGizli: true } },
      { dunya: kenarTezgahi('s9-dik-8-17', '8 ve 17 cm', { a: 8, b: 17 }), hedef: { cikti: sayiOgeleri(dikUcuncuKenarlar(8, 17)), ciktiGizli: true } },
    ],
    ipuclari: ['Önce c’yi hipotenüs say: 5² + 13² = c². 1 ile 20 arasında böyle bir c var mı?', '13 hipotenüs olabilir: a × a + c × c = b × b. "=" menüsünden "VEYA ile koşul ekle" seç; yeni koşulda b ile c’nin yerini değiştir.'],
    basari: () => 'Oldu! 5² + 12² = 25 + 144 = 169 = 13²: c = 12. 5² + 13² = 194 bir tam sayının karesi değil. Üçgen olmak için koşulların hepsi (VE), dik olmak için biri (VEYA) yeter.',
    kazanimlar: ['MAT.9.5.3'],
  },
  {
    id: 's9-ucgen-5',
    tur: 'yaz',
    baslik: 'Çevresi 12 cm',
    yonerge: 'Çevresi 12 cm, kenarları tam sayı olan üçgenleri bul. Kod a ≤ b olan bütün (a, b, c) üçlülerini yazdırıyor; c = 12 − a − b. Yalnız üçgenleri, her birini bir kez yazdır.',
    dunya: kenarTezgahi('s9-cevre-12', 'Çevre 12 cm', { cevre: 12 }),
    hedef: { cikti: ucluler(cevreUcgenleri(12)), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [HER('a', 1, 'cevre'), HER('b', 'a', ['cevre', '-', 'a']), ATA('c', [['cevre', '-', 'a'], '-', 'b']), EGER(['b', '≤', 'c']), EGER([['a', '+', 'b'], '>', 'c']), YAZDIR('a', 'b', 'c')],
    baslangic: k(CEVRE([['yaz', ['a', 'b', 'c']]]), 's9u5b-'),
    cozum: k(CEVRE([['eger', ['VE', ['b', '≤', 'c'], [['a', '+', 'b'], '>', 'c']], [['yaz', ['a', 'b', 'c']]]]]), 's9u5-'),
    degiskenler: ['c'],
    ekSinamalar: [
      { dunya: kenarTezgahi('s9-cevre-9', 'Çevre 9 cm', { cevre: 9 }), hedef: { cikti: ucluler(cevreUcgenleri(9)), ciktiGizli: true } },
      { dunya: kenarTezgahi('s9-cevre-7', 'Çevre 7 cm', { cevre: 7 }), hedef: { cikti: ucluler(cevreUcgenleri(7)), ciktiGizli: true } },
    ],
    ipuclari: ['Kod (1, 1, 10) gibi üçgen olmayanları ve (3, 5, 4) gibi tekrar edenleri de yazıyor. İki koşul gerekli.', 'b ≤ c (sıra korunsun) VE a + b > c: c en uzun kenar olduğu için tek eşitsizlik yeter. İki EĞER’i iç içe koymak da VE demektir.'],
    soru: { metin: 'Bu üçgenlerden kaçı dik üçgendir?', birim: '', cevap: () => cevreUcgenleri(12).filter(([a, b, c]) => a * a + b * b === c * c).length, sonrasi: '3² + 4² = 5²: Yalnız (3, 4, 5) dik üçgen.' },
    basari: (iz) => `Oldu! Çevresi 12 cm olan ${cikti(iz).length} üçgen: (2, 5, 5), (3, 4, 5) ve (4, 4, 4). a ≤ b ≤ c sırası her üçgeni bir kez yazdırdı; c en uzun olduğu için a + b > c yetti.`,
    kazanimlar: ['MAT.9.5.3'],
  },
  {
    id: 's9-ucgen-6',
    tur: 'yaz',
    zorlu: true,
    baslik: 'Hipotenüs 25 cm',
    yonerge: 'Hipotenüsü 25 cm, dik kenarları tam sayı olan dik üçgenleri bul: a² + b² = c². Her üçgeni bir kez, kısa kenar önce yazdır. İç içe iki döngü kur.',
    dunya: hipotenusTezgahi('s9-hipotenus-25', 25),
    hedef: { cikti: ikililer(hipotenusUcgenleri(25)), ciktiGizli: true },
    bitkiAdi: 'bitki',
    aracKutusu: [ATA('kare', ['c', '×', 'c']), HER('a', 1, 'c'), HER('b', 1, 'c'), EGER(DIK_KARE), YAZDIR('a', 'b')],
    baslangic: 'bos',
    cozum: k([['ata', 'kare', ['c', '×', 'c']], ['her', 'a', 1, 'c', [['her', 'b', 'a', 'c', [['eger', DIK_KARE, [['yaz', ['a', 'b']]]]]]]]], 's9u6-'),
    degiskenler: ['kare'],
    ekSinamalar: [
      { dunya: hipotenusTezgahi('s9-hipotenus-13', 13), hedef: { cikti: ikililer(hipotenusUcgenleri(13)), ciktiGizli: true } },
      { dunya: hipotenusTezgahi('s9-hipotenus-10', 10), hedef: { cikti: ikililer(hipotenusUcgenleri(10)), ciktiGizli: true } },
    ],
    ipuclari: ['Önce kare ← c × c. Sonra dış döngü a’yı, iç döngü b’yi 1’den c’ye kadar denesin. Kaç sonuç çıkıyor?', '(24, 7) ile (7, 24) aynı üçgen. İç döngüyü a’dan başlat: HER b İÇİN a ≤ b ≤ c.'],
    basari: () => 'Oldu! 7² + 24² = 49 + 576 = 625 = 25² ve 15² + 20² = 225 + 400 = 625. (15, 20, 25), (3, 4, 5) üçgeninin 5 katıdır.',
    kazanimlar: ['MAT.9.5.3'],
  },
];

const UCGEN_UNITESI: Unite = {
  ...ORTAK,
  id: 's9-ucgen',
  no: 6,
  ad: 'Üçgen kur',
  tema: 'Tezgâh: çubuklar ve üçgenler',
  yeniKavram: 'Bağlaçları geometriye aktarmak: üçgen eşitsizliği (VE), üçüncü kenarın aralığı, dik üçgen (VEYA), tekrarsız sayma',
  oncedenBilinen: 'Bağlaçlar ve niceleyiciler (3. ünite); üçgen eşitsizliği ve Pisagor bağıntısı',
  kalip: 'kurali-kodla',
  kazanimlar: ['MAT.9.5.3'],
  sure: '2 ders saati',
  uygunluk: 'Kenarlar değişkenle verilir; kod başka kenar uzunluklarıyla da sınanır (gizli tezgâhlar). Çıktı şeridi bulunan kenarları ya da üçlüleri gösterir.',
  gorevler: tahminKutulari(UCGEN_GOREVLERI),
  fissiz: {
    ad: 'Çubuklarla üçgen',
    amac: 'Üçgen eşitsizliğini kâğıt şeritlerle denemek, kuralı VE ile koşula çevirmek ve dik üçgende VEYA’yı görmek.',
    sure: '15 dakika',
    roller: ['Gruplar 2, 3, 4, 5, 7, 8 ve 9 cm’lik kâğıt şeritlerle üçgen kurmayı dener.', 'Bir öğrenci kuralı okur; gruplar her denemede üç koşulu tek tek denetler.'],
    adimlar: [
      'Gruplar 3, 4 ve 8 cm’lik şeritlerle üçgen kurmayı dener: Uçlar buluşuyor mu?',
      'Sınıf "Her iki kenarın toplamı üçüncüden büyük" kuralını üç koşul ve VE ile tahtaya yazar.',
      '9, 3 ve 4 cm için yalnız a + b > c’ye bakılır: Neden yetmez? Hangi kenar en uzun?',
      '5 ve 8 cm’lik şeritlere üçüncü şerit aranır: En kısa ve en uzun hangisi olabilir?',
      '3, 4 ve 5 cm’lik şeritlerle kurulan üçgenin açısı gönyeyle denetlenir; 3² + 4² = 5² tartışılır.',
    ],
    hazirlik: 'Kâğıt şeritler (2, 3, 4, 5, 7, 8 ve 9 cm), gönye; VE, VEYA kartları.',
    kartlar: [
      { komut: 'HER … İÇİN', aciklama: 'Üçüncü kenarın her değeri için içteki kartları uygula.', adet: 1 },
      { komut: 'EĞER', aciklama: 'Koşul doğruysa içteki kartı uygula.', adet: 1 },
      { komut: 'VE', aciklama: 'Bütün koşullar doğru.', adet: 2 },
      { komut: 'VEYA', aciklama: 'En az bir koşul doğru.', adet: 1 },
      { komut: 'YAZDIR', aciklama: 'Üçgen kuran kenarı yaz.', adet: 1 },
    ],
  },
  ogretmenNotu: {
    hedef: 'Öğrenci bağlaç deneyimini geometri problemlerine yansıtır: üçgen eşitsizliğini üç koşul ve VE ile yazar, tek koşulun ne zaman yettiğini sorgular, üçüncü kenarın aralığını (|a − b| < c < a + b) algoritmayla bulur, dik üçgende iki durumu VEYA ile bağlar, çevresi verilen üçgenleri tekrarsız bulur, Pisagor üçlülerini arar.',
    dersler: [
      { baslik: '1. ders', metin: 'Fişsiz "Çubuklarla üçgen"in ilk üç adımı (15 dk), ardından 1–3. görevler: üçgen olur mu (tahmin), tek koşul yetmez (hatayı bul), üçüncü kenar.' },
      { baslik: '2. ders', metin: 'Fişsiz etkinliğin son iki adımı; 4. görev dik üçgen (VEYA), 5. görev çevresi 12 cm olan üçgenler, 6. görev (zorlu) hipotenüsü 25 cm olan dik üçgenler.' },
    ],
    yanilgilar: [
      { ad: 'Hangi kenarın en uzun olduğunu varsaymak', metin: 'a + b > c’ye bakıp yetinmek; c en uzun kenar değilse yanlış sonuç verir. 2. görev bunu hedefler: 9, 3 ve 4 cm bir karşı örnektir.' },
      { ad: 'Eşitliği üçgen saymak', metin: '3 + 5 = 8 iken 3, 5 ve 8 cm’lik çubuklar uç uca düz bir çizgi olur; üçgen kurmaz. Koşul > ile yazılır, ≥ ile değil (3. görevde c = 3 ve c = 13).' },
      { ad: 'Hipotenüsü hep c sanmak', metin: 'Pisagor bağıntısını ezber harflerle (a² + b² = c²) kullanmak. 4. görevde 13 cm’lik kenar hipotenüstür; iki durum VEYA ile bağlanır.' },
      { ad: 'Aynı üçgeni birden çok kez saymak', metin: '(3, 4, 5) ile (3, 5, 4) aynı üçgendir. 5. ve 6. görevde a ≤ b ≤ c sırası her üçgeni bir kez yazdırır.' },
    ],
    sorular: [
      'Kenarlar küçükten büyüğe sıralıysa üç koşuldan hangisi yeter? Neden?',
      'İki kenarı 5 ve 8 cm olan üçgenin çevresi hangi aralıkta olabilir?',
      'Çevresi 12 cm olan üç üçgenden hangisinin alanı en büyüktür? Önce tahmin et, sonra hesapla.',
      'Hipotenüsü 25 cm olan iki dik üçgen var. 5 ve 25 arasındaki bağı tartış.',
    ],
    celdiriciler: '4. görevin kutusunda üçgen koşullu EĞER de durur; dik üçgen için yeni koşul gerekir. 5. görevde iki ayrı EĞER vardır: İç içe koymak da VE ile bağlamak da doğrudur. 6. görevde iç döngü 1’den başlar; öğrenci onu a’dan başlatır ya da a < b koşulunu ekler. c² döngülerden önce bir kez hesaplanır (kare ← c × c).',
  },
};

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
    yeniKavram: 'Algoritmayı izleme tablosuyla yürütmek; döngünün bitişi ve doğruluğu (basamaklar, bölenler, Öklid)',
    oncedenBilinen: 'Değişken, sayaç ve toplayıcı (6. sınıf), ortak bölen ve bölünebilme (6. sınıf)',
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
        { baslik: '1. ders', metin: 'Fişsiz "İnsan izleme tablosu" (15 dk), ardından 1–2. görevler: basamak toplamı, basamak sayısı. 3. görev (hatayı bul): durmayan döngü.' },
        { baslik: '2. ders', metin: '4. görevde bölen sayacı; 91’in asal olmadığı karşı örnek bölenlerle görülür. 5. görev zenginleştirmedir: Öklid algoritmasının sonucunu tahmin etme.' },
      ],
      yanilgilar: [
        { ad: 'Döngü koşulunu "eşit olunca dur" sanmak', metin: '"a = 0 olana kadar" yalnız bazı girdilerde durur. 3. görev bunu hedefler: 47’de hiç durmaz, 30’da durur.' },
        { ad: 'Değişkenin eski değerini kaybetmek', metin: 'Öklid’de a ← b yapmadan önce kalanı ayrı bir değişkende tutmamak. Algoritmada k bu yüzden vardır.' },
        { ad: 'Örnekle doğrulamayı kanıt sanmak', metin: 'Bir girdide doğru çalışan kodu her girdide doğru sanmak. Gizli tezgâhlar kodu başka girdilerle sınar.' },
      ],
      sorular: ['Öklid algoritması neden her zaman durur?', 'Basamak toplamı ile basamak sayısı algoritmaları neyle ayrılır?', '"a = 0 olana kadar" hangi girdilerde durur?', 'Bölen sayısı algoritmasını daha az turla nasıl yazarsın?'],
      celdiriciler: '3. görevin kutusunda iki döngü şablonu vardır: "a = 0" ve "a < b". 2. görevin kutusunda toplayıcı da durur; sayaç ile toplayıcıyı öğrenci ayırt eder.',
    },
  },
  GEZI_UNITESI,
  {
    ...ORTAK,
    id: 's9-baglac',
    no: 3,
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
  EV_UNITESI,
  {
    ...ORTAK,
    id: 's9-yansit',
    no: 5,
    ad: 'Mantığı yansıt',
    tema: 'Tezgâh: izleme tablosu',
    yeniKavram: 'Bağlaç ve niceleyicileri başka matematik problemlerine aktarmak: takvim kuralı, birleşim–kesişim, bölünebilme, karşı örnek',
    oncedenBilinen: 'Bağlaçlar ve niceleyiciler (3. ünite), bölünebilme kuralları',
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
  UCGEN_UNITESI,
];
