'use client';

/**
 * Sayfa görünümünün yazı araçları (kurallar: yaziAraclari.ts) ve A4 sayfa düğmesinin simgesi. Tek satır çubuk:
 *
 *   [Yazı ekle] | − [12] + | K T A | sol orta sağ | renk
 *
 * Sığmayınca yana kayar; düğmeler 40 px'tir (çubukla 44).
 */
import React, { useEffect, useRef, useState } from 'react';
import { AlignCenter, AlignLeft, AlignRight, Check, ChevronDown, Minus, Plus, Type } from 'lucide-react';
import type { YaziHizasi } from '@/types/math';
import { PUNTOLAR, YAZI_RENKLERI, komsuPunto, type YaziBicimi } from './yaziAraclari';

/** A4 kâğıt biçiminde simge: köşesi kıvrık dikey sayfa */
export function A4Simgesi({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 2h10.5l4.5 4.5V22h-15z" />
      <path d="M15 2v4.5h4.5" />
      <text x={12} y={17.6} textAnchor="middle" fontSize={9} fontWeight={800} fill="currentColor" stroke="none" className="font-sans">A4</text>
    </svg>
  );
}

const DUGME = 'grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 disabled:cursor-not-allowed';
const DUGME_RENGI = (etkin: boolean) => (etkin ? 'bg-primary/15 text-primary' : 'text-foreground hover:bg-muted');

const HIZALAR: readonly { hiza: YaziHizasi; ad: string; Simge: typeof AlignLeft }[] = [
  { hiza: 'sol', ad: 'Sola hizala', Simge: AlignLeft },
  { hiza: 'orta', ad: 'Ortala', Simge: AlignCenter },
  { hiza: 'sag', ad: 'Sağa hizala', Simge: AlignRight },
];

const BICIMLER: readonly { alan: 'kalin' | 'egik' | 'altiCizili'; ad: string; harf: string; sinif: string }[] = [
  { alan: 'kalin', ad: 'Kalın', harf: 'K', sinif: 'font-black' },
  { alan: 'egik', ad: 'Eğik (italik)', harf: 'T', sinif: 'font-semibold italic font-serif' },
  { alan: 'altiCizili', ad: 'Altı çizili', harf: 'A', sinif: 'font-semibold underline underline-offset-2' },
];

const Ayirici = () => <span className="mx-0.5 h-6 w-px shrink-0 bg-border" aria-hidden="true" />;

export interface YaziAraclariProps {
  bicim: YaziBicimi;
  onBicim: (yama: Partial<YaziBicimi>) => void;
  /** Renk kutusunda sürüklerken (geçmişe yazılmadan) ve bırakınca */
  onRenkCanli: (renk: string) => void;
  onRenkBitti: () => void;
  /** Yazı ekle aracı etkin mi */
  yaziAraciEtkin: boolean;
  onYaziAraci: () => void;
}

export function YaziAraclari({ bicim, onBicim, onRenkCanli, onRenkBitti, yaziAraciEtkin, onYaziAraci }: YaziAraclariProps) {
  const [renkAcik, setRenkAcik] = useState(false);
  const kokRef = useRef<HTMLDivElement>(null);
  const renkDugmesiRef = useRef<HTMLButtonElement>(null);
  /** Renk kutusunun çubuğa göre sağ payı (çubuk yana kayabildiği için düğmeden ölçülür) */
  const [renkSag, setRenkSag] = useState(0);

  // Renk listesi dışarı basınca ve Esc ile kapanır
  useEffect(() => {
    if (!renkAcik) return;
    const basis = (e: PointerEvent) => { if (!kokRef.current?.contains(e.target as Node)) setRenkAcik(false); };
    const tus = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      setRenkAcik(false);
      renkDugmesiRef.current?.focus();
    };
    window.addEventListener('pointerdown', basis, true);
    window.addEventListener('keydown', tus, true);
    return () => {
      window.removeEventListener('pointerdown', basis, true);
      window.removeEventListener('keydown', tus, true);
    };
  }, [renkAcik]);

  const renkListesiniAc = () => {
    const kok = kokRef.current?.getBoundingClientRect(), dugme = renkDugmesiRef.current?.getBoundingClientRect();
    if (kok && dugme) setRenkSag(Math.max(0, kok.right - dugme.right));
    setRenkAcik((a) => !a);
  };

  const puntolar = PUNTOLAR.includes(bicim.punto) ? PUNTOLAR : [...PUNTOLAR, bicim.punto].sort((a, b) => a - b);
  const paletteVar = YAZI_RENKLERI.some((r) => r.text === bicim.renk.toLowerCase());

  return (
    <div ref={kokRef} className="relative min-w-0 max-w-full pointer-events-auto" data-yazi-araclari="">
      <div
        role="toolbar"
        aria-label="Yazı araçları"
        className="flex items-center gap-0.5 overflow-x-auto rounded-2xl border border-border bg-card/95 p-0.5 text-card-foreground shadow-md backdrop-blur-md [scrollbar-width:none]"
      >
        <button type="button" onClick={onYaziAraci} aria-pressed={yaziAraciEtkin} aria-label="Yazı ekle" title="Yazı ekle: sayfada istediğiniz yere dokunun"
          className={`${DUGME} ${yaziAraciEtkin ? 'bg-primary text-primary-foreground' : DUGME_RENGI(false)}`}>
          <Type className="h-5 w-5" aria-hidden="true" />
        </button>
        <Ayirici />
        <button type="button" onClick={() => onBicim({ punto: komsuPunto(bicim.punto, -1) })} disabled={bicim.punto <= PUNTOLAR[0]} aria-label="Yazıyı küçült" title="Yazıyı küçült" className={`${DUGME} ${DUGME_RENGI(false)}`}>
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <select
          value={bicim.punto}
          onChange={(e) => onBicim({ punto: Number(e.target.value) })}
          aria-label="Yazı boyu (punto)"
          title="Yazı boyu (punto)"
          className="h-10 shrink-0 cursor-pointer rounded-xl border border-border bg-background px-1.5 text-center text-sm font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {puntolar.map((p) => (
            <option key={p} value={p}>{p.toLocaleString('tr-TR')}</option>
          ))}
        </select>
        <button type="button" onClick={() => onBicim({ punto: komsuPunto(bicim.punto, 1) })} disabled={bicim.punto >= PUNTOLAR[PUNTOLAR.length - 1]} aria-label="Yazıyı büyüt" title="Yazıyı büyüt" className={`${DUGME} ${DUGME_RENGI(false)}`}>
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
        <Ayirici />
        {BICIMLER.map(({ alan, ad, harf, sinif }) => (
          <button key={alan} type="button" onClick={() => onBicim({ [alan]: !bicim[alan] })} aria-pressed={bicim[alan]} aria-label={ad} title={ad} className={`${DUGME} ${DUGME_RENGI(bicim[alan])}`}>
            <span className={`text-[17px] leading-none ${sinif}`} aria-hidden="true">{harf}</span>
          </button>
        ))}
        <Ayirici />
        {HIZALAR.map(({ hiza, ad, Simge }) => (
          <button key={hiza} type="button" onClick={() => onBicim({ hiza })} aria-pressed={bicim.hiza === hiza} aria-label={ad} title={ad} className={`${DUGME} ${DUGME_RENGI(bicim.hiza === hiza)}`}>
            <Simge className="h-5 w-5" aria-hidden="true" />
          </button>
        ))}
        <Ayirici />
        <button ref={renkDugmesiRef} type="button" onClick={renkListesiniAc} aria-expanded={renkAcik} aria-label="Yazı rengi" title="Yazı rengi" className={`${DUGME} ${DUGME_RENGI(renkAcik)} !w-12 !flex items-center justify-center gap-0.5`}>
          <span className="h-5 w-5 rounded-full border border-foreground/20" style={{ backgroundColor: bicim.renk }} aria-hidden="true" />
          <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
        </button>
      </div>

      {renkAcik && (
        <div role="group" aria-label="Yazı renkleri" className="absolute top-full z-10 mt-1.5 flex max-w-full flex-wrap gap-1 rounded-2xl border border-border bg-popover p-1.5 shadow-xl" style={{ right: renkSag }}>
          {YAZI_RENKLERI.map((r) => {
            const secili = r.text === bicim.renk.toLowerCase();
            return (
              <button key={r.id} type="button" aria-pressed={secili} aria-label={`Renk: ${r.name}`} title={r.name}
                onClick={() => { onBicim({ renk: r.text }); setRenkAcik(false); }}
                className="grid h-10 w-10 place-items-center rounded-xl hover:bg-muted cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="grid h-7 w-7 place-items-center rounded-full border border-foreground/10" style={{ backgroundColor: r.text }}>
                  {secili && <Check className="h-4 w-4 text-primary-foreground" aria-hidden="true" />}
                </span>
              </button>
            );
          })}
          <label title="Başka renk" className="relative grid h-10 w-10 cursor-pointer place-items-center rounded-xl hover:bg-muted focus-within:ring-2 focus-within:ring-ring">
            <span className={`grid h-7 w-7 place-items-center rounded-full border ${paletteVar ? 'border-dashed border-border text-muted-foreground' : 'border-primary text-primary-foreground'}`} style={paletteVar ? undefined : { backgroundColor: bicim.renk }}>
              {paletteVar ? <Plus className="h-4 w-4" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
            </span>
            <input
              type="color"
              aria-label="Başka renk seç"
              value={/^#[0-9a-f]{6}$/i.test(bicim.renk) ? bicim.renk : '#0f172a'}
              onChange={(e) => onRenkCanli(e.target.value)}
              onBlur={onRenkBitti}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>
        </div>
      )}
    </div>
  );
}
