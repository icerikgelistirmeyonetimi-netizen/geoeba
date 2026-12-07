'use client';

/**
 * Dosya > Kaydet / Farklı Kaydet: çalışmaya ad verilir ve dosyanın biçimi seçilir (math/calismaDosyasi.ts). Kaydedilince
 * dosyanın nasıl yeniden açılacağı yazılır; başka öğretmenlerle paylaşmak için bağlantı önerilir.
 */
import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileText, MousePointerClick, Save, Share2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { CALISMA_UZANTISI, type CalismaBicimi } from '@/math/calismaDosyasi';
import { calismaMetni, calismayiKaydet, type CalismaIstegi, type KayitSonucu } from './calismaKaydi';

export interface KaydetIstegi extends CalismaIstegi {
  ad: string;
  bicim: CalismaBicimi;
  /** Kaydedildikten sonra yapılacak iş (ör. yeni çalışma açma); verilirse sonuç ekranı gösterilmez */
  sonra?: () => void;
}

interface KaydetModaliProps {
  /** null: kapalı */
  istek: KaydetIstegi | null;
  onKapat: () => void;
  onKaydedildi: (sonuc: KayitSonucu, ad: string, bicim: CalismaBicimi) => void;
  /** Verilmezse "Bağlantıyla paylaş" düğmesi görünmez */
  onPaylas?: () => void;
}

const BICIMLER: { id: CalismaBicimi; ad: string; aciklama: string; Simge: typeof FileText }[] = [
  { id: 'sayfa', ad: 'Çift tıklayınca açılan dosya', aciklama: 'Dosyaya çift tıklayınca çizim tarayıcıda açılır. Başka öğretmenlere göndermeye uygundur.', Simge: MousePointerClick },
  { id: 'dosya', ad: 'Çalışma dosyası', aciklama: 'Yalnız Çizim Stüdyosu’nda, Dosya > Aç ile açılır.', Simge: FileText },
];

const IKINCIL = 'inline-flex min-h-[44px] items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold text-foreground bg-muted hover:bg-muted/80 border border-border/60 transition-all cursor-pointer active:scale-95 focus-visible:ring-2 focus-visible:ring-primary outline-none';
const BIRINCIL = 'inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-black shadow-lg shadow-primary/30 transition-all cursor-pointer active:scale-95 focus-visible:ring-2 focus-visible:ring-ring outline-none disabled:opacity-60';

export function KaydetModali({ istek, onKapat, onKaydedildi, onPaylas }: KaydetModaliProps) {
  const [ad, setAd] = useState('');
  const [bicim, setBicim] = useState<CalismaBicimi>('sayfa');
  const [suruyor, setSuruyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [sonuc, setSonuc] = useState<KayitSonucu | null>(null);
  const adRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!istek) return;
    setAd(istek.ad);
    setBicim(istek.kademe ? istek.bicim : 'dosya');
    setSuruyor(false);
    setHata(null);
    setSonuc(null);
  }, [istek]);

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!istek || suruyor) return;
    setSuruyor(true);
    setHata(null);
    try {
      const kayit = await calismayiKaydet(await calismaMetni(istek, bicim, ad), ad, bicim);
      if (kayit) {
        onKaydedildi(kayit, ad, bicim);
        if (istek.sonra) {
          onKapat();
          istek.sonra();
        } else setSonuc(kayit);
      }
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Çalışma kaydedilemedi. Lütfen tekrar deneyin.');
    } finally {
      setSuruyor(false);
    }
  };

  return (
    <Modal
      isOpen={!!istek}
      onClose={onKapat}
      labelledBy="kaydet-baslik"
      initialFocusRef={adRef}
      overlayClassName="bg-ada-murekkep/60 backdrop-blur-sm animate-in fade-in duration-200"
      className="bg-card text-card-foreground border border-border w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200"
    >
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 shrink-0 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/25">
          {sonuc ? <CheckCircle2 className="w-6 h-6" aria-hidden="true" /> : <Save className="w-6 h-6" aria-hidden="true" />}
        </div>
        <h2 id="kaydet-baslik" className="text-lg font-black text-foreground tracking-tight">
          {sonuc ? 'Çalışma kaydedildi' : 'Çalışmayı kaydet'}
        </h2>
      </div>

      {sonuc ? (
        <>
          <div role="status" className="space-y-2 text-sm leading-relaxed text-muted-foreground">
            <p>
              <span className="font-bold text-foreground break-all">{sonuc.dosyaAdi}</span>{' '}
              {sonuc.tutamac ? 'seçtiğiniz klasöre kaydedildi.' : 'İndirilenler klasörüne kaydedildi.'}
            </p>
            <p>
              {bicim === 'sayfa'
                ? 'Açmak için dosyaya çift tıklayın ya da Dosya > Aç ile seçin.'
                : 'Açmak için Dosya > Aç ile bu dosyayı seçin. Dosyaya çift tıklanırsa çizim yerine yazı görünür.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-border">
            {onPaylas && (
              <button type="button" onClick={() => { onKapat(); onPaylas(); }} className={IKINCIL}>
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Bağlantıyla paylaş</span>
              </button>
            )}
            <button type="button" onClick={onKapat} className={BIRINCIL}>Tamam</button>
          </div>
        </>
      ) : (
        <form onSubmit={kaydet} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-muted-foreground">Çalışmanın adı</span>
            <input
              ref={adRef}
              value={ad}
              maxLength={80}
              onChange={(e) => setAd(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full min-h-[44px] rounded-2xl border border-border bg-muted/50 px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </label>
          {istek?.kademe && (
            <fieldset className="space-y-2">
              <legend className="text-xs font-bold text-muted-foreground pb-1.5">Dosya türü</legend>
              {BICIMLER.map(({ id, ad: baslik, aciklama, Simge }) => (
                <label
                  key={id}
                  className={`flex items-start gap-3 rounded-2xl border p-3 cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-primary ${bicim === id ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted/60'}`}
                >
                  <input type="radio" name="kaydet-bicim" value={id} checked={bicim === id} onChange={() => setBicim(id)} className="sr-only" />
                  <Simge className={`w-5 h-5 mt-0.5 shrink-0 ${bicim === id ? 'text-primary' : 'text-muted-foreground'}`} aria-hidden="true" />
                  <span className="space-y-0.5 min-w-0">
                    <span className="block text-sm font-bold text-foreground">
                      {baslik} <span className="font-normal text-muted-foreground">({CALISMA_UZANTISI[id]})</span>
                    </span>
                    <span className="block text-xs text-muted-foreground leading-relaxed">{aciklama}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          )}
          {hata && <p role="alert" className="rounded-2xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-foreground leading-relaxed">{hata}</p>}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-border">
            <button type="button" onClick={onKapat} className={IKINCIL}>Vazgeç</button>
            <button type="submit" disabled={suruyor} className={BIRINCIL}>
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{suruyor ? 'Kaydediliyor…' : 'Kaydet'}</span>
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
