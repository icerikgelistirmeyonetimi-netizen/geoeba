import { describe, expect, it } from 'vitest';
import type { MathObject } from '@/types/math';
import type { ToolMode } from '@/types/workspace';
import { runCommand } from '@/math/commands/engine';
import { ARAC_KONULARI, ARAC_KONULARI_2B, ARAC_KONULARI_3B, arac3BKonuKimligi, aracKonusuBasligi } from '../konular/araclar';
import { YARDIM_KONULARI } from '../konular';
import { TOOL_GROUPS } from '../../toolDefinitions';
import { TUM_3B_ARACLAR } from '../../treeToolDefinitions3D';
import { KADEME_KIMLIKLERI, aracGorunurMu, aracSecilebilirMi, type KademeId } from '../../kademeDuzeyleri';
import { arac3BGorunurMu } from '../../kademeDuzeyleri3B';
import { TOOL_SHORTCUTS } from '../../toolShortcuts';
import type { YardimKademesi, YardimKonusu } from '../yardimTurleri';

/*
 * Araç yardım konularının sözleşmesi ve doğruluğu (konular/araclar*.ts):
 *  - 2B panelindeki her aracın ve 3B panelindeki her satırın tam bir konusu var; konunun kademeleri aracın panelde
 *    bulunduğu kademelerdir (aracGorunurMu / arac3BGorunurMu); her kademede görünen her aracın tam bir konusu görünür;
 *  - kimlikler tekil, kısayollar toolShortcuts.ts ile aynı;
 *  - alt öğelerin kademeleri konununkinin alt kümesi; bir kademede görünen metin o kademenin kapsamı dışındaki özellik
 *    ve araçları anmaz (ilkokulda sürgü, fonksiyon, eksen, derece …; ortaokulda polinom, nitel özellik …);
 *  - her komut örneği komut motorunda gerçekten çalışır ve seçtirdiği araç o kademede seçilebilir;
 *  - emoji yok; görsel adları tekil, kebab-case .webp, çekim tarifi dolu.
 */

const KADEMELER = new Set<string>(KADEME_KIMLIKLERI);
const EMOJI = /\p{Extended_Pictographic}/u;

/** Panel araçları (ikinci görünüm satırları sayılmaz: TOOL_GROUPS onları içermez) */
const PANEL_ARACLARI: ToolMode[] = TOOL_GROUPS.flatMap((g) => g.tools.map((t) => t.id));
const kademeleri = (arac: ToolMode) => KADEME_KIMLIKLERI.filter((k) => aracGorunurMu(k, arac));
const kademeleri3B = (id: string) => KADEME_KIMLIKLERI.filter((k) => arac3BGorunurMu(k, id));

/** Konunun bir kademede görünen bütün metinleri (aranan alanlar dahil: başlık, özet, anahtar sözcükler, kategori) */
function gorunenMetinler(konu: YardimKonusu, kademe: KademeId): string[] {
  if (!konu.kademeler.includes(kademe)) return [];
  const uygun = (k?: readonly YardimKademesi[]) => !k || k.includes(kademe);
  const metinler: string[] = [konu.baslik, konu.ozet, konu.kategori, ...konu.anahtarSozcukler];
  for (const b of konu.bolumler) {
    if (!uygun(b.kademeler)) continue;
    metinler.push(b.baslik, b.metin ?? '', ...(b.maddeler ?? []), ...(b.adimlar ?? []));
    if (b.gorsel && uygun(b.gorsel.kademeler)) metinler.push(b.gorsel.aciklama);
  }
  for (const k of konu.komutlar ?? []) if (uygun(k.kademeler)) metinler.push(k.ornek, k.aciklama ?? '');
  for (const s of konu.sagTik ?? []) if (uygun(s.kademeler)) metinler.push(s.nesne, ...s.maddeler);
  return metinler.filter(Boolean);
}

/** Konudaki bütün metinler (biçim ve emoji denetimi için) */
function butunMetinler(konu: YardimKonusu): string[] {
  return [
    konu.id, konu.kategori, konu.baslik, konu.ozet, ...konu.anahtarSozcukler, ...(konu.ilgili ?? []), konu.kisayol ?? '',
    ...konu.bolumler.flatMap((b) => [b.baslik, b.metin ?? '', ...(b.maddeler ?? []), ...(b.adimlar ?? []),
      ...(b.gorsel ? [b.gorsel.dosya, b.gorsel.aciklama, b.gorsel.cekim] : [])]),
    ...(konu.komutlar ?? []).flatMap((k) => [k.ornek, k.aciklama ?? '']),
    ...(konu.sagTik ?? []).flatMap((s) => [s.nesne, ...s.maddeler]),
  ].filter(Boolean);
}

const gorseller = (konu: YardimKonusu) => konu.bolumler.flatMap((b) => (b.gorsel ? [b.gorsel] : []));

/* ------------------------------------------------------------------ kapsam: her aracın tam bir konusu */

describe('Araç konuları: her araç için tam bir konu', () => {
  it('2B panelindeki her aracın tam bir konusu var; kimliği arac-<araç>, kademeleri panel kademeleri', () => {
    for (const arac of PANEL_ARACLARI) {
      const konular = ARAC_KONULARI.filter((k) => k.arac === arac);
      expect(konular.length, arac).toBe(1);
      expect(konular[0].id).toBe(`arac-${arac}`);
      expect([...konular[0].kademeler].sort(), arac).toEqual(kademeleri(arac).sort());
    }
  });

  it('her kademede panelde görünen her aracın o kademede tam bir konusu görünür, görünmeyeninki görünmez', () => {
    for (const kademe of KADEME_KIMLIKLERI) {
      for (const arac of PANEL_ARACLARI) {
        const gorunen = ARAC_KONULARI.filter((k) => k.arac === arac && k.kademeler.includes(kademe));
        expect(gorunen.length, `${kademe}: ${arac}`).toBe(aracGorunurMu(kademe, arac) ? 1 : 0);
      }
    }
  });

  it('3B panelindeki her satırın tam bir konusu var; kimliği arac-3b-<satır>, kademeleri 3B panel kademeleri', () => {
    for (const satir of TUM_3B_ARACLAR) {
      const konular = ARAC_KONULARI_3B.filter((k) => k.id === arac3BKonuKimligi(satir.id));
      expect(konular.length, satir.id).toBe(1);
      expect(konular[0].arac, satir.id).toBeUndefined();
      expect([...konular[0].kademeler].sort(), satir.id).toEqual(kademeleri3B(satir.id).sort());
    }
    expect(ARAC_KONULARI_3B.length).toBe(TUM_3B_ARACLAR.length);
  });

  it('tuval şeridindeki El aracının (Görünümü Kaydır) konusu her kademede görünür ve araç kipi taşımaz', () => {
    const el = ARAC_KONULARI.find((k) => k.id === 'arac-pan');
    expect(el).toBeDefined();
    expect(el!.arac).toBeUndefined();
    expect([...el!.kademeler].sort()).toEqual([...KADEME_KIMLIKLERI].sort());
    expect(el!.kisayol).toBe(TOOL_SHORTCUTS.pan);
  });

  it('fazladan konu yok: 2B panel araçları + El + 3B satırları', () => {
    expect(ARAC_KONULARI_2B.length).toBe(PANEL_ARACLARI.length + 1);
    expect(ARAC_KONULARI.length).toBe(PANEL_ARACLARI.length + 1 + TUM_3B_ARACLAR.length);
  });
});

/* ------------------------------------------------------------------ kimlikler, kısayollar, başlıklar */

describe('Araç konuları: kimlikler, kısayollar ve başlıklar', () => {
  it('kimlikler bütün yardım konuları içinde tekil, arac- önekli ve türü arac', () => {
    const hepsi = YARDIM_KONULARI.map((k) => k.id);
    expect(new Set(hepsi).size).toBe(hepsi.length);
    for (const konu of ARAC_KONULARI) {
      expect(konu.tur, konu.id).toBe('arac');
      expect(konu.id, konu.id).toMatch(/^arac-[a-z0-9_-]+$/);
    }
  });

  it('kısayol toolShortcuts.ts ile aynı; 3B konuları kısayol taşımaz (harf kısayolları 3B’de kapalı)', () => {
    for (const konu of ARAC_KONULARI_2B) {
      if (konu.arac) expect(konu.kisayol, konu.id).toBe(TOOL_SHORTCUTS[konu.arac]);
    }
    for (const konu of ARAC_KONULARI_3B) expect(konu.kisayol, konu.id).toBeUndefined();
  });

  it('araç konularına giden ilgili bağlantılar var olan konulara gider', () => {
    const kimlikler = new Set(ARAC_KONULARI.map((k) => k.id));
    for (const konu of ARAC_KONULARI) {
      for (const id of konu.ilgili ?? []) {
        expect(id === konu.id, `${konu.id} kendine bağlanıyor`).toBe(false);
        if (id.startsWith('arac-')) expect(kimlikler.has(id), `${konu.id} → ${id}`).toBe(true);
        else expect(id, `${konu.id} → ${id}`).toMatch(/^kesfet-[a-z0-9-]+$/);
      }
    }
  });

  it('kademeye göre başlık paneldeki adla aynı (ilkokulda Şekli Döndür ve Yansıt, lisede Uzunluk Ölç (cm))', () => {
    const konu = (id: string) => ARAC_KONULARI.find((k) => k.id === id)!;
    expect(aracKonusuBasligi(konu('arac-rotate'), 'ilkokul')).toBe('Şekli Döndür');
    expect(aracKonusuBasligi(konu('arac-rotate'), 'lise')).toBe('Döndürme');
    expect(aracKonusuBasligi(konu('arac-reflect'), 'ilkokul')).toBe('Yansıt');
    expect(aracKonusuBasligi(konu('arac-reflect'), 'ortaokul')).toBe('Yansıma');
    expect(aracKonusuBasligi(konu('arac-measure_distance'), 'ortaokul')).toBe('Uzunluk Ölç');
    expect(aracKonusuBasligi(konu('arac-measure_distance'), 'lise')).toBe('Uzunluk Ölç (cm)');
    expect(aracKonusuBasligi(konu('arac-pan'), 'lise')).toBe('Görünümü Kaydır (El)');
  });
});

/* ------------------------------------------------------------------ içerik biçimi */

describe('Araç konuları: içerik biçimi', () => {
  it('başlık, özet, kategori, anahtar sözcükler ve bölümler dolu; her bölümün içeriği var', () => {
    for (const konu of ARAC_KONULARI) {
      expect(konu.baslik.trim(), konu.id).not.toBe('');
      expect(konu.ozet.trim().length, konu.id).toBeGreaterThan(20);
      expect(konu.kategori.trim(), konu.id).not.toBe('');
      expect(konu.anahtarSozcukler.length, konu.id).toBeGreaterThanOrEqual(3);
      expect(konu.bolumler.length, konu.id).toBeGreaterThan(0);
      for (const b of konu.bolumler) {
        const dolu = !!b.metin?.trim() || !!b.maddeler?.length || !!b.adimlar?.length;
        expect(dolu, `${konu.id}: ${b.baslik}`).toBe(true);
      }
      for (const s of konu.sagTik ?? []) {
        expect(s.maddeler.length, `${konu.id}: ${s.nesne}`).toBeGreaterThan(0);
        for (const m of s.maddeler) expect(m, `${konu.id}: ${s.nesne}`).toContain(': ');
      }
    }
  });

  it('metinlerde emoji, baştaki / sondaki boşluk ya da çift boşluk yok; « » tırnakları dengeli', () => {
    for (const konu of ARAC_KONULARI) {
      for (const metin of butunMetinler(konu)) {
        expect(metin, `${konu.id}: ${metin}`).not.toMatch(EMOJI);
        expect(metin, `${konu.id}: ${metin}`).toBe(metin.trim());
        expect(metin, `${konu.id}: ${metin}`).not.toMatch(/ {2}/);
        expect((metin.match(/«/g) ?? []).length, `${konu.id}: ${metin}`).toBe((metin.match(/»/g) ?? []).length);
      }
    }
  });

  it('konu, bölüm, görsel, komut ve sağ tık kademeleri geçerli ve konunun kademelerinin alt kümesi', () => {
    for (const konu of ARAC_KONULARI) {
      for (const k of konu.kademeler) expect(KADEMELER.has(k), `${konu.id}: ${k}`).toBe(true);
      const altlar = [
        ...konu.bolumler.map((b) => b.kademeler),
        ...gorseller(konu).map((g) => g.kademeler),
        ...(konu.komutlar ?? []).map((k) => k.kademeler),
        ...(konu.sagTik ?? []).map((s) => s.kademeler),
      ];
      for (const alt of altlar) {
        if (!alt) continue;
        expect(alt.length, konu.id).toBeGreaterThan(0);
        for (const k of alt) expect(konu.kademeler.includes(k), `${konu.id}: alt öğe ${k} kademesinde ama konu değil`).toBe(true);
      }
    }
  });

  it('konunun her kademesinde en az bir bölüm görünür', () => {
    for (const konu of ARAC_KONULARI) {
      for (const kademe of konu.kademeler) {
        expect(konu.bolumler.some((b) => !b.kademeler || b.kademeler.includes(kademe)), `${konu.id}: ${kademe}`).toBe(true);
      }
    }
  });
});

/* ------------------------------------------------------------------ kademe kapsamı */

/** Araç kimliği → metinde anılan ayırt edici adları (paneldeki ve kademeye özel adlar) */
const ARAC_ADLARI: Partial<Record<ToolMode, string[]>> = {
  segment: ['Doğru Parçası'], ray: ['Işın'], segment_length: ['Ölçülü Doğru Parçası'], pen: ['Kalem'], slider: ['Sürgü'],
  measure_area: ['Alanı Bul'], angle: ['Açı Oluştur'], measure_slope: ['Eğim Ölç'], trig_ratios: ['Trig. Oranlar'],
  measure_arc: ['Yay Ölç'], area_model: ['Alanı Modelle'], ruler: ['Cetvel'], circle_radius: ['Yarıçapla Çember'],
  circle_3points: ['3 Noktalı Çember'], sector: ['Daire Dilimi'], ellipse: ['Elips'], function: ['Fonksiyon'],
  midpoint: ['Orta Nokta'], divide_ratio: ['Oranda Böl'], perp_bisector: ['Orta Dikme'], angle_bisector: ['Açıortay'],
  perpendicular: ['Dik Doğru'], parallel: ['Paralel Doğru'], compass: ['Pergel'], intersect: ['Kesiştir'],
  rotate: ['Döndürme', 'Şekli Döndür'], translate: ['Öteleme'], symmetry: ['Simetri Keşfet'], checkbox: ['İşaret Kutusu'],
  input_box: ['Girdi Kutusu'], fraction: ['Kesir Göster'],
};
const adGeciyor = (metin: string, ad: string) =>
  new RegExp(`(^|[^\\p{L}])${ad.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'u').test(metin);

describe('Araç konuları: her kademe yalnız kendi kapsamını görür', () => {
  const metinler = (kademe: KademeId) => ARAC_KONULARI.flatMap((k) => gorunenMetinler(k, kademe).map((m) => [k.id, m] as const));

  it('ilkokulda görünen hiçbir metin sürgü, fonksiyon, polinom, koordinat, eksen, derece, hacim ya da üslü birim anmaz', () => {
    const yasak = /sürgü|kaydırıcı|fonksiyon|polinom|regresyon|koordinat|eksen|derece|°|hacim|br²|br³|birimkare|parametrik|trigonometr|vektör/i;
    for (const [id, m] of metinler('ilkokul')) expect(m, `${id}: ${m}`).not.toMatch(yasak);
  });

  it('ortaokulda görünen metin lise konularını (polinom, nitel özellik, tanım aralığı, trigonometri, parametrik eğri …) anmaz', () => {
    const yasak = /polinom|regresyon|nitel özellik|uç değer|tanım aralığı|parametrik|trigonometr|sinüs|kosinüs|evirtim|integral|limit|logaritma|kombinasyon|dönel cisim/i;
    for (const [id, m] of metinler('ortaokul')) expect(m, `${id}: ${m}`).not.toMatch(yasak);
  });

  it('bir kademede görünen metin o kademenin panelinde olmayan 2B araçları adıyla anmaz', () => {
    for (const kademe of KADEME_KIMLIKLERI) {
      const kapali = (Object.keys(ARAC_ADLARI) as ToolMode[]).filter((a) => !aracGorunurMu(kademe, a));
      for (const [id, m] of metinler(kademe)) {
        for (const arac of kapali) {
          for (const ad of ARAC_ADLARI[arac]!) expect(adGeciyor(m, ad), `${kademe} · ${id}: «${ad}» → ${m}`).toBe(false);
        }
      }
    }
  });

  it('polinom uydurma Nokta ve Seç ve Taşı konularının sağ tık açıklamasında yalnız lisede, doğrusal uydurma ortaokul ve lisede', () => {
    for (const id of ['arac-point', 'arac-select']) {
      const konu = ARAC_KONULARI.find((k) => k.id === id)!;
      const sagTik = (kademe: KademeId) =>
        (konu.sagTik ?? []).filter((s) => !s.kademeler || s.kademeler.includes(kademe)).flatMap((s) => s.maddeler).join('\n');
      expect(sagTik('lise'), id).toContain('Noktalara polinom uydur… (N nokta)');
      expect(sagTik('lise'), id).toContain('Doğrusal fonksiyon uydur');
      expect(sagTik('ortaokul'), id).toContain('Doğrusal fonksiyon uydur');
      expect(sagTik('ortaokul'), id).not.toMatch(/polinom/i);
      expect(sagTik('ilkokul'), id).not.toMatch(/polinom|fonksiyon/i);
    }
  });
});

/* ------------------------------------------------------------------ görseller */

describe('Araç konuları: görseller', () => {
  it('her konunun 1–4 görseli var; adlar bütün yardım içinde tekil, kebab-case .webp; açıklama ve çekim tarifi dolu', () => {
    const butunAdlar = YARDIM_KONULARI.flatMap((k) => gorseller(k).map((g) => g.dosya));
    expect(new Set(butunAdlar).size, 'görsel adları tekil').toBe(butunAdlar.length);
    for (const konu of ARAC_KONULARI) {
      const liste = gorseller(konu);
      expect(liste.length, konu.id).toBeGreaterThanOrEqual(1);
      expect(liste.length, konu.id).toBeLessThanOrEqual(4);
      for (const g of liste) {
        expect(g.dosya, konu.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/);
        expect(g.dosya.startsWith('kesfet-'), g.dosya).toBe(false);
        expect(g.dosya.startsWith('3b-'), `${konu.id}: 3B görselleri 3b- önekli`).toBe(konu.id.startsWith('arac-3b-'));
        expect(g.aciklama.trim().length, g.dosya).toBeGreaterThan(10);
        expect(g.cekim, g.dosya).toMatch(/^Kademe: (İlkokul|Ortaokul|Lise|Tüm araçlar)\./);
        // Çekim tarifindeki kademe görselin görüneceği kademelerden biri olmalı
        const cekimKademesi = /^Kademe: (\S+)/.exec(g.cekim)![1];
        const kademeler = g.kademeler ?? konu.kademeler;
        if (cekimKademesi !== 'Tüm') {
          const k = ({ İlkokul: 'ilkokul', Ortaokul: 'ortaokul', 'Lise.': 'lise', Lise: 'lise' } as Record<string, KademeId>)[cekimKademesi.replace(/\.$/, '')];
          expect(kademeler.includes(k), `${g.dosya}: çekim ${k}, görsel ${kademeler.join(', ')}`).toBe(true);
        } else {
          expect(konu.kademeler.length, `${g.dosya}: Tüm araçlar çekimi yalnız kademesiz araçta`).toBe(0);
        }
      }
    }
  });
});

/* ------------------------------------------------------------------ komut örnekleri */

/**
 * Komut örnekleri birkaç küçük sahnede denenir: örnek, sahnelerden birinde (boş seçimle, bütün noktalar seçiliyken ya
 * da bütün şekiller seçiliyken) motorda başarıyla çalışmalıdır. Sahneler tek tür nesne içerir; "çemberin yarıçapını 4
 * yap" gibi örnekler tek çemberli sahnede anlamlıdır.
 */
const SAHNELER: readonly string[] = [
  '',
  'A(0; 0), B(4; 0), C(1; 3) ve D(5; 4) noktalarını oluştur, ABC üçgenini çiz',
  'A(0; 0), B(4; 0), C(1; 3) ve D(5; 4) noktalarını oluştur, AB doğru parçası çiz',
  'A(0; 0), B(4; 0), C(1; 3) ve D(5; 4) noktalarını oluştur, AB doğrusunu çiz, CD doğrusunu çiz',
  'A(0; 0), C(1; 3) ve D(5; 4) noktalarını oluştur, CD doğrusunu çiz, CD doğrusunun adını d yap',
  'A(0; 0), B(4; 0) ve C(1; 3) noktalarını oluştur, ABC üçgenini çiz, B açısını ölç',
  "A(0; 0), B(4; 0) ve C(1; 3) noktalarını oluştur, ABC üçgenini çiz, AB'nin orta dikmesini çiz, ABC açısının açıortayını çiz",
  'A(0; 0), B(5; 0), C(4; 3), D(1; 3) dörtgenini çiz',
  'A(0; 0), B(3; 0), C(0; 3) ve D(-3; 0) noktalarını oluştur, A merkezli B noktasından geçen çember çiz, CD doğrusunu çiz',
  'A(0; 0), B(3; 0), C(0; 3) ve D(-3; 0) noktalarını oluştur, A merkezli B noktasından geçen çember çiz, BD yayını ölç',
  'A(0; 0) ve B(4; 0) noktalarını oluştur, A merkezli yarıçapı 3 olan çember çiz, B merkezli yarıçapı 3 olan çember çiz',
  'A(-3; 2), B(-1; -1), C(1; -1,5) ve D(3; 1,5) noktalarını oluştur',
  'f(x) = x^2 - 4, g(x) = 2x + 1, a = 2, b = 1',
  'f(x) = x^2 - 4x + 3',
  'a = 2, a kaydırıcısını oynatan düğme ekle',
  'Yarıçapı 3 olan çember çiz',
  'Elips çiz',
  'Yarıçapı 3 olan 90 derecelik yay çiz',
  'Yarıçapı 4 olan 135° daire dilimi çiz',
  'Kare çiz',
  'Dikdörtgen çiz',
  '3/4 kesir modeli',
  '"Soru" yazısı ekle',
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

/** Örneği sahnelerde dener; ilk başarılı sonucu döndürür, hiçbiri çalışmazsa son iletiyle hata atar */
function dene(ornek: string) {
  let son = '';
  for (const hazirlik of SAHNELER) {
    const nesneler = sahne(hazirlik);
    const secimler = [
      [],
      nesneler.filter((o) => o.type === 'point').map((o) => o.id),
      nesneler.filter((o) => o.type !== 'point').map((o) => o.id),
    ];
    for (const secim of secimler) {
      const sonuc = runCommand(ornek, nesneler, secim);
      if (sonuc.ok) return sonuc;
      son = sonuc.message;
    }
  }
  throw new Error(`“${ornek}” hiçbir sahnede çalışmadı: ${son}`);
}

const KOMUTLAR = ARAC_KONULARI.flatMap((konu) =>
  (konu.komutlar ?? []).map((k) => ({ konu: konu.id, ornek: k.ornek, kademeler: k.kademeler ?? konu.kademeler })),
);

describe('Araç konuları: komut örnekleri motorda çalışır', () => {
  it('komut örnekleri konu içinde tekil ve boş değil', () => {
    for (const konu of ARAC_KONULARI) {
      const ornekler = (konu.komutlar ?? []).map((k) => k.ornek.trim());
      expect(ornekler.every(Boolean), konu.id).toBe(true);
      expect(new Set(ornekler).size, konu.id).toBe(ornekler.length);
    }
  });

  it('2B konularının çoğunda komut örneği var (3B komut motoru yoktur)', () => {
    const komutsuz = ARAC_KONULARI_2B.filter((k) => !k.komutlar?.length).map((k) => k.id);
    expect(komutsuz).toEqual([]);
    for (const konu of ARAC_KONULARI_3B) expect(konu.komutlar ?? [], konu.id).toEqual([]);
  });

  it.each(KOMUTLAR.map((k) => [`${k.konu}: ${k.ornek}`, k] as const))('%s', (_ad, { ornek, kademeler }) => {
    const sonuc = dene(ornek);
    // Komutla seçilen araç ya da açılan pencere, örneğin gösterildiği her kademede o kademede seçilebilir olmalı
    for (const eylem of sonuc.actions) {
      for (const kademe of kademeler) {
        if (eylem.kind === 'selectTool') expect(aracSecilebilirMi(kademe, eylem.tool), `${ornek} (${kademe}) → ${eylem.tool}`).toBe(true);
        if (eylem.kind === 'openDialog' && (eylem.dialog === 'function' || eylem.dialog === 'slider')) {
          expect(aracGorunurMu(kademe, eylem.dialog), `${ornek} (${kademe}) → ${eylem.dialog}`).toBe(true);
        }
      }
    }
  });
});
