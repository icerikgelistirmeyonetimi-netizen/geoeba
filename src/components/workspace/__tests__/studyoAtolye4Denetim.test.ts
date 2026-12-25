import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { VARSAYILAN_GORUNUM_AYARLARI } from '@/state/WorkspaceContext';
import { aracGorunurMu } from '../kademeDuzeyleri';
import { searchCommands } from '@/math/commandSearch';
import { ornekKapaliMi } from '../komutKapisi';

/*
 * Atölye inceleme 4. tur S1 — denetçi düzeltmeleri (studyoAtolye4.test.tsx'in tamamlayıcısı).
 */

const KOK = path.resolve(__dirname, '..');
const oku = (ad: string) => readFileSync(path.join(KOK, ad), 'utf8');

describe('[165] Varsayılana Sıfırla bütün düzlem ayarlarını geri alır', () => {
  it('"Eşit Uzunlukları İşaretle" de varsayılana (açık) döner', () => {
    expect(VARSAYILAN_GORUNUM_AYARLARI.showEqualityMarks).toBe(true);
    const kapatilmis = { showGrid: false, showAxes: false, showEqualityMarks: false, backgroundColor: '#fef9c3' };
    const sifirlanmis = { ...kapatilmis, ...VARSAYILAN_GORUNUM_AYARLARI };
    expect(sifirlanmis).toMatchObject({ showGrid: true, showAxes: true, showEqualityMarks: true, backgroundColor: '#ffffff' });
  });

  it('Ayarlar penceresindeki her düzlem onay kutusunun alanı sıfırlama listesinde', () => {
    const menu = oku('WorkspaceMenuBar.tsx');
    const alanlar = [...menu.matchAll(/onChange=\{\(e\) => setViewport\(\(prev\) => \(\{ \.\.\.prev, (\w+): e\.target\.checked \}\)\)\}/g)].map((m) => m[1]);
    expect(alanlar.length).toBeGreaterThanOrEqual(6);
    for (const alan of alanlar) expect(Object.keys(VARSAYILAN_GORUNUM_AYARLARI), alan).toContain(alan);
  });
});

describe('Ekle > Görsel görsel aracını seçer (proje dosyası seçicisini değil)', () => {
  it('madde Görsel Ekle aracını seçer ve aracın kısayolunu gösterir; araç panelde yoksa madde de yok', () => {
    const menu = oku('WorkspaceMenuBar.tsx');
    const madde = menu.slice(menu.indexOf("{aracMenudeGorunur('image') && ("), menu.indexOf('<span>Görsel</span>') + 40);
    expect(madde).toContain("onSelectTool('image')");
    expect(madde).not.toContain('fileInputRef');
    expect(menu.slice(menu.indexOf('<span>Görsel</span>'), menu.indexOf('<span>Görsel</span>') + 120)).toContain('<AracKisayolu arac="image" />');
    // Görsel Ekle ortaokulda da açık (TEGM geri bildirimi, Kasım 2026); panelde olmayan kademe kalmadı: ilkokul, ortaokul, lise
    expect(aracGorunurMu('ortaokul', 'image')).toBe(true);
    expect(aracGorunurMu('lise', 'image')).toBe(true);
    expect(aracGorunurMu('tum', 'image')).toBe(true);
  });
});

describe('[166] ortaokulda komut kutusu kapalı aracı seçen öneriyi göstermez', () => {
  it('kapalı aracı seçen ve kapalı aracın şeklini kuran öneriler süzülür; açık araç önerileri kalır', () => {
    for (const oneri of ['Elips aracını seç', 'elips aracına geç ve eksenleri gizle', 'Kalem aracını seç', 'Merkezi (0;0) olan elips çiz']) {
      expect(ornekKapaliMi('ortaokul', oneri), oneri).toBe(true);
    }
    // Görsel Ekle ortaokulda açıldı (TEGM geri bildirimi, Kasım 2026)
    for (const oneri of ['Görsel Ekle aracını seç', 'Nokta aracını seç', 'Açıölçer aracını seç', 'Yarıçapı 3 olan çember çiz']) {
      expect(ornekKapaliMi('ortaokul', oneri), oneri).toBe(false);
    }
  });

  it('kapalı örneğin yerine sıradaki açık örnek önerilir', () => {
    const oneriler = searchCommands('çember çiz', { kapali: (ornek) => ornekKapaliMi('ilkokul', ornek) }).map((o) => o.text);
    expect(oneriler.length).toBeGreaterThan(2);
    for (const oneri of oneriler) expect(ornekKapaliMi('ilkokul', oneri), oneri).toBe(false);
    expect(searchCommands('fonksiyon', { kapali: (ornek) => ornekKapaliMi('ilkokul', ornek) })).toEqual([]);
  });

  it('lise ve "Tüm araçlar"da hiçbir öneri süzülmez', () => {
    for (const duzey of ['tum', 'lise'] as const) expect(ornekKapaliMi(duzey, 'Elips aracını seç'), duzey).toBe(false);
  });
});
