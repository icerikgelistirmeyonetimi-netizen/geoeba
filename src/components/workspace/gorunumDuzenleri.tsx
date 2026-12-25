'use client';

/**
 * Çalışma alanı yerleşimlerinin (görünüm düzenlerinin) TEK listesi. Menü çubuğundaki Görünüm menüsü ile 2B ve 3B
 * araç panellerinin Görünümler sekmesi buradan üretilir: adlar, sıra ve sayı her yerde aynıdır (alan uzmanı,
 * atölye inceleme 4. tur: menüde 5 yerleşim, panelde 7 yerleşim vardı; "Hesap / 3 Sütun" panelde "Üçü Bir Arada"
 * diye geçiyordu).
 *
 * "Cebir" yalnız cebir panelini tam alanda açar (algebra_only). Üç bölmeli görünüm yalnız "2D + 3D + Cebir"dir
 * (three_col); eski kayıtlardaki üç bölmeli 'default' düzeni de ona çevrilir (eskiDuzeniCevir).
 */
import React, { useState } from 'react';
import { Box, Calculator, Check, Columns2, Columns3, LayoutGrid, PanelLeft, PanelRight, PanelTop, Square, type LucideIcon } from 'lucide-react';
import type { LayoutMode } from '@/types/workspace';
import { useIlkokulKipi } from '@/hooks/useKademeDuzeyi';
import { ARAC_CUBUGU_SECENEKLERI, aracCubuguKonumu, useAracCubuguTercihi, type AracCubuguKonumu } from './aracCubuguKonumu';

/** "Araç çubuğu: Solda / Üstte" seçeneklerinin simgeleri (Görünüm menüsü de bunları kullanır) */
export const ARAC_CUBUGU_SIMGELERI: Record<AracCubuguKonumu, LucideIcon> = { sol: PanelLeft, ust: PanelTop };

/**
 * Görünümler sekmesindeki "Araç çubuğu" seçimi (yalnız 2B panelde; aracCubuguKonumu.ts). Seçim yapılmamışsa etkin yer
 * kuraldan gelir ve altta kısa bir not bunu söyler.
 */
export function AracCubuguSecimi({ layoutMode }: { layoutMode: LayoutMode }) {
  const [secim, setSecim] = useAracCubuguTercihi();
  const etkin = aracCubuguKonumu(secim, eskiDuzeniCevir(layoutMode));
  const ilkokul = useIlkokulKipi();
  return (
    <div className="pt-3 mt-1 border-t border-border/60" data-arac-cubugu-secimi>
      <div id="arac-cubugu-secimi-basligi" className="px-0.5 pb-2 text-[12px] font-bold text-foreground">
        Araç çubuğu
      </div>
      <div
        role="radiogroup"
        aria-labelledby="arac-cubugu-secimi-basligi"
        className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-muted/50 border border-border/70"
      >
        {ARAC_CUBUGU_SECENEKLERI.map(({ konum, ad, aciklama }) => {
          const Simge = ARAC_CUBUGU_SIMGELERI[konum];
          const secili = etkin === konum;
          return (
            <button
              key={konum}
              type="button"
              role="radio"
              aria-checked={secili}
              title={aciklama}
              data-arac-cubugu-konumu={konum}
              onClick={() => setSecim(konum)}
              className={`min-h-[44px] px-2 rounded-xl flex items-center justify-center gap-2 text-[13px] font-bold transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                secili ? 'bg-card text-foreground shadow-sm ring-1 ring-primary/40' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <Simge className={`w-4 h-4 shrink-0 ${secili ? 'text-primary' : ''}`} aria-hidden="true" />
              <span>{ad}</span>
            </button>
          );
        })}
      </div>
      {/* İlkokulda Cebir paneli yoktur: çubuk hep solda başlar, nota gerek kalmaz */}
      {secim === null && !ilkokul && (
        <p className="mt-1.5 px-0.5 text-[11px] leading-snug text-muted-foreground">
          Seçim yapılmadı: Cebir paneli açıkken üstte, diğer düzenlerde solda durur.
        </p>
      )}
    </div>
  );
}

export interface GorunumDuzeni {
  mode: LayoutMode;
  /** Menüde ve panelde görünen ad */
  ad: string;
  /** Üzerine gelince çıkan açıklama */
  aciklama: string;
  Simge: LucideIcon;
  /** Simge rengi (Tailwind sınıfı) */
  renk: string;
}

export const GORUNUM_DUZENLERI: readonly GorunumDuzeni[] = [
  { mode: '2d_only', ad: '2B Düzlem', aciklama: 'Yalnızca 2 boyutlu geometri çizim alanı', Simge: Square, renk: 'text-ada-deniz dark:text-ada-vurgu' },
  { mode: '3d_only', ad: '3B Uzay', aciklama: 'Yalnızca 3 boyutlu katı cisim ve uzay stüdyosu', Simge: Box, renk: 'text-ada-lavanta' },
  { mode: '2d_3d', ad: '2B + 3B', aciklama: 'Sol tarafta 2B çizim, sağ tarafta 3B uzay yan yana', Simge: Columns2, renk: 'text-ada-vurgu' },
  { mode: 'algebra_only', ad: 'Cebir', aciklama: 'Yalnızca cebir paneli: ifadeler, fonksiyonlar ve nesne listesi tam alanda', Simge: Calculator, renk: 'text-ada-deniz-koyu dark:text-ada-vurgu' },
  { mode: 'algebra_2d', ad: '2B + Cebir', aciklama: '2B geometri düzlemi ile cebir giriş paneli', Simge: PanelLeft, renk: 'text-ada-altin dark:text-ada-fener' },
  { mode: 'algebra_3d', ad: '3B + Cebir', aciklama: '3B uzay stüdyosu ile cebir giriş paneli', Simge: PanelRight, renk: 'text-ada-mercan' },
  { mode: 'three_col', ad: '2B + 3B + Cebir', aciklama: 'Cebir listesi, 2B geometri ve 3B uzay üç sütun hâlinde', Simge: Columns3, renk: 'text-ada-murekkep-2 dark:text-ada-kum' },
];

export const kademeyeUygunGorunumler = (ilkokul: boolean) => GORUNUM_DUZENLERI.filter((d) => !ilkokul || ['2d_only', '3d_only', '2d_3d'].includes(d.mode));

/** Eski kayıtlardaki üç bölmeli 'default' düzeni bugünkü üç bölmeli düzene ("2D + 3D + Cebir") çevrilir. */
export function eskiDuzeniCevir(mode: LayoutMode): LayoutMode {
  return mode === 'default' ? 'three_col' : mode;
}

/**
 * Görünümler sekmesi (2B ve 3B araç paneli aynı bileşeni kullanır): başlık, açıklama satırı ve yerleşim kartları
 * her iki panelde aynı yerde durur; 2B ile 3B arasında geçişte liste kaymaz.
 */
export function GorunumDuzeniPaneli({
  layoutMode,
  onLayoutModeChange,
  aracCubuguSecimi = false,
}: {
  layoutMode: LayoutMode;
  onLayoutModeChange?: (mode: LayoutMode) => void;
  /** Listenin altında "Araç çubuğu: Solda / Üstte" seçimi (yalnız 2B araç paneli; 3B paneli hep soldadır) */
  aracCubuguSecimi?: boolean;
}) {
  const [ipucu, setIpucu] = useState<{ text: string; x: number; y: number } | null>(null);
  const etkin = eskiDuzeniCevir(layoutMode);
  const ilkokul = useIlkokulKipi();

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-card" data-gorunum-paneli>
      <div className="p-3.5 border-b border-border/80 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <LayoutGrid className="w-4 h-4 text-primary" aria-hidden="true" />
          <h3 className="text-sm font-bold text-foreground tracking-tight">Görünümler</h3>
        </div>
      </div>

      <div className="p-3 border-b border-border/50 bg-muted/20 text-[11px] text-muted-foreground leading-normal shrink-0">
        Çalışma alanınızı tek ekranda veya çoklu pencerelerle görüntülemek için bir düzen seçin:
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 scrollbar-thin">
        {kademeyeUygunGorunumler(ilkokul).map((duzen) => {
          const secili = etkin === duzen.mode;
          const { Simge } = duzen;
          return (
            <button
              key={duzen.mode}
              type="button"
              onClick={() => onLayoutModeChange?.(duzen.mode)}
              title={duzen.aciklama}
              aria-label={duzen.ad}
              aria-pressed={secili}
              data-gorunum-duzeni={duzen.mode}
              onMouseEnter={(e) => setIpucu({ text: duzen.aciklama, x: e.clientX + 14, y: e.clientY + 10 })}
              onMouseMove={(e) => setIpucu({ text: duzen.aciklama, x: e.clientX + 14, y: e.clientY + 10 })}
              onMouseLeave={() => setIpucu(null)}
              className={`w-full min-h-[48px] p-2.5 rounded-2xl border text-left transition-all cursor-pointer select-none relative group ${
                secili
                  ? 'bg-primary/10 border-primary/50 shadow-sm ring-1 ring-primary/30'
                  : 'bg-muted/30 border-border/70 hover:bg-muted/60 hover:border-primary/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-xl shrink-0 transition-transform ${
                    secili ? 'bg-primary border border-primary text-primary-foreground shadow-xs [&>svg]:!text-primary-foreground' : 'bg-background border border-border group-hover:scale-105'
                  }`}
                >
                  <Simge className={`w-5 h-5 ${duzen.renk}`} aria-hidden="true" />
                </div>
                <span className="flex-1 min-w-0 font-bold text-[13px] text-foreground">{duzen.ad}</span>
                {secili && <Check className="w-4 h-4 shrink-0 text-primary" aria-hidden="true" />}
              </div>
            </button>
          );
        })}
        {aracCubuguSecimi && <AracCubuguSecimi layoutMode={layoutMode} />}
      </div>

      {/* Fareyle üzerine gelince çıkan açıklama (dokunmatik tahtada title / aria-label yeter) */}
      {ipucu && (
        <div
          style={{ left: ipucu.x, top: ipucu.y }}
          className="fixed z-[1000] pointer-events-none px-3 py-1.5 rounded-xl bg-ada-murekkep/95 text-ada-fildisi dark:bg-ada-fildisi/95 dark:text-ada-murekkep text-[13px] font-medium shadow-2xl border border-border/50 backdrop-blur-md max-w-xs animate-in fade-in-0 zoom-in-95 duration-100 select-none leading-tight"
        >
          {ipucu.text}
        </div>
      )}
    </div>
  );
}
