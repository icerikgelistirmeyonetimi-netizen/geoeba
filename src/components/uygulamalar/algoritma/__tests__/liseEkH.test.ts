/**
 * Hazırlık ek üniteleri (TEGM, Aralık 2026: "tek örnek yeterli değil"): her MAT.H.3.x kazanımına ikinci bir ünite.
 * Sanı ve sınama (H.3.1), Gizli notlar (H.3.2), Harflerin yeri (H.3.3).
 */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { calistir } from '../yorumlayici';
import { sonucIletisi } from '../degerlendirme';
import { blokSayisi, programKur, type Program } from '../program';
import { KALIPLAR, kalipBul } from '../kaliplar';
import { KALIPLAR_LISE_H } from '../kaliplarH';
import { UNITELER } from '../mufredat';
import { SINIF_H, adaylar, citSifresi, ikiliTakas, oranlar } from '../sinifH';
import { kaydir, kayanKaydir } from '../liseOrtak';
import type { Gorev } from '../gorev';
import { uniteleriDenetle } from './uniteDenetimi';

const YENI = { 'sh-sani': 'MAT.H.3.1', 'sh-gizli-not': 'MAT.H.3.2', 'sh-yer-degistir': 'MAT.H.3.3' } as const;
const YENI_UNITELER = SINIF_H.filter((u) => u.id in YENI);
const gorev = (id: string): Gorev => SINIF_H.flatMap((u) => u.gorevler).find((g) => g.id === id)!;
const iz = (g: Gorev, p: Program = g.cozum) => calistir(p, g.dunya, g.hedef);
const ileti = (g: Gorev) => sonucIletisi(iz(g, g.baslangic as Program).sonuc, g.dunya, g.bitkiAdi);
const metin = (g: Gorev, p: Program = g.cozum) => iz(g, p).son.cikti.map((o) => (o.harf ? o.parcalar.join('') : o.parcalar.join(', '))).join(ayrac(g));
const ayrac = (g: Gorev) => (g.hedef.cikti?.every((x) => x.length === 1) ? '' : ' | ');

describe('hazırlık ek üniteleri: yer, sayı, kimlik', () => {
  it('altı ünite; her yeni ünite kardeşinin hemen ardında; no 1–6', () => {
    expect(SINIF_H.map((u) => u.id)).toEqual(['sh-oruntu', 'sh-sani', 'sh-sifre-coz', 'sh-gizli-not', 'sh-sifre-kur', 'sh-yer-degistir']);
    expect(SINIF_H.map((u) => u.no)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(YENI_UNITELER).toHaveLength(3);
    for (const u of YENI_UNITELER) {
      const kod = YENI[u.id as keyof typeof YENI];
      expect(u.kazanimlar, u.id).toEqual([kod]);
      for (const g of u.gorevler) expect(g.kazanimlar, g.id).toEqual([kod]);
      // Kardeş ünite (aynı kazanım) hemen önünde
      const i = SINIF_H.indexOf(u);
      expect(SINIF_H[i - 1].kazanimlar, u.id).toEqual([kod]);
    }
  });

  it('5–7 görev, en az bir zorlu, en az üç görev türü; "sh-" önekli tek kimlikler', () => {
    for (const u of YENI_UNITELER) {
      expect(u.id.startsWith('sh-'), u.id).toBe(true);
      expect(u.gorevler.length, u.id).toBeGreaterThanOrEqual(5);
      expect(u.gorevler.length, u.id).toBeLessThanOrEqual(7);
      expect(u.gorevler.filter((g) => g.zorlu).length, u.id).toBe(1);
      expect(u.gorevler.at(-1)!.zorlu, `${u.id}: zorlu görev sonda`).toBe(true);
      expect(new Set(u.gorevler.map((g) => g.tur)).size, u.id).toBeGreaterThanOrEqual(3);
      expect(u.gorevler.some((g) => g.tur === 'hata'), u.id).toBe(true);
      expect(u.gorevler.some((g) => g.tur === 'tahmin'), u.id).toBe(true);
      for (const g of u.gorevler) expect(g.id.startsWith('sh-'), g.id).toBe(true);
    }
    const uniteler = UNITELER.map((u) => u.id);
    expect(new Set(uniteler).size).toBe(uniteler.length);
    const gorevler = UNITELER.flatMap((u) => u.gorevler.map((g) => g.id));
    expect(new Set(gorevler).size).toBe(gorevler.length);
    // Dünya kimlikleri de hazırlıkta tek (gizli sınamalar dahil)
    const dunyalar = SINIF_H.flatMap((u) => u.gorevler.flatMap((g) => [g.dunya.id, ...(g.ekSinamalar ?? []).map((s) => s.dunya.id)]));
    expect(new Set(dunyalar).size).toBe(dunyalar.length);
  });

  it('ortak denetim: çözümler çalışır, hazır kodlar hatalıdır, önceki çözüm bozulur, gizli sınamalar geçer', () => uniteleriDenetle(YENI_UNITELER));

  it('her yeni ünitenin kendi kalıp kartı var (kaliplarH); kart kimlikleri bütün kartlarda tek', () => {
    expect(KALIPLAR_LISE_H.map((k) => k.id)).toEqual(['sani-sina', 'anahtar-dene', 'yerini-degistir']);
    expect(YENI_UNITELER.map((u) => u.kalip)).toEqual(['sani-sina', 'anahtar-dene', 'yerini-degistir']);
    for (const u of YENI_UNITELER) expect(kalipBul(u.kalip)?.kazanildigiYer, u.id).toBe(`Hazırlık · ${u.ad}`);
    const ids = KALIPLAR.map((k) => k.id);
    expect(new Set(ids).size).toBe(ids.length);
    // Kartın örnek kodu kendi açıklamasını doğrular
    const [, anahtar, yer] = KALIPLAR_LISE_H;
    const ornek = (p: Program, metin: string) =>
      calistir(p, { id: 'k', ad: 'k', bitkiler: [], tezgah: { listeler: [{ ad: 'M', harfler: metin }] } }, {}).son.cikti.map((o) => o.parcalar.join(''));
    expect(ornek(anahtar.ornek, 'CFC').join('')).toBe('1B1E1B2A2D2A3Z3Ç3Z');
    expect(ornek(yer.ornek, 'KANTİNDE').join('')).toBe('KNİDATNE');
  });

  it('kapak görselleri: her yeni ünitenin açık ve koyu kapağı var', () => {
    const klasor = join(__dirname, '..', '..', '..', '..', '..', 'public', 'algoritma', 'kapak');
    for (const u of YENI_UNITELER) {
      expect(existsSync(join(klasor, `${u.id}.webp`)), u.id).toBe(true);
      expect(existsSync(join(klasor, `${u.id}-koyu.webp`)), `${u.id}-koyu`).toBe(true);
    }
  });

  it('emoji yok: ek ünite ve kart dosyaları', () => {
    expect(JSON.stringify(YENI_UNITELER)).not.toMatch(/\p{Extended_Pictographic}/u);
    for (const d of ['sinifH.ts', 'kaliplarH.ts']) expect(readFileSync(join(__dirname, '..', d), 'utf8'), d).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});

describe('yardımcılar', () => {
  it('çit şifresi ve ikili takas', () => {
    expect(citSifresi('KANTİNDE', 2)).toBe('KNİDATNE');
    expect(citSifresi('BAHÇEDE', 2)).toBe('BHEEAÇD');
    expect(citSifresi('MATEMATİK', 3)).toBe('METAMİTAK');
    expect(citSifresi('KANTİNDE', 3)).toBe('KTDAİENN');
    expect(citSifresi('KALEM', 1)).toBe('KALEM');
    expect(ikiliTakas('MEKTUP')).toBe('EMTKPU');
    expect(ikiliTakas('KİTAP')).toBe('İKATP');
    // İkili takas kendi kendisinin tersidir
    for (const s of ['BULUŞALIM', 'DEFTER', 'A', '']) expect(ikiliTakas(ikiliTakas(s))).toBe(s);
  });

  it('bütün anahtarlar: her k için k geri kaydırılmış harfler; SALON yalnız k = 4 dalında', () => {
    const l = adaylar(kaydir('SALON', 4), 6);
    expect(l).toHaveLength(30);
    expect(l.slice(15, 20)).toEqual(['(4, S)', '(4, A)', '(4, L)', '(4, O)', '(4, N)']);
    expect(adaylar('CFC', 3)).toEqual(['(1, B)', '(1, E)', '(1, B)', '(2, A)', '(2, D)', '(2, A)', '(3, Z)', '(3, Ç)', '(3, Z)']);
  });

  it('ardışık terimlerin oranı: yorumlayıcının yuvarlamasıyla, virgüllü', () => {
    expect(oranlar(1, 2, 5)).toEqual(['(2, 2)', '(3, 1,5)', '(5, 1,67)', '(8, 1,6)', '(13, 1,625)']);
    expect(oranlar(2, 1, 2)).toEqual(['(1, 0,5)', '(3, 3)']);
  });
});

describe('Sanı ve sınama (MAT.H.3.1)', () => {
  it('kâğıt katlama: + 1 hatalı, × 2 doğru; 10 katlamada 1024 katman', () => {
    const g = gorev('sh-sani-1');
    expect(metin(g)).toBe('0, 1 | 1, 2 | 2, 4 | 3, 8 | 4, 16 | 5, 32');
    expect(ileti(g)).toBe('Çıktının 3. öğesi yanlış: (2, 3) yazıldı. O turu adım adım izle.');
    expect(g.soru!.cevap(iz(g))).toBe(1024);
  });

  it('tek sayıların toplamı 36 (tahmin); sanı 8 terimde sınanır, önceki kod bozulur', () => {
    const t = gorev('sh-sani-2');
    expect(t.tahmin!.cevap(iz(t))).toBe(36);
    const s = gorev('sh-sani-3');
    expect(metin(s).split(' | ').at(-1)).toBe('8, 64, 64');
    expect(iz(s, t.cozum).sonuc.basarili).toBe(false);
  });

  it('merdiven yolları: eski değer kaybolunca kod 2 katına çıkarır (hatayı bul)', () => {
    const g = gorev('sh-sani-4');
    expect(ileti(g)).toBe('Çıktı 1, 2, 3, 5, 8, 13 olmalıydı; program 1, 2, 4, 8, 16, 32 yazdırdı.');
    expect(metin(g)).toBe('1 | 2 | 3 | 5 | 8 | 13');
  });

  it('çemberde bölgeler: sanı 6. noktada bozulur (31 ≠ 32)', () => {
    const g = gorev('sh-sani-5');
    expect(metin(g).split(' | ').at(-1)).toBe('31, 32');
    expect(g.soru!.cevap(iz(g))).toBe(6);
    expect(g.basari(iz(g))).toContain('Sanı 32 diyor, sayılan 31');
  });

  it('oran 1,62’ye yaklaşır; gizli sınama başka başlangıç değerleriyle', () => {
    const g = gorev('sh-sani-6');
    expect(metin(g).split(' | ').slice(-2)).toEqual(['21, 1,62', '34, 1,62']);
    expect(ileti(g)).toBe('Çıktı boş kaldı: Program hiçbir şey yazdırmadı.');
    // YAZDIR güncellemelerden sonra gelirse ilk sütun (3, 1,5) olur
    const sonra = programKur([['kez', 7, [['ata', 'c', ['a', '+', 'b']], ['ata', 'a', 'b'], ['ata', 'b', 'c'], ['yaz', ['b', ['b', '÷', 'a']]]]]]);
    expect(iz(g, sonra).sonuc.basarili).toBe(false);
  });
});

describe('Gizli notlar (MAT.H.3.2)', () => {
  it('hazine avının yerleri: KANTİN → BAHÇE → SERA → SALON → DOLAP → KUPA', () => {
    expect(['sh-not-1', 'sh-not-2', 'sh-not-3', 'sh-not-5', 'sh-not-6'].map((id) => metin(gorev(id)))).toEqual(['KANTİN', 'BAHÇE', 'SERA', 'DOLAP', 'KUPA']);
    const kaba = gorev('sh-not-4');
    expect(kaba.basari(iz(kaba))).toContain('yalnız k = 4 dalında anlamlı bir sözcük var: SALON');
  });

  it('iki kat kodunda önceki kod anlamsız harfler yazar; süslü notta kod süs harfleri yazar', () => {
    const g2 = gorev('sh-not-2');
    expect(sonucIletisi(iz(g2, gorev('sh-not-1').cozum).sonuc, g2.dunya, 'bitki')).toBe('Çıktının 1. harfi yanlış: «ÇBPGİ» anlamlı değil. Kodu adım adım izle.');
    expect(ileti(gorev('sh-not-3'))).toBe('Çıktının 1. harfi yanlış: «PHJC» anlamlı değil. Kodu adım adım izle.');
  });

  it('bütün anahtarlar ağaçta: 6 dal × 5 harf; tek anahtarlı kod yetmez', () => {
    const g = gorev('sh-not-4');
    expect(g.dunya.tezgah?.cikti).toBe('agac');
    expect(iz(g).son.cikti).toHaveLength(30);
    expect(ileti(g)).toBe('Çıktının 1. öğesi yanlış: U yazıldı. O turu adım adım izle.');
  });

  it('25 ileri = 4 geri (tahmin: D, 5); artan anahtar örnek çiftten bulunur', () => {
    const g = gorev('sh-not-5');
    expect(g.tahmin!.cevap(iz(g))).toBe(5);
    const z = gorev('sh-not-6');
    expect(kayanKaydir('ELMA', 1)).toBe('FNÖD');
    expect(ileti(z)).toBe('Çıktının 2. harfi yanlış: «KÜSÇ» anlamlı değil. Kodu adım adım izle.');
    // Zorlu görevde "k ← k + 1" şablonu verilmez; k ← 1 bloğundan kurulur
    expect(z.aracKutusu.filter((s) => s.tur === 'ata' && s.degisken === 'k')).toHaveLength(1);
  });
});

describe('Harflerin yeri (MAT.H.3.3)', () => {
  it('iki raylı çit; sayaç sıfırlanmazsa 7 harfte 2. raya yine 1. rayın harfleri gelir', () => {
    const g = gorev('sh-yer-1');
    expect(metin(g)).toBe('KNİDATNE');
    expect(ileti(g)).toBe('Çıktı KNİDATNE olmalıydı; program KNİD yazdırdı.');
    const h = gorev('sh-yer-2');
    expect(ileti(h)).toBe('Çıktı BHEEAÇD olmalıydı; program BHEEBHEE yazdırdı.');
    // Aynı hatalı kod 8 harfte doğru çalışır: hata yalnız tek sayıda harfte görünür
    expect(iz(g, h.baslangic as Program).sonuc.basarili).toBe(true);
  });

  it('ikili takas: tek kalan harf; kendi kendini çözer (tahmin: B, 2)', () => {
    expect(ileti(gorev('sh-yer-3'))).toBe('Çıktı EMTKPU olmalıydı; program MEKTUP yazdırdı.');
    const k4 = gorev('sh-yer-4');
    expect(sonucIletisi(iz(k4, gorev('sh-yer-3').cozum).sonuc, k4.dunya, 'bitki')).toBe('Çıktı İKATP olmalıydı; program İKAT yazdırdı.');
    const t = gorev('sh-yer-5');
    expect(metin(t)).toBe('BULUŞALIM');
    expect(t.tahmin!.cevap(iz(t))).toBe(2);
  });

  it('üç raylı çit: iç içe döngüyle 6 blok; her ray için ayrı döngü 8 blok sınırını aşar', () => {
    const g = gorev('sh-yer-6');
    expect(metin(g)).toBe('GMREEİOT');
    expect(blokSayisi(g.cozum)).toBe(6);
    const ray = (r: number) => [['ata', 'i', 0], ['herEleman', 'h', 'M', [['ata', 'i', ['i', '+', 1]], ['eger', [['i', 'mod', 3], '=', r], [['yaz', ['h']]]]]]] as const;
    const uzun = programKur([...ray(1), ...ray(2), ...ray(0)] as never);
    expect(iz(g, uzun).sonuc.basarili).toBe(true);
    expect(blokSayisi(uzun)).toBeGreaterThan(g.enCokBlok!);
  });
});
