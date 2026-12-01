import { describe, expect, it } from 'vitest';
import { constants, deflateRawSync } from 'node:zlib';
import { deflateRawAc } from '../deflateAc';

/* Paylaşım bağlantısının tarayıcıdan bağımsız açıcısı: zlib'in ürettiği her blok türünü aynen açar. */

const metin = (n: number) =>
  new TextEncoder().encode(
    Array.from({ length: n }, (_, i) => `{"id":"pt${i}","type":"point","label":"${String.fromCharCode(65 + (i % 26))}","x":${(i * 7) % 13},"y":${(i * 3) % 11}}`).join(',') + ' çğıöşü ÇĞİÖŞÜ',
  );

describe('deflateRawAc', () => {
  it('sabit, dinamik ve saklı bloklar', () => {
    for (const veri of [new TextEncoder().encode('a'), new TextEncoder().encode('abcabcabcabcabcabc'), metin(40), metin(3000)]) {
      for (const level of [0, 1, 6, 9]) {
        const sikisik = new Uint8Array(deflateRawSync(veri, { level }));
        expect(deflateRawAc(sikisik)).toEqual(veri);
      }
      const sabit = new Uint8Array(deflateRawSync(veri, { strategy: constants.Z_FIXED }));
      expect(deflateRawAc(sabit)).toEqual(veri);
    }
  });

  it('rastgele baytlar (çoğu saklı blok) ve boş veri', () => {
    let tohum = 12345;
    const rastgele = new Uint8Array(70000).map(() => ((tohum = (tohum * 1103515245 + 12345) & 0x7fffffff) >> 16) & 255);
    expect(deflateRawAc(new Uint8Array(deflateRawSync(rastgele)))).toEqual(rastgele);
    expect(deflateRawAc(new Uint8Array(deflateRawSync(new Uint8Array(0))))).toEqual(new Uint8Array(0));
  });

  it('bozuk ya da kesik veride hata; sınır aşılınca hata', () => {
    const sikisik = new Uint8Array(deflateRawSync(metin(200)));
    expect(() => deflateRawAc(sikisik.subarray(0, sikisik.length >> 1))).toThrow();
    expect(() => deflateRawAc(new Uint8Array([0xff, 0xff, 0xff]))).toThrow();
    expect(() => deflateRawAc(sikisik, 100)).toThrow(/sınır/);
  });
});
