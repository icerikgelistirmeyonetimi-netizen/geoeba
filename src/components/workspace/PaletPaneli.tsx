'use client';

/**
 * ALTTAKİ PALET PANELİ (kullanıcı, 7 Aralık 2026; kurallar ve kayıt: paletler.ts). Tuvalin altında tek şerittir:
 *
 *   [palet adı ▴]  ‹ [araç] [araç] [araç] … ›                 [+] [kalem] [×]
 *
 *  - Araçlar hep TEK SATIRDIR (kullanıcı, aynı gün: "araç çubuğu tek satır olsun"): sığmayınca yana kayar (‹ › düğmeleri,
 *    fare tekerleği, parmakla kaydırma).
 *  - Düğmeler YALNIZ SİMGEDİR; üzerine gelince ad balonu açılır (kullanıcı, aynı gün: "yazı yerine sadece ikonlar olsa,
 *    üzerine gelindiğinde tooltip açılsa"). Klavyeyle odaklanınca ve dokunmatikte basılı tutunca da açılır.
 *  - Palet adı: paletlerim listesi (seç) ve "Yeni palet oluştur".
 *  - Araç düğmesi: aracı seçer (araç çubuğundaki düğmeyle aynı iş).
 *  - Araç ekle: bütün araçların listesi yukarı açılır; dokununca eklenir, yeniden dokununca çıkar. Araç çubuğundaki
 *    satırların "+" düğmesi ve satırı panele sürüklemek de ekler (PaleteEkle.tsx).
 *  - Düzenle: ad yazılır, araçlar sürüklenerek yer değiştirir, × ile çıkar; palet silinir. Araç seçilmez.
 *
 * Şeridi araç çubuğu çizer (Toolbar / Toolbar3D: araçlar, etkin araç ve seçme işi onlardadır) ve WorkspaceView'daki
 * yuvaya (data-palet-yuvasi) yerleştirir: 2B ile 3B arasında geçince aynı panel o boyutun araçlarını gösterir.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, ChevronUp, PanelBottom, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import {
  PALET_ADI_SINIRI,
  PALET_SINIRI,
  PALET_SURUKLEME_TURU,
  birakmaSirasi,
  duzenlemeAyarla,
  enYakinKutu,
  paletAdlandir,
  paletAnahtari,
  paletPaneliniAcKapat,
  paletSec,
  paletSil,
  paleteEkle,
  paletteTasi,
  palettekiniDegistir,
  palettenCikar,
  paletleriGuncelle,
  seciliPalet,
  usePaletler,
  yeniPaletEkle,
  type Kutu,
  type PaletBoyutu,
} from './paletler';

export interface PaletPaneliAraci {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  iconColor: string;
  ikinciGorunum?: true;
}

export interface PaletPaneliProps {
  boyut: PaletBoyutu;
  /** Araç çubuğundaki (kademeye göre süzülmüş) gruplar */
  gruplar: readonly { id: string; name: string; tools: readonly PaletPaneliAraci[] }[];
  etkinMi: (aracId: string) => boolean;
  onAracSec: (aracId: string) => void;
  /** Sunucu çiziminde ya da testte açık gelecek bölüm */
  baslangic?: 'secici' | 'liste';
}

/** Ad balonu: düğmenin ortasının üstünde; panelin kenarına yakınsa o kenara yaslanır, ekrandan taşmaz */
export interface PaletIpucu { metin: string; hiza: 'sol' | 'orta' | 'sag'; uzaklik: number }
const IPUCU_YARI_GENISLIK = 120;
const IPUCU_KENAR = 8;
export function ipucuYeri(panel: { left: number; right: number }, dugme: { left: number; right: number }): Omit<PaletIpucu, 'metin'> {
  const orta = (dugme.left + dugme.right) / 2 - panel.left;
  if (orta < IPUCU_YARI_GENISLIK) return { hiza: 'sol', uzaklik: Math.max(IPUCU_KENAR, dugme.left - panel.left) };
  if (panel.right - panel.left - orta < IPUCU_YARI_GENISLIK) return { hiza: 'sag', uzaklik: Math.max(IPUCU_KENAR, panel.right - dugme.right) };
  return { hiza: 'orta', uzaklik: orta };
}

/** Sürükleme bu kadar (px) ilerlemeden başlamaz: dokunma, sürükleme sayılmaz */
const SURUKLEME_ESIGI = 6;

/** Sürüklenen araç satırın kenarına bu kadar (px) yaklaşınca satır kendiliğinden kayar */
const KENAR_KAYDIRMA = 36;

interface Surukleme {
  anahtar: string;
  sira: number;
  hedef: number;
  dx: number;
  /** Düğmelerin satır içindeki (kaydırmadan bağımsız) yerleri */
  kutular: Kutu[];
}

interface IpucuOlaylari {
  onPointerEnter: (olay: React.PointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
  onFocus: (olay: React.FocusEvent<HTMLElement>) => void;
  onBlur: () => void;
}

const DUGME =
  'inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
const SIMGE = 'flex h-6 w-6 shrink-0 items-center justify-center text-sm font-bold [&>svg]:h-6 [&>svg]:w-6 [&>svg]:shrink-0';
/** Araç düğmesi: yalnız simge (adı balonda); düzenlemede simge sol alta çekilir, sağ üst köşe çıkarma düğmesinindir */
const KARO = 'h-[52px] w-[52px] basik:h-11 basik:w-11 [@container(max-width:519px)]:h-11 [@container(max-width:519px)]:w-11 shrink-0 rounded-xl flex select-none';
const ACILIR = 'absolute bottom-full z-50 mb-1.5 rounded-xl border border-border/90 bg-popover text-popover-foreground shadow-2xl animate-in fade-in-0 zoom-in-95 duration-100';

export function PaletPaneli({ boyut, gruplar, etkinMi, onAracSec, baslangic }: PaletPaneliProps) {
  const durum = usePaletler();
  const palet = seciliPalet(durum);
  const { duzenleme } = durum;
  const setDuzenleme = (acik: boolean) => paletleriGuncelle((d) => duzenlemeAyarla(d, acik));
  const [acilir, setAcilir] = useState<'liste' | 'secici' | null>(baslangic ?? null);
  const [arama, setArama] = useState('');
  const [silmeOnayi, setSilmeOnayi] = useState(false);
  const [adTaslagi, setAdTaslagi] = useState<string | null>(null);
  const [birakmaAlani, setBirakmaAlani] = useState(false);
  const [surukleme, setSurukleme] = useState<Surukleme | null>(null);
  const [ipucu, setIpucu] = useState<PaletIpucu | null>(null);
  const basilan = useRef<{ isaretci: number; x: number; kaydirma: number; anahtar: string; sira: number } | null>(null);
  /** Satır sığmıyor mu; hangi yana kaydırılabilir */
  const [tasma, setTasma] = useState({ sol: false, sag: false });
  const kokRef = useRef<HTMLElement>(null);
  const karolarRef = useRef<HTMLDivElement>(null);

  /** Araç kimliği → araç (ikinci görünüm satırı asıl satırın yerine geçmez) */
  const araclar = useMemo(() => {
    const harita = new Map<string, PaletPaneliAraci>();
    for (const grup of gruplar) {
      for (const arac of grup.tools) {
        const anahtar = paletAnahtari(boyut, arac.id);
        if (!harita.has(anahtar) || !arac.ikinciGorunum) harita.set(anahtar, arac);
      }
    }
    return harita;
  }, [gruplar, boyut]);
  const gorunenler = (palet?.araclar ?? []).filter((a) => araclar.has(a));

  // Palet değişince yarım kalan ad ve silme onayı bırakılır
  useEffect(() => {
    setAdTaslagi(null);
    setSilmeOnayi(false);
  }, [palet?.id, duzenleme]);

  // Panel kapanınca (menüden, araç çubuğundan) açık liste de kapanır
  useEffect(() => {
    if (!durum.acik) setAcilir(null);
  }, [durum.acik]);

  // Açılan liste dışarı dokununca ya da Esc ile kapanır
  useEffect(() => {
    if (!acilir) return;
    const disari = (olay: PointerEvent) => {
      if (!kokRef.current?.contains(olay.target as Node)) setAcilir(null);
    };
    const tus = (olay: KeyboardEvent) => {
      if (olay.key === 'Escape') setAcilir(null);
    };
    document.addEventListener('pointerdown', disari, true);
    document.addEventListener('keydown', tus);
    return () => {
      document.removeEventListener('pointerdown', disari, true);
      document.removeEventListener('keydown', tus);
    };
  }, [acilir]);

  // Satır sığmayınca ‹ › düğmeleri çıkar
  useEffect(() => {
    const satir = karolarRef.current;
    if (!satir) return;
    const olc = () => {
      setIpucu(null); // düğmeler kayınca balon yanlış yerde kalmasın
      const sol = satir.scrollLeft > 1;
      const sag = satir.scrollLeft + satir.clientWidth < satir.scrollWidth - 1;
      setTasma((o) => (o.sol === sol && o.sag === sag ? o : { sol, sag }));
    };
    olc();
    satir.addEventListener('scroll', olc, { passive: true });
    const gozcu = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(olc);
    gozcu?.observe(satir);
    return () => {
      satir.removeEventListener('scroll', olc);
      gozcu?.disconnect();
    };
  }, [durum.acik, palet?.id, gorunenler.length, duzenleme]);

  // Düğme değişince ya da yerinden kalkınca (çıkarıldı, mod değişti, liste açıldı) balonu kapanır
  useEffect(() => {
    setIpucu(null);
  }, [durum.acik, palet?.id, gorunenler.length, duzenleme, acilir]);

  // Sona eklenen araç görünür yere gelir
  const sonArac = useRef<{ palet?: string; arac?: string; sayi: number }>({ sayi: 0 });
  useEffect(() => {
    const onceki = sonArac.current;
    const simdi = { palet: palet?.id, arac: gorunenler[gorunenler.length - 1], sayi: gorunenler.length };
    sonArac.current = simdi;
    const satir = karolarRef.current;
    if (satir && onceki.palet === simdi.palet && simdi.sayi > onceki.sayi && simdi.arac !== onceki.arac) satir.scrollLeft = satir.scrollWidth;
  });

  if (!durum.acik) return null;

  const ipucuGoster = (dugme: Element, metin: string) => {
    const panel = kokRef.current;
    if (panel && !surukleme) setIpucu({ metin, ...ipucuYeri(panel.getBoundingClientRect(), dugme.getBoundingClientRect()) });
  };
  const ipucuGizle = () => setIpucu(null);
  /** Simge düğmesinin ad balonu: fare üzerine gelince, parmak basılıyken, klavyeyle odaklanınca */
  const ipucuOlaylari = (metin: string): IpucuOlaylari => ({
    onPointerEnter: (olay) => ipucuGoster(olay.currentTarget, metin),
    onPointerLeave: ipucuGizle,
    onFocus: (olay) => {
      if (olay.target === olay.currentTarget && olay.currentTarget.matches(':focus-visible')) ipucuGoster(olay.currentTarget, metin);
    },
    onBlur: ipucuGizle,
  });

  const kaydir = (yon: 1 | -1) => {
    const satir = karolarRef.current;
    satir?.scrollBy({ left: yon * satir.clientWidth * 0.8, behavior: 'smooth' });
  };

  const paletOlustur = () => {
    yeniPaletEkle();
    setArama('');
    setAcilir('secici');
  };

  const adiUygula = () => {
    if (palet && adTaslagi !== null) paletleriGuncelle((d) => paletAdlandir(d, palet.id, adTaslagi));
    setAdTaslagi(null);
  };

  const tasi = (anahtar: string, yeniSira: number) => {
    if (palet) paletleriGuncelle((d) => paletteTasi(d, palet.id, gorunenler, anahtar, yeniSira));
  };
  const cikar = (anahtar: string) => {
    if (palet) paletleriGuncelle((d) => palettenCikar(d, palet.id, anahtar));
  };

  const sil = () => {
    if (palet) paletleriGuncelle((d) => paletSil(d, palet.id));
    setAcilir(null);
  };

  /* -------- Düzenlemede sürükleyerek sıralama (fare, dokunma, kalem) -------- */

  const karoKutulari = (): Kutu[] =>
    [...(karolarRef.current?.querySelectorAll<HTMLElement>('[data-palet-araci]') ?? [])].map((k) => k.getBoundingClientRect());

  const basildi = (olay: React.PointerEvent<HTMLElement>, anahtar: string, sira: number) => {
    if (olay.button !== 0) return;
    basilan.current = { isaretci: olay.pointerId, x: olay.clientX, kaydirma: karolarRef.current?.scrollLeft ?? 0, anahtar, sira };
    olay.currentTarget.setPointerCapture(olay.pointerId);
  };
  const suruklendi = (olay: React.PointerEvent<HTMLElement>) => {
    const b = basilan.current;
    const satir = karolarRef.current;
    if (!b || !satir || b.isaretci !== olay.pointerId) return;
    if (!surukleme && Math.abs(olay.clientX - b.x) < SURUKLEME_ESIGI) return;
    // Yerler sürükleme başlarken bir kez, satır içinde ölçülür: düğmeler yalnız kaydırılarak (transform) gösterilir
    if (!surukleme) ipucuGizle();
    const kutular = surukleme?.kutular ?? karoKutulari().map((k) => ({ left: k.left + b.kaydirma, top: k.top, width: k.width, height: k.height }));
    // Kenara gelince satır kayar
    const kenar = satir.getBoundingClientRect();
    if (olay.clientX < kenar.left + KENAR_KAYDIRMA) satir.scrollLeft -= 14;
    else if (olay.clientX > kenar.right - KENAR_KAYDIRMA) satir.scrollLeft += 14;
    // Araç yalnız yana, ilk ve son düğmenin yerleri arasında gider
    const ilk = kutular[0].left - kutular[b.sira].left;
    const son = kutular[kutular.length - 1].left - kutular[b.sira].left;
    const dx = Math.max(ilk, Math.min(son, olay.clientX - b.x + satir.scrollLeft - b.kaydirma));
    const orta = kutular[b.sira].left + kutular[b.sira].width / 2 + dx;
    const hedef = enYakinKutu(kutular, orta, kutular[b.sira].top + kutular[b.sira].height / 2);
    setSurukleme({ anahtar: b.anahtar, sira: b.sira, hedef, dx, kutular });
  };
  const birakildi = (uygula: boolean) => {
    if (uygula && surukleme) tasi(surukleme.anahtar, surukleme.hedef);
    basilan.current = null;
    setSurukleme(null);
  };

  /** Sürüklenirken düğmenin kayması: sürüklenen işaretçiyi izler, ötekiler yeni yerlerine kayar */
  const kayma = (sira: number): React.CSSProperties | undefined => {
    if (!surukleme) return undefined;
    const { sira: eski, hedef, dx, kutular } = surukleme;
    if (sira === eski) return { transform: `translateX(${dx}px)`, zIndex: 10 };
    const yeni = sira > eski && sira <= hedef ? sira - 1 : sira < eski && sira >= hedef ? sira + 1 : sira;
    return {
      transform: `translateX(${kutular[yeni].left - kutular[sira].left}px)`,
      transition: 'transform 150ms ease',
    };
  };

  const karoTusu = (olay: React.KeyboardEvent, anahtar: string, sira: number) => {
    const yon = olay.key === 'ArrowLeft' ? -1 : olay.key === 'ArrowRight' ? 1 : 0;
    const cikarma = olay.key === 'Delete' || olay.key === 'Backspace';
    if (!yon && !cikarma) return;
    // Aynı tuşlar tuvaldeki seçili nesneyi taşır ve siler: tuvale geçmesin
    olay.preventDefault();
    olay.stopPropagation();
    if (yon) tasi(anahtar, sira + yon);
    else cikar(anahtar);
  };

  /* -------- Araç listesinden bırakma (fare) -------- */

  const aracTasiyor = (olay: React.DragEvent) => !!palet && olay.dataTransfer.types.includes(PALET_SURUKLEME_TURU);
  const listedenBirakildi = (olay: React.DragEvent) => {
    setBirakmaAlani(false);
    if (!palet || !aracTasiyor(olay)) return;
    olay.preventDefault();
    const anahtar = olay.dataTransfer.getData(PALET_SURUKLEME_TURU);
    if (!araclar.has(anahtar)) return;
    const sira = birakmaSirasi(karoKutulari(), olay.clientX, olay.clientY);
    paletleriGuncelle((d) => paleteEkle(d, palet.id, anahtar, gorunenler[sira] ?? null));
  };

  const aranan = arama.trim().toLocaleLowerCase('tr');
  const seciciGruplari = gruplar
    .map((g) => ({ ...g, tools: g.tools.filter((t) => !t.ikinciGorunum && (!aranan || t.name.toLocaleLowerCase('tr').includes(aranan))) }))
    .filter((g) => g.tools.length > 0);

  return (
    <section
      ref={kokRef}
      data-palet-paneli
      aria-label="Paletlerim"
      onDragOver={(olay) => {
        if (!aracTasiyor(olay)) return;
        olay.preventDefault();
        olay.dataTransfer.dropEffect = 'copy';
        if (!birakmaAlani) setBirakmaAlani(true);
      }}
      onDragLeave={(olay) => {
        if (!olay.currentTarget.contains(olay.relatedTarget as Node | null)) setBirakmaAlani(false);
      }}
      onDrop={listedenBirakildi}
      className={`relative z-40 w-full shrink-0 border-t border-border bg-card select-none [container-type:inline-size] ${birakmaAlani ? 'bg-accent ring-2 ring-inset ring-primary/60' : ''}`}
    >
      {!palet ? (
        /* Hiç palet yok */
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-2">
          <PanelBottom className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="min-w-0 flex-1 basis-56 text-[13px] leading-snug text-muted-foreground">
            <span className="font-bold text-foreground">Paletlerim</span> · Sık kullanılan araçları bir palette toplayın.
          </p>
          <button type="button" data-palet-olustur onClick={paletOlustur} className={`${DUGME} bg-primary text-primary-foreground hover:bg-primary/90`}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Palet oluştur
          </button>
          <KapatDugmesi olaylar={ipucuOlaylari('Kapat')} />
        </div>
      ) : (
        /* Tek satır; darlık ekranın değil panelin genişliğidir. Yalnız çok dar panelde düzenlerken (telefon) araçlar alt
           satıra iner: ad kutusu ve düğmelerin yanında sürükleyecek yer kalmaz. */
        <div className={`flex items-center gap-x-2 gap-y-1 px-2 py-1.5 ${duzenleme ? '[@container(max-width:519px)]:flex-wrap' : ''}`}>
          {/* Palet adı: paletlerim listesi; düzenlemede ad kutusu */}
          {duzenleme ? (
            <input
              type="text"
              data-palet-adi
              value={adTaslagi ?? palet.ad}
              maxLength={PALET_ADI_SINIRI}
              aria-label="Palet adı"
              title="Palet adı"
              onChange={(olay) => setAdTaslagi(olay.target.value)}
              onBlur={adiUygula}
              onKeyDown={(olay) => {
                if (olay.key === 'Enter') olay.currentTarget.blur();
                else if (olay.key === 'Escape') setAdTaslagi(null);
              }}
              className="h-11 w-40 shrink-0 basik:w-32 rounded-xl border border-border bg-background px-3 text-[13px] font-bold text-foreground outline-none select-text focus:ring-2 focus:ring-primary/30"
            />
          ) : (
            <button
              type="button"
              data-palet-listesi-ac
              aria-haspopup="menu"
              aria-expanded={acilir === 'liste'}
              title={`Paletlerim: ${palet.ad}`}
              onClick={() => setAcilir((a) => (a === 'liste' ? null : 'liste'))}
              className={`${DUGME} min-w-[7rem] max-w-[10rem] basik:max-w-[7rem] [@container(max-width:519px)]:w-11 [@container(max-width:519px)]:min-w-0 [@container(max-width:519px)]:justify-center [@container(max-width:519px)]:px-0 shrink-0 justify-between border border-border bg-background hover:bg-muted`}
            >
              <span className="truncate font-bold [@container(max-width:519px)]:sr-only">{palet.ad}</span>
              <ChevronUp className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${acilir === 'liste' ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          )}

          {/* Araçlar: tek satır */}
          <div className={`flex min-w-0 flex-1 items-center ${duzenleme ? '[@container(max-width:519px)]:order-last [@container(max-width:519px)]:basis-full' : ''}`}>
          {(tasma.sol || tasma.sag) && <KaydirDugmesi yon={-1} acik={tasma.sol} onKaydir={kaydir} />}
          <div
            ref={karolarRef}
            role={duzenleme ? 'list' : 'toolbar'}
            aria-label={`${palet.ad} araçları`}
            onWheel={(olay) => {
              if (Math.abs(olay.deltaY) > Math.abs(olay.deltaX)) olay.currentTarget.scrollLeft += olay.deltaY;
            }}
            className="flex min-w-0 flex-1 flex-nowrap items-center gap-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {gorunenler.map((anahtar, sira) => {
              const arac = araclar.get(anahtar)!;
              const simge = <span className={`${SIMGE} ${arac.iconColor}`}>{arac.icon}</span>;
              if (duzenleme) {
                return (
                  <div
                    key={anahtar}
                    role="listitem"
                    data-palet-araci={anahtar}
                    tabIndex={0}
                    aria-label={`${arac.name}: yerini değiştirmek için sürükleyin ya da sol ve sağ ok tuşlarını kullanın`}
                    {...ipucuOlaylari(arac.name)}
                    style={kayma(sira)}
                    onPointerDown={(olay) => basildi(olay, anahtar, sira)}
                    onPointerMove={suruklendi}
                    onPointerUp={() => birakildi(true)}
                    onPointerCancel={() => birakildi(false)}
                    onKeyDown={(olay) => karoTusu(olay, anahtar, sira)}
                    className={`relative touch-none items-end justify-start border border-dashed border-border bg-background p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${KARO} ${
                      surukleme?.anahtar === anahtar ? 'cursor-grabbing border-primary shadow-lg' : 'cursor-grab'
                    }`}
                  >
                    {simge}
                    <button
                      type="button"
                      data-palet-cikar={anahtar}
                      aria-label={`${arac.name}: paletten çıkar`}
                      onPointerDown={(olay) => olay.stopPropagation()}
                      onClick={() => cikar(anahtar)}
                      className="absolute right-0 top-0 grid h-6 w-6 place-items-center rounded-bl-xl rounded-tr-xl bg-destructive/10 text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground cursor-pointer basik:h-5 basik:w-5"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              }
              const etkin = etkinMi(arac.id);
              return (
                <button
                  key={anahtar}
                  type="button"
                  data-palet-araci={anahtar}
                  aria-pressed={etkin}
                  aria-label={arac.name}
                  {...ipucuOlaylari(arac.name)}
                  onClick={() => {
                    ipucuGizle();
                    onAracSec(arac.id);
                  }}
                  className={`cursor-pointer items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${KARO} ${
                    etkin ? 'bg-accent text-foreground ring-2 ring-inset ring-primary/60' : 'text-foreground/85 hover:bg-muted/80 hover:text-foreground'
                  }`}
                >
                  {simge}
                </button>
              );
            })}

            {gorunenler.length === 0 && (
              <p className="min-w-0 flex-1 px-2 text-[13px] leading-snug text-muted-foreground">
                {palet.araclar.length === 0 ? 'Bu palet boş. + düğmesiyle araç ekleyin.' : 'Bu paletin araçları bu görünümde yok.'}
              </p>
            )}
          </div>
          {(tasma.sol || tasma.sag) && <KaydirDugmesi yon={1} acik={tasma.sag} onKaydir={kaydir} />}
          </div>

          {/* Sağ uç: araç ekleme, düzenleme ve kapatma (araçlar kaysa da hep görünür) */}
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <button
              type="button"
              data-palet-arac-ekle
              aria-haspopup="dialog"
              aria-expanded={acilir === 'secici'}
              aria-label="Araç ekle"
              {...ipucuOlaylari('Araç ekle')}
              onClick={() => {
                setArama('');
                setAcilir((a) => (a === 'secici' ? null : 'secici'));
              }}
              className={`${DUGME} px-0 text-primary hover:bg-primary/10 ${acilir === 'secici' ? 'bg-primary/10' : ''}`}
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
            </button>
            {duzenleme ? (
              <>
                {silmeOnayi ? (
                  <>
                    <button
                      type="button"
                      data-palet-sil-onayla
                      onClick={sil}
                      className={`${DUGME} bg-destructive text-destructive-foreground hover:bg-destructive/90`}
                    >
                      Sil
                    </button>
                    <button type="button" onClick={() => setSilmeOnayi(false)} className={`${DUGME} text-foreground hover:bg-muted`}>
                      Vazgeç
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    data-palet-sil
                    aria-label="Paleti sil"
                    {...ipucuOlaylari('Paleti sil')}
                    onClick={() => (palet.araclar.length === 0 ? sil() : setSilmeOnayi(true))}
                    className={`${DUGME} px-0 text-destructive hover:bg-destructive/10`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  data-palet-bitti
                  onClick={() => {
                    setDuzenleme(false);
                    setAcilir(null);
                  }}
                  className={`${DUGME} bg-primary text-primary-foreground hover:bg-primary/90`}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Bitti
                </button>
              </>
            ) : (
              <button
                type="button"
                data-palet-duzenle
                aria-label="Düzenle"
                {...ipucuOlaylari('Düzenle')}
                onClick={() => {
                  setDuzenleme(true);
                  setAcilir(null);
                }}
                className={`${DUGME} px-0 text-foreground hover:bg-muted`}
              >
                <Pencil className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            )}
            {/* Dar panelde yer araçlara kalır; araç çubuğundaki Paletlerim düğmesi kapatır */}
            <KapatDugmesi className="[@container(max-width:519px)]:hidden" olaylar={ipucuOlaylari('Kapat')} />
          </div>
        </div>
      )}

      {/* Simgenin ad balonu: panelin üstünde, tuvalin önünde */}
      {ipucu && (
        <div
          role="tooltip"
          data-palet-ipucu
          className={`pointer-events-none absolute bottom-full z-50 mb-1.5 whitespace-nowrap rounded-lg bg-foreground px-2.5 py-1.5 text-[13px] font-semibold leading-none text-background shadow-lg ${ipucu.hiza === 'orta' ? '-translate-x-1/2' : ''}`}
          style={ipucu.hiza === 'sag' ? { right: ipucu.uzaklik } : { left: ipucu.uzaklik }}
        >
          {ipucu.metin}
        </div>
      )}

      {/* Paletlerim listesi (yukarı açılır) */}
      {acilir === 'liste' && palet && (
        <div role="menu" aria-label="Paletlerim" data-palet-listesi className={`${ACILIR} left-2 w-64 max-w-[calc(100%-1rem)] p-1.5`}>
          <div className="px-2.5 pb-1.5 pt-1 text-[12px] font-bold text-muted-foreground">Paletlerim</div>
          <div className="max-h-[min(45vh,320px)] overflow-y-auto scrollbar-thin">
            {durum.paletler.map((p) => {
              const secili = p.id === palet.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={secili}
                  onClick={() => {
                    paletleriGuncelle((d) => paletSec(d, p.id));
                    setAcilir(null);
                  }}
                  className={`flex min-h-[44px] w-full items-center gap-2 rounded-lg px-2.5 text-left text-[13px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    secili ? 'bg-accent font-bold text-foreground' : 'font-medium text-foreground/85 hover:bg-muted/70'
                  }`}
                >
                  <span className="min-w-0 flex-1 truncate">{p.ad}</span>
                  <span className="shrink-0 text-[11px] text-muted-foreground">{p.araclar.length} araç</span>
                </button>
              );
            })}
          </div>
          <div className="my-1 border-t border-border/60" />
          <button
            type="button"
            role="menuitem"
            data-palet-olustur
            disabled={durum.paletler.length >= PALET_SINIRI}
            onClick={paletOlustur}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-2.5 text-left text-[13px] font-semibold text-primary transition-colors hover:bg-primary/10 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            Yeni palet oluştur
          </button>
        </div>
      )}

      {/* Araç seçici (yukarı açılır): dokununca eklenir, yeniden dokununca çıkar */}
      {acilir === 'secici' && palet && (
        <div
          role="dialog"
          aria-label="Palete araç ekle"
          data-palet-secici
          className={`${ACILIR} left-2 right-2 mx-auto flex max-h-[min(56vh,460px)] max-w-4xl flex-col`}
        >
          <div className="flex shrink-0 items-center gap-2 border-b border-border/70 px-3 py-2">
            <h3 className="hidden shrink-0 text-sm font-bold text-foreground sm:block">Araç ekle</h3>
            <div className="relative ml-auto w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                type="text"
                value={arama}
                onChange={(olay) => setArama(olay.target.value)}
                placeholder="Araç ara..."
                aria-label="Araç ara"
                className="h-10 w-full rounded-xl border border-border/80 bg-muted/40 pl-9 pr-3 text-[13px] outline-none select-text focus:bg-background focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <button type="button" data-palet-secici-kapat onClick={() => setAcilir(null)} className={`${DUGME} shrink-0 bg-primary text-primary-foreground hover:bg-primary/90`}>
              Tamam
            </button>
          </div>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5 scrollbar-thin">
            {seciciGruplari.length === 0 && <p className="px-2 py-6 text-center text-[13px] text-muted-foreground">Bu adla bir araç yok.</p>}
            {seciciGruplari.map((grup) => (
              <div key={grup.id} role="group" aria-label={grup.name}>
                <div className="px-2 pb-0.5 text-[12px] font-bold text-muted-foreground">{grup.name}</div>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(185px,1fr))] gap-1">
                  {grup.tools.map((arac) => {
                    const anahtar = paletAnahtari(boyut, arac.id);
                    const ekli = palet.araclar.includes(anahtar);
                    return (
                      <button
                        key={arac.id}
                        type="button"
                        data-palet-secenegi={anahtar}
                        aria-pressed={ekli}
                        title={arac.description}
                        onClick={() => palettekiniDegistir(anahtar)}
                        className={`flex min-h-[44px] items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          ekli ? 'bg-accent font-semibold text-foreground' : 'font-medium text-foreground/85 hover:bg-muted/70 hover:text-foreground'
                        }`}
                      >
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center text-xs font-bold [&>svg]:h-4 [&>svg]:w-4 ${arac.iconColor}`}>{arac.icon}</span>
                        <span className="min-w-0 flex-1 leading-tight">{arac.name}</span>
                        {ekli ? (
                          <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        ) : (
                          <Plus className="h-4 w-4 shrink-0 text-muted-foreground/60" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/** Sığmayan araçları gösteren ‹ › düğmeleri */
function KaydirDugmesi({ yon, acik, onKaydir }: { yon: 1 | -1; acik: boolean; onKaydir: (yon: 1 | -1) => void }) {
  const Simge = yon < 0 ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      data-palet-kaydir={yon < 0 ? 'sol' : 'sag'}
      aria-label={yon < 0 ? 'Önceki araçlar' : 'Sonraki araçlar'}
      disabled={!acik}
      onClick={() => onKaydir(yon)}
      className="grid h-11 w-8 shrink-0 place-items-center rounded-lg text-foreground transition-colors hover:bg-muted cursor-pointer disabled:cursor-default disabled:opacity-25 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [@container(max-width:519px)]:hidden"
    >
      <Simge className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}

function KapatDugmesi({ className = '', olaylar }: { className?: string; olaylar: IpucuOlaylari }) {
  return (
    <button
      type="button"
      data-palet-kapat
      aria-label="Paletlerimi kapat"
      {...olaylar}
      onClick={paletPaneliniAcKapat}
      className={`${DUGME} px-0 text-muted-foreground hover:bg-muted hover:text-foreground ${className}`}
    >
      <X className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
