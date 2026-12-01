// @vitest-environment node
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { LayoutMode } from '@/types/workspace';
import { TOOL_GROUPS } from '../toolDefinitions';
import { TREE_TOOL_GROUPS } from '../treeToolDefinitions';
import { TOOL_SHORTCUTS } from '../toolShortcuts';
import { KADEME_DUZEYLERI, KADEME_KIMLIKLERI, HER_KADEMEDE_ACIK_ARACLAR, gorunenAracSayisi, gruplariSuz, type KademeDuzeyi } from '../kademeDuzeyleri';
import { kilavuzBolumleri } from '../kullanimKilavuzu';
import { TOOLBAR_OPERATIONS } from '@/math/commands/catalog';
import { TOOLS } from '@/math/commands/handlers/app/tools';
import {
  ARAC_CUBUGU_KONUMU_ANAHTARI,
  ARAC_CUBUGU_SECENEKLERI,
  aracCubuguKonumu,
  aracCubuguTercihiniAyarla,
  aracCubuguTercihiniCoz,
  aracCubuguTercihiniOku,
  cebirPaneliVarMi,
  etkinGrubuBul,
  grupTemsilcisi,
} from '../aracCubuguKonumu';
import { UST_PANEL_DUGMELERI, UstAracCubugu, listeYeriniHesapla } from '../UstAracCubugu';
import { GorunumDuzeniPaneli } from '../gorunumDuzenleri';

/*
 * TEGM geri bildirimi, Kasım 2026:
 *  1. "Çokgen Araçları" kaldırıldı; Düzgün Çokgen, Kare ve Dikdörtgen "Düzgün Çokgenler" başlığında (Çokgen temelde kalır).
 *  2. Cebir paneliyle birlikte çizim alanı daralmasın diye 2B araç çubuğu üstte de durabilir (aracCubuguKonumu.ts).
 */

const KOK = path.resolve(__dirname, '..');
const oku = (dosya: string) => readFileSync(path.join(KOK, dosya), 'utf8');
const DUZENLER: LayoutMode[] = ['2d_only', '3d_only', '2d_3d', 'algebra_only', 'algebra_2d', 'algebra_3d', 'three_col', 'default'];
const EMOJI = /\p{Extended_Pictographic}/u;

describe('Düzgün Çokgenler grubu', () => {
  it('"Çokgen Araçları" yok; "Düzgün Çokgenler" tek başlık: Düzgün Çokgen, Kare, Dikdörtgen', () => {
    for (const ad of [...TOOL_GROUPS.map((g) => g.groupName), ...TREE_TOOL_GROUPS.map((g) => g.name)]) expect(ad).not.toBe('Çokgen Araçları');
    const gruplar = TREE_TOOL_GROUPS.filter((g) => g.name === 'Düzgün Çokgenler');
    expect(gruplar).toHaveLength(1);
    expect(gruplar[0].id).toBe('duzgun_cokgenler');
    expect(gruplar[0].tools.map((t) => `${t.id}: ${t.name}`)).toEqual(['regular_polygon: Düzgün Çokgen', 'square: Kare', 'rectangle: Dikdörtgen']);
    // Kare ve dikdörtgen gibi şekillerin hepsi bu başlıkta: başka grupta yoklar
    const baskaGruplarda = TREE_TOOL_GROUPS.filter((g) => g.id !== 'duzgun_cokgenler').flatMap((g) => g.tools.map((t) => t.id));
    for (const arac of ['regular_polygon', 'square', 'rectangle']) expect(baskaGruplarda, arac).not.toContain(arac);
  });

  it('Çokgen Temel Çizim Araçları\'nda kalır', () => {
    const temel = TREE_TOOL_GROUPS.find((g) => g.id === 'temel_cizim')!;
    expect(temel.tools.map((t) => t.id)).toEqual(['point', 'segment', 'line', 'ray', 'segment_length', 'circle', 'polygon', 'pen']);
  });

  it('dikdörtgen düzgün çokgen değildir: açıklaması onu düzgün diye anmaz', () => {
    const dikdortgen = TOOL_GROUPS.flatMap((g) => g.tools).find((t) => t.id === 'rectangle')!;
    expect(dikdortgen.description).not.toMatch(/düzgün/i);
    expect(dikdortgen.description).toBe('Köşeden karşı köşeye sürükleyerek dikdörtgen çizin.');
  });

  it('komut kataloğundaki grup adları paneldeki grupla aynı (çokgen araçları)', () => {
    const grubu = new Map(TOOL_GROUPS.flatMap((g) => g.tools.map((t) => [t.id as string, g.groupName] as const)));
    for (const arac of ['polygon', 'regular_polygon', 'square', 'rectangle']) {
      const kayit = TOOLBAR_OPERATIONS.find((o) => o.tool === arac)!;
      expect(kayit.group, arac).toBe(grubu.get(arac));
    }
    expect(TOOLBAR_OPERATIONS.some((o) => o.group === 'Çokgen Araçları')).toBe(false);
  });

  it('komut motorunun araç listesi aynı sırada (Düzgün Çokgen Elips\'ten sonra, Kare ve Dikdörtgenle)', () => {
    const sira = TOOLS.map((t) => t.id);
    expect(sira.slice(sira.indexOf('ellipse'), sira.indexOf('ellipse') + 4)).toEqual(['ellipse', 'regular_polygon', 'square', 'rectangle']);
  });

  it('kısayollar değişmez (Shift+P Düzgün Çokgen, K Kare, Shift+D Dikdörtgen, P Çokgen)', () => {
    expect([TOOL_SHORTCUTS.regular_polygon, TOOL_SHORTCUTS.square, TOOL_SHORTCUTS.rectangle, TOOL_SHORTCUTS.polygon]).toEqual(['Shift+P', 'K', 'Shift+D', 'P']);
  });

  it('her kademe araçlarını korur; ilkokulda üçü de Düzgün Çokgenler\'de', () => {
    for (const id of KADEME_KIMLIKLERI) {
      expect(gorunenAracSayisi(TREE_TOOL_GROUPS, id), id).toBe(KADEME_DUZEYLERI[id].araclar.length + HER_KADEMEDE_ACIK_ARACLAR.length);
      const grup = gruplariSuz(TREE_TOOL_GROUPS, id).find((g) => g.id === 'duzgun_cokgenler');
      expect(grup?.tools.map((t) => t.id), id).toEqual(['regular_polygon', 'square', 'rectangle']);
    }
  });

  it('kullanım kılavuzu grubu yeni adıyla ve örneğiyle anlatır', () => {
    const gruplar = kilavuzBolumleri('ortaokul').find((b) => b.baslik === 'Araç grupları')!;
    const madde = gruplar.maddeler!.find((m) => m.startsWith('Düzgün Çokgenler:'));
    expect(madde).toBe('Düzgün Çokgenler: Düzgün Çokgen, Kare, Dikdörtgen. Örnek: Düzgün Çokgen ile kenar sayısına 6 yazın; düzgün altıgen çizilir.');
    expect(JSON.stringify(kilavuzBolumleri('tum'))).not.toContain('Çokgen Araçları');
  });

  it('Araçlar menüsü: Düzgün Çokgenler alt menüdür; elle yazılmış Düzgün Çokgen maddesi kalmadı', () => {
    const menu = oku('WorkspaceMenuBar.tsx');
    expect(menu).toMatch(/ARACLAR_MENUSU_ALT_GRUPLARI: readonly string\[\] = \['olcme', 'duzgun_cokgenler', 'insa', 'donusum'\]/);
    expect(menu).toContain('duzgun_cokgenler: <Hexagon');
    const blok = menu.slice(menu.indexOf('4. ARAÇLAR MENÜSÜ'), menu.indexOf('5. EKLE MENÜSÜ'));
    expect(blok).not.toContain('<span>Düzgün Çokgen</span>');
    expect(blok).not.toContain("aracMenudeGorunur('regular_polygon')");
  });
});

describe('araç çubuğunun yeri (aracCubuguKonumu)', () => {
  afterEach(() => {
    aracCubuguTercihiniAyarla(null);
    delete (globalThis as { window?: unknown }).window;
  });

  it('Cebir paneli olan düzenler', () => {
    expect(DUZENLER.filter(cebirPaneliVarMi)).toEqual(['algebra_only', 'algebra_2d', 'algebra_3d', 'three_col', 'default']);
  });

  it('seçim yoksa: Cebir paneli varsa üstte, yoksa solda; seçim varsa her düzende o', () => {
    expect(Object.fromEntries(DUZENLER.map((d) => [d, aracCubuguKonumu(null, d)]))).toEqual({
      '2d_only': 'sol', '3d_only': 'sol', '2d_3d': 'sol',
      algebra_only: 'ust', algebra_2d: 'ust', algebra_3d: 'ust', three_col: 'ust', default: 'ust',
    });
    for (const d of DUZENLER) {
      expect(aracCubuguKonumu('sol', d), d).toBe('sol');
      expect(aracCubuguKonumu('ust', d), d).toBe('ust');
    }
  });

  it('saklanan değer: yalnız sol / ust tanınır, başka her şey "seçim yok"', () => {
    expect(aracCubuguTercihiniCoz('sol')).toBe('sol');
    expect(aracCubuguTercihiniCoz(' UST ')).toBe('ust');
    for (const ham of [null, undefined, '', 'üst', 'left', 'top', 1, {}, ['ust']]) expect(aracCubuguTercihiniCoz(ham), String(ham)).toBeNull();
  });

  it('seçenekler: Solda, Üstte (menü ve Görünümler sekmesi bu listeden)', () => {
    expect(ARAC_CUBUGU_SECENEKLERI.map((s) => `${s.konum}: ${s.ad}`)).toEqual(['sol: Solda', 'ust: Üstte']);
    for (const s of ARAC_CUBUGU_SECENEKLERI) expect(s.aciklama).not.toMatch(EMOJI);
  });

  it('tercih tarayıcıda saklanır; null seçimi siler', () => {
    const depo = new Map<string, string>();
    (globalThis as { window?: unknown }).window = {
      localStorage: {
        getItem: (k: string) => depo.get(k) ?? null,
        setItem: (k: string, v: string) => void depo.set(k, v),
        removeItem: (k: string) => void depo.delete(k),
      },
    };
    expect(ARAC_CUBUGU_KONUMU_ANAHTARI).toBe('geoeba_arac_cubugu_konumu_v1');
    aracCubuguTercihiniAyarla('ust');
    expect(depo.get(ARAC_CUBUGU_KONUMU_ANAHTARI)).toBe('ust');
    expect(aracCubuguTercihiniOku()).toBe('ust');
    aracCubuguTercihiniAyarla('sol');
    expect(depo.get(ARAC_CUBUGU_KONUMU_ANAHTARI)).toBe('sol');
    aracCubuguTercihiniAyarla(null);
    expect(depo.has(ARAC_CUBUGU_KONUMU_ANAHTARI)).toBe(false);
    expect(aracCubuguTercihiniOku()).toBeNull();
  });

  it('depolama yoksa (sunucu, gizli sekme) seçim bellekte kalır, hata atılmaz', () => {
    expect(() => aracCubuguTercihiniAyarla('ust')).not.toThrow();
    expect(aracCubuguTercihiniOku()).toBe('ust');
  });
});

describe('üst çubuğun grup düğmesi (saf yardımcılar)', () => {
  const gruplar = gruplariSuz(TREE_TOOL_GROUPS, 'tum');

  it('etkin grup: aracın asıl grubu; aynı araç başka gruptan seçildiyse o grup', () => {
    expect(etkinGrubuBul(gruplar, 'circle')).toBe('temel_cizim');
    expect(etkinGrubuBul(gruplar, 'circle', 'cember')).toBe('cember');
    expect(etkinGrubuBul(gruplar, 'square', 'temel_cizim')).toBe('duzgun_cokgenler');
    expect(etkinGrubuBul(gruplar, 'pan')).toBeNull();
  });

  it('temsilci: etkin grupta etkin araç; değilse son seçilen, o da yoksa ilk araç', () => {
    const grup = gruplar.find((g) => g.id === 'duzgun_cokgenler')!;
    expect(grupTemsilcisi(grup, 'select', 'duzenleme', {})?.id).toBe('regular_polygon');
    expect(grupTemsilcisi(grup, 'select', 'duzenleme', { duzgun_cokgenler: 'rectangle' })?.id).toBe('rectangle');
    expect(grupTemsilcisi(grup, 'square', 'duzgun_cokgenler', { duzgun_cokgenler: 'rectangle' })?.id).toBe('square');
    // Kademe süzgecinin gizlediği son seçim sayılmaz
    const temel = gruplariSuz(TREE_TOOL_GROUPS, 'ilkokul').find((g) => g.id === 'temel_cizim')!;
    expect(grupTemsilcisi(temel, 'select', 'duzenleme', { temel_cizim: 'segment' })?.id).toBe('point');
  });
});

describe('üst çubuk (çizim)', () => {
  const ciz = (kademe: KademeDuzeyi, ek: Partial<React.ComponentProps<typeof UstAracCubugu>> = {}) =>
    renderToStaticMarkup(
      <UstAracCubugu
        gruplar={gruplariSuz(TREE_TOOL_GROUPS, kademe)}
        etkinArac="select"
        kademe={kademe}
        onAracSec={() => {}}
        acikPanel={null}
        onPanelSec={() => {}}
        nesneSayisi={3}
        seciliNesneVar={false}
        {...ek}
      />
    );

  it('her grup bir düğme (kademe süzgeciyle aynı gruplar), sağ uçta dört panel düğmesi', () => {
    for (const kademe of ['tum', ...KADEME_KIMLIKLERI] as KademeDuzeyi[]) {
      const html = ciz(kademe);
      const dugmeler = [...html.matchAll(/data-ust-grup="([a-z_]+)"/g)].map((m) => m[1]);
      expect(dugmeler, kademe).toEqual(gruplariSuz(TREE_TOOL_GROUPS, kademe).map((g) => g.id));
      expect([...html.matchAll(/data-ust-panel="([a-z]+)"/g)].map((m) => m[1])).toEqual(['nesneler', 'baglamlar', 'gorunumler', 'ara']);
    }
    expect(UST_PANEL_DUGMELERI.map((d) => d.ad)).toEqual(['Nesneler', 'Bağlamlar', 'Görünümler', 'Ara']);
  });

  it('etkin aracın grubu vurgulanır ve düğme o aracın adını taşır', () => {
    const html = ciz('tum', { etkinArac: 'square' });
    const dugme = html.match(/<button[^>]*data-ust-grup="duzgun_cokgenler"[^>]*>/)![0];
    expect(dugme).toContain('aria-label="Düzgün Çokgenler: Kare"');
    expect(dugme).toContain('ring-primary/60');
    expect(html.match(/<button[^>]*data-ust-grup="temel_cizim"[^>]*>/)![0]).not.toContain('ring-primary/60');
  });

  it('açık grup listesi: simge, ad ve kısayol; ilkokulda kısayol harfi yok, kademe notu var', () => {
    const html = ciz('tum', { baslangicAcikGrup: 'duzgun_cokgenler' });
    const liste = html.slice(html.indexOf('data-ust-grup-listesi="duzgun_cokgenler"'));
    expect([...liste.matchAll(/role="menuitemradio"[^>]*>[\s\S]*?<span class="flex-1[^"]*">([^<]+)<\/span>/g)].map((m) => m[1])).toEqual(['Düzgün Çokgen', 'Kare', 'Dikdörtgen']);
    expect(liste).toContain('<kbd');
    const ilkokul = ciz('ilkokul', { baslangicAcikGrup: 'duzgun_cokgenler' });
    expect(ilkokul.slice(ilkokul.indexOf('data-ust-grup-listesi'))).not.toContain('<kbd');
    expect(ilkokul).toContain('İlkokul araçları gösteriliyor.');
  });

  it('dokunmatik tahta: düğmeler 44 px; açık panelin düğmesi işaretli; emoji yok', () => {
    const html = ciz('tum', { acikPanel: 'nesneler', baslangicAcikGrup: 'olcme' });
    expect(html).toMatch(/data-ust-grup="temel_cizim"[^>]*class="[^"]*w-11 h-11/);
    expect(html).toMatch(/data-ust-panel="nesneler"[^>]*aria-expanded="true"/);
    expect(html).toMatch(/data-ust-panel="ara"[^>]*aria-expanded="false"/);
    for (const satir of html.match(/role="menuitemradio"[^>]*class="[^"]*"/g)!) expect(satir).toContain('min-h-[44px]');
    expect(html).toContain('>3</span>');
    expect(html).not.toMatch(EMOJI);
  });

  it('dar ekranda çubuk alt satıra kayar (yatay taşma yok)', () => {
    expect(ciz('tum')).toMatch(/data-ust-arac-cubugu="true" class="flex flex-wrap/);
  });

  it('açılan liste çubuğun kenarlarını aşmaz (sağa yakın düğme, telefon genişliği)', () => {
    const genis = { left: 0, right: 1600, width: 1600 };
    expect(listeYeriniHesapla(genis, { left: 200 })).toEqual({ sol: 0, genislik: 256 });
    expect(listeYeriniHesapla(genis, { left: 1500 })).toEqual({ sol: -164, genislik: 256 });
    // 390 px: liste sola kayar, 8 px payla sağ kenarda biter
    const telefon = { left: 0, right: 390, width: 390 };
    const yer = listeYeriniHesapla(telefon, { left: 200 });
    expect(200 + yer.sol + yer.genislik).toBe(382);
    expect(200 + yer.sol).toBeGreaterThanOrEqual(8);
    // Çubuk listeden darsa liste çubuğa sığacak kadar daralır
    expect(listeYeriniHesapla({ left: 0, right: 200, width: 200 }, { left: 150 })).toEqual({ sol: -142, genislik: 184 });
    expect(listeYeriniHesapla(undefined, { left: 10 })).toEqual({ sol: 0, genislik: 256 });
  });
});

describe('Görünümler sekmesi ve yerleşim', () => {
  it('2B panelde "Araç çubuğu: Solda / Üstte" seçimi; seçim yokken Cebir düzeninde Üstte işaretli', () => {
    const html = renderToStaticMarkup(<GorunumDuzeniPaneli layoutMode="algebra_2d" aracCubuguSecimi />);
    expect(html).toContain('role="radiogroup"');
    expect(html).toMatch(/aria-checked="true"[^>]*data-arac-cubugu-konumu="ust"/);
    expect(html).toMatch(/aria-checked="false"[^>]*data-arac-cubugu-konumu="sol"/);
    expect(html).toContain('Seçim yapılmadı');
    const yalniz2B = renderToStaticMarkup(<GorunumDuzeniPaneli layoutMode="2d_only" aracCubuguSecimi />);
    expect(yalniz2B).toMatch(/aria-checked="true"[^>]*data-arac-cubugu-konumu="sol"/);
  });

  it('3B paneli (seçim istemeyen çağıran) değişmez', () => {
    expect(renderToStaticMarkup(<GorunumDuzeniPaneli layoutMode="3d_only" />)).not.toContain('data-arac-cubugu-secimi');
    expect(oku('Toolbar3D.tsx')).not.toContain('aracCubuguSecimi');
  });

  it('WorkspaceView yalnız 2B araç panelini üste alır; Görünüm menüsünde seçim var', () => {
    const gorunum = oku('WorkspaceView.tsx');
    expect(gorunum).toContain("const ustCubuk = !show3DToolbar && aracCubuguYeri === 'ust';");
    expect(gorunum).toContain("konum={ustCubuk ? 'ust' : 'sol'}");
    expect(gorunum.match(/konum=\{ustCubuk/g)).toHaveLength(1);
    const menu = oku('WorkspaceMenuBar.tsx');
    expect(menu).toContain('ARAC_CUBUGU_SECENEKLERI.map');
    expect(menu).toContain('setAracCubuguYeri(konum)');
  });
});
