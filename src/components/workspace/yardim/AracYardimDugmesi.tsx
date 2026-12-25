'use client';

/**
 * ARAÇ SATIRINDAKİ "?" DÜĞMESİ (kullanıcı, 2026-12-01: "soru işareti butonu ekranın sağ üst köşesinde değil, kısayol
 * harfi yazan yerin yanında yer almalıdır"). Araç panelindeki her satırda kısayol harfinin sağında durur: seçili
 * satırda hep, öteki satırlarda üzerine gelince ya da klavyeyle odaklanınca görünür (dokunmatikte seçili satırda).
 * Basınca aracın yardım paneli açılır (AracYardimi, ARAC_YARDIMI_AC_OLAYI); araç seçimini değiştirmez.
 * Aracın o kademede yardım konusu yoksa düğme çizilmez.
 */
import React from 'react';
import type { ToolMode } from '@/types/workspace';
import { useKademeDuzeyi } from '@/hooks/useKademeDuzeyi';
import { arac3BKonusu, aracKonusu, konuBasligi } from './yardimSecimi';
import { aracYardiminiAc } from './yardimOlaylari';
import { DOKUNMA_HALKASI } from '../dokunmaAlani';

interface AracYardimDugmesiProps {
  arac: string;
  boyut?: '2D' | '3D';
  /** Seçili satırda hep görünür */
  etkin: boolean;
  /** Satırın kapsayıcısında `group/arac` sınıfı olmalı (üzerine gelince görünmesi için) */
  className?: string;
}

export function AracYardimDugmesi({ arac, boyut = '2D', etkin, className = '' }: AracYardimDugmesiProps) {
  const [kademe] = useKademeDuzeyi();
  const konu = boyut === '3D' ? arac3BKonusu(arac, kademe) : aracKonusu(arac as ToolMode, kademe);
  if (!konu) return null;
  const baslik = konuBasligi(konu, kademe);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        aracYardiminiAc({ arac, boyut, tetikleyen: e.currentTarget });
      }}
      aria-label={`${baslik}: yardım`}
      aria-haspopup="dialog"
      title={`${baslik}: neler yapabilirsiniz?`}
      data-arac-yardim-dugmesi={arac}
      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border border-border/80 bg-card text-[12px] font-black leading-none text-ada-deniz shadow-xs transition-opacity hover:border-primary/50 hover:bg-primary/10 focus-visible:opacity-100 dark:text-ada-vurgu ${
        etkin ? `opacity-100 ${DOKUNMA_HALKASI}` : 'opacity-0 group-hover/arac:opacity-100 group-focus-within/arac:opacity-100'
      } ${className.includes('absolute') ? '' : 'relative'} ${className}`}
    >
      <span aria-hidden="true">?</span>
    </button>
  );
}
