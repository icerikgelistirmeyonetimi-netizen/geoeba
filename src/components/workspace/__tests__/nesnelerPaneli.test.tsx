// @vitest-environment node
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { MathObject } from '@/types/math';
import { DEFAULT_STYLE_SETTINGS } from '@/types/workspace';
import { runCommand } from '@/math/commands/engine';

/*
 * Nesneler sekmesi (kullanıcı, Aralık 2026: "Nesneler bölümü yıldıza tıklanarak yapılması çok işlevsiz … editör
 * gerekenlerde direkt modal açılmalı, gerekmeyenlerde direkt üzerinde değişiklik yapılabilmeli. Ayar butonu ile renk ve
 * diğer değişiklikler modal ile ayarlanabilir"): satır davranışı, okunur adlar, ayar penceresinin türe göre bölümleri,
 * yeniden adlandırmanın komut motoru kurallarını izlemesi.
 */

// Bağlam: yalnız bileşenlerin okuduğu alanlar (değişiklik işlevleri kaydedilir)
const baglam = vi.hoisted(() => ({ objects: [] as MathObject[], secili: null as string | null }));
vi.mock('@/state/WorkspaceContext', () => {
  const bos = () => {};
  return {
    useWorkspace: () => ({
      objects: baglam.objects,
      kaynakNesneler: baglam.objects,
      selectedObjectId: baglam.secili,
      setSelectedObjectId: bos,
      updateObject: bos,
      deleteObject: bos,
      requestClearAll: bos,
      commit: bos,
      recordHistory: bos,
      handleSliderChange: bos,
      assignSliderValue: bos,
      setCircleRadius: bos,
      setSegmentLength: bos,
      setAngleDegrees: bos,
      setHintMessage: bos,
      setSliderSettingsId: bos,
      styleSettings: DEFAULT_STYLE_SETTINGS,
      viewport: { zoom: 44, panX: 0, panY: 0, width: 1200, height: 700, showGrid: true, showAxes: true, showCoordinates: false, snapToGrid: true, gridStep: 1 },
    }),
  };
});
// Ayar penceresi statik çizilebilsin: Modal kabuğu ve portal yerinde çizer
vi.mock('@/components/ui/Modal', () => ({
  Modal: ({ children }: { children: React.ReactNode }) => <div role="dialog">{children}</div>,
}));
vi.mock('react-dom', async (asil) => ({ ...(await asil<typeof import('react-dom')>()), createPortal: (dugum: React.ReactNode) => dugum }));

import { NesnelerPaneli } from '../NesnelerPaneli';
import { NesneAyarlariModali } from '../NesneAyarlariModali';
import {
  adDuzenlenebilirMi, adTaslagi, duzenleyiciVarMi, nesneGorunenAdi, notListeMetni,
} from '../nesneListesi';
import {
  DOLGU_YOK, dolguDegeri, dolguYamasi, kalinlikDegeri, kalinlikSecenekleri, nesneAyarYetenekleri, nesneyiYenidenAdlandir,
  noktaAdiBicimi, renkYamasi,
} from '../nesneAyarlari';

const KOK = path.resolve(__dirname, '..');
const oku = (dosya: string) => readFileSync(path.join(KOK, dosya), 'utf8');

/** Komut motoruyla kurulan örnek sahne: üçgen, parça, çember, iki fonksiyon, kaydırıcı ve formüllü not */
function sahne(): MathObject[] {
  let s: MathObject[] = [];
  for (const k of [
    'A(-4; 1) noktası oluştur', 'B(-1; 1) noktası oluştur', 'C(-3; 4) noktası oluştur', 'ABC üçgenini çiz',
    'D(2; -2) noktası oluştur', 'E(5; -1) noktası oluştur', 'DE doğru parçasını çiz',
    'f(x) = 2x + 1', 'g(x) = f(x) + 1', 'a = 2', 'k(x) = a*x',
  ]) {
    const r = runCommand(k, s);
    if (!r.ok) throw new Error(`${k}: ${r.message}`);
    s = r.objects;
  }
  s.push({
    id: 'not-1', type: 'text', label: '$\\overline{45}$ $\\…', showLabel: true, text: '$\\overline{45}$ $\\frac{3}{4}$ sayısı ile karşılaştır',
    x: 0, y: 0, fontSize: 14, color: '#526779', visible: true, createdAt: 1,
  } as MathObject);
  return s;
}
const bul = (s: MathObject[], tur: MathObject['type'], ad?: string) =>
  s.find((o) => o.type === tur && (ad === undefined || o.label === ad || o.label.startsWith(ad)))!;

beforeEach(() => {
  baglam.objects = sahne();
  baglam.secili = null;
});

describe('notun listedeki okunur metni', () => {
  it('formül bölümleri tek satır düz yazıya çevrilir (ham LaTeX görünmez)', () => {
    expect(notListeMetni('$\\overline{45}$ $\\frac{3}{4}$ sayısı')).toBe('4̅5̅ 3/4 sayısı');
    expect(notListeMetni('Alan: $\\frac{x+1}{2}$ br²')).toBe('Alan: (x+1)/2 br²');
    expect(notListeMetni('$x^{2} + y^2 = r^{2}$')).toBe('x² + y² = r²');
    expect(notListeMetni('$\\sqrt{2}$ ve $\\sqrt[3]{8}$ ve $\\sqrt{x+1}$')).toBe('√2 ve ∛8 ve √(x+1)');
    expect(notListeMetni('$m(\\widehat{ABC}) = 60^{\\circ}$')).toBe('m(AB̂C) = 60°');
    expect(notListeMetni('$2\\pi r$, $\\alpha \\leq \\beta$')).toBe('2πr, α ≤ β');
    expect(notListeMetni('İki satır\nikinci $a_1 + a_{n}$')).toBe('İki satır ikinci a₁ + aₙ');
    expect(notListeMetni('$\\frac{\\sqrt{3}}{2}$ ve $x <= 3$')).toBe('√3/2 ve x ≤ 3');
    expect(notListeMetni('$\\text{alan} = 3*4$, $\\mathbb{R}$')).toBe('alan = 3·4, ℝ');
  });

  it('kapanmamış $ düz yazıdır; formülsüz not olduğu gibi kalır', () => {
    expect(notListeMetni('Fiyat 5$ oldu')).toBe('Fiyat 5$ oldu');
    expect(notListeMetni('  Düz   not  ')).toBe('Düz not');
  });

  it('listede ve Bağlamlar kartında notun adı okunur metnidir (eski kesik etiket değil)', () => {
    const not = baglam.objects.find((o) => o.id === 'not-1')!;
    expect(nesneGorunenAdi(not)).toBe('4̅5̅ 3/4 sayısı ile karşılaştır');
    expect(nesneGorunenAdi({ ...not, text: '' } as MathObject)).toBe(not.label);
  });
});

describe('satır davranışı ve ayar yetenekleri', () => {
  it('düzenleyicisi olan türler: not, fonksiyon, kaydırıcı; notun adı yerinde değişmez', () => {
    expect(['text', 'function', 'slider'].every((t) => duzenleyiciVarMi({ type: t as MathObject['type'] }))).toBe(true);
    expect(duzenleyiciVarMi({ type: 'point' })).toBe(false);
    expect(adDuzenlenebilirMi({ type: 'text' })).toBe(false);
    expect(adDuzenlenebilirMi({ type: 'polygon' })).toBe(true);
    const s = baglam.objects;
    expect(adTaslagi(bul(s, 'function', 'f'))).toBe('f');
    expect(adTaslagi(bul(s, 'slider'))).toBe('a');
    expect(adTaslagi(bul(s, 'point', 'A'))).toBe('A');
  });

  it('pencere yalnız tuvalde çizilen özellikleri sunar', () => {
    const y = (t: MathObject['type']) => nesneAyarYetenekleri({ type: t });
    expect(y('point')).toMatchObject({ noktaBoyutu: true, adGoster: true, kalinlik: null, dolgu: null });
    expect(y('segment')).toMatchObject({ kalinlik: 2.5, cizgiBicimi: true, dolgu: null, adGoster: false });
    expect(y('polygon')).toMatchObject({ kalinlik: null, cizgiBicimi: false, dolgu: 0.15 });
    expect(y('circle')).toMatchObject({ kalinlik: null, dolgu: 0.08 });
    expect(y('sector')).toMatchObject({ kalinlik: 3, dolgu: 0.4 });
    // Doğru ve ışın tuvalde sabit kalınlıkta çizilir
    expect(y('line').kalinlik).toBeNull();
    expect(y('ray').kalinlik).toBeNull();
    expect(y('function')).toMatchObject({ kalinlik: 2.5, cizgiBicimi: false, adGoster: true });
    expect(y('text')).toMatchObject({ ad: false, yaziBoyutu: true });
    expect(y('image').renk).toBe(false);
    expect(y('slider').sabitle).toBe(true);
    expect(y('segment').olculer.map((o) => o.anahtar)).toEqual(['showLength']);
    expect(y('polygon').olculer.map((o) => o.ad)).toEqual(['Alan', 'Çevre']);
  });

  it('kalınlık seçenekleri türün varsayılanına göre; şimdiki kalınlık yoksa varsayılan', () => {
    expect(kalinlikSecenekleri(2.5).map((s) => s.deger)).toEqual([1.5, 2.5, 4, 6]);
    expect(kalinlikSecenekleri(3).map((s) => s.etiket)).toEqual(['İnce', 'Normal', 'Kalın', 'Çok kalın']);
    const seg = bul(baglam.objects, 'segment');
    expect(kalinlikDegeri(seg)).toBe(2.5);
    expect(kalinlikDegeri({ ...seg, thickness: 4 } as MathObject)).toBe(4);
    expect(kalinlikDegeri(bul(baglam.objects, 'polygon'))).toBeNull();
  });

  it('dolgu: Canvas çokgende 0 opaklığı varsayılan sayar, "dolgu yok" 0,001; dolgu rengi verilir', () => {
    const cokgen = { ...bul(baglam.objects, 'polygon'), fillOpacity: undefined, fillColor: undefined } as MathObject;
    expect(dolguDegeri(cokgen)).toBe(0.15);
    expect(dolguDegeri({ ...cokgen, fillOpacity: 0 } as MathObject)).toBe(0.15);
    expect(dolguDegeri({ ...cokgen, fillOpacity: DOLGU_YOK } as MathObject)).toBe(0);
    expect(dolguDegeri({ id: 'e', type: 'ellipse', fillOpacity: 0 } as unknown as MathObject)).toBe(0);
    expect(dolguYamasi(cokgen, 0)).toEqual({ fillOpacity: DOLGU_YOK, fillColor: cokgen.color });
    expect(dolguYamasi({ ...cokgen, fillColor: '#123456' } as MathObject, 0.456)).toEqual({ fillOpacity: 0.46 });
    expect(dolguDegeri(bul(baglam.objects, 'segment'))).toBeNull();
  });

  it('renk: dolgulu şekilde dolgu rengi de değişir (komut motoruyla aynı)', () => {
    expect(renkYamasi(bul(baglam.objects, 'polygon'), '#c66e67')).toEqual({ color: '#c66e67', fillColor: '#c66e67' });
    expect(renkYamasi(bul(baglam.objects, 'point', 'A'), '#c66e67')).toEqual({ color: '#c66e67' });
  });
});

describe('yeniden adlandırma komut motorunun kurallarıyla', () => {
  it('nokta adı büyük harfe çevrilir, bağlı adlar da değişir', () => {
    expect(noktaAdiBicimi('p')).toBe('P');
    expect(noktaAdiBicimi('i')).toBe('I');
    expect(noktaAdiBicimi('a_1')).toBe('A_1');
    expect(noktaAdiBicimi("b'")).toBe("B'");
    expect(noktaAdiBicimi('Köşe')).toBe('Köşe');
    const s = baglam.objects;
    const A = bul(s, 'point', 'A');
    const r = nesneyiYenidenAdlandir(s, A.id, 'p');
    expect(r.ok && r.degisti).toBe(true);
    if (!r.ok) return;
    expect(r.objects.find((o) => o.id === A.id)?.label).toBe('P');
    expect(r.objects.find((o) => o.type === 'polygon')?.label).toBe('PBC');
  });

  it('çakışan ya da geçersiz ad reddedilir; aynı ad değişiklik sayılmaz; not adlandırılmaz', () => {
    const s = baglam.objects;
    const A = bul(s, 'point', 'A');
    const cakisma = nesneyiYenidenAdlandir(s, A.id, 'B');
    expect(cakisma.ok).toBe(false);
    expect(!cakisma.ok && cakisma.message).toMatch(/B adlı nokta zaten var/);
    expect(nesneyiYenidenAdlandir(s, A.id, '   ').ok).toBe(false);
    expect(nesneyiYenidenAdlandir(s, A.id, 'Çok uzun bir ad').ok).toBe(false);
    const ayni = nesneyiYenidenAdlandir(s, A.id, 'A');
    expect(ayni.ok && !ayni.degisti && ayni.objects === s).toBe(true);
    expect(nesneyiYenidenAdlandir(s, 'not-1', 'X').ok).toBe(false);
  });

  it('fonksiyon adı çağrılarda, kaydırıcı adı ifadelerde güncellenir', () => {
    const s = baglam.objects;
    const f = bul(s, 'function', 'f');
    const r = nesneyiYenidenAdlandir(s, f.id, 'h');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.objects.find((o) => o.id === f.id)?.label).toBe('h(x) = 2x + 1');
    expect(r.objects.find((o) => o.type === 'function' && o.label.startsWith('g'))?.label).toBe('g(x) = h(x) + 1');
    const a = bul(s, 'slider');
    const r2 = nesneyiYenidenAdlandir(s, a.id, 'm');
    expect(r2.ok).toBe(true);
    if (!r2.ok) return;
    expect(r2.objects.find((o) => o.id === a.id)).toMatchObject({ variableName: 'm' });
    expect(r2.objects.find((o) => o.type === 'function' && o.label.startsWith('k'))).toMatchObject({ expression: 'm*x' });
    expect(nesneyiYenidenAdlandir(s, a.id, 'x').ok).toBe(false);
  });

  it('çokgen, parça ve doğru gibi şekiller serbest adla adlandırılır', () => {
    const s = baglam.objects;
    const r = nesneyiYenidenAdlandir(s, bul(s, 'polygon').id, 'Üçgen 1');
    expect(r.ok && r.objects.find((o) => o.type === 'polygon')?.label).toBe('Üçgen 1');
    const r2 = nesneyiYenidenAdlandir(s, bul(s, 'segment').id, '"d"');
    expect(r2.ok && r2.objects.find((o) => o.type === 'segment')?.label).toBe('d');
  });
});

describe('Nesneler paneli satırı', () => {
  const html = () => renderToStaticMarkup(<NesnelerPaneli onAraclaraGit={() => {}} />);

  it('her nesneye bir satır: göz, renk, ad, dişli, çöp; Bağlamlar yıldızı yok', () => {
    const h = html();
    expect(h.match(/data-nesne-satiri=/g)).toHaveLength(baglam.objects.length);
    expect(h.match(/aria-label="[^"]*: ayarlar"/g)).toHaveLength(baglam.objects.length);
    expect(h.match(/aria-label="[^"]*: sil"/g)).toHaveLength(baglam.objects.length);
    expect(h).not.toContain('Bu nesnenin bağlamsal işlemlerini aç');
    expect(h).not.toMatch(/matematik editörünü/);
  });

  it('not okunur yazılır; ham LaTeX yok; tam metin ipucunda', () => {
    const h = html();
    expect(h).toContain('title="4̅5̅ 3/4 sayısı ile karşılaştır (düzenlemek için tıklayın)"');
    expect(h).not.toContain('\\overline');
  });

  it('kaydırıcı satırında küçük sürgü; tek sekme durağı (ilk satır)', () => {
    const h = html();
    expect(h.match(/type="range"/g)).toHaveLength(1);
    expect(h).toContain('aria-label="a değeri"');
    expect(h.match(/data-nesne-satiri="[^"]*"[^>]*tabindex="0"/g)).toHaveLength(1);
  });

  it('seçili nesnenin satırı sekme durağıdır ve seçili görünür', () => {
    const B = bul(baglam.objects, 'point', 'B');
    baglam.secili = B.id;
    const h = html();
    expect(h).toMatch(new RegExp(`data-nesne-satiri="${B.id}"[^>]*data-secili=""[^>]*tabindex="0"`));
  });

  it('boş sahnede "Araçlara Git"', () => {
    baglam.objects = [];
    expect(html()).toContain('Araçlara Git');
  });
});

describe('ayar penceresi türe göre bölümler', () => {
  const pencere = (id: string) => {
    (globalThis as { document?: unknown }).document ??= { body: {} };
    return renderToStaticMarkup(<NesneAyarlariModali nesneId={id} onClose={() => {}} onDuzenleyiciAc={() => {}} />);
  };
  const basliklar = (h: string) => [...h.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1]);

  it('çokgen: ad, renk, dolgu, ölçüler, görünüm (kalınlık yok)', () => {
    expect(basliklar(pencere(bul(baglam.objects, 'polygon').id))).toEqual(['Ad', 'Renk', 'Dolgu', 'Ölçüler', 'Görünüm']);
  });

  it('doğru parçası: kalınlık ve çizgi biçimi; nokta: boyut ve "Adı tuvalde göster"', () => {
    expect(basliklar(pencere(bul(baglam.objects, 'segment').id))).toEqual(['Ad', 'Renk', 'Çizgi kalınlığı', 'Çizgi biçimi', 'Ölçüler', 'Görünüm']);
    const nokta = pencere(bul(baglam.objects, 'point', 'A').id);
    expect(basliklar(nokta)).toEqual(['Ad', 'Renk', 'Nokta boyutu', 'Görünüm']);
    expect(nokta).toContain('Adı tuvalde göster');
  });

  it('fonksiyon, kaydırıcı ve not: kendi düzenleyicisine düğme', () => {
    const fn = pencere(bul(baglam.objects, 'function', 'f').id);
    expect(basliklar(fn)).toEqual(['Fonksiyon adı', 'Renk', 'Çizgi kalınlığı', 'Görünüm']);
    expect(fn).toContain('Formülü düzenle');
    const kaydirici = pencere(bul(baglam.objects, 'slider').id);
    expect(basliklar(kaydirici)).toEqual(['Değişken adı', 'Renk', 'Görünüm']);
    expect(kaydirici).toContain('Tuvaldeki yerini sabitle');
    expect(kaydirici).toContain('Kaydırıcı ayarları');
    const not = pencere('not-1');
    expect(basliklar(not)).toEqual(['Renk', 'Yazı boyutu', 'Görünüm']);
    expect(not).toContain('Notu düzenle');
  });

  it('palet dokuz renk ve özel renk; seçili renk işaretli', () => {
    const h = pencere(bul(baglam.objects, 'point', 'A').id);
    expect(h.match(/aria-label="Renk: /g)).toHaveLength(9);
    expect(h).toContain('aria-label="Özel renk seç"');
  });
});

describe('bağlantılar (kaynak)', () => {
  it('Toolbar Nesneler sekmesini NesnelerPaneli ile çizer; satır içi fonksiyon editörü ve yıldız kalktı', () => {
    const arac = oku('Toolbar.tsx');
    expect(arac).toContain('<NesnelerPaneli onAraclaraGit=');
    expect(arac).not.toContain('Bu nesnenin bağlamsal işlemlerini aç');
    expect(arac).not.toContain('ObjectFunctionEditor');
    // Bağlamlar sekmesi duruyor
    expect(arac).toContain("sidebarTab === 'baglamlar'");
  });

  it('düzenleyici tuvalin olayıyla açılır; tuval dinliyor', () => {
    expect(oku('NesnelerPaneli.tsx')).toMatch(/window\.dispatchEvent\(new CustomEvent\('geoeba:nesneyi-duzenle', \{ detail \}\)\);\s*\n\s*if \(detail\.islendi\) return;/);
    expect(oku('Canvas.tsx')).toContain("window.addEventListener('geoeba:nesneyi-duzenle'");
  });
});
