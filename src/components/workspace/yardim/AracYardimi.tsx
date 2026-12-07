'use client';

/**
 * Araç yardımı (kullanıcı, Aralık 2026: "araç seçildiğinde yardım ikonu belirmeli ve neler yapabileceği görsel
 * desteklerle açılan panelle anlatılmalı"). "?" düğmesi araç panelindeki satırda, kısayol harfinin yanındadır
 * (AracYardimDugmesi; kullanıcı, 2026-12-01: "ekranın sağ üst köşesinde değil, kısayol harfinin yanında"); basınca
 * aracın bütün yardımı (adımlar, görseller, sağ tık menüsü, yazarak komut örnekleri, kısayol) tuvalin sağında açılan
 * panelde gösterilir. Panel açıkken araç değişirse içerik de değişir; Esc kapatır; "Keşfet'te aç" aynı konuyu
 * Keşfet penceresinde açar.
 *
 * Hangi aracın yardımı: etkin araç (Seç ve Taşı / El dışında); Fonksiyon ve Sürgü pencereyle açıldığı için
 * (etkin araç Seç'e döner) pencere açılınca onların yardımı gösterilir ve başka araç seçilene kadar kalır. Seç ve
 * Taşı yalnız panelden açıkça seçilince (ARAC_SECILDI_OLAYI) yardım düğmesi gösterir; varsayılan durumda düğme yoktur.
 */
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Compass, X } from 'lucide-react';
import type { ToolMode } from '@/types/workspace';
import { useWorkspace } from '@/state/WorkspaceContext';
import { useKademeDuzeyi } from '@/hooks/useKademeDuzeyi';
import { isAnyModalOpen } from '@/components/ui/modalState';
import { ARAC_SECILDI_OLAYI } from '../olcmeAraclari';
import { YARDIM_KONULARI } from './konular';
import type { YardimKonusu } from './yardimTurleri';
import { arac3BKonusu, etkinAracKonusu, gorunurKonular, konuBasligi, konuBul } from './yardimSecimi';
import { ARAC_YARDIMI_AC_OLAYI, kesfetiAc, komutuDene, panoyaYaz, type AracYardimIstegi } from './yardimOlaylari';
import { KonuSimgesi } from './KonuSimgesi';
import { YardimKonuGovdesi, type DenemeSonucu } from './YardimKonuGovdesi';
import { ornegiAdlandir } from '@/math/commands/ornekUyarlama';

/** Pencereyle açılan araçlar: etkin araç olmazlar, yardımları pencere açılınca gösterilir */
const PENCERE_ARACLARI: ReadonlySet<ToolMode> = new Set<ToolMode>(['function', 'slider']);
/** Bu genişlikten dar tuvalde panel neredeyse bütün tuvali kaplar */
const DAR_TUVAL = 640;

/** 3B araçlarda yardım düğmesi gösterilmeyen varsayılan gezinme araçları */
const VARSAYILAN_3B_ARACLARI: ReadonlySet<string> = new Set(['select_move', 'orbit', 'pan']);

interface AracYardimiProps {
  konular?: readonly YardimKonusu[];
  /** '3D': 3B tuvalde; konu `arac3B`nin konusu (yoksa Keşfet'in 3B konusu) */
  boyut?: '2D' | '3D';
  arac3B?: string;
}

export function AracYardimi({ konular = YARDIM_KONULARI, boyut = '2D', arac3B }: AracYardimiProps) {
  const { activeTool, isFunctionDialogOpen, isSliderDialogOpen, kaynakNesneler } = useWorkspace();
  // Komut örnekleri tuvale göre: tuvalde A varsa "A(2; 3) noktası oluştur" → "B(2; 3) noktası oluştur"
  const ornekUyarla = useCallback((ornek: string) => ornegiAdlandir(ornek, kaynakNesneler), [kaynakNesneler]);
  const [kademe] = useKademeDuzeyi();
  /** Yardımı gösterilecek 2B araç (null: düğme yok) */
  const [baglam, setBaglam] = useState<ToolMode | null>(null);
  const [acik, setAcik] = useState(false);
  /** Dar tuvalde panel, araç yönergesi çubuğunun ve yakınlaştırma düğmelerinin üstüne çıkar (yoksa alt kısmı örtülür) */
  const [darTuval, setDarTuval] = useState(false);
  /** Panelde son gösterilen konu: araç Seç'e dönünce panel boşalmasın */
  const [sonKonuId, setSonKonuId] = useState<string | null>(null);
  /** Paneli açan araç satırı düğmesi: kapanınca odak ona döner */
  const tetikleyenRef = useRef<HTMLElement | null>(null);
  /** 3B'de "?" ile istenen araç (etkin araçtan başka olabilir) */
  const [istenen3B, setIstenen3B] = useState<string | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const isaretRef = useRef<HTMLSpanElement>(null);
  const odakGeriDonsun = useRef(false);
  const baslikId = useId();

  // Etkin araç: Seç ve Taşı'ya dönüşte pencere araçlarının ve açıkça seçilmiş Seç'in yardımı kalır
  useEffect(() => {
    if (activeTool !== 'select') setBaglam(activeTool);
    else setBaglam((b) => (b && (PENCERE_ARACLARI.has(b) || b === 'select') ? b : null));
  }, [activeTool]);
  useEffect(() => {
    if (isFunctionDialogOpen) setBaglam('function');
  }, [isFunctionDialogOpen]);
  useEffect(() => {
    if (isSliderDialogOpen) setBaglam('slider');
  }, [isSliderDialogOpen]);
  useEffect(() => {
    const dinle = (olay: Event) => {
      if ((olay as CustomEvent<{ tool?: ToolMode }>).detail?.tool === 'select') setBaglam('select');
    };
    window.addEventListener(ARAC_SECILDI_OLAYI, dinle);
    return () => window.removeEventListener(ARAC_SECILDI_OLAYI, dinle);
  }, []);
  // Araç satırındaki "?" (AracYardimDugmesi): o aracın yardımını açar; 2B ve 3B örnekleri kendi boyutunu dinler
  useEffect(() => {
    const dinle = (olay: Event) => {
      const istek = (olay as CustomEvent<AracYardimIstegi>).detail;
      if (!istek || istek.boyut !== boyut) return;
      tetikleyenRef.current = istek.tetikleyen ?? null;
      if (boyut === '3D') setIstenen3B(istek.arac);
      else setBaglam(istek.arac as ToolMode);
      const tuval = isaretRef.current?.parentElement;
      setDarTuval((tuval?.clientWidth ?? Infinity) < DAR_TUVAL);
      setAcik(true);
    };
    window.addEventListener(ARAC_YARDIMI_AC_OLAYI, dinle);
    return () => window.removeEventListener(ARAC_YARDIMI_AC_OLAYI, dinle);
  }, [boyut]);
  // 3B'de etkin araç değişince "?" ile istenen araç bırakılır (panel etkin aracın yardımına döner)
  useEffect(() => {
    setIstenen3B(null);
  }, [arac3B]);

  const konu = useMemo(() => {
    if (boyut === '3D') {
      const arac = istenen3B ?? arac3B;
      return arac && (istenen3B || !VARSAYILAN_3B_ARACLARI.has(arac)) ? arac3BKonusu(arac, kademe, konular) : null;
    }
    return baglam ? etkinAracKonusu(baglam, kademe, konular) : null;
  }, [boyut, arac3B, istenen3B, baglam, kademe, konular]);
  useEffect(() => {
    if (konu) setSonKonuId(konu.id);
  }, [konu]);
  const paneldeki = useMemo(() => konu ?? (sonKonuId ? konuBul(sonKonuId, kademe, konular) : null), [konu, sonKonuId, kademe, konular]);

  // Kademe değişip konu gizlenirse panel kapanır
  useEffect(() => {
    if (acik && !paneldeki) setAcik(false);
  }, [acik, paneldeki]);

  const kapat = useCallback(() => {
    odakGeriDonsun.current = true;
    setAcik(false);
  }, []);

  // Esc paneli kapatır (önce panel: tuvalin Esc'i aracı bırakmasın). Açık kutu, menü ya da yazı alanı kendi Esc'ini alır.
  useEffect(() => {
    if (!acik) return;
    const tus = (olay: KeyboardEvent) => {
      if (olay.key !== 'Escape' || isAnyModalOpen()) return;
      const hedef = olay.target instanceof Element ? olay.target : null;
      const panelde = !!hedef && !!panelRef.current?.contains(hedef);
      if (!panelde && hedef?.closest('input, textarea, select, [contenteditable="true"], [role="menu"]')) return;
      if (document.querySelector('[role="menu"]')) return;
      olay.preventDefault();
      olay.stopPropagation();
      kapat();
    };
    window.addEventListener('keydown', tus, true);
    return () => window.removeEventListener('keydown', tus, true);
  }, [acik, kapat]);

  // Açılınca odak panele (ekran okuyucu başlığı okur); kapanınca "?" düğmesine döner
  useEffect(() => {
    if (acik) panelRef.current?.focus({ preventScroll: true });
    else if (odakGeriDonsun.current) {
      odakGeriDonsun.current = false;
      tetikleyenRef.current?.focus({ preventScroll: true });
    }
  }, [acik]);

  // İlgili konular Keşfet'te açılır
  const ilgiliBasliklari = useMemo(() => new Map(gorunurKonular(kademe, konular).map((k) => [k.id, konuBasligi(k, kademe)])), [kademe, konular]);

  // Dar tuvalde (telefon) panel tuvalin çoğunu örter: denenen komutun sonucu görünsün diye panel kapanır
  const komutDene = useCallback(async (ornek: string): Promise<DenemeSonucu> => {
    if (komutuDene(ornek)) {
      const kap = isaretRef.current?.parentElement;
      if (kap && kap.clientWidth < DAR_TUVAL) setAcik(false);
      return 'gonderildi';
    }
    return (await panoyaYaz(ornek)) ? 'kopyalandi' : 'olmadi';
  }, []);

  return (
    <>
      {/* Ölçüm için kabın içindeki işaret (görünmez) */}
      <span ref={isaretRef} aria-hidden="true" className="hidden" />
      {acik && paneldeki && (
        <aside
          ref={panelRef}
          role="dialog"
          aria-labelledby={baslikId}
          tabIndex={-1}
          data-arac-yardimi={paneldeki.id}
          className={`absolute right-2 top-2 ${darTuval ? 'z-[35]' : 'z-[25]'} flex w-[min(25rem,calc(100%-1rem))] flex-col overflow-hidden rounded-3xl border border-border bg-popover text-popover-foreground shadow-2xl outline-none animate-in fade-in slide-in-from-right-2 duration-200 bottom-[clamp(0.5rem,calc(100%-22rem),9.5rem)]`}
        >
          <header className="flex shrink-0 items-center gap-2.5 border-b border-border px-3.5 py-3">
            <KonuSimgesi konu={paneldeki} boyut="orta" />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold leading-none text-muted-foreground">{paneldeki.tur === 'arac' ? 'Araç yardımı' : boyut === '3D' ? '3B yardımı' : 'Yardım'}</p>
              <h2 id={baslikId} className="mt-1 line-clamp-2 text-[15px] font-extrabold leading-tight text-foreground">
                {konuBasligi(paneldeki, kademe)}
              </h2>
            </div>
            <button
              type="button"
              onClick={kapat}
              aria-label="Yardımı kapat"
              title="Kapat (Esc)"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-[18px] w-[18px]" />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5 pt-4" data-arac-yardimi-govdesi>
            <YardimKonuGovdesi
              key={paneldeki.id}
              konu={paneldeki}
              kademe={kademe}
              onKomutDene={komutDene}
              ornekUyarla={ornekUyarla}
              onIlgiliSec={(id) => {
                setAcik(false);
                kesfetiAc({ konuId: id });
              }}
              ilgiliBasliklari={ilgiliBasliklari}
              dar
            />
          </div>
          <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-border bg-muted/30 px-3 py-2">
            <button
              type="button"
              onClick={() => {
                setAcik(false);
                kesfetiAc({ konuId: paneldeki.id });
              }}
              className="flex min-h-[36px] items-center gap-1.5 rounded-xl px-2.5 text-[12.5px] font-bold text-primary transition-colors hover:bg-primary/10"
            >
              <Compass className="h-4 w-4" />
              Keşfet&apos;te aç
            </button>
            <span className="text-[11px] text-muted-foreground">Esc ile kapanır</span>
          </footer>
        </aside>
      )}
    </>
  );
}
