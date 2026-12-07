// @vitest-environment node
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TREE_TOOL_GROUPS } from '../treeToolDefinitions';
import { TREE_TOOL_GROUPS_3D } from '../treeToolDefinitions3D';
import { gruplariSuz } from '../kademeDuzeyleri';
import { kilavuzBolumleri } from '../kullanimKilavuzu';
import type { PaletDurumu } from '../paletler';

/*
 * Paletlerim (kullanıcı, 7 Aralık 2026): tuvalin altındaki panelde kullanıcının seçtiği araçlar; düzenleme modunda yer
 * değiştirme ve çıkarma; tarayıcıda saklanır.
 */

/** Sunucu çiziminde depo boş görünür: panelin çizim testleri durumu buradan verir */
const cizimDurumu = vi.hoisted(() => ({ deger: null as unknown }));
vi.mock('../paletler', async (asil) => {
  const modul = await asil<typeof import('../paletler')>();
  return { ...modul, usePaletler: () => cizimDurumu.deger ?? modul.BOS_PALET_DURUMU };
});

const {
  BOS_PALET_DURUMU, PALETLER_ANAHTARI, PALET_SINIRI, birakmaSirasi, duzenlemeAyarla, enYakinKutu, paletAdlandir, paletAnahtari,
  paletDurumunuCoz, paletOlustur, paletSec, paletSil, paleteEkle, paletleriGuncelle, paletleriOku, palettekiniDegistir,
  palettenCikar, paletteTasi, paneliAcKapat, seciliPalet, yeniPaletAdi,
} = await import('../paletler');
const { PaletPaneli, ipucuYeri } = await import('../PaletPaneli');
const { PaleteEkleDugmesi, paletSurukleme } = await import('../PaleteEkle');
const { UstAracCubugu } = await import('../UstAracCubugu');

const KOK = path.resolve(__dirname, '..');
const oku = (dosya: string) => readFileSync(path.join(KOK, dosya), 'utf8');

const durum = (araclar: string[], ek: Partial<PaletDurumu> = {}): PaletDurumu => ({
  acik: true, seciliId: 'p1', paletler: [{ id: 'p1', ad: 'Palet 1', araclar }], duzenleme: false, ...ek,
});
const araclari = (d: PaletDurumu) => seciliPalet(d)!.araclar;

describe('palet kuralları', () => {
  it('yeni palet: boş, seçili, panel düzenleme modunda açık; ad kullanılmayan ilk sayı', () => {
    const d = paletOlustur(paletOlustur(BOS_PALET_DURUMU, 'a'), 'b');
    expect(d).toEqual({ acik: true, seciliId: 'b', duzenleme: true, paletler: [{ id: 'a', ad: 'Palet 1', araclar: [] }, { id: 'b', ad: 'Palet 2', araclar: [] }] });
    expect(yeniPaletAdi([{ id: 'b', ad: 'Palet 2', araclar: [] }])).toBe('Palet 1');
  });

  it('palet sayısı sınırlı', () => {
    let d: PaletDurumu = BOS_PALET_DURUMU;
    for (let i = 0; i < PALET_SINIRI + 5; i++) d = paletOlustur(d, `p${i}`);
    expect(d.paletler).toHaveLength(PALET_SINIRI);
  });

  it('araç ekleme: sona ya da verilen aracın önüne; bir araç bir kez; tanınmayan anahtar eklenmez', () => {
    let d = durum(['2D:point']);
    d = paleteEkle(d, 'p1', '2D:segment');
    d = paleteEkle(d, 'p1', '2D:circle', '2D:segment');
    expect(araclari(d)).toEqual(['2D:point', '2D:circle', '2D:segment']);
    expect(paleteEkle(d, 'p1', '2D:point')).toBe(d);
    expect(paleteEkle(d, 'p1', '<b>')).toBe(d);
    expect(araclari(palettenCikar(d, 'p1', '2D:circle'))).toEqual(['2D:point', '2D:segment']);
    expect(palettenCikar(d, 'p1', '2D:line')).toBe(d);
  });

  it('yer değiştirme: görünen araçlar arasında; görünmeyenler (3B, kademe dışı) yerinde kalır', () => {
    const d = durum(['2D:point', '3D:kare_prizma', '2D:segment', '2D:circle']);
    const gorunen = ['2D:point', '2D:segment', '2D:circle'];
    expect(araclari(paletteTasi(d, 'p1', gorunen, '2D:circle', 0))).toEqual(['2D:circle', '3D:kare_prizma', '2D:point', '2D:segment']);
    expect(araclari(paletteTasi(d, 'p1', gorunen, '2D:point', 1))).toEqual(['2D:segment', '3D:kare_prizma', '2D:point', '2D:circle']);
    // Sınırların dışı en yakın uca, aynı yer değişmez
    expect(araclari(paletteTasi(d, 'p1', gorunen, '2D:segment', 99))).toEqual(['2D:point', '3D:kare_prizma', '2D:circle', '2D:segment']);
    expect(paletteTasi(d, 'p1', gorunen, '2D:point', -1)).toBe(d);
    expect(paletteTasi(d, 'p1', gorunen, '2D:line', 0)).toBe(d);
  });

  it('ad: boşluklar toplanır, 30 harfte kesilir, boş ad yok sayılır', () => {
    const d = durum([]);
    expect(seciliPalet(paletAdlandir(d, 'p1', '  Üçgen   dersi '))!.ad).toBe('Üçgen dersi');
    expect(seciliPalet(paletAdlandir(d, 'p1', 'a'.repeat(50)))!.ad).toHaveLength(30);
    expect(paletAdlandir(d, 'p1', '   ')).toBe(d);
  });

  it('silme: yerine gelen, yoksa önceki palet seçilir; düzenleme biter', () => {
    const d: PaletDurumu = { acik: true, seciliId: 'b', duzenleme: true, paletler: ['a', 'b', 'c'].map((id) => ({ id, ad: id, araclar: [] })) };
    expect(paletSil(d, 'b').seciliId).toBe('c');
    expect(paletSil(d, 'b').duzenleme).toBe(false);
    expect(paletSil(paletSil(d, 'c'), 'b').seciliId).toBe('a');
    expect(paletSil(durum([]), 'p1')).toMatchObject({ seciliId: null, paletler: [] });
    expect(paletSec(d, 'yok')).toBe(d);
  });

  it('panel kapanınca düzenleme de biter', () => {
    const d = duzenlemeAyarla(durum([]), true);
    expect(paneliAcKapat(d)).toMatchObject({ acik: false, duzenleme: false });
    expect(duzenlemeAyarla(d, true)).toBe(d);
  });

  it('sürükleme: en yakın düğme; listeden bırakınca düğmenin sol yarısı önü, sağ yarısı arkası', () => {
    const kutular = [0, 100, 200].map((left) => ({ left, top: 0, width: 80, height: 60 }));
    expect(enYakinKutu(kutular, 150, 30)).toBe(1);
    expect(enYakinKutu(kutular, 900, 30)).toBe(2);
    expect(enYakinKutu([], 1, 1)).toBe(-1);
    expect(birakmaSirasi(kutular, 110, 30)).toBe(1);
    expect(birakmaSirasi(kutular, 170, 30)).toBe(2);
    expect(birakmaSirasi(kutular, 900, 30)).toBe(3);
    expect(birakmaSirasi([], 1, 1)).toBe(0);
  });
});

describe('tarayıcıda saklama', () => {
  const depo = new Map<string, string>();
  beforeEach(() => {
    depo.clear();
    (globalThis as { window?: unknown }).window = {
      localStorage: { getItem: (k: string) => depo.get(k) ?? null, setItem: (k: string, v: string) => void depo.set(k, v) },
    };
  });
  afterEach(() => {
    paletleriGuncelle(() => BOS_PALET_DURUMU);
    delete (globalThis as { window?: unknown }).window;
  });

  it('paletler, seçili palet ve panelin açıklığı saklanır; düzenleme modu saklanmaz', () => {
    expect(PALETLER_ANAHTARI).toBe('geoeba_paletler_v1');
    paletleriGuncelle((d) => paleteEkle(paletOlustur(d, 'p1'), 'p1', '2D:point'));
    palettekiniDegistir('2D:segment');
    palettekiniDegistir('2D:point');
    expect(JSON.parse(depo.get(PALETLER_ANAHTARI)!)).toEqual({ acik: true, seciliId: 'p1', paletler: [{ id: 'p1', ad: 'Palet 1', araclar: ['2D:segment'] }] });
    // Yeniden açılışta aynı paletler, kullanıma hazır
    expect(paletDurumunuCoz(depo.get(PALETLER_ANAHTARI)!)).toEqual({ ...paletleriOku(), duzenleme: false });
  });

  it('depolama kapalıysa hata atılmaz; palet bellekte kalır', () => {
    (globalThis as { window?: unknown }).window = { localStorage: { getItem: () => { throw new Error('engelli'); }, setItem: () => { throw new Error('engelli'); } } };
    expect(() => paletleriGuncelle((d) => paletOlustur(d, 'p1'))).not.toThrow();
    expect(seciliPalet(paletleriOku())!.ad).toBe('Palet 1');
  });

  it('bozuk kayıt hata vermez; tanınmayan parçalar ayıklanır', () => {
    for (const ham of [null, '', '{', 'null', '[]', '{"paletler":1}', '"x"']) expect(paletDurumunuCoz(ham), String(ham)).toEqual(BOS_PALET_DURUMU);
    expect(
      paletDurumunuCoz(JSON.stringify({ acik: 'evet', seciliId: 'yok', paletler: [null, { id: 'a', ad: '', araclar: ['2D:point', '2D:point', 5, 'point', '4D:x'] }, { id: 'a', ad: 'kopya' }, { ad: 'kimliksiz' }] }))
    ).toEqual({ acik: false, seciliId: 'a', duzenleme: false, paletler: [{ id: 'a', ad: 'Palet 1', araclar: ['2D:point'] }] });
  });

  it('bütün araçların anahtarı saklanabilir (2B ve 3B)', () => {
    let d = durum([]);
    const hepsi = [
      ...new Set(TREE_TOOL_GROUPS.flatMap((g) => g.tools.map((t) => paletAnahtari('2D', t.id)))),
      ...TREE_TOOL_GROUPS_3D.flatMap((g) => g.tools.map((t) => paletAnahtari('3D', t.id))),
    ];
    for (const a of hepsi) d = paleteEkle(d, 'p1', a);
    expect(araclari(paletDurumunuCoz(JSON.stringify(d)))).toEqual(hepsi);
  });
});

describe('alttaki panel (çizim)', () => {
  afterEach(() => {
    cizimDurumu.deger = null;
  });
  const ciz = (d: PaletDurumu, baslangic?: 'secici' | 'liste', kademe: 'lise' | 'ilkokul' = 'lise') => {
    cizimDurumu.deger = d;
    return renderToStaticMarkup(
      <PaletPaneli boyut="2D" gruplar={gruplariSuz(TREE_TOOL_GROUPS, kademe)} etkinMi={(id) => id === 'segment'} onAracSec={() => {}} baslangic={baslangic} />
    );
  };
  const karolar = (html: string) => [...html.matchAll(/data-palet-araci="([^"]+)"/g)].map((m) => m[1]);

  it('kapalıyken çizilmez; hiç palet yokken "Palet oluştur"', () => {
    expect(ciz(durum(['2D:point'], { acik: false }))).toBe('');
    const bos = ciz({ ...BOS_PALET_DURUMU, acik: true });
    expect(bos).toContain('Palet oluştur');
    expect(bos).not.toContain('data-palet-duzenle');
  });

  it('araçlar palet sırasıyla; etkin araç işaretli; kullanım modunda çıkarma düğmesi yok', () => {
    const html = ciz(durum(['2D:segment', '2D:point', '3D:kare_prizma']));
    expect(karolar(html)).toEqual(['2D:segment', '2D:point']);
    expect(html).toMatch(/data-palet-araci="2D:segment" aria-pressed="true"/);
    expect(html).toMatch(/data-palet-araci="2D:point" aria-pressed="false"/);
    expect(html).not.toContain('data-palet-cikar');
    expect(html).toContain('data-palet-arac-ekle');
    expect(html).toContain('data-palet-duzenle');
  });

  it('araçlar hep tek satırda: satır sarmaz, sığmayınca yana kayar (kullanıcı, 7 Aralık 2026)', () => {
    const html = ciz(durum(['2D:segment', '2D:point']));
    const satir = html.slice(0, html.indexOf('data-palet-araci'));
    expect(satir).toMatch(/class="[^"]*flex-nowrap[^"]*overflow-x-auto/);
    expect(satir).not.toMatch(/max-width:519px\)\]:flex-wrap/); // yalnız telefonda, düzenlerken alt satıra iner
  });

  it('düğmeler yalnız simge; adı üzerine gelince balonda (kullanıcı, 7 Aralık 2026)', () => {
    for (const duzenleme of [false, true]) {
      const html = ciz({ ...durum(['2D:segment', '2D:point']), duzenleme });
      expect(html).not.toMatch(/>(Doğru Parçası|Nokta|Araç ekle|Düzenle)</);
      expect(html).toMatch(/aria-label="Doğru Parçası/);
      expect(html).toContain('aria-label="Araç ekle"');
      expect(html).not.toMatch(/data-palet-araci="[^"]+"[^>]* title=/); // tarayıcının gecikmeli balonu ikinci kez açılmaz
      expect(html).not.toContain('data-palet-ipucu');
    }
  });

  it('ad balonu düğmenin ortasında; panelin kenarında kenara yaslanır, taşmaz', () => {
    const panel = { left: 100, right: 1100 };
    expect(ipucuYeri(panel, { left: 574, right: 626 })).toEqual({ hiza: 'orta', uzaklik: 500 });
    expect(ipucuYeri(panel, { left: 110, right: 162 })).toEqual({ hiza: 'sol', uzaklik: 10 });
    expect(ipucuYeri(panel, { left: 1052, right: 1096 })).toEqual({ hiza: 'sag', uzaklik: 8 });
  });

  it('düzenleme modu: ad kutusu, her araçta ×, paleti sil ve Bitti', () => {
    const html = ciz(durum(['2D:segment', '2D:point'], { duzenleme: true }));
    expect([...html.matchAll(/data-palet-cikar="([^"]+)"/g)].map((m) => m[1])).toEqual(['2D:segment', '2D:point']);
    expect(html).toMatch(/data-palet-adi="true"[^>]*value="Palet 1"|value="Palet 1"[^>]*data-palet-adi/);
    for (const isaret of ['data-palet-sil', 'data-palet-bitti', 'touch-none']) expect(html).toContain(isaret);
  });

  it('kademe dışındaki araç gösterilmez ama palette kalır', () => {
    const html = ciz(durum(['2D:segment']), undefined, 'ilkokul');
    expect(karolar(html)).toEqual([]);
    expect(html).toContain('Bu paletin araçları bu görünümde yok.');
  });

  it('araç seçici: bütün araçlar bir kez, palettekiler işaretli', () => {
    const html = ciz(durum(['2D:circle']), 'secici');
    const secenekler = [...html.matchAll(/data-palet-secenegi="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(secenekler).size).toBe(secenekler.length);
    expect(secenekler).toContain('2D:polygon');
    expect(html).toMatch(/data-palet-secenegi="2D:circle" aria-pressed="true"/);
    expect(html).toMatch(/data-palet-secenegi="2D:point" aria-pressed="false"/);
  });

  it('paletlerim listesi: adlar, araç sayısı ve yeni palet', () => {
    const d = durum(['2D:point'], { paletler: [{ id: 'p1', ad: 'Palet 1', araclar: ['2D:point'] }, { id: 'p2', ad: 'Üçgen dersi', araclar: [] }] });
    const html = ciz(d, 'liste');
    expect([...html.matchAll(/role="menuitemradio" aria-checked="(true|false)"[\s\S]*?truncate">([^<]+)</g)].map((m) => `${m[2]}: ${m[1]}`)).toEqual(['Palet 1: true', 'Üçgen dersi: false']);
    expect(html).toContain('Yeni palet oluştur');
  });
});

describe('araç çubuğu bağlantısı', () => {
  const palet = { id: 'p1', ad: 'Palet 1', araclar: ['2D:point'], duzenleme: false };

  it('satırdaki + düğmesi yalnız panel açıkken; düzenlemede hep görünür', () => {
    expect(renderToStaticMarkup(<PaleteEkleDugmesi palet={null} anahtar="2D:point" ad="Nokta" />)).toBe('');
    expect(renderToStaticMarkup(<PaleteEkleDugmesi palet={palet} anahtar="2D:point" ad="Nokta" />)).toMatch(/aria-pressed="true" aria-label="Nokta: paletten çıkar"[\s\S]*class="hidden group-hover\/arac:grid/);
    expect(renderToStaticMarkup(<PaleteEkleDugmesi palet={{ ...palet, duzenleme: true }} anahtar="2D:line" ad="Doğru" />)).toMatch(/aria-label="Doğru: palete ekle"[\s\S]*class="grid /);
    expect(paletSurukleme(null, '2D:point')).toEqual({});
    expect(paletSurukleme(palet, '2D:point').draggable).toBe(true);
  });

  it('üst çubukta Paletlerim düğmesi', () => {
    const html = renderToStaticMarkup(
      <UstAracCubugu gruplar={gruplariSuz(TREE_TOOL_GROUPS, 'tum')} etkinArac="select" kademe="tum" onAracSec={() => {}} acikPanel={null} onPanelSec={() => {}} nesneSayisi={0} seciliNesneVar={false} paletAcik onPaletAcKapat={() => {}} />
    );
    expect(html).toMatch(/data-palet-dugmesi="true" aria-pressed="true" aria-label="Paletlerim"/);
  });

  it('2B ve 3B araç çubuğu paneli yuvaya yerleştirir; Görünüm menüsünde Paletlerim', () => {
    for (const dosya of ['Toolbar.tsx', 'Toolbar3D.tsx']) {
      expect(oku(dosya), dosya).toMatch(/createPortal\(\s*<PaletPaneli/);
      expect(oku(dosya), dosya).toContain('data-palet-dugmesi');
    }
    expect(oku('WorkspaceView.tsx').match(/paletYuvasi=\{paletYuvasi\}/g)).toHaveLength(2);
    expect(oku('WorkspaceMenuBar.tsx')).toContain('data-palet-menusu');
  });

  it('kılavuzda anlatılır (ilkokulun kısa kılavuzu dışında)', () => {
    for (const kademe of ['ortaokul', 'lise', 'tum'] as const) expect(kilavuzBolumleri(kademe).map((b) => b.baslik), kademe).toContain('Paletlerim');
  });
});
