'use client';

import React from 'react';
import { X } from 'lucide-react';

export interface AnalizSatiri {
  anahtar: string;
  baslik: string;
  metin: string;
}

interface FonksiyonAnalizKartiProps {
  /** Kartın başlığı: fonksiyonun okunur yazımı ("f(x) = x² − 4") */
  baslik: string;
  /** Erişilebilir ad için fonksiyonun adı ("f") */
  ad: string;
  /** Grafiğin rengi: başlığın solundaki renk çizgisi grafiği kartla eşler */
  renk: string;
  satirlar: readonly AnalizSatiri[];
  onKapat: () => void;
}

/**
 * Küme simgeleri (ℝ, ℤ) arayüz yazı tipinde yok; tarayıcının yedek yazı tipinden ince ve küçük çiziliyordu. Matematik
 * yazı tipiyle ve biraz kalın çizilirler.
 */
function kumeSimgeleri(metin: string): React.ReactNode {
  const parcalar = metin.split(/([ℝℤℕℚ])/u);
  if (parcalar.length === 1) return metin;
  return parcalar.map((p, i) =>
    /^[ℝℤℕℚ]$/u.test(p) ? (
      <span key={i} className="font-semibold text-[1.08em]" style={{ fontFamily: '"Cambria Math", "Times New Roman", serif' }}>
        {p}
      </span>
    ) : (
      p
    ),
  );
}

/**
 * Fonksiyonun NİTEL ÖZELLİKLERİ kartı (TEGM geri bildirimi, Kasım 2026): tanım ve görüntü kümesi, artan / azalan ve
 * pozitif / negatif olduğu aralıklar, en büyük / en küçük değerler, sıfırlar, birebirlik, örtenlik, teklik / çiftlik,
 * periyot. Fonksiyona sağ tıklayıp "Nitel özellikleri göster" ile açılır, × ile kapanır; kaydırıcı oynadıkça yenilenir.
 * Tek kart yere göre kısalır, satırları kendi içinde kayar; çok kartta sütun kayar.
 * Satırlar math/fonksiyonAnalizi.ts analizSatirlari'ndan gelir. Opak bg-popover: koyu temada da okunur.
 */
export function FonksiyonAnalizKarti({ baslik, ad, renk, satirlar, onKapat }: FonksiyonAnalizKartiProps) {
  return (
    <section
      role="region"
      aria-label={`${ad} fonksiyonunun nitel özellikleri`}
      data-fonksiyon-analizi={ad}
      className="pointer-events-auto flex w-[19rem] flex-col only:min-h-0 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-popover text-popover-foreground shadow-lg"
    >
      <header className="flex shrink-0 items-start gap-2 border-b border-border px-3 py-2">
        <span aria-hidden="true" className="mt-1 h-3 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: renk }} />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Nitel özellikler</p>
          <p className="truncate yazim-payi text-sm font-bold" title={baslik}>
            {baslik}
          </p>
        </div>
        <button
          type="button"
          onClick={onKapat}
          aria-label="Nitel özellikleri kapat"
          title="Kapat"
          className="-mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </header>
      <dl className="min-h-0 max-h-[min(26rem,55vh)] space-y-1.5 overflow-y-auto px-3 py-2 text-[13px] leading-snug">
        {satirlar.map((s) => (
          <div key={s.anahtar} data-analiz-satiri={s.anahtar}>
            <dt className="text-[11px] font-medium text-muted-foreground">{s.baslik}</dt>
            <dd className="break-words font-medium">{kumeSimgeleri(s.metin)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
