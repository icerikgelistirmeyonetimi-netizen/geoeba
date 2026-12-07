import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { MathObject } from '@/types/math';
import { executeTurkishCommand } from '@/math/turkishCommands';
import { ifadeyeMetinEkle, ifadeyeSablonEkle, type IfadeDuzenleme } from '../fonksiyonEditoru';

/*
 * Cebir girdisindeki MATEMATİK EDİTÖRÜ (kullanıcı, 7 Aralık 2026): tuş takımının yazdığı her şeyi girdi kutusu anlamalı;
 * yoksa kullanıcı bir tuşa basıp hata alırdı.
 */
const oku = (dosya: string) => readFileSync(path.join(process.cwd(), 'src/components/workspace', dosya), 'utf8');
const uygula = (komut: string): { ok: boolean; message: string; objects: readonly MathObject[] } => {
  const plan = executeTurkishCommand(komut, [], [], {});
  return { ok: plan.ok, message: plan.message, objects: plan.ok ? plan.objects : [] };
};

/** f(x) = yazılıyken tuşa basılır, açılan boşluğa x yazılır */
const tusla = (eylem: IfadeDuzenleme): string => {
  const s = ifadeyeSablonEkle('f(x) = ', 7, 7, eylem);
  return s.ifade;
};
const doldur = (eylem: IfadeDuzenleme, ic = 'x'): string => {
  const s = ifadeyeSablonEkle('f(x) = ', 7, 7, eylem);
  return ifadeyeMetinEkle(s.ifade, s.bas, s.son, ic).ifade.replace('()', '(2)');
};

describe('Cebir girdisi: matematik editörü', () => {
  const saran: IfadeDuzenleme[] = [
    'karekok', 'kupkok', 'kare', 'us', 'kesir', 'mutlak', 'parantez', 'sin', 'cos', 'tan', 'cot', 'sind', 'cosd', 'tand', 'cotd',
    'arcsin', 'arccos', 'arctan', 'arccot', 'sec', 'csc', 'ln', 'log', 'log2',
  ];
  it.each(saran)('%s tuşunun yazdığı formül çizilir', (eylem) => {
    const komut = doldur(eylem);
    const plan = uygula(komut);
    expect(plan.ok, `${komut} → ${plan.message}`).toBe(true);
    expect(plan.objects.some((o) => o.type === 'function'), komut).toBe(true);
  });

  it.each(['x', 'pi', 'e', 'kok'] as IfadeDuzenleme[])('%s tuşunun yazdığı formül çizilir', (eylem) => {
    const plan = uygula(tusla(eylem));
    expect(plan.ok, `${tusla(eylem)} → ${plan.message}`).toBe(true);
  });

  it('ek tuşlar: f(x) =, y, =, a, b ve virgülle fonksiyon, çember ve nokta yazılır', () => {
    for (const [komut, tur] of [['f(x) = a*x^2 + b', 'function'], ['x^2 + y^2 = 25', 'circle'], ['A = (3, 4)', 'point'], ['y = 2*x + 1', '']] as const) {
      const plan = uygula(komut);
      expect(plan.ok, `${komut} → ${plan.message}`).toBe(true);
      if (tur) expect(plan.objects.some((o) => o.type === tur), komut).toBe(true);
    }
  });

  it('girdi kutusunun yanında editör düğmesi; fonksiyon satırında düzenleme kalemi', () => {
    const kod = oku('AlgebraView.tsx');
    expect(kod).toContain('data-cebir-editoru');
    expect(kod).toContain("'Matematik editörünü aç'");
    expect(kod).toContain('ekTuslar={editorTuslari}');
    expect(kod).toContain('data-cebir-fonksiyon-duzenle');
    expect(oku('WorkspaceView.tsx')).toMatch(/<AlgebraView[\s\S]{0,200}onEditFunction=\{fonksiyonPenceresiniAc\}/);
  });
});
