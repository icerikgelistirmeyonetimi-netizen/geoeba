import { describe, expect, it } from 'vitest';
import { GORSEL_EN_BUYUK_KENAR, kisaOlan, kucukBoyut } from '../gorselKucultme';

/* Görsel küçültme: paylaşım bağlantısı ve kayıt şişmesin (kullanıcı isteği, Aralık 2026). */

describe('görsel küçültme', () => {
  it('en uzun kenar sınıra iner, oran korunur; küçük görsel aynı kalır', () => {
    expect(kucukBoyut(4000, 3000)).toEqual({ genislik: GORSEL_EN_BUYUK_KENAR, yukseklik: 960 });
    expect(kucukBoyut(1080, 2400)).toEqual({ genislik: 576, yukseklik: GORSEL_EN_BUYUK_KENAR });
    expect(kucukBoyut(640, 480)).toEqual({ genislik: 640, yukseklik: 480 });
    expect(kucukBoyut(0, 0)).toEqual({ genislik: 1, yukseklik: 1 });
  });

  it('sıkıştırılmış aday özgünden uzunsa özgün kalır', () => {
    expect(kisaOlan('data:image/png;base64,AAAA', 'data:image/webp;base64,AAAAAAAA')).toBe('data:image/png;base64,AAAA');
    expect(kisaOlan('data:image/png;base64,AAAAAAAA', 'data:image/webp;base64,AA')).toBe('data:image/webp;base64,AA');
    expect(kisaOlan('data:image/png;base64,AA', null)).toBe('data:image/png;base64,AA');
  });
});
