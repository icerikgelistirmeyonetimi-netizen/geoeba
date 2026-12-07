'use client';
import React from 'react';
import type { Program } from './program';
import type { DunyaTanimi } from './dunya';
import type { AktifDurum } from './BlokDuzenleyici';
import { dogalDilSatirlari, girdiCumlesi, programGirdileri } from './dogalDil';

/** Programın Türkçe cümlelerle anlatımı (canlı ayna). Çalışırken etkin adım, sözde koddaki gibi vurgulanır. */
export function DogalDilGorunumu({ program, aktif = null, lise = false, dunya = null }: { program: Program; aktif?: AktifDurum | null; lise?: boolean; dunya?: DunyaTanimi | null }) {
  const son = aktif?.yigin[aktif.yigin.length - 1] ?? null;
  const girdi = lise ? girdiCumlesi(programGirdileri(program, dunya)) : '';
  const satirlar = [...(girdi ? [{ metin: girdi, girinti: 0, id: 'girdi' }] : []), ...dogalDilSatirlari(program, 0, lise)];
  return (
    <div className="text-[15px] leading-relaxed" data-dogal-dil>
      <p className="mb-3 font-bold">Başla. Aşağıdaki adımları sırayla uygula.</p>
      <ol className="space-y-1">
        {satirlar.map((s, i) => {
          const etkin = !!son && s.id === son;
          return (
            <li
              key={s.id}
              className={`flex gap-2 rounded-lg px-2 py-1 ${etkin ? (aktif?.hata ? 'bg-[#d9534f]/15' : 'bg-ada-mercan/15') : ''}`}
              style={{ marginLeft: `${s.girinti * 20}px`, boxShadow: etkin ? `inset 3px 0 0 ${aktif?.hata ? '#d9534f' : '#d9805f'}` : undefined }}
              data-dogal-etkin={etkin || undefined}
            >
              <span className="min-w-[1.4em] shrink-0 text-right font-bold tabular-nums text-muted-foreground">{i + 1}.</span>
              <span>{s.metin}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 font-bold">{lise ? 'Bitir.' : 'Sonucu kontrol et ve bitir.'}</p>
    </div>
  );
}

/** Lise sözde kodunun sözlüğü (tezgâh: değişken, döngü, bağlaç, niceleyici, harf) */
const LISE_ANAHTARI =
  'x ← 5: x değişkenine 5 değerini ver. HER i İÇİN 1 ≤ i ≤ n: i, 1’den n’ye birer artar. HER h ∈ M İÇİN: M listesinin elemanları sırayla h olur. ' +
  'VE: iki koşul da doğru; VEYA: en az biri doğru; DEĞİL: doğruluk değerini değiştirir. (HER x ∈ L İÇİN p): bütün elemanlar p’yi sağlıyor mu? (EN AZ BİR x ∈ L İÇİN p): sağlayan eleman var mı? ' +
  'SIRA(h): harfin alfabedeki sırası (A = 1, Z = 29); HARF(n): alfabenin n. harfi. YAZDIR: değeri çıktıya yazar.';

export function GosterimAnahtari({ akis = false, acik = true, lise = false }: { akis?: boolean; acik?: boolean; lise?: boolean }) {
  return <details className="mb-3 rounded-xl border p-3 text-[13px]" open={acik} data-gosterim-anahtari={lise ? 'lise' : undefined}><summary className="cursor-pointer font-bold">{akis ? 'Şekillerin anlamı' : 'Sözde kodu oku'}</summary>{akis ? <p className="mt-2">Oval: başla/bitir. Dikdörtgen: işlem yap. Eşkenar dörtgen: koşula göre karar ver. Ok: sıradaki adımı izle. Girdi ve çıktı, paralelkenarla gösterilir.</p> : lise ? <p className="mt-2 leading-relaxed">{LISE_ANAHTARI}</p> : <p className="mt-2">BAŞLA ilk adımdır; GİR verilen sayıyı alır; HESAPLA aritmetik işlemi yapar; YAZDIR sonucu gösterir; BİTİR işlemleri sonlandırır. Örneğin: BAŞLA → GİR 3 ve 2 → HESAPLA 3 + 2 → YAZDIR 5 → BİTİR.</p>}</details>;
}
