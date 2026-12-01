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

describe('görsel düzenleyicide formül tek parçadır', () => {
  it('ok formülün üstünden atlar; Backspace / Delete formülü bütün siler; satırda kapanmayan $ formül değildir', async () => {
    const { formulSinirlari, formulTusu } = await import('../NotOnizlemeDuzenleyici');
    const m = 'a $x^2$ b';
    expect(formulSinirlari(m)).toEqual([{ ac: 2, ka: 6 }]);
    expect(formulTusu(m, 2, 'sag')).toEqual({ metin: m, imlec: 7 });
    expect(formulTusu(m, 7, 'sol')).toEqual({ metin: m, imlec: 2 });
    expect(formulTusu(m, 7, 'geri')).toEqual({ metin: 'a  b', imlec: 2 });
    expect(formulTusu(m, 2, 'sil')).toEqual({ metin: 'a  b', imlec: 2 });
    expect(formulTusu(m, 1, 'sag')).toBeNull();
    expect(formulSinirlari('5 $ ve\n$y$')).toEqual([{ ac: 7, ka: 9 }]);
  });
});
