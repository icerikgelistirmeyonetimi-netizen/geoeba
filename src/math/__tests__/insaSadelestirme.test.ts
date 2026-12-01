import { describe, expect, it } from 'vitest';
import type { MathObject, PointObject } from '@/types/math';
import { ADIMLARI_GIZLENEN_INSALAR, gorunenInsa, insaGeometrisi } from '../insaGosterimi';
import { parseProjectFile } from '../projectFile';

/*
 * TEGM geri bildirimi (Kasım 2026): "Açıortay doğrusu oluşturulduğunda arka planda yer alan tüm yardımcı inşa
 * adımlarının ekranda görünür kalması çizimi karmaşıklaştırmaktadır." Pergel adımları artık istenince çizilir.
 */

const pt = (id: string, x: number, y: number): PointObject =>
  ({ id, type: 'point', label: id, showLabel: true, x, y, color: '#000', visible: true, isIndependent: true, createdAt: 0 });
const noktalar = [pt('A', 4, 0), pt('B', 0, 0), pt('C', 0, 4)];
const isin = (tur: NonNullable<MathObject['insaGosterimi']>['tur'], adimlar?: boolean): MathObject => ({
  id: 'r', type: 'ray', label: 'r', showLabel: false, startPointId: 'B', throughPointId: 'A', color: '#000', visible: true, createdAt: 0,
  insaGosterimi: { tur, pointIds: tur === 'midpoint' || tur === 'perp_bisector' ? ['A', 'B'] : ['A', 'B', 'C'], ...(adimlar === undefined ? {} : { adimlar }) },
} as MathObject);

describe('inşa süsü sadeleştirme', () => {
  it('açıortay: adımlar kapalıyken hiçbir yardımcı çizim yok; açılınca üç pergel çemberi ve kesişimler', () => {
    expect(gorunenInsa(isin('angle_bisector'), noktalar)).toBeNull();
    const tam = gorunenInsa(isin('angle_bisector', true), noktalar)!;
    expect(tam.cemberler).toHaveLength(3);
    expect(tam.noktalar).toHaveLength(3);
    expect(tam).toEqual(insaGeometrisi(isin('angle_bisector'), noktalar));
  });

  it('orta dikme: çentikler ve dik açı kalır, pergel çemberleri ile kesişim noktaları gizlenir', () => {
    const sade = gorunenInsa(isin('perp_bisector'), noktalar)!;
    expect(sade.cemberler).toEqual([]);
    expect(sade.noktalar).toEqual([]);
    expect(sade.esitParcalar).toHaveLength(2);
    expect(sade.dik).toBeDefined();
    expect(gorunenInsa(isin('perp_bisector', true), noktalar)!.cemberler).toHaveLength(2);
  });

  it('orta nokta ve dik doğrunun süsü değişmez', () => {
    for (const tur of ['midpoint', 'perpendicular'] as const) {
      expect(ADIMLARI_GIZLENEN_INSALAR).not.toContain(tur);
      expect(gorunenInsa(isin(tur), noktalar)).toEqual(insaGeometrisi(isin(tur), noktalar));
    }
  });

  it('adımlar ayarı dosyaya yazılır; bozuk değer reddedilir', () => {
    const objects = [...noktalar, isin('angle_bisector', true)];
    expect(parseProjectFile({ objects }).objects.at(-1)?.insaGosterimi?.adimlar).toBe(true);
    const bozuk = { ...isin('angle_bisector'), insaGosterimi: { tur: 'angle_bisector', pointIds: ['A', 'B', 'C'], adimlar: 'evet' } };
    expect(() => parseProjectFile({ objects: [...noktalar, bozuk] })).toThrow();
  });
});
