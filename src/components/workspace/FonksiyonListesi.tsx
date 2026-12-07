'use client';

import React, { useLayoutEffect, useRef } from 'react';
import type { FonksiyonAciklamasi } from './fonksiyonAciklamalari';

export interface KutuYeri { x: number; y: number; w: number; h: number }

interface FonksiyonListesiProps {
  aciklamalar: readonly FonksiyonAciklamasi[];
  /** Siyah–beyaz gösterimde tuval gibi renk örnekleri de renksizdir */
  renksiz?: boolean;
  /** Tuvalin boyu: değişince kutunun yeri yeniden ölçülür */
  tuvalGenisligi: number;
  tuvalYuksekligi: number;
  /** Kutunun tuvaldeki yeri: grafik etiketleri altında kalmasın diye tuvale bildirilir */
  onYer: (yer: KutuYeri | null) => void;
}

/** Bundan çok satırda liste kaydırılabilir olur; azında kutu tıklamayı geçirir, altındaki çizim kullanılabilir kalır. */
const KAYDIRMASIZ_SATIR = 6;

/** Sağ alttaki fonksiyon listesi: renk çizgisi + formül. Yakınlaştırma düğmelerinin üstünde, sağ kenarda durur. */
export function FonksiyonListesi({ aciklamalar, renksiz, tuvalGenisligi, tuvalYuksekligi, onYer }: FonksiyonListesiProps) {
  const kutuRef = useRef<HTMLUListElement>(null);
  const icerik = aciklamalar.map((a) => a.metin).join('\n');

  useLayoutEffect(() => {
    const kutu = kutuRef.current;
    if (!kutu) return;
    const bildir = () => onYer({ x: kutu.offsetLeft, y: kutu.offsetTop, w: kutu.offsetWidth, h: kutu.offsetHeight });
    bildir();
    const gozcu = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(bildir);
    gozcu?.observe(kutu);
    return () => gozcu?.disconnect();
  }, [icerik, tuvalGenisligi, tuvalYuksekligi, onYer]);
  useLayoutEffect(() => () => onYer(null), [onYer]);

  return (
    <ul
      ref={kutuRef}
      aria-label="Fonksiyon listesi"
      data-fonksiyon-listesi
      className={`absolute bottom-36 right-3 z-20 max-h-[45%] max-w-[min(18rem,calc(100%-1.5rem))] select-none space-y-1 overflow-y-auto rounded-xl border border-border bg-card/95 px-3 py-2 text-[13px] font-semibold leading-snug text-card-foreground shadow-sm basik:bottom-[4.75rem] basik:right-16 ${
        aciklamalar.length > KAYDIRMASIZ_SATIR ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {aciklamalar.map((a) => (
        <li key={a.id} data-fonksiyon-satiri={a.id} className="flex items-start gap-2">
          <span
            aria-hidden="true"
            className="mt-[0.5em] h-1 w-5 shrink-0 rounded-full"
            style={{ backgroundColor: a.renk, filter: renksiz ? 'grayscale(1)' : undefined }}
          />
          <span className="min-w-0 break-words">{a.metin}</span>
        </li>
      ))}
    </ul>
  );
}
