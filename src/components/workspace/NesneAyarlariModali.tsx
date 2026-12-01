'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Check, Pencil, Settings, Trash2, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useWorkspace } from '@/state/WorkspaceContext';
import type { MathObject, PointObject, TextObject } from '@/types/math';
import { NESNE_RENGI, NESNE_RENKLERI } from '@/utils/nesneRenkleri';
import { formatTurkishNumber } from '@/math/coordinates';
import { panelYazimi } from '@/math/panelYazimlari';
import { MatematikMetni } from './MatematikMetni';
import { useIlkokulKipindeMi } from './ilkokulKipi';
import { useKademeDuzeyi } from '@/hooks/useKademeDuzeyi';
import { adTaslagi, duzenleyiciVarMi, nesneGorunenAdi, nesneTuruAdi } from './nesneListesi';
import {
  type CizgiBicimi, dolguDegeri, dolguYamasi, kalinlikDegeri, kalinlikSecenekleri, nesneAyarYetenekleri,
  nesneyiYenidenAdlandir, olcuAcikMi, renkYamasi,
} from './nesneAyarlari';

/**
 * NESNE AYARLARI PENCERESİ (Nesneler panelindeki dişli; kullanıcı, Aralık 2026: "Ayar butonu ile renk ve diğer
 * değişiklikler modal ile ayarlanabilir"). Yalnız o türde tuvalde gerçekten çizilen özellikler görünür
 * (nesneAyarlari.ts). Değişiklik hemen uygulanır: düğme / onay kutusu her değişiklikte bir geri alma adımı yazar;
 * kaydırma çubukları ve özel renk sürüklenirken geçmişe yazmaz, bırakınca (ya da pencere kapanınca) tek adım yazar.
 * Karartma hafiftir ve geniş ekranda pencere sağdadır: tuvalin ortasındaki nesne görünür kalsın, değişiklik canlı izlensin.
 */

interface NesneAyarlariModaliProps {
  nesneId: string | null;
  onClose: () => void;
  /** Not / fonksiyon / kaydırıcı penceresini açar ("Notu düzenle" …) */
  onDuzenleyiciAc?: (id: string) => void;
  /**
   * Pencerenin taşınacağı kök (Atölye penceresi). Nesneler paneli backdrop-blur taşıdığı için içindeki `fixed` karartma
   * panele hapsolurdu; pencere köke (yoksa document.body) taşınır.
   */
  kok?: Element | null;
}

const DUZENLEYICI_DUGMESI: Partial<Record<MathObject['type'], string>> = {
  text: 'Notu düzenle',
  function: 'Formülü düzenle',
  slider: 'Kaydırıcı ayarları',
};
const CIZGI_BICIMLERI: { deger: CizgiBicimi; etiket: string; desen?: string }[] = [
  { deger: 'solid', etiket: 'Düz' },
  { deger: 'dashed', etiket: 'Kesikli', desen: '8 6' },
  { deger: 'dotted', etiket: 'Noktalı', desen: '2 5' },
];
const YAZI_BOYUTLARI = [
  { boy: 12, etiket: 'Küçük' },
  { boy: 14, etiket: 'Orta' },
  { boy: 18, etiket: 'Büyük' },
];
const SECIM_DUGMESI = 'rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';
const secimSinifi = (secili: boolean) =>
  secili ? 'border-primary/60 bg-primary/10 text-primary' : 'border-border/70 bg-muted/30 text-muted-foreground hover:bg-muted hover:text-foreground';

function Bolum({ baslik, children }: { baslik: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="space-y-2">
      <h3 id={id} className="text-xs font-semibold text-foreground">{baslik}</h3>
      {children}
    </section>
  );
}

function OnayKutusu({ etiket, isaretli, onChange }: { etiket: string; isaretli: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-muted/30 px-3 py-2 cursor-pointer hover:bg-muted/60 transition-colors">
      <input type="checkbox" checked={isaretli} onChange={(e) => onChange(e.target.checked)} className="w-4 h-4 accent-primary cursor-pointer" />
      <span className="text-xs font-medium text-foreground">{etiket}</span>
    </label>
  );
}

export function NesneAyarlariModali({ nesneId, onClose, onDuzenleyiciAc, kok }: NesneAyarlariModaliProps) {
  const { kaynakNesneler, commit, updateObject, recordHistory, deleteObject, styleSettings, viewport, setHintMessage } = useWorkspace();
  const ilkokul = useIlkokulKipindeMi();
  const [kademe] = useKademeDuzeyi();
  const nesne = nesneId ? kaynakNesneler.find((o) => o.id === nesneId) : undefined;
  const [adTaslak, setAdTaslak] = useState('');
  const [adHata, setAdHata] = useState<string | null>(null);
  const kapatRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  /** Sürüklenen kaydırma çubuğu / özel renk: geçmişe henüz yazılmamış değişikliğin açıklaması */
  const bekleyenRef = useRef<string | null>(null);
  const baslikId = useId();

  // Pencere başka bir nesneyle açılınca ad kutusu o nesnenin adıyla dolar
  useEffect(() => {
    const ilk = nesneId ? kaynakNesneler.find((o) => o.id === nesneId) : undefined;
    setAdTaslak(ilk ? adTaslagi(ilk) : '');
    setAdHata(null);
    // Yalnız nesne değişince: yazılan ad, sahne her değiştiğinde ezilmesin
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nesneId]);

  // Nesne silinirse (geri alma, başka yol) pencere kapanır
  useEffect(() => {
    if (nesneId && !nesne) onCloseRef.current();
  }, [nesneId, nesne]);

  // Pencere kapanmadan sökülürse (sekme değişti) sürüklenmiş değişiklik yine tek geri alma adımı olur
  const recordHistoryRef = useRef(recordHistory);
  recordHistoryRef.current = recordHistory;
  useEffect(
    () => () => {
      if (bekleyenRef.current) recordHistoryRef.current(bekleyenRef.current);
      bekleyenRef.current = null;
    },
    [nesneId]
  );

  if (!nesneId || !nesne || typeof document === 'undefined') return null;
  const id = nesne.id;
  const yetenek = nesneAyarYetenekleri(nesne);
  const gorunenOlculer = yetenek.olculer.filter((o) => !o.yalnizLise || kademe === 'lise' || kademe === 'tum');
  const yazim = panelYazimi(styleSettings);
  const turAdi = nesneTuruAdi(nesne as MathObject & { pointIds?: string[] });
  const gorunenAd = nesneGorunenAdi(nesne);
  const renk = nesne.color || NESNE_RENGI.mavi;

  /** Bekleyen (sürüklenmiş) değişikliği tek geri alma adımı olarak yazar */
  const bitir = () => {
    if (!bekleyenRef.current) return;
    recordHistory(bekleyenRef.current);
    bekleyenRef.current = null;
  };
  /** Sürüklerken: geçmişe yazmadan uygular */
  const canli = (yama: Partial<MathObject>, aciklama: string) => {
    updateObject(id, yama, false);
    bekleyenRef.current = aciklama;
  };
  /** Tek tık değişikliği: bir geri alma adımı */
  const uygula = (yama: Partial<MathObject>, aciklama: string) => {
    bitir();
    commit((onceki) => onceki.map((o) => (o.id === id ? ({ ...o, ...yama } as MathObject) : o)), aciklama);
  };

  const adKirli = yetenek.ad && adTaslak.trim() !== adTaslagi(nesne);
  /** Adı komut motorunun kurallarıyla değiştirir; başarısızsa hatayı yazar ve döndürür (başarılıysa null) */
  const adiUygula = (): string | null => {
    if (!adKirli) return null;
    const sonuc = nesneyiYenidenAdlandir(kaynakNesneler, id, adTaslak, { viewport, styleSettings });
    if (!sonuc.ok) {
      setAdHata(sonuc.message);
      return sonuc.message;
    }
    if (sonuc.degisti) {
      bitir();
      commit(sonuc.objects, sonuc.message.replace(/\.$/, '') || 'Nesne yeniden adlandırıldı');
    }
    const yeni = sonuc.objects.find((o) => o.id === id);
    setAdTaslak(yeni ? adTaslagi(yeni) : adTaslak.trim());
    setAdHata(null);
    return null;
  };

  const kapat = () => {
    // Yazılıp onaylanmamış ad kapanırken uygulanır; uygulanamıyorsa nedeni tuvalin ipucu satırında söylenir
    const hata = adiUygula();
    if (hata) setHintMessage(`Ad değiştirilemedi: ${hata}`);
    bitir();
    onClose();
  };

  const kalinlik = kalinlikDegeri(nesne);
  const dolgu = dolguDegeri(nesne);
  const noktaBoyu = nesne.type === 'point' ? (nesne as PointObject).size || styleSettings.pointRadius : 0;
  const yaziBoyu = nesne.type === 'text' ? (nesne as TextObject).fontSize || 14 : 0;
  const cizgiBicimi = ((nesne as { style?: CizgiBicimi }).style ?? 'solid') as CizgiBicimi;
  const duzenleyiciEtiketi = duzenleyiciVarMi(nesne) && onDuzenleyiciAc ? DUZENLEYICI_DUGMESI[nesne.type] : undefined;
  const paletteVar = NESNE_RENKLERI.some((c) => c.hex.toLowerCase() === renk.toLowerCase());

  const pencere = (
    <Modal
      isOpen
      onClose={kapat}
      labelledBy={baslikId}
      initialFocusRef={kapatRef}
      overlayClassName="bg-ada-murekkep/25 lg:justify-end lg:pr-12"
      className="bg-popover border border-border w-full max-w-sm max-h-[90vh] overflow-y-auto rounded-2xl p-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150"
    >
      <div data-nesne-ayarlari={id} className="space-y-4">
        {/* Başlık: nesnenin rengi, adı ve türü */}
        <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Settings className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <h2 id={baslikId} className="text-base font-bold text-foreground">Nesne Ayarları</h2>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-3 h-3 rounded-full shrink-0 border border-foreground/15" style={{ backgroundColor: renk }} aria-hidden="true" />
              {nesne.type === 'text' ? (
                <span className="text-sm font-semibold text-foreground truncate" title={gorunenAd}>{gorunenAd}</span>
              ) : (
                <MatematikMetni metin={gorunenAd} ayar={yazim} title={gorunenAd} className="text-sm font-semibold text-foreground truncate min-w-0 yazim-payi" />
              )}
              <span className="shrink-0 text-[11px] font-semibold text-muted-foreground px-2 py-0.5 rounded-full bg-muted">{turAdi}</span>
            </div>
          </div>
          <button
            ref={kapatRef}
            type="button"
            onClick={kapat}
            aria-label="Kapat"
            title="Kapat (Esc)"
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Ad */}
        {yetenek.ad && (
          <Bolum baslik={nesne.type === 'slider' ? 'Değişken adı' : nesne.type === 'function' ? 'Fonksiyon adı' : 'Ad'}>
            <input
              type="text"
              value={adTaslak}
              aria-label={`${turAdi} adı`}
              aria-invalid={adHata ? true : undefined}
              spellCheck={false}
              autoComplete="off"
              onChange={(e) => {
                setAdTaslak(e.target.value);
                setAdHata(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  adiUygula();
                } else if (e.key === 'Escape' && adKirli) {
                  // Önce yazılan ad geri alınır; ikinci Esc pencereyi kapatır (Modal'ın belge dinleyicisine ulaşmasın)
                  e.preventDefault();
                  e.stopPropagation();
                  e.nativeEvent.stopImmediatePropagation();
                  setAdTaslak(adTaslagi(nesne));
                  setAdHata(null);
                }
              }}
              onBlur={() => adiUygula()}
              className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary/30"
            />
            {adHata && (
              <p role="alert" className="flex items-start gap-1.5 text-xs text-destructive leading-relaxed">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{adHata}</span>
              </p>
            )}
            {yetenek.adGoster && !ilkokul && (
              <OnayKutusu
                etiket="Adı tuvalde göster"
                isaretli={nesne.showLabel !== false}
                onChange={(v) => uygula({ showLabel: v }, v ? 'Ad gösterildi' : 'Ad gizlendi')}
              />
            )}
          </Bolum>
        )}

        {/* Renk */}
        {yetenek.renk && (
          <Bolum baslik="Renk">
            <div className="flex flex-wrap items-center gap-1.5">
              {NESNE_RENKLERI.map((c) => {
                const secili = c.hex.toLowerCase() === renk.toLowerCase();
                return (
                  <button
                    key={c.hex}
                    type="button"
                    aria-label={`Renk: ${c.name}`}
                    aria-pressed={secili}
                    title={c.name}
                    onClick={() => uygula(renkYamasi(nesne, c.hex), `Renk: ${c.name}`)}
                    className={`w-7 h-7 rounded-full border border-foreground/10 grid place-items-center transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${secili ? 'ring-2 ring-primary ring-offset-2 ring-offset-popover' : 'hover:scale-110'}`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {secili && <Check className="w-4 h-4 text-primary-foreground" aria-hidden="true" />}
                  </button>
                );
              })}
              {/* Özel renk: sürüklerken canlı, bırakınca tek geri alma adımı */}
              <label
                title="Özel renk seç"
                className={`relative w-7 h-7 rounded-full border border-dashed grid place-items-center cursor-pointer transition-colors text-muted-foreground hover:text-foreground hover:border-primary focus-within:ring-2 focus-within:ring-primary ${paletteVar ? 'border-border bg-card' : 'border-primary ring-2 ring-primary ring-offset-2 ring-offset-popover'}`}
                style={paletteVar ? undefined : { backgroundColor: renk }}
              >
                {paletteVar && <span className="text-sm font-bold leading-none" aria-hidden="true">+</span>}
                <input
                  type="color"
                  aria-label="Özel renk seç"
                  value={/^#[0-9a-f]{6}$/i.test(renk) ? renk : '#5b8db8'}
                  onChange={(e) => canli(renkYamasi(nesne, e.target.value), 'Renk değiştirildi')}
                  onBlur={bitir}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </label>
            </div>
          </Bolum>
        )}

        {/* Çizgi: kalınlık ve biçim */}
        {kalinlik !== null && yetenek.kalinlik !== null && (
          <Bolum baslik="Çizgi kalınlığı">
            <div role="radiogroup" aria-label="Çizgi kalınlığı" className="grid grid-cols-4 gap-1.5">
              {kalinlikSecenekleri(yetenek.kalinlik).map((s) => {
                const secili = Math.abs(s.deger - kalinlik) < 0.05;
                return (
                  <button
                    key={s.etiket}
                    type="button"
                    role="radio"
                    aria-checked={secili}
                    onClick={() => uygula({ thickness: s.deger } as Partial<MathObject>, `Çizgi kalınlığı: ${s.etiket.toLocaleLowerCase('tr')}`)}
                    className={`${SECIM_DUGMESI} ${secimSinifi(secili)} flex flex-col items-center justify-center gap-1 py-2`}
                  >
                    <svg width="34" height="10" viewBox="0 0 34 10" aria-hidden="true">
                      <line x1="3" y1="5" x2="31" y2="5" stroke="currentColor" strokeWidth={Math.min(8, s.deger)} strokeLinecap="round" />
                    </svg>
                    <span className="text-[11px] font-semibold leading-none">{s.etiket}</span>
                  </button>
                );
              })}
            </div>
          </Bolum>
        )}
        {yetenek.cizgiBicimi && (
          <Bolum baslik="Çizgi biçimi">
            <div role="radiogroup" aria-label="Çizgi biçimi" className="grid grid-cols-3 gap-1.5">
              {CIZGI_BICIMLERI.map((b) => {
                const secili = cizgiBicimi === b.deger;
                return (
                  <button
                    key={b.deger}
                    type="button"
                    role="radio"
                    aria-checked={secili}
                    onClick={() => uygula({ style: b.deger } as Partial<MathObject>, `Çizgi biçimi: ${b.etiket.toLocaleLowerCase('tr')}`)}
                    className={`${SECIM_DUGMESI} ${secimSinifi(secili)} flex flex-col items-center justify-center gap-1 py-2`}
                  >
                    <svg width="40" height="10" viewBox="0 0 40 10" aria-hidden="true">
                      <line x1="3" y1="5" x2="37" y2="5" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeDasharray={b.desen} />
                    </svg>
                    <span className="text-[11px] font-semibold leading-none">{b.etiket}</span>
                  </button>
                );
              })}
            </div>
          </Bolum>
        )}

        {/* Dolgu */}
        {dolgu !== null && (
          <Bolum baslik="Dolgu">
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={dolgu}
                aria-label="Dolgu opaklığı"
                aria-valuetext={dolgu <= 0 ? 'Dolgu yok' : `Yüzde ${Math.round(dolgu * 100)}`}
                onChange={(e) => canli(dolguYamasi(nesne, Number(e.target.value)), 'Dolgu değiştirildi')}
                onPointerUp={bitir}
                onKeyUp={bitir}
                onBlur={bitir}
                className="flex-1 h-5 accent-primary cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              />
              <span className="w-14 text-right text-xs font-bold text-primary tabular-nums">{dolgu <= 0 ? 'Yok' : `%${Math.round(dolgu * 100)}`}</span>
            </div>
          </Bolum>
        )}

        {/* Nokta boyutu */}
        {yetenek.noktaBoyutu && (
          <Bolum baslik="Nokta boyutu">
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={3}
                max={14}
                step={0.5}
                value={noktaBoyu}
                aria-label="Nokta boyutu"
                onChange={(e) => canli({ size: Number(e.target.value) } as Partial<MathObject>, 'Nokta boyutu değiştirildi')}
                onPointerUp={bitir}
                onKeyUp={bitir}
                onBlur={bitir}
                className="flex-1 h-5 accent-primary cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              />
              <span className="w-14 text-right text-xs font-bold text-primary tabular-nums">{formatTurkishNumber(noktaBoyu)} px</span>
            </div>
            {(nesne as PointObject).size !== undefined && (
              <button
                type="button"
                onClick={() => uygula({ size: undefined } as Partial<MathObject>, 'Nokta boyutu varsayılana döndü')}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Varsayılan boyuta dön
              </button>
            )}
          </Bolum>
        )}

        {/* Yazı boyutu (not) */}
        {yetenek.yaziBoyutu && (
          <Bolum baslik="Yazı boyutu">
            <div role="radiogroup" aria-label="Yazı boyutu" className="grid grid-cols-3 gap-1.5">
              {YAZI_BOYUTLARI.map((b) => {
                const secili = yaziBoyu === b.boy;
                return (
                  <button
                    key={b.boy}
                    type="button"
                    role="radio"
                    aria-checked={secili}
                    onClick={() => uygula({ fontSize: b.boy } as Partial<MathObject>, `Yazı boyutu: ${b.etiket.toLocaleLowerCase('tr')}`)}
                    className={`${SECIM_DUGMESI} ${secimSinifi(secili)} py-2 text-xs font-semibold`}
                  >
                    {b.etiket}
                  </button>
                );
              })}
            </div>
          </Bolum>
        )}

        {/* Ölçüler */}
        {gorunenOlculer.length > 0 && (
          <Bolum baslik="Ölçüler">
            <div className="grid gap-1.5">
              {gorunenOlculer.map((o) => (
                <OnayKutusu
                  key={o.anahtar}
                  etiket={o.etiket}
                  isaretli={olcuAcikMi(nesne, o.anahtar)}
                  onChange={(v) => uygula({ [o.anahtar]: v } as Partial<MathObject>, `${o.ad} ${v ? 'gösterildi' : 'gizlendi'}`)}
                />
              ))}
            </div>
          </Bolum>
        )}

        {/* Görünürlük */}
        <Bolum baslik="Görünüm">
          <div className="grid gap-1.5">
            <OnayKutusu
              etiket="Tuvalde göster"
              isaretli={nesne.visible !== false}
              onChange={(v) => uygula({ visible: v }, v ? 'Nesne gösterildi' : 'Nesne gizlendi')}
            />
            {yetenek.sabitle && (
              <OnayKutusu
                etiket="Tuvaldeki yerini sabitle"
                isaretli={nesne.locked === true}
                onChange={(v) => uygula({ locked: v || undefined }, v ? 'Kaydırıcının yeri sabitlendi' : 'Kaydırıcının yeri serbest bırakıldı')}
              />
            )}
          </div>
        </Bolum>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
          <button
            type="button"
            onClick={() => {
              bekleyenRef.current = null;
              deleteObject(id);
              onClose();
            }}
            className="mr-auto inline-flex items-center gap-1.5 px-2 py-2 rounded-xl text-xs font-semibold text-destructive hover:bg-destructive/10 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Sil
          </button>
          {duzenleyiciEtiketi && (
            <button
              type="button"
              onClick={() => {
                kapat();
                onDuzenleyiciAc?.(id);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-foreground bg-muted hover:bg-muted/70 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              {duzenleyiciEtiketi}
            </button>
          )}
          <button
            type="button"
            onClick={kapat}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            Tamam
          </button>
        </div>
      </div>
    </Modal>
  );

  // Pencere köküne (yoksa sayfanın gövdesine) taşınır; React olayları portaldan satıra kabarcıklanmasın diye durdurulur
  const durdur = (e: React.SyntheticEvent) => e.stopPropagation();
  return createPortal(
    <div className="contents" onClick={durdur} onDoubleClick={durdur} onPointerDown={durdur}>
      {pencere}
    </div>,
    kok ?? document.body
  );
}
