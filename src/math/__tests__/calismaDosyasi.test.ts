import { describe, expect, it } from 'vitest';
import { calismaDosyaAdi, calismaMetniniCoz, calismaSayfasi, onerilenCalismaAdi } from '../calismaDosyasi';
import { parseProjectFile, type ProjectFile } from '../projectFile';

const proje = {
  version: '2.0',
  objects: [{ id: 'A', type: 'point', label: 'A</script><b>', showLabel: true, x: 1, y: 2, color: '#123456', visible: true, isIndependent: true, createdAt: 0 }],
  solids: [],
} as unknown as ProjectFile;

describe('çalışma dosyası (Dosya > Kaydet)', () => {
  it('dosya adından geçersiz karakterler ve uzantı atılır', () => {
    expect(calismaDosyaAdi('Üçgen: 8/A?.geoeba')).toBe('Üçgen 8 A');
    expect(calismaDosyaAdi('Üçgenler.html')).toBe('Üçgenler');
    expect(calismaDosyaAdi(' ... ')).toBe('Çizim');
    expect(onerilenCalismaAdi(new Date(2026, 11, 7))).toBe('Çizim 07.12.2026');
  });

  it('çift tıklanan sayfa çizimi açar; aynı dosya Dosya > Aç ile de açılır', () => {
    const sayfa = calismaSayfasi('8/A "Üçgen" <b>', proje, 'https://ornek.test/sayfa/#/studyo/paylas/lise/veri');
    expect(sayfa).toContain('href="https://ornek.test/sayfa/#/studyo/paylas/lise/veri"');
    expect(sayfa).toContain('<title>8/A &#34;Üçgen&#34; &#60;b&#62;</title>');
    // Çizimdeki metin etiketi kapatamaz
    expect(sayfa.match(/<\/script>/g)).toHaveLength(2);
    expect(parseProjectFile(calismaMetniniCoz(sayfa) as never).objects).toMatchObject([{ id: 'A', x: 1, y: 2, label: 'A</script><b>' }]);
  });

  it('.geoeba (JSON) açılır; başka bir web sayfası açılmaz', () => {
    expect(calismaMetniniCoz('\uFEFF ' + JSON.stringify(proje, null, 2))).toEqual(proje);
    expect(() => calismaMetniniCoz('<html><body>Merhaba</body></html>')).toThrow('GeoEBA çizimi yok');
  });
});
