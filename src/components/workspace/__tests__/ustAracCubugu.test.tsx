// @vitest-environment node
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { LayoutMode } from '@/types/workspace';
import { TOOL_GROUPS, aracAdi } from '../toolDefinitions';
import { TREE_TOOL_GROUPS } from '../treeToolDefinitions';
import { TOOL_SHORTCUTS } from '../toolShortcuts';
import { KADEME_DUZEYLERI, KADEME_KIMLIKLERI, HER_KADEMEDE_ACIK_ARACLAR, gorunenAracSayisi, gruplariSuz, type KademeDuzeyi } from '../kademeDuzeyleri';
import { kilavuzBolumleri } from '../kullanimKilavuzu';
import { TOOLBAR_OPERATIONS } from '@/math/commands/catalog';
import { TOOLS, findTool } from '@/math/commands/handlers/app/tools';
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
 * 1. Kullanıcı, 8 Aralık 2026: "düzgün çokgenlerden dikdörtgeni ve kareyi kaldıralım; düzgün çokgeni temel çizime alalım;
 *    sürgü etkileşim bölümünde de olmalı".
 * 2. TEGM geri bildirimi, Kasım 2026: Cebir paneliyle birlikte çizim alanı daralmasın diye 2B araç çubuğu üstte de
 *    durabilir (aracCubuguKonumu.ts).
 */

const KOK = path.resolve(__dirname, '..');
const oku = (dosya: string) => readFileSync(path.join(KOK, dosya), 'utf8');
const DUZENLER: LayoutMode[] = ['2d_only', '3d_only', '2d_3d', 'algebra_only', 'algebra_2d', 'algebra_3d', 'three_col', 'default'];
const EMOJI = /\p{Extended_Pictographic}/u;

describe('çokgen araçları', () => {
  it('"Düzgün Çokgenler" grubu yok; Düzgün Çokgen Temel Çizim Araçları\'nda, Çokgen\'den sonra', () => {
    for (const ad of [...TOOL_GROUPS.map((g) => g.groupName), ...TREE_TOOL_GROUPS.map((g) => g.name)]) expect(ad).not.toMatch(/Çokgen/);
    const temel = TREE_TOOL_GROUPS.find((g) => g.id === 'temel_cizim')!;
    expect(temel.tools.map((t) => t.id)).toEqual(['point', 'segment', 'line', 'ray', 'segment_length', 'circle', 'polygon', 'regular_polygon', 'pen']);
    expect(TOOLBAR_OPERATIONS.find((o) => o.tool === 'regular_polygon')?.group).toBe('Temel Çizim Araçları');
  });

  it('Kare ve Dikdörtgen panelde, kısayollarda ve kılavuzda yok; yazarak adıyla seçilir', () => {
    for (const arac of ['square', 'rectangle'] as const) {
      expect(TREE_TOOL_GROUPS.flatMap((g) => g.tools.map((t) => t.id))).not.toContain(arac);
      expect(TOOL_SHORTCUTS[arac]).toBe('');
      for (const id of KADEME_KIMLIKLERI) expect(KADEME_DUZEYLERI[id].araclar).not.toContain(arac);
    }
    expect([aracAdi('square'), aracAdi('rectangle')]).toEqual(['Kare', 'Dikdörtgen']);
    expect([findTool('kare')?.id, findTool('dikdortgen')?.id]).toEqual(['square', 'rectangle']);
    expect(TOOLS.map((t) => t.id)).not.toContain('square');
    const gruplar = kilavuzBolumleri('ortaokul').find((b) => b.baslik === 'Araç grupları')!;
    expect(gruplar.maddeler!.join(' ')).not.toMatch(/Kare|Dikdörtgen/);
  });

  it('Çokgen P, Düzgün Çokgen Shift+P', () => {
    expect([TOOL_SHORTCUTS.polygon, TOOL_SHORTCUTS.regular_polygon]).toEqual(['P', 'Shift+P']);
  });

  it('Araçlar menüsünde Düzgün Çokgen, Çokgen\'in altında bir satır', () => {
    const menu = oku('WorkspaceMenuBar.tsx');
    const blok = menu.slice(menu.indexOf('4. ARAÇLAR MENÜSÜ'), menu.indexOf('5. EKLE MENÜSÜ'));
    expect(blok.indexOf('<span>Düzgün Çokgen</span>')).toBeGreaterThan(blok.indexOf('<span>Çokgen</span>'));
    expect(blok).toContain("aracMenudeGorunur('regular_polygon')");
  });
});

describe('Sürgü yalnız Etkileşim\'de', () => {
  it('Düzenleme\'de yok (kullanıcı, 10 Aralık 2026); tek araç sayılır', () => {
    const gruplari = (duzey: KademeDuzeyi) => gruplariSuz(TREE_TOOL_GROUPS, duzey).filter((g) => g.tools.some((t) => t.id === 'slider')).map((g) => g.id);
    expect(gruplari('tum')).toEqual(['etkilesim']);
    expect(gruplari('lise')).toEqual(['etkilesim']);
    // Ortaokulda Etkileşim grubunda yalnız Sürgü, ilkokulda sürgü yoktur
    expect(gruplari('ortaokul')).toEqual(['etkilesim']);
    expect(gruplari('ilkokul')).toEqual([]);
    for (const id of KADEME_KIMLIKLERI) expect(gorunenAracSayisi(TREE_TOOL_GROUPS, id), id).toBe(KADEME_DUZEYLERI[id].araclar.length + HER_KADEMEDE_ACIK_ARACLAR.length);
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
    expect(etkinGrubuBul(gruplar, 'ellipse', 'temel_cizim')).toBe('cember');
    expect(etkinGrubuBul(gruplar, 'square')).toBeNull();
    expect(etkinGrubuBul(gruplar, 'pan')).toBeNull();
  });

  it('temsilci: etkin grupta etkin araç; değilse son seçilen, o da yoksa ilk araç', () => {
    const grup = gruplar.find((g) => g.id === 'donusum')!;
    expect(grupTemsilcisi(grup, 'select', 'duzenleme', {})?.id).toBe('rotate');
    expect(grupTemsilcisi(grup, 'select', 'duzenleme', { donusum: 'reflect' })?.id).toBe('reflect');
    expect(grupTemsilcisi(grup, 'translate', 'donusum', { donusum: 'reflect' })?.id).toBe('translate');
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
    const html = ciz('tum', { etkinArac: 'translate' });
    const dugme = html.match(/<button[^>]*data-ust-grup="donusum"[^>]*>/)![0];
    expect(dugme).toContain('aria-label="Dönüşüm Araçları: Öteleme"');
    expect(dugme).toContain('ring-primary/60');
    expect(html.match(/<button[^>]*data-ust-grup="temel_cizim"[^>]*>/)![0]).not.toContain('ring-primary/60');
  });

  it('açık grup listesi: simge, ad ve kısayol; ilkokulda kısayol harfi yok, kademe notu var', () => {
    const html = ciz('tum', { baslangicAcikGrup: 'donusum' });
    const liste = html.slice(html.indexOf('data-ust-grup-listesi="donusum"'));
    expect([...liste.matchAll(/role="menuitemradio"[^>]*>[\s\S]*?<span class="flex-1[^"]*">([^<]+)<\/span>/g)].map((m) => m[1])).toEqual(['Döndürme', 'Öteleme', 'Yansıma', 'Simetri Keşfet']);
    expect(liste).toContain('<kbd');
    const ilkokul = ciz('ilkokul', { baslangicAcikGrup: 'donusum' });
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
