import { describe, expect, it } from 'vitest';
import { formulIcindeMi, kalibiEkle } from '../TextNoteDialog';

/* Not penceresinin formül editörü (TEGM, Aralık 2026): kalıp ekleme ve imleç. */

describe('formül kalıbı ekleme', () => {
  it('imleç formül dışındaysa kalıp $ … $ ile sarılır, imleç ilk boş kutuya gider', () => {
    const s = kalibiEkle('Oran: ', 6, 6, { ekle: '\\frac{}{}' });
    expect(s.metin).toBe('Oran: $\\frac{}{}$');
    expect(s.metin.slice(s.imlec - 1, s.imlec + 1)).toBe('{}');
  });

  it('formülün içindeyse sarılmaz; üs içeride yalnız ^{} ekler, dışarıda taban kutusu da gelir', () => {
    expect(formulIcindeMi('$x', 2)).toBe(true);
    const ic = kalibiEkle('$x$', 2, 2, { ekle: '^{}', disinda: '{}^{}' });
    expect(ic.metin).toBe('$x^{}$');
    expect(ic.imlec).toBe(4);
    const dis = kalibiEkle('', 0, 0, { ekle: '^{}', disinda: '{}^{}' });
    expect(dis.metin).toBe('${}^{}$');
    expect(dis.imlec).toBe(2);
  });

  it('seçili yazı ilk kutuya girer; kutusuz kalıpta imleç kalıbın sonuna gider', () => {
    const s = kalibiEkle('x+1', 0, 3, { ekle: '\\sqrt{}' });
    expect(s.metin).toBe('$\\sqrt{x+1}$');
    expect(s.imlec).toBe(s.metin.length - 1);
  });
});
