import React from 'react';

/** Sayfa görünümü (A4) düğmesinin simgesi: köşesi kıvrık kâğıt */
export function A4Simgesi({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 2h10.5l4.5 4.5V22h-15z" />
      <path d="M15 2v4.5h4.5" />
      <text x={12} y={17.6} textAnchor="middle" fontSize={9} fontWeight={800} fill="currentColor" stroke="none" className="font-sans">A4</text>
    </svg>
  );
}
