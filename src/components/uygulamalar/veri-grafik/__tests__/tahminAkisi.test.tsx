// Keşif'in tahmin adımı ve 4. sınıfın "Şekil grafiği" düğmesi, uygulamanın GERÇEK işleyicileriyle (kancaKosumu: DOM yok)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react', async (gercekModul) => {
  const gercek = await gercekModul<typeof import('react')>();
  const { kancalar } = await import('@/components/workspace/__tests__/kancaKosumu');
  return { ...gercek, ...kancalar, default: { ...gercek, ...kancalar } };
});

import { bilesen, durula, ogeBul, pencereOlaylariniKur, tarayiciOrtamiKur, type AgacOgesi } from '@/components/workspace/__tests__/kancaKosumu';
import VeriGrafikUygulamasi from '../index';
import { KesifKarti, type KesifKartiProps } from '../KesifKarti';
import { TahminAlani, type TahminAlaniProps } from '../TahminAlani';
import { BaslangicModali, type BaslangicModaliProps } from '../BaslangicModali';
import { ornekBul } from '../veri';
import { OZELLIKLER } from '../durum';
import { BASIK_SORGUSU } from '../ortak';

let temizle = () => {};
let basik = false;
beforeEach(() => {
  vi.useFakeTimers();
  const ortamiGeriAl = tarayiciOrtamiKur();
  const olaylar = pencereOlaylariniKur();
  temizle = () => {
    olaylar.geriAl();
    ortamiGeriAl();
  };
  basik = false;
  (globalThis as Record<string, unknown>).document = { visibilityState: 'visible', createElement: () => ({ getContext: () => null }), addEventListener: () => {}, removeEventListener: () => {} };
  (globalThis as Record<string, unknown>).matchMedia = (q: string) => ({
    matches: basik && q === BASIK_SORGUSU,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
});
afterEach(() => {
  delete (globalThis as Record<string, unknown>).matchMedia;
  delete (globalThis as Record<string, unknown>).document;
  temizle();
  vi.useRealTimers();
});

function uygulamaAc() {
  const b = bilesen('VeriGrafik', VeriGrafikUygulamasi, { pencereGenisligi: 1280 }, { efektler: true });
  const yenile = () => durula([b]);
  yenile();
  const bul = (kosul: (o: AgacOgesi) => boolean) => ogeBul(b.sonuc, kosul);
  const olay = (islem: () => void) => {
    islem();
    yenile();
  };
  return {
    olay,
    ornekYukle: (id: string) => {
      if (!bul((o) => o.type === BaslangicModali)) olay(() => (bul((o) => 'data-ornek-veri-dugmesi' in o.props)!.props.onClick as () => void)());
      olay(() => (bul((o) => o.type === BaslangicModali)!.props as unknown as BaslangicModaliProps).onOrnekYukle(id));
    },
    kart: () => bul((o) => o.type === KesifKarti)?.props as unknown as KesifKartiProps,
    alan: () => bul((o) => o.type === TahminAlani)?.props as unknown as TahminAlaniProps | undefined,
    sekilDugmesi: () => bul((o) => o.props['data-lise-gorunum'] === 'sekil'),
  };
}

describe('tahmin adımı', () => {
  it('örnek yüklenince grafik gizli; tahmin yazılınca açılır ve tahmin karta gider; yeni yükleme baştan başlar', () => {
    const u = uygulamaAc();
    u.ornekYukle('gelis');
    expect(u.kart().tahmin).toEqual({ metin: '', bekliyor: true });
    u.olay(() => u.alan()!.onTahmin('Servisle'));
    expect(u.alan()).toBeUndefined();
    expect(u.kart().tahmin).toEqual({ metin: 'Servisle', bekliyor: false });
    u.ornekYukle('gelis');
    expect(u.alan()).toBeDefined();
    expect(u.kart().tahmin).toEqual({ metin: '', bekliyor: true });
  });

  it('"Tahmin etmeden devam et" ve kartın "Sonraki" adımı grafiği tahminsiz açar', () => {
    const u = uygulamaAc();
    u.ornekYukle('gelis');
    u.olay(() => u.alan()!.onGec());
    expect(u.alan()).toBeUndefined();
    expect(u.kart().tahmin).toEqual({ metin: '', bekliyor: false });
    u.ornekYukle('oyun');
    expect(u.alan()).toBeDefined();
    u.olay(() => u.kart().onTahminGec!());
    expect(u.alan()).toBeUndefined();
  });

  it('kartın "Sonraki" düğmesi tahmin beklenirken onTahminGec çağırır', () => {
    const gec = vi.fn();
    const bos = () => undefined;
    const props: KesifKartiProps = {
      ornek: ornekBul('gelis')!,
      sekme: 'nokta',
      ozellikler: OZELLIKLER,
      gorunum: 'kart',
      onGorunum: bos,
      onKapat: bos,
      onEylem: bos,
      tahmin: { metin: '', bekliyor: true },
      onTahminGec: gec,
    };
    const k = bilesen('KesifKarti', KesifKarti, props);
    durula([k]);
    expect(ogeBul(k.sonuc, (o) => 'data-cevap-dugmesi' in o.props)).toBeUndefined();
    (ogeBul(k.sonuc, (o) => 'data-sonraki-adim' in o.props)!.props.onClick as () => void)();
    durula([k]);
    expect(gec).toHaveBeenCalledTimes(1);
    expect(ogeBul(k.sonuc, (o) => o.props['data-rehber-adimi'] === 2)).toBeDefined();
  });

  it('basık ekranda örnek yüklenince Keşif tek satır (şerit) ve grafik görünür', () => {
    basik = true;
    const u = uygulamaAc();
    u.ornekYukle('gelis');
    expect(u.kart().gorunum).toBe('serit');
    expect(u.alan()).toBeUndefined();
    // "Keşfet" ile açılabilir; açılınca kart kalır
    u.olay(() => u.kart().onGorunum('kart'));
    expect(u.kart().gorunum).toBe('kart');
  });
});

describe('4. sınıf: Şekil grafiği düğmesi', () => {
  it('yalnız 4. sınıfın kategorik örneğinde; basılınca açılır, örnek yeniden yüklenince nokta grafiğine döner', () => {
    const u = uygulamaAc();
    u.ornekYukle('gezi');
    u.olay(() => u.alan()!.onGec());
    expect(u.sekilDugmesi()!.props['aria-pressed']).toBe(false);
    u.olay(u.sekilDugmesi()!.props.onClick as () => void);
    expect(u.sekilDugmesi()!.props['aria-pressed']).toBe(true);
    u.ornekYukle('gezi');
    u.olay(() => u.alan()!.onGec());
    expect(u.sekilDugmesi()!.props['aria-pressed']).toBe(false);
    for (const id of ['okunan', 'gelis', 'baskan']) {
      u.ornekYukle(id);
      u.olay(() => u.alan()!.onGec());
      expect(u.sekilDugmesi(), id).toBeUndefined();
    }
  });
});
