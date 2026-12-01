import { describe, expect, it } from 'vitest';
import { aciyiDuzelt, gorselNoktasi, gorseliDogruyaGoreYansit, gorseliDondur, gorseliNoktayaGoreYansit, gorseliOtele } from '../gorselDonusumu';
import { kenarGoruntusu, noktayiCembereGoreYansit } from '../cemberYansimasi';

/* TEGM geri bildirimi (Kasım 2026): görsele öteleme / yansıma / döndürme; çembere göre yansıma. */

const yakin = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  expect(a.x).toBeCloseTo(b.x, 9);
  expect(a.y).toBeCloseTo(b.y, 9);
};
const g = { x: 2, y: 1, donme: 30, aynali: false };
const yansit = (p: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) => {
  const dx = b.x - a.x, dy = b.y - a.y, t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy);
  return { x: 2 * (a.x + dx * t) - p.x, y: 2 * (a.y + dy * t) - p.y };
};

describe('görsel dönüşümleri', () => {
  it('öteleme ve döndürme', () => {
    expect(gorseliOtele(g, { x: 3, y: -1 })).toEqual({ x: 5, y: 0 });
    expect(gorseliDondur(g, 350).donme).toBe(20);
    yakin(gorseliDondur({ x: 1, y: 0 }, 90, { x: 0, y: 0 }), { x: 0, y: 1 });
    expect(aciyiDuzelt(-90)).toBe(270);
  });

  it('doğruya göre yansıma: görselin HER noktası doğruya göre yansır (köşelerle sınanır)', () => {
    for (const [a, b] of [[{ x: 0, y: 0 }, { x: 1, y: 0 }], [{ x: 0, y: 0 }, { x: 1, y: 1 }], [{ x: -1, y: 3 }, { x: 2, y: -1 }]] as const) {
      const y = gorseliDogruyaGoreYansit(g, a, b)!;
      expect(y.aynali).toBe(true);
      for (const [u, v] of [[1.5, 0.7], [-1.5, 0.7], [0.3, -0.9]]) yakin(gorselNoktasi(y, u, v), yansit(gorselNoktasi(g, u, v), a, b));
      // İki kez yansıtınca başa dönülür
      const iki = gorseliDogruyaGoreYansit(y, a, b)!;
      yakin(gorselNoktasi(iki, 1, 1), gorselNoktasi(g, 1, 1));
      expect(iki.aynali).toBe(false);
    }
    expect(gorseliDogruyaGoreYansit(g, { x: 1, y: 1 }, { x: 1, y: 1 })).toBeNull();
  });

  it('noktaya göre yansıma 180° dönmedir', () => {
    const y = gorseliNoktayaGoreYansit(g, { x: 0, y: 0 });
    for (const [u, v] of [[1, 0.5], [-0.4, 0.8]]) {
      const p = gorselNoktasi(g, u, v), q = gorselNoktasi({ ...y, aynali: false }, u, v);
      yakin(q, { x: -p.x, y: -p.y });
    }
  });
});

describe('çembere göre yansıma (evirtim)', () => {
  it('|OP| · |OP\'| = r², aynı ışın; çember üzerindeki nokta yerinde; merkezin görüntüsü yok', () => {
    const o = { x: 1, y: 1 };
    const p = { x: 4, y: 5 };
    const q = noktayiCembereGoreYansit(p, o, 2)!;
    expect(Math.hypot(p.x - o.x, p.y - o.y) * Math.hypot(q.x - o.x, q.y - o.y)).toBeCloseTo(4, 9);
    expect((q.x - o.x) * (p.y - o.y) - (q.y - o.y) * (p.x - o.x)).toBeCloseTo(0, 9);
    yakin(noktayiCembereGoreYansit({ x: 3, y: 1 }, o, 2)!, { x: 3, y: 1 });
    expect(noktayiCembereGoreYansit(o, o, 2)).toBeNull();
  });

  it('merkezden geçmeyen doğru parçasının görüntüsü merkezden geçen bir çemberin yayı', () => {
    const [yay] = kenarGoruntusu({ x: 2, y: -3 }, { x: 2, y: 3 }, { x: 0, y: 0 }, 2);
    // x = 2 doğrusunun görüntüsü: merkezi (1; 0), yarıçapı 1 olan çember
    for (const p of yay) expect(Math.hypot(p.x - 1, p.y)).toBeCloseTo(1, 3);
  });

  it('merkezden geçen kenarın görüntüsü merkez yakınında bölünür', () => {
    const parcalar = kenarGoruntusu({ x: -2, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 0 }, 1, 96, 50);
    expect(parcalar.length).toBe(2);
  });
});
