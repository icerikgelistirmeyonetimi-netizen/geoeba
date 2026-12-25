/**
 * Programın doğal dille (Türkçe cümlelerle) anlatımı: kod panelinin "Doğal dil" sekmesi.
 * Ortaokulda satırlar blok başlıklarından gelir; lisede her adım tam cümledir (9. sınıfta sözde kod, akış şeması
 * ve doğal dil arasında geçiş beklenir). Sayı ve değişken adlarına ek gelmesin diye cümleler "x değişkenine",
 * "5 sayısından" biçiminde kurulur.
 */
import { blokBasligi, ifadeMetni, kosulMetni, kezMetni, type Blok, type Ifade, type IslemOp, type Karsilastirma, type Kosul, type Program } from './program';
import type { DunyaTanimi } from './dunya';

export interface DogalDilSatiri {
  metin: string;
  girinti: number;
  id: string;
}

/** Programın kullandığı, tezgâhta hazır duran veriler (akış şemasında ve doğal dilde girdi adımı) */
export interface Girdiler {
  listeler: string[];
  degiskenler: string[];
}

export function programGirdileri(program: Program, dunya: DunyaTanimi | null | undefined): Girdiler {
  const metin = JSON.stringify(program);
  const gecer = (ad: string) => metin.includes(`"${ad}"`);
  return {
    listeler: (dunya?.tezgah?.listeler ?? []).map((l) => l.ad).filter(gecer),
    degiskenler: Object.keys(dunya?.degiskenler ?? {}).filter(gecer),
  };
}

const birlestir = (parcalar: string[]) => (parcalar.length < 2 ? parcalar.join('') : `${parcalar.slice(0, -1).join(', ')} ve ${parcalar[parcalar.length - 1]}`);

/** "M ve S listelerini, k değerini girdi olarak al." (girdi yoksa boş) */
export function girdiCumlesi(g: Girdiler): string {
  const parcalar = [
    g.listeler.length ? `${birlestir(g.listeler)} ${g.listeler.length > 1 ? 'listelerini' : 'listesini'}` : '',
    g.degiskenler.length ? `${birlestir(g.degiskenler)} ${g.degiskenler.length > 1 ? 'değerlerini' : 'değerini'}` : '',
  ].filter(Boolean);
  return parcalar.length ? `${birlestir(parcalar)} girdi olarak al.` : '';
}

/** İşlevlerin (SIRA, HARF, UZUNLUK) sözle yazımı; bir işlemin içindeyse ayraç alır */
function islevAdi(i: Ifade): string | null {
  switch (i.tur) {
    case 'sira':
      return `${ifadeYazisi(i.ifade)} harfinin alfabedeki sırası`;
    case 'harf':
      return `alfabede sırası ${ifadeYazisi(i.ifade)} olan harf`;
    case 'uzunluk':
      return `${i.liste} listesinin eleman sayısı`;
    default:
      return null;
  }
}

function islevleriYaz(i: Ifade): Ifade {
  if (i.tur === 'islem') return { ...i, sol: islevleriYaz(i.sol), sag: islevleriYaz(i.sag) };
  const ad = islevAdi(i);
  return ad ? { tur: 'degisken', ad: `(${ad})` } : i;
}

function ifadeYazisi(i: Ifade): string {
  return islevAdi(i) ?? ifadeMetni(islevleriYaz(i));
}

const ISLEM_SONUCU = { '+': 'toplamı', '-': 'farkı', '×': 'çarpımı', '÷': 'bölümü' } as const;
const ISLEM_SONUCUNU = { '+': 'toplamını', '-': 'farkını', '×': 'çarpımını', '÷': 'bölümünü' } as const;

const kalanMi = (op: IslemOp): op is 'mod' | 'kalan' => op === 'mod' || op === 'kalan';
const kalan = (i: Extract<Ifade, { tur: 'islem' }>) => `${ifadeYazisi(i.sol)} sayısının ${ifadeYazisi(i.sag)} ile bölümünden kalan`;

/** Cümlenin öznesi: "x değeri" · "a + b toplamı" · "x sayısının 7 ile bölümünden kalan" */
function ozne(i: Ifade): string {
  if (i.tur === 'sayi') return ifadeMetni(i);
  if (i.tur === 'islem') return kalanMi(i.op) ? kalan(i) : `${ifadeYazisi(i)} ${ISLEM_SONUCU[i.op]}`;
  return islevAdi(i) ?? `${ifadeMetni(i)} değeri`;
}

function karsilastirmaCumlesi(k: Karsilastirma): string {
  const s = ozne(k.sol);
  const sayi = k.sag.tur === 'sayi';
  const o = ifadeYazisi(k.sag);
  const eden = `${o} ${sayi ? 'sayısından' : 'değerinden'}`;
  const e = `${o} ${sayi ? 'sayısına' : 'değerine'}`;
  switch (k.op) {
    case '>':
      return `${s} ${eden} büyük`;
    case '<':
      return `${s} ${eden} küçük`;
    case '=':
      return k.sol.tur === 'islem' && kalanMi(k.sol.op) ? `${s} ${o}` : `${s} ${e} eşit`;
    case '≠':
      return `${s} ${eden} farklı`;
    case '≤':
      return sayi ? `${s} en çok ${o}` : `${s} ${e} eşit ya da bu değerden küçük`;
    case '≥':
      return sayi ? `${s} en az ${o}` : `${s} ${e} eşit ya da bu değerden büyük`;
  }
}

function kosulCumlesi(k: Kosul, icte = false): string {
  if (typeof k === 'string') return kosulMetni(k, 'kisa');
  switch (k.tur) {
    case 'karsilastir':
      return karsilastirmaCumlesi(k);
    case 'mantik': {
      const kol = (a: Kosul) => kosulCumlesi(a, typeof a !== 'string' && !(a.tur === 'mantik' && a.op === k.op));
      const m = `${kol(k.sol)} ${k.op} ${kol(k.sag)}`;
      return icte ? `(${m})` : m;
    }
    case 'degil':
      return `“${kosulCumlesi(k.kosul)}” koşulu yanlış`;
    case 'niceleyici': {
      const m = `${k.liste} listesindeki ${k.nicelik === 'her' ? 'her' : 'en az bir'} ${k.degisken} elemanı için ${kosulCumlesi(k.kosul)}`;
      return icte ? `(${m})` : m;
    }
  }
}

function atamaCumlesi(ad: string, i: Ifade): string {
  if (i.tur === 'islem' && !kalanMi(i.op) && i.sol.tur === 'degisken' && i.sol.ad === ad) {
    const m = ifadeYazisi(i.sag);
    const kadar = i.sag.tur === 'sayi' ? m : `${m} kadar`;
    switch (i.op) {
      case '+':
        return `${ad} değişkeninin değerini ${kadar} artır.`;
      case '-':
        return `${ad} değişkeninin değerini ${kadar} azalt.`;
      case '×':
        return `${ad} değişkeninin değerini ${m} ile çarp.`;
      case '÷':
        return `${ad} değişkeninin değerini ${m} ${i.sag.tur === 'sayi' ? 'sayısına' : 'değerine'} böl.`;
    }
  }
  switch (i.tur) {
    case 'sayi':
      return `${ad} değişkenine ${ifadeMetni(i)} değerini ver.`;
    case 'islem':
      return `${kalanMi(i.op) ? `${kalan(i)}ı` : `${ifadeYazisi(i)} ${ISLEM_SONUCUNU[i.op]}`} hesapla; sonucu ${ad} değişkenine ver.`;
    case 'sira':
    case 'uzunluk':
      return `${ifadeYazisi(i)}nı bul; ${ad} değişkenine ver.`;
    case 'harf':
      return `${ifadeYazisi(i)}i bul; ${ad} değişkenine ver.`;
    default:
      return `${ad} değişkenine ${ifadeMetni(i)} değerini ver.`;
  }
}

function yazdirCumlesi(ifadeler: Ifade[]): string {
  if (ifadeler.length !== 1) return `${birlestir(ifadeler.map(ifadeYazisi))} değerlerini birlikte yazdır.`;
  const i = ifadeler[0];
  switch (i.tur) {
    case 'sayi':
      return `${ifadeMetni(i)} sayısını yazdır.`;
    case 'islem':
      return `${kalanMi(i.op) ? `${kalan(i)}ı` : `${ifadeYazisi(i)} ${ISLEM_SONUCUNU[i.op]}`} hesapla ve yazdır.`;
    case 'harf':
      return `${ifadeYazisi(i)}i yazdır.`;
    case 'sira':
    case 'uzunluk':
      return `${ifadeYazisi(i)}nı yazdır.`;
    default:
      return `${ifadeMetni(i)} değerini yazdır.`;
  }
}

/** Lisede bir adımın tam cümlesi */
function liseCumlesi(b: Blok): string {
  switch (b.tur) {
    case 'ata':
      return atamaCumlesi(b.degisken, b.ifade);
    case 'yaz':
      return yazdirCumlesi(b.ifadeler);
    case 'eger':
      return `eğer ${kosulCumlesi(b.kosul)} ise:`;
    case 'tekrarlaKez':
      return `şu adımları ${kezMetni(b)} kez tekrarla:`;
    case 'tekrarlaKadar':
      return typeof b.kosul === 'string' ? `${kosulMetni(b.kosul, 'kadar')} şu adımları tekrarla:` : `${kosulCumlesi(b.kosul)} olana kadar şu adımları tekrarla:`;
    case 'icin':
      return b.liste
        ? `${b.liste} listesindeki her ${b.degisken} elemanı için sırayla:`
        : `${b.bas ? ifadeYazisi(b.bas) : '?'} ile ${b.son ? ifadeYazisi(b.son) : '?'} arasındaki (uçlar dahil) her ${b.degisken} tam sayısı için sırayla:`;
    case 'tanim':
      return `${b.ad} komutunu şöyle tanımla:`;
    case 'cagir':
      return `${b.ad} komutunu uygula.`;
    default:
      return `${blokBasligi(b)}.`;
  }
}

/** Cümle başı büyük harf; değişken adıyla başlayan cümlede ad olduğu gibi kalır (x ile X ayrı adlardır) */
function cumleBasi(metin: string, b: Blok, lise: boolean): string {
  if (lise && b.tur !== 'eger' && b.tur !== 'tekrarlaKez' && b.tur !== 'eylem' && !metin.startsWith('alfabede')) return metin;
  return metin.charAt(0).toLocaleUpperCase('tr-TR') + metin.slice(1);
}

export function dogalDilSatirlari(program: Program, girinti = 0, lise = false): DogalDilSatiri[] {
  return program.flatMap((b: Blok) => {
    const metin = lise ? liseCumlesi(b) : b.tur === 'ata' ? `${ifadeMetni(b.ifade)}${b.ifade.tur === 'islem' && kalanMi(b.ifade.op) ? 'ı bul' : ' işlemini hesapla'}; sonucu ${b.degisken} göstergesine yaz.` : `${blokBasligi(b)}.`;
    const satir: DogalDilSatiri[] = [{ metin: cumleBasi(metin, b, lise), girinti, id: b.id }];
    if ('govde' in b) satir.push(...dogalDilSatirlari(b.govde, girinti + 1, lise));
    if (b.tur === 'eger' && b.degilse) satir.push({ metin: lise ? 'Değilse:' : 'Bu koşul sağlanmıyorsa:', girinti, id: `${b.id}-degilse` }, ...dogalDilSatirlari(b.degilse, girinti + 1, lise));
    return satir;
  });
}
