'use client';

/**
 * Not penceresinin düzenlenebilir önizlemesi (TEGM, Aralık 2026: "editörde önizlemedeki görünüm üzerinden de düzeltmeye
 * imkân tanısın"). Önizlemedeki her parça (pay, payda, üs, kök içi, boş kutu, düz yazı, bütün formül) tıklanabilir:
 * tıklanan parça vurgulanır, hemen altında küçük bir yazma alanı açılır ve yazıldıkça önizleme anında değişir. Parçalar
 * notun metnindeki [bas, son) aralıklarıdır (formulDizgisi.ts 'alan' öğeleri); kod alanı ile önizleme aynı metni düzenler.
 *
 * Klavye (yazma alanında): Tab sonraki kutu, Shift+Tab önceki kutu, Enter onayla, Esc bu parçadaki değişikliği geri al.
 */
import React, { useLayoutEffect, useRef } from 'react';
import type { FormulOgesi, Kaynak } from '@/math/formulDizgisi';
import { FormulOgeleri, tuvalNotDizgisi } from './FormulCizimi';

type Alan = Extract<FormulOgesi, { t: 'alan' }>;

const DOLGU = 6;

/** Tab sırası: önce kutular (pay, payda, üs…), soldan sağa; aynı yerde başlayanlarda küçük olan önce */
export function sekmeSirasi(alanlar: readonly Alan[]): Alan[] {
  const kutular = alanlar.filter((a) => a.tur === 'kutu');
  const essiz = new Map<string, Alan>();
  for (const a of kutular) if (!essiz.has(`${a.bas}:${a.son}`)) essiz.set(`${a.bas}:${a.son}`, a);
  return [...essiz.values()].sort((p, q) => p.bas - q.bas || p.son - q.son);
}

/** Tab ile gidilecek alan (yön +1 / −1); seçili alan listede yoksa yerine göre en yakını */
export function komsuAlan(alanlar: readonly Alan[], secili: Kaynak, yon: 1 | -1): Alan | null {
  const sira = sekmeSirasi(alanlar);
  if (!sira.length) return null;
  const i = sira.findIndex((a) => a.bas === secili.bas && a.son === secili.son);
  if (i >= 0) return sira[(i + yon + sira.length) % sira.length];
  const sonraki = yon > 0 ? sira.find((a) => a.bas > secili.bas) ?? sira[0] : [...sira].reverse().find((a) => a.bas < secili.bas) ?? sira[sira.length - 1];
  return sonraki;
}

export function NotOnizlemeDuzenleyici({
  metin,
  boy,
  renk,
  secili,
  onSec,
  onAlanDegisti,
  onVazgec,
  girdiRef,
}: {
  metin: string;
  boy: number;
  renk: string;
  secili: Kaynak | null;
  onSec: (alan: Kaynak | null) => void;
  /** Seçili alanın yeni içeriği (imleç bu içeriğin içinde nerede) */
  onAlanDegisti: (deger: string) => void;
  /** Esc: bu alana girildiğinden beri yapılan değişiklik geri alınır */
  onVazgec: () => void;
  girdiRef: React.RefObject<HTMLInputElement>;
}) {
  const dizgi = tuvalNotDizgisi(metin, boy);
  const alanlar = dizgi.ogeler.filter((o): o is Alan => o.t === 'alan');
  const seciliAlan = secili ? alanlar.find((a) => a.bas === secili.bas && a.son === secili.son) : undefined;
  // Seçili alan (yazarken yapı geçici olarak bozulsa da) son bilinen yerinde kalır
  const sonYer = useRef<Alan | null>(null);
  if (seciliAlan) sonYer.current = seciliAlan;
  const yer = secili ? seciliAlan ?? sonYer.current : null;

  const w = Math.max(dizgi.w + DOLGU * 2, 120);
  const h = dizgi.h + DOLGU * 2;

  // Yeni alan seçilince yazma alanına odaklan, imleç sona
  const oncekiSecim = useRef<string>('');
  useLayoutEffect(() => {
    const anahtar = secili ? `${secili.bas}` : '';
    if (!secili || anahtar === oncekiSecim.current) {
      oncekiSecim.current = anahtar;
      return;
    }
    oncekiSecim.current = anahtar;
    const g = girdiRef.current;
    if (g) {
      g.focus();
      const n = g.value.length;
      g.setSelectionRange(n, n);
    }
  }, [secili, girdiRef]);

  const tus = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Next.js'te React olayları belgede dinler; pencerenin (Modal) Esc / Tab dinleyicisi de belgede olduğu için yalnız
    // stopPropagation onu durdurmaz: Esc pencereyi kapatıyordu. Aynı düğümdeki sonraki dinleyiciler de durdurulur.
    const durdur = () => {
      e.preventDefault();
      e.stopPropagation();
      e.nativeEvent.stopImmediatePropagation();
    };
    if (e.key === 'Tab') {
      if (!secili) return;
      const k = komsuAlan(alanlar, secili, e.shiftKey ? -1 : 1);
      if (k) {
        durdur();
        onSec({ bas: k.bas, son: k.son });
      }
    } else if (e.key === 'Enter') {
      durdur();
      onSec(null);
    } else if (e.key === 'Escape') {
      durdur();
      onVazgec();
    }
  };

  const girdiGenisligi = yer ? Math.min(360, Math.max(84, yer.w + 36)) : 0;
  const girdiSolu = yer ? Math.max(0, Math.min(w - girdiGenisligi, DOLGU + yer.x + yer.w / 2 - girdiGenisligi / 2)) : 0;

  return (
    // Seçili parçanın yazma alanı önizlemenin altına taşar: kutu kırpmasın diye altta yer açılır
    <div className="relative inline-block min-w-full" style={{ paddingBottom: secili && yer ? Math.max(0, yer.y + yer.h + 44 - dizgi.h) : 0 }} data-duzenlenebilir-onizleme>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Notun önizlemesi" className="block overflow-visible" onMouseDown={(e) => { if (e.target === e.currentTarget) onSec(null); }}>
        <FormulOgeleri ogeler={dizgi.ogeler} x={DOLGU} y={DOLGU} renk={renk} />
        <g transform={`translate(${DOLGU} ${DOLGU})`}>
          {alanlar.map((a, i) => (
            <rect
              key={`${i}-${a.bas}-${a.son}`}
              x={a.x - 1.5}
              y={a.y - 1}
              width={a.w + 3}
              height={a.h + 2}
              rx={3}
              className="cursor-text fill-transparent hover:fill-primary/10 hover:stroke-primary/40"
              strokeWidth={1}
              data-alan={a.tur}
              data-alan-metni={metin.slice(a.bas, a.son)}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onSec({ bas: a.bas, son: a.son });
              }}
            >
              <title>{a.tur === 'metin' ? 'Yazıyı düzenle' : a.bas === a.son ? 'Boş kutuyu doldur' : 'Bu parçayı düzenle'}</title>
            </rect>
          ))}
          {yer && (
            <rect x={yer.x - 2} y={yer.y - 1.5} width={yer.w + 4} height={yer.h + 3} rx={3} className="fill-primary/10 stroke-primary pointer-events-none" strokeWidth={1.5} strokeDasharray="3 2" data-secili-alan />
          )}
        </g>
      </svg>
      {secili && yer && (
        <div className="absolute z-10" style={{ left: girdiSolu, top: DOLGU + yer.y + yer.h + 6, width: girdiGenisligi }}>
          <input
            ref={girdiRef}
            value={metin.slice(secili.bas, secili.son)}
            onChange={(e) => onAlanDegisti(e.target.value)}
            onKeyDown={tus}
            aria-label="Seçili parçayı düzenle (Tab sonraki kutu, Enter tamam, Esc vazgeç)"
            placeholder="yazın"
            spellCheck={false}
            className="w-full rounded-lg border border-primary bg-card px-2 py-1 text-sm font-mono text-foreground shadow-lg outline-none ring-2 ring-ring/25"
            data-alan-girdisi
          />
        </div>
      )}
    </div>
  );
}
