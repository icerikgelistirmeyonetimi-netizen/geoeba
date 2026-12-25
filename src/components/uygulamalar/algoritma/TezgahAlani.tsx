'use client';

/**
 * Algoritma Laboratuvarı — tezgâh (lise): robotsuz veri ve metin işlerinin tuvali. 3B sahnenin yerini alır,
 * aynı tuval panelinde durur (iki panel kuralı: tuval + kod). Üstten alta:
 *
 * - Veri: tezgâhtaki listeler; harf listesinde her harfin altında alfabedeki sırası (A = 1). HER h ∈ M döngüsünün
 *   o an okuduğu eleman ve niceleyicinin karşı örneği / örneği halkayla gösterilir.
 * - Şifre çarkı (isteğe bağlı): dış halka açık harfler, iç halka k kadar dönmüş şifreli harfler; k değişince
 *   iç halka döner, okunan harfin dilimi vurgulanır.
 * - İzleme tablosu: değişkenlerin değerleri, her değişimde bir satır (değişen hücre vurgulu); son satırlar görünür.
 * - Çıktı: YAZDIR'ın yazdıkları; şerit (hedef görünürse altında karşılaştırmalı), ağaç şeması (sıralı n'liler,
 *   sayma) ya da değer tablosu (x, f(x)).
 *
 * Oynatıcı bu bileşeni SahneAlani gibi kullanır (SahneTutamaci): `oynat` bir adımı bekletir (adım sayısına göre
 * kısalır; uzun izler ~7 saniyede biter), görüntü izin o anki konumundan React ile çizilir.
 */
import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import type { SahneTutamaci } from './SahneAlani';
import { ALFABE, HARF_SAYISI, ciktiOgesiMetni, listeDegerleri, siradakiHarf, type CiktiOgesi, type DunyaTanimi, type Hedef } from './dunya';
import { degerMetni, type Iz } from './yorumlayici';
import { useBoyut } from './ortak';

export interface TezgahAlaniProps {
  dunya: DunyaTanimi;
  hedef: Hedef;
  iz: Iz;
  /** Ekrandaki konum (−1: başlangıç) */
  konum: number;
  azHareket: boolean;
  /** Açıkken alttaki ileti şeridinin yerini alan ipucu kartı */
  ipucu?: React.ReactNode;
  altBilgi?: React.ReactNode;
}

const KART = 'rounded-[18px] bg-card/95 p-3 shadow-sm ring-1 ring-border';
const ETIKET = 'mb-2 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground';

/** Bölüm başlığındaki küçük simge (elle çizilmiş, 16 px) */
function Isaret({ tur }: { tur: 'veri' | 'cark' | 'iz' | 'cikti' }) {
  const ortak = { viewBox: '0 0 24 24', className: 'h-4 w-4 shrink-0', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  if (tur === 'veri')
    return (
      <svg {...ortak}>
        <rect x="3" y="7" width="5.5" height="10" rx="1.4" />
        <rect x="9.25" y="7" width="5.5" height="10" rx="1.4" />
        <rect x="15.5" y="7" width="5.5" height="10" rx="1.4" />
      </svg>
    );
  if (tur === 'cark')
    return (
      <svg {...ortak}>
        <circle cx="12" cy="12" r="8.5" />
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 3.5v4.3M20.5 12h-4.3" />
      </svg>
    );
  if (tur === 'iz')
    return (
      <svg {...ortak}>
        <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
        <path d="M3.5 9.5h17M10 4.5v15" />
      </svg>
    );
  return (
    <svg {...ortak}>
      <rect x="3.5" y="13.5" width="17" height="6" rx="1.6" />
      <path d="M12 3.5v7M8.8 7.6 12 10.8l3.2-3.2" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Veri: listeler
// ---------------------------------------------------------------------------

function ListeSatiri({ dunya, ad, okunan, tanik, okunanAd }: { dunya: DunyaTanimi; ad: string; okunan: number | null; tanik: { sira: number; tur: 'karsi' | 'ornek' } | null; okunanAd?: string }) {
  const l = dunya.tezgah?.listeler?.find((x) => x.ad === ad);
  const d = listeDegerleri(dunya, ad);
  if (!l || !d) return null;
  return (
    <div className="flex flex-col gap-1.5" data-tezgah-liste={ad}>
      <div className="flex items-baseline gap-2">
        <span className="rounded-full bg-[#216a78]/15 px-2 py-0.5 font-mono text-[14px] font-extrabold text-[#1a5a66] dark:text-[#9fd3dc]">{ad}</span>
        {l.etiket && <span className="text-[13px] font-semibold text-muted-foreground">{l.etiket}</span>}
        <span className="ml-auto text-[12px] font-bold tabular-nums text-muted-foreground">{d.degerler.length} eleman</span>
      </div>
      <div className="flex flex-wrap gap-1.5 pt-3">
        {d.degerler.map((v, i) => {
          const simdi = okunan === i + 1;
          const t = tanik?.sira === i + 1 ? tanik.tur : null;
          const halka = simdi ? 'ring-[3px] ring-ada-mercan' : t === 'karsi' ? 'ring-[3px] ring-[#c0392b]' : t === 'ornek' ? 'ring-[3px] ring-ada-vurgu' : 'ring-1 ring-border';
          return (
            <div key={i} className="relative">
              {(simdi || t) && (
                <span
                  className={`absolute -top-[18px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-1.5 text-[11px] font-extrabold leading-[16px] text-white ${simdi ? 'bg-ada-mercan' : t === 'karsi' ? 'bg-[#c0392b]' : 'bg-ada-vurgu'}`}
                >
                  {simdi ? okunanAd ?? '•' : t === 'karsi' ? 'karşı örnek' : 'örnek'}
                </span>
              )}
              <div
                className={`flex min-w-[40px] flex-col items-center justify-center rounded-[10px] px-1.5 transition-[box-shadow,background-color] duration-200 ${d.harf ? 'h-[52px] bg-[#fbf7ee] dark:bg-[#22383a]' : 'h-[42px] bg-background'} ${halka}`}
              >
                <span className={`font-extrabold tabular-nums leading-none text-foreground ${d.harf ? 'font-baslik text-[22px]' : 'text-[16px]'}`}>{d.harf ? siradakiHarf(v) : degerMetni(v, false)}</span>
                {d.harf && <span className="mt-1 text-[10.5px] font-bold tabular-nums leading-none text-muted-foreground">{v}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Şifre çarkı
// ---------------------------------------------------------------------------

function SifreCarki({ kaydirma, vurgu, yon, azHareket }: { kaydirma: number | null; vurgu: number | null; yon: 'sifrele' | 'coz'; azHareket: boolean }) {
  const S = 236;
  const M = S / 2;
  const adim = 360 / HARF_SAYISI;
  const k = kaydirma === null ? 0 : (((Math.round(kaydirma) % HARF_SAYISI) + HARF_SAYISI) % HARF_SAYISI);
  const aci = (i: number) => -90 + i * adim;
  const nokta = (r: number, a: number) => [M + r * Math.cos((a * Math.PI) / 180), M + r * Math.sin((a * Math.PI) / 180)] as const;
  // Vurgulanan dilim: şifrelemede okunan harf dış halkada, çözmede iç halkada
  const dilim = vurgu === null ? null : yon === 'sifrele' ? vurgu - 1 : (((vurgu - 1 - k) % HARF_SAYISI) + HARF_SAYISI) % HARF_SAYISI;
  const dilimYolu = (i: number) => {
    const a1 = aci(i) - adim / 2;
    const a2 = aci(i) + adim / 2;
    const [x1, y1] = nokta(113, a1);
    const [x2, y2] = nokta(113, a2);
    const [x3, y3] = nokta(45, a2);
    const [x4, y4] = nokta(45, a1);
    return `M${x1} ${y1} A113 113 0 0 1 ${x2} ${y2} L${x3} ${y3} A45 45 0 0 0 ${x4} ${y4} Z`;
  };
  return (
    <svg viewBox={`0 0 ${S} ${S}`} className="h-auto w-full max-w-[236px]" role="img" aria-label={`Şifre çarkı: kaydırma ${kaydirma ?? 'bilinmiyor'}`} data-sifre-carki={k}>
      <circle cx={M} cy={M} r={115} className="fill-[#fbf7ee] stroke-[#c9b896] dark:fill-[#1d3436] dark:stroke-[#3d5a55]" strokeWidth={1.5} />
      <circle cx={M} cy={M} r={81} className="fill-[#e3f1ee] stroke-[#9cc9c1] dark:fill-[#173033] dark:stroke-[#2f5a55]" strokeWidth={1.5} />
      {dilim !== null && <path d={dilimYolu(dilim)} className="fill-ada-mercan/25 stroke-ada-mercan" strokeWidth={1.6} data-carkta-vurgu />}
      {/* Dış halka: açık harfler */}
      {[...ALFABE].map((h, i) => {
        const [x, y] = nokta(98, aci(i));
        return (
          <text key={`d${i}`} x={x} y={y} textAnchor="middle" dominantBaseline="central" transform={`rotate(${aci(i) + 90} ${x} ${y})`} fontSize={13} fontWeight={800} className="fill-ada-murekkep dark:fill-[#f2ecdf]">
            {h}
          </text>
        );
      })}
      {/* İç halka: şifreli harfler; k kadar döner */}
      <g style={{ transform: `rotate(${-k * adim}deg)`, transformOrigin: `${M}px ${M}px`, transition: azHareket ? undefined : 'transform 420ms cubic-bezier(.3,.7,.2,1)' }}>
        {[...ALFABE].map((h, i) => {
          const [x, y] = nokta(66, aci(i));
          return (
            <text key={`i${i}`} x={x} y={y} textAnchor="middle" dominantBaseline="central" transform={`rotate(${aci(i) + 90} ${x} ${y})`} fontSize={12} fontWeight={800} className="fill-[#1a6b63] dark:fill-[#8fd6cb]">
              {h}
            </text>
          );
        })}
      </g>
      <circle cx={M} cy={M} r={45} className="fill-card stroke-border" strokeWidth={1.5} />
      <text x={M} y={M - 8} textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={800} className="fill-muted-foreground" letterSpacing="0.06em">
        KAYDIRMA
      </text>
      <text x={M} y={M + 11} textAnchor="middle" dominantBaseline="central" fontSize={22} fontWeight={700} className="fill-foreground font-baslik">
        {kaydirma === null ? '?' : `+${k}`}
      </text>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// İzleme tablosu
// ---------------------------------------------------------------------------

interface IzSatiri {
  no: number;
  degerler: Record<string, number>;
  harf: Record<string, true>;
  degisen: string | null;
  etiket: string;
}

function izSatirlari(iz: Iz, konum: number, dunya: DunyaTanimi): { sutunlar: string[]; satirlar: IzSatiri[] } {
  const sutunlar: string[] = Object.keys(dunya.degiskenler ?? {});
  for (const a of iz.adimlar) {
    if ((a.tur === 'atama' || (a.tur === 'tur' && a.degisken !== undefined)) && a.degisken && !sutunlar.includes(a.degisken)) sutunlar.push(a.degisken);
  }
  const satirlar: IzSatiri[] = [];
  if (sutunlar.some((s) => iz.baslangic.degiskenler[s] !== undefined)) {
    satirlar.push({ no: 0, degerler: iz.baslangic.degiskenler, harf: iz.baslangic.harfDegiskenleri, degisen: null, etiket: 'başta' });
  }
  for (let i = 0; i <= konum && i < iz.adimlar.length; i++) {
    const a = iz.adimlar[i];
    if (a.tur === 'atama' || (a.tur === 'tur' && a.degisken !== undefined)) {
      satirlar.push({ no: i + 1, degerler: a.durum.degiskenler, harf: a.durum.harfDegiskenleri, degisen: a.degisken ?? null, etiket: String(satirlar.length + (satirlar[0]?.no === 0 ? 0 : 1)) });
    }
  }
  return { sutunlar, satirlar };
}

const GORUNEN_SATIR = 7;

function IzlemeTablosu({ iz, konum, dunya }: { iz: Iz; konum: number; dunya: DunyaTanimi }) {
  const { sutunlar, satirlar } = useMemo(() => izSatirlari(iz, konum, dunya), [iz, konum, dunya]);
  if (!sutunlar.length) return <p className="text-[13px] font-semibold text-muted-foreground">Bu kodda değişken yok.</p>;
  const gorunen = satirlar.slice(-GORUNEN_SATIR);
  const gizli = satirlar.length - gorunen.length;
  const son = satirlar[satirlar.length - 1];
  return (
    <div className="overflow-x-auto" data-izleme-tablosu data-satir-sayisi={satirlar.length}>
      <table className={`w-full border-separate border-spacing-0 text-[14px] ${sutunlar.length <= 2 ? 'max-w-[340px]' : ''}`}>
        <thead>
          <tr>
            <th className="w-10 pb-1.5 pr-2 text-left text-[11px] font-extrabold uppercase tracking-[0.06em] text-muted-foreground">Adım</th>
            {sutunlar.map((s) => (
              <th key={s} className="pb-1.5 text-center">
                <span className="inline-block rounded-full bg-[#a3476b]/15 px-2 py-0.5 font-mono text-[13px] font-extrabold text-[#8a2f55] dark:bg-[#a3476b]/30 dark:text-[#f6cfe0]">{s}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {gizli > 0 && (
            <tr>
              <td colSpan={sutunlar.length + 1} className="pb-1 text-[12px] font-semibold text-muted-foreground">
                … üstte {gizli} satır daha
              </td>
            </tr>
          )}
          {!satirlar.length && (
            <tr>
              <td colSpan={sutunlar.length + 1} className="py-2 text-[13px] font-semibold text-muted-foreground">
                Kod çalışınca her değişim buraya bir satır yazar.
              </td>
            </tr>
          )}
          {gorunen.map((r) => {
            const simdi = r === son && konum >= 0;
            return (
              <tr key={r.no} className={simdi ? 'bg-ada-mercan/10' : ''}>
                <td className={`border-t border-border py-1 pr-2 text-[12px] font-bold tabular-nums text-muted-foreground ${simdi ? 'rounded-l-[8px]' : ''}`}>{r.etiket}</td>
                {sutunlar.map((s, j) => {
                  const v = r.degerler[s];
                  const degisti = r.degisen === s;
                  return (
                    <td key={s} className={`border-t border-border py-1 text-center tabular-nums ${degisti ? 'font-extrabold text-foreground' : 'font-semibold text-muted-foreground'} ${simdi && j === sutunlar.length - 1 ? 'rounded-r-[8px]' : ''}`}>
                      <span className={`inline-block min-w-[2.2ch] rounded-[6px] px-1 ${degisti ? 'bg-[#a3476b]/15 text-[#8a2f55] dark:text-[#f0b9cf]' : ''}`}>{v === undefined ? '—' : degerMetni(v, !!r.harf[s])}</span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Çıktı
// ---------------------------------------------------------------------------

function Karo({ metin, harf, durum, yeni }: { metin: string; harf: boolean; durum: 'dogru' | 'yanlis' | 'yalin' | 'hayalet'; yeni: boolean }) {
  const renk =
    durum === 'dogru'
      ? 'bg-[#e3f3ef] text-[#145a52] ring-ada-vurgu/50 dark:bg-[#123c38] dark:text-[#bfeee6]'
      : durum === 'yanlis'
        ? 'bg-[#fbeee8] text-[#9c3c1f] ring-ada-mercan/60 dark:bg-[#3d2620] dark:text-[#f6c7b4]'
        : durum === 'hayalet'
          ? 'bg-transparent text-muted-foreground/70 ring-border [border-style:dashed]'
          : 'bg-[#fbf7ee] text-foreground ring-border dark:bg-[#22383a]';
  return (
    <span className={`inline-flex min-w-[38px] items-center justify-center rounded-[10px] px-2 ring-1 ${harf ? 'h-[46px] font-baslik text-[22px] font-semibold' : 'h-[38px] text-[16px] font-extrabold tabular-nums'} ${renk} ${yeni ? 'tezgah-belir' : ''}`}>
      {metin}
    </span>
  );
}

function CiktiSeridi({ cikti, hedef, yeniSira, bos = 'YAZDIR çalışınca çıktı burada görünür.' }: { cikti: CiktiOgesi[]; hedef: Hedef; yeniSira: number; bos?: string }) {
  const hedefGorunur = !!hedef.cikti && !hedef.ciktiGizli;
  const metinler = cikti.map(ciktiOgesiMetni);
  return (
    <div className="flex flex-col gap-2" data-cikti-seridi data-cikti={metinler.join('|')}>
      {hedefGorunur && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-14 shrink-0 text-[12px] font-extrabold text-muted-foreground">Hedef</span>
          {hedef.cikti!.map((h, i) => (
            <Karo key={i} metin={h} harf={h.length === 1 && ALFABE.includes(h)} durum="hayalet" yeni={false} />
          ))}
        </div>
      )}
      <div className="flex min-h-[46px] flex-wrap items-center gap-1.5">
        {hedefGorunur && <span className="w-14 shrink-0 text-[12px] font-extrabold text-muted-foreground">Çıktı</span>}
        {!cikti.length && <span className="text-[13px] font-semibold text-muted-foreground">{bos}</span>}
        {cikti.map((o, i) => (
          <Karo key={i} metin={metinler[i]} harf={o.harf} durum={hedefGorunur ? (hedef.cikti![i] === metinler[i] ? 'dogru' : 'yanlis') : 'yalin'} yeni={i === yeniSira} />
        ))}
      </div>
    </div>
  );
}

/** Ağaç şeması: sıralı n'lilerin önekleri dallanır; yapraklar çıktıdır (soldan sağa) */
function AgacSemasi({ cikti }: { cikti: CiktiOgesi[] }) {
  interface Dugum {
    ad: string;
    cocuklar: Dugum[];
    yaprak?: string;
  }
  const kok: Dugum = { ad: '', cocuklar: [] };
  for (const o of cikti) {
    let d = kok;
    o.parcalar.forEach((p, i) => {
      let c = d.cocuklar.find((x) => x.ad === p && !x.yaprak);
      if (!c || i === o.parcalar.length - 1) {
        c = { ad: p, cocuklar: [] };
        d.cocuklar.push(c);
      }
      d = c;
    });
    d.yaprak = ciktiOgesiMetni(o);
  }
  const derinlik = Math.max(1, ...cikti.map((o) => o.parcalar.length));
  const yaprakSayisi = cikti.length;
  // Çok yapraklı ağaçta (üç aşamalı seçim) son kat, ebeveyninin yanında küçük çipler olarak çizilir: satır sayısı azalır
  const sikisik = yaprakSayisi > 14 && derinlik >= 2;
  const ARALIK = 26;
  const SEVIYE = 92;
  const satirlar: Dugum[] = [];
  const yer = new Map<Dugum, { x: number; y: number }>();
  const satirMi = (d: Dugum) => !d.cocuklar.length || (sikisik && d.cocuklar.every((c) => !c.cocuklar.length));
  const yerlestir = (d: Dugum, seviye: number): number => {
    let y: number;
    if (satirMi(d)) {
      y = 16 + satirlar.length * ARALIK;
      satirlar.push(d);
    } else {
      const ys = d.cocuklar.map((c) => yerlestir(c, seviye + 1));
      y = (ys[0] + ys[ys.length - 1]) / 2;
    }
    yer.set(d, { x: 18 + seviye * SEVIYE, y });
    return y;
  };
  yerlestir(kok, 0);
  const en = 18 + (sikisik ? derinlik - 1 : derinlik) * SEVIYE + (sikisik ? 44 + Math.max(...satirlar.map((s) => s.cocuklar.length)) * 30 : 90);
  const boy = Math.max(40, 16 + satirlar.length * ARALIK);
  const ogeler: React.ReactNode[] = [];
  let n = 0;
  const ciz = (d: Dugum) => {
    const p = yer.get(d)!;
    if (sikisik && satirMi(d) && d.cocuklar.length) {
      // Son kat: ebeveynin sağında çipler ("1 2"), aralarında ince bağ çizgisi
      d.cocuklar.forEach((c, i) => {
        const x = p.x + 44 + i * 30;
        ogeler.push(<line key={`c${n++}`} x1={i ? x - 20 : p.x + 12} y1={p.y} x2={x - 11} y2={p.y} className="stroke-[#9a6a26]/55" strokeWidth={1.6} />);
        ogeler.push(
          <g key={`y${n++}`}>
            <rect x={x - 11} y={p.y - 10} width={22} height={20} rx={6} className="fill-[#fbf7ee] stroke-[#9a6a26] dark:fill-[#22383a]" strokeWidth={1.2} />
            <text x={x} y={p.y} textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={800} className="fill-foreground">
              {c.ad}
            </text>
          </g>
        );
      });
    }
    for (const c of d.cocuklar) {
      if (sikisik && satirMi(d)) break;
      const q = yer.get(c)!;
      const ortaX = (p.x + q.x) / 2;
      ogeler.push(<path key={`e${n++}`} d={`M${p.x} ${p.y} C${ortaX} ${p.y} ${ortaX} ${q.y} ${q.x - 12} ${q.y}`} fill="none" className="stroke-[#9a6a26]/55" strokeWidth={1.6} />);
      ciz(c);
    }
    if (d === kok) {
      ogeler.push(<circle key={`k${n++}`} cx={p.x} cy={p.y} r={6} className="fill-[#9a6a26]" />);
    } else {
      ogeler.push(
        <g key={`d${n++}`}>
          <rect x={p.x - 12} y={p.y - 11} width={24 + Math.max(0, d.ad.length - 2) * 8} height={22} rx={11} className="fill-card stroke-[#9a6a26]" strokeWidth={1.4} />
          <text x={p.x + Math.max(0, d.ad.length - 2) * 4} y={p.y} textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight={800} className="fill-foreground">
            {d.ad}
          </text>
        </g>
      );
      if (d.yaprak) {
        ogeler.push(
          <text key={`y${n++}`} x={p.x + 22 + Math.max(0, d.ad.length - 2) * 8} y={p.y} dominantBaseline="central" fontSize={13} fontWeight={700} className="fill-muted-foreground">
            {d.yaprak}
          </text>
        );
      }
    }
  };
  ciz(kok);
  if (!cikti.length) return <p className="text-[13px] font-semibold text-muted-foreground">YAZDIR her sonucu bir dal olarak ekler.</p>;
  return (
    <div className="max-h-[340px] overflow-auto" data-agac-semasi data-yaprak={yaprakSayisi}>
      <svg width={en} height={boy} role="img" aria-label={`Ağaç şeması: ${yaprakSayisi} sonuç`}>
        {ogeler}
      </svg>
    </div>
  );
}

/** Değer tablosu (x satırı, f(x) satırı); hedef verilmişse yanlış sütunun değeri mercan zeminle işaretlenir */
function DegerTablosu({ cikti, basliklar, hedef }: { cikti: CiktiOgesi[]; basliklar: string[]; hedef?: string[] }) {
  const n = Math.max(2, ...cikti.map((o) => o.parcalar.length));
  if (!cikti.length) return <p className="text-[13px] font-semibold text-muted-foreground">YAZDIR her girdinin sonucunu tabloya bir sütun olarak ekler.</p>;
  return (
    <div className="overflow-x-auto" data-deger-tablosu>
      <table className="border-separate border-spacing-0 text-[15px]">
        <tbody>
          {Array.from({ length: n }, (_, r) => (
            <tr key={r}>
              <th className={`sticky left-0 bg-card pr-3 text-left font-mono text-[14px] font-extrabold ${r === 0 ? 'text-[#1a5a66] dark:text-[#9fd3dc]' : 'text-[#8a2f55] dark:text-[#f0b9cf]'}`}>{basliklar[r] ?? ''}</th>
              {cikti.map((o, i) => {
                const yanlis = r > 0 && !!hedef && hedef[i] !== undefined && hedef[i] !== ciktiOgesiMetni(o);
                return (
                  <td
                    key={i}
                    className={`min-w-[44px] px-2 py-1.5 text-center font-extrabold tabular-nums ${r === 0 ? 'border-b border-border text-muted-foreground' : yanlis ? 'bg-ada-mercan/15 text-[#9c3c1f] dark:text-[#f6c7b4]' : 'text-foreground'} ${i ? 'border-l border-border' : ''}`}
                    data-yanlis={yanlis || undefined}
                  >
                    {o.parcalar[r] ?? ''}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tezgâh
// ---------------------------------------------------------------------------

export const TezgahAlani = forwardRef<SahneTutamaci, TezgahAlaniProps>(function TezgahAlani({ dunya, hedef, iz, konum, azHareket, ipucu, altBilgi }, ref) {
  const [kapRef, boyut] = useBoyut<HTMLDivElement>();
  const izRef = useRef(iz);
  izRef.current = iz;
  const bekleyen = useRef<{ t: number; bitir: () => void } | null>(null);
  const kes = () => {
    const b = bekleyen.current;
    if (!b) return;
    window.clearTimeout(b.t);
    bekleyen.current = null;
    b.bitir();
  };
  useEffect(() => () => kes(), []);

  useImperativeHandle(
    ref,
    () => ({
      goster: () => undefined,
      oynat: (_a, _onceki, hiz) =>
        new Promise<void>((bitir) => {
          kes();
          // Kısa izlerde her adım okunur (~0,45 s); uzun izler (iç içe sayma döngüleri) ~7 saniyede biter
          const n = Math.max(1, izRef.current.adimlar.length);
          const ms = Math.max(azHareket ? 30 : 45, Math.min(460, 7000 / n)) / Math.max(0.25, hiz);
          const t = window.setTimeout(() => {
            bekleyen.current = null;
            bitir();
          }, ms);
          bekleyen.current = { t, bitir };
        }),
      kes,
      vurgula: () => undefined,
      mutlu: () => undefined,
    }),
    [azHareket]
  );

  const t = dunya.tezgah ?? {};
  const adim = konum >= 0 ? iz.adimlar[konum] : null;
  // Tezgâh adımı canlandırmaz: o anki adımın sonucu hemen çizilir (tur adımı yeni elemanı okur)
  const ekrandaki = adim?.durum ?? iz.baslangic;
  const okunan = ekrandaki.okunan;
  // Niceleyicinin karşı örneği (HER) ya da örneği (EN AZ BİR): son koşul adımınınki; sonraki atamalarda da görünür kalır
  const sonTanik = useMemo(() => {
    for (let i = konum; i >= 0; i--) {
      const a = iz.adimlar[i];
      if (a.tur === 'kosul' || a.tur === 'tur' || a.tur === 'donguBitti') return a.tanik ?? null;
    }
    return null;
  }, [iz, konum]);
  const tanikTuru = (l: string) => (sonTanik && sonTanik.liste === l ? { sira: sonTanik.sira, tur: sonTanik.tur } : null);
  const okunanDegisken = useMemo(() => {
    // Listeyi dolaşan döngünün değişkeni: o listenin ilk HER … ∈ L döngüsü
    const m = new Map<string, string>();
    for (const a of iz.adimlar) if (a.tur === 'tur' && a.degisken && a.durum.okunan && !m.has(a.durum.okunan.liste)) m.set(a.durum.okunan.liste, a.degisken);
    return m;
  }, [iz]);
  const listeler = t.listeler ?? [];
  const cark = t.cark;
  const kaydirma = cark ? (typeof cark.kaydirma === 'number' ? cark.kaydirma : ekrandaki.degiskenler[cark.kaydirma] ?? null) : null;
  const carkVurgu = (() => {
    if (!cark || !okunan) return null;
    const d = listeDegerleri(dunya, okunan.liste);
    return d && d.harf ? d.degerler[okunan.sira - 1] ?? null : null;
  })();
  const carkYonu = cark?.yon === 'coz' ? 'coz' : 'sifrele';
  const cikti = ekrandaki.cikti;
  const yeniSira = adim?.tur === 'yaz' ? cikti.length - 1 : -1;
  const bitti = konum >= 0 && konum === iz.adimlar.length - 1;
  const tamam = bitti && iz.sonuc.basarili;
  const ciktiGorunumu = t.cikti ?? 'serit';
  const ciktiVar = !!hedef.cikti || iz.adimlar.some((a) => a.tur === 'yaz') || ciktiGorunumu !== 'serit';
  // Yerleşim: geniş tuvalde çarklı şifre üç sütun; öbürleri iki sütun (veri / çıktı solda, izleme sağda); dar tuvalde alt alta
  const duzen: 'uc' | 'iki' | 'tek' = t.adimListesi ? 'tek' : boyut.en >= 840 && cark ? 'uc' : boyut.en >= 640 && (listeler.length > 0 || !!cark || ciktiVar) ? 'iki' : 'tek';

  const veriKarti = listeler.length > 0 && (
    <section className={KART} aria-label="Veri">
      <h3 className={ETIKET}>
        <Isaret tur="veri" /> Veri
      </h3>
      <div className="flex flex-col gap-3">
        {listeler.map((l) => (
          <ListeSatiri key={l.ad} dunya={dunya} ad={l.ad} okunan={okunan?.liste === l.ad ? okunan.sira : null} okunanAd={okunanDegisken.get(l.ad)} tanik={tanikTuru(l.ad)} />
        ))}
      </div>
    </section>
  );
  const carkKarti = cark && (
    <section className={`${KART} flex flex-col items-center`} aria-label="Şifre çarkı">
      <h3 className={`${ETIKET} self-stretch`}>
        <Isaret tur="cark" /> Şifre çarkı
        <span className="ml-auto normal-case tracking-normal">dış: açık · iç: şifreli</span>
      </h3>
      <SifreCarki kaydirma={kaydirma} vurgu={carkVurgu} yon={carkYonu} azHareket={azHareket} />
    </section>
  );
  const izKarti = (
    <section className={KART} aria-label="İzleme tablosu">
      <h3 className={ETIKET}>
        <Isaret tur="iz" /> İzleme tablosu
      </h3>
      <IzlemeTablosu iz={iz} konum={konum} dunya={dunya} />
    </section>
  );
  const ciktiKarti = (
    <section className={`${KART} ${tamam ? 'ring-2 ring-ada-vurgu/60' : ''} transition-shadow`} aria-label="Çıktı" data-cikti-sayisi={cikti.length}>
      <h3 className={ETIKET}>
        <Isaret tur="cikti" /> {ciktiGorunumu === 'agac' ? 'Çıktı · ağaç şeması' : ciktiGorunumu === 'tablo' ? 'Çıktı · değer tablosu' : 'Çıktı'}
        {cikti.length > 0 && <span className="ml-auto normal-case tracking-normal tabular-nums">{cikti.length} öğe</span>}
      </h3>
      {ciktiGorunumu === 'agac' ? <AgacSemasi cikti={cikti} /> : ciktiGorunumu === 'tablo' ? <DegerTablosu cikti={cikti} basliklar={t.tabloBasliklari ?? ['x', 'y']} hedef={hedef.cikti} /> : <CiktiSeridi cikti={cikti} hedef={hedef} yeniSira={yeniSira} bos={t.adimListesi ? 'Her adımın sonucu burada görünür.' : undefined} />}
    </section>
  );

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[calc(var(--radius)-2px)] bg-[#e4efe9] dark:bg-[#17323a]" data-sahne data-tezgah>
      <style>{`
        [data-tezgah] .tezgah-zemin { background-image: radial-gradient(circle at 1px 1px, rgba(33,106,120,0.16) 1px, transparent 0); background-size: 18px 18px; }
        .dark [data-tezgah] .tezgah-zemin { background-image: radial-gradient(circle at 1px 1px, rgba(159,211,220,0.10) 1px, transparent 0); }
        @keyframes tezgah-belir { from { transform: scale(0.82); opacity: 0.2; } to { transform: scale(1); opacity: 1; } }
        .tezgah-belir { animation: tezgah-belir 220ms cubic-bezier(.3,.7,.2,1); }
        @media (prefers-reduced-motion: reduce) { .tezgah-belir { animation: none; } }
      `}</style>
      <div ref={kapRef} className="tezgah-zemin min-h-0 flex-1 overflow-auto p-3" data-tezgah-icerik data-duzen={duzen}>
        {duzen === 'uc' ? (
          // Şifre: veri solda, çark ve çıktı ortada, izleme tablosu sağda
          <div className="grid items-start gap-3" style={{ gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)' }}>
            <div className="min-w-0">{veriKarti}</div>
            <div className="flex w-[262px] flex-col gap-3">
              {carkKarti}
              {ciktiVar && ciktiKarti}
            </div>
            <div className="min-w-0">{izKarti}</div>
          </div>
        ) : duzen === 'iki' ? (
          <div className="grid items-start gap-3" style={{ gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 1fr)' }}>
            <div className="flex min-w-0 flex-col gap-3">
              {veriKarti}
              {carkKarti}
              {!carkKarti && ciktiVar && ciktiKarti}
            </div>
            <div className="flex min-w-0 flex-col gap-3">
              {izKarti}
              {carkKarti && ciktiVar && ciktiKarti}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {veriKarti}
            {carkKarti}
            {ciktiVar && ciktiKarti}
            {!t.adimListesi && izKarti}
          </div>
        )}
      </div>
      <div className="shrink-0 px-2.5 pb-2.5 pt-1" data-tezgah-serit>
        {ipucu ?? altBilgi}
      </div>
    </div>
  );
});
