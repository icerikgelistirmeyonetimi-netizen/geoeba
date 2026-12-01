import { describe, expect, it } from 'vitest';
import { cemberDenklemi, elipsDenklemi } from '../konikDenklemi';

/* Kullanıcı, 2026-12-01: denklemle çizilen çemberin denklemi yeniden görülebilmeli. */
describe('çember ve elips denklemi', () => {
  it('merkez orijindeyse kısa yazılır', () => {
    expect(cemberDenklemi({ x: 0, y: 0 }, 4)).toBe('x² + y² = 16');
    expect(cemberDenklemi({ x: -0, y: 1e-12 }, 3)).toBe('x² + y² = 9');
  });

  it('kaydırılmış merkezde işaret ters döner, ondalık virgüldür', () => {
    expect(cemberDenklemi({ x: 1, y: 2 }, 3)).toBe('(x − 1)² + (y − 2)² = 9');
    expect(cemberDenklemi({ x: -3, y: 1.5 }, 2.5)).toBe('(x + 3)² + (y − 1,5)² = 6,25');
    expect(cemberDenklemi({ x: 2, y: -3 }, Math.sqrt(5))).toBe('(x − 2)² + (y + 3)² = 5');
  });

  it('elips eksenlere paralel biçimde yazılır', () => {
    expect(elipsDenklemi({ x: 0, y: 0 }, 4, 3)).toBe('x²/16 + y²/9 = 1');
    expect(elipsDenklemi({ x: 1, y: -2 }, 2, 3)).toBe('(x − 1)²/4 + (y + 2)²/9 = 1');
  });
});
