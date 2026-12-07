'use client';

/**
 * Formül dizgisinin (math/formulDizgisi.ts) SVG çizimi: tuvaldeki notlar ve not penceresinin önizlemesi aynı öğeleri
 * çizer. Genişlikler tarayıcıda gerçek yazı tipiyle ölçülür (canvas measureText; sonuçlar önbellekte); sunucuda ve
 * testte yaklaşık tablo kullanılır.
 */
import React from 'react';
import { notDizgisi, yaklasikOlcucu, type FormulOgesi, type NotBicimi, type NotDizgisi, type Olcucu } from '@/math/formulDizgisi';

let cizimBaglami: CanvasRenderingContext2D | null | undefined;
let yaziAilesi = '';
const olcuOnbellegi = new Map<string, number>();

/** Tarayıcıda gerçek yazı tipiyle genişlik; tarayıcı yoksa yaklaşık tablo */
export const tarayiciOlcucu: Olcucu = (s, boy, italik, kalin) => {
  if (typeof document === 'undefined') return yaklasikOlcucu(s, boy, italik, kalin);
  if (cizimBaglami === undefined) {
    cizimBaglami = document.createElement('canvas').getContext('2d');
    yaziAilesi = getComputedStyle(document.body).fontFamily || 'sans-serif';
  }
  if (!cizimBaglami) return yaklasikOlcucu(s, boy, italik, kalin);
  const anahtar = `${italik ? 'i' : ''}${kalin ? 'b' : ''}${boy}|${s}`;
  const onceki = olcuOnbellegi.get(anahtar);
  if (onceki !== undefined) return onceki;
  cizimBaglami.font = `${italik ? 'italic ' : ''}${kalin ? 700 : 500} ${boy}px ${yaziAilesi}`;
  const w = cizimBaglami.measureText(s).width + (italik ? boy * 0.04 : 0);
  if (olcuOnbellegi.size > 4000) olcuOnbellegi.clear();
  olcuOnbellegi.set(anahtar, w);
  return w;
};

/** Notun dizgisi tarayıcı ölçücüsüyle */
export const tuvalNotDizgisi = (metin: string, boy: number, enGenislik?: number, bicim?: NotBicimi): NotDizgisi => notDizgisi(metin, boy, tarayiciOlcucu, enGenislik, bicim);

/** Dizgi öğelerini (x, y) sol üst köşesine çizer */
export function FormulOgeleri({ ogeler, x, y, renk, sinif }: { ogeler: readonly FormulOgesi[]; x: number; y: number; renk: string; sinif?: string }) {
  return (
    <g transform={`translate(${x} ${y})`} className={sinif} data-formul="">
      {ogeler.map((o, i) => {
        switch (o.t) {
          case 'yazi':
            return (
              // Düz yazının baş ve sonundaki boşluklar korunur (SVG yazısı boşlukları varsayılan olarak siler: "2ve")
              <text key={i} x={o.x} y={o.y} fontSize={o.boy} fill={renk} fontStyle={o.italik ? 'italic' : undefined} fontWeight={o.kalin ? 700 : 500} textDecoration={o.altiCizili ? 'underline' : undefined} className="font-sans" xmlSpace="preserve" style={{ whiteSpace: 'pre' }}>
                {o.s}
              </text>
            );
          case 'cizgi':
            return <line key={i} x1={o.x1} y1={o.y1} x2={o.x2} y2={o.y2} stroke={renk} strokeWidth={o.k} strokeLinecap="round" />;
          case 'yol':
            return <path key={i} d={o.d} fill={o.dolu ? renk : 'none'} stroke={renk} strokeWidth={o.k} strokeLinecap="round" strokeLinejoin="round" />;
          case 'yer':
            return <rect key={i} x={o.x} y={o.y} width={o.w} height={o.h} rx={2} fill="none" stroke={renk} strokeOpacity={0.55} strokeWidth={1} strokeDasharray="2.5 2" />;
        }
      })}
    </g>
  );
}

/** Pencere önizlemesi ve palet düğmeleri için kendi boyutunda SVG */
export function FormulOnizleme({ metin, boy, renk, enAzGenislik = 0, dolgu = 6, etiket }: { metin: string; boy: number; renk: string; enAzGenislik?: number; dolgu?: number; etiket?: string }) {
  const d = tuvalNotDizgisi(metin, boy);
  const w = Math.max(enAzGenislik, d.w + dolgu * 2);
  const h = d.h + dolgu * 2;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={etiket} className="overflow-visible">
      <FormulOgeleri ogeler={d.ogeler} x={(w - d.w) / 2} y={dolgu} renk={renk} />
    </svg>
  );
}
