/**
 * Ham DEFLATE (RFC 1951, "deflate-raw") açıcı: paylaşım bağlantısının verisi tarayıcıdan bağımsız açılsın diye.
 *
 * Bağlantı CompressionStream('deflate-raw') ile sıkıştırılır; ama 'deflate-raw' Chrome 103, Safari 16.4 ve Firefox
 * 113'ten önce yoktur (akıllı tahtaların eski Chromium'u gibi). Orada DecompressionStream ya hiç yoktur ya da bu biçimi
 * tanımaz ve paylaşılan çizim açılmazdı. Bu açıcı her tarayıcıda aynı sonucu verir: kanonik Huffman çözümü, saklı (0),
 * sabit (1) ve dinamik (2) bloklar. Bozuk veride Error atar; `sinir` açılan veri boyutunun üst sınırıdır (sıkıştırma
 * bombasına karşı).
 */

const UZUNLUK_TABANI = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const UZUNLUK_EKI = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const UZAKLIK_TABANI = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const UZAKLIK_EKI = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
/** Kod uzunluğu alfabesinin sırası (RFC 1951, 3.2.7) */
const KOD_SIRASI = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

interface Huffman {
  /** Her uzunlukta kaç kod var */
  sayilar: Uint16Array;
  /** Uzunluk, sonra değer sırasıyla simgeler */
  simgeler: Uint16Array;
}

function huffmanKur(uzunluklar: ArrayLike<number>, n: number): Huffman {
  const sayilar = new Uint16Array(16);
  for (let i = 0; i < n; i++) sayilar[uzunluklar[i]]++;
  sayilar[0] = 0;
  const kaydir = new Uint16Array(16);
  for (let i = 1; i < 16; i++) kaydir[i] = kaydir[i - 1] + sayilar[i - 1];
  const simgeler = new Uint16Array(n);
  for (let i = 0; i < n; i++) if (uzunluklar[i]) simgeler[kaydir[uzunluklar[i]]++] = i;
  return { sayilar, simgeler };
}

class BitOkuyucu {
  konum = 0;
  private tampon = 0;
  private adet = 0;
  constructor(readonly veri: Uint8Array) {}

  bitler(n: number): number {
    while (this.adet < n) {
      if (this.konum >= this.veri.length) throw new Error('Sıkıştırılmış veri erken bitti');
      this.tampon |= this.veri[this.konum++] << this.adet;
      this.adet += 8;
    }
    const deger = this.tampon & ((1 << n) - 1);
    this.tampon >>>= n;
    this.adet -= n;
    return deger;
  }

  /** Saklı blok bayt sınırından başlar: yarım kalan baytın bitleri atılır (en çok 7 bit tamponda kalır) */
  baytaHizala(): void {
    this.tampon = 0;
    this.adet = 0;
  }

  simge(h: Huffman): number {
    let kod = 0;
    let ilk = 0;
    let sira = 0;
    for (let uzunluk = 1; uzunluk < 16; uzunluk++) {
      kod |= this.bitler(1);
      const sayi = h.sayilar[uzunluk];
      if (kod - sayi < ilk) return h.simgeler[sira + (kod - ilk)];
      sira += sayi;
      ilk = (ilk + sayi) << 1;
      kod <<= 1;
    }
    throw new Error('Sıkıştırılmış veride geçersiz Huffman kodu');
  }
}

let sabitTablolar: { harf: Huffman; uzaklik: Huffman } | null = null;
function sabitler() {
  if (sabitTablolar) return sabitTablolar;
  const u = new Uint8Array(288);
  u.fill(8, 0, 144);
  u.fill(9, 144, 256);
  u.fill(7, 256, 280);
  u.fill(8, 280, 288);
  sabitTablolar = { harf: huffmanKur(u, 288), uzaklik: huffmanKur(new Uint8Array(30).fill(5), 30) };
  return sabitTablolar;
}

export function deflateRawAc(veri: Uint8Array, sinir = Infinity): Uint8Array {
  const r = new BitOkuyucu(veri);
  let cikti = new Uint8Array(Math.max(1024, veri.length * 4));
  let n = 0;
  const yerAc = (gereken: number) => {
    if (n + gereken > sinir) throw new Error('Açılan veri sınırı aştı');
    if (n + gereken <= cikti.length) return;
    let yeni = cikti.length * 2;
    while (yeni < n + gereken) yeni *= 2;
    const buyuk = new Uint8Array(yeni);
    buyuk.set(cikti.subarray(0, n));
    cikti = buyuk;
  };

  const bloklar = (harf: Huffman, uzaklik: Huffman) => {
    for (;;) {
      let s = r.simge(harf);
      if (s < 256) {
        yerAc(1);
        cikti[n++] = s;
      } else if (s === 256) {
        return;
      } else {
        s -= 257;
        if (s >= 29) throw new Error('Sıkıştırılmış veride geçersiz uzunluk');
        const uzunluk = UZUNLUK_TABANI[s] + r.bitler(UZUNLUK_EKI[s]);
        const u = r.simge(uzaklik);
        if (u >= 30) throw new Error('Sıkıştırılmış veride geçersiz uzaklık');
        const geri = UZAKLIK_TABANI[u] + r.bitler(UZAKLIK_EKI[u]);
        if (geri > n) throw new Error('Sıkıştırılmış veri geriye fazla uzanıyor');
        yerAc(uzunluk);
        for (let k = 0; k < uzunluk; k++, n++) cikti[n] = cikti[n - geri];
      }
    }
  };

  let son = 0;
  do {
    son = r.bitler(1);
    const tur = r.bitler(2);
    if (tur === 0) {
      r.baytaHizala();
      if (r.konum + 4 > veri.length) throw new Error('Sıkıştırılmış veri erken bitti');
      const uzunluk = veri[r.konum] | (veri[r.konum + 1] << 8);
      const tumleyen = veri[r.konum + 2] | (veri[r.konum + 3] << 8);
      r.konum += 4;
      if ((uzunluk ^ 0xffff) !== tumleyen) throw new Error('Sıkıştırılmış verinin saklı bloğu bozuk');
      if (r.konum + uzunluk > veri.length) throw new Error('Sıkıştırılmış veri erken bitti');
      yerAc(uzunluk);
      cikti.set(veri.subarray(r.konum, r.konum + uzunluk), n);
      n += uzunluk;
      r.konum += uzunluk;
    } else if (tur === 1) {
      const { harf, uzaklik } = sabitler();
      bloklar(harf, uzaklik);
    } else if (tur === 2) {
      const harfSayisi = r.bitler(5) + 257;
      const uzaklikSayisi = r.bitler(5) + 1;
      const kodSayisi = r.bitler(4) + 4;
      if (harfSayisi > 286 || uzaklikSayisi > 30) throw new Error('Sıkıştırılmış verinin dinamik bloğu bozuk');
      const kodUzunluklari = new Uint8Array(19);
      for (let i = 0; i < kodSayisi; i++) kodUzunluklari[KOD_SIRASI[i]] = r.bitler(3);
      const kodlar = huffmanKur(kodUzunluklari, 19);
      const hepsi = new Uint8Array(harfSayisi + uzaklikSayisi);
      for (let i = 0; i < hepsi.length;) {
        const s = r.simge(kodlar);
        if (s < 16) {
          hepsi[i++] = s;
          continue;
        }
        let deger = 0;
        let tekrar: number;
        if (s === 16) {
          if (i === 0) throw new Error('Sıkıştırılmış verinin dinamik bloğu bozuk');
          deger = hepsi[i - 1];
          tekrar = 3 + r.bitler(2);
        } else if (s === 17) tekrar = 3 + r.bitler(3);
        else tekrar = 11 + r.bitler(7);
        if (i + tekrar > hepsi.length) throw new Error('Sıkıştırılmış verinin dinamik bloğu bozuk');
        hepsi.fill(deger, i, i + tekrar);
        i += tekrar;
      }
      if (hepsi[256] === 0) throw new Error('Sıkıştırılmış verinin dinamik bloğunda blok sonu kodu yok');
      bloklar(huffmanKur(hepsi.subarray(0, harfSayisi), harfSayisi), huffmanKur(hepsi.subarray(harfSayisi), uzaklikSayisi));
    } else {
      throw new Error('Sıkıştırılmış veride geçersiz blok türü');
    }
  } while (!son);
  return cikti.slice(0, n);
}
