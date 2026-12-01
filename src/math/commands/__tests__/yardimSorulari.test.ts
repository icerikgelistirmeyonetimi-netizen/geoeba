import { describe, expect, it } from 'vitest';
import { runCommand } from '../engine';

/*
 * Yazarak yardım (kullanıcı, Aralık 2026: "yazarak 'polinom çizme' dediğimde bu yardım seçenekleri bana sunulabilmeli").
 * Bu sorular çizim ya da polinom uydurma ailesine düşmeden yardım eylemi üretir; arayüz (CommandPanel) eylemi görünce
 * Yardım > Keşfet'i isteğin konusuyla açar.
 */
const yardimMi = (metin: string) => {
  const r = runCommand(metin, []);
  return r.ok && r.actions.length === 1 && r.actions[0].kind === 'help' && !r.sceneChanged;
};
/** Komut çizimi değiştirdi mi (başarısız komut değiştirmez) */
const cizdiMi = (metin: string) => {
  const r = runCommand(metin, []);
  return r.ok && r.sceneChanged;
};

describe('yazarak yardım soruları', () => {
  it.each([
    'polinom çizme yardım',
    'polinom nasıl çizilir',
    'nasıl polinom çizerim',
    'yardım: tanım aralığı',
    'tanım aralığı nasıl yazılır',
    'iç içe fonksiyon nasıl yazılır',
    'çizimi nasıl paylaşırım',
    'uzunluk nasıl ölçülür',
    'üçgen nasıl çizilir',
    'pergel nasıl kullanılır',
    'çember çizme hakkında yardım',
  ])('%s yardım açar, çizim yapmaz', (metin) => {
    expect(yardimMi(metin)).toBe(true);
  });

  it('PNG sorusu yardım olur ve dışa aktarmanın yerini söyler (yazılı komutla yapılamaz)', () => {
    const r = runCommand('PNG nasıl kaydedilir', []);
    expect(r.ok && r.actions).toEqual([{ kind: 'help' }]);
    expect(r.message).toContain('Dışa aktarma');
  });

  it('eylemsiz "nasıl" yardım değildir; olumsuz emir yine uygulanmaz', () => {
    expect(runCommand('bugün hava nasıl', []).ok).toBe(false);
    const r = runCommand('üçgen çizme', []);
    expect(r.ok).toBe(false);
    expect(r.message).toContain('Olumsuz');
  });

  it('düz komutlar ve "üçgen çizmeme yardım et" eskisi gibi çizer', () => {
    expect(cizdiMi('üçgen çizmeme yardım et')).toBe(true);
    expect(cizdiMi('A(2, 3) noktası oluştur')).toBe(true);
    expect(cizdiMi('yarıçapı 3 olan çember çiz')).toBe(true);
  });
});
