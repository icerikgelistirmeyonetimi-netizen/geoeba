import { describe, expect, it } from 'vitest';
import type { FunctionObject, MathObject, PointObject } from '@/types/math';
import { runCommand } from '../engine';
import { CommandScene } from '../scene';
import { tanimAraligiOku, tanimEkiniAyir } from '../handlers/algebra/analysis';

/* Polinom ve fonksiyon çözümleme komutları (TEGM, Aralık 2026: yazılı komutlara yeni polinom özellikleri). */

const sahne = (): MathObject[] => {
  const s = new CommandScene([]);
  s.addFunction('x^3 - 3*x', { label: 'f(x) = x^3 - 3*x' });
  return s.objects;
};
const calistir = (metin: string, nesneler = sahne()) => {
  const r = runCommand(metin, nesneler);
  if (!r.ok) throw new Error(`${metin}: ${r.message}`);
  return r;
};
const fonksiyon = (o: MathObject[], ad: string) => o.find((x): x is FunctionObject => x.type === 'function' && x.label.startsWith(`${ad}(x)`))!;
const noktalar = (o: MathObject[]) => o.filter((x): x is PointObject => x.type === 'point');

describe('tanım aralığı', () => {
  it('tanımın sonunda: köşeli parantez, eşitsizlik, tek yönlü', () => {
    expect(fonksiyon(calistir('g(x) = x^2 - 4, x ∈ [-1; 3)').objects, 'g').tanimAraligi).toEqual({ alt: '-1', altKapali: true, ust: '3', ustKapali: false });
    expect(fonksiyon(calistir('g(x) = x^2 - 4, -1 <= x < 3').objects, 'g').tanimAraligi).toEqual({ alt: '-1', altKapali: true, ust: '3', ustKapali: false });
    expect(fonksiyon(calistir('g(x) = sqrt(x), x >= 1').objects, 'g').tanimAraligi).toEqual({ alt: '1', altKapali: true });
  });

  it('var olan fonksiyonda kurulur ve kaldırılır; kaldırmak fonksiyonu silmez', () => {
    const a = calistir('f nin tanım aralığını [-2, 2] yap');
    expect(fonksiyon(a.objects, 'f').tanimAraligi).toEqual({ alt: '-2', altKapali: true, ust: '2', ustKapali: true });
    expect(fonksiyon(calistir('f yi -2 ile 2 arasında çiz').objects, 'f').tanimAraligi).toMatchObject({ alt: '-2', ust: '2' });
    const k = calistir('f nin tanım aralığını kaldır', a.objects);
    expect(fonksiyon(k.objects, 'f')).toBeTruthy();
    expect(fonksiyon(k.objects, 'f').tanimAraligi).toBeUndefined();
  });

  it('yazımlar: sonsuz uç, açık uçlar, sürgü adı; ters aralık reddedilir', () => {
    expect(tanimAraligiOku('(0; ∞)')).toEqual({ alt: '0', altKapali: false });
    expect(tanimAraligiOku('-1 < x <= a', { a: 2 })).toEqual({ alt: '-1', altKapali: false, ust: 'a', ustKapali: true });
    expect(tanimEkiniAyir('x^2 - 4, x ∈ [-1; 3)')).toEqual({ govde: 'x^2 - 4', ek: 'x ∈ [-1; 3)' });
    expect(tanimEkiniAyir('max(x, 2)')).toEqual({ govde: 'max(x, 2)' });
    expect(runCommand('f nin tanım aralığını [3; 1] yap', sahne()).ok).toBe(false);
  });
});

describe('uç değerler ve nitel özellikler', () => {
  it('uç değerler işaretlenir; maksimum / minimum ayrı istenebilir', () => {
    const r = calistir('f nin uç değerlerini işaretle');
    const p = noktalar(r.objects).map((n) => [n.x, n.y]);
    expect(p).toEqual([[-1, 2], [1, -2]]);
    expect(r.message).toContain('yerel maksimum');
    expect(noktalar(calistir('f nin minimum noktası').objects).map((n) => [n.x, n.y])).toEqual([[1, -2]]);
    expect(noktalar(calistir('parabolün tepe noktasını bul', calistir('f(x) = x^2 - 4x + 1').objects).objects).some((n) => n.x === 2 && n.y === -3)).toBe(true);
  });

  it('nitel özellikler kartı açılır / kapanır; sorular yanıtlanır', () => {
    const a = calistir('f nin nitel özelliklerini göster');
    expect(fonksiyon(a.objects, 'f').nitelOzellikler).toBe(true);
    expect(fonksiyon(calistir('f yi incele').objects, 'f').nitelOzellikler).toBe(true);
    expect(fonksiyon(calistir('f nin özelliklerini gizle', a.objects).objects, 'f').nitelOzellikler).toBe(false);
    expect(calistir('f artan mı').message).toContain('(−∞; −1] ve [1; +∞)');
    expect(calistir('f tek mi çift mi').message).toContain('Tek fonksiyon');
    expect(calistir('f birebir mi').message).toContain('Birebir değil');
    expect(calistir('f nin görüntü kümesi nedir').message).toContain('Görüntü kümesi: ℝ');
  });
});

describe('grafik üzerinde nokta ve sürgülü kalıplar', () => {
  it('nokta fonksiyona bağlıdır (sürükleyince grafikte kayar); x verilebilir', () => {
    const r = calistir('f nin grafiği üzerinde x = 2 olan P noktası oluştur');
    const p = noktalar(r.objects).find((n) => n.label === 'P')!;
    expect([p.x, p.y]).toEqual([2, 2]);
    expect(p.onObjectId).toBe(fonksiyon(r.objects, 'f').id);
  });

  it('sürgülü kalıplar sürgüleriyle çizilir; "polinom" fonksiyon adıdır', () => {
    const r = calistir('sürgülü ikinci dereceden fonksiyon çiz', []);
    expect(fonksiyon(r.objects, 'f').expression).toBe('a*x^2 + b*x + c');
    expect(r.objects.filter((o) => o.type === 'slider').map((o) => (o as { variableName: string }).variableName)).toEqual(['a', 'b', 'c']);
    expect(fonksiyon(calistir('kaydırıcılı kübik polinom çiz', []).objects, 'f').expression).toBe('a*x^3 + b*x^2 + c*x + d');
    expect(fonksiyon(calistir('sürgülü sinüs fonksiyonu çiz', []).objects, 'f').expression).toBe('a*sin(b*x + c) + d');
    expect(fonksiyon(calistir('x^3 - 2x + 1 polinomunu çiz', []).objects, 'f').expression.replace(/\s/g, '')).toBe('x^3-2x+1');
  });
});
