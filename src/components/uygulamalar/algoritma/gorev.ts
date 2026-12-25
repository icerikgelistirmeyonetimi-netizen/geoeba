/**
 * Algoritma Laboratuvarı — görev ve ünite tipleri (bütün sınıflar için ortak).
 *
 * Ekranda üç şey vardır (yönerge, tuval, kod); ünite bir görev dizisidir. Görevler tek tek gelir:
 * önce kodu yaz, sonra aynı kodu farklı kurgularda sına ve düzelt, arada hazır koddaki hatayı bul.
 */
import type { BlokSablonu, OlcumTuru, Program } from './program';
import type { DunyaTanimi, Hedef } from './dunya';
import type { Iz } from './yorumlayici';
import type { SahneAdi } from './sahneAdi';
import { KAZANIM_LISTESI } from './kazanimlar';

/** yaz: kodu yaz · kurgu: aynı kodu yeni kurguda düzelt · hata: hazır koddaki hatayı bul · tahmin: çalıştırmadan önce sonucu tahmin et */
export type GorevTuru = 'yaz' | 'kurgu' | 'hata' | 'tahmin';

export const GOREV_TURU_ADI: Record<GorevTuru, string> = {
  yaz: 'Kodu yaz',
  kurgu: 'Yeni kurgu',
  hata: 'Hatayı bul',
  tahmin: 'Tahmin et',
};

/** Kod panelinin görünümleri */
export type KodGorunumu = 'bloklar' | 'dogal' | 'sozde' | 'akis' | 'python';

/** Akış şeması bu sınıftan başlar; 1–2. sınıfta (okumaya yeni başlayanlar) kod paneli sözde kod ve kartlardır */
export const AKIS_SEMASI_SINIFI = 3;

/**
 * Lise hazırlık sınıfı. Sınıflar sayıyla sıralanır; hazırlık 8. ile 9. sınıfın arasındadır (8,5). Ekranda
 * "Hazırlık" yazılır (`sinifAdi`), kazanım kodu MAT.H.… ile başlar (`kazanimOneki`).
 */
export const HAZIRLIK = 8.5;
/** Lise sınıfları (hazırlık dahil) bu sayıdan büyüktür */
export const LISE_ESIGI = 8;

export function liseMi(sinif: number): boolean {
  return sinif > LISE_ESIGI;
}

/** "Hazırlık" · "9. sınıf" */
export function sinifAdi(sinif: number): string {
  return sinif === HAZIRLIK ? 'Hazırlık' : `${sinif}. sınıf`;
}

/** Kutudaki kısa ad: "H" · "9" */
export function sinifKisaAdi(sinif: number): string {
  return sinif === HAZIRLIK ? 'H' : String(sinif);
}

/** Sınıfın kazanım kodlarının öneki: "MAT.H." · "MAT.9." */
export function kazanimOneki(sinif: number): string {
  return sinif === HAZIRLIK ? 'MAT.H.' : `MAT.${sinif}.`;
}

/**
 * Kod panelinin sekmeleri, sırasıyla (kullanıcı kararı 2026-10-18): her sınıfta ilk açılan sözde koddur; akış şeması
 * yaşı yetenlerde ikinci, bloklar (1–2. sınıfta kartlar) her zaman üçüncü seçenektir. Doğal dil (5, 7–8) en sonda.
 * Sözde kod ve bloklar aynı programı düzenler; akış şeması ve doğal dil canlı aynadır.
 * Lisede: çalıştırılabilir Türkçe sözde kod, yanında akış şeması ve doğal dil (9. sınıfta üç yöntem arasında geçiş
 * beklenir; Aralık 2026), sonda salt okunur Python karşılığı.
 */
export function kodGorunumleri(sinif: number, dogalDil: boolean): KodGorunumu[] {
  if (liseMi(sinif)) return ['sozde', 'akis', 'dogal', 'python'];
  return ['sozde', ...(sinif >= AKIS_SEMASI_SINIFI ? (['akis'] as const) : []), 'bloklar', ...(dogalDil ? (['dogal'] as const) : [])];
}

export interface Kazanim {
  kod: string;
  metin: string;
}

/** TYMM matematik kazanımları: 1–8. sınıf ve lisenin algoritma çıktıları (kazanimlar.ts) */
export const KAZANIMLAR: Record<string, Kazanim> = KAZANIM_LISTESI;

export interface GorevSorusu {
  metin: string;
  birim: string;
  cevap: (iz: Iz) => number;
  /** Doğru cevaptan sonra */
  sonrasi?: string;
  /** Yanlış cevapta */
  yonlendirme?: string;
}

export interface Gorev {
  id: string;
  tur: GorevTuru;
  baslik: string;
  yonerge: string;
  dunya: DunyaTanimi;
  hedef: Hedef;
  bitkiAdi: 'saksı' | 'bitki';
  aracKutusu: BlokSablonu[];
  /** Başlangıç kodu: boş, önceki görevin kodu ya da verilen (hazır / hatalı) kod */
  baslangic: 'bos' | 'onceki' | Program;
  /** Doğru çözümlerden biri (öğretmen notu, testler) */
  cozum: Program;
  ipuclari: string[];
  /** Başarıdan sonra tuvalde görünen cümle (matematik burada) */
  basari: (iz: Iz) => string;
  soru?: GorevSorusu;
  kazanimlar: string[];
  /** Zorlu görev: ünitenin tamamlanması için gerekmez */
  zorlu?: boolean;
  /** Önceki kodla açılan görevde önceki çözüm değişmeden çalışmalı (genelleme sınaması); yoksa bozulur */
  genelleme?: boolean;
  /** İş doğru yapılsa da kod bu kadar bloktan uzunsa görev tamamlanmaz (tekrarla / iç içe tekrar kullanmaya yöneltir) */
  enCokBlok?: number;
  /** Tahmin et: Çalıştır'dan önce sorulur; tahmin doğru ve program başarılıysa görev tamamdır */
  tahmin?: GorevSorusu;
  /** Değişken blokları için adlar (düzenleyicideki seçim listesi) */
  degiskenler?: string[];
  /** İfadelerde seçilebilecek ölçümler */
  olcumler?: OlcumTuru[];
  /** 7–8. sınıf: görev açılınca kod panelinin görünümü (yoksa sözde kod; okuma görevleri akış şemasıyla da açılabilir) */
  ilkGorunum?: KodGorunumu;
  /**
   * Gizli sınama tezgâhları (lise): görünen tezgâhta doğru olan kod bunlarda da doğru çalışmalı. Sonucu ezbere
   * yazan kod ("var ← 1") başka bir listede yakalanır. Her birinin kendi hedefi vardır.
   */
  ekSinamalar?: { dunya: DunyaTanimi; hedef: Hedef }[];
}

export interface FissizEtkinlik {
  ad: string;
  amac: string;
  sure: string;
  roller: string[];
  adimlar: string[];
  hazirlik: string;
  kartlar: { komut: string; aciklama: string; adet: number }[];
  /** Katlanır saksı kartları ("K N K": kuru / nemli); yoksa sayfa basılmaz */
  saksiKartlari?: string;
}

export interface OgretmenNotuVerisi {
  hedef: string;
  dersler: { baslik: string; metin: string }[];
  yanilgilar: { ad: string; metin: string }[];
  sorular: string[];
  celdiriciler: string;
}

export interface Unite {
  id: string;
  sinif: number;
  /** Sınıftaki ünite sırası */
  no: number;
  ad: string;
  kademe: string;
  tema: string;
  yeniKavram: string;
  /** Yoksa öğretmen notunda satırı yazılmaz */
  oncedenBilinen?: string;
  kalip: string;
  kazanimlar: string[];
  sure: string;
  uygunluk?: string;
  /** Blok görünümünün biçimi: 1–2. sınıfta numaralı kartlar · 3–6 bloklar · 7–8 ve lise ifadeli bloklar (sekmeler: kodGorunumleri) */
  gorunum: 'kart' | 'blok' | 'ifade';
  /** Görev açılınca yönerge kendiliğinden okunur (okumaya yeni başlayanlar) */
  sesliYonerge: boolean;
  gorevler: readonly Gorev[];
  fissiz: FissizEtkinlik;
  ogretmenNotu: OgretmenNotuVerisi;
}

/**
 * Atölye (ikinci etkinlik türü, kullanıcı kararı 2026-09-24): adım adım görev yerine açık uçlu bir proje.
 * Yönerge amacı söyler, nasıl yapılacağını söylemez; kod birkaç dünyada sınanır.
 * Yıldızlar: ★ ilk dünyada doğru · ★★ bütün dünyalarda doğru (genel) · ★★★ ayrıca en çok `enCokBlok` blok (verimli).
 * 1–2. sınıfta tek dünya olur (tekrar sayısı sabit); ★★ ★ ile birlikte gelir.
 */
export interface Atolye {
  /** 'a3-hasat' gibi; müfredatta tek */
  id: string;
  sinif: number;
  /** Kutuda ve başlıkta: 2–4 sözcük */
  ad: string;
  /** Kutudaki kısa tanıtım (öğrenciye, en çok 110 karakter) */
  aciklama: string;
  /** Ekrandaki amaç (en çok 220 karakter); yöntem söylenmez */
  yonerge: string;
  /** Sınama dünyaları; ilki ekranda açılan. 3. sınıftan itibaren en az 3 */
  dunyalar: DunyaTanimi[];
  /** Bütün dünyalarda ortak hedef (dünya başına hedef verilmişse 1. dünyanınki; bkz. `hedefler`) */
  hedef: Hedef;
  /**
   * Dünya başına hedef, `dunyalar` ile aynı sırada (lise tezgâh atölyeleri, Aralık 2026). Tezgâh dünyalarının verisi
   * farklıdır (liste, anahtar, n), beklenen çıktı ya da değişken değeri de her dünyada başkadır. Yoksa (ya da bir
   * dünyanınki eksikse) o dünyada `hedef` geçerlidir: 1–8. sınıf atölyeleri değişmez. Okuma: `atolyeHedefi`.
   */
  hedefler?: Hedef[];
  bitkiAdi: 'saksı' | 'bitki';
  aracKutusu: BlokSablonu[];
  /** ★★★ ölçütü */
  enCokBlok: number;
  /** Bütün dünyalarda çalışan ve sınırı aşmayan bir çözüm (öğretmen notu, testler); `dunyaBasinaKod`da 1. dünyanınki */
  cozum: Program;
  /**
   * Her dünyanın KENDİ kodu var (tek kod bütün dünyalarda sınanmaz): öğrenci her sahada kodu yeniden kurar.
   * Ayna atölyesinde tek kod bütün şekli çizince 3. ve 4. sahada şekil öğrenci hiçbir şey yapmadan tamamlanıyordu
   * (alan uzmanları, 2. tur: "Kodlar verilen şekli kendi tamamlamaktadır. Öğrenci sadece izleyebilir.").
   * Yıldızlar: ★ 1. dünyada doğru · ★★ her dünya kendi koduyla doğru · ★★★ ayrıca her kod en çok `enCokBlok` blok.
   */
  dunyaBasinaKod?: boolean;
  /** `dunyaBasinaKod`da her dünyanın bir çözümü (dünya sırasıyla; testler) */
  cozumler?: Program[];
  degiskenler?: string[];
  olcumler?: OlcumTuru[];
  kazanimlar: string[];
  /** İpucu olarak gösterilen kalıp kartı */
  kalip: string;
  /** İlk ipucu: strateji (çözümü söylemez) */
  ipucu: string;
  /**
   * Sonraki ipuçları, sırayla daha somut ("Bir ipucu daha"); yoksa yalnız `ipucu` (uzman 4. tur: Merdiven tarla
   * "ipuçları yetersiz"). İlk ipucu genel kalır; sonrakiler adım adım yönlendirir.
   */
  ipuclari?: readonly string[];
  /**
   * Sınama sahnelerinin ekrandaki adı ("1. tarlada çalışsın", "4 caddenin hepsinde"). Yazılmamışsa yansız
   * "sahne" (tek sahneli 1–2. sınıf projeleri). Uzman 4. tur: "Dünya kelimelerini tarla / cadde / … ile değiştirelim".
   */
  sahne?: SahneAdi;
  /** Kutu ve ekran görünümü: sınıfın görünümüyle aynı (kart · blok · ifade) */
  gorunum: 'kart' | 'blok' | 'ifade';
}

/** Atölyenin i. dünyasının hedefi: dünya başına hedef varsa o, yoksa ortak hedef */
export function atolyeHedefi(a: Pick<Atolye, 'hedef' | 'hedefler'>, i: number): Hedef {
  return a.hedefler?.[i] ?? a.hedef;
}

/** Atölyenin bütün dünyalarının hedefleri, dünya sırasıyla */
export function atolyeHedefleri(a: Pick<Atolye, 'hedef' | 'hedefler' | 'dunyalar'>): Hedef[] {
  return a.dunyalar.map((_, i) => atolyeHedefi(a, i));
}

/** Tezgâh atölyesi mi (lise): dünyaları robotsuz veri tezgâhıdır */
export function tezgahAtolyesiMi(a: Pick<Atolye, 'dunyalar'>): boolean {
  return a.dunyalar.length > 0 && a.dunyalar.every((d) => !!d.tezgah);
}
