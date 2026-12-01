import { describe, expect, it } from 'vitest';
import { KADEME_KIMLIKLERI, gorunenAraclar } from '../../kademeDuzeyleri';
import { TOOL_GROUPS } from '../../toolDefinitions';
import { YARDIM_KONULARI } from '../konular';
import { KADEME_ORNEKLERI, KESFET_3B_KONUSU, arac3BKonusu, aracKonusu, gorunurKonular, kademeOrnekAramalari, yardimAra, yardimSorgusu } from '../yardimSecimi';

/*
 * Gerçek içerikle (konular/*.ts) arayüzün bağları: yazarak yardım kademeye göre Keşfet'te konu bulur, araç yardım
 * düğmesi paneldeki her araç için bir konu açar, 3B yardım düğmesi 3B konusuna düşer.
 */
const ilkSonuc = (sorgu: string, kademe: Parameters<typeof yardimAra>[1]) => yardimAra(sorgu, kademe)[0]?.konu.id;
const keşfettenSorgu = (komut: string, kademe: Parameters<typeof yardimAra>[1]) => {
  const sorgu = yardimSorgusu(komut);
  return sorgu && yardimAra(sorgu, kademe).length > 0 ? sorgu : null;
};

describe('yazarak yardım gerçek içerikte', () => {
  it('lisede "polinom çizme yardım" ve "polinom nasıl çizilir" polinom konusunu ilk sıraya getirir', () => {
    expect(keşfettenSorgu('polinom çizme yardım', 'lise')).toBe('polinom çizme');
    expect(ilkSonuc('polinom çizme', 'lise')).toBe('kesfet-polinom');
    expect(ilkSonuc('polinom nasıl çizilir', 'lise')).toBe('kesfet-polinom');
    expect(ilkSonuc('noktalardan polinom', 'lise')).toBe('kesfet-polinom');
  });

  it('"yardım: tanım aralığı" lisede tanım aralığı konusunu açar; ilkokul ve ortaokulda bu konu yoktur', () => {
    expect(keşfettenSorgu('yardım: tanım aralığı', 'lise')).toBe('tanım aralığı');
    expect(ilkSonuc('tanım aralığı', 'lise')).toBe('kesfet-tanim-araligi');
    expect(yardimAra('tanım aralığı', 'ilkokul').map((s) => s.konu.id)).not.toContain('kesfet-tanim-araligi');
    expect(yardimAra('tanım aralığı', 'ortaokul').map((s) => s.konu.id)).not.toContain('kesfet-tanim-araligi');
  });

  it('ilkokulda polinom, tanım aralığı ve iç içe fonksiyon aramaları boş döner (komut kutusunun örnek listesi açılır)', () => {
    expect(keşfettenSorgu('polinom nasıl çizilir', 'ilkokul')).toBeNull();
    expect(yardimAra('iç içe fonksiyon', 'ilkokul')).toEqual([]);
    expect(yardimAra('polinom', 'ilkokul')).toEqual([]);
  });

  it('paylaşma, PNG kaydetme, uzunluk ölçme ve yazı her kademede bulunur', () => {
    for (const kademe of KADEME_KIMLIKLERI) {
      expect(ilkSonuc('url ile paylaş', kademe), kademe).toBe('kesfet-paylasma');
      expect(ilkSonuc('png kaydet', kademe), kademe).toBe('kesfet-kaydetme-indirme');
      expect(yardimAra('uzunluk ölç', kademe).length, kademe).toBeGreaterThan(0);
      expect(yardimAra('yazı yaz', kademe).length, kademe).toBeGreaterThan(0);
    }
  });

  it('arama kutusunun ve hoş geldin metninin kademe örneği o kademede sonuç verir; soru Keşfet\'i açar', () => {
    for (const kademe of KADEME_KIMLIKLERI) {
      const { arama, soru } = KADEME_ORNEKLERI[kademe];
      expect(yardimAra(arama, kademe).length, `${kademe}: ${arama}`).toBeGreaterThan(0);
      expect(keşfettenSorgu(soru, kademe), `${kademe}: ${soru}`).toBe(soru);
    }
    expect(KADEME_ORNEKLERI.ilkokul.arama).not.toMatch(/polinom|fonksiyon/);
    expect(KADEME_ORNEKLERI.ortaokul.arama).not.toMatch(/polinom/);
  });

  it('hoş geldin ekranının örnek aramalarının hepsi o kademede sonuç verir', () => {
    for (const kademe of KADEME_KIMLIKLERI) {
      const ornekler = kademeOrnekAramalari(kademe);
      expect(ornekler.length, kademe).toBeGreaterThan(0);
      for (const ornek of ornekler) expect(yardimAra(ornek, kademe).length, `${kademe}: ${ornek}`).toBeGreaterThan(0);
    }
  });
});

describe('araç yardım düğmesi gerçek içerikte', () => {
  const PANEL_ARACLARI = TOOL_GROUPS.flatMap((g) => g.tools.map((t) => t.id));

  it('her kademede panelde görünen her 2B aracın bir yardım konusu vardır', () => {
    const eksikler: string[] = [];
    for (const kademe of KADEME_KIMLIKLERI) {
      const gorunen = gorunenAraclar(kademe)!;
      for (const arac of PANEL_ARACLARI) {
        if (gorunen.has(arac) && !aracKonusu(arac, kademe)) eksikler.push(`${kademe}: ${arac}`);
      }
    }
    expect(eksikler).toEqual([]);
  });

  it('araç konusu yalnız aracın panelde bulunduğu kademede açılır', () => {
    for (const kademe of KADEME_KIMLIKLERI) {
      for (const konu of gorunurKonular(kademe)) {
        if (konu.tur === 'arac' && konu.arac) expect(gorunenAraclar(kademe)!.has(konu.arac), `${kademe}: ${konu.id}`).toBe(true);
      }
    }
  });

  it('3B araçların yardımı her kademede açılır (aracın kendi konusu ya da Keşfet\'in 3B konusu)', () => {
    expect(YARDIM_KONULARI.some((k) => k.id === KESFET_3B_KONUSU)).toBe(true);
    for (const kademe of KADEME_KIMLIKLERI) expect(arac3BKonusu('rotate_3d', kademe), kademe).not.toBeNull();
  });
});
