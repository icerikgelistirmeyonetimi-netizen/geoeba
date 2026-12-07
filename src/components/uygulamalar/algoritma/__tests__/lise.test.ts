/**
 * Lise (hazırlık, 9, 10) — motor ve içerik denetimi. TEGM geri bildirimi, Kasım 2026: algoritma uygulaması
 * MAT.H.3.1–3, MAT.9.5.1–3 ve MAT.10.5.1–2 çıktılarını karşılamalı.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { calistir } from '../yorumlayici';
import { sonucIletisi } from '../degerlendirme';
import { adimAnlatimi } from '../anlatici';
import { ALFABE, harfSirasi, siradakiHarf, tezgah } from '../dunya';
import { blokSayisi, kosulKur, kosulYazisi, programGecerli, programKur, sozdeKod, yapiAnahtari } from '../program';
import { pythonKodu } from '../python';
import { KAZANIM_LISTESI } from '../kazanimlar';
import { HAZIRLIK, kazanimOneki, kodGorunumleri, liseMi, sinifAdi } from '../gorev';
import { SINIF_H } from '../sinifH';
import { SINIF9 } from '../sinif9';
import { SINIF10 } from '../sinif10';
import { aynala, carp, kaydir, kayanKaydir } from '../liseOrtak';
import { uniteleriDenetle } from './uniteDenetimi';

const LISE = [...SINIF_H, ...SINIF9, ...SINIF10];
const TEGM_KODLARI = ['MAT.H.3.1', 'MAT.H.3.2', 'MAT.H.3.3', 'MAT.9.5.1', 'MAT.9.5.2', 'MAT.9.5.3', 'MAT.10.5.1', 'MAT.10.5.2'];

describe('lise kazanımları (güncel numaralandırma)', () => {
  it('sekiz algoritma çıktısı kazanım listesinde ve metinleri doğru', () => {
    expect(KAZANIM_LISTESI['MAT.H.3.2'].metin).toBe('Şifreli metinleri çözebilmek için tümevarımsal akıl yürütebilme');
    expect(KAZANIM_LISTESI['MAT.9.5.2'].metin).toBe('Algoritmik yapılar içerisindeki mantık bağlaçlarını ve niceleyicileri çözümleyebilme');
    expect(KAZANIM_LISTESI['MAT.10.5.1'].metin).toBe('Sayma stratejileri kullanarak problem çözebilme');
    for (const kod of TEGM_KODLARI) expect(KAZANIM_LISTESI[kod], kod).toBeTruthy();
    // Eski numaralandırmanın lise kodları (9.3.x, 10.3.x) listeye girmez; 1–8 kodları korunur
    expect(KAZANIM_LISTESI['MAT.9.3.1']).toBeUndefined();
    expect(KAZANIM_LISTESI['MAT.8.7.1']).toBeTruthy();
  });

  it('her çıktıyı farklı bağlamlarda iki ünite karşılar; her ünitede 5–7 görev', () => {
    // TEGM, Aralık 2026: "tek örnek yeterli değil"; her lise çıktısına ikinci bir ünite eklendi
    for (const kod of TEGM_KODLARI) expect(LISE.filter((u) => u.kazanimlar.includes(kod)).length, kod).toBe(2);
    for (const u of LISE) {
      expect(u.gorevler.length, u.id).toBeGreaterThanOrEqual(5);
      expect(u.gorevler.length, u.id).toBeLessThanOrEqual(7);
      expect(liseMi(u.sinif), u.id).toBe(true);
      for (const g of u.gorevler) expect(g.dunya.tezgah, g.id).toBeTruthy();
    }
    expect(LISE).toHaveLength(16);
  });

  it('ortak denetim: çözümler çalışır, hazır kodlar hatalıdır, önceki çözüm bozulur, gizli sınamalar geçer', () => uniteleriDenetle(LISE));

  it('sınıf adları ve kazanım önekleri; lisede sözde kod, akış şeması, doğal dil ve Python', () => {
    expect(sinifAdi(HAZIRLIK)).toBe('Hazırlık');
    expect(sinifAdi(9)).toBe('9. sınıf');
    expect(kazanimOneki(HAZIRLIK)).toBe('MAT.H.');
    expect(kodGorunumleri(9, true)).toEqual(['sozde', 'akis', 'dogal', 'python']);
    expect(kodGorunumleri(8, true)[0]).toBe('sozde');
    expect(kodGorunumleri(8, true)).not.toContain('python');
  });
});

describe('harfler ve şifre', () => {
  it('29 harfli alfabe, A = 1 … Z = 29', () => {
    expect(ALFABE).toHaveLength(29);
    expect(harfSirasi('A')).toBe(1);
    expect(harfSirasi('Ç')).toBe(4);
    expect(harfSirasi('K')).toBe(14);
    expect(harfSirasi('Z')).toBe(29);
    expect(siradakiHarf(17)).toBe('N');
    expect(kaydir('KEDİ', 3)).toBe('NĞGL');
    expect(kaydir(kaydir('YAVAŞ', 3), -3)).toBe('YAVAŞ');
    expect(kayanKaydir('KARA', 1)).toBe('LCTD');
    expect(aynala(aynala('DENİZ'))).toBe('DENİZ');
    expect(carp('KUZU', 2)).toBe('YRZR');
  });

  it('harf sayı gibi işleme giremez; HARF( ) alfabenin dışında hata verir', () => {
    const d = tezgah('t', 'T', { listeler: [{ ad: 'M', harfler: 'AB' }] });
    const islem = calistir(programKur([['herEleman', 'h', 'M', [['ata', 'y', ['h', '+', 3]]]]]), d, { cikti: [] });
    expect(islem.sonuc.hata?.tur).toBe('harfIslem');
    expect(sonucIletisi(islem.sonuc, d, 'bitki')).toContain('SIRA(h)');
    const disi = calistir(programKur([['herEleman', 'h', 'M', [['yaz', [['HARF', [['SIRA', 'h'], '-', 3]]]]]]]), d, { cikti: [] });
    expect(disi.sonuc.hata).toMatchObject({ tur: 'harfDisi', deger: -2 });
    expect(sonucIletisi(disi.sonuc, d, 'bitki')).toContain('HARF(−2) yok');
    const sira = calistir(programKur([['ata', 'x', 3], ['yaz', [['SIRA', 'x']]]]), d, { cikti: [] });
    expect(sira.sonuc.hata?.tur).toBe('siraSayi');
  });

  it('harf listesini dolaşan döngü harfleri yazar; çıktı bitişik', () => {
    const d = tezgah('t', 'T', { listeler: [{ ad: 'M', harfler: 'KALEM' }] }, { degiskenler: { k: 3 } });
    const p = programKur([['herEleman', 'h', 'M', [['ata', 'y', [['SIRA', 'h'], '+', 'k']], ['eger', ['y', '>', 29], [['ata', 'y', ['y', '-', 29]]]], ['yaz', [['HARF', 'y']]]]]]);
    const iz = calistir(p, d, { cikti: [...kaydir('KALEM', 3)] });
    expect(iz.sonuc.basarili).toBe(true);
    expect(iz.son.cikti.map((o) => o.parcalar.join(''))).toEqual([...'NÇOĞÖ']);
    // İlk tur h = K: anlatımda harf olarak
    const tur = iz.adimlar.find((a) => a.tur === 'tur')!;
    expect(adimAnlatimi(tur, iz.baslangic, p, d, 'bitki')).toBe('1. tur (toplam 5): h = K.');
    expect(tur.durum.okunan).toEqual({ liste: 'M', sira: 1 });
  });
});

describe('bağlaçlar ve niceleyiciler', () => {
  const d = tezgah('t', 'T', { listeler: [{ ad: 'L', sayilar: [12, 7, 0, 15] }] }, { degiskenler: { x: 0 } });

  it('VE kısa devrelidir: sol yanlışsa sağa bakılmaz (sıfıra bölme olmaz)', () => {
    const p = programKur([['eger', ['VE', ['x', '≠', 0], [[12, 'mod', 'x'], '=', 0]], [['ata', 'b', 1]], [['ata', 'b', 0]]]]);
    const iz = calistir(p, d, { degiskenler: { b: 0 } });
    expect(iz.sonuc.basarili).toBe(true);
    const k = iz.adimlar.find((a) => a.tur === 'kosul')!;
    expect(k.aciklama).toBe('0 ≠ 0 yanlış (VE: sağa bakılmaz)');
    expect(adimAnlatimi(k, iz.baslangic, p, d, 'bitki')).toContain('Sonuç: yanlış (0).');
  });

  it('HER karşı örnekte, EN AZ BİR örnekte durur; tanık tezgâhta işaretlenir', () => {
    const her = calistir(programKur([['eger', ['HER', 'x', 'L', ['x', '>', 0]], [['ata', 'h', 1]], [['ata', 'h', 0]]]]), d, { degiskenler: { h: 0 } });
    const a = her.adimlar.find((x) => x.tur === 'kosul')!;
    expect(a.sonuc).toBe(false);
    expect(a.tanik).toEqual({ liste: 'L', sira: 3, tur: 'karsi' });
    expect(a.aciklama).toContain('x = 0 için 0 > 0 yanlış: karşı örnek');
    const bir = calistir(programKur([['eger', ['ENAZBIR', 'x', 'L', ['x', '>', 10]], [['ata', 'h', 1]]]]), d, { degiskenler: { h: 1 } });
    expect(bir.adimlar[0].tanik).toEqual({ liste: 'L', sira: 1, tur: 'ornek' });
    // Bağlı değişken dıştaki x'i örter, sonra geri bırakır
    expect(bir.son.degiskenler.x).toBe(0);
  });

  it('yazımlar: sözde kodda büyük, bloklarda küçük; iç içe bağlaç parantez alır; Python and/or/not/all', () => {
    const k = kosulKur(['VE', [['yil', 'mod', 4], '=', 0], ['VEYA', [['yil', 'mod', 100], '≠', 0], [['yil', 'mod', 400], '=', 0]]]);
    expect(kosulYazisi(k, true)).toBe('yil mod 4 = 0 VE (yil mod 100 ≠ 0 VEYA yil mod 400 = 0)');
    expect(kosulYazisi(kosulKur(['DEĞİL', ['VE', ['x', '≥', 20], ['x', '≤', 30]]]), false)).toBe('değil (x ≥ 20 ve x ≤ 30)');
    expect(kosulYazisi(kosulKur(['HER', 'x', 'L', ['x', '>', 0]]), true)).toBe('(HER x ∈ L İÇİN x > 0)');
    const p = programKur([['eger', ['VE', [['yil', 'mod', 4], '=', 0], ['VEYA', [['yil', 'mod', 100], '≠', 0], [['yil', 'mod', 400], '=', 0]]], [['ata', 'a', 1]]], ['eger', ['ENAZBIR', 'x', 'L', ['x', '>', 35]], [['ata', 'v', 1]]], ['kadar', ['a', '<', 'b'], [['ata', 'a', ['a', '-', 'b']]]]]);
    const py = pythonKodu(p, d);
    expect(py).toContain('if yil % 4 == 0 and (yil % 100 != 0 or yil % 400 == 0):');
    expect(py).toContain('if any(x > 35 for x in L):');
    expect(py).toContain('while a >= b:');
    expect(py).toContain('L = [12, 7, 0, 15]');
  });
});

describe('HER … İÇİN, YAZDIR ve Python görünümü', () => {
  it('aralık uçları dahil; döngü değişkeni sonra son değerini taşır; çıktı sıralı ikili', () => {
    const p = programKur([['ata', 's', 0], ['her', 'g', 1, 2, [['her', 'p', 1, 3, [['ata', 's', ['s', '+', 1]], ['yaz', ['g', 'p']]]]]]]);
    const iz = calistir(p, tezgah('t', 'T', {}), { degiskenler: { s: 6 } });
    expect(iz.sonuc.basarili).toBe(true);
    expect(iz.son.cikti.map((o) => `(${o.parcalar.join(', ')})`).slice(0, 2)).toEqual(['(1, 1)', '(1, 2)']);
    expect(iz.son.degiskenler.g).toBe(2);
    expect(sozdeKod(p)).toContain('HER g İÇİN 1 ≤ g ≤ 2 TEKRARLA');
    expect(pythonKodu(p)).toContain('for p in range(1, 4):');
    expect(pythonKodu(p)).toContain('print(g, p)');
  });

  it('şifre çözmenin Python karşılığı: ALFABE, index + 1 ve [y − 1], harfler yan yana', () => {
    const u = SINIF_H.find((x) => x.id === 'sh-sifre-coz')!;
    const g = u.gorevler.find((x) => x.id === 'sh-coz-3')!;
    const py = pythonKodu(g.cozum, g.dunya);
    expect(py).toContain('ALFABE = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ"');
    expect(py).toContain('M = "BÇAÇÜ"');
    expect(py).toContain('x = ALFABE.index(h) + 1');
    expect(py).toContain('print(ALFABE[y - 1], end="")');
    expect(py).toContain('k = 3');
  });

  it('durmayan döngü tezgâhta "Algoritma durur mu?" iletisini verir', () => {
    const g = SINIF9[0].gorevler.find((x) => x.id === 's9-problem-4')!;
    const iz = calistir(g.baslangic as never, g.dunya, g.hedef);
    expect(iz.sonuc.hata?.tur).toBe('cokUzun');
    expect(sonucIletisi(iz.sonuc, g.dunya, 'bitki')).toContain('Algoritma durur mu?');
  });

  it('kayıt doğrulaması yeni blokları ve bileşik koşulları kabul eder; bozuk olanı reddeder', () => {
    for (const u of LISE) for (const g of u.gorevler) expect(programGecerli(JSON.parse(JSON.stringify(g.cozum))), g.id).toBe(true);
    expect(programGecerli([{ id: 'a', tur: 'yaz', ifadeler: [] }])).toBe(false);
    expect(programGecerli([{ id: 'a', tur: 'eger', kosul: { tur: 'mantik', op: 'xor', sol: 'cikistayim', sag: 'cikistayim' }, govde: [] }])).toBe(false);
  });

  it('gizli sınama: sonucu ezbere yazan kod başka listede yanlış çıkar', () => {
    const g = SINIF9.find((u) => u.id === 's9-baglac')!.gorevler.find((x) => x.id === 's9-baglac-5')!;
    const ezber = programKur([['ata', 'var', 1]]);
    expect(calistir(ezber, g.dunya, g.hedef).sonuc.basarili).toBe(true);
    expect(g.ekSinamalar!.some((s) => !calistir(ezber, s.dunya, s.hedef).sonuc.basarili)).toBe(true);
  });

  it('emoji yok: lise içeriği ve yeni ekran dosyaları', () => {
    expect(JSON.stringify(LISE)).not.toMatch(/\p{Extended_Pictographic}/u);
    for (const d of ['TezgahAlani.tsx', 'PythonGorunumu.tsx', 'python.ts', 'liseOrtak.ts', 'sinifH.ts', 'sinif9.ts', 'sinif10.ts']) {
      expect(readFileSync(join(__dirname, '..', d), 'utf8'), d).not.toMatch(/\p{Extended_Pictographic}/u);
    }
  });

  it('çözümler kısa kalır ve yapısal anahtarları tektir', () => {
    for (const u of LISE) {
      for (const g of u.gorevler) {
        expect(blokSayisi(g.cozum), g.id).toBeLessThanOrEqual(14);
        expect(yapiAnahtari(g.cozum).length, g.id).toBeGreaterThan(0);
      }
    }
  });
});
