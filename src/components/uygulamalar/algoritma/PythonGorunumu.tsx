'use client';

/**
 * Algoritma Laboratuvarı — Python görünümü (lise): sözde kodun salt okunur Python 3 karşılığı (python.ts).
 * Satırlar numaralıdır; çalışırken etkin bloğun satırı sözde koddaki gibi mercan zeminle vurgulanır.
 * Sözcükler sade bir renk düzeniyle ayrılır: anahtar sözcük çivit, yerleşik işlev deniz mavisi, metin yeşil,
 * sayı mürekkep, yorum soluk.
 */
import React, { useEffect, useMemo, useRef } from 'react';
import type { Program } from './program';
import type { DunyaTanimi } from './dunya';
import { pythonSatirlari } from './python';
import type { AktifDurum } from './BlokDuzenleyici';

const ANAHTAR = new Set(['for', 'in', 'if', 'else', 'while', 'not', 'and', 'or', 'def', 'pass', 'return']);
const YERLESIK = new Set(['range', 'print', 'len', 'all', 'any']);

function renklendir(metin: string): React.ReactNode[] {
  if (metin.startsWith('#')) return [<span key="y" className="italic text-muted-foreground">{metin}</span>];
  const parcalar = metin.split(/("[^"]*"|[A-Za-zÇĞİÖŞÜçğıöşü_][A-Za-z0-9ÇĞİÖŞÜçğıöşü_]*|\d+(?:\.\d+)?)/);
  return parcalar.map((p, i) => {
    if (!p) return null;
    if (p.startsWith('"')) return <span key={i} className="text-[#2f7a3a] dark:text-[#9fd9a8]">{p}</span>;
    if (ANAHTAR.has(p)) return <span key={i} className="font-extrabold text-[#4a5290] dark:text-[#b9bff0]">{p}</span>;
    if (YERLESIK.has(p)) return <span key={i} className="text-[#1a5a66] dark:text-[#9fd3dc]">{p}</span>;
    if (/^\d/.test(p)) return <span key={i} className="text-ada-murekkep dark:text-[#f2ecdf]">{p}</span>;
    return <React.Fragment key={i}>{p}</React.Fragment>;
  });
}

export function PythonGorunumu({ program, dunya, aktif }: { program: Program; dunya: DunyaTanimi | null; aktif?: AktifDurum | null }) {
  const satirlar = useMemo(() => pythonSatirlari(program, dunya), [program, dunya]);
  const son = aktif?.yigin[aktif.yigin.length - 1] ?? null;
  const kapRef = useRef<HTMLDivElement>(null);
  // Etkin satır görünür kalsın
  useEffect(() => {
    if (!son) return;
    kapRef.current?.querySelector<HTMLElement>('[data-py-etkin="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [son]);
  // Aynı bloğun birden çok satırı varsa (if … else) yalnız ilki etkin satırdır
  let isaretli = false;
  return (
    <div ref={kapRef} className="min-h-0 flex-1 overflow-auto px-3 pb-4 pt-3" data-kod-aynasi="python" data-python>
      <p className="mb-2 text-[12px] font-semibold text-muted-foreground">Sözde kodun Python karşılığı. Kodu değiştirmek için Sözde kod sekmesine geç.</p>
      <pre className="rounded-[12px] border border-border bg-background/70 py-2 font-mono text-[13.5px] leading-[1.65] text-foreground">
        {satirlar.map((s, i) => {
          const etkin = !isaretli && !!son && s.blokId === son;
          if (etkin) isaretli = true;
          const yiginda = !!s.blokId && !!aktif?.yigin.includes(s.blokId);
          return (
            <div
              key={i}
              className={`flex ${etkin ? (aktif?.hata ? 'bg-[#d9534f]/15' : 'bg-ada-mercan/15') : yiginda ? 'bg-primary/[0.06]' : ''}`}
              style={{ boxShadow: etkin ? `inset 3px 0 0 ${aktif?.hata ? '#d9534f' : '#d9805f'}` : undefined }}
              data-py-etkin={etkin || undefined}
            >
              <span aria-hidden className="w-9 shrink-0 select-none pr-3 text-right text-[12px] tabular-nums text-muted-foreground">
                {i + 1}
              </span>
              <code className="whitespace-pre pr-3">
                {'    '.repeat(s.girinti)}
                {renklendir(s.metin)}
              </code>
            </div>
          );
        })}
      </pre>
    </div>
  );
}
