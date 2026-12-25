'use client';

/**
 * Üstteki araç çubuğu (2B; Görünüm > Araç çubuğu: Üstte). GeoGebra'daki gibi her araç GRUBU tek düğmedir: düğme grubun
 * o anki aracının simgesini gösterir, dokununca grubun araçları (simge, ad, kısayol) açılır; seçilen araç etkinleşir ve
 * grubun düğmesinde kalır. Tek araçlı grup doğrudan aracı açar. Etkin aracın grubu vurgulanır.
 *
 * Gruplar araç panelindekiyle AYNI süzülmüş listedir (kademeDuzeyleri.gruplariSuz): kademe süzgeci, kademeye özel adlar
 * ve ikinci görünüm satırları (Çember Araçları'ndaki "Merkez ve Nokta ile Çember") iki yerleşimde de aynıdır.
 * Sol panelin diğer sekmeleri (Nesneler, Bağlamlar, Görünümler, Ara) çubuğun sağ ucundaki düğmelerle açılır; içerikleri
 * Toolbar'ın aynı panelleridir (yeniden yazılmaz), tuvalin üstünde bir yaprak olarak açılır.
 *
 * Dar ekranda çubuk alt satıra kayar (flex-wrap): sayfa yatay taşmaz. Düğmeler 44 px (akıllı tahta).
 */
import { AracYardimDugmesi } from './yardim/AracYardimDugmesi';
import { DOKUNMA_YAN_PAYI } from './dokunmaAlani';
import React, { useEffect, useRef, useState } from 'react';
import { Layers, LayoutGrid, PanelBottom, Search, Sparkles, type LucideIcon } from 'lucide-react';
import type { ToolMode } from '@/types/workspace';
import type { TreeToolGroup, TreeToolItem } from './treeToolDefinitions';
import { gorunenKisayol } from './ilkokulKipi';
import { kademeEtiketi, type KademeDuzeyi } from './kademeDuzeyleri';
import { etkinGrubuBul, grupTemsilcisi } from './aracCubuguKonumu';
import { PaleteEkleDugmesi, paletSurukleme, type AcikPalet } from './PaleteEkle';
import { paletAnahtari } from './paletler';

/** Üst çubuğun sağ ucundaki düğmelerin açtığı paneller (sol panelin Araçlar dışındaki sekmeleri) */
export type UstPanelSekmesi = 'nesneler' | 'baglamlar' | 'gorunumler' | 'ara';

export const UST_PANEL_DUGMELERI: readonly { sekme: UstPanelSekmesi; ad: string; aciklama: string; Simge: LucideIcon }[] = [
  { sekme: 'nesneler', ad: 'Nesneler', aciklama: 'Nesneler: sahnedeki bütün şekiller ve konumları', Simge: Layers },
  { sekme: 'baglamlar', ad: 'Bağlamlar', aciklama: 'Bağlamlar: seçili nesneye özel işlemler ve ayarlar', Simge: Sparkles },
  { sekme: 'gorunumler', ad: 'Görünümler', aciklama: 'Görünümler: 2B, 3B, Cebir ve çoklu yerleşimler', Simge: LayoutGrid },
  { sekme: 'ara', ad: 'Ara', aciklama: 'Araç ve komut ara', Simge: Search },
];

export interface UstAracCubuguProps {
  /** Kademe süzgecinden geçmiş gruplar (araç paneliyle aynı liste) */
  gruplar: readonly TreeToolGroup[];
  etkinArac: ToolMode;
  kademe: KademeDuzeyi;
  /** Araç seçildi (grubun listesinden ya da tek araçlı grubun düğmesinden) */
  onAracSec: (arac: TreeToolItem) => void;
  /** Sağ uçtaki düğmelerden açık olanın paneli (yoksa null) */
  acikPanel: UstPanelSekmesi | null;
  /** Panel düğmesine basıldı (açıksa kapatır) */
  onPanelSec: (sekme: UstPanelSekmesi) => void;
  /** Bir grubun listesi açıldı (açık panel kapanır) */
  onGrupListesiAcildi?: () => void;
  nesneSayisi: number;
  seciliNesneVar: boolean;
  /** Alttaki palet paneli açık mı (Paletlerim düğmesi) */
  paletAcik?: boolean;
  onPaletAcKapat?: () => void;
  /** Panel açıkken seçili palet: grup listelerindeki satırlarda "+" düğmesi çıkar */
  acikPalet?: AcikPalet | null;
  /** Sunucu çiziminde ya da testte açık gelecek grup listesi */
  baslangicAcikGrup?: string | null;
}

/** Grup listesinin genişliği (px) ve çubuğun kenarlarında bırakılan pay */
const LISTE_GENISLIGI = 256;
const KENAR_PAYI = 8;

/**
 * Açılan listenin yeri: düğmenin sol kenarından başlar; çubuğun sağ kenarını aşacaksa sola kayar, sol kenarı da
 * aşmaz. Çubuk listeden darsa (telefon) liste çubuğun genişliğine iner. `sol` düğmeye göredir (px).
 */
export function listeYeriniHesapla(
  kok: { left: number; right: number; width: number } | undefined,
  dugme: { left: number },
): { sol: number; genislik: number } {
  if (!kok) return { sol: 0, genislik: LISTE_GENISLIGI };
  const genislik = Math.max(0, Math.min(LISTE_GENISLIGI, kok.width - 2 * KENAR_PAYI));
  let sol = Math.min(0, kok.right - KENAR_PAYI - (dugme.left + genislik));
  sol = Math.max(sol, kok.left + KENAR_PAYI - dugme.left);
  return { sol: Math.round(sol), genislik: Math.round(genislik) };
}

/** Simge kutusu: lucide (16 px sınıflı) ve GeometryToolIcon simgeleri aynı boya getirilir */
const SIMGE_KUTUSU = 'flex items-center justify-center shrink-0 [&>svg]:shrink-0';

export function UstAracCubugu({
  gruplar,
  etkinArac,
  kademe,
  onAracSec,
  acikPanel,
  onPanelSec,
  onGrupListesiAcildi,
  nesneSayisi,
  seciliNesneVar,
  paletAcik = false,
  onPaletAcKapat,
  acikPalet = null,
  baslangicAcikGrup = null,
}: UstAracCubuguProps) {
  const kokRef = useRef<HTMLDivElement>(null);
  const [acikGrup, setAcikGrup] = useState<string | null>(baslangicAcikGrup);
  /** Açık listenin düğmeye göre yatay kayması ve genişliği: liste çubuğun dışına (sayfanın yanına) taşmaz */
  const [listeYeri, setListeYeri] = useState<{ sol: number; genislik: number } | null>(null);
  /** Her grupta son seçilen araç: grubun düğmesi onu gösterir */
  const [sonSecilen, setSonSecilen] = useState<Record<string, string>>({});
  /** Etkin aracın seçildiği grup (aynı araç iki grupta durabilir) */
  const [secimGrubu, setSecimGrubu] = useState<string | null>(null);
  const etkinGrup = etkinGrubuBul(gruplar, etkinArac, secimGrubu);

  // Araç kısayolla ya da komutla değişince de grubun düğmesi o aracı göstermeye devam eder
  useEffect(() => {
    if (!etkinGrup) return;
    setSonSecilen((onceki) => (onceki[etkinGrup] === etkinArac ? onceki : { ...onceki, [etkinGrup]: etkinArac }));
  }, [etkinGrup, etkinArac]);

  // Liste açıkken dışarı dokunma ya da Esc kapatır
  useEffect(() => {
    if (!acikGrup) return;
    const disari = (olay: PointerEvent) => {
      if (!kokRef.current?.contains(olay.target as Node)) setAcikGrup(null);
    };
    const tus = (olay: KeyboardEvent) => {
      if (olay.key !== 'Escape') return;
      setAcikGrup(null);
      kokRef.current?.querySelector<HTMLButtonElement>(`[data-ust-grup="${acikGrup}"]`)?.focus();
    };
    document.addEventListener('pointerdown', disari, true);
    document.addEventListener('keydown', tus);
    return () => {
      document.removeEventListener('pointerdown', disari, true);
      document.removeEventListener('keydown', tus);
    };
  }, [acikGrup]);

  const grubuAc = (grupId: string, dugme: HTMLElement) => {
    if (acikGrup === grupId) {
      setAcikGrup(null);
      return;
    }
    setListeYeri(listeYeriniHesapla(kokRef.current?.getBoundingClientRect(), dugme.getBoundingClientRect()));
    setAcikGrup(grupId);
    onGrupListesiAcildi?.();
  };

  const aracSec = (grupId: string, arac: TreeToolItem) => {
    setSecimGrubu(grupId);
    setSonSecilen((onceki) => ({ ...onceki, [grupId]: arac.id }));
    setAcikGrup(null);
    onAracSec(arac);
  };

  return (
    <div
      ref={kokRef}
      role="toolbar"
      aria-label="Araç çubuğu"
      data-ust-arac-cubugu
      className="flex flex-wrap items-center gap-1 px-2 py-1.5 min-w-0"
    >
      {gruplar.map((grup) => {
        const temsilci = grupTemsilcisi(grup, etkinArac, etkinGrup, sonSecilen);
        if (!temsilci) return null;
        // Kaç ayrı araç (ikinci görünüm satırı da listede ayrı bir satırdır; tek satırlı grup doğrudan açılır)
        const coklu = grup.tools.length > 1;
        const etkin = etkinGrup === grup.id;
        const acik = acikGrup === grup.id;
        const kisayol = gorunenKisayol(temsilci.id, kademe);
        return (
          <div key={grup.id} className="relative">
            <button
              type="button"
              data-ust-grup={grup.id}
              onClick={(olay) => (coklu ? grubuAc(grup.id, olay.currentTarget) : aracSec(grup.id, temsilci))}
              aria-label={coklu ? `${grup.name}: ${temsilci.name}` : temsilci.name}
              aria-haspopup={coklu ? 'menu' : undefined}
              aria-expanded={coklu ? acik : undefined}
              aria-pressed={coklu ? undefined : etkin}
              title={coklu ? `${grup.name} (${temsilci.name}${kisayol ? `, ${kisayol}` : ''})` : `${temsilci.name}${kisayol ? ` (${kisayol})` : ''}`}
              className={`relative w-11 h-11 rounded-xl flex items-center justify-center transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                etkin
                  ? 'bg-accent ring-2 ring-primary/60 shadow-xs'
                  : acik
                    ? 'bg-muted'
                    : 'hover:bg-muted/80'
              }`}
            >
              <span className={`${SIMGE_KUTUSU} w-6 h-6 [&>svg]:w-[22px] [&>svg]:h-[22px] text-sm font-bold ${temsilci.iconColor}`}>
                {temsilci.icon}
              </span>
              {/* Grubun başka araçları da var: köşedeki küçük üçgen (GeoGebra'daki gibi) */}
              {coklu && (
                <span
                  aria-hidden="true"
                  className={`absolute right-1 bottom-1 w-0 h-0 border-l-[6px] border-l-transparent border-b-[6px] ${
                    etkin ? 'border-b-primary/70' : 'border-b-muted-foreground/50'
                  }`}
                />
              )}
            </button>

            {acik && (
              <div
                role="menu"
                aria-label={grup.name}
                data-ust-grup-listesi={grup.id}
                style={listeYeri ? { left: listeYeri.sol, width: listeYeri.genislik } : undefined}
                className="absolute top-full left-0 mt-1.5 z-50 w-64 max-h-[min(70vh,560px)] overflow-y-auto rounded-xl border border-border/90 bg-popover text-popover-foreground shadow-2xl p-1.5 animate-in fade-in-0 zoom-in-95 duration-100"
              >
                <div className="px-2.5 pt-1 pb-1.5 flex items-center justify-between gap-2 text-[12px] font-bold text-muted-foreground">
                  <span className="truncate">{grup.name}</span>
                  <span className="shrink-0 text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-muted/80">
                    {grup.tools.filter((t) => !t.ikinciGorunum).length}
                  </span>
                </div>
                {grup.tools.map((arac) => {
                  const secili = etkin && arac.id === etkinArac;
                  const harf = gorunenKisayol(arac.id, kademe);
                  return (
                    <div
                      key={arac.ikinciGorunum ? `${arac.id}-ikinci` : arac.id}
                      {...paletSurukleme(acikPalet, paletAnahtari('2D', arac.id))}
                      className={`group/arac flex items-center rounded-lg text-[13px] transition-colors select-none ${
                        secili
                          ? 'bg-accent text-foreground font-semibold ring-1 ring-primary/25'
                          : 'text-foreground/85 hover:bg-muted/70 hover:text-foreground font-medium'
                      }`}
                    >
                    <button
                      type="button"
                      role="menuitemradio"
                      aria-checked={secili}
                      onClick={() => aracSec(grup.id, arac)}
                      title={arac.description}
                      className="flex-1 min-w-0 min-h-[44px] pl-2.5 pr-1 py-1.5 flex items-center gap-3 rounded-lg text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className={`${SIMGE_KUTUSU} w-5 h-5 [&>svg]:w-4 [&>svg]:h-4 text-xs font-bold ${arac.iconColor}`}>{arac.icon}</span>
                      <span className="flex-1 min-w-0 truncate leading-tight">{arac.name}</span>
                    </button>
                    <PaleteEkleDugmesi palet={acikPalet} anahtar={paletAnahtari('2D', arac.id)} ad={arac.name} className="mr-1" />
                    {/* Yardım "?" kısayol harfinin solunda; harf en sonda (AracYardimDugmesi) */}
                    {arac.id !== 'add_object' && !acikPalet?.duzenleme && <AracYardimDugmesi arac={arac.id} etkin={secili} className={`mr-1.5 ${DOKUNMA_YAN_PAYI}`} />}
                    {harf && !acikPalet?.duzenleme ? (
                      <kbd aria-hidden="true" onClick={() => aracSec(grup.id, arac)} className="pr-2.5 shrink-0 text-[11px] font-mono text-muted-foreground/70 cursor-pointer">{harf}</kbd>
                    ) : (
                      <span className="w-1.5 shrink-0" aria-hidden="true" />
                    )}
                    </div>
                  );
                })}
                {kademe !== 'tum' && (
                  <div className="mx-2.5 mt-1 pt-1.5 border-t border-border/60 text-[11px] leading-snug text-muted-foreground">
                    {kademeEtiketi(kademe)} araçları gösteriliyor.
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Sol panelin diğer sekmeleri: sağ uçta; panel tuvalin üstünde yaprak olarak açılır (Toolbar) */}
      <div className="ml-auto flex items-center gap-1 pl-1.5 border-l border-border/70" role="group" aria-label="Paneller">
        {UST_PANEL_DUGMELERI.map(({ sekme, ad, aciklama, Simge }) => {
          const acik = acikPanel === sekme;
          return (
            <button
              key={sekme}
              type="button"
              data-ust-panel={sekme}
              onClick={() => onPanelSec(sekme)}
              aria-label={ad}
              aria-expanded={acik}
              title={aciklama}
              className={`relative h-11 min-w-[44px] px-2.5 rounded-xl flex items-center justify-center gap-1.5 text-[12px] font-bold transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                acik ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <Simge className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="hidden xl:inline">{ad}</span>
              {sekme === 'nesneler' && nesneSayisi > 0 && (
                <span
                  className={`absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold leading-[18px] text-center border ${
                    acik ? 'bg-card text-primary border-primary/30' : 'bg-primary text-primary-foreground border-border'
                  }`}
                >
                  {nesneSayisi}
                </span>
              )}
              {sekme === 'baglamlar' && seciliNesneVar && (
                <span aria-hidden="true" className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-ada-vurgu ring-2 ring-background" />
              )}
            </button>
          );
        })}
        {/* Paletlerim: tuvalin altındaki paneli açar / kapatır (PaletPaneli.tsx) */}
        {onPaletAcKapat && (
          <button
            type="button"
            data-palet-dugmesi
            onClick={onPaletAcKapat}
            aria-pressed={paletAcik}
            aria-label="Paletlerim"
            title="Paletlerim: seçtiğiniz araçlar tuvalin altında"
            className={`relative h-11 min-w-[44px] px-2.5 rounded-xl flex items-center justify-center gap-1.5 text-[12px] font-bold transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              paletAcik ? 'bg-primary/10 text-primary ring-1 ring-primary/40' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            <PanelBottom className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">Paletlerim</span>
          </button>
        )}
      </div>
    </div>
  );
}
