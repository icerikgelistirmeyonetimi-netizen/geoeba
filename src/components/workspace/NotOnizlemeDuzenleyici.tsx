'use client';

/**
 * NOT DÜZENLEYİCİSİ: notun yalnız görünümü üzerinde yazılır (kullanıcı, Aralık 2026: "düzenlede önizlemedeki görünüm
 * olsun sadece ve o bölümde imleç görünsün; düz yazı ile paragrafı yazabilmeliyim orada").
 *
 * - Görünüm tuvaldeki notla aynı dizgidir (formulDizgisi.notDizgisi): sözcükler satır genişliğinde alt satıra kayar,
 *   formüller çizilmiş hâliyle durur. Yanıp sönen imleç düz yazının içinde, formülün önünde ya da arkasındadır.
 * - Yazı görünmez bir yazı alanından alınır (Türkçe klavye, yapıştırma, geri alma, IME tarayıcının kendisinindir):
 *   Enter yeni paragraf, Ctrl+Enter kaydet; oklar, Home / End görsel satıra göre; seçim (Shift+ok, Ctrl+A) vurgulanır.
 * - Formül tek parçadır: ok tuşu formülün üstünden atlar, Backspace / Delete formülün tamamını siler. Formülün içindeki
 *   parçalar (pay, payda, üs, kök içi, boş kutu…) tıklanarak ya da Tab ile seçilir; parçanın altında küçük bir yazma
 *   alanı açılır (Enter tamam, Esc vazgeç, Tab sonraki kutu) ve yazıldıkça görünüm değişir.
 */
import React, { useLayoutEffect, useRef, useState } from 'react';
import { dikeyImlec, imlecYeri, noktadanImlec, notParcalari, type FormulOgesi, type Kaynak, type NotBicimi, type Olcucu } from '@/math/formulDizgisi';
import { FormulOgeleri, tarayiciOlcucu as gercekOlcucu, tuvalNotDizgisi } from './FormulCizimi';

type Alan = Extract<FormulOgesi, { t: 'alan' }>;

/** Düzenleyicinin iç kenar boşluğu (px); TextNoteDialog kap genişliğinden düşer */
export const DOLGU = 8;

/** Tab sırası: önce kutular (pay, payda, üs…), soldan sağa; aynı yerde başlayanlarda küçük olan önce */
export function sekmeSirasi(alanlar: readonly Alan[]): Alan[] {
  const kutular = alanlar.filter((a) => a.tur === 'kutu');
  const essiz = new Map<string, Alan>();
  for (const a of kutular) if (!essiz.has(`${a.bas}:${a.son}`)) essiz.set(`${a.bas}:${a.son}`, a);
  return [...essiz.values()].sort((p, q) => p.bas - q.bas || p.son - q.son);
}

/** Tab ile gidilecek alan (yön +1 / −1); seçili alan listede yoksa yerine göre en yakını */
export function komsuAlan(alanlar: readonly Alan[], secili: Kaynak, yon: 1 | -1): Alan | null {
  const sira = sekmeSirasi(alanlar);
  if (!sira.length) return null;
  const i = sira.findIndex((a) => a.bas === secili.bas && a.son === secili.son);
  if (i >= 0) return sira[(i + yon + sira.length) % sira.length];
  const sonraki = yon > 0 ? sira.find((a) => a.bas > secili.bas) ?? sira[0] : [...sira].reverse().find((a) => a.bas < secili.bas) ?? sira[sira.length - 1];
  return sonraki;
}

/** Metindeki formüllerin `$` konumları: açılış (ac) ve kapanış (ka); satır içinde kapanmayan `$` formül değildir */
export function formulSinirlari(metin: string): { ac: number; ka: number }[] {
  const out: { ac: number; ka: number }[] = [];
  let bas = 0;
  for (const satir of metin.split('\n')) {
    for (const p of notParcalari(satir)) if (p.formul) out.push({ ac: bas + p.bas - 1, ka: bas + p.bas + p.s.length });
    bas += satir.length + 1;
  }
  return out;
}

/**
 * Tuşun formül kuralına göre sonucu: ok formülün üstünden atlar, Backspace / Delete formülü bütün siler. Kural yoksa
 * null (tarayıcı olağan işler).
 */
export function formulTusu(metin: string, i: number, tus: 'sol' | 'sag' | 'geri' | 'sil'): { metin: string; imlec: number } | null {
  const f = formulSinirlari(metin);
  const icinde = f.find((x) => i > x.ac && i <= x.ka);
  if (tus === 'sag') {
    const r = f.find((x) => x.ac === i) ?? icinde;
    return r ? { metin, imlec: r.ka + 1 } : null;
  }
  if (tus === 'sol') {
    const r = f.find((x) => x.ka + 1 === i) ?? icinde;
    return r ? { metin, imlec: r.ac } : null;
  }
  if (tus === 'geri') {
    const r = f.find((x) => x.ka + 1 === i) ?? icinde;
    return r ? { metin: metin.slice(0, r.ac) + metin.slice(r.ka + 1), imlec: r.ac } : null;
  }
  const r = f.find((x) => x.ac === i) ?? icinde;
  return r ? { metin: metin.slice(0, r.ac) + metin.slice(r.ka + 1), imlec: r.ac } : null;
}

export interface NotDuzenleyiciProps {
  metin: string;
  boy: number;
  renk: string;
  /** Satır kaydırma genişliği (bu görünümün pikseli) */
  enGenislik?: number;
  /** Düz yazının kalınlığı, eğikliği ve altı çizililiği */
  bicim?: Pick<NotBicimi, 'kalin' | 'egik' | 'altiCizili'>;
  /** Ana yazının imleci / seçimi [bas, son] */
  secim: [number, number];
  onSecim: (secim: [number, number]) => void;
  /** Ana yazı değişti (yazma, yapıştırma, silme) */
  onMetin: (metin: string, secim: [number, number]) => void;
  /** Formül parçası seçimi (yerinde yazma alanı) */
  secili: Kaynak | null;
  onSec: (alan: Kaynak | null) => void;
  onAlanDegisti: (deger: string) => void;
  onVazgec: () => void;
  onKaydet: () => void;
  girdiRef: React.RefObject<HTMLInputElement>;
  yaziRef: React.RefObject<HTMLTextAreaElement>;
  /** Boşken görünen davet yazısı */
  davet?: string;
}

export function NotOnizlemeDuzenleyici({
  metin, boy, renk, enGenislik, bicim, secim, onSecim, onMetin, secili, onSec, onAlanDegisti, onVazgec, onKaydet, girdiRef, yaziRef, davet = 'Yazmaya başlayın…',
}: NotDuzenleyiciProps) {
  const { kalin, egik, altiCizili } = bicim ?? {};
  const dizgi = tuvalNotDizgisi(metin, boy, enGenislik, { kalin, egik, altiCizili });
  // İmleç yerleri düz yazının biçimiyle ölçülür
  const tarayiciOlcucu: Olcucu = (s, b) => gercekOlcucu(s, b, !!egik, kalin !== false);
  const alanlar = dizgi.ogeler.filter((o): o is Alan => o.t === 'alan');
  const kutular = alanlar.filter((a) => a.tur === 'kutu');
  const seciliAlan = secili ? alanlar.find((a) => a.bas === secili.bas && a.son === secili.son) : undefined;
  // Seçili alan (yazarken yapı geçici olarak bozulsa da) son bilinen yerinde kalır
  const sonYer = useRef<Alan | null>(null);
  if (seciliAlan) sonYer.current = seciliAlan;
  const yer = secili ? seciliAlan ?? sonYer.current : null;
  const [odakta, setOdakta] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const w = Math.max(enGenislik !== undefined && Number.isFinite(enGenislik) ? enGenislik : dizgi.w, dizgi.w, 160) + DOLGU * 2;
  const h = Math.max(dizgi.h, boy * 1.3) + DOLGU * 2;

  // Yazı alanının seçimi imleçle eşit tutulur (yazarken imleç yerinde kalsın)
  useLayoutEffect(() => {
    const ta = yaziRef.current;
    if (!ta || secili) return;
    if (ta.selectionStart !== secim[0] || ta.selectionEnd !== secim[1]) ta.setSelectionRange(secim[0], secim[1]);
  });

  // Yeni formül parçası seçilince yazma alanına odaklan, imleç sona
  const oncekiSecim = useRef<string>('');
  useLayoutEffect(() => {
    const anahtar = secili ? `${secili.bas}` : '';
    if (!secili || anahtar === oncekiSecim.current) {
      oncekiSecim.current = anahtar;
      return;
    }
    oncekiSecim.current = anahtar;
    const g = girdiRef.current;
    if (g) {
      g.focus();
      const n = g.value.length;
      g.setSelectionRange(n, n);
    }
  }, [secili, girdiRef]);

  /** Next.js'te React olayları belgede dinler; pencerenin (Modal) Esc / Tab dinleyicisi de belgede: aynı düğümde durdurulur */
  const durdur = (e: React.KeyboardEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.nativeEvent.stopImmediatePropagation();
  };

  /** Formül parçasını kapatıp ana yazıya dön: imleç parçanın formülünün arkasında */
  const parcadanCik = () => {
    const f = secili ? formulSinirlari(metin).find((x) => secili.bas > x.ac && secili.son <= x.ka) : undefined;
    // Odak hemen yazı alanına döner: bir sonraki kareye kalırsa ardından basılan ilk harfler kayboluyordu
    yaziRef.current?.focus();
    onSec(null);
    const i = f ? f.ka + 1 : secim[1];
    onSecim([i, i]);
  };

  const parcaTusu = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      if (!secili) return;
      const k = komsuAlan(alanlar, secili, e.shiftKey ? -1 : 1);
      if (k) {
        durdur(e);
        onSec({ bas: k.bas, son: k.son });
      }
    } else if (e.key === 'Enter') {
      durdur(e);
      parcadanCik();
    } else if (e.key === 'Escape') {
      durdur(e);
      yaziRef.current?.focus();
      onVazgec();
    }
  };

  const yaziTusu = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget;
    const a = ta.selectionStart ?? 0, b = ta.selectionEnd ?? a;
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      durdur(e);
      onKaydet();
      return;
    }
    if (e.key === 'Tab' && !e.shiftKey) {
      // Tab: imleçten sonraki ilk formül kutusu (yoksa olağan odak geçişi)
      const k = sekmeSirasi(alanlar).find((x) => x.bas >= a) ?? null;
      if (k) {
        durdur(e);
        onSec({ bas: k.bas, son: k.son });
      }
      return;
    }
    if (e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
    const uygula = (r: { metin: string; imlec: number } | null) => {
      if (!r) return false;
      e.preventDefault();
      if (r.metin !== metin) onMetin(r.metin, [r.imlec, r.imlec]);
      else onSecim([r.imlec, r.imlec]);
      return true;
    };
    if (a === b) {
      if (e.key === 'ArrowRight' && uygula(formulTusu(metin, a, 'sag'))) return;
      if (e.key === 'ArrowLeft' && uygula(formulTusu(metin, a, 'sol'))) return;
      if (e.key === 'Backspace' && uygula(formulTusu(metin, a, 'geri'))) return;
      if (e.key === 'Delete' && uygula(formulTusu(metin, a, 'sil'))) return;
    }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const i = dikeyImlec(dizgi, metin, b, e.key === 'ArrowUp' ? -1 : 1, boy, tarayiciOlcucu);
      onSecim([i, i]);
      return;
    }
    if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      const satir = dizgi.satirlar.find((s) => s.bas <= b && b <= s.son) ?? dizgi.satirlar[dizgi.satirlar.length - 1];
      const i = e.key === 'Home' ? satir?.bas ?? 0 : satir?.son ?? metin.length;
      onSecim([i, i]);
    }
  };

  /** Görünüme basış: formül parçasında o parça seçilir, başka yerde imleç basılan yere gider */
  const basis = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    e.preventDefault();
    const kutu = svg.getBoundingClientRect();
    const x = (e.clientX - kutu.left) * (w / kutu.width) - DOLGU;
    const y = (e.clientY - kutu.top) * (h / kutu.height) - DOLGU;
    // En küçük kapsayan formül parçası (iç içe parçalarda içteki)
    const parca = kutular
      .filter((p) => x >= p.x - 2 && x <= p.x + p.w + 2 && y >= p.y - 2 && y <= p.y + p.h + 2)
      .sort((p, q) => p.w * p.h - q.w * q.h)[0];
    if (parca) {
      onSec({ bas: parca.bas, son: parca.son });
      return;
    }
    onSec(null);
    const i = noktadanImlec(dizgi, metin, x, y, boy, tarayiciOlcucu);
    onSecim(e.shiftKey ? [Math.min(secim[0], i), Math.max(secim[1], i)] : [i, i]);
    yaziRef.current?.focus();
  };

  const imlec = !secili && secim[0] === secim[1] ? imlecYeri(dizgi, metin, secim[1], boy, tarayiciOlcucu) : null;
  // Seçim vurgusu: her görsel satırda seçimin o satıra düşen parçası
  const vurgular = secim[0] !== secim[1]
    ? dizgi.satirlar.flatMap((s) => {
        const a = Math.max(secim[0], s.bas), b = Math.min(secim[1], s.son);
        if (a >= b) return [];
        const p = imlecYeri(dizgi, metin, a, boy, tarayiciOlcucu), q = imlecYeri(dizgi, metin, b, boy, tarayiciOlcucu);
        return [{ x: p.x, y: s.y - s.ust, w: Math.max(3, q.x - p.x), h: s.ust + s.alt }];
      })
    : [];

  const girdiGenisligi = yer ? Math.min(360, Math.max(84, yer.w + 36)) : 0;
  const girdiSolu = yer ? Math.max(0, Math.min(w - girdiGenisligi, DOLGU + yer.x + yer.w / 2 - girdiGenisligi / 2)) : 0;
  const imlecKonumu = imlec ?? { x: 0, y: 0, h: boy };

  return (
    <div
      className={`relative inline-block min-w-full rounded-xl transition-shadow ${odakta || secili ? 'ring-2 ring-ring/30' : ''}`}
      style={{ paddingBottom: secili && yer ? Math.max(0, yer.y + yer.h + 44 - dizgi.h) : 0 }}
      data-duzenlenebilir-onizleme
    >
      <svg
        ref={svgRef}
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label="Notun görünümü: yazmak için tıklayın"
        className="block cursor-text overflow-visible"
        onMouseDown={basis}
      >
        <g transform={`translate(${DOLGU} ${DOLGU})`}>
          {vurgular.map((v, i) => (
            <rect key={i} x={v.x} y={v.y} width={v.w} height={v.h} className="fill-primary/20" pointerEvents="none" />
          ))}
        </g>
        {!metin && (
          <text x={DOLGU} y={DOLGU + boy * 0.95} fontSize={boy} className="fill-muted-foreground/60 font-sans" pointerEvents="none">
            {davet}
          </text>
        )}
        <FormulOgeleri ogeler={dizgi.ogeler} x={DOLGU} y={DOLGU} renk={renk} />
        <g transform={`translate(${DOLGU} ${DOLGU})`}>
          {kutular.map((a, i) => (
            <rect
              key={`${i}-${a.bas}-${a.son}`}
              x={a.x - 1.5}
              y={a.y - 1}
              width={a.w + 3}
              height={a.h + 2}
              rx={3}
              className="fill-transparent hover:fill-primary/10 hover:stroke-primary/40"
              strokeWidth={1}
              pointerEvents="none"
              data-alan={a.tur}
              data-alan-metni={metin.slice(a.bas, a.son)}
            />
          ))}
          {yer && (
            <rect x={yer.x - 2} y={yer.y - 1.5} width={yer.w + 4} height={yer.h + 3} rx={3} className="fill-primary/10 stroke-primary pointer-events-none" strokeWidth={1.5} strokeDasharray="3 2" data-secili-alan />
          )}
          {imlec && odakta && (
            <rect x={imlecKonumu.x - 0.75} y={imlecKonumu.y + 1} width={1.6} height={Math.max(8, imlecKonumu.h - 2)} fill={renk} pointerEvents="none" data-imlec>
              <animate attributeName="opacity" values="1;0;1" keyTimes="0;0.5;1" dur="1.06s" repeatCount="indefinite" calcMode="discrete" />
            </rect>
          )}
        </g>
      </svg>
      {/* Görünmez yazı alanı: klavye, yapıştırma, geri alma ve Türkçe karakterler tarayıcının kendisinden gelir */}
      <textarea
        ref={yaziRef}
        value={metin}
        onChange={(e) => onMetin(e.target.value, [e.target.selectionStart ?? 0, e.target.selectionEnd ?? 0])}
        onSelect={(e) => {
          const t = e.currentTarget;
          if (t.selectionStart !== secim[0] || t.selectionEnd !== secim[1]) onSecim([t.selectionStart ?? 0, t.selectionEnd ?? 0]);
        }}
        onKeyDown={yaziTusu}
        onFocus={() => setOdakta(true)}
        onBlur={() => setOdakta(false)}
        aria-label="Not metni (Enter yeni paragraf, Ctrl+Enter kaydet)"
        spellCheck={false}
        className="absolute opacity-0 pointer-events-none resize-none overflow-hidden"
        style={{ left: DOLGU + imlecKonumu.x, top: DOLGU + imlecKonumu.y, width: 1, height: Math.max(8, imlecKonumu.h), fontSize: 16 }}
        data-not-yazi-alani
      />
      {secili && yer && (
        <div className="absolute z-10" style={{ left: girdiSolu, top: DOLGU + yer.y + yer.h + 6, width: girdiGenisligi }}>
          <input
            ref={girdiRef}
            value={metin.slice(secili.bas, secili.son)}
            onChange={(e) => onAlanDegisti(e.target.value)}
            onKeyDown={parcaTusu}
            aria-label="Seçili formül parçasını düzenle (Tab sonraki kutu, Enter tamam, Esc vazgeç)"
            placeholder="yazın"
            spellCheck={false}
            className="w-full rounded-lg border border-primary bg-card px-2 py-1 text-sm font-mono text-foreground shadow-lg outline-none ring-2 ring-ring/25"
            data-alan-girdisi
          />
        </div>
      )}
    </div>
  );
}
