'use client';

/**
 * Algoritma Laboratuvarı — blok düzenleyici (1–2. sınıf numaralı kartlar, 3. sınıftan simgeli Türkçe bloklar).
 *
 * - Araç kutusundan sürükle-bırak ya da dokun-ekle (dokununca seçili kabın sonuna eklenir; seçili
 *   kap yoksa programın sonuna). Akıllı tahtada yalnız dokunarak program kurulabilir.
 * - Programdaki blok sürüklenerek taşınır; programın dışına (araç kutusuna) bırakılırsa silinir.
 * - Klavye: blok odaktayken Delete/Backspace siler, Alt+↑/↓ taşır, Enter kabı seçer.
 * - Çalışırken: yığındaki bloklar vurgulanır (en içteki güçlü), hata bloğu mercan halkayla; blok
 *   başına sayımlar ("7 tur", "7 kez · 3 evet") rozet olarak görünür.
 * - 6. sınıftan: atama bloğu (sayaç ← sayaç + 1) ve karşılaştırmalı koşullar; ifadenin işlenenlerine
 *   (sayı, değişken, ölçüm) ve işlemine dokununca küçük bir seçim listesi açılır. "Eğer" bloğunun
 *   "değilse" kolu ayrı bir kap gibi seçilir. 8. sınıfta kendi komutunu tanımlama.
 * - Sözde kod biçimi (`sozde`, kod panelinin ilk sekmesi): aynı program satır numaralı ders kitabı sözde koduyla
 *   (BAŞLA … BİTİR, "4 KEZ TEKRARLA … TEKRAR SONU") gösterilir; ekleme, taşıma ve seçim çipleri aynıdır.
 */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BAGLAC_YAZI,
  DEGILSE,
  EYLEM_ADI,
  KARSILASTIRMALAR,
  KEZ_EN_AZ,
  KALAN_SOZU,
  KEZ_EN_COK,
  KOSUL_ADI,
  KOSUL_EGER,
  KOSUL_KADAR,
  NICELIK_YAZI,
  OLCUM_ACIKLAMASI,
  OLCUM_ADI,
  ONCELIK,
  OP_YAZI,
  blokBasligi,
  blokSayisi,
  bloklar,
  cikar,
  ekle,
  govdeliMi,
  guncelle,
  ifadeAnahtari,
  icinAraligi,
  ifadeMetni,
  kapKimligi,
  karsilastirmaMi,
  kezMetni,
  konumBul,
  kosulAnahtari,
  kosulYazisi,
  SOZDE_KOSUL_EGER,
  SOZDE_KOSUL_KADAR,
  sablondanBlok,
  sayiMetni,
  sozdeBasligi,
  sozdeKapanisi,
  tasi,
  type Blok,
  type BlokSablonu,
  type Ifade,
  type IslemOp,
  type KarsilastirmaOp,
  type Konum,
  type Kosul,
  type KosulTuru,
  type MantikOp,
  type Nicelik,
  type OlcumTuru,
  type Program,
} from './program';
import type { BlokSayimi } from './yorumlayici';
import { EylemSimgesi, KosulSimgesi, SIMGE } from './simgeler';

export type BlokKategori = 'hareket' | 'bahce' | 'dongu' | 'karar' | 'degisken' | 'komut' | 'cikti';

const HAREKET = new Set(['ileri', 'sagaDon', 'solaDon', 'kalemKaldir', 'kalemIndir']);

export function kategori(b: Blok | BlokSablonu): BlokKategori {
  switch (b.tur) {
    case 'eger':
      return 'karar';
    case 'tekrarlaKez':
    case 'tekrarlaKadar':
    case 'icin':
      return 'dongu';
    case 'ata':
      return 'degisken';
    case 'tanim':
    case 'cagir':
      return 'komut';
    case 'yaz':
      return 'cikti';
    case 'eylem':
      return HAREKET.has(b.eylem) ? 'hareket' : 'bahce';
  }
}

/** Blok renkleri: beyaz yazıyla en az 4.5:1 karşıtlık (ada paletinin koyu tonları). */
export const KATEGORI_RENGI: Record<BlokKategori, string> = {
  hareket: '#216a78',
  bahce: '#1d766f',
  dongu: '#9a6a26',
  karar: '#5d66a6',
  degisken: '#a3476b',
  komut: '#566b2d',
  cikti: '#4a5a6a',
};

export const KATEGORI_ADI: Record<BlokKategori, string> = {
  hareket: 'Hareket',
  bahce: 'İş',
  dongu: 'Tekrar',
  karar: 'Karar',
  degisken: 'Değişken',
  komut: 'Komut',
  cikti: 'Çıktı',
};

export interface AktifDurum {
  /** Dıştan içe çalışan bloklar; son eleman şu anki adım */
  yigin: string[];
  hata: boolean;
}

export interface BlokDuzenleyiciProps {
  program: Program;
  /** Yoksa salt okunur */
  onDegis?: (p: Program) => void;
  aracKutusu?: BlokSablonu[];
  /** İskelet ipucu: araç kutusu yerine bu bloklar, her biri bir kez */
  iskelet?: BlokSablonu[] | null;
  aktif?: AktifDurum | null;
  sayimlar?: Record<string, BlokSayimi> | null;
  /** Anlat eşleştirmesi: blok kimliği → renk */
  vurgular?: Record<string, string> | null;
  /** Programın üstündeki başlık */
  baslik?: string;
  /** Blok sınırı bilgisi */
  enFazlaBlok?: number;
  kompakt?: boolean;
  /** Araç kutusunun başlığı */
  kutuBasligi?: string;
  /** Kod başlığının yanında ek düğme (ör. "Baştan") */
  ek?: React.ReactNode;
  /** 1–2. sınıf: büyük kartlar, kökteki her adımın başında sıra numarası */
  kart?: boolean;
  /** 1–4. sınıf: boş alan "Program boş" yerine çocuğun diliyle ("Henüz kart dizmedin") */
  ilkokul?: boolean;
  /** İfadelerde seçilebilecek değişken adları */
  degiskenler?: string[];
  /** İfadelerde seçilebilecek ölçümler */
  olcumler?: OlcumTuru[];
  /** 5. sınıf: değişken terminolojisi ve kalan işlemi öğretilmez. */
  temel?: boolean;
  /**
   * Sözde kod biçimi: aynı program ders kitabı sözde kodu satırlarıyla (BAŞLA … BİTİR, satır numaralı, "4 KEZ
   * TEKRARLA … TEKRAR SONU") düzenlenir. Sürükle-bırak, dokun-ekle ve seçim çipleri bloklardaki gibidir.
   */
  sozde?: boolean;
  /** Tezgâh listeleri (lise): UZUNLUK(L) seçeneği */
  listeler?: string[];
  /** Değeri harf olan değişkenler (lise, şifre): SIRA(h) seçeneği */
  harfDegiskenler?: string[];
  /** Karşılaştırmaya bağlaç (VE, VEYA, DEĞİL) eklenebilir (lise) */
  mantik?: boolean;
}

type Kaynak = { tur: 'yeni'; sablon: BlokSablonu; iskeletSira?: number } | { tur: 'tasi'; blokId: string };

interface Surukleme {
  kaynak: Kaynak;
  x: number;
  y: number;
  hedef: Konum | null;
  sil: boolean;
}

/** İfade seçim listelerinin içeriği */
interface Sozluk {
  degiskenler: string[];
  olcumler: OlcumTuru[];
  temel?: boolean;
  /** Değeri harf olan değişkenler (SIRA(h) seçeneği) */
  harfDegiskenler?: string[];
  /** Tezgâh listeleri (UZUNLUK(L) seçeneği) */
  listeler?: string[];
  /** Karşılaştırma işaretinin menüsünde bağlaç ekleme (VE, VEYA, DEĞİL; lise) */
  mantik?: boolean;
}

const SURUKLEME_ESIGI = 6;

function sablonAnahtari(s: BlokSablonu): string {
  switch (s.tur) {
    case 'eylem':
      return `e:${s.eylem}`;
    case 'tekrarlaKez':
      return s.kezIfade ? `k:${ifadeAnahtari(s.kezIfade)}` : `k:${s.kez}`;
    case 'tekrarlaKadar':
      return `tekrarlaKadar:${kosulAnahtari(s.kosul)}`;
    case 'eger':
      return `eger:${kosulAnahtari(s.kosul)}${s.degilse ? ':d' : ''}`;
    case 'ata':
      return `a:${s.degisken}=${ifadeAnahtari(s.ifade)}`;
    case 'tanim':
      return `t:${s.ad}`;
    case 'cagir':
      return `c:${s.ad}`;
    case 'icin':
      return `i:${s.degisken}:${s.liste ?? `${s.bas ? ifadeAnahtari(s.bas) : ''}..${s.son ? ifadeAnahtari(s.son) : ''}`}`;
    case 'yaz':
      return `y:${s.etiket ?? ''}${s.ifadeler.map(ifadeAnahtari).join(';')}`;
  }
}

function sayimMetni(b: Blok, s: BlokSayimi | undefined): string | null {
  if (!s || !s.calisma) return null;
  if (b.tur === 'eylem' || b.tur === 'ata' || b.tur === 'cagir' || b.tur === 'yaz') return `${s.calisma} kez`;
  if (b.tur === 'eger') return `${s.calisma} kez · ${s.evet} evet`;
  if (b.tur === 'tanim') return null;
  return `${s.calisma} tur`;
}

// ---------------------------------------------------------------------------
// İfade yardımcıları
// ---------------------------------------------------------------------------

/** İfade ağacında yol: işlemin solu / sağı; SIRA( ) ve HARF( ) için içi */
type Yol = ('sol' | 'sag' | 'ic')[];
/** Seçilebilen işlemler: 5. sınıfta kalan yok, ortaokulda "… ÷ 3 işleminde kalan", lisede "mod" */
const islemler = (s: Sozluk): IslemOp[] => ['+', '-', '×', '÷', ...(s.temel ? [] : [s.mantik ? 'mod' : 'kalan'] as IslemOp[])];

function ifadeKoy(i: Ifade, yol: Yol, yeni: Ifade): Ifade {
  if (!yol.length) return yeni;
  const [bas, ...kalan] = yol;
  if (bas === 'ic') return i.tur === 'sira' || i.tur === 'harf' ? { ...i, ifade: ifadeKoy(i.ifade, kalan, yeni) } : i;
  if (i.tur !== 'islem') return i;
  return bas === 'sol' ? { ...i, sol: ifadeKoy(i.sol, kalan, yeni) } : { ...i, sag: ifadeKoy(i.sag, kalan, yeni) };
}

function islenenMetni(i: Ifade): string {
  if (i.tur === 'sayi') return sayiMetni(i.deger);
  if (i.tur === 'degisken') return i.ad;
  if (i.tur === 'olcum') return OLCUM_ADI[i.olcum];
  return ifadeMetni(i);
}

/** Koşul ağacında yol: bağlacın solu / sağı; DEĞİL'in ve niceleyicinin içi */
type KosulYolu = ('sol' | 'sag' | 'ic')[];

function kosulKoy(k: Kosul, yol: KosulYolu, yeni: Kosul): Kosul {
  if (!yol.length) return yeni;
  if (typeof k === 'string') return k;
  const [bas, ...kalan] = yol;
  if (k.tur === 'mantik' && (bas === 'sol' || bas === 'sag')) return bas === 'sol' ? { ...k, sol: kosulKoy(k.sol, kalan, yeni) } : { ...k, sag: kosulKoy(k.sag, kalan, yeni) };
  if ((k.tur === 'degil' || k.tur === 'niceleyici') && bas === 'ic') return { ...k, kosul: kosulKoy(k.kosul, kalan, yeni) };
  return k;
}

/** Portal içinde, bir çipin altında açılan küçük seçim listesi */
function Acilir({ capa, onKapat, children, etiket }: { capa: HTMLElement; onKapat: () => void; children: React.ReactNode; etiket: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [yer, setYer] = useState<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    const r = capa.getBoundingClientRect();
    const en = ref.current?.offsetWidth ?? 220;
    const boy = ref.current?.offsetHeight ?? 200;
    const x = Math.max(8, Math.min(window.innerWidth - en - 8, r.left));
    const asagi = r.bottom + 6 + boy < window.innerHeight - 8;
    setYer({ x, y: asagi ? r.bottom + 6 : Math.max(8, r.top - boy - 6) });
  }, [capa]);
  useEffect(() => {
    const dis = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node) && !capa.contains(e.target as Node)) onKapat();
    };
    const tus = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onKapat();
        capa.focus();
      }
    };
    window.addEventListener('pointerdown', dis, true);
    window.addEventListener('keydown', tus, true);
    return () => {
      window.removeEventListener('pointerdown', dis, true);
      window.removeEventListener('keydown', tus, true);
    };
  }, [capa, onKapat]);
  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-label={etiket}
      data-surukleme-yok
      data-ifade-secimi
      className="fixed z-[2147483001] min-w-[180px] max-w-[280px] rounded-[14px] border border-border bg-popover p-1.5 text-foreground shadow-xl"
      style={{ left: yer?.x ?? -9999, top: yer?.y ?? -9999 }}
    >
      {children}
    </div>,
    document.body
  );
}

const SECENEK = 'flex min-h-[40px] w-full items-center gap-2 rounded-[10px] px-2.5 text-left text-[14px] font-bold hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** Tek işlenen (sayı · değişken · ölçüm) çipi; dokununca değiştirme listesi */
function IslenenCipi({ i, onSec, sozluk, duzenlenebilir }: { i: Ifade; onSec: (y: Ifade) => void; sozluk: Sozluk; duzenlenebilir: boolean }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [acik, setAcik] = useState(false);
  const [sayi, setSayi] = useState(i.tur === 'sayi' ? String(i.deger) : '0');
  useEffect(() => {
    if (acik) setSayi(i.tur === 'sayi' ? String(i.deger) : '0');
  }, [acik, i]);
  const metin = islenenMetni(i);
  const renk = i.tur === 'sayi' ? 'text-ada-murekkep' : i.tur === 'degisken' ? 'text-[#8a2f55]' : 'text-[#1f5f68]';
  if (!duzenlenebilir) return <span className={`px-1 font-extrabold tabular-nums ${renk}`}>{metin}</span>;
  const sayiUygula = (s: string) => {
    const n = Number(s.replace(',', '.').replace('−', '-'));
    if (Number.isFinite(n)) onSec({ tur: 'sayi', deger: Math.max(-9999, Math.min(9999, Math.round(n))) });
  };
  return (
    <>
      <button
        ref={ref}
        type="button"
        onClick={() => setAcik((a) => !a)}
        className={`min-h-[30px] min-w-[30px] rounded-full px-1.5 font-extrabold tabular-nums underline decoration-dotted decoration-2 underline-offset-[5px] hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${renk}`}
        aria-haspopup="dialog"
        aria-expanded={acik}
        aria-label={`${metin}: değiştir`}
        data-islenen
      >
        {metin}
      </button>
      {acik && ref.current && (
        <Acilir capa={ref.current} onKapat={() => setAcik(false)} etiket="Değer seç">
          <p className="px-2.5 pb-1 pt-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">Sayı</p>
          <div className="flex items-center gap-1 px-1.5 pb-1.5">
            <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full bg-muted hover:bg-muted/70" aria-label="Azalt" onClick={() => setSayi((s) => String((Number(s) || 0) - 1))}>
              <SIMGE.eksi className="h-4 w-4" />
            </button>
            <input
              value={sayi}
              onChange={(e) => setSayi(e.target.value.replace(/[^0-9\-−]/g, '').slice(0, 5))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  sayiUygula(sayi);
                  setAcik(false);
                }
              }}
              inputMode="numeric"
              className="h-9 w-16 rounded-[10px] border-2 border-border bg-background text-center text-[16px] font-extrabold tabular-nums outline-none focus:border-primary"
              aria-label="Sayı"
              data-sayi-girisi
            />
            <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full bg-muted hover:bg-muted/70" aria-label="Artır" onClick={() => setSayi((s) => String((Number(s) || 0) + 1))}>
              <SIMGE.arti className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="ml-1 h-9 rounded-full bg-primary px-3 text-[13px] font-bold text-primary-foreground hover:bg-primary/90"
              onClick={() => {
                sayiUygula(sayi);
                setAcik(false);
              }}
              data-sayi-tamam
            >
              Tamam
            </button>
          </div>
          {sozluk.degiskenler.length > 0 && (
            <>
              <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">{sozluk.temel ? 'İşlem göstergesi' : 'Değişken'}</p>
              {sozluk.degiskenler.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={SECENEK}
                  onClick={() => {
                    onSec({ tur: 'degisken', ad: d });
                    setAcik(false);
                  }}
                  data-secenek={`d:${d}`}
                >
                  <SIMGE.degisken className="h-4 w-4 shrink-0 text-[#a3476b]" />
                  {d}
                </button>
              ))}
            </>
          )}
          <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">İşlem ekle</p>
          <div className="flex flex-wrap gap-1 px-1.5 pb-1">
            {islemler(sozluk).map((op) => (
              <button
                key={op}
                type="button"
                className="flex h-9 items-center rounded-[10px] bg-muted px-2 text-[14px] font-extrabold tabular-nums hover:bg-muted/70"
                onClick={() => {
                  onSec({ tur: 'islem', op, sol: i, sag: { tur: 'sayi', deger: op === '+' || op === '-' ? 1 : 2 } });
                  setAcik(false);
                }}
                aria-label={`${metin} ${OP_YAZI[op]} …${op === 'kalan' ? ` ${KALAN_SOZU}` : ''} yap`}
                data-secenek={`e:${op}`}
              >
                {metin} {OP_YAZI[op]} {op === '+' || op === '-' ? 1 : 2}
                {op === 'kalan' && ` ${KALAN_SOZU}`}
              </button>
            ))}
          </div>
          {((sozluk.harfDegiskenler?.length ?? 0) > 0 || (sozluk.listeler?.length ?? 0) > 0) && (
            <>
              <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">Harf ve liste</p>
              {(sozluk.harfDegiskenler ?? []).map((h) => (
                <button
                  key={`s:${h}`}
                  type="button"
                  className={SECENEK}
                  onClick={() => {
                    onSec({ tur: 'sira', ifade: { tur: 'degisken', ad: h } });
                    setAcik(false);
                  }}
                  data-secenek={`s:${h}`}
                >
                  <span className="min-w-0">
                    <span className="block font-mono">SIRA({h})</span>
                    <span className="block text-[12px] font-semibold text-muted-foreground">{h} harfinin alfabedeki sırası (A = 1)</span>
                  </span>
                </button>
              ))}
              {(sozluk.listeler ?? []).map((l) => (
                <button
                  key={`u:${l}`}
                  type="button"
                  className={SECENEK}
                  onClick={() => {
                    onSec({ tur: 'uzunluk', liste: l });
                    setAcik(false);
                  }}
                  data-secenek={`u:${l}`}
                >
                  <span className="min-w-0">
                    <span className="block font-mono">UZUNLUK({l})</span>
                    <span className="block text-[12px] font-semibold text-muted-foreground">{l} listesinin eleman sayısı</span>
                  </span>
                </button>
              ))}
            </>
          )}
          {sozluk.olcumler.length > 0 && (
            <>
              <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">Ölçüm</p>
              {sozluk.olcumler.map((o) => (
                <button
                  key={o}
                  type="button"
                  className={SECENEK}
                  onClick={() => {
                    onSec({ tur: 'olcum', olcum: o });
                    setAcik(false);
                  }}
                  data-secenek={`o:${o}`}
                >
                  <span className="min-w-0">
                    <span className="block">{OLCUM_ADI[o]}</span>
                    <span className="block text-[12px] font-semibold text-muted-foreground">{OLCUM_ACIKLAMASI[o]}</span>
                  </span>
                </button>
              ))}
            </>
          )}
        </Acilir>
      )}
    </>
  );
}

/** İşaret menüsünün ek eylemi (bağlaç ekle, DEĞİL'i kaldır …) */
interface IsaretEki {
  anahtar: string;
  etiket: string;
  onSec: () => void;
}

/** İşlem ya da karşılaştırma işareti çipi; `vurgulu`: bağlaç (VE, VEYA, DEĞİL, HER) koyu yazılır */
function IsaretCipi<T extends string>({
  deger,
  secenekler,
  yazi,
  secenekYazisi = yazi,
  onSec,
  duzenlenebilir,
  etiket,
  onKaldir,
  kaldirEtiketi = 'İşlemi kaldır (soldakini bırak)',
  ekler = [],
  vurgulu = false,
}: {
  deger: T;
  secenekler: readonly T[];
  yazi: (t: T) => string;
  /** Menüdeki yazım çipinkinden farklıysa (kalan işleminin çipi "÷") */
  secenekYazisi?: (t: T) => string;
  onSec: (t: T) => void;
  duzenlenebilir: boolean;
  etiket: string;
  onKaldir?: () => void;
  kaldirEtiketi?: string;
  ekler?: IsaretEki[];
  vurgulu?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [acik, setAcik] = useState(false);
  const renk = vurgulu ? 'text-[#4a5290] dark:text-[#4a5290]' : 'text-ada-murekkep/80';
  if (!duzenlenebilir) return <span className={`px-0.5 font-extrabold ${renk}`}>{yazi(deger)}</span>;
  return (
    <>
      <button
        ref={ref}
        type="button"
        onClick={() => setAcik((a) => !a)}
        className={`min-h-[30px] min-w-[26px] rounded-full px-1 font-extrabold ${renk} underline decoration-dotted decoration-2 underline-offset-[5px] hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
        aria-haspopup="dialog"
        aria-expanded={acik}
        aria-label={`${etiket}: ${yazi(deger)}`}
        data-isaret
      >
        {yazi(deger)}
      </button>
      {acik && ref.current && (
        <Acilir capa={ref.current} onKapat={() => setAcik(false)} etiket={etiket}>
          <div className="flex flex-wrap gap-1 p-0.5">
            {secenekler.length > 1 && secenekler.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  onSec(s);
                  setAcik(false);
                }}
                className={`flex h-10 min-w-[44px] items-center justify-center rounded-[10px] px-2 text-[16px] font-extrabold ${s === deger ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/70'}`}
                data-secenek={`i:${s}`}
              >
                {secenekYazisi(s)}
              </button>
            ))}
          </div>
          {ekler.map((e) => (
            <button
              key={e.anahtar}
              type="button"
              className={`${SECENEK} mt-1`}
              onClick={() => {
                e.onSec();
                setAcik(false);
              }}
              data-secenek={e.anahtar}
            >
              <SIMGE.arti className="h-4 w-4 shrink-0 text-[#5d66a6]" />
              {e.etiket}
            </button>
          ))}
          {onKaldir && (
            <button
              type="button"
              className={`${SECENEK} mt-1 text-ada-mercan`}
              onClick={() => {
                onKaldir();
                setAcik(false);
              }}
              data-secenek="kaldir"
            >
              <SIMGE.kapat className="h-4 w-4 shrink-0" />
              {kaldirEtiketi}
            </button>
          )}
        </Acilir>
      )}
    </>
  );
}

/** İfadenin çipleri (işlenenler ve işlemler ayrı ayrı değiştirilebilir) */
function IfadeCipleri({ ifade, onDegis, sozluk, duzenlenebilir }: { ifade: Ifade; onDegis: (i: Ifade) => void; sozluk: Sozluk; duzenlenebilir: boolean }) {
  const ciz = (i: Ifade, yol: Yol, ust: number, sagda: boolean): React.ReactNode => {
    if (i.tur === 'sira' || i.tur === 'harf') {
      // SIRA(h), HARF(y): işlevin adı sabit, içi seçilebilir
      return (
        <React.Fragment key={yol.join('.') || 'kok'}>
          <span className="font-mono font-extrabold text-[#1f5f68]">{i.tur === 'sira' ? 'SIRA(' : 'HARF('}</span>
          {ciz(i.ifade, [...yol, 'ic'], 0, false)}
          <span className="font-mono font-extrabold text-[#1f5f68]">)</span>
        </React.Fragment>
      );
    }
    if (i.tur !== 'islem') return <IslenenCipi key={yol.join('.') || 'kok'} i={i} sozluk={sozluk} duzenlenebilir={duzenlenebilir} onSec={(y) => onDegis(ifadeKoy(ifade, yol, y))} />;
    const o = ONCELIK[i.op];
    const parantez = i.op === 'kalan' ? ust > 0 : o < ust || (sagda && o === ust);
    return (
      <React.Fragment key={yol.join('.') || 'kok'}>
        {parantez && <span className="font-extrabold text-ada-murekkep/60">(</span>}
        {ciz(i.sol, [...yol, 'sol'], o, false)}
        <IsaretCipi
          deger={i.op}
          secenekler={islemler(sozluk)}
          yazi={(t) => OP_YAZI[t]}
          secenekYazisi={(t) => (t === 'kalan' ? t : OP_YAZI[t])}
          duzenlenebilir={duzenlenebilir}
          etiket="İşlem seç"
          onSec={(op) => onDegis(ifadeKoy(ifade, yol, { ...i, op }))}
          onKaldir={() => onDegis(ifadeKoy(ifade, yol, i.sol))}
        />
        {ciz(i.sag, [...yol, 'sag'], o, true)}
        {i.op === 'kalan' && <span className="px-0.5 font-extrabold text-ada-murekkep/80">{KALAN_SOZU}</span>}
        {parantez && <span className="font-extrabold text-ada-murekkep/60">)</span>}
      </React.Fragment>
    );
  };
  return <>{ciz(ifade, [], 0, false)}</>;
}

const HAP = 'inline-flex min-h-[32px] flex-wrap items-center gap-0.5 rounded-full bg-white/95 px-1.5 text-[14px] font-extrabold text-ada-murekkep';

const PARANTEZ = 'font-extrabold text-ada-murekkep/60';

/**
 * Karşılaştırma ve bileşik koşul (VE, VEYA, DEĞİL, niceleyici) çipleri tek bir hapın içinde. Lisede karşılaştırma
 * işaretinin menüsü bağlaç ekler ("VE ile koşul ekle": yeni koşul eskisinin kopyasıyla başlar, öğrenci değiştirir);
 * bağlacın menüsü onu değiştirir ya da kaldırır. `buyuk`: sözde kod yazımı (VE, VEYA, DEĞİL, HER … İÇİN).
 */
function KosulHapi({ kosul, onDegis, sozluk, duzenlenebilir, cerceve = '', buyuk = false }: { kosul: Exclude<Kosul, KosulTuru>; onDegis: (k: Kosul) => void; sozluk: Sozluk; duzenlenebilir: boolean; cerceve?: string; buyuk?: boolean }) {
  const koy = (yol: KosulYolu, yeni: Kosul) => onDegis(kosulKoy(kosul, yol, yeni));
  const parca = (k: Kosul, yol: KosulYolu, ust: MantikOp | 'degil' | null): React.ReactNode => {
    const anahtar = yol.join('.') || 'kok';
    if (typeof k === 'string') {
      return (
        <span key={anahtar} className="px-1">
          {buyuk ? SOZDE_KOSUL_EGER[k] : KOSUL_ADI[k]}
        </span>
      );
    }
    switch (k.tur) {
      case 'karsilastir': {
        const ekler: IsaretEki[] =
          sozluk.mantik && duzenlenebilir
            ? [
                { anahtar: 'b:ve', etiket: `${BAGLAC_YAZI.ve[0]} ile koşul ekle`, onSec: () => koy(yol, { tur: 'mantik', op: 've', sol: k, sag: k }) },
                { anahtar: 'b:veya', etiket: `${BAGLAC_YAZI.veya[0]} ile koşul ekle`, onSec: () => koy(yol, { tur: 'mantik', op: 'veya', sol: k, sag: k }) },
                { anahtar: 'b:degil', etiket: 'Başına DEĞİL koy', onSec: () => koy(yol, { tur: 'degil', kosul: k }) },
              ]
            : [];
        return (
          <React.Fragment key={anahtar}>
            <IfadeCipleri ifade={k.sol} sozluk={sozluk} duzenlenebilir={duzenlenebilir} onDegis={(sol) => koy(yol, { ...k, sol })} />
            <IsaretCipi<KarsilastirmaOp> deger={k.op} secenekler={KARSILASTIRMALAR} yazi={(t) => t} duzenlenebilir={duzenlenebilir} etiket="Karşılaştırma seç" ekler={ekler} onSec={(op) => koy(yol, { ...k, op })} />
            <IfadeCipleri ifade={k.sag} sozluk={sozluk} duzenlenebilir={duzenlenebilir} onDegis={(sag) => koy(yol, { ...k, sag })} />
          </React.Fragment>
        );
      }
      case 'mantik': {
        const parantez = ust !== null && ust !== 'degil' && ust !== k.op;
        return (
          <React.Fragment key={anahtar}>
            {parantez && <span className={PARANTEZ}>(</span>}
            {parca(k.sol, [...yol, 'sol'], k.op)}
            <IsaretCipi<MantikOp>
              deger={k.op}
              secenekler={['ve', 'veya']}
              yazi={(t) => BAGLAC_YAZI[t][buyuk ? 0 : 1]}
              vurgulu
              duzenlenebilir={duzenlenebilir}
              etiket="Bağlaç seç"
              onSec={(op) => koy(yol, { ...k, op })}
              ekler={sozluk.mantik && duzenlenebilir ? [{ anahtar: 'b:degil-tum', etiket: 'Tamamının başına DEĞİL koy', onSec: () => koy(yol, { tur: 'degil', kosul: k }) }] : []}
              onKaldir={() => koy(yol, k.sol)}
              kaldirEtiketi="Bağlacı kaldır (soldaki koşulu bırak)"
            />
            {parca(k.sag, [...yol, 'sag'], k.op)}
            {parantez && <span className={PARANTEZ}>)</span>}
          </React.Fragment>
        );
      }
      case 'degil':
        return (
          <React.Fragment key={anahtar}>
            <IsaretCipi<'degil'> deger="degil" secenekler={['degil']} yazi={() => (buyuk ? 'DEĞİL' : 'değil')} vurgulu duzenlenebilir={duzenlenebilir} etiket="DEĞİL" onSec={() => undefined} onKaldir={() => koy(yol, k.kosul)} kaldirEtiketi="DEĞİL'i kaldır" />
            <span className={PARANTEZ}>(</span>
            {parca(k.kosul, [...yol, 'ic'], 'degil')}
            <span className={PARANTEZ}>)</span>
          </React.Fragment>
        );
      case 'niceleyici': {
        const parantez = ust !== 'degil';
        return (
          <React.Fragment key={anahtar}>
            {parantez && <span className={PARANTEZ}>(</span>}
            <IsaretCipi<Nicelik> deger={k.nicelik} secenekler={['her', 'enAzBir']} yazi={(t) => NICELIK_YAZI[t][buyuk ? 0 : 1]} vurgulu duzenlenebilir={duzenlenebilir} etiket="Niceleyici seç" onSec={(n) => koy(yol, { ...k, nicelik: n })} />
            <span className="px-0.5 font-extrabold text-ada-murekkep">
              {k.degisken} ∈ {k.liste} {buyuk ? 'İÇİN' : 'için'}
            </span>
            {parca(k.kosul, [...yol, 'ic'], null)}
            {parantez && <span className={PARANTEZ}>)</span>}
          </React.Fragment>
        );
      }
    }
  };
  return (
    <span className={`${HAP} ${cerceve}`} data-surukleme-yok={duzenlenebilir || undefined}>
      {parca(kosul, [], null)}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Düzenleyici
// ---------------------------------------------------------------------------

export function BlokDuzenleyici({
  program,
  onDegis,
  aracKutusu = [],
  iskelet = null,
  aktif = null,
  sayimlar = null,
  vurgular = null,
  baslik = 'Program',
  enFazlaBlok,
  kompakt = false,
  kutuBasligi = 'Araç kutusu',
  ek = null,
  kart = false,
  ilkokul = false,
  degiskenler = [],
  olcumler = [],
  temel = false,
  sozde = false,
  listeler,
  harfDegiskenler,
  mantik = false,
}: BlokDuzenleyiciProps) {
  const duzenlenebilir = !!onDegis;
  const kokRef = useRef<HTMLDivElement>(null);
  const alanRef = useRef<HTMLDivElement>(null);
  const kutuRef = useRef<HTMLDivElement>(null);
  const [surukleme, setSurukleme] = useState<Surukleme | null>(null);
  const suruklemeRef = useRef<Surukleme | null>(null);
  suruklemeRef.current = surukleme;
  const bekleyen = useRef<{ kaynak: Kaynak; x0: number; y0: number; id: number } | null>(null);
  const sonBirakma = useRef(0);
  /** Seçili kap: kabın kimliği ya da "kimlik:degilse" (değilse kolu) */
  const [seciliKap, setSeciliKap] = useState<string | null>(null);
  const [kullanilanIskelet, setKullanilanIskelet] = useState<number[]>([]);
  const programRef = useRef(program);
  programRef.current = program;
  const onDegisRef = useRef(onDegis);
  onDegisRef.current = onDegis;

  // Seçili kap programdan çıktıysa bırak
  useEffect(() => {
    if (seciliKap && !konumBul(program, kapKimligi(seciliKap))) setSeciliKap(null);
  }, [program, seciliKap]);
  useEffect(() => setKullanilanIskelet([]), [iskelet]);

  const kosulSecenekleri = useMemo(() => {
    const eger = new Set<KosulTuru>();
    const kadar = new Set<KosulTuru>();
    for (const s of [...aracKutusu, ...(iskelet ?? [])]) {
      if (s.tur === 'eger' && typeof s.kosul === 'string') eger.add(s.kosul);
      if (s.tur === 'tekrarlaKadar' && typeof s.kosul === 'string') kadar.add(s.kosul);
    }
    return { eger: [...eger], kadar: [...kadar] };
  }, [aracKutusu, iskelet]);

  // İfade seçim listesi: bildirilen değişkenler + kutuda ve programda geçenler; bildirilen ölçümler
  const sozluk = useMemo<Sozluk>(() => {
    const d = new Set(degiskenler);
    for (const s of aracKutusu) if (s.tur === 'ata' || s.tur === 'icin') d.add(s.degisken);
    for (const b of bloklar(program)) if (b.tur === 'ata' || b.tur === 'icin') d.add(b.degisken);
    return { degiskenler: [...d], olcumler, temel, harfDegiskenler, listeler, mantik };
  }, [degiskenler, olcumler, aracKutusu, program, temel, harfDegiskenler, listeler, mantik]);

  const degis = useCallback((p: Program) => onDegisRef.current?.(p), []);

  /** Dokun-ekle: seçili kabın (ya da değilse kolunun) sonuna, yoksa programın sonuna */
  const dokunEkle = useCallback(
    (s: BlokSablonu, iskeletSira?: number) => {
      const p = programRef.current;
      const b = sablondanBlok(s);
      let hedef: Konum = { ebeveyn: null, indeks: p.length };
      // Seçili kap yoksa ve kod tek bir kaptan oluşuyorsa (ör. hazır döngü), dokunulan blok onun içine girer
      const kapAnahtari = seciliKap ?? (p.length === 1 && govdeliMi(p[0]) ? p[0].id : null);
      if (kapAnahtari) {
        const kap = findBlok(p, kapKimligi(kapAnahtari));
        if (kap && govdeliMi(kap)) {
          const degilse = kapAnahtari.endsWith(DEGILSE) && kap.tur === 'eger' && kap.degilse;
          hedef = degilse ? { ebeveyn: kapAnahtari, indeks: kap.degilse!.length } : { ebeveyn: kap.id, indeks: kap.govde.length };
        }
      }
      degis(ekle(p, hedef, b));
      if (iskeletSira !== undefined) setKullanilanIskelet((u) => [...u, iskeletSira]);
      if (govdeliMi(b)) setSeciliKap(b.id);
    },
    [degis, seciliKap]
  );

  // --- Sürükleme -------------------------------------------------------------
  const hedefBul = useCallback((x: number, y: number, kaynak: Kaynak): { hedef: Konum | null; sil: boolean } => {
    const alan = alanRef.current;
    const kok = kokRef.current;
    if (!alan || !kok) return { hedef: null, sil: false };
    const ar = alan.getBoundingClientRect();
    const icinde = x >= ar.left - 28 && x <= ar.right + 28 && y >= ar.top - 28 && y <= ar.bottom + 28;
    if (!icinde) return { hedef: null, sil: kaynak.tur === 'tasi' };
    // Kenara yakınken kaydır
    if (y < ar.top + 28) alan.scrollTop -= 10;
    else if (y > ar.bottom - 28) alan.scrollTop += 10;
    let enIyi: { k: Konum; d: number; sol: number } | null = null;
    alan.querySelectorAll<HTMLElement>('[data-yer]').forEach((el) => {
      if (kaynak.tur === 'tasi' && el.closest(`[data-blok-id="${kaynak.blokId}"]`)) return;
      const r = el.getBoundingClientRect();
      if (x < r.left - 30 || x > r.right + 40) return;
      const d = Math.abs(y - (r.top + r.height / 2));
      const [e, i] = (el.dataset.yer ?? 'kok:0').split('|');
      const k: Konum = { ebeveyn: e === 'kok' ? null : e, indeks: Number(i) };
      if (!enIyi || d < enIyi.d - 2 || (Math.abs(d - enIyi.d) <= 2 && r.left > enIyi.sol)) enIyi = { k, d, sol: r.left };
    });
    const secilen = enIyi as { k: Konum; d: number; sol: number } | null;
    return { hedef: secilen ? secilen.k : null, sil: false };
  }, []);

  useEffect(() => {
    const hareket = (e: PointerEvent) => {
      const b = bekleyen.current;
      if (!b || e.pointerId !== b.id) return;
      const s = suruklemeRef.current;
      if (!s) {
        if (Math.hypot(e.clientX - b.x0, e.clientY - b.y0) < SURUKLEME_ESIGI) return;
        const { hedef, sil } = hedefBul(e.clientX, e.clientY, b.kaynak);
        setSurukleme({ kaynak: b.kaynak, x: e.clientX, y: e.clientY, hedef, sil });
        return;
      }
      e.preventDefault();
      const { hedef, sil } = hedefBul(e.clientX, e.clientY, s.kaynak);
      setSurukleme({ ...s, x: e.clientX, y: e.clientY, hedef, sil });
    };
    const birak = (e: PointerEvent) => {
      const b = bekleyen.current;
      if (!b || e.pointerId !== b.id) return;
      bekleyen.current = null;
      const s = suruklemeRef.current;
      if (!s) {
        // Tıklama: araç kutusundan ekle
        if (b.kaynak.tur === 'yeni') dokunEkle(b.kaynak.sablon, b.kaynak.iskeletSira);
        return;
      }
      setSurukleme(null);
      sonBirakma.current = performance.now();
      const p = programRef.current;
      if (s.kaynak.tur === 'yeni') {
        if (s.hedef) {
          const yeni = sablondanBlok(s.kaynak.sablon);
          degis(ekle(p, s.hedef, yeni));
          // Dokun-ekle ile aynı: yeni kap seçilir, sonraki dokunuşlar içine girer; eylem bırakıldığı kabı seçer
          setSeciliKap(govdeliMi(yeni) ? yeni.id : s.hedef.ebeveyn);
          if (s.kaynak.iskeletSira !== undefined) setKullanilanIskelet((u) => [...u, (s.kaynak as { iskeletSira: number }).iskeletSira]);
        }
        return;
      }
      if (s.hedef) degis(tasi(p, s.kaynak.blokId, s.hedef));
      else if (s.sil) degis(cikar(p, s.kaynak.blokId)[0]);
    };
    const iptal = () => {
      bekleyen.current = null;
      setSurukleme(null);
    };
    window.addEventListener('pointermove', hareket, { passive: false });
    window.addEventListener('pointerup', birak);
    window.addEventListener('pointercancel', iptal);
    return () => {
      window.removeEventListener('pointermove', hareket);
      window.removeEventListener('pointerup', birak);
      window.removeEventListener('pointercancel', iptal);
    };
  }, [degis, dokunEkle, hedefBul]);

  const basla = (e: React.PointerEvent, kaynak: Kaynak) => {
    if (!duzenlenebilir || e.button !== 0) return;
    const t = e.target as HTMLElement;
    if (t.closest('button, select, input, [data-surukleme-yok]') && !t.closest('[data-arac]')) return;
    bekleyen.current = { kaynak, x0: e.clientX, y0: e.clientY, id: e.pointerId };
  };

  // --- Klavye -------------------------------------------------------------------
  const blokTusu = (e: React.KeyboardEvent, b: Blok) => {
    if (!duzenlenebilir || e.target !== e.currentTarget) return;
    const p = programRef.current;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      degis(cikar(p, b.id)[0]);
      return;
    }
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const k = konumBul(p, b.id);
      if (!k) return;
      const yeni = e.key === 'ArrowUp' ? k.indeks - 1 : k.indeks + 2;
      if (yeni < 0) return;
      degis(tasi(p, b.id, { ebeveyn: k.ebeveyn, indeks: yeni }));
      requestAnimationFrame(() => kokRef.current?.querySelector<HTMLElement>(`[data-blok-id="${b.id}"]`)?.focus());
      return;
    }
    if (e.key === 'Enter' && govdeliMi(b)) {
      e.preventDefault();
      setSeciliKap((s) => (s === b.id ? null : b.id));
    }
  };

  // --- Çizim --------------------------------------------------------------------
  const aktifSon = aktif?.yigin[aktif.yigin.length - 1] ?? null;
  const n = blokSayisi(program);
  const gunc = (id: string, d: Parameters<typeof guncelle>[2]) => degis(guncelle(programRef.current, id, d));
  /** Sözde kodda beyaz çiplerin açık zeminde de seçilmesi için ince çerçeve */
  const cerceve = sozde ? 'ring-1 ring-foreground/15' : '';

  // Sözde kod satır numaraları çizim sırasıyla verilir: yardımcılar satırları yukarıdan aşağı üretir. Numara program
  // alanına göre konumlanır (satırlar ve kaplar konumlanmaz), iç içe satırlarda da sol kenarda hizalı durur.
  let satirSayaci = 0;
  const satirNo = () => (
    <span aria-hidden className="absolute left-0 w-8 select-none pr-2 text-right font-mono text-[12px] font-semibold tabular-nums text-muted-foreground" data-satir-no>
      {++satirSayaci}
    </span>
  );
  const SOZDE_SATIR = `flex ${kart ? 'min-h-[46px] text-[17px]' : 'min-h-[36px] text-[15px]'} select-none flex-wrap items-center gap-x-2 gap-y-1 rounded-[8px] py-1 pl-3 pr-1.5 font-mono font-bold text-foreground`;
  /** Sözde kod satırının zemini: çalışırken şu anki satır mercan, yığındakiler hafif renkli */
  const sozdeZemini = (yiginda: boolean, simdiki: boolean, hata: boolean) =>
    simdiki ? (hata ? 'bg-[#d9534f]/15' : 'bg-ada-mercan/15') : yiginda ? 'bg-primary/[0.07]' : duzenlenebilir ? 'hover:bg-muted/70' : '';
  /** Satırın solundaki çizgi blok türünün renginde; şu anki satırda mercan */
  const sozdeCizgisi = (renk: string, simdiki = false, hata = false, vurgu?: string) =>
    [`inset ${simdiki ? 4 : 3}px 0 0 ${hata ? '#d9534f' : simdiki ? '#d9805f' : renk}`, vurgu ? `0 0 0 2px ${vurgu}` : ''].filter(Boolean).join(', ');
  /** Sözde kodda gövdenin girintisi: türün renginde ince dikey çizgi */
  const girinti = (renk: string, icerik: React.ReactNode, anahtar?: string) => (
    <div className="flex">
      <div className="flex w-[22px] shrink-0 justify-center py-1">
        <span className="w-[2px] rounded-full" style={{ background: renk, opacity: 0.45 }} />
      </div>
      <div className={`min-w-0 flex-1 py-0.5 ${anahtar && seciliKap === anahtar ? 'rounded-[8px] outline-dashed outline-2 -outline-offset-2 outline-ada-mercan' : ''}`} data-kap-govdesi={anahtar}>
        {icerik}
      </div>
    </div>
  );

  // Çizim yardımcıları düz işlevdir (bileşen değil): her çizimde yeniden bağlanmazlar, odak korunur
  const yer = (ebeveyn: string | null, indeks: number, bos = false) => {
    const anahtar = `yer-${ebeveyn ?? 'kok'}-${indeks}`;
    const hedefMi = !!surukleme?.hedef && surukleme.hedef.ebeveyn === ebeveyn && surukleme.hedef.indeks === indeks;
    if (bos) {
      return (
        <div
          key={anahtar}
          data-yer={`${ebeveyn ?? 'kok'}|${indeks}`}
          className={`my-1 flex min-h-[40px] items-center rounded-[10px] border-2 border-dashed px-3 text-[13px] font-semibold transition-colors ${hedefMi ? 'border-ada-mercan bg-ada-mercan/10 text-foreground' : 'border-foreground/15 text-muted-foreground'}`}
        >
          {duzenlenebilir ? (seciliKap === ebeveyn ? `Yeni ${sozde ? 'komutlar' : 'bloklar'} buraya eklenir` : `${sozde ? 'Komutları' : 'Blokları'} buraya bırak`) : 'Boş'}
        </div>
      );
    }
    return (
      <div key={anahtar} data-yer={`${ebeveyn ?? 'kok'}|${indeks}`} className={`relative ${surukleme ? 'h-[12px]' : 'h-[6px]'} transition-[height]`}>
        {hedefMi && <span className="absolute inset-x-0 top-1/2 h-[4px] -translate-y-1/2 rounded-full bg-ada-mercan shadow-[0_0_0_3px_rgba(217,128,95,0.25)]" />}
      </div>
    );
  };

  const liste = (l: Blok[], ebeveyn: string | null): React.ReactNode => {
    if (!l.length) return yer(ebeveyn, 0, true);
    return [
      yer(ebeveyn, 0),
      ...l.map((b, i) => (
        <React.Fragment key={b.id}>
          {blokOgesi(b, ebeveyn === null ? i + 1 : undefined)}
          {yer(ebeveyn, i + 1)}
        </React.Fragment>
      )),
    ];
  };

  const kapGovdesi = (renk: string, yiginda: boolean, anahtar: string, l: Blok[]) => {
    if (sozde) return girinti(renk, liste(l, anahtar), anahtar);
    const secili = seciliKap === anahtar;
    return (
      <div className="flex">
        <div className="w-[14px] shrink-0" style={{ background: renk }} />
        <div
          className={`min-w-0 flex-1 py-0.5 pr-1.5 ${secili ? 'outline-dashed outline-2 -outline-offset-2 outline-ada-mercan' : ''}`}
          style={{ background: `color-mix(in srgb, ${renk} ${yiginda ? 16 : 9}%, hsl(var(--card)))` }}
          data-kap-govdesi={anahtar}
        >
          {liste(l, anahtar)}
        </div>
      </div>
    );
  };

  const blokOgesi = (b: Blok, sira?: number): React.ReactNode => {
    const renk = KATEGORI_RENGI[kategori(b)];
    const yiginda = !!aktif?.yigin.includes(b.id);
    const simdiki = aktifSon === b.id;
    const hata = simdiki && !!aktif?.hata;
    const surukleniyor = surukleme?.kaynak.tur === 'tasi' && surukleme.kaynak.blokId === b.id;
    const sayim = sayimMetni(b, sayimlar?.[b.id]);
    const vurgu = vurgular?.[b.id];
    const halka = hata
      ? '0 0 0 3px hsl(var(--card)), 0 0 0 6px #d9534f'
      : simdiki
        ? '0 0 0 3px hsl(var(--card)), 0 0 0 6px #d9805f'
        : vurgu
          ? `0 0 0 3px hsl(var(--card)), 0 0 0 6px ${vurgu}`
          : undefined;
    const silDugmesi = duzenlenebilir && (
      <button
        type="button"
        data-surukleme-yok
        onClick={() => degis(cikar(programRef.current, b.id)[0])}
        className={`ml-1 hidden h-7 w-7 shrink-0 items-center justify-center rounded-full ${sozde ? 'bg-foreground/10 text-foreground hover:bg-foreground/20' : 'bg-black/15 text-white hover:bg-black/30'} focus-visible:flex group-hover/blok:flex group-focus-within/blok:flex`}
        aria-label={`${blokBasligi(b)} bloğunu sil`}
        title="Sil"
      >
        <SIMGE.kapat className="h-4 w-4" />
      </button>
    );
    const rozet = sayim && (
      <span className={`ml-auto shrink-0 rounded-full bg-white/90 px-2 py-0.5 font-sans text-[12px] font-extrabold tabular-nums text-ada-murekkep ${cerceve}`} data-sayim>
        {sayim}
      </span>
    );
    const atamaHapi = b.tur === 'ata' && (
      <span className={`${HAP} ${cerceve}`} data-surukleme-yok={duzenlenebilir || undefined}>
        {duzenlenebilir && sozluk.degiskenler.length > 1 ? (
          <label className="relative inline-flex items-center rounded-full py-0.5 pl-1.5 pr-5 text-[#8a2f55] hover:bg-black/5">
            {b.degisken}
            <SIMGE.ok className="pointer-events-none absolute right-0.5 h-3 w-3 rotate-90" />
            <select className="absolute inset-0 cursor-pointer opacity-0" value={b.degisken} onChange={(e) => gunc(b.id, { degisken: e.target.value })} aria-label={temel ? 'İşlem göstergesini seç' : 'Değişkeni seç'}>
              {sozluk.degiskenler.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <span className="px-1 text-[#8a2f55]">{b.degisken}</span>
        )}
        <span className="px-0.5 text-ada-murekkep/70">←</span>
        <IfadeCipleri ifade={b.ifade} sozluk={sozluk} duzenlenebilir={duzenlenebilir} onDegis={(ifade) => gunc(b.id, { ifade })} />
      </span>
    );
    // YAZDIR'ın ifadeleri: her biri ayrı seçilir, virgülle ayrılır
    const yazHapi = b.tur === 'yaz' && (
      <span className={`${HAP} ${cerceve}`} data-surukleme-yok={duzenlenebilir || undefined}>
        {b.ifadeler.map((ifd, j) => (
          <React.Fragment key={j}>
            {j > 0 && <span className="pr-0.5 text-ada-murekkep/70">,</span>}
            <IfadeCipleri ifade={ifd} sozluk={sozluk} duzenlenebilir={duzenlenebilir} onDegis={(yeni) => gunc(b.id, { ifadeler: b.ifadeler.map((x, k) => (k === j ? yeni : x)) })} />
          </React.Fragment>
        ))}
      </span>
    );

    if (!govdeliMi(b)) {
      let icerik: React.ReactNode;
      if (sozde) {
        // Salt okunurken sözde kod düz metindir; düzenlenirken atamanın işlenenleri çiple seçilir
        icerik =
          b.tur === 'ata' && duzenlenebilir ? (
            <>
              {temel && <span>HESAPLA</span>}
              {atamaHapi}
            </>
          ) : b.tur === 'yaz' && duzenlenebilir && !b.etiket ? (
            <>
              <span>YAZDIR</span>
              {yazHapi}
            </>
          ) : (
            <>
              {kart && b.tur === 'eylem' && <EylemSimgesi eylem={b.eylem} className="h-6 w-6 shrink-0" />}
              <span className="min-w-0 break-words">{temel && b.tur === 'ata' ? `HESAPLA ${sozdeBasligi(b)}` : sozdeBasligi(b)}</span>
            </>
          );
      } else if (b.tur === 'yaz') {
        icerik = (
          <>
            <SIMGE.yazdirCikti className="h-5 w-5 shrink-0" />
            <span>{b.etiket ? `${b.etiket}:` : 'yazdır'}</span>
            {b.etiket ? <span className={`${SABLON_HAP} tabular-nums`}>{b.ifadeler.map((i) => ifadeMetni(i)).join(', ')}</span> : yazHapi}
          </>
        );
      } else if (b.tur === 'eylem') {
        icerik = (
          <>
            <EylemSimgesi eylem={b.eylem} className={kart ? 'h-7 w-7 shrink-0' : 'h-5 w-5 shrink-0'} />
            <span className="truncate">{EYLEM_ADI[b.eylem]}</span>
          </>
        );
      } else if (b.tur === 'cagir') {
        icerik = (
          <>
            <SIMGE.komut className="h-5 w-5 shrink-0" />
            <span className="truncate tracking-[0.02em]">{b.ad}</span>
          </>
        );
      } else {
        icerik = (
          <>
            <SIMGE.degisken className="h-5 w-5 shrink-0" />
            {atamaHapi}
          </>
        );
      }
      return (
        <div
          data-blok-id={b.id}
          tabIndex={0}
          role="group"
          aria-label={blokBasligi(b)}
          onKeyDown={(e) => blokTusu(e, b)}
          onPointerDown={(e) => basla(e, { tur: 'tasi', blokId: b.id })}
          className={`group/blok outline-none transition-[box-shadow,opacity] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${duzenlenebilir ? 'cursor-grab active:cursor-grabbing' : ''} ${surukleniyor ? 'opacity-35' : ''} ${
            sozde ? `${SOZDE_SATIR} ${sozdeZemini(yiginda, simdiki, hata)}` : `flex ${kart ? 'min-h-[54px] gap-3 pl-2 text-[17px]' : 'min-h-[44px] gap-2 px-3 text-[15px]'} select-none items-center rounded-[10px] pr-3 font-bold text-white`
          }`}
          style={
            sozde
              ? { boxShadow: sozdeCizgisi(renk, simdiki, hata, vurgu), touchAction: duzenlenebilir ? 'none' : undefined }
              : { background: renk, boxShadow: halka ?? '0 1px 0 rgba(0,0,0,0.18), 0 2px 6px -2px rgba(0,0,0,0.25)', touchAction: duzenlenebilir ? 'none' : undefined }
          }
          data-aktif={simdiki || undefined}
          data-yiginda={yiginda || undefined}
          data-sozde-satir={sozde || undefined}
        >
          {sozde && satirNo()}
          {!sozde && kart && sira !== undefined && (
            <span className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full bg-white/95 px-1.5 text-[15px] font-extrabold tabular-nums text-ada-murekkep" data-adim-no>
              {sira}
            </span>
          )}
          {icerik}
          {rozet}
          {silDugmesi}
        </div>
      );
    }

    let baslikIcerigi: React.ReactNode;
    if (sozde && !duzenlenebilir) {
      baslikIcerigi = <span className="min-w-0 break-words">{sozdeBasligi(b)}</span>;
    } else if (b.tur === 'tekrarlaKez') {
      baslikIcerigi = (
        <>
          {b.kezIfade ? (
            <span className={`${HAP} ${cerceve}`} data-surukleme-yok={duzenlenebilir || undefined}>
              <IfadeCipleri ifade={b.kezIfade} sozluk={sozluk} duzenlenebilir={duzenlenebilir} onDegis={(kezIfade) => gunc(b.id, { kezIfade })} />
            </span>
          ) : duzenlenebilir ? (
            <span className={`flex items-center rounded-full bg-white/95 text-ada-murekkep ${cerceve}`} data-surukleme-yok>
              <button type="button" className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/5 disabled:opacity-40" onClick={() => gunc(b.id, { kez: b.kez - 1 })} disabled={b.kez <= KEZ_EN_AZ} aria-label="Tekrar sayısını azalt">
                <SIMGE.eksi className="h-4 w-4" />
              </button>
              <span className={`min-w-[1.6rem] text-center ${kart ? 'text-[17px]' : 'text-[15px]'} font-extrabold tabular-nums`} aria-live="polite">
                {b.kez}
              </span>
              <button type="button" className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/5 disabled:opacity-40" onClick={() => gunc(b.id, { kez: b.kez + 1 })} disabled={b.kez >= KEZ_EN_COK} aria-label="Tekrar sayısını artır">
                <SIMGE.arti className="h-4 w-4" />
              </button>
            </span>
          ) : (
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[15px] font-extrabold tabular-nums text-ada-murekkep">{b.kez}</span>
          )}
          <span>{sozde ? 'KEZ TEKRARLA' : 'kez tekrarla'}</span>
        </>
      );
    } else if (b.tur === 'tanim') {
      baslikIcerigi = sozde ? (
        <span>{sozdeBasligi(b)}</span>
      ) : (
        <>
          <span>tanımla</span>
          <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[14px] font-extrabold tracking-[0.02em] text-ada-murekkep">{b.ad}</span>
        </>
      );
    } else if (b.tur === 'icin') {
      // HER i İÇİN 1 ≤ i ≤ n TEKRARLA · HER h ∈ M İÇİN TEKRARLA: uçlar çiple seçilir, değişken ve liste şablondan gelir
      const aralik = b.liste ? (
        <span className={`${HAP} ${cerceve}`}>
          <span className="px-1 text-[#8a2f55]">{b.degisken}</span>
          <span className="text-ada-murekkep/70">∈</span>
          <span className="px-1 font-mono">{b.liste}</span>
        </span>
      ) : (
        <span className={`${HAP} ${cerceve}`} data-surukleme-yok={duzenlenebilir || undefined}>
          {b.bas && <IfadeCipleri ifade={b.bas} sozluk={sozluk} duzenlenebilir={duzenlenebilir} onDegis={(bas) => gunc(b.id, { bas })} />}
          <span className="px-0.5 text-ada-murekkep/70">≤</span>
          <span className="px-0.5 text-[#8a2f55]">{b.degisken}</span>
          <span className="px-0.5 text-ada-murekkep/70">≤</span>
          {b.son && <IfadeCipleri ifade={b.son} sozluk={sozluk} duzenlenebilir={duzenlenebilir} onDegis={(son) => gunc(b.id, { son })} />}
        </span>
      );
      baslikIcerigi = sozde ? (
        <>
          <span>HER</span>
          {b.liste ? aralik : <span className="text-[#8a2f55] dark:text-[#f0b9cf]">{b.degisken}</span>}
          <span>İÇİN</span>
          {!b.liste && aralik}
          <span>TEKRARLA</span>
        </>
      ) : (
        <>
          <span>her</span>
          {b.liste ? aralik : <span className="rounded-full bg-white/95 px-2 py-0.5 text-[14px] font-extrabold text-[#8a2f55]">{b.degisken}</span>}
          <span>için</span>
          {!b.liste && aralik}
          <span>tekrarla</span>
        </>
      );
    } else {
      const kosullar = b.tur === 'eger' ? kosulSecenekleri.eger : kosulSecenekleri.kadar;
      const kosul = b.kosul;
      const kosulMetinleri = sozde ? (b.tur === 'eger' ? SOZDE_KOSUL_EGER : SOZDE_KOSUL_KADAR) : b.tur === 'eger' ? KOSUL_EGER : KOSUL_KADAR;
      const kosulCipi =
        typeof kosul !== 'string' ? (
          <KosulHapi kosul={kosul} sozluk={sozluk} duzenlenebilir={duzenlenebilir} onDegis={(k) => gunc(b.id, { kosul: k })} cerceve={cerceve} buyuk={sozde} />
        ) : (
          <KosulCipi kosul={kosul} metin={kosulMetinleri} secenekler={duzenlenebilir ? kosullar : []} onSec={(k) => gunc(b.id, { kosul: k })} sade={sozde} cerceve={cerceve} />
        );
      baslikIcerigi = sozde ? (
        <>
          {b.tur === 'eger' && <span>EĞER</span>}
          {kosulCipi}
          <span>{b.tur === 'eger' ? 'İSE' : typeof kosul !== 'string' ? 'OLANA KADAR TEKRARLA' : 'TEKRARLA'}</span>
        </>
      ) : (
        <>
          {b.tur === 'eger' && <span>eğer</span>}
          {kosulCipi}
          {typeof kosul !== 'string' && <span>{b.tur === 'eger' ? 'ise' : 'olana kadar'}</span>}
          {b.tur === 'tekrarlaKadar' && <span>tekrarla</span>}
        </>
      );
    }
    const kapSec = (anahtar: string) => (e: React.MouseEvent) => {
      if (!duzenlenebilir || (e.target as HTMLElement).closest('button, select, input, [data-ifade-secimi]') || performance.now() - sonBirakma.current < 250) return;
      setSeciliKap((s) => (s === anahtar ? null : anahtar));
    };

    if (sozde) {
      // Satırlar yukarıdan aşağı sırayla kurulur (satır numaraları bu sırayla verilir)
      const baslikSatiri = (
        <div
          onPointerDown={(e) => basla(e, { tur: 'tasi', blokId: b.id })}
          onClick={kapSec(b.id)}
          className={`${SOZDE_SATIR} ${sozdeZemini(yiginda, simdiki, hata)} ${duzenlenebilir ? 'cursor-grab active:cursor-grabbing' : ''}`}
          style={{ boxShadow: sozdeCizgisi(renk, simdiki, hata, vurgu), touchAction: duzenlenebilir ? 'none' : undefined }}
        >
          {satirNo()}
          {baslikIcerigi}
          {rozet}
          {silDugmesi}
        </div>
      );
      const govde = kapGovdesi(renk, yiginda, b.id, b.govde);
      const degilse = b.tur === 'eger' && b.degilse && (
        <>
          <div onClick={kapSec(b.id + DEGILSE)} className={`${SOZDE_SATIR} ${duzenlenebilir ? 'cursor-pointer hover:bg-muted/70' : ''}`} style={{ boxShadow: sozdeCizgisi(renk) }} data-degilse>
            {satirNo()}
            DEĞİLSE
          </div>
          {kapGovdesi(renk, yiginda, b.id + DEGILSE, b.degilse)}
        </>
      );
      const kapanis = (
        <div className={SOZDE_SATIR} style={{ boxShadow: sozdeCizgisi(renk) }} data-kapanis>
          {satirNo()}
          {sozdeKapanisi(b)}
        </div>
      );
      return (
        <div
          data-blok-id={b.id}
          tabIndex={0}
          role="group"
          aria-label={blokBasligi(b)}
          onKeyDown={(e) => blokTusu(e, b)}
          className={`group/blok rounded-[8px] outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${surukleniyor ? 'opacity-35' : ''}`}
          data-aktif={simdiki || undefined}
          data-yiginda={yiginda || undefined}
          data-secili-kap={seciliKap === b.id || undefined}
          data-sozde-satir
        >
          {baslikSatiri}
          {govde}
          {degilse}
          {kapanis}
        </div>
      );
    }

    const baslikSimgesi =
      b.tur === 'eger' ? <SIMGE.eger className="h-5 w-5 shrink-0" /> : b.tur === 'tekrarlaKadar' ? <SIMGE.tekrarlaKadar className="h-5 w-5 shrink-0" /> : b.tur === 'tanim' ? <SIMGE.komut className="h-5 w-5 shrink-0" /> : <SIMGE.tekrarlaKez className="h-5 w-5 shrink-0" />;

    return (
      <div
        data-blok-id={b.id}
        tabIndex={0}
        role="group"
        aria-label={blokBasligi(b)}
        onKeyDown={(e) => blokTusu(e, b)}
        className={`group/blok rounded-[12px] outline-none transition-[box-shadow,opacity] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${surukleniyor ? 'opacity-35' : ''}`}
        style={{ boxShadow: halka ?? '0 1px 0 rgba(0,0,0,0.16), 0 2px 8px -3px rgba(0,0,0,0.28)' }}
        data-aktif={simdiki || undefined}
        data-yiginda={yiginda || undefined}
        data-secili-kap={seciliKap === b.id || undefined}
      >
        <div
          onPointerDown={(e) => basla(e, { tur: 'tasi', blokId: b.id })}
          onClick={kapSec(b.id)}
          className={`flex min-h-[46px] select-none flex-wrap items-center gap-x-2 gap-y-1 rounded-t-[12px] px-3 py-1.5 ${kart ? 'text-[17px]' : 'text-[15px]'} font-bold text-white ${duzenlenebilir ? 'cursor-grab active:cursor-grabbing' : ''}`}
          style={{ background: renk, touchAction: duzenlenebilir ? 'none' : undefined }}
        >
          {kart && sira !== undefined && (
            <span className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full bg-white/95 px-1.5 text-[15px] font-extrabold tabular-nums text-ada-murekkep" data-adim-no>
              {sira}
            </span>
          )}
          {baslikSimgesi}
          {baslikIcerigi}
          {rozet}
          {silDugmesi}
        </div>
        {kapGovdesi(renk, yiginda, b.id, b.govde)}
        {b.tur === 'eger' && b.degilse && (
          <>
            <div
              onClick={kapSec(b.id + DEGILSE)}
              className={`flex min-h-[34px] select-none items-center gap-2 px-3 text-[14px] font-bold text-white ${duzenlenebilir ? 'cursor-pointer' : ''}`}
              style={{ background: renk }}
              data-degilse
            >
              <SIMGE.degilse className="h-[18px] w-[18px] shrink-0" />
              değilse
            </div>
            {kapGovdesi(renk, yiginda, b.id + DEGILSE, b.degilse)}
          </>
        )}
        <div className="h-[12px] rounded-b-[12px]" style={{ background: renk }} />
      </div>
    );
  };

  // Araç kutusu çipleri
  const kutu = iskelet ?? aracKutusu;
  const iskeletModu = !!iskelet;

  const surukleneniGoster = () => {
    if (!surukleme) return null;
    const k = surukleme.kaynak;
    let icerik: React.ReactNode;
    if (k.tur === 'yeni') icerik = <SablonCipi s={k.sablon} sozde={sozde} temel={temel} />;
    else {
      const b = findBlok(program, k.blokId);
      const ic = b ? [...bloklar([b])].length - 1 : 0;
      icerik = b ? <SablonCipi s={blokSablonu(b)} ek={ic ? `+${ic}` : undefined} sozde={sozde} temel={temel} /> : null;
    }
    return createPortal(
      <div style={{ position: 'fixed', left: surukleme.x + 10, top: surukleme.y + 8, pointerEvents: 'none', zIndex: 2147483000, transform: 'rotate(-2deg)' }} data-surukleme-hayali>
        <div className={surukleme.sil ? 'opacity-60' : ''}>{icerik}</div>
        {surukleme.sil && <div className="mt-1 rounded-full bg-ada-mercan px-2.5 py-1 text-[12px] font-bold text-white shadow">Bırakınca silinir</div>}
      </div>,
      document.body
    );
  };

  /** Boş programın bırakma alanı (sözde kodda BAŞLA ile BİTİR arasında) */
  const bosProgram = (indeks: number) => (
    <div
      data-yer={`kok|${indeks}`}
      className={`mt-1 flex ${sozde ? 'min-h-[96px]' : 'min-h-[120px]'} flex-col items-center justify-center gap-1 rounded-[14px] border-2 border-dashed px-4 text-center transition-colors ${surukleme?.hedef && surukleme.hedef.ebeveyn === null && surukleme.hedef.indeks === indeks ? 'border-ada-mercan bg-ada-mercan/10' : 'border-foreground/15'}`}
    >
      <span className="text-[15px] font-bold text-foreground">{!duzenlenebilir ? 'Program yok' : ilkokul ? `Henüz ${sozde ? 'komut' : kart ? 'kart' : 'blok'} dizmedin` : 'Program boş'}</span>
      {duzenlenebilir && (
        <span className={`${kart ? 'text-[15px]' : 'text-[13px]'} font-medium text-muted-foreground`}>
          {sozde ? 'Yukarıdaki komutlardan birine dokun ya da komutu buraya sürükle.' : kart ? 'Yukarıdaki kartlardan birine dokun ya da kartı buraya sürükle.' : 'Yukarıdaki bloklardan birini buraya sürükle ya da bloğa dokun.'}
        </span>
      )}
    </div>
  );

  /** Sözde kodun kökü: komut tanımları BAŞLA'dan önce (ders kitabı düzeni), ana program BAŞLA … BİTİR arasında */
  const sozdeKok = () => {
    const tanimlar: [Blok, number][] = [];
    const ana: [Blok, number][] = [];
    program.forEach((b, i) => (b.tur === 'tanim' ? tanimlar : ana).push([b, i]));
    // Yerler programdaki sırayı izler: bir satırın ardındaki yer onun sırası + 1 (öbür gruptaki satırlar araya girse de)
    const grup = (l: [Blok, number][]) => [
      yer(null, l[0][1]),
      ...l.map(([b, i]) => (
        <React.Fragment key={b.id}>
          {blokOgesi(b)}
          {yer(null, i + 1)}
        </React.Fragment>
      )),
    ];
    const kenar = 'hsl(var(--foreground) / 0.3)';
    const yapi = (metin: string) => (
      <div className={SOZDE_SATIR} style={{ boxShadow: sozdeCizgisi(kenar) }} data-yapi-satiri>
        {satirNo()}
        {metin}
      </div>
    );
    return (
      <>
        {tanimlar.length > 0 && <div className="mb-2">{grup(tanimlar)}</div>}
        {yapi('BAŞLA')}
        {girinti(kenar, ana.length ? grup(ana) : bosProgram(program.length))}
        {yapi('BİTİR')}
      </>
    );
  };

  return (
    <div ref={kokRef} className="flex h-full min-h-0 flex-col" data-blok-duzenleyici data-sozde-kod={sozde || undefined}>
      {duzenlenebilir && kutu.length > 0 && (
        <div ref={kutuRef} className={`max-h-[32%] shrink-0 overflow-y-auto border-b border-border px-3 ${kompakt ? 'py-2' : 'py-3'} ${surukleme?.sil ? 'bg-ada-mercan/10' : ''}`} data-arac-kutusu>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="text-[13px] font-extrabold uppercase tracking-[0.06em] text-muted-foreground">{iskeletModu ? 'Gereken bloklar' : kutuBasligi}</h3>
            <span className="text-[12px] font-semibold text-muted-foreground">{surukleme?.sil ? 'Silmek için buraya bırak' : 'Sürükle ya da dokun'}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {kutu.map((s, i) => {
              const kullanildi = iskeletModu && kullanilanIskelet.includes(i);
              return (
                <button
                  key={`${sablonAnahtari(s)}-${i}`}
                  type="button"
                  data-arac={sablonAnahtari(s)}
                  disabled={kullanildi}
                  onPointerDown={(e) => basla(e, { tur: 'yeni', sablon: s, iskeletSira: iskeletModu ? i : undefined })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      dokunEkle(s, iskeletModu ? i : undefined);
                    }
                  }}
                  // Dokunmatikte 40 px'lik çipin üstünden ve altından 2'şer px taşan alanla 44 px
                  className="relative rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-30 [@media(pointer:coarse)]:after:absolute [@media(pointer:coarse)]:after:inset-x-0 [@media(pointer:coarse)]:after:-inset-y-[2px] [@media(pointer:coarse)]:after:content-['']"
                  style={{ touchAction: 'none' }}
                  aria-label={`${blokBasligi(s)} bloğunu ekle`}
                >
                  <SablonCipi s={s} buyuk={kart} sozde={sozde} temel={temel} />
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="flex items-center justify-between gap-2 px-3 pt-3">
        <h3 className="text-[13px] font-extrabold uppercase tracking-[0.06em] text-muted-foreground">{baslik}</h3>
        <span className="flex items-center gap-2">
          {ek}
          <span className="text-[12px] font-bold tabular-nums text-muted-foreground" data-blok-sayisi>
            {n} {kart ? 'kart' : 'blok'}
            {enFazlaBlok !== undefined ? ` · en çok ${enFazlaBlok}` : ''}
          </span>
        </span>
      </div>
      <div
        ref={alanRef}
        className={`relative min-h-0 flex-1 overflow-auto ${sozde ? 'pl-9 pr-3' : 'px-3'} pb-4 pt-1`}
        data-program-alani
        onClick={(e) => {
          if (e.target === e.currentTarget) setSeciliKap(null);
        }}
      >
        {sozde ? sozdeKok() : program.length === 0 ? bosProgram(0) : liste(program, null)}
      </div>
      {typeof document !== 'undefined' && surukleneniGoster()}
    </div>
  );
}

/** `sade` (sözde kod): simgesiz; seçenek yoksa çip değil düz yazı */
function KosulCipi({ kosul, metin, secenekler, onSec, sade = false, cerceve = '' }: { kosul: KosulTuru; metin: Record<KosulTuru, string>; secenekler: KosulTuru[]; onSec: (k: Kosul) => void; sade?: boolean; cerceve?: string }) {
  const icerik = (
    <>
      {!sade && <KosulSimgesi kosul={kosul} className="h-[18px] w-[18px] shrink-0" />}
      <span>{metin[kosul]}</span>
    </>
  );
  if (secenekler.length <= 1) {
    if (sade) return <span>{metin[kosul]}</span>;
    return <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[14px] font-extrabold text-ada-murekkep">{icerik}</span>;
  }
  return (
    <label className={`relative inline-flex items-center gap-1.5 rounded-full bg-white/95 py-1 pl-2.5 pr-7 text-[14px] font-extrabold text-ada-murekkep ${cerceve}`} data-surukleme-yok>
      {icerik}
      <SIMGE.ok className="pointer-events-none absolute right-2 h-3.5 w-3.5 rotate-90" />
      <select className="absolute inset-0 cursor-pointer opacity-0" value={kosul} onChange={(e) => onSec(e.target.value as KosulTuru)} aria-label="Koşulu seç">
        {secenekler.map((k) => (
          <option key={k} value={k}>
            {metin[k]}
          </option>
        ))}
      </select>
    </label>
  );
}

const SABLON_HAP = 'inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[14px] font-extrabold text-ada-murekkep';

/** Araç kutusu ve sürükleme hayali için tek parça blok görünümü; `sozde`: blokun sözde kod satırı. */
export function SablonCipi({ s, ek, buyuk = false, sozde = false, temel = false }: { s: BlokSablonu; ek?: string; buyuk?: boolean; sozde?: boolean; temel?: boolean }) {
  const renk = KATEGORI_RENGI[kategori(s)];
  const govdeli = s.tur === 'tekrarlaKez' || s.tur === 'tekrarlaKadar' || s.tur === 'eger' || s.tur === 'tanim' || s.tur === 'icin';
  if (sozde) {
    return (
      <span
        className={`inline-flex select-none items-center gap-2 rounded-[8px] border border-border bg-card pr-3 font-mono font-bold text-foreground ${buyuk ? 'min-h-[52px] pl-3.5 text-[17px]' : 'min-h-[40px] pl-3 text-[14.5px]'}`}
        style={{ boxShadow: `inset 4px 0 0 ${renk}, 0 1px 2px rgba(0,0,0,0.08)` }}
      >
        {buyuk && s.tur === 'eylem' && <EylemSimgesi eylem={s.eylem} className="h-6 w-6 shrink-0" />}
        {temel && s.tur === 'ata' ? `HESAPLA ${sozdeBasligi(s)}` : sozdeBasligi(s)}
        {s.tur === 'eger' && s.degilse && <span className="text-[13px] opacity-70">/ DEĞİLSE</span>}
        {ek && <span className="rounded-full bg-foreground/10 px-1.5 font-sans text-[12px]">{ek}</span>}
      </span>
    );
  }
  let icerik: React.ReactNode;
  switch (s.tur) {
    case 'eylem':
      icerik = (
        <>
          <EylemSimgesi eylem={s.eylem} className={buyuk ? 'h-7 w-7 shrink-0' : 'h-5 w-5 shrink-0'} />
          {EYLEM_ADI[s.eylem]}
        </>
      );
      break;
    case 'tekrarlaKez':
      icerik = (
        <>
          <SIMGE.tekrarlaKez className="h-5 w-5 shrink-0" />
          <span className={`${SABLON_HAP} tabular-nums`}>{kezMetni(s)}</span>
          kez tekrarla
        </>
      );
      break;
    case 'tekrarlaKadar':
      icerik = (
        <>
          <SIMGE.tekrarlaKadar className="h-5 w-5 shrink-0" />
          <span className={SABLON_HAP}>
            {typeof s.kosul === 'string' && <KosulSimgesi kosul={s.kosul} className="h-4 w-4" />}
            {typeof s.kosul === 'string' ? KOSUL_KADAR[s.kosul] : `${kosulYazisi(s.kosul, false)} olana kadar`}
          </span>
          tekrarla
        </>
      );
      break;
    case 'eger':
      icerik = (
        <>
          <SIMGE.eger className="h-5 w-5 shrink-0" />
          eğer
          <span className={SABLON_HAP}>
            {typeof s.kosul === 'string' && <KosulSimgesi kosul={s.kosul} className="h-4 w-4" />}
            {typeof s.kosul === 'string' ? KOSUL_EGER[s.kosul] : `${kosulYazisi(s.kosul, false)} ise`}
          </span>
          {s.degilse && <span className="text-[13px] opacity-90">/ değilse</span>}
        </>
      );
      break;
    case 'icin':
      icerik = (
        <>
          <SIMGE.tekrarlaKez className="h-5 w-5 shrink-0" />
          her
          <span className={SABLON_HAP}>{s.liste ? `${s.degisken} ∈ ${s.liste}` : s.degisken}</span>
          için
          {!s.liste && <span className={`${SABLON_HAP} tabular-nums`}>{icinAraligi(s)}</span>}
        </>
      );
      break;
    case 'yaz':
      icerik = (
        <>
          <SIMGE.yazdirCikti className="h-5 w-5 shrink-0" />
          {s.etiket ? `${s.etiket}:` : 'yazdır'}
          <span className={`${SABLON_HAP} tabular-nums`}>{s.ifadeler.map((i) => ifadeMetni(i)).join(', ')}</span>
        </>
      );
      break;
    case 'ata':
      icerik = (
        <>
          <SIMGE.degisken className="h-5 w-5 shrink-0" />
          <span className={`${SABLON_HAP} tabular-nums`}>
            <span className="text-[#8a2f55]">{s.degisken}</span> ← {ifadeMetni(s.ifade)}
          </span>
        </>
      );
      break;
    case 'tanim':
      icerik = (
        <>
          <SIMGE.komut className="h-5 w-5 shrink-0" />
          tanımla
          <span className={SABLON_HAP}>{s.ad}</span>
        </>
      );
      break;
    case 'cagir':
      icerik = (
        <>
          <SIMGE.komut className="h-5 w-5 shrink-0" />
          <span className="tracking-[0.02em]">{s.ad}</span>
        </>
      );
      break;
  }
  return (
    <span
      className={`inline-flex select-none items-center font-bold text-white ${buyuk ? 'min-h-[56px] gap-2.5 px-4 text-[17px]' : 'min-h-[44px] gap-2 px-3 text-[15px]'} ${govdeli ? 'rounded-[10px] border-b-[6px]' : 'rounded-[10px]'}`}
      style={{ background: renk, borderBottomColor: govdeli ? 'rgba(0,0,0,0.22)' : undefined, boxShadow: '0 1px 0 rgba(0,0,0,0.18), 0 3px 8px -3px rgba(0,0,0,0.3)' }}
    >
      {icerik}
      {ek && <span className="rounded-full bg-black/20 px-1.5 text-[12px]">{ek}</span>}
    </span>
  );
}

function findBlok(p: Program, id: string): Blok | null {
  for (const b of bloklar(p)) if (b.id === id) return b;
  return null;
}

function blokSablonu(b: Blok): BlokSablonu {
  switch (b.tur) {
    case 'eylem':
      return { tur: 'eylem', eylem: b.eylem };
    case 'tekrarlaKez':
      return b.kezIfade ? { tur: 'tekrarlaKez', kez: b.kez, kezIfade: b.kezIfade } : { tur: 'tekrarlaKez', kez: b.kez };
    case 'tekrarlaKadar':
      return { tur: 'tekrarlaKadar', kosul: b.kosul };
    case 'eger':
      return { tur: 'eger', kosul: b.kosul, degilse: !!b.degilse };
    case 'ata':
      return { tur: 'ata', degisken: b.degisken, ifade: b.ifade };
    case 'tanim':
      return { tur: 'tanim', ad: b.ad };
    case 'cagir':
      return { tur: 'cagir', ad: b.ad };
    case 'icin':
      return b.liste ? { tur: 'icin', degisken: b.degisken, liste: b.liste } : { tur: 'icin', degisken: b.degisken, bas: b.bas, son: b.son };
    case 'yaz':
      return { tur: 'yaz', ifadeler: b.ifadeler, etiket: b.etiket };
  }
}
