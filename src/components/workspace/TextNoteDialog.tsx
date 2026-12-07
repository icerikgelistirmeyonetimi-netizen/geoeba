'use client';

import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Type, Sigma, Check, Trash2, X, Code2 } from 'lucide-react';
import type { Kaynak, NotBicimi } from '@/math/formulDizgisi';
import { FormulOnizleme } from './FormulCizimi';
import { DOLGU, NotOnizlemeDuzenleyici } from './NotOnizlemeDuzenleyici';
import { NOT_VARSAYILAN_GENISLIGI } from './katmanlar/serbestNesneler';

interface TextNoteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (text: string, color: string, fontSize: number) => void;
  onDelete?: () => void;
  initialText?: string;
  initialColor?: string;
  initialFontSize?: number;
  /** Notun tuvaldeki kaydırma genişliği (ayarlandıysa): görünüm aynı satır kırılımıyla çizilir */
  initialWidth?: number;
  /** Düzenlenen yazının kalınlığı, eğikliği ve altı çizililiği */
  bicim?: Pick<NotBicimi, 'kalin' | 'egik' | 'altiCizili'>;
}

/**
 * Formül kalıpları (TEGM, Aralık 2026: "yazı/not düzenleyicide matematik formül yazma editörü olmalı"). `ikon` düğmede
 * dizgiyle çizilir; `ekle` yazıya eklenir, ilk boş kutuya ({}) imleç konur. Formül `$ … $` içinde değilse sarılır.
 */
const FORMUL_KALIPLARI: { ad: string; ikon: string; ekle: string; disinda?: string }[] = [
  { ad: 'Kesir', ikon: '\\frac{a}{b}', ekle: '\\frac{}{}' },
  { ad: 'Üs', ikon: 'x^{n}', ekle: '^{}', disinda: '{}^{}' },
  { ad: 'Alt indis', ikon: 'x_{n}', ekle: '_{}', disinda: '{}_{}' },
  { ad: 'Karekök', ikon: '\\sqrt{x}', ekle: '\\sqrt{}' },
  { ad: 'n. dereceden kök', ikon: '\\sqrt[n]{x}', ekle: '\\sqrt[]{}' },
  { ad: 'Mutlak değer', ikon: '\\left|x\\right|', ekle: '\\left|{}\\right|' },
  { ad: 'Büyüyen parantez', ikon: '\\left(\\frac{a}{b}\\right)', ekle: '\\left({}\\right)' },
  { ad: 'Toplam', ikon: '\\sum_{i=1}^{n}', ekle: '\\sum_{}^{}' },
  { ad: 'İntegral', ikon: '\\int_{a}^{b}', ekle: '\\int_{}^{}' },
  { ad: 'Limit', ikon: '\\lim_{x\\to a}', ekle: '\\lim_{x \\to {}}' },
  { ad: 'Vektör', ikon: '\\vec{AB}', ekle: '\\vec{}' },
  { ad: 'Doğru parçası', ikon: '\\overline{AB}', ekle: '\\overline{}' },
  // Simge kısa: dar düğmede (telefon) "m(ABC)" kesiliyordu
  { ad: 'Açının ölçüsü', ikon: 'm(\\widehat{A})', ekle: 'm(\\widehat{})' },
  { ad: 'Yay', ikon: '\\overarc{AB}', ekle: '\\overarc{}' },
  { ad: 'Kombinasyon', ikon: '\\binom{n}{r}', ekle: '\\binom{}{}' },
  { ad: 'Logaritma', ikon: '\\log_{a}x', ekle: '\\log_{}' },
];

const MATH_SYMBOLS = [
  'π', 'θ', 'α', 'β', 'Δ', '∠', '°', '±', '≤', '≥', '≠', '≈', '×', '÷', '·', '∞',
  '∈', '∉', '⊂', '∪', '∩', '∅', 'ℝ', 'ℕ', 'ℤ', 'ℚ', '⇒', '⇔', '→', '⊥', '∥', '∀', '∃', '²', '³',
];

// Not: Palet yalnızca yazı rengini belirler; tuvaldeki not arka planı ortak beyaz zemindir.
const COLOR_PALETTE = [
  { id: 'slate', name: 'Koyu', text: '#0f172a', border: '#cbd5e1' },
  { id: 'blue', name: 'Mavi', text: '#1d4ed8', border: '#93c5fd' },
  { id: 'emerald', name: 'Yeşil', text: '#047857', border: '#a7f3d0' },
  { id: 'amber', name: 'Sarı / Not', text: '#b45309', border: '#fde047' },
  { id: 'rose', name: 'Kırmızı', text: '#be123c', border: '#fecdd3' },
  { id: 'purple', name: 'Mor', text: '#6d28d9', border: '#d8b4fe' },
];

/** İmleç bir `$ … $` formülünün içinde mi (önündeki $ sayısı tek) */
export function formulIcindeMi(metin: string, konum: number): boolean {
  return (metin.slice(0, konum).match(/\$/g)?.length ?? 0) % 2 === 1;
}

/**
 * Kalıbı ekler: seçili yazı ilk boş kutuya girer; imleç dışarıdaysa kalıp `$ … $` ile sarılır. Yeni metni ve imlecin
 * gideceği yeri (ilk kalan boş kutunun içi; yoksa kalıbın sonu) döndürür.
 */
export function kalibiEkle(metin: string, bas: number, son: number, kalip: { ekle: string; disinda?: string }): { metin: string; imlec: number } {
  const icinde = formulIcindeMi(metin, bas);
  let parca = icinde ? kalip.ekle : kalip.disinda ?? kalip.ekle;
  const secili = metin.slice(bas, son);
  if (secili && parca.includes('{}')) parca = parca.replace('{}', `{${secili}}`);
  if (!icinde) parca = `$${parca}$`;
  const bos = parca.indexOf('{}');
  return { metin: metin.slice(0, bas) + parca + metin.slice(son), imlec: bas + (bos >= 0 ? bos + 1 : parca.length - (icinde ? 0 : 1)) };
}

export function TextNoteDialog({
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialText = '',
  initialColor = '#0f172a',
  initialFontSize = 14,
  initialWidth,
  bicim,
}: TextNoteDialogProps) {
  const [text, setText] = useState(initialText);
  const [selectedColor, setSelectedColor] = useState(initialColor);
  const [fontSize, setFontSize] = useState(initialFontSize);
  /** Ana yazının imleci / seçimi (görsel düzenleyicide) */
  const [secim, setSecim] = useState<[number, number]>([initialText.length, initialText.length]);
  /** Düzenlenen formül parçası (notun metnindeki aralık) ve o parçaya girilirken metin (Esc geri alır) */
  const [secili, setSecili] = useState<Kaynak | null>(null);
  // Önizleme kabının iç genişliği (px-3 iki yan): ölçek ve satır genişliği buna göre (telefonda taşmasın)
  const kapRef = useRef<HTMLDivElement>(null);
  const [kapGenisligi, setKapGenisligi] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!isOpen) return;
    const el = kapRef.current;
    if (!el) return;
    const olc = () => setKapGenisligi(Math.max(120, el.clientWidth - 26 - 2 * DOLGU));
    olc();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(olc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isOpen]);
  const alanaGirerkenMetin = useRef('');
  const girdiRef = useRef<HTMLInputElement>(null);
  const yaziRef = useRef<HTMLTextAreaElement>(null);
  const kodRef = useRef<HTMLTextAreaElement>(null);
  const bekleyenGirdiImleci = useRef<number | null>(null);
  /** Kod (LaTeX benzeri $ … $) görünümü: isteğe bağlı, varsayılan kapalı (kullanıcı: "düzenlede yalnız görünüm olsun") */
  const [kodGorunur, setKodGorunur] = useState(false);

  // Açılışta başlangıç değerleri; imleç yazının sonunda, odak görsel düzenleyicide
  useEffect(() => {
    if (!isOpen) return;
    setText(initialText);
    setSecim([initialText.length, initialText.length]);
    setSecili(null);
    setSelectedColor(initialColor || '#0f172a');
    setFontSize(initialFontSize || 14);
    const timer = window.setTimeout(() => yaziRef.current?.focus(), 50);
    return () => window.clearTimeout(timer);
  }, [isOpen, initialText, initialColor, initialFontSize]);

  // Simge bir formül parçasına eklenince parçanın yazma alanındaki imleç, yeni metin çizilir çizilmez yerine konur
  useLayoutEffect(() => {
    if (bekleyenGirdiImleci.current === null) return;
    const konum = bekleyenGirdiImleci.current;
    bekleyenGirdiImleci.current = null;
    girdiRef.current?.focus();
    girdiRef.current?.setSelectionRange(konum, konum);
  }, [text]);

  /** Formül parçası seçimi: yeni parçaya girilirken metin saklanır (Esc o parçadaki değişikliği geri alır) */
  const alanSec = (k: Kaynak | null) => {
    if (k && (!secili || k.bas !== secili.bas || k.son !== secili.son)) alanaGirerkenMetin.current = text;
    setSecili(k);
  };

  /** Seçili parçanın içeriği değişti: metne yazılır, parçanın sonu yeni uzunluğa göre kayar */
  const alaniDegistir = (deger: string) => {
    if (!secili) return;
    setText(text.slice(0, secili.bas) + deger + text.slice(secili.son));
    setSecili({ bas: secili.bas, son: secili.bas + deger.length });
  };

  /** Ekleme yeri: seçili formül parçasındaki imleç; yoksa ana yazının imleci / seçimi */
  const eklemeAraligi = (): { parca: boolean; a: number; b: number } => {
    if (secili) {
      const g = girdiRef.current;
      const uzunluk = secili.son - secili.bas;
      const a = Math.min(uzunluk, g?.selectionStart ?? uzunluk);
      const b = Math.min(uzunluk, g?.selectionEnd ?? a);
      return { parca: true, a: secili.bas + a, b: secili.bas + b };
    }
    if (kodGorunur && document.activeElement === kodRef.current && kodRef.current) {
      return { parca: false, a: kodRef.current.selectionStart, b: kodRef.current.selectionEnd };
    }
    return { parca: false, a: secim[0], b: secim[1] };
  };

  const handleInsertSymbol = (sym: string) => {
    const { parca, a, b } = eklemeAraligi();
    if (parca && secili) {
      bekleyenGirdiImleci.current = a - secili.bas + sym.length;
      alaniDegistir(text.slice(secili.bas, a) + sym + text.slice(b, secili.son));
      return;
    }
    setText(text.slice(0, a) + sym + text.slice(b));
    setSecim([a + sym.length, a + sym.length]);
    requestAnimationFrame(() => yaziRef.current?.focus());
  };

  /** Kalıp imlecin yerine girer (formül dışındaysa $ … $ ile sarılır) ve kalıbın ilk boş kutusu yazmaya açılır */
  const kalipEkle = (kalip: (typeof FORMUL_KALIPLARI)[number]) => {
    const { a, b } = eklemeAraligi();
    const sonuc = kalibiEkle(text, a, b, kalip);
    setText(sonuc.metin);
    alanaGirerkenMetin.current = sonuc.metin;
    setSecim([sonuc.imlec, sonuc.imlec]);
    setSecili(sonuc.metin.slice(sonuc.imlec - 1, sonuc.imlec + 1) === '{}' ? { bas: sonuc.imlec, son: sonuc.imlec } : null);
  };

  const handleSave = () => {
    if (text.trim()) {
      onSave(text.trim(), selectedColor, fontSize);
    }
  };

  // Görünüm tuvaldekinin 1,25 katı; satır kaydırma genişliği de aynı oranda (tuvaldeki satırlar aynı kırılır). Dar
  // pencerede (telefon) kap sığmıyorsa ölçek küçülür ama okunurluk için 0,85'in altına inmez; o zaman satırlar kabın
  // genişliğinde kırılır (kullanıcı, 2026-12-01: "mobil uyumluluk göz ardı etme").
  const notGenisligi = initialWidth ?? NOT_VARSAYILAN_GENISLIGI;
  const olcek = kapGenisligi ? Math.max(0.85, Math.min(1.25, kapGenisligi / notGenisligi)) : 1.25;
  const enGenislik = kapGenisligi ? Math.min(notGenisligi * olcek, kapGenisligi) : notGenisligi * olcek;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="text-note-dialog-title"
      initialFocusRef={yaziRef}
      overlayClassName="bg-ada-murekkep/45 backdrop-blur-sm animate-in fade-in duration-150"
      className="w-full max-w-2xl bg-card border border-border shadow-2xl rounded-3xl p-5 space-y-3.5 select-none animate-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto"
    >
      {/* Başlık ve Kapat Butonu */}
      <div className="flex items-center justify-between pb-2 border-b border-border/80">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Type className="w-4 h-4" />
          </div>
          <div>
            <h3 id="text-note-dialog-title" className="text-sm font-black text-foreground">
              {initialText ? 'Yazı / Notu Düzenle' : 'Yeni Yazı / Matematik Notu Ekle'}
            </h3>
            <p className="text-[11px] text-muted-foreground font-medium">
              Doğrudan aşağıya yazın; Enter yeni paragraf, Ctrl+Enter kaydeder. Formül için kalıplara tıklayın.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-all cursor-pointer"
          title="Kapat (Esc)"
          aria-label="Kapat"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Görsel düzenleyici: notun tuvaldeki görünümü; imleç burada, düz yazı ve paragraf burada yazılır */}
      <div ref={kapRef} className="rounded-2xl border border-border/80 bg-white dark:bg-card px-3 py-2.5 overflow-x-auto min-h-[110px]" data-not-onizleme>
        <NotOnizlemeDuzenleyici
          metin={text}
          boy={Math.round(fontSize * olcek)}
          renk={selectedColor}
          enGenislik={enGenislik}
          bicim={bicim}
          secim={secim}
          onSecim={setSecim}
          onMetin={(m, s) => {
            setText(m);
            setSecim(s);
          }}
          secili={secili}
          onSec={alanSec}
          onAlanDegisti={alaniDegistir}
          onVazgec={() => {
            setText(alanaGirerkenMetin.current);
            setSecili(null);
          }}
          onKaydet={handleSave}
          girdiRef={girdiRef}
          yaziRef={yaziRef}
          davet="Yazmaya başlayın… (ör. Pisagor bağıntısı, sonra Üs kalıbıyla a² + b² = c²)"
        />
      </div>

      {/* Formül editörü: kalıplar (dizgiyle çizilmiş simgeler) ve simgeler */}
      <div className="space-y-1.5" data-formul-editoru>
        <div className="flex items-center justify-between gap-2">
          <div className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
            <Sigma className="w-3 h-3 text-ada-altin" />
            <span>Formül:</span>
            <span className="font-medium">kalıba tıklayın, kutulara yazın (Tab sonraki kutu, Enter tamam).</span>
          </div>
          <button
            type="button"
            onClick={() => setKodGorunur((v) => !v)}
            className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-0.5 text-[10px] font-bold text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-pressed={kodGorunur}
            data-kod-dugmesi
          >
            <Code2 className="w-3 h-3" />
            {kodGorunur ? 'Kodu gizle' : 'Kodu göster'}
          </button>
        </div>
        <div className="grid grid-cols-8 gap-1 p-1.5 rounded-2xl bg-muted/40 border border-border/70" role="group" aria-label="Formül kalıpları">
          {FORMUL_KALIPLARI.map((k) => (
            <button
              key={k.ad}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => kalipEkle(k)}
              title={k.ad}
              aria-label={k.ad}
              data-formul-kalibi={k.ad}
              className="h-11 rounded-lg bg-card hover:bg-primary/10 hover:border-primary border border-border/80 transition-all cursor-pointer shadow-sm active:scale-95 flex items-center justify-center overflow-hidden"
            >
              <FormulOnizleme metin={`$${k.ikon}$`} boy={12} renk="currentColor" dolgu={2} />
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1 p-1.5 rounded-2xl bg-muted/40 border border-border/70" role="group" aria-label="Simgeler">
          {MATH_SYMBOLS.map((sym) => (
            <button
              key={sym}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleInsertSymbol(sym)}
              className="w-7 h-7 rounded-lg bg-card hover:bg-primary hover:text-primary-foreground border border-border/80 text-xs font-black transition-all cursor-pointer shadow-sm active:scale-90 flex items-center justify-center"
            >
              {sym}
            </button>
          ))}
        </div>
      </div>

      {/* Kod görünümü (isteğe bağlı): formüller $ … $ arasında LaTeX benzeri yazılır */}
      {kodGorunur && (
        <textarea
          ref={kodRef}
          value={text}
          onChange={(e) => {
            setSecili(null);
            setText(e.target.value);
            setSecim([e.target.selectionStart, e.target.selectionEnd]);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              handleSave();
            }
          }}
          rows={3}
          placeholder="Örnek: Pisagor Teoremi: $a^2 + b^2 = c^2$"
          className="w-full p-3 rounded-2xl bg-muted/50 border border-border focus:border-primary focus:ring-2 focus:ring-ring/25 text-sm placeholder:text-muted-foreground/60 resize-y outline-none transition-all text-foreground font-mono"
          aria-label="Notun kodu"
          data-not-kodu
        />
      )}

      {/* Renk ve Boyut Seçimi */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {/* Renk Paleti */}
        <div className="flex flex-wrap items-center gap-1.5">
          {COLOR_PALETTE.map((c) => (
            <button
              key={c.id}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setSelectedColor(c.text)}
              className={`w-6 h-6 rounded-full border-2 transition-all cursor-pointer ${
                selectedColor === c.text ? 'ring-2 ring-primary ring-offset-2 scale-110' : 'opacity-80 hover:opacity-100'
              }`}
              style={{ backgroundColor: c.text, borderColor: c.border }}
              title={c.name}
              aria-label={`Renk: ${c.name}`}
            />
          ))}
        </div>

        {/* Boyut Seçimi */}
        <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-xl border border-border/70 text-xs font-bold">
          {[
            { size: 12, label: 'Küçük' },
            { size: 14, label: 'Orta' },
            { size: 18, label: 'Büyük' },
          ].map((opt) => (
            <button
              key={opt.size}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setFontSize(opt.size)}
              className={`px-2 py-1 rounded-lg transition-all ${fontSize === opt.size ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Alt Aksiyon Butonları */}
      <div className="flex items-center justify-between pt-2 border-t border-border/80">
        <div>
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-destructive/10 hover:bg-destructive/20 text-destructive font-bold text-xs transition-all cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Sil</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-muted hover:bg-muted/80 text-foreground font-bold text-xs transition-all cursor-pointer"
          >
            İptal
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={!text.trim()}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-ada-deniz to-ada-vurgu hover:from-ada-deniz-koyu hover:to-ada-deniz text-primary-foreground font-black text-xs shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
          >
            <Check className="w-4 h-4" />
            <span>{initialText ? 'Kaydet' : 'Tuvale Ekle'}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
