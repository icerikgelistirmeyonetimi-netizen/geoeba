'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/*
 * Bir değeri (açınım oranı, döndürme açısı) belli sürede baştan sona akıcı biçimde ilerleten oynatma (3B açınım ve
 * dönel cisim çubuklarının oynat düğmesi). Sistem "hareketi azalt" diyorsa canlandırma yapılmaz, değer hemen sona gelir.
 * İlk değer hemen (aynı olay içinde) yazılır; `bitir` oynatma bitince ya da kesilince bir kez çağrılır (kesildi: true).
 */

/** Kullanıcı hareketi azaltmayı seçmiş mi (prefers-reduced-motion)? */
export function hareketAzaltildiMi(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** Yavaş başlayıp yavaş biten geçiş (0 → 1) */
export function yumusakGecis(t: number): number {
  const k = Math.min(1, Math.max(0, t));
  return 0.5 - Math.cos(Math.PI * k) / 2;
}

/** `oynayan`: süren oynatmanın anahtarı (yoksa null); `oynat` öncekini keser; `durdur` değeri olduğu yerde bırakır */
export function useDegerOynatma() {
  const [oynayan, setOynayan] = useState<string | null>(null);
  const kareRef = useRef<number | null>(null);
  const bitirRef = useRef<((kesildi: boolean) => void) | null>(null);

  const kes = () => {
    if (kareRef.current !== null) cancelAnimationFrame(kareRef.current);
    kareRef.current = null;
    const bitir = bitirRef.current;
    bitirRef.current = null;
    bitir?.(true);
  };

  const durdur = useCallback(() => {
    kes();
    setOynayan(null);
  }, []);

  const oynat = useCallback(
    (anahtar: string, bas: number, son: number, sureMs: number, uygula: (deger: number) => void, bitir?: (kesildi: boolean) => void) => {
      kes();
      if (hareketAzaltildiMi() || !(sureMs > 0) || bas === son) {
        setOynayan(null);
        uygula(son);
        bitir?.(false);
        return;
      }
      setOynayan(anahtar);
      bitirRef.current = bitir ?? null;
      uygula(bas);
      let baslangic: number | null = null;
      const adim = (simdi: number) => {
        if (baslangic === null) baslangic = simdi;
        const t = Math.min(1, (simdi - baslangic) / sureMs);
        uygula(bas + (son - bas) * yumusakGecis(t));
        if (t < 1) {
          kareRef.current = requestAnimationFrame(adim);
        } else {
          kareRef.current = null;
          const bitti = bitirRef.current;
          bitirRef.current = null;
          setOynayan(null);
          bitti?.(false);
        }
      };
      kareRef.current = requestAnimationFrame(adim);
    },
    []
  );

  useEffect(() => () => kes(), []);

  return { oynayan, oynat, durdur };
}
