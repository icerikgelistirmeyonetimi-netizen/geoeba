import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { YardimKonuGovdesi, konuKisayolu, sagTikMaddesi, yardimGorselAdresi } from '../YardimKonuGovdesi';
import { dugmeYeri } from '../AracYardimi';
import { YARDIM_GORSELLERI } from '../gorselDizini';
import { konuBul } from '../yardimSecimi';
import { FIKSTUR } from './yardimFiksturu';
import { dizinOlustur, gorselBoyutu } from '../../../../../scripts/yardim-gorsel-dizini.mjs';

const KOK = path.resolve(__dirname, '..');
const WORKSPACE = path.resolve(KOK, '..');
const EMOJI = /\p{Extended_Pictographic}/u;

const ciz = (id: string, kademe: Parameters<typeof konuBul>[1]) => {
  const konu = konuBul(id, kademe, FIKSTUR)!;
  return renderToStaticMarkup(
    <YardimKonuGovdesi konu={konu} kademe={kademe} onKomutDene={() => 'gonderildi'} onIlgiliSec={() => {}} ilgiliBasliklari={new Map(FIKSTUR.map((k) => [k.id, k.baslik]))} />,
  );
};

describe('konu gövdesi', () => {
  it('özet, numaralı adımlar, sağ tık menüsü, yazarak komut (Dene), kısayol ve ilgili konular çizilir', () => {
    const html = ciz('arac-point', 'lise');
    expect(html).toContain('Tuvale dokunarak nokta koyar');
    expect(html).toMatch(/<ol[^>]*>.*Araç panelinden Nokta aracını seçin\./);
    expect(html).toContain('Sağ tık menüsü');
    expect(html).toContain('Seçili noktalar');
    expect(html).toContain('<span class="font-semibold text-foreground">Noktalara polinom uydur…: </span>seçili noktalardan geçen polinom fonksiyonu kurar');
    expect(html).toContain('Yazarak komut');
    expect(html).toContain('aria-label="Dene: A(2, 3) noktası oluştur"');
    expect(html).toMatch(/Kısayol:.*<kbd[^>]*>N<\/kbd>/);
    expect(html).toContain('İlgili konular');
    expect(html).toContain('Noktalardan polinom');
  });

  it('ilkokulda kademe dışı parçalar ve kısayol harfi yoktur', () => {
    const html = ciz('arac-point', 'ilkokul');
    expect(html).not.toContain('Seçili noktalar');
    expect(html).not.toContain('polinom');
    expect(html).not.toContain('A(2, 3)');
    expect(html).not.toContain('Kısayol');
    expect(html).not.toContain('Koordinatla nokta');
  });

  it('Tüm araçlar seçiminde kademeye özgü parçaların yanında kademe etiketi görünür', () => {
    const html = ciz('arac-point', 'tum');
    expect(html).toMatch(/Seçili noktalar<span[^>]*>Lise<\/span>/);
    expect(html).toMatch(/Koordinatla nokta<span[^>]*>Ortaokul, Lise<\/span>/);
  });

  it('dizinde olmayan (henüz çekilmemiş) görsel çizilmez: kırık resim yok', () => {
    expect(YARDIM_GORSELLERI['nokta-koymak.webp']).toBeUndefined();
    expect(yardimGorselAdresi('nokta-koymak.webp')).toBeNull();
    expect(ciz('arac-point', 'lise')).not.toContain('<img');
  });

  it('sağ tık maddesi "Ad: açıklama" olarak bölünür', () => {
    expect(sagTikMaddesi('Sil: noktayı siler')).toEqual(['Sil', 'noktayı siler']);
    expect(sagTikMaddesi('Yalnız açıklama')).toEqual([null, 'Yalnız açıklama']);
  });

  it('kısayol: araç konusunda paneldeki bağ, ilkokulda gösterilmez', () => {
    const nokta = konuBul('arac-point', 'tum', FIKSTUR)!;
    expect(konuKisayolu(nokta, 'lise')).toBe('N');
    expect(konuKisayolu(nokta, 'ilkokul')).toBeUndefined();
  });
});

describe('araç yardım düğmesinin yeri', () => {
  const anahtar = { x: 1090, y: 12, en: 140, boy: 38 };
  it('2D / 3D anahtarının soluna, aynı satırın ortasına', () => {
    const solGrup = { x: 16, y: 12, en: 168, boy: 36 };
    expect(dugmeYeri(1240, anahtar, solGrup)).toEqual({ ust: 13, sag: 1240 - 1090 + 8 });
  });
  it('dar tuvalde sol düğmelerle çakışırsa anahtarın altına iner', () => {
    const dar = { x: 150, y: 12, en: 140, boy: 38 };
    const solGrup = { x: 16, y: 12, en: 168, boy: 36 };
    expect(dugmeYeri(306, dar, solGrup)).toEqual({ ust: 12 + 38 + 8, sag: 306 - 150 - 140 });
  });
  it('şerit iki satıra bölünmüşse (anahtar alt satırda) yine anahtarın solundadır', () => {
    const altSatir = { x: 200, y: 56, en: 140, boy: 38 };
    const solGrup = { x: 16, y: 12, en: 168, boy: 36 };
    expect(dugmeYeri(360, altSatir, solGrup).ust).toBe(57);
  });
  it('telefonda şerit bölünüp anahtar alt satırın soluna düşerse düğme o satırın sağ köşesine gider', () => {
    const solda = { x: 16, y: 56, en: 140, boy: 38 };
    const solGrup = { x: 16, y: 12, en: 168, boy: 36 };
    expect(dugmeYeri(320, solda, solGrup)).toEqual({ ust: 57, sag: 16 });
  });
  it('anahtar bulunamazsa sağ üst köşe', () => {
    expect(dugmeYeri(800, null, null)).toEqual({ ust: 14, sag: 16 });
  });
});

describe('yardım görselleri dizini', () => {
  it('public/yardim klasörü ile gorselDizini.ts aynı (görsel ekleyince: node scripts/yardim-gorsel-dizini.mjs)', () => {
    const klasor = path.resolve(WORKSPACE, '..', '..', '..', 'public', 'yardim');
    const dosyalar = existsSync(klasor) ? readdirSync(klasor).filter((ad) => /\.(webp|png|jpe?g)$/i.test(ad)).sort() : [];
    expect(Object.keys(YARDIM_GORSELLERI).sort()).toEqual(dosyalar);
    expect(dizinOlustur(klasor)).toEqual(YARDIM_GORSELLERI);
  });

  it('WebP (VP8, VP8L, VP8X) ve PNG başlığından boyut okunur', () => {
    const vp8x = Buffer.alloc(30);
    vp8x.write('RIFF', 0, 'ascii');
    vp8x.write('WEBP', 8, 'ascii');
    vp8x.write('VP8X', 12, 'ascii');
    vp8x.writeUIntLE(1279, 24, 3);
    vp8x.writeUIntLE(719, 27, 3);
    expect(gorselBoyutu(vp8x)).toEqual({ en: 1280, boy: 720 });
    const png = Buffer.alloc(24);
    png.writeUInt32BE(0x89504e47, 0);
    png.writeUInt32BE(640, 16);
    png.writeUInt32BE(480, 20);
    expect(gorselBoyutu(png)).toEqual({ en: 640, boy: 480 });
  });
});

describe('yardım arayüzü sade kalır', () => {
  const dosyalar = [
    ...readdirSync(KOK).filter((ad) => /\.(tsx?|mjs)$/.test(ad)).map((ad) => path.join(KOK, ad)),
    ...readdirSync(path.join(KOK, 'konular')).filter((ad) => /\.tsx?$/.test(ad)).map((ad) => path.join(KOK, 'konular', ad)),
  ];
  it.each(dosyalar.map((d) => [path.relative(KOK, d), d]))('%s emojisiz', (_ad, dosya) => {
    const bulunanlar = readFileSync(dosya, 'utf8')
      .split(/\r?\n/)
      .flatMap((satir, i) => (EMOJI.test(satir) ? [`${i + 1}: ${satir.trim()}`] : []));
    expect(bulunanlar).toEqual([]);
  });

  it('Yardım menüsünde Keşfet, Kullanım Kılavuzu\'nun hemen üstünde', () => {
    const menu = readFileSync(path.join(WORKSPACE, 'WorkspaceMenuBar.tsx'), 'utf8');
    const kesfet = menu.indexOf('<span>Keşfet</span>');
    const kilavuz = menu.indexOf('<span>Kullanım Kılavuzu</span>');
    expect(kesfet).toBeGreaterThan(0);
    expect(kilavuz).toBeGreaterThan(kesfet);
    expect(menu.slice(kesfet - 600, kesfet)).toContain('kesfetiAc()');
  });

  it('Keşfet penceresi ve araç yardımı çalışma alanında kurulu', () => {
    const gorunum = readFileSync(path.join(WORKSPACE, 'WorkspaceView.tsx'), 'utf8');
    expect(gorunum).toContain('<KesfetPaneli />');
    expect(gorunum).toMatch(/<CommandAssistant onSelectTool=\{activateTool\} \/>[\s\S]{0,200}<AracYardimi \/>/);
  });
});
