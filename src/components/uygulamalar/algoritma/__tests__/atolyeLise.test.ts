/**
 * Lise Atölye projeleri (hazırlık, 9, 10; TEGM, Aralık 2026: "örnek etkinlikleri çeşitlendirip artır") ve atölye
 * ekranının tezgâh desteği: dünya başına hedef, sahne çipleri, sözde kod + Python, iletide tezgâhın verisi.
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ATOLYELER_LISE } from '../atolyeLise';
import { ATOLYELER, sinifAtolyeleri } from '../atolyeler';
import { UNITELER } from '../mufredat';
import { AtolyeEkrani, atolyeyiSina, tezgahOzeti } from '../AtolyeEkrani';
import { calistir, izOzeti } from '../yorumlayici';
import { sina, sinaAyri, sonucIletisi } from '../degerlendirme';
import { sinamaMetni, olcutMetinleri, calismaBasariMetni } from '../atolyeMetinleri';
import { ALFABE, harfSirasi, type Hedef } from '../dunya';
import { blokSayisi, programKur, type KisaBlok, type Program } from '../program';
import { pythonKodu } from '../python';
import { atolyeGuncelle, bosKayit } from '../kayit';
import { HAZIRLIK, atolyeHedefi, atolyeHedefleri, kodGorunumleri, liseMi, sinifAdi, tezgahAtolyesiMi, type Atolye } from '../gorev';

const atolye = (id: string): Atolye => {
  const a = ATOLYELER_LISE.find((x) => x.id === id);
  if (!a) throw new Error(id);
  return a;
};
const p = (l: KisaBlok[]) => programKur(l, 'deneme-');
/** Kodun her dünyadaki sonucu (dünya sırasıyla) */
const sonuclar = (a: Atolye, kod: Program) => a.dunyalar.map((d, i) => calistir(kod, d, atolyeHedefi(a, i)));
const yildiz = (a: Atolye, kod: Program) => atolyeyiSina(a, [kod]).yildiz;
const yazi = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');

/** Bir dünyanın hedefini ezbere yazan kod: değişkenlere beklenen değerler, çıktıya beklenen öğeler */
function ezberKod(h: Hedef): Program {
  const l: KisaBlok[] = Object.entries(h.degiskenler ?? {}).map(([ad, v]) => ['ata', ad, v] as KisaBlok);
  const sayi = (s: string) => Number(s.replace('−', '-').replace(',', '.'));
  for (const o of h.cikti ?? []) {
    if (o.startsWith('(')) l.push(['yaz', o.slice(1, -1).split(', ').map(sayi)]);
    else if (o.length === 1 && ALFABE.includes(o)) l.push(['yaz', [['HARF', harfSirasi(o)]]]);
    else l.push(['yaz', [sayi(o)]]);
  }
  return p(l);
}

describe('lise atölyeleri: yapı', () => {
  it('hazırlık, 9 ve 10. sınıfa üçer proje; kimlikler, sınıflar ve kazanımlar', () => {
    expect(ATOLYELER_LISE.map((a) => a.id)).toEqual([
      'ah-oruntu-surdur',
      'ah-sifre-kirici',
      'ah-sifre-makinesi',
      'a9-asal-suzgec',
      'a9-fidan-takvimi',
      'a9-onerme-sinayici',
      'a10-bayrak-tasarimi',
      'a10-otopark-ucreti',
      'a10-kahvalti-tabagi',
    ]);
    for (const s of [HAZIRLIK, 9, 10]) expect(sinifAtolyeleri(s).map((a) => a.sinif), sinifAdi(s)).toEqual([s, s, s]);
    // ATOLYELER'in sonunda, sınıf sırasıyla
    expect(ATOLYELER.slice(-9)).toEqual(ATOLYELER_LISE);
    // Projeler ünitelerin ve görevlerin adını taşımaz (görevin tekrarı değil, ayrı bir proje)
    const basliklar = new Set(UNITELER.filter((u) => liseMi(u.sinif)).flatMap((u) => [u.ad, ...u.gorevler.map((g) => g.baslik)]));
    for (const a of ATOLYELER_LISE) expect(basliklar.has(a.ad), a.ad).toBe(false);
    // Lisenin sekiz algoritma çıktısının hepsi en az bir atölyede
    const kodlar = new Set(ATOLYELER_LISE.flatMap((a) => a.kazanimlar));
    for (const kod of ['MAT.H.3.1', 'MAT.H.3.2', 'MAT.H.3.3', 'MAT.9.5.1', 'MAT.9.5.2', 'MAT.9.5.3', 'MAT.10.5.1', 'MAT.10.5.2']) expect(kodlar, kod).toContain(kod);
  });

  it('her proje en az üç tezgâhta sınanır; her tezgâhın kendi hedefi, kendi sahne adı; görünüm ifade', () => {
    for (const a of ATOLYELER_LISE) {
      expect(liseMi(a.sinif), a.id).toBe(true);
      expect(tezgahAtolyesiMi(a), a.id).toBe(true);
      expect(a.dunyalar.length, a.id).toBeGreaterThanOrEqual(3);
      expect(a.hedefler?.length, a.id).toBe(a.dunyalar.length);
      expect(a.gorunum, a.id).toBe('ifade');
      expect(a.sahne, a.id).toBeTruthy();
      expect(a.ipuclari?.length, a.id).toBeGreaterThanOrEqual(2);
      expect(kodGorunumleri(a.sinif, true), a.id).toEqual(['sozde', 'akis', 'dogal', 'python']);
      // Dünya kimlikleri atölye içinde tek (kayıt dünya kimliğiyle tutulur)
      expect(new Set(a.dunyalar.map((d) => d.id)).size, a.id).toBe(a.dunyalar.length);
    }
  });

  it('metinler: kısa, emojisiz, "dünya" yok; eksi işareti "−", kesme işareti ’', () => {
    for (const a of ATOLYELER_LISE) {
      const metin = [a.ad, a.aciklama, a.yonerge, a.ipucu, ...(a.ipuclari ?? []), ...a.dunyalar.map((d) => `${d.ad} ${d.sinar ?? ''}`)].join(' ');
      expect(a.aciklama.length, a.id).toBeLessThanOrEqual(110);
      expect(a.yonerge.length, a.id).toBeLessThanOrEqual(220);
      expect(metin, a.id).not.toMatch(/\p{Extended_Pictographic}/u);
      expect(metin, a.id).not.toMatch(/dünya/i);
      expect(metin, a.id).not.toMatch(/'/);
      expect(metin, a.id).not.toMatch(/\d-\d| - /);
      // Sendika ya da tartışmalı kaynak yok; veriler örnek (kurgusal)
      expect(metin, a.id).not.toMatch(/sendika|TÜRK-İŞ|DİSK/i);
    }
    // Çıktıdaki eksi sayılar MEB yazımıyla
    expect(atolyeHedefi(atolye('ah-oruntu-surdur'), 1).cikti).toEqual(['14', '10', '6', '2', '−2']);
  });
});

describe('lise atölyeleri: çözümler ve yıldızlar', () => {
  for (const a of ATOLYELER_LISE) {
    describe(a.id, () => {
      it('çözüm her tezgâhta kendi hedefiyle doğru çalışır ve ★★★ alır', () => {
        sonuclar(a, a.cozum).forEach((iz, i) => {
          expect(iz.sonuc.basarili, `${a.dunyalar[i].ad}: ${sonucIletisi(iz.sonuc, a.dunyalar[i], a.bitkiAdi)}`).toBe(true);
          expect(sonucIletisi(iz.sonuc, a.dunyalar[i], a.bitkiAdi)).toBe('Program doğru çalıştı.');
        });
        const s = atolyeyiSina(a, [a.cozum]);
        expect(s.yildiz).toBe(3);
        expect(sinamaMetni(a, s, blokSayisi(a.cozum), () => '')).toMatch(/^Üç yıldız! /);
        // Python karşılığı kurulur
        expect(pythonKodu(a.cozum, a.dunyalar[0]).length).toBeGreaterThan(20);
      });

      it('başlangıç (boş kod) yıldız almaz; boş kod hiçbir tezgâhta doğru değil', () => {
        expect(yildiz(a, [])).toBe(0);
        expect(sonuclar(a, [])[0].sonuc.basarili).toBe(false);
      });

      it('1. tezgâhın sonucunu ezbere yazan kod ★ alır, ★★ alamaz', () => {
        const ezber = ezberKod(atolyeHedefi(a, 0));
        const s = atolyeyiSina(a, [ezber]);
        expect(s.dunyalar[0].basarili, s.dunyalar[0].ileti).toBe(true);
        expect(s.yildiz).toBe(1);
      });

      it('★★★ sınırı makul: çözüm sınırın altında, en çok iki blok pay; sınırı aşan doğru kod ★★', () => {
        const n = blokSayisi(a.cozum);
        expect(n).toBeLessThanOrEqual(a.enCokBlok);
        expect(a.enCokBlok - n).toBeLessThanOrEqual(2);
        // Çözümün sonuna etkisiz atamalar: bütün tezgâhlarda yine doğru, ama uzun
        const uzun = [...a.cozum, ...p(Array.from({ length: a.enCokBlok - n + 1 }, (_, i) => ['ata', `bos${i}`, 0] as KisaBlok))];
        const s = atolyeyiSina(a, [uzun]);
        expect(s.yildiz).toBe(2);
        expect(sinamaMetni(a, s, blokSayisi(uzun), () => '')).toMatch(/^İki yıldız: /);
      });
    });
  }
});

describe('lise atölyeleri: beklenen sonuçlar (elle hesaplanmış) ve tipik yanlışlar', () => {
  const hedefDegeri = (a: Atolye, ad: string) => atolyeHedefleri(a).map((h) => h.degiskenler?.[ad]);

  it('Örüntüyü sürdür: fark son iki terimden; sabit fark 3 yazan kod yalnız 1. örüntüde tutar', () => {
    const a = atolye('ah-oruntu-surdur');
    expect(atolyeHedefleri(a).map((h) => h.cikti)).toEqual([
      ['13', '16', '19', '22'],
      ['14', '10', '6', '2', '−2'],
      ['−2', '1', '4', '7', '10', '13'],
      ['140', '165', '190'],
    ]);
    const sabit = p([['ata', 'son', 0], ['herEleman', 't', 'L', [['ata', 'son', 't']]], ['her', 'i', 1, 'n', [['ata', 'son', ['son', '+', 3]], ['yaz', ['son']]]]]);
    const s = atolyeyiSina(a, [sabit]);
    expect(s.yildiz).toBe(1);
    expect(s.dunyalar[1].ileti).toBe('L = 30, 26, 22, 18; n = 5 için: Çıktı 14, 10, 6, 2, −2 olmalıydı; program 21, 24, 27, 30, 33 yazdırdı.');
  });

  it('Şifre kırıcı: çözülen mesajlar; anahtarı ezberleyen ya da farkı başa sarmayan kod kalır', () => {
    const a = atolye('ah-sifre-kirici');
    expect(sonuclar(a, a.cozum).map((iz) => izOzeti(iz).cikti.join(''))).toEqual(['BALIK', 'YAĞMUR', 'ÖDEV']);
    // Çözülen metin iletide söylenmez (gizli)
    expect(atolyeHedefleri(a).every((h) => h.ciktiGizli)).toBe(true);
    const sabitK = p([['ata', 'k', 5], ['herEleman', 'h', 'M', [['ata', 'y', [['SIRA', 'h'], '-', 'k']], ['eger', ['y', '<', 1], [['ata', 'y', ['y', '+', 29]]]], ['yaz', [['HARF', 'y']]]]]]);
    expect(yildiz(a, sabitK)).toBe(1);
    // Fark eksi çıkınca 29 eklemeyen kod: 3. mesajda (SU → HJ, iki harf de başa sarmış) HARF( ) alfabenin dışına çıkar
    const sarmasiz = p([
      ['herEleman', 'a', 'AÇIK', [['ata', 'x', ['SIRA', 'a']]]],
      ['herEleman', 's', 'ŞİFRELİ', [['ata', 'k', [['SIRA', 's'], '-', 'x']]]],
      ['herEleman', 'h', 'M', [['ata', 'y', [['SIRA', 'h'], '-', 'k']], ['eger', ['y', '<', 1], [['ata', 'y', ['y', '+', 29]]]], ['yaz', [['HARF', 'y']]]]],
    ]);
    const s = atolyeyiSina(a, [sarmasiz]);
    expect(s.dunyalar.map((d) => d.basarili)).toEqual([true, true, false]);
    expect(s.dunyalar[2].ileti).toMatch(/^AÇIK = SU; ŞİFRELİ = HJ; M = FSŞL için: HARF\(\d+\) yok: Alfabede 29 harf var/);
    expect(sinamaMetni(a, s, blokSayisi(sarmasiz), () => '')).toMatch(/^Bir yıldız: 1\. mesajda çalışıyor ama 3\. mesajda olmadı: AÇIK = SU/);
    // Çark k'yı gösterir: kod k'yı bulunca iç halka döner
    expect(a.dunyalar.every((d) => d.tezgah?.cark?.kaydirma === 'k')).toBe(true);
  });

  it('Şifre makinesi: tek EĞER bir kez sarar (ŞEKER’de yetmez); mod ile iki blokluk kod da ★★★', () => {
    const a = atolye('ah-sifre-makinesi');
    expect(atolyeHedefleri(a).map((h) => h.cikti?.join(''))).toEqual(['OMYDT', 'ZİVÖTD', 'MŞOŞH', 'MBMT']);
    const birKez = p([['herEleman', 'h', 'M', [['ata', 'y', [['a', '×', ['SIRA', 'h']], '+', 'b']], ['eger', ['y', '>', 29], [['ata', 'y', ['y', '-', 29]]]], ['yaz', [['HARF', 'y']]]]]]);
    const s = atolyeyiSina(a, [birKez]);
    expect(s.dunyalar.map((d) => d.basarili)).toEqual([true, true, false, false]);
    expect(s.dunyalar[2].ileti).toMatch(/^M = ŞEKER; a = 3; b = 5 için: /);
    expect(sinamaMetni(a, s, 5, () => '')).toMatch(/^Bir yıldız: 1\. makinede çalışıyor ama 3\. makinede olmadı: M = ŞEKER/);
    const modlu = p([['herEleman', 'h', 'M', [['yaz', [['HARF', [[[[['a', '×', ['SIRA', 'h']], '+', 'b'], '-', 1], 'mod', 29], '+', 1]]]]]]]);
    expect(yildiz(a, modlu)).toBe(3);
  });

  it('Asal süzgeç: 1 asal değil, 2 asal; bölen sayacını dış döngünün dışında sıfırlayan kod hiçbir yıldız almaz', () => {
    const a = atolye('a9-asal-suzgec');
    expect(atolyeHedefleri(a).map((h) => h.cikti)).toEqual([['7', '2', '13'], ['17', '29'], ['23', '29'], ['41']]);
    const disarida = p([
      ['ata', 'bolen', 0],
      ['herEleman', 'x', 'L', [['her', 'd', 1, 'x', [['eger', [['x', 'mod', 'd'], '=', 0], [['ata', 'bolen', ['bolen', '+', 1]]]]]], ['eger', ['bolen', '=', 2], [['yaz', ['x']]]]]],
    ]);
    const s = atolyeyiSina(a, [disarida]);
    expect(s.yildiz).toBe(0);
    // Çıktı gizli: iletide beklenen liste söylenmez
    expect(s.dunyalar[0].ileti).toContain('Çıktı boş kaldı');
    expect(s.dunyalar[0].ileti).not.toContain('7, 2, 13');
  });

  it('Fidan takvimi: uçlar dahil; tehlike yalnız art arda iki don gününde; "en az bir don günü" yetmez', () => {
    const a = atolye('a9-fidan-takvimi');
    expect(hedefDegeri(a, 'uygun')).toEqual([3, 5, 1, 2]);
    expect(hedefDegeri(a, 'tehlike')).toEqual([0, 0, 1, 1]);
    const uygunSay: KisaBlok = ['eger', ['VE', ['x', '≥', 5], ['x', '≤', 15]], [['ata', 'uygun', ['uygun', '+', 1]]]];
    // Tek don gününü tehlike sayan kod: 1. haftada iki don günü var ama art arda değil
    const tekGun = p([['ata', 'uygun', 0], ['ata', 'tehlike', 0], ['herEleman', 'x', 'L', [uygunSay, ['eger', ['x', '<', 0], [['ata', 'tehlike', 1]]]]]]);
    const s = atolyeyiSina(a, [tekGun]);
    expect(s.yildiz).toBe(0);
    expect(s.dunyalar[0].ileti).toBe('L = 3, 7, −2, 12, 15, −1, 18 için: tehlike 0 olmalıydı; program bitince 1 oldu.');
    // VE’siz aralık koşulu fazla sayar
    const veSiz = p([['ata', 'uygun', 0], ['ata', 'tehlike', 0], ['herEleman', 'x', 'L', [['eger', ['x', '≥', 5], [['ata', 'uygun', ['uygun', '+', 1]]]]]]]);
    expect(yildiz(a, veSiz)).toBe(0);
    // onceki ← x koşuldan ÖNCE gelirse her don günü kendisiyle eşleşir
    const sirasiYanlis = p([['ata', 'uygun', 0], ['ata', 'tehlike', 0], ['ata', 'onceki', 0], ['herEleman', 'x', 'L', [uygunSay, ['ata', 'onceki', 'x'], ['eger', ['VE', ['x', '<', 0], ['onceki', '<', 0]], [['ata', 'tehlike', 1]]]]]]);
    expect(yildiz(a, sirasiYanlis)).toBe(0);
  });

  it('Önerme sınayıcı: ilk karşı örnek; sonrakiler silmemeli; doğru önermede karsit = 0', () => {
    const a = atolye('a9-onerme-sinayici');
    expect(hedefDegeri(a, 'destek')).toEqual([3, 4, 2, 3]);
    expect(hedefDegeri(a, 'karsit')).toEqual([12, 0, 6, 9]);
    // "Son eleman kazanır": karsit = 0 koşulu olmayan kod son karşı örneği tutar
    const sonuncu = p([
      ['ata', 'destek', 0],
      ['ata', 'karsit', 0],
      ['herEleman', 'x', 'L', [['eger', [['x', 'mod', 'a'], '=', 0], [['eger', [['x', 'mod', 'b'], '=', 0], [['ata', 'destek', ['destek', '+', 1]]], [['ata', 'karsit', 'x']]]]]]],
    ]);
    const s = atolyeyiSina(a, [sonuncu]);
    expect(s.yildiz).toBe(0);
    expect(s.dunyalar[0].ileti).toBe('L = 16, 24, 12, 40, 20, 7; a = 4; b = 8 için: karsit 12 olmalıydı; program bitince 20 oldu.');
  });

  it('Bayrak tasarımı: k(k − 1)²; üç şeridi de farklı sayan kod yanlış; çarpma kuralıyla tek blok da ★★★', () => {
    const a = atolye('a10-bayrak-tasarimi');
    expect(hedefDegeri(a, 'sayac')).toEqual([12, 36, 2, 80]);
    const ucuFarkli = p([
      ['ata', 'sayac', 0],
      ['her', 'ust', 1, 'k', [['her', 'orta', 1, 'k', [['her', 'alt', 1, 'k', [['eger', ['VE', ['VE', ['ust', '≠', 'orta'], ['orta', '≠', 'alt']], ['ust', '≠', 'alt']], [['ata', 'sayac', ['sayac', '+', 1]]]]]]]]]],
    ]);
    const s = atolyeyiSina(a, [ucuFarkli]);
    expect(s.yildiz).toBe(0);
    expect(s.dunyalar[0].ileti).toBe('k = 3 için: sayac 12 olmalıydı; program bitince 6 oldu.');
    expect(yildiz(a, p([['ata', 'sayac', [['k', '×', ['k', '-', 1]], '×', ['k', '-', 1]]]]))).toBe(3);
    // Ağaç şeması: çözüm her bayrağı bir dal olarak yazar
    const iz = calistir(a.cozum, a.dunyalar[0], atolyeHedefi(a, 0));
    expect(izOzeti(iz).cikti.slice(0, 3)).toEqual(['(1, 2, 1)', '(1, 2, 3)', '(1, 3, 1)']);
    expect(a.dunyalar.every((d) => d.tezgah?.cikti === 'agac')).toBe(true);
  });

  it('Otopark ücreti: ilk + (x − 1) × ek ve tavan (parçalı fonksiyon); tavanı unutan ya da x × ek yazan kod kalır', () => {
    const a = atolye('a10-otopark-ucreti');
    expect(atolyeHedefi(a, 0).cikti).toEqual(['(1, 30)', '(2, 50)', '(3, 70)', '(5, 110)', '(8, 120)']);
    expect(atolyeHedefi(a, 1).cikti).toEqual(['(1, 20)', '(3, 40)', '(5, 60)', '(6, 60)', '(10, 60)']);
    expect(atolyeHedefi(a, 3).cikti).toEqual(['(1, 50)', '(2, 75)', '(4, 125)', '(7, 200)', '(12, 200)', '(24, 200)']);
    const tavansiz = p([['herEleman', 'x', 'X', [['ata', 'ucret', ['ilk', '+', [['x', '-', 1], '×', 'ek']]], ['yaz', ['x', 'ucret']]]]]);
    const s = atolyeyiSina(a, [tavansiz]);
    expect(s.yildiz).toBe(0);
    expect(s.dunyalar[0].ileti).toBe('X = 1, 2, 3, 5, 8; ilk = 30; ek = 20; tavan = 120 için: Çıktının 5. öğesi yanlış: (8, 170) yazıldı. O turu adım adım izle.');
    // Tavana ulaşılmayan otoparkta tavansız kod da doğru
    expect(s.dunyalar[2].basarili).toBe(true);
    // İlk saati iki kez sayan kod (ilk + x × ek) ilk sütunda yanlış
    const fazla = p([['herEleman', 'x', 'X', [['ata', 'ucret', ['ilk', '+', ['x', '×', 'ek']]], ['eger', ['ucret', '>', 'tavan'], [['ata', 'ucret', 'tavan']]], ['yaz', ['x', 'ucret']]]]]);
    expect(atolyeyiSina(a, [fazla]).dunyalar[0].ileti).toContain('Çıktının 1. öğesi yanlış: (1, 50) yazıldı.');
  });

  it('Kahvaltı tabağı: üç listeden birer seçim; "en çok" sınırı dahil; < yazan kod sınırdaki tabakları kaçırır', () => {
    const a = atolye('a10-kahvalti-tabagi');
    expect(hedefDegeri(a, 'tabak')).toEqual([7, 10, 0, 4]);
    const kucuk = p([
      ['ata', 'tabak', 0],
      ['herEleman', 'a', 'A', [['herEleman', 'b', 'B', [['herEleman', 'c', 'C', [['eger', [[['a', '+', 'b'], '+', 'c'], '<', 'butce'], [['ata', 'tabak', ['tabak', '+', 1]]]]]]]]]],
    ]);
    const s = atolyeyiSina(a, [kucuk]);
    expect(s.dunyalar.map((d) => d.basarili)).toEqual([false, false, true, true]);
    expect(s.dunyalar[0].ileti).toBe('A = 15, 25; B = 30, 45, 60; C = 10, 20; butce = 80 için: tabak 7 olmalıydı; program bitince 5 oldu.');
    // İçeceği unutan kod (a + b ≤ butce) fazla sayar
    const ikiSecim = p([
      ['ata', 'tabak', 0],
      ['herEleman', 'a', 'A', [['herEleman', 'b', 'B', [['herEleman', 'c', 'C', [['eger', [['a', '+', 'b'], '≤', 'butce'], [['ata', 'tabak', ['tabak', '+', 1]]]]]]]]]],
    ]);
    expect(yildiz(a, ikiSecim)).toBe(0);
  });
});

describe('atölye değerlendirmesi: dünya başına hedef, geriye uyum', () => {
  it('dünya başına hedef okuması: varsa o dünyanınki, yoksa ortak hedef', () => {
    const a = atolye('a10-bayrak-tasarimi');
    expect(atolyeHedefi(a, 2)).toEqual({ degiskenler: { sayac: 2 } });
    const ortak = { ...a, hedefler: undefined };
    expect(atolyeHedefleri(ortak)).toEqual(a.dunyalar.map(() => a.hedef));
    // Eksik dünya hedefi ortak hedefe düşer
    expect(atolyeHedefi({ ...a, hedefler: [a.hedef] }, 3)).toBe(a.hedef);
  });

  it('1–8. sınıf atölyeleri: atolyeyiSina eski sina / sinaAyri ile aynı yıldız ve iletileri verir', () => {
    for (const a of ATOLYELER.filter((x) => !liseMi(x.sinif))) {
      expect(tezgahAtolyesiMi(a), a.id).toBe(false);
      expect(a.hedefler, a.id).toBeUndefined();
      const ayar = { gorunen: a.dunyalar[0], sinama: a.dunyalar.slice(1), hedef: a.hedef, enFazlaBlok: a.enCokBlok, bitkiAdi: a.bitkiAdi };
      const kodlar = a.dunyaBasinaKod ? a.cozumler ?? [] : [a.cozum];
      const eski = a.dunyaBasinaKod ? sinaAyri(kodlar, ayar) : sina(a.cozum, ayar, 1);
      const yeni = atolyeyiSina(a, kodlar);
      expect(yeni.yildiz, a.id).toBe(eski.yildiz);
      expect(yeni.dunyalar.map((d) => d.ileti), a.id).toEqual(eski.dunyalar.map((d) => d.ileti));
      // Boş kod: iletiler de aynı (veri öneki yok)
      const bos = atolyeyiSina(a, []);
      const eskiBos = a.dunyaBasinaKod ? sinaAyri([], ayar) : sina([], ayar, 1);
      expect(bos.dunyalar.map((d) => d.ileti), a.id).toEqual(eskiBos.dunyalar.map((d) => d.ileti));
    }
  });

  it('tezgâh özeti: listeler ve değişkenler; harf listesi bitişik', () => {
    expect(tezgahOzeti(atolye('ah-sifre-kirici').dunyalar[2])).toBe('AÇIK = SU; ŞİFRELİ = HJ; M = FSŞL');
    expect(tezgahOzeti(atolye('a10-bayrak-tasarimi').dunyalar[2])).toBe('k = 2');
    expect(tezgahOzeti(atolye('ah-oruntu-surdur').dunyalar[2])).toBe('L = −8, −5; n = 6');
    expect(tezgahOzeti(atolye('a10-otopark-ucreti').dunyalar[1])).toBe('X = 1, 3, 5, 6, 10; ilk = 20; ek = 10; tavan = 60');
  });

  it('ölçütler ve iletiler sahnenin adıyla: örüntü, mesaj, palet, otopark, kantin', () => {
    expect(olcutMetinleri(atolye('ah-oruntu-surdur')).map((o) => o.metin)).toEqual(['1. örüntüde çalışsın', '4 örüntünün hepsinde çalışsın', 'En çok 8 blok olsun']);
    expect(olcutMetinleri(atolye('a10-bayrak-tasarimi'))[1].metin).toBe('4 paletin hepsinde çalışsın');
    expect(olcutMetinleri(atolye('ah-sifre-kirici'))[0].metin).toBe('1. mesajda çalışsın');
    expect(olcutMetinleri(atolye('a10-kahvalti-tabagi'))[0].metin).toBe('1. kantinde çalışsın');
    expect(calismaBasariMetni(atolye('a10-otopark-ucreti'))).toBe('Bu otoparkta doğru çalıştı. Şimdi "Hepsini sına" ile öbür otoparklarda dene.');
  });
});

describe('atölye ekranı: tezgâh', () => {
  const ciz = (a: Atolye, kod?: Program) => {
    const kayit = kod ? atolyeGuncelle(bosKayit(), a.id, (x) => ({ ...x, program: kod })) : bosKayit();
    return renderToStaticMarkup(React.createElement(AtolyeEkrani, { atolye: a, kayit, setKayit: () => undefined, koyu: false, azHareket: true, onGeri: () => undefined }));
  };

  it('lise atölyesi tezgâhta açılır: robot sahnesi yok; sahne çipleri oynatma satırında, "Hepsini sına"nın yanında', () => {
    for (const a of ATOLYELER_LISE) {
      const html = ciz(a);
      expect(html, a.id).toContain('data-tezgah-atolyesi');
      expect(html, a.id).toContain('data-tezgah');
      expect(html, a.id).toContain('aria-label="İzleme tablosu"');
      expect(html, a.id).not.toContain('data-ustten');
      const cipler = [...html.matchAll(/data-dunya="(\d+)"/g)].map((m) => Number(m[1]));
      expect(cipler, a.id).toEqual(a.dunyalar.map((_, i) => i + 1));
      // Çipler oynatma satırında, "Hepsini sına"dan hemen önce
      const oynatma = html.slice(html.indexOf('data-oynatma'));
      expect(oynatma.indexOf('data-sahne-secici'), a.id).toBeGreaterThan(0);
      expect(oynatma.indexOf('data-sahne-secici'), a.id).toBeLessThan(oynatma.indexOf('data-hepsini-sina'));
      expect(yazi(html), a.id).toContain(a.dunyalar[0].ad);
      expect(html, a.id).toContain(`aria-label="Sınanacak ${a.sahne!.cogul}"`);
      // Kod paneli: sözde kod ve Python; lise sözde kod anahtarı
      expect([...html.matchAll(/data-gorunum="(\w+)"/g)].map((m) => m[1]), a.id).toEqual(['sozde', 'akis', 'dogal', 'python']);
      expect(html, a.id).toContain('data-gosterim-anahtari="lise"');
      // Geri düğmesi sınıfın adıyla ("Hazırlık", "9. sınıf"); "8.5. sınıf" yazmaz
      const geri = html.match(/data-atolyeden-don="true">.*?<\/svg>\s*([^<]+)<\/button>/)?.[1].trim();
      expect(geri, a.id).toBe(sinifAdi(a.sinif));
    }
  });

  it('kayıttaki kod sözde kodda görünür; hedefi açık projede hedef şeridi, gizli projede yok', () => {
    const o = ciz(atolye('ah-oruntu-surdur'), atolye('ah-oruntu-surdur').cozum);
    expect(yazi(o)).toContain('HER t ∈ L İÇİN');
    expect(yazi(o)).toContain('Hedef');
    expect(o).toContain('data-cikti-seridi');
    const m = ciz(atolye('ah-sifre-kirici'), atolye('ah-sifre-kirici').cozum);
    expect(m).toContain('data-sifre-carki');
    expect(yazi(m)).not.toContain('Hedef');
    // Değer tablosu ve ağaç şeması tezgâhları
    expect(ciz(atolye('a10-otopark-ucreti'), atolye('a10-otopark-ucreti').cozum)).toContain('Çıktı · değer tablosu');
    expect(ciz(atolye('a10-bayrak-tasarimi'), atolye('a10-bayrak-tasarimi').cozum)).toContain('Çıktı · ağaç şeması');
  });

  it('1–8. sınıf atölyesi eskisi gibi robot sahnesinde açılır', () => {
    for (const id of ['a1-tur', 'a5-gokdelen', 'a8-site-insaati']) {
      const a = ATOLYELER.find((x) => x.id === id)!;
      const html = renderToStaticMarkup(React.createElement(AtolyeEkrani, { atolye: a, kayit: bosKayit(), setKayit: () => undefined, koyu: false, azHareket: true, onGeri: () => undefined }));
      expect(html, id).not.toContain('data-tezgah');
      expect(html, id).toContain('data-ustten');
      expect(yazi(html), id).toContain(`${a.sinif}. sınıf`);
    }
  });

  it('Python karşılığı: listeler ve dünya değişkenleri başta tanımlı, döngüler for', () => {
    const a = atolye('a9-asal-suzgec');
    const py = pythonKodu(a.cozum, a.dunyalar[0]);
    expect(py).toContain('L = [12, 7, 15, 2, 21, 13]');
    expect(py).toContain('for x in L:');
    expect(py).toContain('for d in range(1, x + 1):');
    const k = atolye('ah-sifre-kirici');
    expect(pythonKodu(k.cozum, k.dunyalar[0])).toContain('k = ALFABE.index(s) + 1 - x');
  });
});
