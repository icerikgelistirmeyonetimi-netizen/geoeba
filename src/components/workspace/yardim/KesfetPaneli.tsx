'use client';

/**
 * Yardım > Keşfet (kullanıcı, Aralık 2026): stüdyonun bütün ayrıntıları tek pencerede, seçili kademeye göre süzülmüş.
 * Solda arama kutusu ("Ne yapmak istiyorsunuz?") ve kategoriler, sağda seçili konu. Telefon genişliğinde tek sütun:
 * liste ya da konu. Pencere çalışma alanında (WorkspaceView) bir kez kurulur ve KESFET_AC_OLAYI ile açılır: Yardım
 * menüsü, araç yardım paneli ("Keşfet'te aç") ve yazarak yardım ("polinom nasıl çizilir") bu olayı gönderir.
 */
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronRight, Compass, Search, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useKademeDuzeyi } from '@/hooks/useKademeDuzeyi';
import { KADEME_DUZEYLERI, type KademeDuzeyi } from '../kademeDuzeyleri';
import { YARDIM_KONULARI } from './konular';
import type { YardimKonusu } from './yardimTurleri';
import { KADEME_ORNEKLERI, gorunurKonular, kademeOrnekAramalari, kategorilereAyir, konuBasligi, yardimAra } from './yardimSecimi';
import { KESFET_AC_OLAYI, komutuDene, panoyaYaz, type KesfetIstegi } from './yardimOlaylari';
import { KonuSimgesi } from './KonuSimgesi';
import { YardimKonuGovdesi, type DenemeSonucu } from './YardimKonuGovdesi';
import { useWorkspace } from '@/state/WorkspaceContext';
import { ornegiAdlandir } from '@/math/commands/ornekUyarlama';

/** Başlıktaki kapsam: "Lise kapsamı" ya da "Bütün kademeler" */
function kapsamAdi(kademe: KademeDuzeyi): string {
  return kademe === 'tum' ? 'Bütün kademeler' : `${KADEME_DUZEYLERI[kademe].ad} kapsamı`;
}

/** Telefon genişliği: tek sütun (liste ya da konu) */
function useDarEkran(): boolean {
  const [dar, setDar] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const sorgu = window.matchMedia('(max-width: 767px)');
    const guncelle = () => setDar(sorgu.matches);
    guncelle();
    sorgu.addEventListener?.('change', guncelle);
    return () => sorgu.removeEventListener?.('change', guncelle);
  }, []);
  return dar;
}

interface KesfetPaneliProps {
  /** Testler ve önizleme için içerik; verilmezse YARDIM_KONULARI */
  konular?: readonly YardimKonusu[];
}

export function KesfetPaneli({ konular = YARDIM_KONULARI }: KesfetPaneliProps) {
  const [acik, setAcik] = useState(false);
  const [sorgu, setSorgu] = useState('');
  const [seciliId, setSeciliId] = useState<string | null>(null);
  /** Araç kategorileri kapalı başlar (az bilişsel yük); açılanlar burada */
  const [acikKategoriler, setAcikKategoriler] = useState<ReadonlySet<string>>(() => new Set());
  const [kademe] = useKademeDuzeyi();
  // Komut örnekleri tuvale göre: tuvalde A varsa "A(2; 3) noktası oluştur" → "B(2; 3) noktası oluştur"
  const { kaynakNesneler } = useWorkspace();
  const ornekUyarla = useCallback((ornek: string) => ornegiAdlandir(ornek, kaynakNesneler), [kaynakNesneler]);
  const darEkran = useDarEkran();
  const aramaRef = useRef<HTMLInputElement>(null);
  const icerikRef = useRef<HTMLDivElement>(null);
  const listeRef = useRef<HTMLDivElement>(null);
  const baslikId = useId();
  /** Telefon genişliğinde liste mi konu mu görünüyor */
  const [konuGorunumu, setKonuGorunumu] = useState(false);

  const gorunen = useMemo(() => gorunurKonular(kademe, konular), [kademe, konular]);
  const kategoriler = useMemo(() => kategorilereAyir(gorunen), [gorunen]);
  const sonuclar = useMemo(() => (sorgu.trim() ? yardimAra(sorgu, kademe, konular) : []), [sorgu, kademe, konular]);
  const aramaVar = sorgu.trim().length > 0;
  const ornekAramalar = useMemo(() => kademeOrnekAramalari(kademe, 4, konular), [kademe, konular]);
  const basliklar = useMemo(() => new Map(gorunen.map((k) => [k.id, konuBasligi(k, kademe)])), [gorunen, kademe]);
  const secili = useMemo(() => gorunen.find((k) => k.id === seciliId) ?? null, [gorunen, seciliId]);

  const kategoriAnahtari = (k: { tur: string; ad: string }) => `${k.tur}:${k.ad}`;

  const konuyuAc = useCallback(
    (id: string) => {
      setSeciliId(id);
      setKonuGorunumu(true);
      const konu = gorunen.find((k) => k.id === id);
      if (konu) setAcikKategoriler((onceki) => new Set(onceki).add(`${konu.tur}:${konu.kategori}`));
    },
    [gorunen],
  );

  // Yeni konu her zaman başından okunur
  useEffect(() => {
    icerikRef.current?.scrollTo?.({ top: 0 });
  }, [seciliId, konuGorunumu]);

  // Dışarıdan açılış: Yardım menüsü, araç yardımı (konuId), yazarak yardım (sorgu)
  const istekRef = useRef<KesfetIstegi | null>(null);
  useEffect(() => {
    const ac = (olay: Event) => {
      const istek = ((olay as CustomEvent<KesfetIstegi>).detail ?? {}) as KesfetIstegi;
      istekRef.current = istek;
      if (typeof istek.sorgu === 'string') {
        setSorgu(istek.sorgu);
        setSeciliId(null);
        setKonuGorunumu(false);
      }
      if (istek.konuId) {
        setSorgu('');
        setSeciliId(istek.konuId);
        setKonuGorunumu(true);
      }
      setAcik(true);
    };
    window.addEventListener(KESFET_AC_OLAYI, ac);
    return () => window.removeEventListener(KESFET_AC_OLAYI, ac);
  }, []);

  // Açılış isteğinin ayrıntıları kademe içeriği hazırken uygulanır: konunun kategorisi açılır, sorguda ilk sonuç seçilir
  useEffect(() => {
    if (!acik || !istekRef.current) return;
    const istek = istekRef.current;
    istekRef.current = null;
    if (istek.konuId) {
      const konu = gorunen.find((k) => k.id === istek.konuId);
      if (konu) setAcikKategoriler((onceki) => new Set(onceki).add(`${konu.tur}:${konu.kategori}`));
      else setSeciliId(null);
    }
  }, [acik, gorunen]);

  // Geniş ekranda arama yapılınca ilk sonuç sağda hemen görünür
  useEffect(() => {
    if (!acik || darEkran || !aramaVar) return;
    if (sonuclar.length > 0 && !sonuclar.some((s) => s.konu.id === seciliId)) setSeciliId(sonuclar[0].konu.id);
    // seciliId bilerek dışarıda: kullanıcı başka sonuç seçince ilk sonuca geri dönülmesin
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acik, darEkran, aramaVar, sonuclar]);

  // Kademe değişip konu gizlenirse seçim düşer
  useEffect(() => {
    if (seciliId && !gorunen.some((k) => k.id === seciliId)) {
      setSeciliId(null);
      setKonuGorunumu(false);
    }
  }, [gorunen, seciliId]);

  // Seçili konunun liste satırı görünür alana kaydırılır
  useEffect(() => {
    if (!acik || !seciliId) return;
    const satir = listeRef.current?.querySelector<HTMLElement>(`[data-konu-satiri="${CSS.escape(seciliId)}"]`);
    satir?.scrollIntoView?.({ block: 'nearest' });
  }, [acik, seciliId, acikKategoriler]);

  const kapat = useCallback(() => setAcik(false), []);

  const komutDene = useCallback(
    async (ornek: string): Promise<DenemeSonucu> => {
      if (komutuDene(ornek)) {
        setAcik(false);
        return 'gonderildi';
      }
      return (await panoyaYaz(ornek)) ? 'kopyalandi' : 'olmadi';
    },
    [],
  );

  const kategoriDegistir = (anahtar: string) =>
    setAcikKategoriler((onceki) => {
      const yeni = new Set(onceki);
      if (yeni.has(anahtar)) yeni.delete(anahtar);
      else yeni.add(anahtar);
      return yeni;
    });

  const konuSatiri = (konu: YardimKonusu, ozetli: boolean) => {
    const seciliMi = konu.id === seciliId;
    return (
      <li key={konu.id}>
        <button
          type="button"
          data-konu-satiri={konu.id}
          aria-current={seciliMi ? 'true' : undefined}
          onClick={() => konuyuAc(konu.id)}
          className={`flex w-full items-start gap-2.5 rounded-2xl px-2.5 py-2 text-left transition-colors ${
            seciliMi ? 'bg-primary/10 ring-1 ring-primary/30' : 'hover:bg-muted/70'
          }`}
        >
          <KonuSimgesi konu={konu} boyut="kucuk" />
          <span className="min-w-0 flex-1">
            <span className={`block text-[13px] font-semibold leading-snug ${seciliMi ? 'text-primary' : 'text-foreground'}`}>{konuBasligi(konu, kademe)}</span>
            {ozetli && <span className="mt-0.5 line-clamp-2 block text-[11.5px] leading-snug text-muted-foreground">{konu.ozet}</span>}
          </span>
        </button>
      </li>
    );
  };

  const liste = (
    <div ref={listeRef} className="min-h-0 flex-1 overflow-y-auto px-2 pb-3" data-kesfet-listesi>
      {aramaVar ? (
        sonuclar.length > 0 ? (
          <>
            <p className="px-2.5 pb-1 pt-2 text-[11px] font-semibold text-muted-foreground" role="status">
              {sonuclar.length} konu bulundu
            </p>
            <ul className="space-y-0.5">{sonuclar.map((s) => konuSatiri(s.konu, true))}</ul>
          </>
        ) : (
          <div className="space-y-3 px-2.5 py-4 text-[13px] text-muted-foreground" role="status">
            <p>
              «{sorgu.trim()}» için bu kademede konu bulunamadı. Başka bir sözcükle arayın ya da kategorilere göz atın.
            </p>
            <button type="button" onClick={() => setSorgu('')} className="font-semibold text-primary hover:underline">
              Bütün konuları göster
            </button>
          </div>
        )
      ) : (
        kategoriler.map((kategori, i) => {
          const anahtar = kategoriAnahtari(kategori);
          // Keşfet kategorileri hep açık; araç kategorileri tıklayınca açılır
          const katlanir = kategori.tur === 'arac';
          const acikMi = !katlanir || acikKategoriler.has(anahtar);
          const oncekiTur = kategoriler[i - 1]?.tur;
          return (
            <section key={anahtar} aria-label={kategori.ad} className="pt-2">
              {kategori.tur === 'arac' && oncekiTur !== 'arac' && (
                <p className="mx-2.5 mb-1 mt-2 border-t border-border pt-3 text-[11px] font-bold text-muted-foreground">Araçlar</p>
              )}
              {katlanir ? (
                <button
                  type="button"
                  onClick={() => kategoriDegistir(anahtar)}
                  aria-expanded={acikMi}
                  className="flex w-full items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-left text-[12.5px] font-bold text-foreground hover:bg-muted/70"
                >
                  {acikMi ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />}
                  <span className="min-w-0 flex-1">{kategori.ad}</span>
                  <span className="rounded-full bg-muted px-1.5 text-[10.5px] font-semibold text-muted-foreground">{kategori.konular.length}</span>
                </button>
              ) : (
                <h3 className="px-2.5 pb-1 text-[11.5px] font-bold text-muted-foreground">{kategori.ad}</h3>
              )}
              {acikMi && <ul className="space-y-0.5">{kategori.konular.map((k) => konuSatiri(k, false))}</ul>}
            </section>
          );
        })
      )}
      {!aramaVar && kategoriler.length === 0 && (
        <p className="px-2.5 py-4 text-[13px] text-muted-foreground">Yardım konuları hazırlanıyor.</p>
      )}
    </div>
  );

  const hosGeldin = (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 py-10 text-center" data-kesfet-karsilama>
      <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-3xl bg-ada-deniz/10 text-ada-deniz dark:bg-ada-vurgu/15 dark:text-ada-vurgu">
        <Compass className="h-7 w-7" />
      </span>
      <div className="max-w-md space-y-1.5">
        <h3 className="text-lg font-extrabold text-foreground">Ne yapmak istiyorsunuz?</h3>
        <p className="text-[13.5px] leading-relaxed text-muted-foreground">
          Aradığınızı kendi sözcüklerinizle yazın ya da soldan bir konu seçin. Komut kutusuna «{KADEME_ORNEKLERI[kademe].soru}» gibi bir soru yazınca da burası açılır.
        </p>
      </div>
      {ornekAramalar.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {ornekAramalar.map((ornek) => (
            <button
              key={ornek}
              type="button"
              onClick={() => {
                setSorgu(ornek);
                aramaRef.current?.focus();
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[12.5px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
            >
              <Search aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground" />
              {ornek}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const konuBolmesi = secili ? (
    <article className="mx-auto max-w-[44rem] px-5 pb-10 pt-5 sm:px-8" aria-labelledby={`${baslikId}-konu`}>
      <header className="mb-5 flex items-start gap-3">
        <KonuSimgesi konu={secili} boyut="buyuk" />
        <div className="min-w-0 pt-0.5">
          <p className="text-[11.5px] font-semibold text-muted-foreground">
            {secili.tur === 'arac' ? `Araç · ${secili.kategori}` : secili.kategori}
            {kademe === 'tum' && secili.kademeler.length > 0 && secili.kademeler.length < 3 && (
              <span> · {secili.kademeler.map((k) => KADEME_DUZEYLERI[k].ad).join(', ')}</span>
            )}
          </p>
          <h2 id={`${baslikId}-konu`} className="text-xl font-extrabold leading-tight text-foreground">
            {konuBasligi(secili, kademe)}
          </h2>
        </div>
      </header>
      <YardimKonuGovdesi key={secili.id} konu={secili} kademe={kademe} onKomutDene={komutDene} ornekUyarla={ornekUyarla} onIlgiliSec={konuyuAc} ilgiliBasliklari={basliklar} />
    </article>
  ) : (
    hosGeldin
  );

  const tekSutunKonu = darEkran && konuGorunumu && secili;

  return (
    <Modal
      isOpen={acik}
      onClose={kapat}
      labelledBy={baslikId}
      // Telefonda arama kutusuna odaklanmak ekran klavyesini açıp pencerenin yarısını örterdi
      initialFocusRef={darEkran ? undefined : aramaRef}
      overlayClassName="bg-ada-murekkep/60 backdrop-blur-sm p-2 sm:p-4 animate-in fade-in duration-200"
      className="flex h-full max-h-[48rem] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-2xl animate-in zoom-in-95 duration-200"
    >
      <div className="flex min-h-0 flex-1 flex-col" data-kesfet>
        {/* Başlık */}
        <div className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
          {tekSutunKonu ? (
            <button
              type="button"
              onClick={() => setKonuGorunumu(false)}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl px-2 text-[13px] font-semibold text-foreground hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4" />
              Konular
            </button>
          ) : (
            <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-2xl bg-ada-deniz/10 text-ada-deniz dark:bg-ada-vurgu/15 dark:text-ada-vurgu">
              <Compass className="h-5 w-5" />
            </span>
          )}
          <div className={`min-w-0 flex-1 ${tekSutunKonu ? 'sr-only' : ''}`}>
            <h2 id={baslikId} className="text-base font-extrabold leading-tight text-foreground">
              Keşfet
            </h2>
            <p className="truncate text-[11.5px] text-muted-foreground">
              {kapsamAdi(kademe)} · {gorunen.length} konu
            </p>
          </div>
          {tekSutunKonu && <span className="flex-1" />}
          <button
            type="button"
            onClick={kapat}
            aria-label="Keşfet'i kapat"
            className="grid h-10 w-10 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Gövde: solda arama ve liste, sağda konu */}
        <div className="flex min-h-0 flex-1">
          <aside
            className={`${tekSutunKonu ? 'hidden' : 'flex'} min-h-0 w-full flex-col border-border bg-muted/25 md:flex md:w-[21.5rem] md:shrink-0 md:border-r`}
            aria-label="Yardım konuları"
          >
            <div className="shrink-0 p-3">
              <label className="relative block">
                <span className="sr-only">Yardımda ara</span>
                <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  ref={aramaRef}
                  type="search"
                  value={sorgu}
                  onChange={(e) => setSorgu(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && sonuclar[0]) {
                      e.preventDefault();
                      konuyuAc(sonuclar[0].konu.id);
                    } else if (e.key === 'ArrowDown') {
                      const ilk = listeRef.current?.querySelector<HTMLElement>('[data-konu-satiri]');
                      if (ilk) {
                        e.preventDefault();
                        ilk.focus();
                      }
                    }
                  }}
                  placeholder={`Ne yapmak istiyorsunuz? ör. ${KADEME_ORNEKLERI[kademe].arama}`}
                  autoComplete="off"
                  spellCheck={false}
                  className={`h-11 w-full rounded-2xl border border-border bg-background pl-9 ${aramaVar ? 'pr-10' : 'pr-2'} text-[13px] text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/25 [&::-webkit-search-cancel-button]:hidden`}
                />
                {aramaVar && (
                  <button
                    type="button"
                    onClick={() => {
                      setSorgu('');
                      aramaRef.current?.focus();
                    }}
                    aria-label="Aramayı temizle"
                    className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </label>
            </div>
            {liste}
          </aside>
          <div
            ref={icerikRef}
            className={`${darEkran && !tekSutunKonu ? 'hidden' : 'block'} min-h-0 min-w-0 flex-1 overflow-y-auto`}
            data-kesfet-konu-bolmesi
          >
            {konuBolmesi}
          </div>
        </div>
      </div>
    </Modal>
  );
}
