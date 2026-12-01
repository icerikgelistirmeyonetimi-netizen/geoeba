import { afterEach, describe, expect, it, vi } from 'vitest';
import { YAPISTIRMA_BEKLEMESI_MS, bekleyenYapistirmayiAl, panodakiGorsel, yapistirmayiBeklet } from '../panoYapistirma';

/*
 * Ctrl+V ile dışarıdan görsel yapıştırma (TEGM geri bildirimi, Kasım 2026). İç yapıştırma (kopyalanan çizim nesneleri)
 * tarayıcının paste olayını kısa süre bekler; olay resim taşırsa görsel eklenir, iç yapıştırma yapılmaz.
 */

afterEach(() => {
  bekleyenYapistirmayiAl();
  vi.useRealTimers();
});

describe('Ctrl+V bekletme', () => {
  it('paste olayı gelmezse iç yapıştırma süre dolunca bir kez yapılır', () => {
    vi.useFakeTimers();
    const ic = vi.fn();
    yapistirmayiBeklet(ic);
    vi.advanceTimersByTime(YAPISTIRMA_BEKLEMESI_MS - 1);
    expect(ic).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(ic).toHaveBeenCalledTimes(1);
    expect(bekleyenYapistirmayiAl()).toBeNull();
  });

  it('paste olayı gelince bekleyen alınır ve zamanlayıcı durur (iki kez yapıştırılmaz)', () => {
    vi.useFakeTimers();
    const ic = vi.fn();
    yapistirmayiBeklet(ic);
    const alinan = bekleyenYapistirmayiAl();
    expect(alinan).toBe(ic);
    vi.advanceTimersByTime(YAPISTIRMA_BEKLEMESI_MS * 2);
    expect(ic).not.toHaveBeenCalled();
    expect(bekleyenYapistirmayiAl()).toBeNull();
  });

  it('art arda Ctrl+V: yalnız sonuncusu bekler', () => {
    vi.useFakeTimers();
    const ilk = vi.fn();
    const son = vi.fn();
    yapistirmayiBeklet(ilk);
    yapistirmayiBeklet(son);
    vi.advanceTimersByTime(YAPISTIRMA_BEKLEMESI_MS);
    expect(ilk).not.toHaveBeenCalled();
    expect(son).toHaveBeenCalledTimes(1);
  });

  it('Ctrl+V çalışma alanında basılmadıysa paste olayı sahiplenilmez', () => {
    expect(bekleyenYapistirmayiAl()).toBeNull();
  });
});

describe('panodaki görsel', () => {
  const dosya = (ad: string, tur: string) => ({ name: ad, type: tur }) as File;
  const oge = (kind: string, type: string, f: File | null) => ({ kind, type, getAsFile: () => f }) as unknown as DataTransferItem;

  it('ilk resim dosyasını bulur; metin ve resim olmayan dosyalar yok sayılır', () => {
    const resim = dosya('image.png', 'image/png');
    const veri = { items: [oge('string', 'text/plain', null), oge('file', 'application/pdf', dosya('a.pdf', 'application/pdf')), oge('file', 'image/png', resim)], files: [] };
    expect(panodakiGorsel(veri as unknown as DataTransfer)).toBe(resim);
  });

  it('items boşsa files listesine bakar; resim yoksa ya da veri yoksa null', () => {
    const resim = dosya('foto.jpg', 'image/jpeg');
    expect(panodakiGorsel({ items: [], files: [resim] } as unknown as DataTransfer)).toBe(resim);
    expect(panodakiGorsel({ items: [oge('string', 'text/plain', null)], files: [] } as unknown as DataTransfer)).toBeNull();
    expect(panodakiGorsel(null)).toBeNull();
  });
});
