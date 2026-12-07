import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { MathObject } from '@/types/math';
import { fonksiyonAciklamalari, listeSigarMi } from '../fonksiyonAciklamalari';
import { FonksiyonListesi } from '../FonksiyonListesi';

/* Sağ alttaki fonksiyon listesi (kullanıcı, 7 Aralık 2026): her grafiğin rengi ve formülü. */

const temel = { showLabel: true, color: '#2563eb', visible: true, createdAt: 1 };
const o = (id: string, type: string, alanlar: Record<string, unknown>) => ({ id, type, label: id, ...temel, ...alanlar }) as unknown as MathObject;
const metinler = (nesneler: MathObject[], kapsam: Record<string, number> = {}) => fonksiyonAciklamalari(nesneler, kapsam).map((a) => a.metin);

describe('fonksiyon listesi', () => {
  it('her fonksiyonu kendi rengi ve formülüyle, çizilme sırasıyla yazar', () => {
    const liste = fonksiyonAciklamalari([
      o('A', 'point', { x: 0, y: 0 }),
      o('f', 'function', { label: 'f(x) = x^2 - 4', expression: 'x^2 - 4', color: '#dc2626' }),
      o('g', 'function', { label: 'y = 2*x + 1', expression: '2*x + 1' }),
    ], {});
    expect(liste).toEqual([
      { id: 'f', renk: '#dc2626', metin: 'f(x) = x² − 4' },
      { id: 'g', renk: '#2563eb', metin: 'y = 2x + 1' },
    ]);
  });

  it('gizli grafik listede yoktur; etiketi gizlenen grafik vardır', () => {
    expect(metinler([
      o('f', 'function', { label: 'f(x) = x', expression: 'x', visible: false }),
      o('g', 'function', { label: 'g(x) = x^2', expression: 'x^2', showLabel: false }),
    ])).toEqual(['g(x) = x²']);
  });

  it('özel adlı fonksiyonda adın yanına formül de yazılır', () => {
    expect(metinler([o('p', 'function', { label: 'Parabol', expression: 'x^2' })])).toEqual(['Parabol: y = x²']);
  });

  it('sürgülü fonksiyon sürgünün şimdiki değeriyle yazılır', () => {
    const f = o('f', 'function', { label: 'f(x) = a*x^2 + 1', expression: 'a*x^2 + 1' });
    expect(metinler([f], { a: 3 })).toEqual(['f(x) = 3x² + 1']);
  });

  it('parametrik eğri de listelenir; kendi t değişkeni aynı adlı sürgüyle değişmez', () => {
    const k = o('k', 'curve', { label: 'k', xIfade: 'r*t', yIfade: 't^2', tAlt: '0', tUst: '2' });
    expect(metinler([k], { r: 2, t: 5 })).toEqual(['k(t) = (2t; t²)']);
  });

  it('çok küçük tuvalde gösterilmez', () => {
    expect(listeSigarMi(900, 600)).toBe(true);
    expect(listeSigarMi(326, 560)).toBe(true); // dik telefon, yan panel kapalı
    expect(listeSigarMi(70, 560)).toBe(false); // dik telefon, yan panel açık
    expect(listeSigarMi(530, 210)).toBe(false); // yatay telefon, palet açık
  });

  it('az satırda tıklamayı çizime geçirir, çok satırda kaydırılır', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {}); // useLayoutEffect sunucuda çalışmaz uyarısı
    const ciz = (n: number) => renderToStaticMarkup(
      <FonksiyonListesi
        aciklamalar={Array.from({ length: n }, (_, i) => ({ id: `f${i}`, renk: '#dc2626', metin: `y = ${i}x` }))}
        tuvalGenisligi={900} tuvalYuksekligi={600} onYer={() => {}}
      />,
    );
    expect(ciz(3)).toContain('pointer-events-none');
    expect(ciz(3)).toContain('background-color:#dc2626');
    expect(ciz(3)).toContain('y = 2x');
    expect(ciz(9)).toContain('pointer-events-auto');
  });

  it('Görünüm menüsünde aç/kapat satırı vardır ve tercih dosyayla saklanır', () => {
    const oku = (yol: string) => readFileSync(join(process.cwd(), 'src', yol), 'utf8');
    expect(oku('components/workspace/WorkspaceMenuBar.tsx')).toContain('data-fonksiyon-listesi-menusu');
    expect(oku('math/projectFile.ts')).toContain("'showFunctionList'");
    // Belge (Word/PDF) çiziminde liste yoktur
    expect(oku('components/workspace/Canvas.tsx')).toMatch(/const listeAcik = !belge && !isSade/);
  });
});
