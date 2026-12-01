'use client';

import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Type, Sigma, Check, Trash2, X, Code2 } from 'lucide-react';
import type { Kaynak } from '@/math/formulDizgisi';
import { FormulOnizleme } from './FormulCizimi';
import { NotOnizlemeDuzenleyici } from './NotOnizlemeDuzenleyici';

interface TextNoteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (text: string, color: string, fontSize: number) => void;
  onDelete?: () => void;
  initialText?: string;
  initialColor?: string;
  initialFontSize?: number;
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
  { ad: 'Açının ölçüsü', ikon: 'm(\\widehat{ABC})', ekle: 'm(\\widehat{})' },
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
}: TextNoteDialogProps) {
  const [text, setText] = useState(initialText);
  const [selectedColor, setSelectedColor] = useState(initialColor);
  const [fontSize, setFontSize] = useState(initialFontSize);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  /** Önizlemede düzenlenen parça (notun metnindeki aralık) ve o parçaya girilirken metin (Esc geri alır) */
  const [secili, setSecili] = useState<Kaynak | null>(null);
  const alanaGirerkenMetin = useRef('');
  const girdiRef = useRef<HTMLInputElement | null>(null);
  const bekleyenGirdiImleci = useRef<number | null>(null);
  const [kodGorunur, setKodGorunur] = useState(true);

  // Açılışta başlangıç değerlerini yükle ve metni seç (odak Modal tarafından verilir)
  useEffect(() => {
    if (!isOpen) return;
    setText(initialText);
    setSecili(null);
    setSelectedColor(initialColor || '#0f172a');
    setFontSize(initialFontSize || 14);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 50);
    return () => window.clearTimeout(timer);
  }, [isOpen, initialText, initialColor, initialFontSize]);

  // Yazı değişince imleç, yeni metin çizilir çizilmez (aynı karede) yerine konur: hemen ardından basılan tuş doğru
  // kutuya gider (requestAnimationFrame ile bir sonraki kareye kalınca hızlı yazımda harfler eski yere düşüyordu)
  const bekleyenImlec = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (bekleyenGirdiImleci.current !== null) {
      const konum = bekleyenGirdiImleci.current;
      bekleyenGirdiImleci.current = null;
      girdiRef.current?.focus();
      girdiRef.current?.setSelectionRange(konum, konum);
    }
    if (bekleyenImlec.current === null) return;
    const konum = bekleyenImlec.current;
    bekleyenImlec.current = null;
    inputRef.current?.focus();
    inputRef.current?.setSelectionRange(konum, konum);
  }, [text]);

  /** Önizlemede parça seçimi: yeni parçaya girilirken metin saklanır (Esc o parçadaki değişikliği geri alır) */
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

  /** Seçili parçada imlecin (ya da seçimin) notun metnindeki yeri */
  const girdiAraligi = (): [number, number] | null => {
    if (!secili) return null;
    const g = girdiRef.current;
    const uzunluk = secili.son - secili.bas;
    const a = Math.min(uzunluk, g?.selectionStart ?? uzunluk);
    const b = Math.min(uzunluk, g?.selectionEnd ?? a);
    return [secili.bas + a, secili.bas + b];
  };
  const imleciKoy = (konum: number) => {
    bekleyenImlec.current = konum;
  };

  const handleInsertSymbol = (sym: string) => {
    // Önizlemede bir parça seçiliyse simge o parçanın içine, imlecin yerine girer
    const aralik = girdiAraligi();
    if (aralik && secili) {
      const [a, b] = aralik;
      const yeni = text.slice(secili.bas, a) + sym + text.slice(b, secili.son);
      bekleyenGirdiImleci.current = a - secili.bas + sym.length;
      alaniDegistir(yeni);
      return;
    }
    const el = inputRef.current;
    if (el && typeof el.selectionStart === 'number') {
      const start = el.selectionStart;
      const end = el.selectionEnd ?? start;
      imleciKoy(start + sym.length);
      setText(text.slice(0, start) + sym + text.slice(end));
    } else {
      setText((prev) => prev + sym);
      inputRef.current?.focus();
    }
  };

  const kalipEkle = (kalip: (typeof FORMUL_KALIPLARI)[number]) => {
    // Önizlemede bir parça seçiliyse kalıp o parçanın içine girer ve kalıbın ilk boş kutusu seçilir
    const aralik = girdiAraligi();
    if (aralik) {
      const sonuc = kalibiEkle(text, aralik[0], aralik[1], kalip);
      setText(sonuc.metin);
      alanaGirerkenMetin.current = sonuc.metin;
      setSecili({ bas: sonuc.imlec, son: sonuc.imlec });
      return;
    }
    const el = inputRef.current;
    const bas = el?.selectionStart ?? text.length;
    const son = el?.selectionEnd ?? bas;
    const sonuc = kalibiEkle(text, bas, son, kalip);
    imleciKoy(sonuc.imlec);
    setText(sonuc.metin);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Tab: bir sonraki boş kutuya ({}) geç; yoksa olağan odak geçişi
    if (e.key === 'Tab' && !e.shiftKey) {
      const konum = e.currentTarget.selectionEnd ?? 0;
      const sonraki = text.indexOf('{}', konum);
      if (sonraki >= 0) {
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.setSelectionRange(sonraki + 1, sonraki + 1);
        return;
      }
    }
    // Enter kaydeder; Shift+Enter yeni satır ekler (Escape Modal tarafından işlenir)
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || !e.shiftKey)) {
      e.preventDefault();
      if (text.trim()) {
        onSave(text.trim(), selectedColor, fontSize);
      }
    }
  };

  const handleSave = () => {
    if (text.trim()) {
      onSave(text.trim(), selectedColor, fontSize);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="text-note-dialog-title"
      initialFocusRef={inputRef}
      overlayClassName="bg-ada-murekkep/45 backdrop-blur-sm animate-in fade-in duration-150"
      className="w-full max-w-xl bg-card border border-border shadow-2xl rounded-3xl p-5 space-y-3.5 select-none animate-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto"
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
              Formül, tanım, soru veya özel açıklamalarınızı yazın.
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

      {/* Metin Giriş Alanı (kod): önizlemeden düzenleyen kullanıcı gizleyebilir; not boşken hep görünür */}
      <div className={kodGorunur || !text.trim() ? '' : 'hidden'}>
        <textarea
          ref={inputRef}
          value={text}
          onChange={(e) => {
            setSecili(null);
            setText(e.target.value);
          }}
          onKeyDown={handleKeyDown}
          rows={3}
          placeholder="Örnek: Pisagor Teoremi: $a^2 + b^2 = c^2$"
          className="w-full p-3.5 rounded-2xl bg-muted/50 border border-border focus:border-primary focus:ring-2 focus:ring-ring/25 text-sm font-bold placeholder:text-muted-foreground/60 resize-none outline-none transition-all text-foreground font-mono"
          style={{ color: selectedColor, fontSize: `${Math.min(fontSize, 16)}px` }}
          aria-label="Not metni"
        />
      </div>

      {/* Formül editörü: kalıplar (dizgiyle çizilmiş simgeler) ve simgeler */}
      <div className="space-y-1.5" data-formul-editoru>
        <div className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
          <Sigma className="w-3 h-3 text-ada-altin" />
          <span>Formül:</span>
          <span className="font-medium">kalıba tıklayın, boş kutuları doldurun (Tab sonraki kutu). Formül $ … $ arasında durur.</span>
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

      {/* Önizleme: not tuvalde böyle görünür; parçalarına tıklanıp yerinde düzenlenir (NotOnizlemeDuzenleyici) */}
      {text.trim() && (
        <div className="rounded-2xl border border-border/80 bg-white dark:bg-card px-3 py-2 overflow-x-auto" data-not-onizleme>
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="text-[10px] font-bold text-muted-foreground" title="Tab sonraki kutu, Shift+Tab önceki kutu, Enter tamam, Esc vazgeç">
              <span className="uppercase tracking-wide">Önizleme</span>
              <span className="font-medium"> · düzeltmek için bir parçaya tıklayın (Tab sonraki kutu, Esc vazgeç)</span>
            </div>
            <button
              type="button"
              onClick={() => setKodGorunur((v) => !v)}
              className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-0.5 text-[10px] font-bold text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-pressed={!kodGorunur}
              data-kod-dugmesi
            >
              <Code2 className="w-3 h-3" />
              {kodGorunur ? 'Kodu gizle' : 'Kodu göster'}
            </button>
          </div>
          {/* Düzenleme kolay olsun diye önizleme tuvaldekinin 1,5 katı büyüklükte */}
          <NotOnizlemeDuzenleyici
            metin={text}
            boy={Math.round(fontSize * 1.5)}
            renk={selectedColor}
            secili={secili}
            onSec={alanSec}
            onAlanDegisti={alaniDegistir}
            onVazgec={() => {
              setText(alanaGirerkenMetin.current);
              setSecili(null);
            }}
            girdiRef={girdiRef}
          />
        </div>
      )}

      {/* Renk ve Boyut Seçimi */}
      <div className="flex items-center justify-between gap-3 pt-1">
        {/* Renk Paleti */}
        <div className="flex items-center gap-1.5">
          {COLOR_PALETTE.map((c) => (
            <button
              key={c.id}
              type="button"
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
