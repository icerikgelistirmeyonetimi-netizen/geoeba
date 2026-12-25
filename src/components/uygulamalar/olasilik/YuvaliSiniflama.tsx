'use client';

/**
 * Kartları yuvalara yerleştirme panosu: ilkokulun «Günlük yaşam» bölümü ve 7. sınıfın ayrık olay görevi. Karta dokunulur,
 * sonra yuvaya dokunulur (klavyeyle de aynı); fareyle kart yuvaya sürüklenebilir. Durum siniflama.ts'te.
 */
import React from 'react';
import type { SiniflamaDurumu } from './siniflama';

export interface YuvaliSiniflamaProps {
  /** Panonun erişilebilir adı */
  etiket: string;
  yuvalar: readonly { id: string; ad: string; ipucu?: string }[];
  kartlar: readonly { id: string; metin: string }[];
  durum: SiniflamaDurumu;
  onSec: (kart: string) => void;
  /** kart null: seçili kart */
  onKoy: (kart: string | null, yuva: string) => void;
}

const odak = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';

export function YuvaliSiniflama({ etiket, yuvalar, kartlar, durum, onSec, onKoy }: YuvaliSiniflamaProps) {
  const bekleyen = kartlar.filter((k) => !durum.yerlesen[k.id]);
  return (
    <div className="flex flex-col gap-3" role="group" aria-label={etiket} data-siniflama>
      {bekleyen.length > 0 && (
        <ul className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))' }} aria-label="Yerleşecek kartlar">
          {bekleyen.map((k) => {
            const secili = durum.secili === k.id;
            return (
              <li key={k.id}>
                <button
                  type="button"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', k.id)}
                  onClick={() => onSec(k.id)}
                  aria-pressed={secili}
                  className={`min-h-[52px] w-full cursor-grab rounded-[calc(var(--radius)-4px)] border-2 px-3 py-2 text-left text-base font-semibold leading-snug transition-colors ${odak} ${
                    secili ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:bg-muted'
                  }`}
                  data-siniflama-kart={k.id}
                >
                  {k.metin}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${yuvalar.length}, minmax(0, 1fr))` }}>
        {yuvalar.map((y) => {
          const icindekiler = kartlar.filter((k) => durum.yerlesen[k.id] === y.id);
          const hazir = durum.secili !== null;
          return (
            <div
              key={y.id}
              className={`flex min-h-[148px] min-w-0 flex-col gap-2 rounded-[calc(var(--radius)-4px)] border-2 border-dashed p-2 transition-colors ${hazir ? 'border-primary bg-primary/5' : 'border-border bg-muted/40'}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const kart = e.dataTransfer.getData('text/plain');
                if (kartlar.some((k) => k.id === kart)) onKoy(kart, y.id);
              }}
              data-siniflama-yuva={y.id}
            >
              {/* aria-disabled: kart seçili değilken odak düğmede kalır */}
              <button
                type="button"
                onClick={() => onKoy(null, y.id)}
                aria-disabled={!hazir || undefined}
                aria-label={hazir ? `${y.ad}: seçili kartı buraya koy` : y.ad}
                className={`flex min-h-[52px] w-full flex-col items-center justify-center rounded-[calc(var(--radius)-4px)] px-1 py-1.5 text-center ${odak} ${hazir ? 'bg-card shadow-sm hover:bg-muted' : ''}`}
              >
                <span className="text-base font-bold text-foreground">{y.ad}</span>
                {y.ipucu && <span className="text-[13px] leading-tight text-muted-foreground">{y.ipucu}</span>}
              </button>
              {icindekiler.length > 0 && (
                <ul className="flex flex-col gap-1.5" aria-label={`${y.ad} yuvasındaki kartlar`}>
                  {icindekiler.map((k) => (
                    <li key={k.id} className="break-words rounded-[calc(var(--radius)-6px)] border border-border bg-card px-2 py-1.5 text-sm font-semibold leading-snug text-foreground" data-siniflama-yerlesen={k.id}>
                      {k.metin}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
      <p className="min-h-[1.5rem] text-sm font-semibold text-foreground" role="status" aria-live="polite" data-siniflama-donut={durum.donut ? (durum.donut.dogru ? 'dogru' : 'yanlis') : 'yok'}>
        {durum.donut?.metin ?? (durum.secili ? 'Şimdi bir yuva seç.' : bekleyen.length > 0 ? 'Bir kart seç, sonra yuvasına dokun.' : '')}
      </p>
    </div>
  );
}
