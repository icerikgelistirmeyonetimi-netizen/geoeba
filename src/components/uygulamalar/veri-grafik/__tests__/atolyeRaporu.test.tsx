// Atölye raporu (EBA Atölye Matematik Hata ve Düzeltme Raporu), Veri ve Grafik satırları: 3, 25, 26, 30, 38, 44
import { afterEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import VeriGrafikUygulamasi, { DEPO_ANAHTARI } from '../index';
import { baslangicDurumu, ornegiYukle, type Durum } from '../durum';
import { ORNEK_VERILER, liseSinifi, ornekBul, ornekVeriOlustur, sutunIndeksi } from '../veri';
import { NoktaGrafigi } from '../NoktaGrafigi';
import { KategorikSutunGrafigi } from '../KategorikGrafikler';
import { KesifKarti } from '../KesifKarti';
import { OZELLIKLER } from '../durum';
import { BASIK_SORGUSU, DUGME } from '../ortak';
import { renkEslemesi } from '../kategorik';
import { tahminIstenir, tahminKarsilastirmasi } from '../rehber';

const bos = () => undefined;
const sahte = vi.hoisted(() => ({ boyut: null as { genislik: number; yukseklik: number } | null }));
vi.mock('../ortak', async (orijinal) => {
  const m = await orijinal<typeof import('../ortak')>();
  return {
    ...m,
    useBoyut: (...args: Parameters<typeof m.useBoyut>) => {
      const b = m.useBoyut(...args);
      return b.genislik === 0 && b.yukseklik === 0 && sahte.boyut ? sahte.boyut : b;
    },
  };
});
afterEach(() => {
  sahte.boyut = null;
});

/** Uygulama kökü, `d` kayıtta; `basik`: yükseklik ≤ 500 px */
function uygulamaCiz(d: Durum, basik = false): string {
  const g = globalThis as { window?: unknown };
  const eski = g.window;
  g.window = {
    localStorage: { getItem: (x: string) => (x === DEPO_ANAHTARI ? JSON.stringify(d) : null), setItem: bos, removeItem: bos },
    matchMedia: (q: string) => ({ matches: basik && q === BASIK_SORGUSU, addEventListener: bos, removeEventListener: bos }),
  };
  sahte.boyut = { genislik: 844, yukseklik: 300 };
  try {
    return renderToStaticMarkup(<VeriGrafikUygulamasi pencereGenisligi={844} />);
  } finally {
    if (eski === undefined) delete g.window;
    else g.window = eski;
  }
}
const yukle = (id: string, ek: Partial<Durum> = {}): Durum => ({ ...ornegiYukle(baslangicDurumu(), id)!.durum, ...ek });
const metin = (html: string) => html.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ');

describe('No 3: 4. sınıf şekil grafiği', () => {
  const t = ornekVeriOlustur('gezi');
  const ciz = (sekilNotu?: string) =>
    renderToStaticMarkup(
      <NoktaGrafigi
        tablo={t}
        sutun={2}
        renkEslemi={renkEslemesi(t, 1)}
        yanYana
        sekil="sekil"
        sekilNotu={sekilNotu}
        seciliSatir={null}
        onSatirSec={bos}
        onDegiskenBirak={bos}
        aralik={1}
        secenekler={{ ortalama: false, oms: false, etiketler: false }}
        sutunModu={false}
        genislik={900}
        yukseklik={420}
        azaltilmisHareket
        surukleniyor={false}
      />,
    );

  it('her veri bir şekil (24 öğrenci), altında "1 şekil = 1 öğrenci"; 2. sınıfın üst satır cümlesi değişmez', () => {
    const html = ciz(ornekBul('gezi')!.sekilAnahtari);
    expect(html.match(/data-sekil="kare"/g)).toHaveLength(24);
    expect(html).toMatch(/data-sekil-notu[^>]*>1 şekil = 1 öğrenci</);
    expect(html).not.toContain('data-eksik-satir');
    expect(html).not.toContain('Her bir veri bir şekle karşılık gelmektedir.');
    expect(ciz()).toContain('Her bir veri bir şekle karşılık gelmektedir.');
    expect(ciz()).not.toContain('data-sekil-notu');
  });
});

describe('No 25: basık ekran (yatay telefon)', () => {
  it('geniş ama basık pencerede alt alta düzen: gövde kayar, grafik alanı en az 240 px; masaüstünde iki sütun', () => {
    const basik = uygulamaCiz(yukle('boy', { ipucu: 'serit' }), true);
    expect(basik).toContain('data-yerlesim="dikey"');
    expect(basik).toMatch(/id="vg-grafik-alani" class="[^"]*min-h-\[240px\]/);
    expect(basik).toMatch(/class="[^"]*overflow-y-auto[^"]*" data-yerlesim="dikey"/);
    expect(uygulamaCiz(yukle('boy', { ipucu: 'serit' }))).toContain('data-yerlesim="iki-sutun"');
  });

  it('240 px yükseklikteki grafikte 9 noktalı sütun alanın içinde kalır', () => {
    const t = ornekVeriOlustur('baskan');
    const html = renderToStaticMarkup(
      <NoktaGrafigi
        tablo={t}
        sutun={1}
        seciliSatir={null}
        onSatirSec={bos}
        onDegiskenBirak={bos}
        aralik={1}
        secenekler={{ ortalama: false, oms: false, etiketler: true }}
        sutunModu={false}
        genislik={844}
        yukseklik={240}
        azaltilmisHareket
        surukleniyor={false}
      />,
    );
    const y = Array.from(html.matchAll(/translate\(([\d.]+)(?:px)?,\s*([\d.]+)(?:px)?\)/g), (m) => Number(m[2]));
    expect(y.length).toBeGreaterThanOrEqual(20);
    expect(Math.min(...y)).toBeGreaterThan(8);
    expect(Math.max(...y)).toBeLessThan(240);
  });
});

describe('No 26: sayarak elde edilen veri ve "Sıklık" yazısı', () => {
  it('4-A ve 4-B kitap sayısı: iki sınıf yan yana 24 nokta; çetele ve sıklık tablosunda 12 + 12', () => {
    const nokta = uygulamaCiz(yukle('okunan', { ipucu: 'serit' }));
    expect(nokta).toContain('data-yan-yana-karsilastirma');
    expect(metin(nokta)).toContain("4-A ve 4-B'de bir haftada okunan kitap sayısı");
    // Şekil grafiği yalnız kategorik değişkende
    expect(nokta).not.toContain('data-lise-gorunum="sekil"');
    const ist = uygulamaCiz(yukle('okunan', { ipucu: 'serit', sekme: 'istatistik' }));
    expect(ist).toContain('data-capraz-tablo');
    expect(ist).toContain('data-cetele-hucresi');
    expect(metin(ist)).not.toMatch(/Aritmetik ortalama|Ortanca|%\d/);
    expect(ornekBul('okunan')!.rehber.map((a) => a.soru)).toContain('Hangi sınıfta 2 kitap okuyan öğrenci daha fazla?');
  });

  it('kategorik sütun grafiğinde "Sıklık" bir kez yazar (dikey eksenin adı); lejant sola yaslanır', () => {
    const t = ornekVeriOlustur('atik');
    for (const eslem of [null, renkEslemesi(t, 1)]) {
      const html = renderToStaticMarkup(<KategorikSutunGrafigi tablo={t} sutun={2} renkEslemi={eslem} genislik={800} yukseklik={400} azaltilmisHareket />);
      expect(html.match(/>Sıklık</g)).toHaveLength(1);
      expect(html).toMatch(/data-eksen-adi="dikey"[^>]*>Sıklık</);
    }
  });
});

describe('No 30: 6-C durak sayısı', () => {
  it('bağlam durak; süre, dakika ve sürekli veri uyarısı yok; değişken adı rehberin düğmesiyle aynı', () => {
    const o = ornekBul('ulasim')!;
    expect(o.ad).toBe("6-C'de okula gelirken binilen durak sayısı");
    const { olustur, ...yazilar } = o;
    expect(JSON.stringify(yazilar)).not.toMatch(/dakika|süre(?!k)|sürekli/i);
    const t = olustur();
    expect(sutunIndeksi(t, t.sutunlar.find((s) => s.ad === o.varsayilanDegisken)!.id)).toBe(1);
    expect(o.rehber[3].eylem).toMatchObject({ tur: 'hucre', sutun: 'Durak sayısı', satir: 'Feyza', deger: 20 });
  });
});

describe('No 38: önce tahmin', () => {
  /** Tablonun alt şeridindeki durum yazısı ("24 satır · 1 değişken") */
  const tabloDurumu = (html: string) => html.slice(html.indexOf('data-tablo-alt-serit')).match(/aria-live="polite">([^<]*)</)?.[1];
  it('ilk adım tahmin istiyorsa grafik, seçenek şeridi, cevap ve satır sayısı gizli; tahmin kutusu ve "Tahmin etmeden devam et" var', () => {
    const html = uygulamaCiz(yukle('boy', { ipucu: 'kart' }));
    expect(html).toContain('data-tahmin-alani');
    expect(metin(html)).toContain('Önce tahminini yaz.');
    expect(metin(html)).toContain('Tahmin etmeden devam et');
    expect(html).not.toMatch(/<svg[^>]*data-grafik/);
    expect(html).not.toContain('data-secenek-seridi');
    expect(html).not.toContain('data-cevap-dugmesi');
    expect(tabloDurumu(html)).toBe('1 değişken');
    // Şerit (kart kapalı): grafik ve satır sayısı görünür
    const serit = uygulamaCiz(yukle('boy', { ipucu: 'serit' }));
    expect(serit).not.toContain('data-tahmin-alani');
    expect(serit).toMatch(/<svg[^>]*data-grafik/);
    expect(tabloDurumu(serit)).toBe('24 satır · 1 değişken');
  });

  it('lisede ve sorusu grafiğe bakarak yanıtlanan örnekte (mac, sinav) hiçbir şey gizlenmez', () => {
    for (const id of ['uyku', 'mac', 'sinav']) {
      const html = uygulamaCiz(yukle(id, { ipucu: 'kart' }));
      expect(html, id).not.toContain('data-tahmin-alani');
      expect(html, id).toMatch(/<svg[^>]*data-grafik/);
      expect(html, id).toContain('data-cevap-dugmesi');
    }
    for (const o of ORNEK_VERILER) if (liseSinifi(o.sinif)) expect(tahminIstenir(o), o.id).toBe(false);
  });

  it('tahmin istenen her örneğin kısa sonucu var; son adımda tahminle yan yana yazar, tahmin yoksa yazmaz', () => {
    for (const o of ORNEK_VERILER) if (tahminIstenir(o)) expect(o.rehber[0].sonuc?.length, o.id).toBeGreaterThan(3);
    const gelis = ornekBul('gelis')!;
    expect(tahminKarsilastirmasi(gelis, ' Servisle ')).toBe('Tahminin: Servisle · Sonuç: Yürüyerek (8 öğrenci)');
    expect(tahminKarsilastirmasi(gelis, '  ')).toBeNull();
    const kart = (ilkAdim: number, yazi: string) =>
      renderToStaticMarkup(
        <KesifKarti ornek={gelis} sekme="nokta" ozellikler={OZELLIKLER} gorunum="kart" onGorunum={bos} onKapat={bos} onEylem={bos} ilkAdim={ilkAdim} tahmin={{ metin: yazi, bekliyor: false }} />,
      );
    expect(kart(3, 'Servisle')).toContain('Tahminin: Servisle · Sonuç: Yürüyerek (8 öğrenci)');
    expect(kart(2, 'Servisle')).not.toContain('data-tahmin-karsilastirmasi');
    expect(kart(3, '')).not.toContain('data-tahmin-karsilastirmasi');
  });
});

describe('No 44: basık dokunmatik ekranda 44 px dokunma alanı', () => {
  it('görünen boyu 36 px kalan düğmeler ya ::after alanı taşır ya da dokunmatikte 44 px olur', () => {
    expect(DUGME).toContain('basik:[@media(pointer:coarse)]:after:-inset-y-[5px]');
    for (const d of [yukle('okunan', { ipucu: 'serit' }), yukle('gezi', { ipucu: 'kart' }), yukle('boy', { ipucu: 'serit' })]) {
      const html = uygulamaCiz(d);
      const dugmeler = Array.from(html.matchAll(/<button[^>]*class="([^"]*)"/g), (m) => m[1].replace(/&amp;/g, '&')).filter((c) => /(^| )basik:h-9( |$)/.test(c));
      expect(dugmeler.length).toBeGreaterThan(5);
      for (const c of dugmeler) expect(c).toMatch(/basik:\[@media\(pointer:coarse\)\]:(after:-inset-y-\[5px\]|h-11)/);
    }
  });
});
