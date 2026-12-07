import { describe, expect, it } from 'vitest';
import type { MathObject } from '@/types/math';
import { runCommand } from '../engine';
import { adlariDegistir, noktaAdlari, olusturulanNoktalar, ornegiAdlandir, ornegiHazirla } from '../ornekUyarlama';
import { YARDIM_KONULARI } from '@/components/workspace/yardim/konular';

/*
 * Yardımdaki komut örnekleri kullanıcının tuvaline uyarlanır (kullanıcı, Aralık 2026: "a noktası halihazırda varsa
 * hata veriyor; sırada hangi harf boşta ise o yazsın; bir nokta olmalı ama yoksa eklesin"):
 *  - oluşturduğu ad tuvalde varsa sıradaki boş harf (listede de görünür);
 *  - dayandığı nesne yoksa yalnız eksikler önce eklenir; tuvaldeki nesneler kullanılır, değiştirilmez.
 */

const sahne = (komut: string): MathObject[] => {
  const r = runCommand(komut, [], []);
  if (!r.ok) throw new Error(`${komut}: ${r.message}`);
  return r.objects;
};
const noktalar = (nesneler: readonly MathObject[]) => nesneler.filter((o) => o.type === 'point').map((o) => o.label).sort();
const calistir = (komut: string, nesneler: MathObject[]) => runCommand(komut, nesneler, []);

const A_VAR = sahne('A(5; 5) noktası oluştur');
const ABC = sahne('A(0; 0), B(4; 0) ve C(1; 3) noktalarını oluştur, ABC üçgenini çiz');
const FONKSIYONLU = sahne('f(x) = x^2, a kaydırıcısı oluştur, A(1; 1) noktası oluştur');

describe('ad bulma', () => {
  it('büyük harfli ad öbekleri; "Öklid", "Tales" sözcükleri ad değildir', () => {
    expect(noktaAdlari("ABC'yi A etrafında döndür")).toEqual(['A', 'B', 'C']);
    expect(noktaAdlari('ABC üçgeninde Öklid teoremini uygula')).toEqual(['A', 'B', 'C']);
    expect(noktaAdlari('Tales teoremi şekli çiz')).toEqual([]);
  });

  it('örneğin oluşturduğu noktalar', () => {
    expect(olusturulanNoktalar('A(2; 3) noktası oluştur')).toEqual(['A']);
    expect(olusturulanNoktalar('A(0,0), B(4,0) ve C(2,3) noktalarını oluştur')).toEqual(['A', 'B', 'C']);
    expect(olusturulanNoktalar('koordinatları 2 ve 3 olan A noktası')).toEqual(['A']);
    expect(olusturulanNoktalar('orijine O noktası koy')).toEqual(['O']);
    expect(olusturulanNoktalar("[AB]'nin orta noktası M olsun")).toEqual(['M']);
    expect(olusturulanNoktalar("A'yı P olarak adlandır")).toEqual(['P']);
    // Anılan noktalar oluşturulmaz
    expect(olusturulanNoktalar('AB orta noktasını oluştur')).toEqual([]);
    expect(olusturulanNoktalar("A'yı (3;4)'e taşı")).toEqual([]);
    expect(olusturulanNoktalar('A = (1; 2)')).toEqual([]);
  });

  it('ad değişince kesmeli ek okunuşa uyar', () => {
    expect(adlariDegistir("A'yı (3;4)'e taşı", new Map([['A', 'B']]))).toBe("B'yi (3;4)'e taşı");
    expect(adlariDegistir("C'den geçen doğru", new Map([['C', 'A']]))).toBe("A'dan geçen doğru");
    expect(adlariDegistir("ABC'nin alanı", new Map([['A', 'B'], ['B', 'C'], ['C', 'O']]))).toBe("BCO'nun alanı");
    expect(adlariDegistir("a’yı oynat", new Map(), new Map([['a', 'b']]))).toBe('b’yi oynat');
  });
});

describe('ornegiAdlandir: listede görünen hal', () => {
  it('tuvalde A varsa sıradaki boş harf yazılır', () => {
    expect(ornegiAdlandir('A(2; 3) noktası oluştur', A_VAR)).toBe('B(2; 3) noktası oluştur');
    expect(ornegiAdlandir('A(2; 3) noktası oluştur', ABC)).toBe('D(2; 3) noktası oluştur');
    expect(ornegiAdlandir('A noktası (2,3)', A_VAR)).toBe('B noktası (2,3)');
  });

  it('birkaç nokta oluşturan örnekte sıra korunur, şekil adı da değişir', () => {
    expect(ornegiAdlandir('A(0,0), B(4,0) ve C(2,3) noktalarını oluştur', A_VAR)).toBe('B(0,0), C(4,0) ve D(2,3) noktalarını oluştur');
    expect(ornegiAdlandir('A(0; 0), B(4; 0) ve C(1; 3) noktalarını oluştur, ABC üçgenini çiz', ABC))
      .toBe('D(0; 0), E(4; 0) ve F(1; 3) noktalarını oluştur, DEF üçgenini çiz');
  });

  it('kaydırıcı da: var olan a yerine sıradaki boş harf', () => {
    expect(ornegiAdlandir('a kaydırıcısı oluştur', FONKSIYONLU)).toBe('b kaydırıcısı oluştur');
    expect(ornegiAdlandir('kenarları a, b ve c olan sürgülü üçgen çiz', FONKSIYONLU)).toBe('kenarları b, c ve d olan sürgülü üçgen çiz');
  });

  it('çakışma yoksa ya da örnek var olanı kullanıyorsa dokunulmaz', () => {
    expect(ornegiAdlandir('A(2; 3) noktası oluştur', [])).toBe('A(2; 3) noktası oluştur');
    expect(ornegiAdlandir('AB orta noktasını oluştur', ABC)).toBe('AB orta noktasını oluştur');
    expect(ornegiAdlandir("A'yı (3;4)'e taşı", ABC)).toBe("A'yı (3;4)'e taşı");
    expect(ornegiAdlandir('f(x) = 2x + 1', FONKSIYONLU)).toBe('f(x) = 2x + 1');
  });
});

describe('ornegiHazirla: "Dene" ve örnek seçimi', () => {
  it('oluşturduğu ad tuvalde varsa boş harfle çalışır', () => {
    const h = ornegiHazirla('A(2; 3) noktası oluştur', A_VAR);
    expect(h).toMatchObject({ komut: 'B(2; 3) noktası oluştur', hazirlik: [], calisir: true });
    expect(calistir(h.komut, A_VAR).ok).toBe(true);
  });

  it('eksik nokta önce eklenir; tuvaldeki A kullanılır', () => {
    const h = ornegiHazirla('AB orta noktasını oluştur', A_VAR);
    expect(h.calisir).toBe(true);
    expect(h.hazirlik).toHaveLength(1);
    expect(h.hazirlik[0]).toMatch(/^B\([^)]*\) noktası oluştur$/);
    const r = calistir(h.komut, A_VAR);
    expect(r.ok && noktalar(r.objects)).toEqual(['A', 'B', 'C']);
    // Kullanıcının A'sı yerinde
    expect(r.ok && r.objects.find((o) => o.type === 'point' && o.label === 'A')).toMatchObject({ x: 5, y: 5 });
  });

  it('boş tuvalde örneğin dayandığı her şey eklenir', () => {
    const h = ornegiHazirla('AB orta noktasını oluştur', []);
    expect(h.calisir).toBe(true);
    expect(h.hazirlik.join('\n')).toMatch(/A\(.*\) ve B\(.*\) noktalarını oluştur/);
    expect(ornegiHazirla('Çemberin alanını hesapla', []).hazirlik).toEqual(['Yarıçapı 3 olan çember çiz']);
    expect(ornegiHazirla('f’nin köklerini bul', []).hazirlik).toEqual(['f(x) = x^3 - 3x']);
  });

  it('gerekmeyen adım eklenmez: "AB orta noktası" için üçgen ya da fazladan nokta yok', () => {
    const h = ornegiHazirla('AB orta noktasını oluştur', []);
    expect(h.hazirlik).toHaveLength(1);
    expect(noktaAdlari(h.hazirlik[0])).toEqual(['A', 'B']);
  });

  it('kullanıcının fonksiyonu ve kaydırıcısı yeniden tanımlanmaz', () => {
    expect(ornegiHazirla('f’nin köklerini bul', FONKSIYONLU)).toMatchObject({ komut: 'f’nin köklerini bul', hazirlik: [] });
    const h = ornegiHazirla('f(2) + g(1) hesapla', FONKSIYONLU);
    expect(h.calisir).toBe(true);
    expect(h.hazirlik.some((adim) => /^f\s*\(x\)/.test(adim))).toBe(false);
  });

  it('kendi başına yeterli örnek, tuvaldeki adlarla çakışırsa boş harflerle kurulur', () => {
    expect(ornegiHazirla('ABCDE çokgenini çiz', A_VAR)).toMatchObject({ komut: 'BCDEF çokgenini çiz', calisir: true });
  });

  it('tuvaldeki B örneğe uymuyorsa (çemberin üzerinde değil) örnek kendi noktalarıyla kurulur', () => {
    const h = ornegiHazirla('BD yayını ölç', ABC);
    expect(h.calisir).toBe(true);
    expect(calistir(h.komut, ABC).ok).toBe(true);
  });

  it('hiçbir uyarlama çalışmazsa örnek olduğu gibi döner (motorun iletisi yol gösterir)', () => {
    expect(ornegiHazirla('seçili nesneleri sil', ABC)).toMatchObject({ komut: 'seçili nesneleri sil', hazirlik: [], calisir: false });
  });
});

/**
 * Yardımdaki (araç yardımı ve Keşfet) her komut örneği boş ve dolu tuvalde uyarlanıp çalışır. Hazırlık adımları
 * tuvaldeki nesneleri silmez, yeniden tanımlamaz. Seçim isteyen örnek seçimsiz uyarlanamaz (motor "önce seçin" der).
 */
describe('yardımdaki bütün komut örnekleri tuvalde çalışır', () => {
  const ORNEKLER = [...new Set(YARDIM_KONULARI.flatMap((k) => (k.komutlar ?? []).map((c) => c.ornek)))];
  const SECIM_ISTEYEN = new Set(['seçili nesneleri sil']);
  const DOLU = sahne('A(0; 0), B(4; 0) ve C(1; 3) noktalarını oluştur, ABC üçgenini çiz, f(x) = x^2, a kaydırıcısı oluştur');
  const izler = (nesneler: readonly MathObject[]) => new Map(nesneler.map((o) => [o.id, `${o.type}:${o.label}`]));

  for (const [ad, tuval] of [['boş tuval', [] as MathObject[]], ['dolu tuval', DOLU]] as const) {
    it(ad, () => {
      const once = izler(tuval);
      const calismayan: string[] = [];
      for (const ornek of ORNEKLER) {
        if (SECIM_ISTEYEN.has(ornek)) continue;
        const h = ornegiHazirla(ornek, tuval);
        const r = calistir(h.komut, [...tuval]);
        if (!h.calisir || !r.ok) { calismayan.push(`${ornek} → ${r.ok ? '' : r.message}`); continue; }
        if (h.hazirlik.length) {
          const hazir = calistir(h.hazirlik.join('\n'), [...tuval]);
          expect(hazir.ok, ornek).toBe(true);
          const sonra = izler(hazir.ok ? hazir.objects : []);
          for (const [id, iz] of once) expect(sonra.get(id), `${ornek}: hazırlık ${iz} nesnesini değiştirdi`).toBe(iz);
        }
      }
      expect(calismayan).toEqual([]);
    }, 120_000);
  }
});
