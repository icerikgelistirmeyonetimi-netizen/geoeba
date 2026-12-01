'use client';

/**
 * Yardım konusunun simgesi: 2B araç konusunda aracın paneldeki simgesi ve rengi (toolDefinitions), 3B araç konusunda
 * ('arac-3b-<satır>') 3B paneldeki simgesi (treeToolDefinitions3D), Keşfet konusunda kategorisine göre bir lucide simgesi.
 * Emoji yok (stüdyo kuralı).
 */
import React from 'react';
import {
  Box, BookOpen, Compass, FlipHorizontal, Hand, Image as GorselSimgesi, Keyboard, MousePointer2, MousePointerClick, Ruler, Settings2,
  Share2, SlidersHorizontal, SquareFunction, Type,
} from 'lucide-react';
import { ARAC_KATEGORI_RENKLERI, ARAC_KATEGORI_ZEMINLERI, TOOL_GROUPS, type AracKategorisi } from '../toolDefinitions';
import { arac3BBul } from '../treeToolDefinitions3D';
import type { YardimKonusu } from './yardimTurleri';
import { katla } from './yardimSecimi';

const PANEL_ARACLARI = new Map(TOOL_GROUPS.flatMap((g) => g.tools.map((t) => [t.id as string, t] as const)));

/** Simge rengine (ARAC_KATEGORI_RENKLERI) karşılık gelen yumuşak zemin */
function renginZemini(renk: string): string {
  const kategori = (Object.keys(ARAC_KATEGORI_RENKLERI) as AracKategorisi[]).find((k) => ARAC_KATEGORI_RENKLERI[k] === renk);
  return kategori ? ARAC_KATEGORI_ZEMINLERI[kategori] : 'bg-muted';
}

/** Konunun panel simgesi: 2B araç, 3B satır ya da tuval şeridindeki El */
function panelSimgesi(konu: YardimKonusu): { simge: React.ReactNode; renk: string; zemin: string } | null {
  const arac = konu.arac ? PANEL_ARACLARI.get(konu.arac) : undefined;
  if (arac) return { simge: arac.icon, renk: arac.iconColor, zemin: arac.iconBg };
  if (konu.tur !== 'arac') return null;
  const satir3B = konu.id.startsWith('arac-3b-') ? arac3BBul(konu.id.slice('arac-3b-'.length)) : undefined;
  if (satir3B) return { simge: satir3B.icon, renk: satir3B.iconColor, zemin: renginZemini(satir3B.iconColor) };
  if (konu.id === 'arac-pan') return { simge: <Hand />, renk: ARAC_KATEGORI_RENKLERI.temel, zemin: ARAC_KATEGORI_ZEMINLERI.temel };
  return null;
}

/** Keşfet kategorisinin simgesi ve rengi (katlanmış kategori adında aranan sözcük kökü → simge) */
const KATEGORI_SIMGELERI: readonly { kok: RegExp; Simge: React.ComponentType<{ className?: string }>; renk: string }[] = [
  { kok: /basla|tanit|ilk adim/, Simge: Compass, renk: 'text-ada-deniz bg-ada-deniz/10 dark:text-ada-vurgu dark:bg-ada-vurgu/15' },
  { kok: /payla|kaydet|indir|disa aktar|dosya/, Simge: Share2, renk: 'text-ada-vurgu bg-ada-vurgu/10' },
  { kok: /surgu|animasyon/, Simge: SlidersHorizontal, renk: 'text-ada-deniz-koyu bg-ada-deniz-koyu/10 dark:text-ada-vurgu dark:bg-ada-vurgu/15' },
  { kok: /fonksiyon|polinom|cebir|grafik/, Simge: SquareFunction, renk: 'text-ada-lavanta bg-ada-lavanta/15' },
  { kok: /komut|yazarak|sesle/, Simge: Keyboard, renk: 'text-ada-deniz bg-ada-deniz/10 dark:text-ada-vurgu dark:bg-ada-vurgu/15' },
  { kok: /olc|uzunluk|alan/, Simge: Ruler, renk: 'text-ada-altin bg-ada-altin/15 dark:text-ada-fener' },
  { kok: /donusum|yansi|otele|dondur/, Simge: FlipHorizontal, renk: 'text-ada-mercan bg-ada-mercan/15' },
  { kok: /yazi|metin|formul/, Simge: Type, renk: 'text-ada-mercan bg-ada-mercan/15' },
  { kok: /gorsel|resim|fotograf/, Simge: GorselSimgesi, renk: 'text-ada-murekkep-2 bg-ada-murekkep-2/10 dark:text-ada-kum dark:bg-ada-kum/10' },
  { kok: /sag tik|menu/, Simge: MousePointerClick, renk: 'text-ada-mercan bg-ada-mercan/15' },
  { kok: /\b3b\b|\b3d\b|cisim/, Simge: Box, renk: 'text-ada-lavanta bg-ada-lavanta/15' },
  { kok: /gorunum|ayar/, Simge: Settings2, renk: 'text-ada-vurgu bg-ada-vurgu/10' },
  { kok: /cizim|duzenle|sekil|geometri/, Simge: MousePointer2, renk: 'text-ada-deniz bg-ada-deniz/10 dark:text-ada-vurgu dark:bg-ada-vurgu/15' },
];

export function KonuSimgesi({ konu, boyut = 'orta' }: { konu: YardimKonusu; boyut?: 'kucuk' | 'orta' | 'buyuk' }) {
  const kutu = boyut === 'buyuk' ? 'h-11 w-11 rounded-2xl' : boyut === 'orta' ? 'h-8 w-8 rounded-xl' : 'h-7 w-7 rounded-lg';
  const simge = boyut === 'buyuk' ? 'h-6 w-6' : boyut === 'orta' ? 'h-[18px] w-[18px]' : 'h-4 w-4';
  const panel = panelSimgesi(konu);
  if (panel) {
    return (
      <span aria-hidden="true" className={`grid shrink-0 place-items-center ${kutu} ${panel.zemin} ${panel.renk}`}>
        <span className={`grid place-items-center ${simge} [&>svg]:h-full [&>svg]:w-full`}>{panel.simge}</span>
      </span>
    );
  }
  const k = katla(konu.kategori);
  const secim = KATEGORI_SIMGELERI.find((s) => s.kok.test(k));
  const Simge = secim?.Simge ?? BookOpen;
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center ${kutu} ${secim?.renk ?? 'text-ada-deniz bg-ada-deniz/10'}`}>
      <Simge className={simge} />
    </span>
  );
}
