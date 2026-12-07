'use client';

/**
 * Bir yardım konusunun gövdesi (Keşfet'in sağ bölmesi ve araç yardım paneli aynı bileşeni kullanır): özet, bölümler
 * (paragraf, numaralı adımlar, maddeler, görsel), "Yazarak komut" örnekleri (tek tıkla dene), "Sağ tık menüsü"
 * açıklamaları, kısayol ve ilgili konular. Konu önceden kademeye göre süzülmüş gelir (yardimSecimi.gorunurKonular).
 */
import React, { useRef, useState } from 'react';
import { Check, ChevronRight, Copy, Keyboard, MousePointerClick, Play } from 'lucide-react';
import { KADEME_DUZEYLERI, type KademeDuzeyi } from '../kademeDuzeyleri';
import { gorunenKisayol } from '../ilkokulKipi';
import { YARDIM_GORSELLERI } from './gorselDizini';
import type { YardimBolumu, YardimGorseli, YardimKademesi, YardimKonusu } from './yardimTurleri';

/** public/ dosyaları basePath ile kendiliğinden öneklenmez (next.config.mjs) */
const VARLIK_ONEKI = process.env.NEXT_PUBLIC_ASSET_PREFIX ?? '';

/** Görselin adresi; görsel dizinde yoksa (henüz çekilmedi) null: arayüz hiçbir şey çizmez */
export function yardimGorselAdresi(dosya: string): string | null {
  return YARDIM_GORSELLERI[dosya] ? `${VARLIK_ONEKI}/yardim/${dosya}` : null;
}

/** Konunun gösterilecek kısayolu: araç konusunda paneldeki bağ (ilkokulda gösterilmez), diğerlerinde içerikteki */
export function konuKisayolu(konu: YardimKonusu, kademe: KademeDuzeyi): string | undefined {
  if (konu.arac) return gorunenKisayol(konu.arac, kademe) ?? undefined;
  return kademe === 'ilkokul' ? undefined : konu.kisayol;
}

/** "Madde adı: ne yapar" → [ad, açıklama]; iki nokta yoksa yalnız açıklama */
export function sagTikMaddesi(madde: string): [string | null, string] {
  const i = madde.indexOf(': ');
  if (i <= 0 || i > 60) return [null, madde];
  return [madde.slice(0, i), madde.slice(i + 2)];
}

/** "Tüm araçlar" seçiminde kademeye özgü parçaların yanında küçük kademe etiketi */
function KademeEtiketi({ kademeler, kademe }: { kademeler?: readonly YardimKademesi[]; kademe: KademeDuzeyi }) {
  if (kademe !== 'tum' || !kademeler || kademeler.length === 0 || kademeler.length >= 3) return null;
  return (
    <span className="ml-1.5 inline-flex shrink-0 items-center rounded-full border border-border px-1.5 py-px align-middle text-[10px] font-semibold text-muted-foreground">
      {kademeler.map((k) => KADEME_DUZEYLERI[k].ad).join(', ')}
    </span>
  );
}

function Gorsel({ gorsel }: { gorsel: YardimGorseli }) {
  const [hata, setHata] = useState(false);
  const adres = yardimGorselAdresi(gorsel.dosya);
  if (!adres || hata) return null;
  const boyut = YARDIM_GORSELLERI[gorsel.dosya];
  return (
    <figure className="space-y-1.5" data-yardim-gorseli={gorsel.dosya}>
      {/* eslint-disable-next-line @next/next/no-img-element -- statik dışa aktarım: next/image iyileştirmesi kapalı */}
      <img
        src={adres}
        alt={gorsel.aciklama}
        width={boyut.en || undefined}
        height={boyut.boy || undefined}
        loading="lazy"
        decoding="async"
        draggable={false}
        onError={() => setHata(true)}
        className="block h-auto w-full rounded-2xl border border-border bg-muted/40"
      />
      <figcaption className="text-xs leading-snug text-muted-foreground">{gorsel.aciklama}</figcaption>
    </figure>
  );
}

function Bolum({ bolum, kademe }: { bolum: YardimBolumu; kademe: KademeDuzeyi }) {
  return (
    <section className="space-y-2.5" data-yardim-bolumu>
      <h3 className="text-[14px] font-bold leading-snug text-foreground">
        {bolum.baslik}
        <KademeEtiketi kademeler={bolum.kademeler} kademe={kademe} />
      </h3>
      {bolum.metin && <p className="text-[13.5px] leading-relaxed text-foreground/80">{bolum.metin}</p>}
      {bolum.adimlar && (
        <ol className="space-y-2">
          {bolum.adimlar.map((adim, i) => (
            <li key={i} className="flex gap-2.5 text-[13.5px] leading-relaxed text-foreground/85">
              <span aria-hidden="true" className="mt-px grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full bg-ada-deniz/10 text-[11px] font-bold text-ada-deniz dark:bg-ada-vurgu/15 dark:text-ada-vurgu">
                {i + 1}
              </span>
              <span className="min-w-0">{adim}</span>
            </li>
          ))}
        </ol>
      )}
      {bolum.maddeler && (
        <ul className="space-y-1.5">
          {bolum.maddeler.map((madde, i) => (
            <li key={i} className="flex gap-2.5 text-[13.5px] leading-relaxed text-foreground/80">
              <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-ada-vurgu" />
              <span className="min-w-0">{madde}</span>
            </li>
          ))}
        </ul>
      )}
      {bolum.gorsel && <Gorsel gorsel={bolum.gorsel} />}
    </section>
  );
}

/** "Dene" düğmesinin kısa geri bildirimi (komut kutusu yoksa örnek panoya kopyalanır) */
export type DenemeSonucu = 'gonderildi' | 'kopyalandi' | 'olmadi';

interface YardimKonuGovdesiProps {
  konu: YardimKonusu;
  kademe: KademeDuzeyi;
  /** Komut örneğini dener; sonucu döner (düğmenin altındaki kısa bildirim için) */
  onKomutDene: (ornek: string) => DenemeSonucu | Promise<DenemeSonucu>;
  /**
   * Komut örneğini tuvale uyarlar (ör. tuvalde A varsa "A(2; 3) noktası oluştur" → "B(2; 3) noktası oluştur");
   * görünen ve denenen metin budur. Verilmezse örnek olduğu gibi gösterilir.
   */
  ornekUyarla?: (ornek: string) => string;
  /** İlgili konu bağlantısı; verilmezse bağlantılar gösterilmez */
  onIlgiliSec?: (id: string) => void;
  /** İlgili konuların başlıkları (kimlik → başlık) */
  ilgiliBasliklari?: ReadonlyMap<string, string>;
  /** Dar yerleşim (araç yardım paneli) */
  dar?: boolean;
}

export function YardimKonuGovdesi({ konu, kademe, onKomutDene, ornekUyarla, onIlgiliSec, ilgiliBasliklari, dar = false }: YardimKonuGovdesiProps) {
  const [deneme, setDeneme] = useState<{ ornek: string; sonuc: DenemeSonucu } | null>(null);
  const kisayol = konuKisayolu(konu, kademe);
  const komutlar = konu.komutlar ?? [];
  const sagTik = konu.sagTik ?? [];
  const ilgili = (konu.ilgili ?? []).filter((id) => ilgiliBasliklari?.has(id));

  /** `ornek`: listedeki örnek (bildirimin anahtarı); `metin`: tuvale uyarlanmış, gösterilen ve denenen hali */
  const dene = async (ornek: string, metin: string) => {
    const sonuc = await onKomutDene(metin);
    setDeneme({ ornek, sonuc });
  };

  // Uzun konuda sağ tık menüsüne ve komut örneklerine tek dokunuşla inilir (kullanıcı: sağ tık açıklaması mutlaka olmalı)
  const sagTikRef = useRef<HTMLElement>(null);
  const komutRef = useRef<HTMLElement>(null);
  const kisaYolGoster = konu.bolumler.length >= 2 && (sagTik.length > 0 || komutlar.length > 0);
  const bolumeGit = (hedef: React.RefObject<HTMLElement>) => hedef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });

  return (
    <div className={`space-y-6 ${dar ? 'text-[13px]' : ''}`} data-yardim-konusu={konu.id}>
      <p className="text-[15px] leading-relaxed text-foreground/90">{konu.ozet}</p>

      {kisaYolGoster && (
        <nav aria-label="Konuda git" className="-mt-2 flex flex-wrap gap-2" data-yardim-kisa-yollar>
          {sagTik.length > 0 && (
            <button
              type="button"
              onClick={() => bolumeGit(sagTikRef)}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-border bg-card px-3 text-[12px] font-semibold text-foreground transition-colors hover:border-ada-mercan/40 hover:bg-ada-mercan/10"
            >
              <MousePointerClick aria-hidden="true" className="h-3.5 w-3.5 text-ada-mercan" />
              Sağ tık menüsü
            </button>
          )}
          {komutlar.length > 0 && (
            <button
              type="button"
              onClick={() => bolumeGit(komutRef)}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-border bg-card px-3 text-[12px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10"
            >
              <Keyboard aria-hidden="true" className="h-3.5 w-3.5 text-ada-deniz dark:text-ada-vurgu" />
              Yazarak komut
            </button>
          )}
        </nav>
      )}

      {konu.bolumler.map((bolum, i) => (
        <Bolum key={`${i}-${bolum.baslik}`} bolum={bolum} kademe={kademe} />
      ))}

      {sagTik.length > 0 && (
        <section ref={sagTikRef} className="scroll-mt-3 space-y-2.5" data-yardim-sag-tik>
          <h3 className="flex items-center gap-2 text-[14px] font-bold text-foreground">
            <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-lg bg-ada-mercan/15 text-ada-mercan">
              <MousePointerClick className="h-4 w-4" />
            </span>
            Sağ tık menüsü
          </h3>
          {sagTik.map((s, i) => (
            <div key={`${i}-${s.nesne}`} className="rounded-2xl border border-border bg-muted/30 p-3">
              <p className="mb-2 text-[12px] font-bold text-foreground">
                {s.nesne}
                <KademeEtiketi kademeler={s.kademeler} kademe={kademe} />
              </p>
              <ul className="space-y-1.5">
                {s.maddeler.map((madde, j) => {
                  const [ad, aciklama] = sagTikMaddesi(madde);
                  return (
                    <li key={j} className="flex gap-2 text-[13px] leading-relaxed text-foreground/80">
                      <ChevronRight aria-hidden="true" className="mt-[3px] h-3.5 w-3.5 shrink-0 text-ada-mercan" />
                      <span className="min-w-0">
                        {ad && <span className="font-semibold text-foreground">{ad}: </span>}
                        {aciklama}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>
      )}

      {komutlar.length > 0 && (
        <section ref={komutRef} className="scroll-mt-3 space-y-2.5" data-yardim-komutlari>
          <h3 className="flex items-center gap-2 text-[14px] font-bold text-foreground">
            <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-lg bg-ada-deniz/10 text-ada-deniz dark:bg-ada-vurgu/15 dark:text-ada-vurgu">
              <Keyboard className="h-4 w-4" />
            </span>
            Yazarak komut
          </h3>
          <p className="text-[12px] leading-snug text-muted-foreground">
            {kademe === 'ilkokul'
              ? 'Tuvalin sağ altındaki klavye düğmesine dokunup yazın ya da mikrofona söyleyin. Denemek için «Dene»ye dokunun.'
              : 'Komut kutusuna (tuvalin sağ altındaki klavye düğmesi ya da Ctrl+K) yazın veya mikrofona söyleyin. Denemek için örneğin yanındaki «Dene» düğmesine basın.'}
          </p>
          <ul className="space-y-2">
            {komutlar.map((k, i) => {
              const sonuc = deneme?.ornek === k.ornek ? deneme.sonuc : null;
              const metin = ornekUyarla ? ornekUyarla(k.ornek) : k.ornek;
              return (
                <li key={`${i}-${k.ornek}`} className="flex items-center gap-2 rounded-2xl border border-border bg-card py-1.5 pl-3 pr-1.5">
                  <div className="min-w-0 flex-1 py-0.5">
                    <p className="break-words text-[13.5px] font-semibold leading-snug text-foreground">
                      {metin}
                      <KademeEtiketi kademeler={k.kademeler} kademe={kademe} />
                    </p>
                    {k.aciklama && <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">{k.aciklama}</p>}
                    {sonuc && (
                      <p role="status" className={`mt-1 text-[11.5px] font-medium ${sonuc === 'olmadi' ? 'text-destructive' : 'text-ada-vurgu'}`}>
                        {sonuc === 'gonderildi'
                          ? 'Komut kutusuna yazıldı ve uygulandı.'
                          : sonuc === 'kopyalandi'
                            ? 'Panoya kopyalandı. 2D tuvalde komut kutusuna yapıştırın.'
                            : 'Kopyalanamadı. Komutu komut kutusuna kendiniz yazın.'}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void dene(k.ornek, metin)}
                    title="Komut kutusuna yazar ve uygular"
                    aria-label={`Dene: ${metin}`}
                    className="flex min-h-[34px] shrink-0 items-center gap-1.5 self-start rounded-xl border border-primary/30 bg-primary/10 px-3 text-[12px] font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    {sonuc === 'gonderildi' ? <Check className="h-3.5 w-3.5" /> : sonuc === 'kopyalandi' ? <Copy className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    Dene
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {kisayol && (
        <p className="flex items-center gap-2 text-[13px] text-foreground/80" data-yardim-kisayol>
          <span className="font-semibold text-foreground">Kısayol:</span>
          <kbd className="rounded-lg border border-border bg-muted px-2 py-0.5 font-mono text-[12px] font-bold text-foreground">{kisayol}</kbd>
        </p>
      )}

      {onIlgiliSec && ilgili.length > 0 && (
        <section className="space-y-2" data-yardim-ilgili>
          <h3 className="text-[13px] font-bold text-foreground">İlgili konular</h3>
          <div className="flex flex-wrap gap-2">
            {ilgili.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onIlgiliSec(id)}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-border bg-card px-3 text-[12.5px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
              >
                {ilgiliBasliklari?.get(id)}
                <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
