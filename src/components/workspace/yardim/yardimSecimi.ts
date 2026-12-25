/**
 * Yardım konularını SEÇME ve ARAMA kuralları (saf, test edilir; arayüz yalnız buradan okur).
 *
 * Kademe süzgeci üç düzeydedir (yardimTurleri.ts): konunun `kademeler`i, bölümün / komutun / sağ tık açıklamasının /
 * görselin `kademeler`i ve araç konularında aracın o kademenin panelinde bulunması (kademeDuzeyleri.aracGorunurMu).
 * 'tum' (Tüm araçlar) seçiminde hiçbir şey gizlenmez. Gizlenen konuya giden "İlgili konular" bağlantısı da düşer;
 * arama yalnız süzülmüş içerikte yapılır, böylece bir kademe kendi kapsamı dışındaki hiçbir şeyi aramada da görmez.
 *
 * Arama Türkçeye duyarsızdır (ı/i, ş/s, ğ/g, ç/c, ö/o, ü/u; büyük/küçük harf) ve ekleri kaba bir kök bulucuyla atar:
 * "polinom çizme", "polinom nasıl çizilir" ve "noktalardan polinom" aynı konuları bulur. Sözcükler alanlarına göre
 * ağırlıklıdır (başlık ve anahtar sözcükler en güçlü), çok konuda geçen sözcüklerin ("çiz") ağırlığı düşüktür.
 */
import type { ToolMode } from '@/types/workspace';
import { KADEME_ARAC_ADLARI, aracGorunurMu, aracSecilebilirMi, type KademeDuzeyi } from '../kademeDuzeyleri';
import { aracAdi } from '../toolDefinitions';
import type { Tool3DTreeId } from '../treeToolDefinitions3D';
import { YARDIM_KONULARI } from './konular';
import { arac3BKonuKimligi, aracKonusuBasligi } from './konular/araclar';
import type { YardimBolumu, YardimKademesi, YardimKonusu } from './yardimTurleri';

/* ------------------------------------------------------------------ kademe süzgeci */

/** Kademe listesi verilmemişse her kademede görünür; 'tum' seçiminde her şey görünür. */
export function kademeyeUygun(kademeler: readonly YardimKademesi[] | undefined, kademe: KademeDuzeyi): boolean {
  return kademe === 'tum' || !kademeler || kademeler.includes(kademe);
}

/** Konu bu kademede gösterilir mi? Araç konusunda araç o kademenin panelinde de bulunmalıdır. */
export function konuGorunurMu(konu: YardimKonusu, kademe: KademeDuzeyi): boolean {
  if (kademe !== 'tum' && !konu.kademeler.includes(kademe)) return false;
  if (konu.tur === 'arac' && konu.arac && !aracGorunurMu(kademe, konu.arac)) return false;
  return true;
}

function bolumuSuz(bolum: YardimBolumu, kademe: KademeDuzeyi): YardimBolumu | null {
  if (!kademeyeUygun(bolum.kademeler, kademe)) return null;
  const gorsel = bolum.gorsel && kademeyeUygun(bolum.gorsel.kademeler, kademe) ? bolum.gorsel : undefined;
  const maddeler = bolum.maddeler?.length ? bolum.maddeler : undefined;
  const adimlar = bolum.adimlar?.length ? bolum.adimlar : undefined;
  const metin = bolum.metin?.trim() ? bolum.metin : undefined;
  // Görseli düşen ve yazısı olmayan bölüm boş bir başlık olarak kalmasın
  if (!metin && !maddeler && !adimlar && !gorsel) return null;
  const sonuc: YardimBolumu = { baslik: bolum.baslik };
  if (metin) sonuc.metin = metin;
  if (maddeler) sonuc.maddeler = maddeler;
  if (adimlar) sonuc.adimlar = adimlar;
  if (gorsel) sonuc.gorsel = gorsel;
  if (bolum.kademeler) sonuc.kademeler = bolum.kademeler;
  return sonuc;
}

/**
 * Konunun kademeye göre süzülmüş kopyası: bölümler, görseller, komutlar ve sağ tık açıklamaları süzülür; ilgili
 * bağlantılar yalnız `gorunenKimlikler`deki (verilirse) konulara gider.
 */
export function konuyuSuz(konu: YardimKonusu, kademe: KademeDuzeyi, gorunenKimlikler?: ReadonlySet<string>): YardimKonusu {
  const bolumler = konu.bolumler.map((b) => bolumuSuz(b, kademe)).filter((b): b is YardimBolumu => b !== null);
  const komutlar = konu.komutlar?.filter((k) => k.ornek.trim() && kademeyeUygun(k.kademeler, kademe));
  const sagTik = konu.sagTik?.filter((s) => s.maddeler.length > 0 && kademeyeUygun(s.kademeler, kademe));
  const ilgili = konu.ilgili?.filter((id, i, hepsi) => id !== konu.id && hepsi.indexOf(id) === i && (!gorunenKimlikler || gorunenKimlikler.has(id)));
  const sonuc: YardimKonusu = { ...konu, bolumler };
  if (konu.komutlar) sonuc.komutlar = komutlar;
  if (konu.sagTik) sonuc.sagTik = sagTik;
  if (konu.ilgili) sonuc.ilgili = ilgili;
  return sonuc;
}

const gorunurOnbellek = new WeakMap<readonly YardimKonusu[], Map<KademeDuzeyi, YardimKonusu[]>>();

/** Kademede görünen konular (süzülmüş kopyalar, sıra korunur). Aynı liste ve kademe için aynı dizi döner. */
export function gorunurKonular(kademe: KademeDuzeyi, konular: readonly YardimKonusu[] = YARDIM_KONULARI): YardimKonusu[] {
  let kademeler = gorunurOnbellek.get(konular);
  if (!kademeler) {
    kademeler = new Map();
    gorunurOnbellek.set(konular, kademeler);
  }
  const hazir = kademeler.get(kademe);
  if (hazir) return hazir;
  const gorulen = new Set<string>();
  const gorunen = konular.filter((k) => {
    // Aynı kimlik iki kez yazılmışsa ilki geçerlidir
    if (gorulen.has(k.id)) return false;
    gorulen.add(k.id);
    return konuGorunurMu(k, kademe);
  });
  const kimlikler = new Set(gorunen.map((k) => k.id));
  const sonuc = gorunen.map((k) => konuyuSuz(k, kademe, kimlikler));
  kademeler.set(kademe, sonuc);
  return sonuc;
}

/** Kimliğiyle konu (kademede görünmüyorsa null) */
export function konuBul(id: string, kademe: KademeDuzeyi, konular: readonly YardimKonusu[] = YARDIM_KONULARI): YardimKonusu | null {
  return gorunurKonular(kademe, konular).find((k) => k.id === id) ?? null;
}

/** Aracın yardım konusu (araç yardım düğmesi bunu açar); kademede görünmüyorsa null */
/**
 * Etkin aracın yardımı: önce kademenin konusu; yoksa ve araç bu kademede yazarak / kısayolla seçilebiliyorsa
 * (lisede panel dışı Elips, İşaret Kutusu, Düğme; kademeDuzeyleri.aracSecilebilirMi) "Tüm araçlar" konusu.
 */
export function etkinAracKonusu(arac: ToolMode, kademe: KademeDuzeyi, konular: readonly YardimKonusu[] = YARDIM_KONULARI): YardimKonusu | null {
  return aracKonusu(arac, kademe, konular) ?? (kademe !== 'tum' && aracSecilebilirMi(kademe, arac) ? aracKonusu(arac, 'tum', konular) : null);
}

export function aracKonusu(arac: ToolMode, kademe: KademeDuzeyi, konular: readonly YardimKonusu[] = YARDIM_KONULARI): YardimKonusu | null {
  const gorunen = gorunurKonular(kademe, konular);
  // Panel dışı araçların (tuval şeridindeki El) konusu `arac` taşımaz; kimliğiyle bulunur ('arac-pan')
  return gorunen.find((k) => k.tur === 'arac' && k.arac === arac) ?? gorunen.find((k) => k.tur === 'arac' && !k.arac && k.id === `arac-${arac}`) ?? null;
}

/**
 * Konunun kademede gösterilen adı: araç konusunda aracın o kademenin panelindeki adı (ilkokulda «Şekli Döndür»,
 * «Yansıt»; lisede «Uzunluk Ölç (cm)»), öteki konularda `baslik`.
 */
export function konuBasligi(konu: YardimKonusu, kademe: KademeDuzeyi): string {
  // Tek kaynak içeriktedir (konular/araclar.aracKonusuBasligi)
  return aracKonusuBasligi(konu, kademe);
}

/** Keşfet'in 3B konusu: 3B aracın kendi konusu yoksa 3B yardım düğmesi bunu açar */
export const KESFET_3B_KONUSU = 'kesfet-3b';

/**
 * 3B aracın (Tool3DMode ya da 3B ağaç kimliği) yardım konusu. Sözleşmede `arac` alanı 2B araç kimliğidir; 3B araç
 * konuları kimlikle bulunur ('arac-3b-<satır>': konular/araclar.arac3BKonuKimligi). Yoksa Keşfet'in genel 3B konusu döner
 * (cisimler, açınım, dönüşümler, ölçme kademeye göre süzülmüş). İkisi de yoksa null.
 */
export function arac3BKonusu(arac: string, kademe: KademeDuzeyi, konular: readonly YardimKonusu[] = YARDIM_KONULARI): YardimKonusu | null {
  const gorunen = gorunurKonular(kademe, konular);
  return (
    gorunen.find((k) => k.tur === 'arac' && k.id === arac3BKonuKimligi(arac as Tool3DTreeId)) ??
    gorunen.find((k) => k.id === KESFET_3B_KONUSU) ??
    null
  );
}

export interface YardimKategorisi {
  ad: string;
  tur: YardimKonusu['tur'];
  konular: YardimKonusu[];
}

/**
 * Konuları Keşfet'in sol sütunu için kategorilere ayırır: önce Keşfet kategorileri, sonra araç kategorileri; her
 * biri içerikte ilk göründüğü sırayla, konular da yazıldıkları sırayla.
 */
export function kategorilereAyir(konular: readonly YardimKonusu[]): YardimKategorisi[] {
  const gruplar = new Map<string, YardimKategorisi>();
  for (const tur of ['kesfet', 'arac'] as const) {
    for (const konu of konular) {
      if (konu.tur !== tur) continue;
      const anahtar = `${tur}:${konu.kategori}`;
      let grup = gruplar.get(anahtar);
      if (!grup) {
        grup = { ad: konu.kategori, tur, konular: [] };
        gruplar.set(anahtar, grup);
      }
      grup.konular.push(konu);
    }
  }
  return [...gruplar.values()];
}

/* ------------------------------------------------------------------ Türkçe katlama ve kök */

/** Küçük harf, ı→i, aksansız (ç→c, ğ→g, ö→o, ş→s, ü→u), kesme ve noktalama boşluk. */
export function katla(metin: string): string {
  return metin
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’'′`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    // Metinler 2B / 3B ve "birim kare" yazar; aramada "3D", "birimkare" de bulunur
    .replace(/\b([23])d/g, '$1b')
    .replace(/\bbirimk(are|up)/g, 'birim k$1')
    .trim();
}

/** Eylem ekleri: kökün 3 harfe inmesine izin verilir (çiz, yaz, ölç, sil, seç). Uzundan kısaya. */
const EYLEM_EKLERI = [
  'abilirim', 'ebilirim', 'abilir', 'ebilir', 'iyorum', 'uyorum', 'iyoruz', 'iyor', 'uyor', 'acagim', 'ecegim',
  'ilmesi', 'ulmesi', 'ilir', 'ulur', 'inir', 'unur', 'anir', 'enir', 'irim', 'urum', 'arim', 'erim',
  'meyi', 'mayi', 'mesi', 'masi', 'meli', 'mali', 'mek', 'mak', 'me', 'ma',
];
/** Ad ekleri (durum, iyelik, çoğul); en az 3 harflik kök kalır. Uzundan kısaya. */
const AD_EKLERI = [
  'lerinden', 'larindan', 'lerine', 'larina', 'lerini', 'larini', 'lerin', 'larin', 'leri', 'lari', 'ler', 'lar',
  'nden', 'ndan', 'nde', 'nda', 'den', 'dan', 'ten', 'tan', 'nin', 'nun', 'yla', 'yle', 'siz', 'suz',
  'ya', 'ye', 'yi', 'yu', 'na', 'ne', 'ni', 'nu', 'si', 'su', 'de', 'da', 'te', 'ta', 'in', 'un', 'la', 'le', 'li', 'lu',
];
/** Tek ünlü ek (belirtme, yönelme): kök en az 4 harf kalmalı ("kare", "açı" bozulmasın) */
const TEK_UNLULER = ['i', 'u', 'e', 'a'];
const UNLU = /^[aeiou]/;
/** Ünlüyle başlayan ek atılınca yumuşamış son ünsüz geri döner: aralığı → aralık, kaydedilir → kaydet, rengi → renk */
const YUMUSAMA: Record<string, string> = { g: 'k', d: 't', b: 'p' };

const kokOnbellek = new Map<string, string>();

/** Katlanmış sözcüğün kaba kökü. Aynı kural sorguya ve içeriğe uygulandığı için tutarlıdır; dilbilgisi değildir. */
export function kok(sozcuk: string): string {
  const hazir = kokOnbellek.get(sozcuk);
  if (hazir !== undefined) return hazir;
  let k = sozcuk;
  let yumusat = false;
  for (let tur = 0; tur < 4; tur++) {
    const ek =
      EYLEM_EKLERI.find((e) => k.endsWith(e) && k.length - e.length >= 3) ??
      AD_EKLERI.find((e) => k.endsWith(e) && k.length - e.length >= 3) ??
      TEK_UNLULER.find((e) => k.endsWith(e) && k.length - e.length >= 4);
    if (!ek) break;
    k = k.slice(0, -ek.length);
    yumusat = UNLU.test(ek);
  }
  if (yumusat && k.length >= 3 && YUMUSAMA[k[k.length - 1]]) k = k.slice(0, -1) + YUMUSAMA[k[k.length - 1]];
  kokOnbellek.set(sozcuk, k);
  return k;
}

/** Aramada anlam taşımayan sözcükler (katlanmış): soru sözcükleri, bağlaçlar, yardım isteği sözcükleri */
const DURAK_SOZCUKLERI = new Set([
  'nasil', 'ne', 'neler', 'nedir', 'nelerdir', 'nerede', 'nereden', 'neden', 'niye', 'hangi', 'hangisi', 'kac',
  'bir', 've', 'veya', 'ya', 'ile', 'icin', 'gibi', 'da', 'de', 'mi', 'mu', 'misin', 'musun', 'miyim', 'miyiz', 'midir',
  'bana', 'beni', 'ben', 'sen', 'siz', 'biz', 'lutfen', 'acaba', 'peki', 'simdi', 'bu', 'su', 'o', 'ki', 'en', 'daha',
  'yardim', 'yardimi', 'yardimci', 'et', 'eder', 'edin', 'ederim', 'edermisin', 'edebilir', 'edebilirmisin',
  'olur', 'olabilir', 'olarak', 'istiyorum', 'isterim', 'hakkinda', 'ilgili', 'konusu', 'konusunda', 'kilavuz',
  'kilavuzu', 'yapilir', 'yapabilirim', 'yaparim', 'yapariz', 'ogren', 'ogrenmek', 'anlat', 'anlatir', 'goster', 'sey',
]);

/** Katlanmış metnin sözcükleri; "iç içe" tek sözcük sayılır (yoksa "içe aktarma" ile karışır) */
function sozcuklereAyir(metin: string): string[] {
  return katla(metin).replace(/\bic ice\b/g, 'icice').split(' ');
}

/** Sorgunun anlamlı sözcükleri (katlanmış, durak sözcükleri atılmış) */
export function sorguSozcukleri(sorgu: string): string[] {
  return sozcuklereAyir(sorgu).filter((s) => s.length >= 2 && !DURAK_SOZCUKLERI.has(s) && !/^yardim/.test(s));
}

/* ------------------------------------------------------------------ dizin ve puanlama */

/** Alan ağırlıkları: başlık ve anahtar sözcükler en güçlü, uzun anlatım metni en zayıf */
const AGIRLIK = {
  baslik: 6,
  anahtar: 5,
  aracAdi: 5,
  ozet: 3,
  bolumBasligi: 2.5,
  kategori: 2,
  komut: 2,
  sagTikNesne: 2.5,
  sagTik: 2.5,
  komutAciklama: 1.2,
  metin: 1.2,
} as const;

interface KonuDizini {
  /** kök → en yüksek alan ağırlığı */
  kokler: Map<string, number>;
  /** Başlık, anahtar sözcükler ve araç adı katlanmış (tam ifade eşleşmesi için) */
  ifadeler: string[];
}

const dizinOnbellek = new WeakMap<YardimKonusu, KonuDizini>();

function dizinle(konu: YardimKonusu): KonuDizini {
  const hazir = dizinOnbellek.get(konu);
  if (hazir) return hazir;
  const kokler = new Map<string, number>();
  const ekle = (metin: string | undefined, agirlik: number) => {
    if (!metin) return;
    for (const s of sozcuklereAyir(metin)) {
      if (s.length < 2) continue;
      const k = kok(s);
      if ((kokler.get(k) ?? 0) < agirlik) kokler.set(k, agirlik);
    }
  };
  const adi = konu.arac ? aracAdi(konu.arac) : undefined;
  // Kademeye özel panel adları da aranır ("Şekli Döndür", "Yansıt")
  const kademeAdlari = konu.arac ? Object.values(KADEME_ARAC_ADLARI).flatMap((adlar) => (adlar?.[konu.arac!] ? [adlar[konu.arac!]] : [])) : [];
  ekle(konu.baslik, AGIRLIK.baslik);
  konu.anahtarSozcukler.forEach((a) => ekle(a, AGIRLIK.anahtar));
  ekle(adi, AGIRLIK.aracAdi);
  kademeAdlari.forEach((a) => ekle(a, AGIRLIK.aracAdi));
  ekle(konu.ozet, AGIRLIK.ozet);
  ekle(konu.kategori, AGIRLIK.kategori);
  for (const b of konu.bolumler) {
    ekle(b.baslik, AGIRLIK.bolumBasligi);
    ekle(b.metin, AGIRLIK.metin);
    b.maddeler?.forEach((m) => ekle(m, AGIRLIK.metin));
    b.adimlar?.forEach((m) => ekle(m, AGIRLIK.metin));
    ekle(b.gorsel?.aciklama, AGIRLIK.metin);
  }
  konu.komutlar?.forEach((k) => {
    ekle(k.ornek, AGIRLIK.komut);
    ekle(k.aciklama, AGIRLIK.komutAciklama);
  });
  konu.sagTik?.forEach((s) => {
    ekle(s.nesne, AGIRLIK.sagTikNesne);
    s.maddeler.forEach((m) => ekle(m, AGIRLIK.sagTik));
  });
  const ifadeler = [konu.baslik, ...konu.anahtarSozcukler, ...(adi ? [adi] : []), ...kademeAdlari].map(katla).filter(Boolean);
  const dizin = { kokler, ifadeler };
  dizinOnbellek.set(konu, dizin);
  return dizin;
}

/** Tek harf farkı (ekleme, silme, değiştirme): yazım yanlışına hoşgörü ("polinon") */
function birHarfFarkli(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1 || a === b) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1);
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

/** Sorgu kökünün konudaki en iyi eşleşmesi: alan ağırlığı × eşleşme niteliği (0: yok) */
function kokPuani(dizin: KonuDizini, s: string): number {
  const tam = dizin.kokler.get(s);
  if (tam) return tam;
  let enIyi = 0;
  for (const [k, agirlik] of dizin.kokler) {
    let nitelik = 0;
    if (s.length >= 4 && k.startsWith(s)) nitelik = 0.75;
    else if (k.length >= 4 && s.startsWith(k)) nitelik = 0.6;
    else if (s.length >= 5 && k.length >= 5 && s[0] === k[0] && birHarfFarkli(s, k)) nitelik = 0.55;
    if (nitelik * agirlik > enIyi) enIyi = nitelik * agirlik;
  }
  return enIyi;
}

export interface YardimSonucu {
  konu: YardimKonusu;
  puan: number;
}

/** En iyi sonucun bu oranından düşük puanlılar listelenmez (yalnız "çiz" sözcüğüyle gelen yüzlerce konu gibi) */
const ESIK_ORANI = 0.3;
const EN_COK_SONUC = 24;
/** Sorgu sözcüklerinin (ağırlıkça) en az bu kadarı konuda geçmelidir */
const KAPSAM_ESIGI = 0.6;

/**
 * Konularda arar; sonuçlar puana göre sıralıdır. Boş (ya da yalnız durak sözcüklü) sorguda boş dizi döner: arayüz o
 * zaman kategorileri gösterir.
 */
export function yardimAra(sorgu: string, kademe: KademeDuzeyi, konular: readonly YardimKonusu[] = YARDIM_KONULARI): YardimSonucu[] {
  const sozcukler = sorguSozcukleri(sorgu);
  const kokler = [...new Set(sozcukler.map(kok))];
  if (kokler.length === 0) return [];
  const aday = gorunurKonular(kademe, konular);
  const dizinler = aday.map(dizinle);
  const n = aday.length;
  // Her kökün kaç konuda geçtiği: çok konuda geçen sözcük ("çiz") az şey söyler. Hiçbir konuda geçmeyen sözcük iki
  // sözcüklük sorguda çoğunlukla asıl konudur ("iç içe fonksiyon" ilkokulda: konu yok, "iç içe girmez" geçen Mıknatıs
  // sonuç sayılmaz); daha uzun sorguda "telefondan" gibi bir fazlalık olabilir, kapsamda yarım ağırlıkla sayılır.
  const bilinmeyenAgirligi = Math.log(1 + n) * (kokler.length >= 3 ? 0.5 : 1);
  const kokAgirliklari = kokler.map((s) => {
    const df = dizinler.reduce((say, d) => (kokPuani(d, s) > 0 ? say + 1 : say), 0);
    return df === 0 ? bilinmeyenAgirligi : Math.log(1 + n / (1 + df));
  });
  const toplamAgirlik = kokAgirliklari.reduce((a, b) => a + b, 0);
  const ifade = sozcukler.join(' ');
  const sonuclar: YardimSonucu[] = [];
  aday.forEach((konu, i) => {
    const dizin = dizinler[i];
    let toplam = 0;
    let eslesen = 0;
    let eslesenAgirlik = 0;
    kokler.forEach((s, j) => {
      const p = kokPuani(dizin, s);
      if (p > 0) {
        toplam += p * kokAgirliklari[j];
        eslesen++;
        eslesenAgirlik += kokAgirliklari[j];
      }
    });
    // Sorgunun asıl sözcüğü (hiçbir konuda geçmeyen "polinom" ilkokulda) karşılanmıyorsa yalnız "çiz" ile gelen konu
    // sonuç sayılmaz: o kademede bu konu yoktur
    const kapsam = toplamAgirlik > 0 ? eslesenAgirlik / toplamAgirlik : 0;
    if (eslesen === 0 || kapsam < KAPSAM_ESIGI) return;
    let puan = toplam * (0.4 + 0.6 * kapsam);
    if (eslesen === kokler.length && kokler.length > 1) puan *= 1.25;
    // Bütün sorgu başlıkta ya da bir anahtar sözcükte geçiyor (ya da anahtar sözcük sorgunun içinde): güçlü işaret
    if (ifade.length >= 3 && dizin.ifadeler.some((f) => f.includes(ifade) || (f.length >= 5 && ifade.includes(f)))) puan *= 1.4;
    sonuclar.push({ konu, puan });
  });
  sonuclar.sort((a, b) => b.puan - a.puan || aday.indexOf(a.konu) - aday.indexOf(b.konu));
  const esik = (sonuclar[0]?.puan ?? 0) * ESIK_ORANI;
  return sonuclar.filter((s) => s.puan >= esik).slice(0, EN_COK_SONUC);
}

/* ------------------------------------------------------------------ yazarak yardım */

/** Komutun yardım isteğini bildiren sözcükleri (katlanmış): bunlar atılınca kalan, aranan konudur */
const YARDIM_SOZCUKLERI = /^(?:yardim\w*|nasil|kilavuz\w*|rehber\w*|hakkinda|ilgili|konusu\w*|anlat\w*|ogret\w*|ogren\w*|aciklama\w*)$/;

/** "Ne yapabilirim", "nasıl kullanılır", "ne yazabilirim": genel yardım isteğidir, aranacak konu değildir */
const ISTEK_SOZCUKLERI = /^(?:ornek\w*|neler\w*|kullan\w*|yapabil\w*|yazabil\w*|soyleyebil\w*|diyebil\w*|sorabil\w*)$/;

/**
 * Yazılı / sesli yardım isteğinden Keşfet araması: "polinom çizme yardım" → "polinom çizme", "yardım: tanım aralığı"
 * → "tanım aralığı"; soru biçimi korunur: "polinom nasıl çizilir" → "polinom nasıl çizilir" (arama kutusunda
 * kullanıcının cümlesi görünür; "nasıl" aramada zaten sayılmaz). Konu sözcüğü kalmayan genel istek ("nasıl kullanılır",
 * "yardım et") ve "komut" geçen istekler (komut örnekleri, üçgen komutları) komut kutusunun kendi örnek listesine
 * aittir: boş döner.
 */
export function yardimSorgusu(komut: string): string {
  const parcalar = komut.replace(/["“”«»„]/g, ' ').split(/[\s:;,.!?()]+/).filter(Boolean);
  if (parcalar.some((p) => /^komut/.test(katla(p)))) return '';
  const soruMu = (s: string) => s === 'nasil' || ISTEK_SOZCUKLERI.test(s);
  const kalan = parcalar.filter((p) => {
    const sozcukler = katla(p).split(' ').filter(Boolean);
    if (sozcukler.length === 0) return false;
    return !sozcukler.every((s) => !soruMu(s) && (YARDIM_SOZCUKLERI.test(s) || DURAK_SOZCUKLERI.has(s)));
  });
  // Yalnız soru sözcükleri kaldıysa aranacak konu yoktur
  const konuVar = kalan.some((p) => katla(p).split(' ').some((s) => s && !soruMu(s) && !YARDIM_SOZCUKLERI.test(s) && !DURAK_SOZCUKLERI.has(s)));
  return konuVar ? kalan.join(' ').trim() : '';
}

/**
 * Arama kutusunun ve hoş geldin metninin örnekleri kademeye göre: ilkokulda ve ortaokulda polinom yoktur, örnek de
 * kapsam dışını göstermesin (yardimBaglantisi.test.ts her örneğin o kademede sonuç verdiğini denetler).
 */
export const KADEME_ORNEKLERI: Readonly<Record<KademeDuzeyi, { arama: string; soru: string }>> = {
  tum: { arama: 'polinom çiz', soru: 'polinom nasıl çizilir' },
  lise: { arama: 'polinom çiz', soru: 'polinom nasıl çizilir' },
  ortaokul: { arama: 'fonksiyon çiz', soru: 'eğim nasıl ölçülür' },
  ilkokul: { arama: 'uzunluk ölç', soru: 'uzunluk nasıl ölçülür' },
};

/** Keşfet'in hoş geldin ekranındaki örnek aramalar (kademede sonucu olanlar gösterilir) */
export const ORNEK_ARAMALAR: readonly string[] = [
  'polinom çiz',
  'tanım aralığı',
  'bağlantıyla paylaş',
  'PNG kaydet',
  'uzunluk ölç',
  'yazı ekle',
  'iç içe fonksiyon',
  'yazarak komut',
  'çember çiz',
  'kesir göster',
];

/** Kademede en az bir sonucu olan örnek aramalar (en çok `adet`) */
export function kademeOrnekAramalari(kademe: KademeDuzeyi, adet = 4, konular: readonly YardimKonusu[] = YARDIM_KONULARI): string[] {
  return ORNEK_ARAMALAR.filter((s) => yardimAra(s, kademe, konular).length > 0).slice(0, adet);
}
