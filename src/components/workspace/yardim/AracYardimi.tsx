'use client';

/**
 * Araç yardımı (kullanıcı, Aralık 2026: "araç seçildiğinde sağ en köşede yardım ikonu belirmeli ve neler
 * yapabileceği görsel desteklerle açılan panelle anlatılmalı"). 2B tuvalin sağ üst köşesinde, 2D / 3D anahtarının
 * hemen solunda yuvarlak "?" düğmesi belirir; basınca aracın bütün yardımı (adımlar, görseller, sağ tık menüsü,
 * yazarak komut örnekleri, kısayol) tuvalin sağında açılan panelde gösterilir. Panel açıkken araç değişirse içerik de
 * değişir; Esc kapatır; "Keşfet'te aç" aynı konuyu Keşfet penceresinde açar.
 *
 * Düğme Canvas.tsx'e dokunmadan konumlanır: tuvalin üst şeridindeki 2D / 3D anahtar grubunu ölçer (ofset zinciriyle;
 * pencere açılış animasyonunun ölçeği getBoundingClientRect'i bozardı) ve onun soluna yerleşir. Şerit dar tuvalde
 * sola sığmazsa düğme anahtarın altına iner.
 *
 * Hangi aracın yardımı: etkin araç (Seç ve Taşı / El dışında); Fonksiyon ve Sürgü pencereyle açıldığı için
 * (etkin araç Seç'e döner) pencere açılınca onların yardımı gösterilir ve başka araç seçilene kadar kalır. Seç ve
 * Taşı yalnız panelden açıkça seçilince (ARAC_SECILDI_OLAYI) yardım düğmesi gösterir; varsayılan durumda düğme yoktur.
 */
import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Compass, X } from 'lucide-react';
import type { ToolMode } from '@/types/workspace';
import { useWorkspace } from '@/state/WorkspaceContext';
import { useKademeDuzeyi } from '@/hooks/useKademeDuzeyi';
import { isAnyModalOpen } from '@/components/ui/modalState';
import { ARAC_SECILDI_OLAYI } from '../olcmeAraclari';
import { YARDIM_KONULARI } from './konular';
import type { YardimKonusu } from './yardimTurleri';
import { arac3BKonusu, aracKonusu, gorunurKonular, konuBasligi, konuBul } from './yardimSecimi';
import { kesfetiAc, komutuDene, panoyaYaz } from './yardimOlaylari';
import { KonuSimgesi } from './KonuSimgesi';
import { YardimKonuGovdesi, type DenemeSonucu } from './YardimKonuGovdesi';

/** Pencereyle açılan araçlar: etkin araç olmazlar, yardımları pencere açılınca gösterilir */
const PENCERE_ARACLARI: ReadonlySet<ToolMode> = new Set<ToolMode>(['function', 'slider']);
const DUGME = 36;
const ARA = 8;
/** Bu genişlikten dar tuvalde panel neredeyse bütün tuvali kaplar */
const DAR_TUVAL = 640;
/** Sunucuda useLayoutEffect uyarı verir; ölçüm yalnız tarayıcıda gerekir */
const useTarayiciEtkisi = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/** Öğenin kap içindeki konumu (offset zinciri; CSS dönüşümünden etkilenmez) */
function kaptakiKonum(el: HTMLElement, kap: HTMLElement): { x: number; y: number } | null {
  let x = 0;
  let y = 0;
  let o: HTMLElement | null = el;
  while (o && o !== kap) {
    x += o.offsetLeft;
    y += o.offsetTop;
    o = o.offsetParent as HTMLElement | null;
  }
  return o === kap ? { x, y } : null;
}

/** "?" düğmesinin yeri (kap içinde, sağdan ve üstten px) */
export function dugmeYeri(
  kapGenisligi: number,
  anahtar: { x: number; y: number; en: number; boy: number } | null,
  solGrup: { x: number; y: number; en: number; boy: number } | null,
): { ust: number; sag: number } {
  if (!anahtar) return { ust: 14, sag: 16 };
  const ust = anahtar.y + (anahtar.boy - DUGME) / 2;
  const sag = kapGenisligi - anahtar.x + ARA;
  const solKenar = kapGenisligi - sag - DUGME;
  // Aynı satırdaki sol düğmelerle (seç, el, geri al, yinele) çakışıyor mu?
  const ayniSatirdaCakisir =
    solGrup !== null &&
    solGrup.y < anahtar.y + anahtar.boy &&
    solGrup.y + solGrup.boy > anahtar.y &&
    solKenar < solGrup.x + solGrup.en + ARA;
  if (solKenar >= ARA && !ayniSatirdaCakisir) return { ust, sag };
  // Dar tuvalde (telefon) şerit iki satıra bölünür ve anahtar alt satırın soluna düşer: düğme o satırın sağ köşesine
  const sagdaBosluk = kapGenisligi - (anahtar.x + anahtar.en);
  if (sagdaBosluk >= DUGME + 2 * ARA + 16) return { ust, sag: 16 };
  // Hiç yer yoksa anahtarın altına
  return { ust: anahtar.y + anahtar.boy + ARA, sag: kapGenisligi - anahtar.x - anahtar.en };
}

/** Tuval şeridinde 2D / 3D anahtarı ve onun solundaki düğme grubu (2B'de anahtar "3B cisimler" düğmesiyle bir sağ grupta) */
function seritGruplari(kap: HTMLElement): { sag: HTMLElement | null; sol: HTMLElement | null } {
  const anahtar = kap.querySelector<HTMLElement>('[role="group"][aria-label="2D / 3D görünüm"]');
  const ebeveyn = anahtar?.parentElement;
  if (!anahtar || !ebeveyn) return { sag: null, sol: null };
  const kardesler = [...ebeveyn.children].filter((c): c is HTMLElement => c instanceof HTMLElement && c !== anahtar);
  // 3B tuvalde anahtar doğrudan şeritte durur: geri al düğmeli kardeş sol gruptur
  const solKardes = kardesler.find((c) => c.querySelector('[aria-label="Geri Al"]'));
  if (solKardes) return { sag: anahtar, sol: solKardes };
  return { sag: ebeveyn, sol: (ebeveyn.previousElementSibling as HTMLElement | null) ?? null };
}

/** 3B araçlarda yardım düğmesi gösterilmeyen varsayılan gezinme araçları */
const VARSAYILAN_3B_ARACLARI: ReadonlySet<string> = new Set(['select_move', 'orbit', 'pan']);

interface AracYardimiProps {
  konular?: readonly YardimKonusu[];
  /** '3D': 3B tuvalde; konu `arac3B`nin konusu (yoksa Keşfet'in 3B konusu) */
  boyut?: '2D' | '3D';
  arac3B?: string;
}

export function AracYardimi({ konular = YARDIM_KONULARI, boyut = '2D', arac3B }: AracYardimiProps) {
  const { activeTool, isFunctionDialogOpen, isSliderDialogOpen } = useWorkspace();
  const [kademe] = useKademeDuzeyi();
  /** Yardımı gösterilecek 2B araç (null: düğme yok) */
  const [baglam, setBaglam] = useState<ToolMode | null>(null);
  const [acik, setAcik] = useState(false);
  /** Dar tuvalde panel, araç yönergesi çubuğunun ve yakınlaştırma düğmelerinin üstüne çıkar (yoksa alt kısmı örtülür) */
  const [darTuval, setDarTuval] = useState(false);
  /** Panelde son gösterilen konu: araç Seç'e dönünce panel boşalmasın */
  const [sonKonuId, setSonKonuId] = useState<string | null>(null);
  const [yer, setYer] = useState<{ ust: number; sag: number } | null>(null);
  const dugmeRef = useRef<HTMLButtonElement>(null);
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

  const konu = useMemo(() => {
    if (boyut === '3D') return arac3B && !VARSAYILAN_3B_ARACLARI.has(arac3B) ? arac3BKonusu(arac3B, kademe, konular) : null;
    return baglam ? aracKonusu(baglam, kademe, konular) : null;
  }, [boyut, arac3B, baglam, kademe, konular]);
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
      dugmeRef.current?.focus({ preventScroll: true });
    }
  }, [acik]);

  // "?" düğmesinin yeri: 2D / 3D anahtarının solu (ölçülür; anahtar grubu "3B cisimler" düğmesiyle genişleyebilir)
  const dugmeGorunur = !!konu && !acik;
  useTarayiciEtkisi(() => {
    if (!dugmeGorunur) return;
    const kap = isaretRef.current?.parentElement;
    if (!kap) return;
    let kare = 0;
    const olc = () => {
      const { sag: sagGrup, sol: solGrup } = seritGruplari(kap);
      const kutu = (el: HTMLElement | null) => {
        if (!el) return null;
        const k = kaptakiKonum(el, kap);
        return k ? { ...k, en: el.offsetWidth, boy: el.offsetHeight } : null;
      };
      const yeni = dugmeYeri(kap.clientWidth, kutu(sagGrup), kutu(solGrup));
      setYer((eski) => (eski && eski.ust === yeni.ust && eski.sag === yeni.sag ? eski : yeni));
      return !!sagGrup;
    };
    // Tuval henüz kurulmadıysa sonraki karelerde yeniden ölçülür (en çok ~1 sn; bulunamazsa sağ üst köşede kalır)
    let kalanDeneme = 60;
    const dene = () => {
      if (!olc() && --kalanDeneme > 0) kare = requestAnimationFrame(dene);
    };
    dene();
    if (typeof ResizeObserver === 'undefined') return () => cancelAnimationFrame(kare);
    const gozlem = new ResizeObserver(() => olc());
    gozlem.observe(kap);
    const anahtarGrubu = seritGruplari(kap).sag;
    if (anahtarGrubu) gozlem.observe(anahtarGrubu);
    return () => {
      cancelAnimationFrame(kare);
      gozlem.disconnect();
    };
  }, [dugmeGorunur]);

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
      {dugmeGorunur && konu && (
        <button
          ref={dugmeRef}
          type="button"
          onClick={() => {
            setDarTuval((isaretRef.current?.parentElement?.clientWidth ?? Infinity) < DAR_TUVAL);
            setAcik(true);
          }}
          aria-label={`${konuBasligi(konu, kademe)}: yardım`}
          aria-haspopup="dialog"
          title={`${konuBasligi(konu, kademe)}: neler yapabilirsiniz?`}
          data-arac-yardim-dugmesi={boyut === '3D' ? arac3B : konu.arac}
          style={yer ? { top: yer.ust, right: yer.sag } : { top: 14, right: 16 }}
          className="absolute z-20 grid h-9 w-9 place-items-center rounded-full border border-border bg-card/95 text-[17px] font-black leading-none text-ada-deniz shadow-md backdrop-blur-md transition-colors hover:border-primary/40 hover:bg-primary/10 dark:text-ada-vurgu animate-in fade-in zoom-in-90 duration-200"
        >
          <span aria-hidden="true">?</span>
        </button>
      )}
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
