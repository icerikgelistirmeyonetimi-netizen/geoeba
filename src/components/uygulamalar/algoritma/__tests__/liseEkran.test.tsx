/**
 * Lise ekranları: tezgâh (şifre çarkı, izleme tablosu, çıktı şeridi, ağaç şeması, değer tablosu), Python görünümü,
 * sözde kod düzenleyicisinde bağlaç menüsü ve lisede kod sekmeleri. TEGM geri bildirimi, Kasım 2026.
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TezgahAlani } from '../TezgahAlani';
import { PythonGorunumu } from '../PythonGorunumu';
import { BlokDuzenleyici } from '../BlokDuzenleyici';
import { calistir } from '../yorumlayici';
import { UNITELER } from '../mufredat';
import { HAZIRLIK, liseMi } from '../gorev';
import { oturumKaydi, oturumaUygunSinif } from '../oturum';
import { bosKayit } from '../kayit';
import type { Gorev } from '../gorev';

const yazi = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const gorev = (id: string): Gorev => UNITELER.flatMap((u) => u.gorevler).find((g) => g.id === id)!;
const sonda = (g: Gorev) => {
  const iz = calistir(g.cozum, g.dunya, g.hedef);
  return renderToStaticMarkup(<TezgahAlani dunya={g.dunya} hedef={g.hedef} iz={iz} konum={iz.adimlar.length - 1} azHareket />);
};

describe('tezgâh', () => {
  it('şifre: veri, çark (kaydırma +3), izleme tablosu ve çözülen metin', () => {
    const html = sonda(gorev('sh-coz-3'));
    expect(html).toContain('data-sifre-carki="3"');
    expect(html).toContain('data-cikti="Y|A|V|A|Ş"');
    expect(html).toContain('data-izleme-tablosu');
    expect(yazi(html)).toContain('Şifreli metin');
  });

  it('örüntü: hedef şeridi ve doğru öğeler; sayma: ağaç şeması 24 yaprak; fonksiyon: değer tablosu', () => {
    const o = sonda(gorev('sh-oruntu-1'));
    expect(yazi(o)).toContain('Hedef');
    expect(o).toContain('data-cikti="4|7|10|13|16"');
    expect(sonda(gorev('s10-sayma-2'))).toContain('data-yaprak="24"');
    const t = sonda(gorev('s10-fonk-2'));
    expect(t).toContain('data-deger-tablosu');
    expect(t).not.toContain('data-yanlis');
    const g = gorev('s10-fonk-3');
    const iz = calistir(g.baslangic as never, g.dunya, g.hedef);
    const hatali = renderToStaticMarkup(<TezgahAlani dunya={g.dunya} hedef={g.hedef} iz={iz} konum={iz.adimlar.length - 1} azHareket />);
    expect(hatali.match(/data-yanlis/g)?.length).toBe(1);
  });

  it('niceleyicinin karşı örneği, sonraki atamada da işaretli kalır', () => {
    const html = sonda(gorev('s9-baglac-4'));
    expect(yazi(html)).toContain('karşı örnek');
  });
});

describe('Python görünümü ve sözde kod düzenleyicisi', () => {
  it('Python satırları numaralı; etkin blok vurgulanır', () => {
    const g = gorev('s9-baglac-1');
    const blok = g.cozum[1];
    const html = renderToStaticMarkup(<PythonGorunumu program={g.cozum} dunya={g.dunya} aktif={{ yigin: [blok.id], hata: false }} />);
    // Sözcük renkleri ayrı öğelerdir: etiketler boşluksuz atılır
    const duz = html.replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<');
    expect(duz).toContain('for x in L:');
    expect(duz).toContain('if x >= 20 and x <= 30:');
    expect(html).toContain('data-py-etkin="true"');
  });

  it('düzenlenebilir sözde kod: bileşik koşul tek hapta, bağlaçlar büyük harfle; HER … İÇİN ve YAZDIR satırları', () => {
    const g = gorev('s9-yansit-1');
    const html = renderToStaticMarkup(<BlokDuzenleyici program={g.cozum} onDegis={() => undefined} aracKutusu={g.aracKutusu} sozde mantik />);
    const m = yazi(html);
    expect(m).toContain('VE');
    expect(m).toContain('VEYA');
    expect(m).toContain('EĞER');
    const s = gorev('s10-sayma-1');
    const h2 = yazi(renderToStaticMarkup(<BlokDuzenleyici program={s.cozum} onDegis={() => undefined} aracKutusu={s.aracKutusu} sozde />));
    expect(h2).toMatch(/HER g İÇİN .*1 .*≤ g ≤ .*3 .*TEKRARLA/);
    expect(h2).toContain('YAZDIR');
  });
});

describe('lise oturumu', () => {
  it('hazırlık ve 9–10 lise oturumunda; 1–8 değil; kayıt lisede ilk lise ünitesine açılır', () => {
    expect(oturumaUygunSinif(HAZIRLIK, 'lise')).toBe(true);
    expect(oturumaUygunSinif(10, 'lise')).toBe(true);
    expect(oturumaUygunSinif(HAZIRLIK, 'ortaokul')).toBe(false);
    expect(oturumKaydi(bosKayit(), 'lise').unite).toBe('sh-oruntu');
    expect(UNITELER.filter((u) => liseMi(u.sinif)).map((u) => u.id)).toEqual([
      'sh-oruntu', 'sh-sani', 'sh-sifre-coz', 'sh-gizli-not', 'sh-sifre-kur', 'sh-yer-degistir',
      's9-problem', 's9-gezi', 's9-baglac', 's9-ev', 's9-yansit', 's9-ucgen',
      's10-sayma', 's10-secim', 's10-fonksiyon', 's10-cebir',
    ]);
  });
});
