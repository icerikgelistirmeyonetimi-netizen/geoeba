import { describe, expect, it } from 'vitest';
import type { PointObject } from '@/types/math';
import { formatCoordinate } from '../coordinates';
import { runCommand } from '../commands/engine';

/** Koordinat ayracı (TEGM, Aralık 2026, No 28): tam sayılarda virgül, ondalıklı değer varsa noktalı virgül. */
describe('koordinat yazımı', () => {
  it('iki değer de tam sayıysa "(3, 2)", biri ondalıksa "(−0,7; 1,4)"', () => {
    expect(formatCoordinate({ x: 3, y: 2 })).toBe('(3, 2)');
    expect(formatCoordinate({ x: 0, y: 0 })).toBe('(0, 0)');
    expect(formatCoordinate({ x: -0.7, y: 1.4 }).replace('−', '-')).toBe('(-0,7; 1,4)');
    expect(formatCoordinate({ x: 2, y: 0.5 })).toBe('(2; 0,5)');
    // Yuvarlanınca tam sayı görünen değer virgülle yazılır
    expect(formatCoordinate({ x: 2.0001, y: 5 })).toBe('(2, 5)');
  });

  it.each([
    ['A(3, 2) noktası', 3, 2],
    ['A(3; 2) noktası', 3, 2],
    ['A(-0,7; 1,4) noktası', -0.7, 1.4],
    ['A(-0.7, 1.4) noktası', -0.7, 1.4],
  ])('komutta iki yazım da anlaşılır: %s', (komut, x, y) => {
    const r = runCommand(komut, []);
    if (!r.ok) throw new Error(`“${komut}” çalışmadı: ${r.message}`);
    expect(r.objects.find((o): o is PointObject => o.type === 'point')).toMatchObject({ x, y });
  });
});
