'use client';

/**
 * 8. sınıf, penaltı çarkı (Atölye raporu No 13): çarktaki değer sayılarak değil geçmiş atışlardan gelir. Öğrenci görev
 * cümlesinin altında hangi yaklaşımın uygun olduğunu seçer; her seçeneğin kendi dönütü vardır (sinifAyarlari.ts: CarkModeli).
 */
import React, { useState } from 'react';
import { YAKLASIM_ADLARI, type CarkModeli, type Yaklasim } from './sinifAyarlari';

export function YaklasimSorusu({ model, dugmeSinifi }: { model: CarkModeli; dugmeSinifi: string }) {
  const [secim, setSecim] = useState<Yaklasim | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border bg-card px-4 pb-2" data-yaklasim-sorusu>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Uygun yaklaşım">
        {(Object.keys(YAKLASIM_ADLARI) as Yaklasim[]).map((y) => (
          <button
            key={y}
            type="button"
            onClick={() => setSecim(y)}
            aria-pressed={secim === y}
            className={`${dugmeSinifi} border ${secim === y ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:bg-muted'}`}
            data-yaklasim={y}
          >
            {YAKLASIM_ADLARI[y]}
          </button>
        ))}
      </div>
      <p className="text-sm font-semibold text-foreground" role="status" aria-live="polite" data-yaklasim-donut={secim ? (secim === model.dogruYaklasim ? 'dogru' : 'yanlis') : 'yok'}>
        {secim && model.donutler[secim]}
      </p>
    </div>
  );
}
