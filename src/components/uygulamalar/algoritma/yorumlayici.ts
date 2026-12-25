/**
 * Algoritma Laboratuvarı — yorumlayıcı.
 *
 * Program bir dünyada baştan sona çalıştırılır ve her adımın ardından dünyanın durumu kaydedilir
 * (iz). Arayüz izi ileri/geri oynatır: "adım", "geri adım", hız bu sayede yeniden hesap yapmadan
 * çalışır. Çalışma belirlenimcidir (rastgelelik yok).
 *
 * Adım türleri:
 * - tur          döngünün yeni turu başlıyor (koşullu döngüde koşul "hayır" dedi; HER … İÇİN döngüsünde
 *                döngü değişkeni yeni değerini aldı)
 * - donguBitti   koşullu döngünün koşulu "evet" dedi, döngüden çıkılıyor
 * - kosul        "eğer" bloğu koşula baktı (evet / hayır)
 * - eylem        robot bir eylem yaptı (hata olabilir: çalışma orada durur)
 * - atama        bir değişken yeni değer aldı
 * - cagri        kendi tanımlanan bir komut çalışmaya başladı
 * - yaz          YAZDIR çıktıya bir öğe yazdı (tezgâh)
 *
 * Komut tanımları (tanim) sırada çalışmaz; yalnız çağrıldıklarında gövdeleri çalışır.
 *
 * Bileşik koşullar (lise): VE / VEYA soldan sağa ve kısa devreyle değerlendirilir (Python'daki `and` / `or` gibi:
 * sonuç soldan belliyse sağa bakılmaz; "x ≠ 0 VE 12 mod x = 0" sıfıra bölmez). Niceleyici, listenin elemanlarını
 * sırayla dener: HER ilk karşı örnekte, EN AZ BİR ilk örnekte durur. Adımın `aciklama`sı neye bakıldığını söyler.
 *
 * Harfler: değer harfin sırasıdır (A = 1), türü ayrıca tutulur. Harf sayı gibi işleme ya da bir sayıyla
 * karşılaştırmaya giremez (önce SIRA ile sayıya çevrilir); HARF(n) yalnız 1 ≤ n ≤ 29 için vardır.
 *
 * Sonsuz döngü: koşullu bir döngü, robot yerinden kıpırdamadan, hiçbir şeye dokunmadan ve hiçbir
 * değişken değişmeden DURGUN_TUR_SINIRI tur dönerse çalışma durdurulur. Toplam adım ADIM_SINIRI ile
 * (tezgâhta dünyanın `adimSiniri` ile) sınırlıdır.
 */
import {
  KEZ_IFADE_EN_COK,
  KOSUL_ADI,
  NICELIK_YAZI,
  BAGLAC_YAZI,
  ifadeMetni,
  karsilastirmaMi,
  sayiMetni,
  type Blok,
  type EylemTuru,
  type Ifade,
  type Karsilastirma,
  type Kosul,
  type Program,
} from './program';
import {
  HARF_SAYISI,
  baslangicDurumu,
  ciktiOgesiMetni,
  eylemUygula,
  hedefEksikleri,
  kosulDegeri,
  listeDegerleri,
  olcumDegeri,
  siradakiHarf,
  type CiktiOgesi,
  type DunyaDurumu,
  type DunyaTanimi,
  type Eksik,
  type Hata,
  type Hedef,
} from './dunya';

export const DURGUN_TUR_SINIRI = 20;
export const ADIM_SINIRI = 600;
export const CAGRI_DERINLIGI = 8;
/** HER i İÇİN döngüsünde en çok tur */
export const ICIN_EN_COK = 500;

export type AdimTuru = 'tur' | 'donguBitti' | 'kosul' | 'eylem' | 'atama' | 'cagri' | 'yaz';

/** Niceleyicinin belirleyici elemanı: listesi, sırası (1'den), karşı örnek mi örnek mi */
export interface Tanik {
  liste: string;
  sira: number;
  tur: 'karsi' | 'ornek';
}

export interface Adim {
  tur: AdimTuru;
  blokId: string;
  /** Adımdan SONRAKİ dünya durumu */
  durum: DunyaDurumu;
  /** Çalışan blokların kimlikleri (dıştan içe; son eleman bu adımın bloğu) */
  yigin: string[];
  /** Döngülerin o anki turu: blokId → tur (1'den) */
  turlar: Record<string, number>;
  turNo?: number;
  /** Döngünün toplam tur sayısı (n kez) */
  toplamTur?: number;
  kosul?: Kosul;
  sonuc?: boolean;
  /** Karşılaştırmanın iki yanının o anki değerleri */
  degerler?: [number, number];
  /** Bileşik koşulda neye bakıldığı: "22 ≥ 20 doğru, 22 ≤ 30 doğru" · "x = 0 için 0 > 0 yanlış: karşı örnek" */
  aciklama?: string;
  /** Niceleyicinin karşı örneği (HER) / örneği (EN AZ BİR); tezgâhta vurgulanır */
  tanik?: Tanik;
  eylem?: EylemTuru;
  /** Atama / HER … İÇİN turu: değişken ve yeni değeri */
  degisken?: string;
  deger?: number;
  /** Değer bir harfin sırası mı (anlatımda harf olarak yazılır) */
  harf?: boolean;
  /** YAZDIR'ın yazdığı öğe */
  cikti?: string;
  /** Çağrılan komut */
  komut?: string;
  hata?: Hata;
}

export interface BlokSayimi {
  /** Eylem / atama: kaç kez yapıldı · döngü: kaç tur döndü · eğer: kaç kez baktı · komut: kaç kez çağrıldı */
  calisma: number;
  evet: number;
  hayir: number;
}

export interface CalismaSonucu {
  basarili: boolean;
  hata: Hata | null;
  eksikler: Eksik[];
}

export interface Iz {
  baslangic: DunyaDurumu;
  adimlar: Adim[];
  sayimlar: Record<string, BlokSayimi>;
  sonuc: CalismaSonucu;
  son: DunyaDurumu;
}

class Durdur extends Error {
  constructor(readonly hata: Hata) {
    super(hata.tur);
  }
}

/** Değişkenlerin tamsayı olmayan değerleri iki basamağa yuvarlanır (kayan nokta tortusu kalmasın) */
const yuvarla = (n: number) => Math.round(n * 1e6) / 1e6;

/** Türüyle değer: harfse v harfin sırasıdır */
interface Deger {
  v: number;
  harf: boolean;
}

/** Değerin yazımı: harf ya da sayı */
export function degerMetni(v: number, harf: boolean): string {
  return harf ? siradakiHarf(v) : sayiMetni(v);
}

function harfAyarla(r: Record<string, true>, ad: string, harf: boolean): Record<string, true> {
  if (harf === !!r[ad]) return r;
  const yeni = { ...r };
  if (harf) yeni[ad] = true;
  else delete yeni[ad];
  return yeni;
}

export function calistir(program: Program, dunya: DunyaTanimi, hedef: Hedef): Iz {
  const baslangic = baslangicDurumu(dunya);
  let durum = baslangic;
  const adimlar: Adim[] = [];
  const sayimlar: Record<string, BlokSayimi> = {};
  const yigin: string[] = [];
  const turlar: Record<string, number> = {};
  /** Son "ilerleme" (konum, dokunma ya da değişken değişimi) anındaki adım sayısı */
  let sonIlerleme = 0;
  const tanimlar = new Map<string, Blok[]>();
  for (const b of program) if (b.tur === 'tanim') tanimlar.set(b.ad, b.govde);
  let derinlik = 0;
  const sinir = dunya.tezgah?.adimSiniri ?? ADIM_SINIRI;
  /** Niceleyicinin bağlı değişkenleri (yalnız koşulun içinde geçerli; aynı adlı değişkeni örter) */
  const yerel = new Map<string, Deger>();

  const say = (id: string) => (sayimlar[id] ??= { calisma: 0, evet: 0, hayir: 0 });
  const kaydet = (a: Omit<Adim, 'durum' | 'yigin' | 'turlar'>) => {
    adimlar.push({ ...a, durum, yigin: [...yigin], turlar: { ...turlar } });
    if (adimlar.length >= sinir) {
      throw new Durdur({ tur: 'cokUzun', x: durum.x, y: durum.y, yon: durum.yon, blokId: a.blokId, deger: sinir });
    }
  };
  const dur = (tur: Hata['tur'], blokId: string, ek: Partial<Hata> = {}): never => {
    throw new Durdur({ tur, x: durum.x, y: durum.y, yon: durum.yon, blokId, ...ek });
  };

  const liste = (ad: string, blokId: string): { degerler: number[]; harf: boolean } => {
    const l = listeDegerleri(dunya, ad);
    if (!l) return dur('listeYok', blokId, { ad });
    return l;
  };

  const degerT = (i: Ifade, blokId: string): Deger => {
    switch (i.tur) {
      case 'sayi':
        return { v: i.deger, harf: false };
      case 'olcum':
        return { v: olcumDegeri(durum, i.olcum), harf: false };
      case 'degisken': {
        const y = yerel.get(i.ad);
        if (y) return y;
        const v = durum.degiskenler[i.ad];
        if (v === undefined) dur('tanimsiz', blokId, { ad: i.ad });
        return { v: v as number, harf: !!durum.harfDegiskenleri[i.ad] };
      }
      case 'uzunluk':
        return { v: liste(i.liste, blokId).degerler.length, harf: false };
      case 'sira': {
        const x = degerT(i.ifade, blokId);
        if (!x.harf) dur('siraSayi', blokId, { ad: ifadeMetni(i.ifade) });
        return { v: x.v, harf: false };
      }
      case 'harf': {
        const x = degerT(i.ifade, blokId);
        if (x.harf) dur('harfIslem', blokId, { ad: ifadeMetni(i.ifade) });
        if (!Number.isInteger(x.v) || x.v < 1 || x.v > HARF_SAYISI) dur('harfDisi', blokId, { deger: x.v });
        return { v: x.v, harf: true };
      }
      case 'islem': {
        const a = degerT(i.sol, blokId);
        const b = degerT(i.sag, blokId);
        if (a.harf || b.harf) dur('harfIslem', blokId, { ad: ifadeMetni(a.harf ? i.sol : i.sag) });
        switch (i.op) {
          case '+':
            return { v: yuvarla(a.v + b.v), harf: false };
          case '-':
            return { v: yuvarla(a.v - b.v), harf: false };
          case '×':
            return { v: yuvarla(a.v * b.v), harf: false };
          case '÷':
            if (b.v === 0) dur('bolmeSifir', blokId);
            return { v: yuvarla(a.v / b.v), harf: false };
          case 'mod':
          case 'kalan':
            if (b.v === 0) dur('bolmeSifir', blokId);
            return { v: ((a.v % b.v) + b.v) % b.v, harf: false };
        }
      }
    }
  };

  /** Sayı beklenen yerde (tekrar sayısı, döngü sınırı) değer */
  const deger = (i: Ifade, blokId: string): number => {
    const d = degerT(i, blokId);
    if (d.harf) dur('harfIslem', blokId, { ad: ifadeMetni(i) });
    return d.v;
  };

  const karsilastir = (k: Karsilastirma, blokId: string): { sonuc: boolean; degerler: [number, number]; metin: string } => {
    const A = degerT(k.sol, blokId);
    const B = degerT(k.sag, blokId);
    if (A.harf !== B.harf) dur('harfIslem', blokId, { ad: ifadeMetni(A.harf ? k.sol : k.sag) });
    const a = A.v;
    const b = B.v;
    const sonuc = k.op === '<' ? a < b : k.op === '>' ? a > b : k.op === '=' ? a === b : k.op === '≠' ? a !== b : k.op === '≤' ? a <= b : a >= b;
    return { sonuc, degerler: [a, b], metin: `${degerMetni(a, A.harf)} ${k.op} ${degerMetni(b, B.harf)}` };
  };

  const dy = (s: boolean) => (s ? 'doğru' : 'yanlış');

  /** Bileşik koşulun değeri ve neye bakıldığının kısa açıklaması */
  const bilesikBak = (k: Kosul, blokId: string): { sonuc: boolean; parca: string; tanik?: Tanik } => {
    if (typeof k === 'string') {
      const s = kosulDegeri(durum, k);
      return { sonuc: s, parca: `${KOSUL_ADI[k]} ${dy(s)}` };
    }
    switch (k.tur) {
      case 'karsilastir': {
        const r = karsilastir(k, blokId);
        return { sonuc: r.sonuc, parca: `${r.metin} ${dy(r.sonuc)}` };
      }
      case 'mantik': {
        const l = bilesikBak(k.sol, blokId);
        const ad = BAGLAC_YAZI[k.op][0];
        if (k.op === 've' && !l.sonuc) return { sonuc: false, parca: `${l.parca} (${ad}: sağa bakılmaz)`, tanik: l.tanik };
        if (k.op === 'veya' && l.sonuc) return { sonuc: true, parca: `${l.parca} (${ad}: sağa bakılmaz)`, tanik: l.tanik };
        const r = bilesikBak(k.sag, blokId);
        return { sonuc: r.sonuc, parca: `${l.parca}, ${r.parca}`, tanik: r.tanik ?? l.tanik };
      }
      case 'degil': {
        const i = bilesikBak(k.kosul, blokId);
        return { sonuc: !i.sonuc, parca: `${i.parca}; DEĞİL: ${dy(!i.sonuc)}`, tanik: i.tanik };
      }
      case 'niceleyici': {
        const l = liste(k.liste, blokId);
        const once = yerel.get(k.degisken);
        const ad = NICELIK_YAZI[k.nicelik][0];
        try {
          for (let s = 0; s < l.degerler.length; s++) {
            const d = { v: l.degerler[s], harf: l.harf };
            yerel.set(k.degisken, d);
            const ic = bilesikBak(k.kosul, blokId);
            const yer = `${k.degisken} = ${degerMetni(d.v, d.harf)} için ${ic.parca}`;
            if (k.nicelik === 'her' && !ic.sonuc) return { sonuc: false, parca: `${yer}: karşı örnek (${ad})`, tanik: { liste: k.liste, sira: s + 1, tur: 'karsi' } };
            if (k.nicelik === 'enAzBir' && ic.sonuc) return { sonuc: true, parca: `${yer}: örnek bulundu (${ad})`, tanik: { liste: k.liste, sira: s + 1, tur: 'ornek' } };
          }
        } finally {
          if (once) yerel.set(k.degisken, once);
          else yerel.delete(k.degisken);
        }
        return k.nicelik === 'her'
          ? { sonuc: true, parca: `${k.liste} listesinin ${l.degerler.length} elemanının hepsi sağlıyor (${ad})` }
          : { sonuc: false, parca: `${k.liste} listesinde sağlayan eleman yok (${ad})` };
      }
    }
  };

  const kosulBak = (k: Kosul, blokId: string): { sonuc: boolean; degerler?: [number, number]; aciklama?: string; tanik?: Tanik } => {
    if (karsilastirmaMi(k)) {
      const r = karsilastir(k, blokId);
      return { sonuc: r.sonuc, degerler: r.degerler };
    }
    if (typeof k === 'string') return { sonuc: kosulDegeri(durum, k) };
    const r = bilesikBak(k, blokId);
    return { sonuc: r.sonuc, aciklama: r.parca, tanik: r.tanik };
  };

  const eylem = (b: Blok & { tur: 'eylem' }) => {
    const once = durum;
    const { durum: yeni, hata } = eylemUygula(durum, b.eylem, b.id);
    durum = yeni;
    say(b.id).calisma += 1;
    const ilerledi =
      yeni.x !== once.x ||
      yeni.y !== once.y ||
      yeni.sepet !== once.sepet ||
      yeni.harcanan !== once.harcanan ||
      yeni.cizgiler.length !== once.cizgiler.length ||
      yeni.boyali.length !== once.boyali.length ||
      yeni.noktalar.length !== once.noktalar.length ||
      yeni.kupler.some((k, i) => k !== once.kupler[i]) ||
      yeni.bitkiler.some((k, i) => k.gubre !== once.bitkiler[i].gubre);
    if (ilerledi) sonIlerleme = adimlar.length;
    kaydet({ tur: 'eylem', blokId: b.id, eylem: b.eylem, hata: hata ?? undefined });
    if (hata) throw new Durdur(hata);
  };

  const dizi = (liste: Blok[]) => {
    for (const b of liste) blok(b);
  };

  const blok = (b: Blok) => {
    // Komut tanımı sırada çalışmaz
    if (b.tur === 'tanim') return;
    yigin.push(b.id);
    try {
      switch (b.tur) {
        case 'eylem':
          eylem(b);
          return;
        case 'ata': {
          const d = degerT(b.ifade, b.id);
          const eski = durum.degiskenler[b.degisken];
          const eskiHarf = !!durum.harfDegiskenleri[b.degisken];
          durum = { ...durum, degiskenler: { ...durum.degiskenler, [b.degisken]: d.v }, harfDegiskenleri: harfAyarla(durum.harfDegiskenleri, b.degisken, d.harf) };
          say(b.id).calisma += 1;
          if (eski !== d.v || eskiHarf !== d.harf) sonIlerleme = adimlar.length;
          kaydet({ tur: 'atama', blokId: b.id, degisken: b.degisken, deger: d.v, ...(d.harf ? { harf: true } : {}) });
          return;
        }
        case 'yaz': {
          const ds = b.ifadeler.map((i) => degerT(i, b.id));
          const oge: CiktiOgesi = { parcalar: ds.map((d) => degerMetni(d.v, d.harf)), harf: ds.length > 0 && ds.every((d) => d.harf), ...(b.etiket ? { etiket: b.etiket } : {}) };
          durum = { ...durum, cikti: [...durum.cikti, oge] };
          say(b.id).calisma += 1;
          sonIlerleme = adimlar.length;
          kaydet({ tur: 'yaz', blokId: b.id, cikti: ciktiOgesiMetni(oge) });
          return;
        }
        case 'cagir': {
          const govde = tanimlar.get(b.ad);
          if (!govde) dur('bilinmeyenKomut', b.id, { ad: b.ad });
          if (derinlik >= CAGRI_DERINLIGI) dur('derin', b.id, { ad: b.ad });
          say(b.id).calisma += 1;
          kaydet({ tur: 'cagri', blokId: b.id, komut: b.ad });
          derinlik += 1;
          try {
            dizi(govde as Blok[]);
          } finally {
            derinlik -= 1;
          }
          return;
        }
        case 'eger': {
          const { sonuc, degerler, aciklama, tanik } = kosulBak(b.kosul, b.id);
          const s = say(b.id);
          s.calisma += 1;
          if (sonuc) s.evet += 1;
          else s.hayir += 1;
          kaydet({ tur: 'kosul', blokId: b.id, kosul: b.kosul, sonuc, degerler, ...(aciklama ? { aciklama } : {}), ...(tanik ? { tanik } : {}) });
          if (sonuc) dizi(b.govde);
          else if (b.degilse) dizi(b.degilse);
          return;
        }
        case 'tekrarlaKez': {
          let kez = b.kez;
          if (b.kezIfade) {
            const v = deger(b.kezIfade, b.id);
            if (!Number.isInteger(v) || v < 0 || v > KEZ_IFADE_EN_COK) dur('gecersizSayi', b.id, { deger: v });
            kez = v;
          }
          for (let t = 1; t <= kez; t++) {
            turlar[b.id] = t;
            say(b.id).calisma += 1;
            kaydet({ tur: 'tur', blokId: b.id, turNo: t, toplamTur: kez });
            dizi(b.govde);
          }
          delete turlar[b.id];
          return;
        }
        case 'icin': {
          // HER i İÇİN bas ≤ i ≤ son (birer artarak) ya da HER h ∈ M İÇİN (listenin elemanları sırayla)
          let ogeler: Deger[];
          if (b.liste) {
            const l = liste(b.liste, b.id);
            ogeler = l.degerler.map((v) => ({ v, harf: l.harf }));
          } else {
            if (!b.bas || !b.son) return dur('gecersizSinir', b.id);
            const a = deger(b.bas, b.id);
            const s = deger(b.son, b.id);
            if (!Number.isInteger(a)) dur('gecersizSinir', b.id, { deger: a });
            if (!Number.isInteger(s)) dur('gecersizSinir', b.id, { deger: s });
            if (s - a + 1 > ICIN_EN_COK) dur('gecersizSinir', b.id, { deger: s - a + 1, alt: 'fazla' });
            ogeler = [];
            for (let x = a; x <= s; x++) ogeler.push({ v: x, harf: false });
          }
          for (let t = 1; t <= ogeler.length; t++) {
            const o = ogeler[t - 1];
            turlar[b.id] = t;
            durum = {
              ...durum,
              degiskenler: { ...durum.degiskenler, [b.degisken]: o.v },
              harfDegiskenleri: harfAyarla(durum.harfDegiskenleri, b.degisken, o.harf),
              okunan: b.liste ? { liste: b.liste, sira: t } : durum.okunan,
            };
            sonIlerleme = adimlar.length;
            say(b.id).calisma += 1;
            kaydet({ tur: 'tur', blokId: b.id, turNo: t, toplamTur: ogeler.length, degisken: b.degisken, deger: o.v, ...(o.harf ? { harf: true } : {}) });
            dizi(b.govde);
          }
          delete turlar[b.id];
          if (b.liste && durum.okunan?.liste === b.liste) durum = { ...durum, okunan: null };
          return;
        }
        case 'tekrarlaKadar': {
          // Koşullu döngü: her turdan önce koşula bakılır
          let t = 0;
          let durgun = 0;
          for (;;) {
            const { sonuc, degerler, aciklama, tanik } = kosulBak(b.kosul, b.id);
            const ek = { ...(aciklama ? { aciklama } : {}), ...(tanik ? { tanik } : {}) };
            if (sonuc) {
              say(b.id).evet += 1;
              kaydet({ tur: 'donguBitti', blokId: b.id, kosul: b.kosul, sonuc: true, degerler, ...ek });
              break;
            }
            t += 1;
            turlar[b.id] = t;
            const s = say(b.id);
            s.calisma += 1;
            s.hayir += 1;
            const bas = adimlar.length;
            kaydet({ tur: 'tur', blokId: b.id, turNo: t, kosul: b.kosul, sonuc: false, degerler, ...ek });
            dizi(b.govde);
            // Bu turda ilerleme olmadıysa (son ilerleme turun başından önceyse) durgun tur sayısı artar
            durgun = sonIlerleme > bas ? 0 : durgun + 1;
            if (durgun >= DURGUN_TUR_SINIRI) dur('sonsuz', b.id);
          }
          delete turlar[b.id];
          return;
        }
      }
    } finally {
      yigin.pop();
    }
  };

  let hata: Hata | null = null;
  try {
    dizi(program);
  } catch (e) {
    if (e instanceof Durdur) hata = e.hata;
    else throw e;
  }
  const eksikler = hata ? [] : hedefEksikleri(durum, hedef);
  return {
    baslangic,
    adimlar,
    sayimlar,
    sonuc: { basarili: !hata && eksikler.length === 0, hata, eksikler },
    son: durum,
  };
}

/** İzden sayısal özetler (başarı cümleleri ve soruların cevapları bunlardan hesaplanır). */
export function izOzeti(iz: Iz) {
  const eylemSayisi = (e: EylemTuru) => iz.adimlar.filter((a) => a.tur === 'eylem' && a.eylem === e && !a.hata).length;
  return {
    sulama: eylemSayisi('sula'),
    ileri: eylemSayisi('ileri'),
    toplama: eylemSayisi('topla'),
    gubre: eylemSayisi('gubreVer'),
    donus: eylemSayisi('sagaDon') + eylemSayisi('solaDon'),
    boya: eylemSayisi('boya') + eylemSayisi('ek'),
    kup: iz.son.kupler.reduce((a, b) => a + b, 0),
    nokta: iz.son.noktalar.length,
    /** Robotun çizdiği farklı birim çizgi sayısı */
    cizgi: iz.son.cizgiler.length,
    kalanSu: iz.son.depo,
    harcananSu: iz.son.harcanan,
    sepet: iz.son.sepet,
    degiskenler: iz.son.degiskenler,
    /** YAZDIR'ın yazdıkları (öğe yazımlarıyla) */
    cikti: iz.son.cikti.map(ciktiOgesiMetni),
  };
}
