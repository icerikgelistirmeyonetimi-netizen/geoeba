import { describe, expect, it } from 'vitest';
import { notDizgisi, type FormulOgesi } from '@/math/formulDizgisi';
import { komsuAlan, sekmeSirasi } from '../NotOnizlemeDuzenleyici';

/* Önizlemeden düzenleme (TEGM, Aralık 2026): Tab sırası ve komşu alan. */

type Alan = Extract<FormulOgesi, { t: 'alan' }>;
const alanlar = (metin: string) => notDizgisi(metin, 20).ogeler.filter((o): o is Alan => o.t === 'alan');

describe('önizleme düzenleyicisinin Tab sırası', () => {
  it('yalnız kutular, soldan sağa: pay, payda, sonra kök içi', () => {
    const metin = 'Sonuç: $\\frac{x+1}{} + \\sqrt{}$';
    const sira = sekmeSirasi(alanlar(metin)).map((a) => metin.slice(a.bas, a.son) || '□');
    expect(sira).toEqual(['x+1', '□', '□']);
  });

  it('Tab ileri ve geri döner; seçili alan değişmişse yerine en yakın kutuya gider', () => {
    const metin = '$\\frac{a}{b}$';
    const a = alanlar(metin);
    const [pay, payda] = sekmeSirasi(a);
    expect(komsuAlan(a, pay, 1)).toEqual(payda);
    expect(komsuAlan(a, payda, 1)).toEqual(pay);
    expect(komsuAlan(a, pay, -1)).toEqual(payda);
    // Bütün formül seçiliyken Tab ilk kutuya gider
    const butun = a.find((x) => x.tur === 'formul')!;
    expect(komsuAlan(a, { bas: butun.bas - 1, son: butun.son }, 1)).toEqual(pay);
  });
});
