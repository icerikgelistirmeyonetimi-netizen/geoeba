'use client';

/**
 * BELGE ÖNİZLEME (kullanıcı, 2026-12-01: "Word / PDF indirde ilk modal olarak önizleme seçeneği açılmalı; koordinat
 * düzlemi istendiğinde kaldırılabilmeli; şekiller vektörel olarak eklenmeli, resim olarak değil").
 *
 * Dosya > Word belgesi / Belge (PDF) önce bu pencereyi açar; görünüm kendiliğinden A4 sayfaya geçer ve çizim soru kâğıdı
 * ölçüsündedir: ince çizgi, küçük nokta (kullanıcı, 7 Aralık 2026). Sayfalar küçük resim olarak gösterilir. "Izgara" ve
 * "Eksenler" kapalı, "Renksiz" açık gelir; ızgara ya da eksenler işaretlenince sayfalar koordinat düzlemiyle yeniden hazırlanır. İndir:
 * PDF vektör (vektorPdf.ts), Word SVG vektör (Office 2016 öncesi için PNG kopyasıyla). Sayfalar hazırlanırken tuvalin
 * görüntüsü değişmez (tuvalOrtusu.ts).
 *
 * GÖRSEL ÖNİZLEME (kullanıcı, 10 Aralık 2026: "svg png için de ön izleme açılmalı onlarada sağ üstte sekmeler aç
 * varsayılan yine aynı siyah tema olsun"). Dosya > Görsel (PNG) / Vektör (SVG) aynı pencereyi açar; sağ üstte Word / PDF
 * yerine SVG / PNG sekmeleri durur, seçenekler ve varsayılanlar aynıdır. Görünüm A4'e geçmez: A4 düzeni açıksa sayfalar,
 * değilse görünen alan iner. SVG sekmesinde önizleme indirilecek dosyanın kendisidir (vektorSvg.ts).
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, FileText, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import type { A4SayfaGoruntusu } from '@/utils/exportCanvas';
import { kucukResim, sayfaSvgDosyasi } from '@/utils/exportCanvas';
import { useIlkokulKipindeMi } from './ilkokulKipi';

export type BelgeBicimi = 'word' | 'pdf' | 'svg' | 'png';
/** Görsel biçimleri (SVG, PNG) ayrı sekme takımıdır: belge biçimleriyle (Word, PDF) karışmaz */
export const gorselBicimiMi = (b: BelgeBicimi) => b === 'svg' || b === 'png';
const BICIM_ADI: Record<BelgeBicimi, string> = { word: 'Word', pdf: 'PDF', svg: 'SVG', png: 'PNG' };
/** Piksel (96 dpi) → santimetre, Türkçe yazımla */
const cm = (px: number) => (px * 2.54 / 96).toLocaleString('tr-TR', { maximumFractionDigits: 1 });
/** Önizleme seçenekleri: koordinat düzlemi (ızgara, eksenler), renksiz (siyah–beyaz), dolgusuz */
export interface DuzlemSecenegi { izgara: boolean; eksenler: boolean; renksiz: boolean; dolgusuz: boolean }

interface BelgeOnizlemeModaliProps {
  acik: boolean;
  bicim: BelgeBicimi;
  onBicim: (b: BelgeBicimi) => void;
  onKapat: () => void;
  /** Açılıştaki seçenekler (ızgara ve eksenler kapalı, siyah–beyaz açık) */
  varsayilan: DuzlemSecenegi;
  /** Seçilen düzlemle sayfaları yakalar (WorkspaceMenuBar) */
  yakala: (secenek: DuzlemSecenegi) => Promise<A4SayfaGoruntusu[]>;
  indir: (bicim: BelgeBicimi, sayfalar: A4SayfaGoruntusu[]) => Promise<void>;
  /** "A4 dikey · 1 birim = 1 cm" gibi; A4 düzeni kapalıysa yok */
  a4Bilgisi?: string | null;
}

export function BelgeOnizlemeModali({ acik, bicim, onBicim, onKapat, varsayilan, yakala, indir, a4Bilgisi }: BelgeOnizlemeModaliProps) {
  const [secenek, setSecenek] = useState<DuzlemSecenegi>(varsayilan);
  const [sayfalar, setSayfalar] = useState<A4SayfaGoruntusu[]>([]);
  const [resimler, setResimler] = useState<string[]>([]);
  const [hazirlaniyor, setHazirlaniyor] = useState(false);
  const [iniyor, setIniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const sira = useRef(0);
  const ilkokul = useIlkokulKipindeMi();
  const indirRef = useRef<HTMLButtonElement>(null);

  // Her açılışta varsayılan seçeneklerle başlar
  useEffect(() => {
    if (acik) setSecenek(varsayilan);
    // varsayılan yalnız açılışta okunur
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acik]);

  const hazirla = useCallback(async (s: DuzlemSecenegi) => {
    const no = ++sira.current;
    setHazirlaniyor(true);
    setHata(null);
    try {
      const yeni = await yakala(s);
      const kucuk = await Promise.all(yeni.map((p) => kucukResim(p.png, yeni.length > 1 ? 900 : 1700)));
      if (no !== sira.current) return;
      setSayfalar(yeni);
      setResimler(kucuk);
    } catch {
      if (no === sira.current) setHata('Sayfalar hazırlanamadı. Lütfen yeniden deneyin.');
    } finally {
      if (no === sira.current) setHazirlaniyor(false);
    }
  }, [yakala]);

  useEffect(() => {
    if (acik) void hazirla(secenek);
    else { sira.current++; setSayfalar([]); setResimler([]); }
    // secenek değişince yeniden hazırlanır
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acik, secenek.izgara, secenek.eksenler, secenek.renksiz, secenek.dolgusuz]);

  const indirTikla = async () => {
    if (!sayfalar.length || hazirlaniyor) return;
    setIniyor(true);
    try {
      await indir(bicim, sayfalar);
      onKapat();
    } catch {
      setHata(`${gorselBicimiMi(bicim) ? 'Görsel' : 'Belge'} oluşturulamadı. Lütfen yeniden deneyin.`);
    } finally {
      setIniyor(false);
    }
  };

  const tamSayfa = sayfalar[0]?.tamSayfa !== false;
  const yatay = sayfalar[0]?.yatay ?? false;
  const gorsel = gorselBicimiMi(bicim);
  const bicimler: readonly BelgeBicimi[] = gorsel ? ['svg', 'png'] : ['word', 'pdf'];
  // SVG sekmesinde indirilecek dosyanın kendisi gösterilir (yazılar Arial, zemin saydam): PNG'den çizilen küçük resim değil
  const svgResimleri = useMemo(
    () => (bicim === 'svg' ? sayfalar.map((s) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sayfaSvgDosyasi(s))}`) : null),
    [bicim, sayfalar],
  );
  const gosterilen = svgResimleri && svgResimleri.length === resimler.length ? svgResimleri : resimler;
  const altBaslik = hazirlaniyor
    ? 'Sayfalar hazırlanıyor…'
    : gorsel
      ? tamSayfa
        ? `${sayfalar.length} sayfa · ${a4Bilgisi ?? 'A4'}${sayfalar.length > 1 ? ' · her sayfa ayrı dosya' : ''}`
        : `görünen alan · ${cm(sayfalar[0]?.genislik ?? 0)} × ${cm(sayfalar[0]?.yukseklik ?? 0)} cm`
      : `${sayfalar.length} sayfa · ${tamSayfa ? (a4Bilgisi ?? 'A4') : `görünen alan, A4 ${yatay ? 'yatay' : 'dikey'} sayfaya sığdırılır`}`;
  const kutu = (etiket: string, deger: boolean, anahtar: keyof DuzlemSecenegi) => (
    <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-card px-3 text-[13px] font-semibold text-foreground hover:bg-muted/50">
      <input
        type="checkbox"
        checked={deger}
        disabled={hazirlaniyor}
        onChange={(e) => setSecenek((s) => ({ ...s, [anahtar]: e.target.checked }))}
        className="h-4 w-4 accent-[var(--primary,#0f766e)]"
        data-belge-secenegi={anahtar}
      />
      {etiket}
    </label>
  );

  return (
    <Modal
      isOpen={acik}
      onClose={onKapat}
      labelledBy="belge-onizleme-baslik"
      initialFocusRef={indirRef}
      overlayClassName="bg-ada-murekkep/50 backdrop-blur-sm p-2 sm:p-4 animate-in fade-in duration-150"
      className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-2xl animate-in zoom-in-95 duration-150"
    >
      <div className="flex min-h-0 flex-1 flex-col" data-belge-onizleme>
        <header className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            {gorsel ? <ImageIcon className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="belge-onizleme-baslik" className="text-base font-extrabold leading-tight text-foreground">{gorsel ? 'Görsel önizleme' : 'Belge önizleme'}</h2>
            <p className="truncate text-[12px] text-muted-foreground" data-belge-alt-baslik>{altBaslik}</p>
          </div>
          {/* Biçim: belgede Word / PDF, görselde SVG / PNG */}
          <div className="flex shrink-0 rounded-xl bg-muted/60 p-1" role="group" aria-label={gorsel ? 'Görsel biçimi' : 'Belge biçimi'}>
            {bicimler.map((b) => (
              <button
                key={b}
                type="button"
                aria-pressed={bicim === b}
                data-belge-bicimi={b}
                onClick={() => onBicim(b)}
                className={`min-h-[32px] rounded-lg px-3 text-[12.5px] font-bold transition-colors ${bicim === b ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {BICIM_ADI[b]}
              </button>
            ))}
          </div>
        </header>

        {/* auto-rows-max: satır sayfaların tamamı kadar uzar. Yoksa satır pencereye sığan yükseklikte kalıyor, zemin son
            sayfaların altında bitiyordu (kullanıcı, 7 Aralık 2026) */}
        <div className="grid min-h-0 auto-rows-max flex-1 gap-4 overflow-y-auto p-4 sm:grid-cols-[13rem_1fr] sm:p-5">
          {/* Seçenekler */}
          <div className="flex flex-col gap-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{ilkokul ? 'Zemin' : 'Koordinat düzlemi'}</p>
            {kutu('Izgara', secenek.izgara, 'izgara')}
            {!ilkokul && kutu('Eksenler ve sayılar', secenek.eksenler, 'eksenler')}
            {!ilkokul && (
              <p className="text-[12px] leading-snug text-muted-foreground">
                İkisi de kapalıyken belgede yalnız şekiller, yazılar ve ölçüler olur.
              </p>
            )}
            <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Renk</p>
            {kutu('Renksiz (siyah–beyaz)', secenek.renksiz, 'renksiz')}
            {kutu('Dolguları kaldır', secenek.dolgusuz, 'dolgusuz')}
            <p className="text-[12px] leading-snug text-muted-foreground">
              Renksiz seçilince çizgiler, noktalar ve yazılar siyah basılır; dolgusuz şekillerin yalnız çizgileri kalır. Tuvaldeki renkler değişmez.
            </p>
            <p className="mt-1 rounded-xl bg-muted/50 px-3 py-2 text-[12px] leading-snug text-muted-foreground">
              {bicim === 'pdf'
                ? 'Şekiller ve yazılar PDF’e vektör olarak eklenir: büyütünce bulanıklaşmaz, yazılar seçilebilir.'
                : bicim === 'svg'
                  ? 'Şekiller ve yazılar vektördür: Illustrator ya da Inkscape’te ayrı ayrı seçilir, büyütünce bulanıklaşmaz. Ölçüler kâğıttaki gibidir; zemin saydamdır.'
                  : bicim === 'png'
                    ? 'Resim 300 dpi çözünürlükte, beyaz zeminle iner: baskıda net görünür.'
                    : 'Şekil; noktaları, yazıları ve işaretleriyle Word’de gruptur: birlikte taşınır. Grubun içinde her parçayı ayrı seçip değiştirebilirsiniz.'}
            </p>
          </div>

          {/* Sayfalar */}
          <div className="min-h-[12rem] rounded-2xl bg-muted/40 p-3" aria-live="polite" aria-busy={hazirlaniyor}>
            {hata ? (
              <p className="p-4 text-center text-[13px] font-semibold text-destructive">{hata}</p>
            ) : hazirlaniyor && !gosterilen.length ? (
              <div className="flex h-full min-h-[10rem] items-center justify-center gap-2 text-[13px] font-semibold text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Sayfalar hazırlanıyor…
              </div>
            ) : (
              <ol className={`grid gap-3 ${gosterilen.length > 4 ? 'grid-cols-2 sm:grid-cols-3' : gosterilen.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} ${hazirlaniyor ? 'opacity-50' : ''}`}>
                {gosterilen.map((r, i) => (
                  <li key={i} className="flex flex-col items-center gap-1.5" data-belge-sayfasi={i + 1}>
                    <div
                      className="w-full overflow-hidden rounded-md border border-border bg-white shadow-sm"
                      style={{ aspectRatio: tamSayfa ? (yatay ? '297 / 210' : '210 / 297') : `${sayfalar[i]?.genislik ?? 4} / ${sayfalar[i]?.yukseklik ?? 3}` }}
                    >
                      <img src={r} alt={`Sayfa ${i + 1}`} className="h-full w-full object-contain" />
                    </div>
                    <span className="text-[11px] font-semibold text-muted-foreground">Sayfa {i + 1}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-border px-4 py-3 sm:px-5">
          <button type="button" onClick={onKapat} className="min-h-[40px] rounded-xl bg-muted px-4 text-[13px] font-bold text-foreground hover:bg-muted/80">
            Vazgeç
          </button>
          <button
            ref={indirRef}
            type="button"
            onClick={indirTikla}
            disabled={hazirlaniyor || iniyor || !sayfalar.length}
            data-belge-indir
            className="flex min-h-[40px] items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {iniyor ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {`${BICIM_ADI[bicim]} olarak indir`}
          </button>
        </footer>
      </div>
    </Modal>
  );
}
