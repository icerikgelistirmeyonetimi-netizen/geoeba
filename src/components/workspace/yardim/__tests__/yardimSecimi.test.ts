import { describe, expect, it } from 'vitest';
import {
  aracKonusu,
  gorunurKonular,
  katla,
  kategorilereAyir,
  kok,
  konuBul,
  konuGorunurMu,
  sorguSozcukleri,
  yardimAra,
  yardimSorgusu,
} from '../yardimSecimi';
import { FIKSTUR } from './yardimFiksturu';

const kimlikler = (kademe: Parameters<typeof gorunurKonular>[0]) => gorunurKonular(kademe, FIKSTUR).map((k) => k.id);
const ara = (sorgu: string, kademe: Parameters<typeof gorunurKonular>[0] = 'lise') => yardimAra(sorgu, kademe, FIKSTUR).map((s) => s.konu.id);

describe('kademe süzgeci', () => {
  it('konu yalnız kendi kademelerinde görünür; Tüm araçlar her şeyi gösterir', () => {
    expect(kimlikler('ilkokul')).toEqual(['arac-point', 'kesfet-paylasma']);
    expect(kimlikler('ortaokul')).toEqual(['arac-point', 'arac-function', 'kesfet-paylasma', 'kesfet-yazarak']);
    expect(kimlikler('tum')).toEqual(FIKSTUR.map((k) => k.id));
  });

  it('araç konusu, araç o kademenin panelinde yoksa gizlenir (Elips hiçbir kademe panelinde yok)', () => {
    const elips = FIKSTUR.find((k) => k.id === 'arac-ellipse')!;
    expect(elips.kademeler).toContain('lise');
    expect(konuGorunurMu(elips, 'lise')).toBe(false);
    expect(konuGorunurMu(elips, 'tum')).toBe(true);
    expect(kimlikler('lise')).not.toContain('arac-ellipse');
  });

  it('bölüm, görsel, komut ve sağ tık açıklaması kendi kademesine göre süzülür', () => {
    const ilkokul = konuBul('arac-point', 'ilkokul', FIKSTUR)!;
    expect(ilkokul.bolumler.map((b) => b.baslik)).toEqual(['Nokta koymak']);
    expect(ilkokul.komutlar!.map((k) => k.ornek)).toEqual(['nokta koy']);
    expect(ilkokul.sagTik!.map((s) => s.nesne)).toEqual(['Nokta']);

    const lise = konuBul('arac-point', 'lise', FIKSTUR)!;
    expect(lise.bolumler.map((b) => b.baslik)).toEqual(['Nokta koymak', 'Koordinatla nokta', 'Yalnız görsel']);
    expect(lise.komutlar).toHaveLength(2);
    expect(lise.sagTik!.map((s) => s.nesne)).toEqual(['Nokta', 'Seçili noktalar']);
  });

  it('görseli kademede gizlenen ve yazısı olmayan bölüm düşer', () => {
    const ortaokul = konuBul('arac-point', 'ortaokul', FIKSTUR)!;
    expect(ortaokul.bolumler.map((b) => b.baslik)).toEqual(['Nokta koymak', 'Koordinatla nokta']);
  });

  it('gizli ya da bilinmeyen konuya giden ilgili bağlantı düşer', () => {
    expect(konuBul('arac-point', 'lise', FIKSTUR)!.ilgili).toEqual(['kesfet-polinom', 'kesfet-paylasma']);
    expect(konuBul('arac-point', 'ilkokul', FIKSTUR)!.ilgili).toEqual(['kesfet-paylasma']);
    expect(konuBul('arac-point', 'tum', FIKSTUR)!.ilgili).toEqual(['kesfet-polinom', 'arac-ellipse', 'kesfet-paylasma']);
  });

  it('araç yardım düğmesi aracın konusunu kademeye göre bulur', () => {
    expect(aracKonusu('point', 'ilkokul', FIKSTUR)?.id).toBe('arac-point');
    expect(aracKonusu('function', 'ilkokul', FIKSTUR)).toBeNull();
    expect(aracKonusu('function', 'lise', FIKSTUR)?.id).toBe('arac-function');
    expect(aracKonusu('ellipse', 'lise', FIKSTUR)).toBeNull();
    expect(aracKonusu('ellipse', 'tum', FIKSTUR)?.id).toBe('arac-ellipse');
    expect(aracKonusu('segment', 'lise', FIKSTUR)).toBeNull();
  });

  it('aynı kademe için aynı dizi döner (her çizimde yeniden süzülmez)', () => {
    expect(gorunurKonular('lise', FIKSTUR)).toBe(gorunurKonular('lise', FIKSTUR));
  });

  it('kategoriler: önce Keşfet, sonra araç kategorileri, içerikteki sırayla', () => {
    const kategoriler = kategorilereAyir(gorunurKonular('lise', FIKSTUR));
    expect(kategoriler.map((k) => `${k.tur}:${k.ad}`)).toEqual([
      'kesfet:Fonksiyonlar ve polinomlar',
      'kesfet:Paylaşma, kaydetme ve indirme',
      'kesfet:Başlarken',
      'arac:Temel çizim',
      'arac:Cebir ve fonksiyon',
    ]);
    expect(kategoriler[0].konular.map((k) => k.id)).toEqual(['kesfet-polinom', 'kesfet-tanim']);
  });
});

describe('Türkçe katlama ve kök', () => {
  it('ı/i, ş/s, ğ/g, ç/c, ö/o, ü/u ve büyük harf farkı gözetilmez', () => {
    expect(katla('POLİNOM ÇİZME')).toBe('polinom cizme');
    expect(katla('Işın, Öteleme ve Güneş’in açısı')).toBe('isin oteleme ve gunesin acisi');
    expect(katla('Tanım aralığı: -2 ≤ x')).toBe('tanim araligi 2 x');
  });

  it('fiil ve ad eklerini atar; aynı kök sorguda ve içerikte tutarlıdır', () => {
    for (const s of ['cizme', 'cizilir', 'cizerim', 'ciz']) expect(kok(s)).toBe('ciz');
    for (const s of ['polinom', 'polinomu', 'polinomlar', 'polinomlari']) expect(kok(s)).toBe('polinom');
    for (const s of ['aralik', 'araligi', 'araliginda']) expect(kok(s)).toBe('aralik');
    for (const s of ['kaydet', 'kaydetme', 'kaydedilir', 'kaydedin']) expect(kok(s)).toBe('kaydet');
    expect(kok('noktalardan')).toBe(kok('nokta'));
    expect(kok('uzunlugu')).toBe('uzunluk');
    // Kısa kökler bozulmaz
    expect(kok('kare')).toBe('kare');
    expect(kok('aci')).toBe('aci');
    expect(kok('tanim')).toBe('tanim');
    expect(kok('sinir')).toBe('sinir');
  });

  it('soru ve yardım sözcükleri aramada sayılmaz', () => {
    expect(sorguSozcukleri('polinom nasıl çizilir?')).toEqual(['polinom', 'cizilir']);
    expect(sorguSozcukleri('yardım: tanım aralığı')).toEqual(['tanim', 'araligi']);
    expect(sorguSozcukleri('nasıl')).toEqual([]);
  });
});

describe('arama', () => {
  it('"polinom çizme", "polinom nasıl çizilir" ve "noktalardan polinom" polinom konusunu ilk sıraya getirir', () => {
    for (const sorgu of ['polinom çizme', 'polinom nasıl çizilir', 'noktalardan polinom', 'POLİNOM', 'polinomlar']) {
      const sonuc = ara(sorgu);
      expect(sonuc[0], sorgu).toBe('kesfet-polinom');
    }
  });

  it('sağ tık açıklaması da aranır: Nokta konusu polinom aramasında çıkar ama polinom konusunun ardından', () => {
    const sonuc = ara('polinom uydur');
    expect(sonuc[0]).toBe('kesfet-polinom');
    expect(sonuc).toContain('arac-point');
  });

  it('başlık, anahtar sözcük, özet, bölüm metni ve komut örneği aranır', () => {
    expect(ara('url ile paylaşma')[0]).toBe('kesfet-paylasma');
    expect(ara('png kaydet')[0]).toBe('kesfet-paylasma');
    expect(ara('iç içe fonksiyon')[0]).toBe('kesfet-tanim');
    expect(ara('tanım aralığı')[0]).toBe('kesfet-tanim');
    expect(ara('bileşke')[0]).toBe('kesfet-tanim');
    expect(ara('2x + 1')).toContain('arac-function');
  });

  it('tek harf yazım yanlışını hoş görür', () => {
    expect(ara('polinon')[0]).toBe('kesfet-polinom');
    expect(ara('paylasmak')[0]).toBe('kesfet-paylasma');
  });

  it('kademe dışındaki konu aramada da çıkmaz', () => {
    expect(ara('polinom', 'ilkokul')).toEqual([]);
    expect(ara('polinom uydur', 'ortaokul')).toEqual([]);
    expect(ara('elips', 'lise')).toEqual([]);
    expect(ara('elips', 'tum')).toEqual(['arac-ellipse']);
    // İlkokulda Nokta konusunun lise sağ tık maddesi (polinom) aranmaz
    expect(ara('regresyon', 'ilkokul')).toEqual([]);
  });

  it('boş ya da yalnız soru sözcüklü sorgu sonuç vermez (arayüz kategorileri gösterir)', () => {
    expect(ara('')).toEqual([]);
    expect(ara('   ')).toEqual([]);
    expect(ara('nasıl?')).toEqual([]);
  });

  it('puana göre sıralıdır ve zayıf eşleşmeler (yalnız ortak bir fiil) listeyi doldurmaz', () => {
    const sonuclar = yardimAra('polinom çiz', 'lise', FIKSTUR);
    for (let i = 1; i < sonuclar.length; i++) expect(sonuclar[i - 1].puan).toBeGreaterThanOrEqual(sonuclar[i].puan);
    expect(sonuclar.map((s) => s.konu.id)).not.toContain('kesfet-yazarak');
  });
});

describe('yazarak yardım isteğinden Keşfet araması', () => {
  it.each([
    ['polinom çizme yardım', 'polinom çizme'],
    ['polinom nasıl çizilir', 'polinom nasıl çizilir'],
    ['yardım: nasıl polinom çizerim?', 'nasıl polinom çizerim'],
    ['yardım: tanım aralığı', 'tanım aralığı'],
    ['çember için yardım', 'çember'],
    ['iç içe fonksiyon hakkında yardım eder misin?', 'iç içe fonksiyon'],
    ['pergel nasıl kullanılır', 'pergel nasıl kullanılır'],
  ])('%s → %s', (komut, sorgu) => {
    expect(yardimSorgusu(komut)).toBe(sorgu);
  });

  it.each(['yardım', 'yardım et', 'neler yapabilirsin?', 'komut örnekleri', 'hangi komutları yazabilirim', 'üçgen komutları neler', 'nasıl kullanılır', 'ne yazabilirim'])(
    'genel istek "%s" boş döner (komut kutusunun örnek listesi açılır)',
    (komut) => {
      expect(yardimSorgusu(komut)).toBe('');
    },
  );
});

describe('panelde olmayan ama seçilebilen aracın yardımı (2026-12-01)', () => {
  it('lisede yazarak açılan Elips, İşaret Kutusu ve Düğme "Tüm araçlar" konusunu gösterir; ortaokulda araç kapalıdır', async () => {
    const { etkinAracKonusu } = await import('../yardimSecimi');
    expect(etkinAracKonusu('ellipse', 'lise')?.id).toBe('arac-ellipse');
    expect(etkinAracKonusu('checkbox', 'lise')?.id).toBe('arac-checkbox');
    expect(etkinAracKonusu('button', 'lise')?.id).toBe('arac-button');
    expect(etkinAracKonusu('ellipse', 'ortaokul')).toBeNull();
    // Kademede konusu olan araç kendi konusunu kullanır
    expect(etkinAracKonusu('point', 'lise')?.id).toBe('arac-point');
  });
});
