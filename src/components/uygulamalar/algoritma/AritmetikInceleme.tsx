'use client';

import React, { useState } from 'react';
import type { Gorev } from './gorev';
import { izgara } from './dunya';
import { blokBasligi, bloklar, type Program } from './program';
import type { Iz } from './yorumlayici';

/** Aritmetik soru, öğrencinin kodundan değil görev verisinden üretilir. */
export function aritmetikSorusu(gorev: Gorev) {
  const g = izgara(gorev.dunya);
  if (gorev.id.startsWith('s5-islem')) {
    return { soru: 'Bir kalem 15 lira, bir defter 40 lira. 3 kalem ve 2 defterin tutarını hesapla.', cevap: 125, islem: '3 × 15 + 2 × 40', secenekler: ['Bir kalem ile bir defterin fiyatını toplarım.', 'Her ürünün adedini fiyatıyla çarpar, çıkan tutarları toplarım.', 'Yalnız defterlerin tutarını bulurum.'], dogru: 1, gerekce: 'Aynı fiyattaki ürünlerin tutarı çarpma ile, iki ürünün birlikte tutarı toplama ile bulunur.' };
  }
  const xs = new Set<number>(), ys = new Set<number>();
  g.boyaHedef.forEach((v, i) => { if (v) { xs.add(i % g.en); ys.add(Math.floor(i / g.en)); } });
  return { soru: `${ys.size} sıranın her birinde ${xs.size} kare var. Ekilecek kare sayısını hesapla.`, cevap: g.boyaHedef.filter(Boolean).length, islem: `${ys.size} × ${xs.size}`, secenekler: ['Sıra sayısı ile bir sıradaki kare sayısını toplarım.', 'Yalnız sıra sayısını kullanırım.', 'Eşit kare sayılarını tekrar tekrar toplamak yerine çarparım.'], dogru: 2, gerekce: 'Eşit sayıda kare içeren sıraların toplamı, sıra sayısı ile bir sıradaki kare sayısının çarpımıdır.' };
}

export function aritmetikYorumDogru(gorev: Gorev, sayi: string, secim: number | null): boolean {
  const soru = aritmetikSorusu(gorev);
  return sayi.trim() !== '' && Number(sayi) === soru.cevap && secim === soru.dogru;
}

export function temelDuzeyMetni(metin: string) {
  return metin.replace(/değişkeninin/g, 'göstergesinin').replace(/değişkenine/g, 'göstergesine').replace(/değişkeni/g, 'göstergesi');
}

/** Çalışan programın gerçek ara sonuçları; çözüm kodunun sonuçlarını öğrenci kodu gibi göstermez. */
export function islemSatirlari(program: Program, iz: Iz, konum: number) {
  const adimlar = new Map([...bloklar(program)].filter((b) => b.tur === 'yaz').map((b) => [b.id, b]));
  return iz.adimlar.slice(0, konum + 1).flatMap((a, i) => {
    const blok = adimlar.get(a.blokId);
    if (a.tur === 'yaz' && blok) return [{ adim: i + 1, islem: blokBasligi(blok), sonuc: a.cikti ?? '' }];
    if (a.tur === 'eylem' && (a.eylem === 'ek' || a.eylem === 'koy')) {
      const n = a.eylem === 'ek' ? a.durum.boyali.length : a.durum.kupler.reduce((x, y) => x + y, 0);
      return [{ adim: i + 1, islem: `${n - 1} + 1`, sonuc: String(n) }];
    }
    return [];
  });
}

export function AritmetikInceleme({ gorev, program, iz, konum, kodBasarili, onDogrula }: { gorev: Gorev; program: Program; iz: Iz; konum: number; kodBasarili: boolean; onDogrula: (dogru: boolean) => void }) {
  const [sayi, setSayi] = useState('');
  const [secim, setSecim] = useState<number | null>(null);
  const [kontrol, setKontrol] = useState(false);
  const soru = aritmetikSorusu(gorev);
  const dogru = aritmetikYorumDogru(gorev, sayi, secim);
  const satirlar = islemSatirlari(program, iz, konum);
  return <section className="space-y-4 text-[15px]" aria-label="İşlemleri incele">
    <h3 className="font-bold">Adımları tabloya dönüştür</h3>
    <p>Adım adım çalıştır. Her satırda yapılan işlemi ve sonucu karşılaştır; işlemin neyi hesapladığını kendi sözlerinle anlat.</p>
    <table className="w-full border-collapse text-left text-[14px]">
      <thead><tr><th className="border p-2">Adım</th><th className="border p-2">İşlem</th><th className="border p-2">Sonuç</th></tr></thead>
      <tbody>{satirlar.map((s) => <tr key={s.adim}><td className="border p-2">{s.adim}</td><td className="border p-2">{s.islem}</td><td className="border p-2">{s.sonuc}</td></tr>)}</tbody>
    </table>
    {!satirlar.length && <p className="text-muted-foreground">İlk işlem gerçekleşince tablo dolmaya başlayacak.</p>}
    <p className="font-bold">{soru.soru}</p>
    <label className="flex items-center gap-2">Sonuç <input className="w-28 rounded-lg border p-2" inputMode="numeric" value={sayi} onChange={(e) => { setSayi(e.target.value.replace(/[^0-9]/g, '')); setKontrol(false); onDogrula(false); }} /></label>
    <fieldset className="space-y-2"><legend className="mb-2 font-bold">İşlemi neden böyle yaptın?</legend>{soru.secenekler.map((s, i) => <label key={s} className="flex items-start gap-2 rounded-lg border p-2"><input type="radio" name={`yorum-${gorev.id}`} checked={secim === i} onChange={() => { setSecim(i); setKontrol(false); onDogrula(false); }} /><span>{s}</span></label>)}</fieldset>
    <button type="button" className="rounded-full bg-primary px-4 py-2 font-bold text-primary-foreground" onClick={() => { setKontrol(true); onDogrula(dogru); }}>İşlemi ve açıklamayı kontrol et</button>
    {kontrol && <p role="status">{dogru ? `${soru.islem} = ${soru.cevap}. ${soru.gerekce} ${kodBasarili ? 'Kodun ve matematiksel açıklaman doğru.' : 'Şimdi kodunu çalıştırıp görevi tamamla.'}` : 'Sonucunu ve seçtiğin açıklamayı yeniden incele. Adım tablosundan yararlan.'}</p>}
    <p className="rounded-lg bg-muted p-3">Sözlü açıkla: Başlangıçta ne biliniyor? Her adımda hangi işlem yapılıyor? Sonuç neden doğru?</p>
    <details className="rounded-lg border p-3"><summary className="cursor-pointer font-bold">Aynı hesabı üç gösterimle incele</summary>
      <p className="mt-3"><strong>Doğal dil:</strong> Verilen sayıları al, {soru.islem} işlemini hesapla ve sonucu göster.</p>
      <pre className="my-3 whitespace-pre-wrap rounded-lg bg-muted p-3 text-[14px]">{`BAŞLA\nGİR verilen sayılar\nHESAPLA ${soru.islem}\nYAZDIR hesaplanan sonuç\nBİTİR`}</pre>
      <div className="flex flex-col items-center gap-1 text-center" aria-label="Aritmetik işlemin akış şeması">
        <span className="rounded-full border-2 px-5 py-2">Başla</span><span aria-hidden="true">↓</span>
        <span className="skew-x-[-10deg] border-2 px-5 py-2"><span className="inline-block skew-x-[10deg]">Verilen sayıları gir</span></span><span aria-hidden="true">↓</span>
        <span className="border-2 px-5 py-2">Hesapla: {soru.islem}</span><span aria-hidden="true">↓</span>
        <span className="skew-x-[-10deg] border-2 px-5 py-2"><span className="inline-block skew-x-[10deg]">Sonucu yazdır</span></span><span aria-hidden="true">↓</span>
        <span className="rounded-full border-2 px-5 py-2">Bitir</span>
      </div>
      <p className="mt-3 text-[13px]">Oval başlangıç ve bitişi, paralelkenar girdi ve çıktıyı, dikdörtgen hesabı, oklar işlem sırasını gösterir.</p>
    </details>
  </section>;
}
