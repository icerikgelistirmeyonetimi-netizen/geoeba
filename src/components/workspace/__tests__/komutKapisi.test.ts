import { describe, expect, it } from 'vitest';
import type { MathObject } from '@/types/math';
import { COMMAND_CATALOG, executeTurkishCommand } from '@/math/turkishCommands';
import { komutKapaliMi } from '@/math/commands/engine';
import { HANDLERS } from '@/math/commands/handlers';
import { gorunurKonular } from '../yardim/yardimSecimi';
import { KOMUT_KURALLARI, acikKomutOrnekleri, komutKapisi, ornekKapaliMi } from '../komutKapisi';

/*
 * Komut kapısı (TEGM raporu, Aralık 2026, No 6 ve 23): yazılı ve sesli komutlar ilkokulda ve ortaokulda araç paneliyle
 * aynı sınırı izler. Kapalı komut çizimden önce durur; çok adımlı komutun hiçbir parçası uygulanmaz.
 */

const ILKOKUL = 'Bu çizim ilkokul araçlarında yok. Üçgen, kare, dikdörtgen ya da çember çizebilirsin.';
const LISE = 'Bu kurulum lise araçlarında.';

const kur = (...komutlar: string[]): MathObject[] => komutlar.reduce<MathObject[]>((sahne, komut) => {
  const sonuc = executeTurkishCommand(komut, sahne);
  if (!sonuc.ok) throw new Error(`${komut}: ${sonuc.message}`);
  return sonuc.objects;
}, []);
const calistir = (duzey: 'ilkokul' | 'ortaokul' | 'lise' | 'tum', komut: string, sahne: MathObject[] = []) =>
  executeTurkishCommand(komut, sahne, [], { kapi: komutKapisi(duzey) });

describe('tablo', () => {
  it('her işleyicinin kuralı var ve tabloda artık olmayan işleyici yok', () => {
    expect(Object.keys(KOMUT_KURALLARI).sort()).toEqual(HANDLERS.map((h) => h.id).sort());
  });

  it('lisede ve "Tüm araçlar"da kapı yok', () => {
    expect(komutKapisi('tum')).toBeUndefined();
    expect(komutKapisi('lise')).toBeUndefined();
  });
});

describe('ortaokul', () => {
  const ucgen = kur('A(0;0), B(4;0) ve C(1;3) noktalarını oluştur', 'ABC üçgenini çiz');

  it.each([
    'Öklid üçgeni çiz', 'Tales teoremi şekli çiz', 'Tales çemberi çiz', 'x² + y² = 16 çemberini çiz',
    '(x-1)^2 + (y-2)^2 = 9', 'ABC üçgeninin çevrel çemberini çiz', 'ABC üçgeninin iç teğet çemberini çiz', 'ABC üçgeninde sinüs teoremini göster',
    'A, B ve C noktalarından geçen çember çiz', 'ABC üçgeninin diklik merkezini oluştur', 'ABC üçgenini A etrafında 90 derece döndür',
    'A, B, C noktalarına ikinci dereceden polinom uydur',
  ])('%s: lise araçlarında', (komut) => {
    expect(calistir('ortaokul', komut, ucgen)).toEqual({ ok: false, message: LISE, kapali: true });
    expect(calistir('lise', komut, ucgen).ok, komut).toBe(true);
    expect(executeTurkishCommand(komut, ucgen).ok, komut).toBe(true);
  });

  it.each([
    'ABC üçgeninde Pisagor bağıntısını canlı göster', 'ABC üçgeninin alanını hesapla', 'B açısını ölç',
    'ABC üçgeninin ağırlık merkezini bul', 'f(x) = 2x + 1', 'a = 2', 'AB doğrusunu çiz', 'ABC üçgenini x eksenine göre yansıt',
    'Yarıçapı 3 olan çember çiz', 'A merkezli ve B noktasından geçen çember çiz', 'yarıçapı 3 olan çember çiz sonra alanını hesapla',
  ])('%s: açık', (komut) => {
    const sonuc = calistir('ortaokul', komut, ucgen);
    expect(sonuc.ok, sonuc.message).toBe(true);
  });

  it('Pisagor açık, kesenler teoremi lise araçlarında', () => {
    expect(calistir('ortaokul', 'Pisagor şekli çiz').ok).toBe(true);
    expect(calistir('ortaokul', 'kesenler teoremini göster')).toEqual({ ok: false, message: LISE, kapali: true });
  });

  it('doğrunun denklemi açık, çemberin denklemi lisede', () => {
    const sahne = kur('(1; 2) merkezli 3 yarıçaplı çember çiz', 'M(0;0) ve N(4;3) noktalarını oluştur', 'MN doğrusunu çiz');
    expect(calistir('ortaokul', 'MN doğrusunun denklemini göster', sahne).ok).toBe(true);
    expect(calistir('ortaokul', 'çemberin denklemi nedir', sahne)).toEqual({ ok: false, message: LISE, kapali: true });
  });

  it('lisede de olmayan araçta "lise" denmez; araç seçimi iletisi değişmedi', () => {
    for (const komut of ['yatay yarıçapı 4, dikey yarıçapı 2 olan elips çiz', 'Elips aracını seç']) {
      const sonuc = calistir('ortaokul', komut);
      expect(sonuc.ok).toBe(false);
      expect(sonuc.message).toBe('Elips aracı ortaokulda kapalı. Bütün araçlar için Kademe menüsünden «Tüm araçlar»ı seçin.');
    }
  });
});

describe('ilkokul', () => {
  const kare = kur('Kenar uzunluğu 4 olan kare çiz');

  it.each([
    'f(x) = x^2', 'fonksiyon çiz', 'karenin alanını yaz', 'Tales teoremi şekli çiz', 'Pisagor şekli çiz', 'a = 2',
    'A açısını ölç', 'AB doğrusunu çiz', '60 derecelik açı çiz', 'karenin ölçülerini göster',
  ])('%s: ilkokul araçlarında yok', (komut) => {
    expect(calistir('ilkokul', komut, kare)).toEqual({ ok: false, message: ILKOKUL, kapali: true });
  });

  it.each([
    'Kenar uzunluğu 4 olan kare çiz', 'Eni 3 boyu 5 olan dikdörtgen çiz', 'kenarları 3, 4, 5 olan üçgen çiz', 'Yarıçapı 3 olan çember çiz',
    'çember çiz', '3 nokta koy', 'E(1;1) ile F(4;5) arasında doğru parçası çiz', 'Düzgün altıgen çiz', 'karenin çevresini ölç', 'karenin kenarlarını ölç',
    'AB kenarının uzunluğunu göster', '3/4 kesir modeli', '4 x 3 alan modeli oluştur', 'kareyi kırmızı yap', 'tümünü seç',
  ])('%s: açık', (komut) => {
    const sonuc = calistir('ilkokul', komut, kare);
    expect(sonuc.ok, sonuc.message).toBe(true);
  });

  it('çok adımlı komutta bir parça kapalıysa hiçbir şey çizilmez', () => {
    expect(calistir('ilkokul', 'kenarları 3, 4, 5 olan üçgen çiz ve alanını göster')).toEqual({ ok: false, message: ILKOKUL, kapali: true });
    expect(calistir('ilkokul', 'kare çiz ve Fonksiyon penceresini aç').ok).toBe(false);
  });

  it('çemberin çevresi ölçülmez (No 20), çokgeninki ölçülür', () => {
    const sahne = kur('Yarıçapı 3 olan çember çiz');
    for (const komut of ['çemberin çevresini ölç', 'çevresini ölç']) {
      expect(calistir('ilkokul', komut, sahne).message, komut).toBe('Bu araç üçgen, kare ve dikdörtgen gibi kenarlı şekillerin çevresini ölçer.');
    }
  });
});

describe('öneriler ve yardım aynı kapıdan geçer', () => {
  it('anlaşılmayan komutun örnekleri kapalı komut içermez', () => {
    const sonuc = calistir('ilkokul', 'fonksiyon teorem grafik abrakadabra');
    expect(sonuc.ok).toBe(false);
    if (!sonuc.ok) for (const ornek of sonuc.suggestions ?? []) expect(komutKapaliMi(ornek, [], [], { kapi: komutKapisi('ilkokul') }), ornek).toBe(false);
  });

  it('komut örnekleri listesinden kapalı olanlar düşer, liste boşalmaz', () => {
    const kalan = (duzey: 'ilkokul' | 'ortaokul') => acikKomutOrnekleri(duzey).flatMap((g) => g.examples);
    const ilkokul = kalan('ilkokul'), ortaokul = kalan('ortaokul');
    expect(ilkokul).toContain('Yarıçapı 3 olan çember çiz');
    expect(ilkokul).not.toContain('f(x) = x^2');
    expect(ortaokul).toContain('f(x) = x^2');
    expect(ortaokul).toContain('Pisagor şekli çiz');
    expect(ortaokul.filter((o) => /öklid|tales|kesenler/i.test(o))).toEqual([]);
    expect(acikKomutOrnekleri('lise')).toBe(COMMAND_CATALOG);
  });

  it.each(['ilkokul', 'ortaokul'] as const)('%s yardımında görünen her örnek çalıştırılabilir', (duzey) => {
    const ornekler = new Set(gorunurKonular(duzey).flatMap((k) => k.komutlar ?? []).map((k) => k.ornek));
    expect([...ornekler].filter((ornek) => ornekKapaliMi(duzey, ornek))).toEqual([]);
  });
});
