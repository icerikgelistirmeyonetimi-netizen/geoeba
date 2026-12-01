import { describe, expect, it } from 'vitest';
import type { MathObject, PointObject, SliderObject, TextObject } from '@/types/math';
import {
  acilarToplamiMetni, aciOlcusu, akaKosesi, canliIliskiMetni, canliIliskileriGuncelle, cozumUyarilari, dortgenMetni, dortgenTuru, kosinusMetni,
  ozelDortgen, pisagorMetni, sinusMetni, ucgenEsitsizligi, ucgenEsitsizligiMetni,
} from '../canliIliski';

/*
 * Canlı ilişki yazılarının saf hesapları (TEGM, Aralık 2026): üçgen eşitsizliği, A-K-A köşesi, Pisagor, sinüs / kosinüs
 * teoremi, özel dörtgen adı, sahne güncellemesi ve kaydırıcılı üçgen uyarıları.
 */

const p = (label: string, x: number, y: number, extra: Partial<PointObject> = {}): PointObject =>
  ({ id: label, type: 'point', label, x, y, showLabel: true, color: '#000', visible: true, createdAt: 0, isIndependent: true, ...extra });
const s = (id: string, value: number): SliderObject =>
  ({ id, type: 'slider', label: id, variableName: id, value, min: 0, max: 20, step: 0.1, showLabel: true, color: '#000', visible: true, createdAt: 0 });
const yazi = (id: string, iliski: TextObject['canliIliski'], text = 'eski'): TextObject =>
  ({ id, type: 'text', label: id, text, x: 0, y: 0, showLabel: true, color: '#000', visible: true, createdAt: 0, canliIliski: iliski });
const bul = (objects: MathObject[]) => (id: string) => objects.find(o => o.id === id);

describe('üçgen eşitsizliği', () => {
  it.each([
    [[6, 5, 4], 'olusur', 0],
    [[3, 4, 5], 'olusur', 2],
    [[7, 3, 4], 'dogrusal', 0],
    [[2.1, 2.9, 5], 'dogrusal', 2],
    [[10, 4, 5], 'olusmaz', 0],
    [[1, 1, 3], 'olusmaz', 2],
    [[0, 4, 5], 'olusmaz', 2],
    [[-1, 4, 5], 'olusmaz', 2],
    [[NaN, 4, 5], 'olusmaz', 2],
  ] as const)('%j → %s (en uzun %i)', (kenarlar, durum, enUzun) => {
    const sonuc = ucgenEsitsizligi(kenarlar as unknown as [number, number, number]);
    expect(sonuc.durum).toBe(durum);
    if (kenarlar.every(Number.isFinite)) expect(sonuc.enUzun).toBe(enUzun);
  });

  it('yazı en uzun kenarı öteki ikisinin toplamıyla karşılaştırır (MEB yazımı, ondalık virgül)', () => {
    const ad = ['|AB|', '|BC|', '|CA|'] as const;
    expect(ucgenEsitsizligiMetni(ad, [6, 5, 4])).toBe('Üçgen eşitsizliği: |BC| + |CA| = 5 + 4 = 9 > 6 = |AB|; üçgen oluşur.');
    expect(ucgenEsitsizligiMetni(ad, [7, 3, 4])).toBe('Üçgen eşitsizliği: |BC| + |CA| = 3 + 4 = 7 = |AB|; köşeler doğrusal, üçgen oluşmaz.');
    expect(ucgenEsitsizligiMetni(ad, [10, 4.5, 5], true)).toBe('Üçgen eşitsizliği: |BC| + |CA| = 4,5 + 5 = 9,5 < 10 = |AB|; üçgen oluşmaz. Son geçerli üçgen gösteriliyor.');
    expect(ucgenEsitsizligiMetni(ad, [0, 4, 5])).toContain('|AB| = 0; kenar sıfırdan büyük olmalı');
    // Geçerli üçgende "son geçerli" eki yoktur
    expect(ucgenEsitsizligiMetni(ad, [6, 5, 4], true)).not.toContain('Son geçerli');
  });
});

describe('A-K-A köşesi ve açılar toplamı', () => {
  it('iki açı ve aradaki kenardan üçüncü köşeyi bulur', () => {
    const C = akaKosesi({ x: 0, y: 0 }, { x: 6, y: 0 }, 60, 60, 1)!;
    expect(C.x).toBeCloseTo(3, 9);
    expect(C.y).toBeCloseTo(3 * Math.sqrt(3), 9);
    expect(aciOlcusu({ x: 6, y: 0 }, { x: 0, y: 0 }, C)).toBeCloseTo(60, 9);
    const asagi = akaKosesi({ x: 0, y: 0 }, { x: 6, y: 0 }, 30, 90, -1)!;
    expect(asagi.y).toBeLessThan(0);
    expect(asagi.x).toBeCloseTo(6, 9);
    expect(aciOlcusu({ x: 0, y: 0 }, { x: 6, y: 0 }, asagi)).toBeCloseTo(90, 9);
  });

  it.each([[100, 80], [120, 90], [0, 50], [50, -10]])('α = %i, β = %i ile üçgen oluşmaz', (alfa, beta) => {
    expect(akaKosesi({ x: 0, y: 0 }, { x: 6, y: 0 }, alfa, beta, 1)).toBeNull();
  });

  it('kenar sıfır uzunluktaysa köşe yoktur', () => {
    expect(akaKosesi({ x: 1, y: 1 }, { x: 1, y: 1 }, 30, 40, 1)).toBeNull();
  });

  it('açılar toplamı yazısı', () => {
    expect(acilarToplamiMetni('A', 'B', 'C', 50, 60)).toBe('m(∠BAC) + m(∠ABC) = 50° + 60° = 110° < 180°; m(∠ACB) = 70°, üçgen oluşur.');
    expect(acilarToplamiMetni('A', 'B', 'C', 100, 80, true)).toBe('m(∠BAC) + m(∠ABC) = 100° + 80° = 180°; kollar paralel, üçgen oluşmaz. Son geçerli üçgen gösteriliyor.');
    expect(acilarToplamiMetni('A', 'B', 'C', 120, 90, true)).toContain('= 210° > 180°; üçgen oluşmaz.');
    expect(acilarToplamiMetni('A', 'B', 'C', 0, 90)).toContain('açılar sıfırdan büyük olmalı');
  });
});

describe('Pisagor, kosinüs ve sinüs teoremi yazıları', () => {
  it('dik üçgende Pisagor bağıntısı sağlanır, dar ve geniş açılıda karşılaştırma yönü doğrudur', () => {
    expect(pisagorMetni(p('A', 0, 4), p('B', 3, 0), p('C', 0, 0))).toBe('Pisagor: |BC|² + |CA|² = 9 + 16 = 25 = |AB|²; bağıntı sağlanıyor, m(∠ACB) = 90°.');
    const dar = pisagorMetni(p('A', 0, 0), p('B', 4, 0), p('C', 2, 3));
    expect(dar).toMatch(/> [\d,]+ = \|[A-C]{2}\|²; dar açılı/);
    const genis = pisagorMetni(p('A', 0, 0), p('B', 6, 0), p('C', 1, 1));
    expect(genis).toBe('Pisagor: |BC|² + |CA|² = 26 + 2 = 28 < 36 = |AB|²; geniş açılı, m(∠ACB) = 123,7°.');
  });

  it('kosinüs teoremi ölçülen kenarın karesini formülle eşitler', () => {
    const r = Math.PI / 3;
    const metin = kosinusMetni(p('A', 0, 0), p('B', 5, 0), p('C', 4 * Math.cos(r), 4 * Math.sin(r)));
    expect(metin).toBe('Kosinüs teoremi: |BC|² = 21 = 5² + 4² − 2 · 5 · 4 · cos 60°');
    expect(kosinusMetni(p('A', 0, 0), p('B', 0, 0), p('C', 1, 1))).toContain('açı yok');
  });

  it('sinüs teoremi oranları eşittir (2r)', () => {
    const metin = sinusMetni(p('A', 0, 0), p('B', 4, 0), p('C', 0, 3));
    const oranlar = [...metin.matchAll(/= ([\d,]+)/g)].map(m => m[1]);
    expect(oranlar).toEqual(['5', '5', '5']);
  });
});

describe('özel dörtgenler', () => {
  it.each([
    [5, 3, 60, 'paralelkenar'],
    [5, 3, 90, 'dikdörtgen'],
    [4, 4, 60, 'eşkenar dörtgen'],
    [4, 4, 90, 'kare'],
    [4, 4 + 1e-12, 90 - 1e-10, 'kare'],
    [3.1, 3, 90, 'dikdörtgen'],
    [4, 4, 120, 'eşkenar dörtgen'],
  ] as const)('a = %d, b = %d, α = %d° → %s', (a, b, alfa, ad) => {
    expect(ozelDortgen(a, b, alfa)).toBe(ad);
  });

  it.each([[0, 3, 60], [3, -1, 60], [3, 3, 0], [3, 3, 180], [3, 3, NaN]])('geçersiz değerler null: %d, %d, %d', (a, b, alfa) => {
    expect(ozelDortgen(a, b, alfa)).toBeNull();
  });

  it('köşelerden türü bulur', () => {
    const k = (...xy: number[]) => [0, 2, 4, 6].map(i => ({ x: xy[i], y: xy[i + 1] })) as [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }, { x: number; y: number }];
    expect(dortgenTuru(k(0, 0, 4, 0, 4, 4, 0, 4))).toBe('kare');
    expect(dortgenTuru(k(0, 0, 5, 0, 5, 3, 0, 3))).toBe('dikdörtgen');
    expect(dortgenTuru(k(0, 0, 4, 0, 6, 2 * Math.sqrt(3), 2, 2 * Math.sqrt(3)))).toBe('eşkenar dörtgen');
    expect(dortgenTuru(k(0, 0, 5, 0, 6, 2, 1, 2))).toBe('paralelkenar');
    expect(dortgenTuru(k(0, 0, 6, 0, 4, 2, 1, 2))).toBe('yamuk');
    expect(dortgenTuru(k(0, 0, 2, -1, 4, 0, 2, 3))).toBe('deltoid');
    expect(dortgenTuru(k(0, 0, 5, 0, 4, 3, -1, 1))).toBe('dörtgen');
    expect(dortgenTuru(k(0, 0, 1, 0, 2, 0, 3, 0))).toBe('doğrusal');
  });

  it('dörtgen yazısı o anki özel adı ve ölçüleri verir', () => {
    expect(dortgenMetni(p('A', 0, 0), p('B', 5, 0), p('C', 5, 3), p('D', 0, 3))).toBe('ABCD şu an bir dikdörtgen: |AB| = 5, |AD| = 3, m(∠DAB) = 90°.');
    expect(dortgenMetni(p('A', 0, 0), p('B', 4, 0), p('C', 4, 4), p('D', 0, 4))).toBe('ABCD şu an bir kare: |AB| = |AD| = 4, m(∠DAB) = 90°.');
    expect(dortgenMetni(p('A', 0, 0), p('B', 6, 0), p('C', 4, 2), p('D', 1, 2))).toBe('ABCD şu an bir yamuk.');
    expect(dortgenMetni(p('A', 0, 0), p('B', 1, 0), p('C', 2, 0), p('D', 3, 0))).toBe('ABCD: köşeler doğrusal, dörtgen oluşmaz.');
  });
});

describe('canlı ilişki yazısının sahnede güncellenmesi', () => {
  const ucgen = () => [p('A', 0, 0), p('B', 3, 0), p('C', 0, 4)];

  it('türüne göre metni üretir; kaydırıcılı eşitsizlikte değerleri kaydırıcılardan okur', () => {
    const objects: MathObject[] = [...ucgen(), s('ab', 10), s('bc', 4), s('ca', 5)];
    expect(canliIliskiMetni({ tur: 'pisagor', pointIds: ['A', 'B', 'C'] }, bul(objects))).toContain('bağıntı sağlanıyor, m(∠BAC) = 90°');
    expect(canliIliskiMetni({ tur: 'ucgenEsitsizligi', pointIds: ['A', 'B', 'C'] }, bul(objects))).toContain('üçgen oluşur');
    expect(canliIliskiMetni({ tur: 'ucgenEsitsizligi', pointIds: ['A', 'B', 'C'], sliderIds: ['ab', 'bc', 'ca'] }, bul(objects)))
      .toBe('Üçgen eşitsizliği: |BC| + |CA| = 4 + 5 = 9 < 10 = |AB|; üçgen oluşmaz. Son geçerli üçgen gösteriliyor.');
    expect(canliIliskiMetni({ tur: 'acilarToplami', pointIds: ['A', 'B', 'C'] }, bul(objects))).toContain('m(∠ACB) =');
  });

  it('eksik ya da yanlış türde başvuru ve yanlış köşe sayısı null verir', () => {
    const objects: MathObject[] = [...ucgen(), s('ab', 3)];
    expect(canliIliskiMetni({ tur: 'pisagor', pointIds: ['A', 'B', 'X'] }, bul(objects))).toBeNull();
    expect(canliIliskiMetni({ tur: 'pisagor', pointIds: ['A', 'B', 'ab'] }, bul(objects))).toBeNull();
    expect(canliIliskiMetni({ tur: 'dortgenTuru', pointIds: ['A', 'B', 'C'] }, bul(objects))).toBeNull();
    expect(canliIliskiMetni({ tur: 'ucgenEsitsizligi', pointIds: ['A', 'B', 'C'], sliderIds: ['ab'] }, bul(objects))).toBeNull();
    expect(canliIliskiMetni({ tur: 'ucgenEsitsizligi', pointIds: ['A', 'B', 'C'], sliderIds: ['A', 'B', 'C'] }, bul(objects))).toBeNull();
  });

  it('metni günceller, değişmeyende aynı diziyi döndürür, kaynağı silinende alanı düşürür', () => {
    const objects: MathObject[] = [...ucgen(), yazi('t', { tur: 'pisagor', pointIds: ['A', 'B', 'C'] })];
    const guncel = canliIliskileriGuncelle(objects);
    expect((guncel.find(o => o.id === 't') as TextObject).text).toContain('Pisagor');
    expect(canliIliskileriGuncelle(guncel)).toBe(guncel);
    const silinmis = canliIliskileriGuncelle(guncel.filter(o => o.id !== 'C'));
    const kalan = silinmis.find(o => o.id === 't') as TextObject;
    expect(kalan.canliIliski).toBeUndefined();
    expect(kalan.text).toBe((guncel.find(o => o.id === 't') as TextObject).text);
    const yazisiz: MathObject[] = ucgen();
    expect(canliIliskileriGuncelle(yazisiz)).toBe(yazisiz);
  });
});

describe('kaydırıcılı üçgen uyarıları', () => {
  const kkk = (ab: number) => {
    const kural = { kind: 'triangleVertex' as const, anchorId: 'A', sliderIds: ['ab', 'bc', 'ca'] as [string, string, string], rotation: 0, orientation: 1 as const };
    return [p('A', 0, 0), p('B', 3, 0, { construction: { ...kural, vertex: 1 } }), p('C', 0, 4, { construction: { ...kural, vertex: 2 } }), s('ab', ab), s('bc', 5), s('ca', 4)] as MathObject[];
  };

  it('oluşmayan K-K-K üçgeni bir kez anılır; oluşan üçgende uyarı yoktur', () => {
    expect(cozumUyarilari(kkk(3))).toEqual([]);
    expect(cozumUyarilari(kkk(10))).toEqual(['ABC üçgeni oluşmaz (üçgen eşitsizliği): |BC| + |CA| = 5 + 4 = 9 < 10 = |AB|. Son geçerli üçgen gösteriliyor.']);
    expect(cozumUyarilari(kkk(9))[0]).toContain('= 9 = |AB|.');
  });

  it('A-K-A köşesinde açılar toplamı 180°\'ye ulaşınca uyarır', () => {
    const asa = (alfa: number) => [p('A', 0, 0), p('B', 6, 0), s('al', alfa), s('be', 80),
      p('C', 3, 3, { construction: { kind: 'asaVertex', firstId: 'A', secondId: 'B', firstDegrees: 50, firstSliderId: 'al', secondDegrees: 80, secondSliderId: 'be', orientation: 1 } })] as MathObject[];
    expect(cozumUyarilari(asa(50))).toEqual([]);
    expect(cozumUyarilari(asa(110))).toEqual(['ABC üçgeni oluşmaz: m(∠BAC) + m(∠ABC) = 110° + 80° = 190° > 180°. Son geçerli üçgen gösteriliyor.']);
  });

  it('bozuk sahnede hata atmaz', () => {
    const bozuk = [p('B', 0, 0, { construction: { kind: 'triangleVertex', anchorId: 'yok', sliderIds: ['x', 'y', 'z'], vertex: 1, rotation: 0, orientation: 1 } })] as MathObject[];
    expect(() => cozumUyarilari(bozuk)).not.toThrow();
  });
});
