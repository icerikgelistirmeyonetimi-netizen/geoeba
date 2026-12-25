'use client';

/**
 * Veri ve Grafik — Keşif'in ilk adımında grafiğin yerinde duran alan: "Önce tahminini yaz.", tahmin kutusu ve
 * "Tahmin etmeden devam et". Tahmin yazılınca ya da geçilince grafik açılır; tahmin son adımda sonuçla karşılaştırılır.
 * Doğru / yanlış denmez; yalnız bu oturumda durur (kaydedilmez).
 */
import React, { useId, useState } from 'react';
import { DUGME, DUGME_BIRINCIL } from './ortak';

export interface TahminAlaniProps {
  /** Tahmin yazıldı (kırpılmış, boş değil) */
  onTahmin: (metin: string) => void;
  /** Tahmin etmeden grafiği aç */
  onGec: () => void;
}

/** Tahmin en çok bu kadar karakter (son adımda tek satırda okunur) */
const TAHMIN_EN_COK = 60;

export function TahminAlani({ onTahmin, onGec }: TahminAlaniProps) {
  const [metin, setMetin] = useState('');
  const kimlik = useId();
  const temiz = metin.trim();
  return (
    <div className="absolute inset-0 flex overflow-y-auto bg-card p-3" data-tahmin-alani="">
      <form
        className="m-auto flex w-full max-w-[420px] flex-col items-center gap-3 rounded-[var(--radius)] border border-dashed border-border bg-background px-4 py-4 basik:gap-2 basik:py-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (temiz) onTahmin(temiz);
        }}
      >
        <label htmlFor={`${kimlik}-tahmin`} className="text-center text-[17px] font-bold leading-6 text-foreground">
          Önce tahminini yaz.
        </label>
        <div className="flex w-full items-center gap-2">
          <input
            id={`${kimlik}-tahmin`}
            type="text"
            value={metin}
            maxLength={TAHMIN_EN_COK}
            autoComplete="off"
            placeholder="Tahminim"
            onChange={(e) => setMetin(e.target.value)}
            className="h-11 min-w-0 flex-1 rounded-[calc(var(--radius)-6px)] border border-border bg-card px-3 text-[15px] font-semibold text-foreground placeholder:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            data-tahmin-kutusu=""
          />
          <button type="submit" className={`${DUGME_BIRINCIL} shrink-0 disabled:pointer-events-none disabled:opacity-50`} disabled={!temiz} data-tahmin-gonder="">
            Grafiği aç
          </button>
        </div>
        <button type="button" className={DUGME} onClick={onGec} data-tahmin-gec="">
          Tahmin etmeden devam et
        </button>
      </form>
    </div>
  );
}
