import { describe, expect, it } from 'vitest';
import { SURGU_EN_KISA_PX, SURGU_EN_UZUN_PX, surguEkranBoyu, surguKutusu } from '../surguYerlesimi';

/* Kullanıcı, 2026-12-01: "sürgü uzaklaştığımda çok küçük ve kullanılmaz görünüyor". */
describe('sürgü çubuğunun ekran boyu', () => {
  it('olağan yakınlıkta dünya boyu × yakınlıktır', () => {
    expect(surguEkranBoyu({ length: 4 }, 50)).toBe(200);
  });

  it('uzaklaşınca en az 160 piksel kalır (tutamak ve uç değerleri üst üste binmez)', () => {
    expect(surguEkranBoyu({ length: 4 }, 5)).toBe(SURGU_EN_KISA_PX);
    expect(surguEkranBoyu({ length: 4 }, 0.5)).toBe(SURGU_EN_KISA_PX);
    expect(surguKutusu({ x: 0, y: 0 }, surguEkranBoyu({ length: 4 }, 2)).w).toBeGreaterThanOrEqual(SURGU_EN_KISA_PX);
  });

  it('yakınlaşınca ekranı kaplamaz; boy yoksa 4 birim sayılır', () => {
    expect(surguEkranBoyu({ length: 4 }, 400)).toBe(SURGU_EN_UZUN_PX);
    expect(surguEkranBoyu({}, 50)).toBe(200);
    expect(surguEkranBoyu({ length: 4 }, Number.NaN)).toBe(SURGU_EN_KISA_PX);
  });

  it('telefonda tuvalin %55’ini geçmez, ama 160 pikselin altına da inmez', () => {
    expect(surguEkranBoyu({ length: 4 }, 100, 390)).toBeCloseTo(390 * 0.55, 6);
    expect(surguEkranBoyu({ length: 4 }, 100, 200)).toBe(SURGU_EN_KISA_PX);
    expect(surguEkranBoyu({ length: 4 }, 100, 1600)).toBe(SURGU_EN_UZUN_PX);
  });
});
