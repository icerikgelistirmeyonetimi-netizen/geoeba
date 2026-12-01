import { describe, expect, it } from 'vitest';
import type { MathObject } from '@/types/math';
import type { ToolMode } from '@/types/workspace';
import { runCommand } from '@/math/commands/engine';
import { KESFET_KATEGORILERI, KESFET_KONULARI } from '../konular/kesfet';
import { kademeAracKisayollari } from '../konular/kesfet-baslarken';
import { KADEME_KIMLIKLERI, aracGorunurMu, aracSecilebilirMi, type KademeId } from '../../kademeDuzeyleri';
import { TOOL_SHORTCUTS } from '../../toolShortcuts';
import type { YardimKademesi, YardimKonusu } from '../yardimTurleri';
import { yardimAra } from '../yardimSecimi';

/*
 * Keşfet içeriğinin sözleşmesi (yardimTurleri.ts) ve doğruluğu:
 *  - kimlikler tekil, diğer konuların bağlandığı kimlikler var, kategoriler bilinen sırada;
 *  - her konu / bölüm / komut / sağ tık / görsel geçerli ve boş olmayan kademeler taşır, alt öğenin kademeleri konununkinin
 *    alt kümesidir;
 *  - her komut örneği (ve metinlerde «…» içinde önerilen komutlar) komut motorunda gerçekten çalışır; komutla seçilen
 *    araç o kademede seçilebilir;
 *  - bir kademede görünen metin o kademenin kapsamı dışındaki özellikleri anmaz (ilkokulda sürgü, fonksiyon, eksen …);
 *  - emoji yok; görsel adları tekil, 'kesfet-' önekli, kebab-case .webp.
 */

const GEREKLI_KIMLIKLER = [
  'kesfet-paylasma', 'kesfet-kaydetme-indirme', 'kesfet-fonksiyon-yazimi', 'kesfet-polinom', 'kesfet-yazarak-komut',
  'kesfet-yazi-formul', 'kesfet-olcme', 'kesfet-donusumler', 'kesfet-surgu-animasyon', 'kesfet-3b',
];

const KADEMELER = new Set<string>(KADEME_KIMLIKLERI);
const EMOJI = /\p{Extended_Pictographic}/u;

/* ------------------------------------------------------------------ yardımcılar */

/** Konunun bir kademede görünen bütün metinleri (başlık, özet, bölümler, görsel açıklamaları, komutlar, sağ tık) */
function gorunenMetinler(konu: YardimKonusu, kademe: KademeId): string[] {
  if (!konu.kademeler.includes(kademe)) return [];
  const uygun = (k?: readonly YardimKademesi[]) => !k || k.includes(kademe);
  const metinler: string[] = [konu.baslik, konu.ozet];
  for (const b of konu.bolumler) {
    if (!uygun(b.kademeler)) continue;
    metinler.push(b.baslik, b.metin ?? '', ...(b.maddeler ?? []), ...(b.adimlar ?? []));
    if (b.gorsel && uygun(b.gorsel.kademeler)) metinler.push(b.gorsel.aciklama);
  }
  for (const k of konu.komutlar ?? []) if (uygun(k.kademeler)) metinler.push(k.ornek, k.aciklama ?? '');
  for (const s of konu.sagTik ?? []) if (uygun(s.kademeler)) metinler.push(s.nesne, ...s.maddeler);
  return metinler.filter(Boolean);
}

/** Konudaki bütün metinler (kademeden bağımsız; emoji ve biçim denetimi için) */
function butunMetinler(konu: YardimKonusu): string[] {
  return [
    konu.id, konu.kategori, konu.baslik, konu.ozet, ...konu.anahtarSozcukler, ...(konu.ilgili ?? []),
    ...konu.bolumler.flatMap((b) => [b.baslik, b.metin ?? '', ...(b.maddeler ?? []), ...(b.adimlar ?? []),
      ...(b.gorsel ? [b.gorsel.dosya, b.gorsel.aciklama, b.gorsel.cekim] : [])]),
    ...(konu.komutlar ?? []).flatMap((k) => [k.ornek, k.aciklama ?? '']),
    ...(konu.sagTik ?? []).flatMap((s) => [s.nesne, ...s.maddeler]),
  ].filter(Boolean);
}

/* ------------------------------------------------------------------ komut motoru sahnesi */

/** Örneklerin çoğunun çalıştığı sahne: A, B, C, D, O noktaları, ABC üçgeni ve f(x) = x³ − 3x */
const TEMEL = 'A(-2; 1), B(0; -1), C(2; 3), D(4; 0) ve O(0; 0) noktalarını oluştur, ABC üçgenini çiz, f(x) = x^3 - 3x';
const CEMBERLI = 'M(0; 0) ve P(6; 0) noktalarını oluştur, M merkezli yarıçapı 3 olan çember çiz';

/** Temel sahne dışında hazırlık isteyen örnekler (boş dize: boş tuval) */
const HAZIRLIK: Record<string, string> = {
  'A(2; 3) noktası oluştur': '',
  'A(0,0), B(4,0) ve C(2,3) noktalarını oluştur': '',
  'A(0; 0), B(4; 0) ve C(1; 3) noktalarını oluştur, ABC üçgenini çiz': '',
  'Pisagor şekli çiz': '',
  'dik kenarları 6 ve 8 olan Öklid üçgeni çiz': '',
  'parabolün tepe noktasını bul': 'f(x) = x^2 - 4x + 3',
  'h(x) = f(g(x))': `${TEMEL}, g(x) = x + 1`,
  'f ve g fonksiyonlarının kesişim noktalarını bul': `${TEMEL}, g(x) = x`,
  'g nin tanım kümesini x >= 0 olarak kısıtla': `${TEMEL}, g(x) = x^2`,
  'g’nin tanım kümesini x >= 0 olarak kısıtla': `${TEMEL}, g(x) = x^2`,
  'g’nin periyodu kaç': `${TEMEL}, g(x) = sin(x)`,
  'f(2) + g(1) hesapla': `${TEMEL}, g(x) = x`,
  'P = (a + h; f(a + h))': `${TEMEL}, a = 1, h = 0,5`,
  'Q = (a - h; f(a - h))': `${TEMEL}, a = 1, h = 0,5`,
  "f'nin tanım aralığını [0; t] yap": `${TEMEL}, t = 2`,
  'f(x) = sin(x), 0 <= x <= t': `${TEMEL}, t = 2`,
  "a'yı oynat": `${TEMEL}, a kaydırıcısı oluştur`,
  'a’yı oynat': `${TEMEL}, a kaydırıcısı oluştur`,
  'a kaydırıcısının hızını 2 yap': `${TEMEL}, a kaydırıcısı oluştur`,
  'a kaydırıcısını salınan yap': `${TEMEL}, a kaydırıcısı oluştur`,
  'k’nın animasyon yönünü azalan yap': `${TEMEL}, k kaydırıcısı oluştur`,
  'a için girdi kutusu ekle': `${TEMEL}, a kaydırıcısı oluştur`,
  'BD yayını ölç': 'A(0; 0), B(3; 0), C(0; 3) ve D(-3; 0) noktalarını oluştur, A merkezli B noktasından geçen çember çiz',
  'C noktasını AB doğrusuna kilitle': `${TEMEL}, AB doğrusunu çiz`,
  'AB doğrusunun eğimi kaç': `${TEMEL}, AB doğrusunu çiz`,
  'AB doğru parçası üzerinde bir nokta al': `${TEMEL}, AB doğru parçası çiz`,
  "AB'nin uzunluğunu 5 yap": `${TEMEL}, AB doğru parçası çiz`,
  'P noktasından çembere teğet doğru çiz': CEMBERLI,
  'çevre açı teoremini göster': CEMBERLI,
  'yazıyı "Merhaba" olarak değiştir': `${TEMEL}, "Soru" yazısı ekle`,
  'ABC üçgeninin Euler doğrusunu çiz': 'A(0; 0), B(6; 0) ve C(2; 4) noktalarını oluştur, ABC üçgenini çiz',
  'sinüs teoremini göster': 'A(0; 0), B(6; 0) ve C(2; 4) noktalarını oluştur, ABC üçgenini çiz',
};

/**
 * Konu metinlerinde «…» içinde kullanıcıya önerilen komutlar (komut listesinde ayrıca bulunmayanlar dahil). Metne yeni
 * bir komut cümlesi eklenince buraya da eklenir; hepsi motorda çalışmalıdır.
 */
const METINDEKI_KOMUTLAR = [
  'yardım', 'neler yapabilirsin?', '2 adım geri al', 'yinele',
  'yazıları büyüt', 'noktaları küçült', 'çizgileri kalınlaştır', 'etiket kutularını göster',
  'f fonksiyonunu kırmızı yap', 'f fonksiyonunun kalınlığı 5 olsun',
  'f(5) kaç', 'f’nin 4’teki değeri nedir', 'x = 2 iken f kaç', 'f(2) + g(1) hesapla', 'a = f(2)', '(2, f(2)) noktasını çiz',
  'f’nin tanım aralığını [-1; 3) yap', 'f’yi -2 ile 2 arasında çiz', 'g’nin tanım kümesini x >= 0 olarak kısıtla',
  'f’nin tanım aralığını kaldır', 't = 0',
  'a = 1', '0 ile 1 arasında adımı 0,01 olan h kaydırıcısı oluştur', 'P = (a + h; f(a + h))', 'Q = (a - h; f(a - h))',
  'x^2/9 + y^2/4 <= 1', 'x^2 + y^2 - 4x + 6y - 12 = 0', 'x^2/16 + y^2/9 = 1 elipsini çiz',
  'f’nin uç değerlerini işaretle', 'f’nin köklerini bul', 'g’nin periyodu kaç', 'f’nin en büyük değeri kaç',
  'f(x) = x^3 - 2x + 1', 'ABC’yi A merkezli 2 kat büyüt', 'ABC’yi O merkezli 1/2 oranında küçült',
  'ABC üçgenine k = 3 homotetisi uygula', 'a’yı oynat', 'k’nın animasyon yönünü azalan yap', 'sürgülü dik üçgen çiz',
  'sürgülü kare çiz', 'ABC’yi (a; b) vektörüyle ötele', 'ABC üçgenini a birim sağa b birim yukarı ötele',
  'kosinüs teoremini canlı göster', 'sürgülü sinüs fonksiyonu çiz',
  'kenar uzunluğu 4 olan kare çiz', 'yarıçapı 3 olan çember çiz', 'üçgenin alanını göster', 'ABC’nin alanı kaç?',
  'A ile B arasındaki mesafe nedir', 'üçgen çizip alanını göster',
  'A(0; 0), B(4; 0) ve C(1; 3) noktalarını oluştur, ABC üçgenini çiz',
  'dörtte üç kesrini çiz', '2/5’i şerit modeliyle göster', '4 x 3 alan modeli oluştur', 'yakınlaştır', 'ızgarayı gizle',
  'kalemle çiz', 'cetveli getir', 'resim ekle',
  'yarıçapı üç olan çember çiz', 'kenarları üç dört ve beş olan üçgen çiz', 'A noktasını sil', 'y eşittir iki x artı bir',
  'x kare fonksiyonunu çiz', 'üç bölü dört kesrini göster',
  'a = 2', 'f(x) = a*x^2', 'f(x) = sin(x), 0 <= x <= t', 'f(x) = x^2 - 4', 'f’nin görüntü kümesi nedir',
  'g(x) = f(x - 2) + 1', 't = 2', 'x = 0 doğrusunu çiz',
];

const sahneOnbellegi = new Map<string, MathObject[]>();
function sahne(hazirlik: string): MathObject[] {
  const hazir = sahneOnbellegi.get(hazirlik);
  if (hazir) return hazir;
  let nesneler: MathObject[] = [];
  if (hazirlik) {
    const r = runCommand(hazirlik, [], []);
    if (!r.ok) throw new Error(`Hazırlık komutu çalışmadı (“${hazirlik}”): ${r.message}`);
    nesneler = r.objects;
  }
  sahneOnbellegi.set(hazirlik, nesneler);
  return nesneler;
}

/** "seçili …" örnekleri için seçim: şekil isteniyorsa ilk çokgen, değilse ilk üç nokta */
function secim(ornek: string, nesneler: MathObject[]): string[] {
  if (!/seçili/i.test(ornek)) return [];
  if (/şekl|üçgen/i.test(ornek)) return nesneler.filter((o) => o.type === 'polygon').slice(0, 1).map((o) => o.id);
  return nesneler.filter((o) => o.type === 'point').slice(0, 3).map((o) => o.id);
}

function calistir(ornek: string) {
  const nesneler = sahne(HAZIRLIK[ornek] ?? TEMEL);
  return runCommand(ornek, nesneler, secim(ornek, nesneler));
}

const KOMUTLAR = KESFET_KONULARI.flatMap((konu) =>
  (konu.komutlar ?? []).map((k) => ({ konu: konu.id, ornek: k.ornek, kademeler: k.kademeler ?? konu.kademeler })),
);

/* ------------------------------------------------------------------ testler */

describe('Keşfet konuları: kimlikler ve kategoriler', () => {
  it('kimlikler tekil, kesfet- önekli ve türü kesfet', () => {
    const kimlikler = KESFET_KONULARI.map((k) => k.id);
    expect(new Set(kimlikler).size).toBe(kimlikler.length);
    for (const konu of KESFET_KONULARI) {
      expect(konu.id).toMatch(/^kesfet-[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(konu.tur).toBe('kesfet');
      expect(konu.arac).toBeUndefined();
    }
  });

  it('diğer konuların bağlandığı kimliklerin hepsi var', () => {
    const kimlikler = new Set(KESFET_KONULARI.map((k) => k.id));
    for (const id of GEREKLI_KIMLIKLER) expect(kimlikler.has(id), id).toBe(true);
  });

  it('kategoriler bilinen listededir ve konular kategori sırasıyla gelir', () => {
    const sira = KESFET_KONULARI.map((k) => KESFET_KATEGORILERI.indexOf(k.kategori));
    expect(sira.every((i) => i >= 0)).toBe(true);
    expect([...sira].sort((a, b) => a - b)).toEqual(sira);
  });

  it('ilgili bağlantılar var olan Keşfet konularına ya da geçerli araç kimliklerine gider', () => {
    const kimlikler = new Set(KESFET_KONULARI.map((k) => k.id));
    for (const konu of KESFET_KONULARI) {
      for (const id of konu.ilgili ?? []) {
        expect(id, `${konu.id} → ${id}`).not.toBe(konu.id);
        if (id.startsWith('kesfet-')) expect(kimlikler.has(id), `${konu.id} → ${id}`).toBe(true);
        else expect(Object.keys(TOOL_SHORTCUTS), `${konu.id} → ${id}`).toContain(id.replace(/^arac-/, ''));
      }
      expect(new Set(konu.ilgili ?? []).size).toBe((konu.ilgili ?? []).length);
    }
  });
});

describe('Keşfet konuları: içerik biçimi', () => {
  it('her konunun başlığı, özeti, anahtar sözcükleri ve bölümleri dolu', () => {
    for (const konu of KESFET_KONULARI) {
      expect(konu.baslik.trim(), konu.id).not.toBe('');
      expect(konu.ozet.trim(), konu.id).not.toBe('');
      expect(konu.anahtarSozcukler.length, konu.id).toBeGreaterThanOrEqual(5);
      expect(konu.bolumler.length, konu.id).toBeGreaterThan(0);
      for (const b of konu.bolumler) {
        expect(b.baslik.trim(), `${konu.id}: bölüm başlığı`).not.toBe('');
        const icerik = (b.metin?.trim() ? 1 : 0) + (b.maddeler?.length ?? 0) + (b.adimlar?.length ?? 0) + (b.gorsel ? 1 : 0);
        expect(icerik, `${konu.id} / ${b.baslik}`).toBeGreaterThan(0);
      }
      for (const s of konu.sagTik ?? []) expect(s.maddeler.length, `${konu.id} / ${s.nesne}`).toBeGreaterThan(0);
    }
  });

  it('metinlerde emoji, baştaki / sondaki boşluk ya da çift boşluk yok', () => {
    for (const konu of KESFET_KONULARI) {
      for (const metin of butunMetinler(konu)) {
        expect(metin, `${konu.id}: ${metin}`).not.toMatch(EMOJI);
        expect(metin, `${konu.id}: ${metin}`).toBe(metin.trim());
        expect(metin, `${konu.id}: ${metin}`).not.toMatch(/ {2}/);
      }
    }
  });

  it('« » tırnakları dengeli', () => {
    for (const konu of KESFET_KONULARI) {
      for (const metin of butunMetinler(konu)) {
        expect((metin.match(/«/g) ?? []).length, `${konu.id}: ${metin}`).toBe((metin.match(/»/g) ?? []).length);
      }
    }
  });
});

describe('Keşfet konuları: kademeler', () => {
  const gecerli = (k: readonly string[] | undefined, ad: string, ust: readonly string[]) => {
    if (k === undefined) return;
    expect(k.length, ad).toBeGreaterThan(0);
    expect(new Set(k).size, ad).toBe(k.length);
    for (const d of k) {
      expect(KADEMELER.has(d), `${ad}: ${d}`).toBe(true);
      expect(ust, `${ad}: ${d} konunun kademelerinde yok`).toContain(d);
    }
  };

  it('konu, bölüm, görsel, komut ve sağ tık kademeleri geçerli ve konunun kademelerinin alt kümesi', () => {
    for (const konu of KESFET_KONULARI) {
      expect(konu.kademeler.length, konu.id).toBeGreaterThan(0);
      gecerli(konu.kademeler, konu.id, KADEME_KIMLIKLERI);
      for (const b of konu.bolumler) {
        gecerli(b.kademeler, `${konu.id} / ${b.baslik}`, konu.kademeler);
        if (b.gorsel) gecerli(b.gorsel.kademeler, `${konu.id} / ${b.baslik} / görsel`, b.kademeler ?? konu.kademeler);
      }
      for (const k of konu.komutlar ?? []) gecerli(k.kademeler, `${konu.id} / ${k.ornek}`, konu.kademeler);
      for (const s of konu.sagTik ?? []) gecerli(s.kademeler, `${konu.id} / ${s.nesne}`, konu.kademeler);
    }
  });

  it('konunun her kademesinde en az bir bölüm görünür', () => {
    for (const konu of KESFET_KONULARI) {
      for (const kademe of konu.kademeler) {
        const gorunen = konu.bolumler.filter((b) => !b.kademeler || b.kademeler.includes(kademe));
        expect(gorunen.length, `${konu.id} (${kademe})`).toBeGreaterThan(0);
      }
    }
  });

  it('her kademenin kendi Keşfet konuları var ve polinom yalnız lisede', () => {
    for (const kademe of KADEME_KIMLIKLERI) {
      expect(KESFET_KONULARI.filter((k) => k.kademeler.includes(kademe)).length, kademe).toBeGreaterThanOrEqual(10);
    }
    const kimlik = (id: string) => KESFET_KONULARI.find((k) => k.id === id)!;
    expect(kimlik('kesfet-polinom').kademeler).toEqual(['lise']);
    expect(kimlik('kesfet-surgu-animasyon').kademeler).not.toContain('ilkokul');
    expect(kimlik('kesfet-fonksiyon-yazimi').kademeler).not.toContain('ilkokul');
  });

  it('ilkokulda görünen hiçbir metin sürgü, fonksiyon, polinom, koordinat, eksen ya da derece anmaz', () => {
    const YASAK = /kaydırıcı|sürgü|fonksiyon|polinom|koordinat|eksen|derece|trigonometri|tanım aralığı|cebir/i;
    for (const konu of KESFET_KONULARI) {
      for (const metin of gorunenMetinler(konu, 'ilkokul')) expect(metin, `${konu.id}: ${metin}`).not.toMatch(YASAK);
      if (konu.kademeler.includes('ilkokul')) {
        for (const s of konu.anahtarSozcukler) expect(s, `${konu.id}: ${s}`).not.toMatch(/kaydırıcı|sürgü|fonksiyon|polinom/i);
      }
    }
  });

  it('ortaokulda görünen metin lise konularını (polinom, trigonometri, tanım aralığı, limit …) anmaz', () => {
    const YASAK = /polinom|trigonometri|sinüs|kosinüs|tanım aralığı|parametrik|limit|türev|logaritma|homoteti/i;
    // Ortaokulda olmayan araçların adları (büyük harfle: «Girdi» kutusu Cebir panelinindir, Girdi Kutusu aracı değil)
    const ARACLAR = /Dönel Cisim|Trig\. Oranlar|Girdi Kutusu|Simetri Keşfet|Döndürme aracı|Kalem/;
    for (const konu of KESFET_KONULARI) {
      for (const metin of gorunenMetinler(konu, 'ortaokul')) {
        expect(metin, `${konu.id}: ${metin}`).not.toMatch(YASAK);
        expect(metin, `${konu.id}: ${metin}`).not.toMatch(ARACLAR);
      }
    }
  });

  it('lisede görünen metin lisede olmayan araçları (Cetvel, Alanı Modelle, Kesir Göster, Kalem) anmaz', () => {
    const YASAK = /Cetvel|cetveli|Alanı Modelle|alan modeli|Kesir Göster|kesir modeli|Kalem|kalemle|Şekli Döndür/;
    for (const konu of KESFET_KONULARI) {
      for (const metin of gorunenMetinler(konu, 'lise')) expect(metin, `${konu.id}: ${metin}`).not.toMatch(YASAK);
    }
  });

  it('bir kademede anılan araç adları o kademenin panelinde bulunur', () => {
    // Ayırt edici araç adları → araç kimliği (genel sözcükler, "Doğru", "Çember", "Yansıt" gibi, denetlenmez)
    const ADLAR: Record<string, ToolMode> = {
      'Alanı Modelle': 'area_model', Cetvel: 'ruler', Kalem: 'pen', 'Trig. Oranlar': 'trig_ratios', 'Oranda Böl': 'divide_ratio',
      'Girdi Kutusu': 'input_box', 'İşaret Kutusu': 'checkbox', 'Simetri Keşfet': 'symmetry', 'Kesir Göster': 'fraction',
      '3 Noktalı Çember': 'circle_3points', Pergel: 'compass', Kesiştir: 'intersect', 'Orta Dikme': 'perp_bisector',
      'Paralel Doğru': 'parallel', 'Dik Doğru': 'perpendicular', 'Eğim Ölç': 'measure_slope', 'Yay Ölç': 'measure_arc',
      'Alanı Bul': 'measure_area', 'Açı Oluştur': 'angle', 'Yarıçapla Çember': 'circle_radius', 'Öteleme aracı': 'translate',
      'Döndürme aracı': 'rotate', 'Fonksiyon aracı': 'function', 'Sürgü aracı': 'slider', 'Doğru Parçası aracı': 'segment',
      'Çevre Hesapla': 'measure_perimeter', 'Birimle Ölç': 'unit_measure',
    };
    for (const konu of KESFET_KONULARI) {
      for (const kademe of KADEME_KIMLIKLERI) {
        const metin = gorunenMetinler(konu, kademe).join('\n');
        for (const [ad, arac] of Object.entries(ADLAR)) {
          if (!metin.includes(ad)) continue;
          expect(aracGorunurMu(kademe, arac), `${konu.id} (${kademe}) «${ad}» anıyor`).toBe(true);
        }
      }
    }
  });
});

describe('Keşfet konuları: görseller', () => {
  const gorseller = KESFET_KONULARI.flatMap((konu) => konu.bolumler.flatMap((b) => (b.gorsel ? [{ konu: konu.id, ...b.gorsel }] : [])));

  it('görsel adları tekil, kesfet- önekli, kebab-case .webp; açıklama ve çekim tarifi dolu', () => {
    expect(gorseller.length).toBeGreaterThanOrEqual(20);
    expect(new Set(gorseller.map((g) => g.dosya)).size).toBe(gorseller.length);
    for (const g of gorseller) {
      expect(g.dosya, g.konu).toMatch(/^kesfet-[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/);
      expect(g.aciklama.trim().length, g.dosya).toBeGreaterThan(5);
      expect(g.cekim.trim().length, g.dosya).toBeGreaterThan(30);
      expect(g.cekim, g.dosya).toMatch(/İlkokul|Ortaokul|Lise/);
    }
  });
});

describe('Keşfet konuları: komut örnekleri motorda çalışır', () => {
  it('komut örnekleri konu içinde tekil', () => {
    for (const konu of KESFET_KONULARI) {
      const ornekler = (konu.komutlar ?? []).map((k) => k.ornek);
      expect(new Set(ornekler).size, konu.id).toBe(ornekler.length);
    }
  });

  it.each(KOMUTLAR.map((k) => [`${k.konu}: ${k.ornek}`, k] as const))('%s', (_ad, { ornek, kademeler }) => {
    const sonuc = calistir(ornek);
    if (!sonuc.ok) throw new Error(`“${ornek}” çalışmadı: ${sonuc.message}`);
    // Komutla seçilen araç (ya da açılan pencere) her kademede o kademenin panelinde olmalı
    for (const eylem of sonuc.actions) {
      for (const kademe of kademeler) {
        if (eylem.kind === 'selectTool') expect(aracSecilebilirMi(kademe, eylem.tool), `${ornek} (${kademe}) → ${eylem.tool}`).toBe(true);
        if (eylem.kind === 'openDialog' && (eylem.dialog === 'function' || eylem.dialog === 'slider')) {
          expect(aracGorunurMu(kademe, eylem.dialog), `${ornek} (${kademe}) → ${eylem.dialog}`).toBe(true);
        }
      }
    }
  });

  it.each(METINDEKI_KOMUTLAR)('metindeki komut: %s', (ornek) => {
    const sonuc = calistir(ornek);
    if (!sonuc.ok) throw new Error(`“${ornek}” çalışmadı: ${sonuc.message}`);
  });

  /*
   * Yazım kuralı: metinlerde yazılacak komut cümlesi “…” (çift tırnak), arayüz adı ve arama sözcüğü «…» içinde durur
   * (komut motorunun kendi iletileri de komutları “…” ile verir). “…” içindeki her cümle denetlenen listededir.
   */
  const bilinen = new Set([...METINDEKI_KOMUTLAR, ...KOMUTLAR.map((k) => k.ornek)].map((s) => s.replace(/['’]/g, '’').toLocaleLowerCase('tr')));

  it('metinde “…” içinde önerilen her komut motorda denetlenir', () => {
    const denetlenmeyen: string[] = [];
    let sayi = 0;
    for (const konu of KESFET_KONULARI) {
      for (const metin of butunMetinler(konu)) {
        for (const [, ic] of metin.matchAll(/“([^“”]+)”/g)) {
          sayi++;
          if (!bilinen.has(ic.replace(/['’]/g, '’').toLocaleLowerCase('tr'))) denetlenmeyen.push(`${konu.id}: “${ic}”`);
        }
      }
    }
    expect(denetlenmeyen).toEqual([]);
    expect(sayi).toBeGreaterThan(50);
  });

  it('komut gibi görünen «…» kalmadı (fiille biten çok sözcüklü tırnaklar arayüz adıdır)', () => {
    // Fiille biten «…» ifadeleri yalnız bilinen arayüz adları olabilir; komut cümlesi “…” ile yazılır
    const ARAYUZ_ADLARI = new Set([
      'Lise oturumu aç', 'Oturumu değiştir', 'Yazarak komut ver', 'Tüm Nesneleri Göster', 'Seçili N nesneyi sil',
      'Tümünü Sil', 'Orta Noktayı Bul & Ekle', 'Ağırlık Merkezini (G) Ekle', 'Tüm kenarları ölç', 'Açı değerini gizle',
      'Köklü gösterimi aç', 'Fonksiyon Grafiği Ekle', 'Grafiği Çiz', 'Doğrusal fonksiyon uydur', 'Eğriyi Çiz',
      'Nitel özellikleri göster', 'Hepsini göster', 'Orijine Göre Simetriğini Ekle', 'X Eksenine Göre Yansıt',
      'Y Eksenine Göre Yansıt', 'Parametre Kaydırıcısı Ekle', 'Kaydırıcıyı Ekle', 'Uç değerleri işaretle', 'Dönel cisim oluştur',
      'x ekseni etrafında döndür', 'y ekseni etrafında döndür', 'Açınımı sürgüye bağla', 'Ölçüyü sürgüye bağla', 'Hacmini ölç',
      'Yüzey alanını ölç', 'Bu Nesnenin İzini Temizle', 'Tüm İzleri Temizle', 'Karşı yüzü de boya', 'Kodu göster', 'Kodu gizle',
      'Etiketi düzenle…', 'Rengi kaldır', 'kenarını ölç', 'Sürgüye bağla', 'Eş Uzunluk ve Açıları İşaretle', 'Izgarayı Göster',
      'Eksenleri Göster', 'Yalnızca şekli sil (noktalar kalsın)', 'Nesneyi Çoğalt (Klonla)', 'Hesaplanan yazıya dön',
      'Etiket kutularını kaldır', 'Ölçüleri tam sayı yaz', 'Varsayılana Sıfırla', 'Söyleyince hemen uygula', 'Tümünü temizle',
      '[AB] kenarını ölç (5 br)', 'uzunluk ölç', 'Animasyonu Aç', 'İzi Göster', '… noktasının izini sil', 'Tuvale Ekle',
      'Örneklerde ara', 'Tıkla Ekle', 'Zeminde Çiz', 'Cismi Sil', 'Denklemi göster', 'Denklemi gizle', 'Dolguları kaldır',
    ]);
    const KOMUT_SONU = /\s(?:çiz|oluştur|ekle|göster|gizle|yap|bul|ölç|hesapla|uydur|uygula|ötele|yansıt|döndür|büyüt|küçült|sil|oynat|durdur|aç|kapat|kaç\??|nedir|mı|mi|getir|olsun|al|koy|ver|kısıtla|kaldır|değiştir|incele|işaretle|bağla|temizle|dön|ara)$/i;
    const kuskulu: string[] = [];
    for (const konu of KESFET_KONULARI) {
      for (const metin of butunMetinler(konu)) {
        for (const [, ic] of metin.matchAll(/«([^«»]+)»/g)) {
          if (KOMUT_SONU.test(ic) && ic.split(/\s+/).length >= 2 && !ARAYUZ_ADLARI.has(ic)) kuskulu.push(`${konu.id}: «${ic}»`);
        }
      }
    }
    expect(kuskulu).toEqual([]);
  });
});

describe('Keşfet konuları: aramada bulunur (Yardım > Keşfet arama kutusu)', () => {
  const ilk = (sorgu: string, kademe: KademeId) => yardimAra(sorgu, kademe, KESFET_KONULARI).map((s) => s.konu.id);

  it.each([
    ['polinom çizme', 'lise', 'kesfet-polinom'],
    ['noktalardan polinom', 'lise', 'kesfet-polinom'],
    ['tanım aralığı', 'lise', 'kesfet-tanim-araligi'],
    ['iç içe fonksiyon', 'lise', 'kesfet-ic-ice-fonksiyonlar'],
    ['bağlantıyla paylaş', 'ortaokul', 'kesfet-paylasma'],
    ['png kaydet', 'ortaokul', 'kesfet-kaydetme-indirme'],
    ['yazarak komut', 'ilkokul', 'kesfet-yazarak-komut'],
    ['uzunluk ölçme', 'ilkokul', 'kesfet-olcme'],
    ['sürgüye bağla', 'ortaokul', 'kesfet-surgu-animasyon'],
    ['açınım', 'ilkokul', 'kesfet-3b'],
    ['formül yaz', 'lise', 'kesfet-yazi-formul'],
    ['mikrofon', 'lise', 'kesfet-sesle-komut'],
  ] as const)('«%s» (%s) ilk sonuç %s', (sorgu, kademe, id) => {
    expect(ilk(sorgu, kademe)[0]).toBe(id);
  });

  it('kademe dışındaki konu aramada çıkmaz', () => {
    expect(ilk('polinom çizme', 'ilkokul')).not.toContain('kesfet-polinom');
    expect(ilk('polinom çizme', 'ortaokul')).not.toContain('kesfet-polinom');
    expect(ilk('sürgü', 'ilkokul')).not.toContain('kesfet-surgu-animasyon');
  });
});

describe('Keşfet konuları: klavye kısayolları ve arama', () => {
  it('kısayol listesi kademenin panelinden üretilir', () => {
    const ortaokul = kademeAracKisayollari('ortaokul');
    const lise = kademeAracKisayollari('lise');
    expect(ortaokul).toContain('N: Nokta');
    expect(ortaokul.some((s) => s.endsWith('Kalem'))).toBe(false);
    expect(lise.some((s) => s.endsWith('Trig. Oranlar'))).toBe(true);
    expect(ortaokul.some((s) => s.endsWith('Trig. Oranlar'))).toBe(false);
    expect(lise.some((s) => s.endsWith('Cetvel'))).toBe(false);
  });
});
