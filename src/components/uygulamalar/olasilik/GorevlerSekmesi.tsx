'use client';

/**
 * 7. sınıfın «Görevler» sekmesi (Atölye raporu No 11): eşit olasılıklı olay (MAT.7.7.2) ve ayrık olay (MAT.7.7.3) görevleri.
 * İçerik ve yanıtlar yediGorevleri.ts'te; durum laboratuvarda tutulur (sekme değişince kaybolmaz).
 */
import React from 'react';
import { YuvaliSiniflama } from './YuvaliSiniflama';
import { BOS_SINIFLAMA, kartiSec, siniflamaBitti, yuvayaKoy, type SiniflamaDurumu } from './siniflama';
import { AYRIK_KARTLARI, AYRIK_YUVALARI, ESIT_GOREVI, ayrikDonutu, esitDonutu } from './yediGorevleri';

export interface YediGorevDurumu {
  esit: 'evet' | 'hayir' | null;
  ayrik: SiniflamaDurumu;
}

export const BOS_YEDI_GOREVLERI: YediGorevDurumu = { esit: null, ayrik: BOS_SINIFLAMA };

const kartSinifi = 'flex min-w-0 flex-col gap-3 rounded-[var(--radius)] border border-border bg-card p-4 shadow-[0_18px_40px_-18px_rgba(6,40,45,.35)]';
const odak = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';

function Baslik({ children }: { children: React.ReactNode }) {
  return <h3 className="text-[13px] font-bold uppercase tracking-wide text-muted-foreground">{children}</h3>;
}

export function GorevlerSekmesi({ durum, onDurum }: { durum: YediGorevDurumu; onDurum: (guncelle: (d: YediGorevDurumu) => YediGorevDurumu) => void }) {
  const dn = durum.esit ? esitDonutu(durum.esit) : null;
  return (
    <div className="mx-auto flex w-full max-w-[880px] flex-col gap-3" data-yedi-gorevleri>
      <section className={kartSinifi} aria-label="Birinci görev" data-gorev-karti="esit">
        <Baslik>1. görev · sayı küpü</Baslik>
        <p className="text-lg font-bold leading-snug text-foreground">{ESIT_GOREVI.soru}</p>
        <div className="flex gap-2" role="group" aria-label="Yanıtın">
          {(['evet', 'hayir'] as const).map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => onDurum((d) => ({ ...d, esit: y }))}
              aria-pressed={durum.esit === y}
              className={`min-h-[44px] min-w-[88px] rounded-[calc(var(--radius)-4px)] border-2 px-4 text-base font-bold transition-colors ${odak} ${
                durum.esit === y ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:bg-muted'
              }`}
              data-esit-yanit={y}
            >
              {y === 'evet' ? 'Evet' : 'Hayır'}
            </button>
          ))}
        </div>
        <p className="min-h-[1.5rem] text-sm font-semibold text-foreground" role="status" aria-live="polite" data-esit-donut={dn ? (dn.dogru ? 'dogru' : 'yanlis') : 'yok'}>
          {dn?.metin}
        </p>
      </section>
      <section className={kartSinifi} aria-label="İkinci görev" data-gorev-karti="ayrik">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Baslik>2. görev · sayı küpü</Baslik>
          {siniflamaBitti(durum.ayrik, AYRIK_KARTLARI.length) && (
            <button
              type="button"
              onClick={() => onDurum((d) => ({ ...d, ayrik: BOS_SINIFLAMA }))}
              className={`min-h-[44px] rounded-[calc(var(--radius)-4px)] border border-border bg-card px-3 text-sm font-bold text-foreground hover:bg-muted ${odak}`}
            >
              Baştan başla
            </button>
          )}
        </div>
        <p className="text-lg font-bold leading-snug text-foreground">Hangi olaylar ayrık? Kartları yuvalarına yerleştir.</p>
        <YuvaliSiniflama
          etiket="Ayrık olaylar"
          yuvalar={AYRIK_YUVALARI}
          kartlar={AYRIK_KARTLARI}
          durum={durum.ayrik}
          onSec={(k) => onDurum((d) => ({ ...d, ayrik: kartiSec(d.ayrik, k) }))}
          onKoy={(k, y) => onDurum((d) => ({ ...d, ayrik: yuvayaKoy(d.ayrik, k ?? d.ayrik.secili, y, ayrikDonutu) }))}
        />
      </section>
    </div>
  );
}
