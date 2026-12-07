'use client';

/**
 * Araç satırından palete ekleme (paletler.ts). Alttaki palet paneli açıkken 2B ve 3B araç listelerindeki satırın "+"
 * düğmesi aracı palete ekler; araç paletteyse "✓" olur ve yeniden basınca çıkarır. Düğme düzenlemede hep görünür ("?" ve
 * kısayol harfinin yerinde), öteki zaman üzerine gelince ya da klavyeyle odaklanınca. Satır panele de sürüklenebilir (fare).
 */
import React, { useMemo } from 'react';
import { Check, Plus } from 'lucide-react';
import { PALET_SURUKLEME_TURU, palettekiniDegistir, seciliPalet, usePaletler, type Palet } from './paletler';

export interface AcikPalet extends Palet {
  duzenleme: boolean;
}

/** Panel açıkken seçili palet; panel kapalıyken ya da palet yokken null (satırlarda düğme çizilmez) */
export function useAcikPalet(): AcikPalet | null {
  const durum = usePaletler();
  return useMemo(() => {
    const palet = durum.acik ? seciliPalet(durum) : null;
    return palet && { ...palet, duzenleme: durum.duzenleme };
  }, [durum]);
}

/** Araç satırının sürükleme özellikleri: panel kapalıyken satır sürüklenmez */
export function paletSurukleme(palet: AcikPalet | null, anahtar: string): React.HTMLAttributes<HTMLElement> {
  if (!palet) return {};
  return {
    draggable: true,
    onDragStart: (olay) => {
      olay.dataTransfer.setData(PALET_SURUKLEME_TURU, anahtar);
      olay.dataTransfer.effectAllowed = 'copy';
    },
  };
}

export function PaleteEkleDugmesi({
  palet,
  anahtar,
  ad,
  className = '',
}: {
  palet: AcikPalet | null;
  anahtar: string;
  /** Aracın görünen adı */
  ad: string;
  className?: string;
}) {
  if (!palet) return null;
  const ekli = palet.araclar.includes(anahtar);
  return (
    <button
      type="button"
      data-palete-ekle={anahtar}
      aria-pressed={ekli}
      aria-label={ekli ? `${ad}: paletten çıkar` : `${ad}: palete ekle`}
      title={ekli ? `«${palet.ad}» paletinden çıkar` : `«${palet.ad}» paletine ekle`}
      onClick={(olay) => {
        olay.stopPropagation();
        palettekiniDegistir(anahtar);
      }}
      className={`${
        palet.duzenleme ? 'grid' : 'hidden group-hover/arac:grid group-focus-within/arac:grid'
      } h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        ekli ? 'text-primary bg-primary/10 hover:bg-primary/15' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
      } ${className}`}
    >
      {ekli ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
    </button>
  );
}
