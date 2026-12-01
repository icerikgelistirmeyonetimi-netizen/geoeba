/**
 * 3B ada ekranı ile uygulamanın müfredat verisi arasındaki eşlemeler.
 * Blender'dan üretilen sahne verisinde Hazırlık sınıfı 'hazirlik' kimliğiyle,
 * müfredatta ise gradeNumber 0 ile tutulur.
 */
import type { GradeId, LevelId } from '@/types/curriculum';

export type AdaSayfasiKimligi = 'ana-sayfa' | LevelId;

export interface KademeAdasi {
  id: LevelId;
  ad: string;
  baslik: string;
  aralik: string;
  renk: string;
}

export const KADEME_ADALARI: readonly KademeAdasi[] = [
  { id: 'ilkokul', ad: 'İlkokul', baslik: 'İlkokul Adası', aralik: '1–4. sınıf', renk: '#d9805f' },
  { id: 'ortaokul', ad: 'Ortaokul', baslik: 'Ortaokul Adası', aralik: '5–8. sınıf', renk: '#2a9d94' },
  { id: 'lise', ad: 'Lise', baslik: 'Lise Adası', aralik: 'Hazırlık – 12. sınıf', renk: '#7f88c4' },
];

/**
 * Ana sayfadaki Dinamik Matematik adası (eski adı Matematik Atölyesi): dinamik matematik
 * uygulamalarının (Serbest Çizim Stüdyosu, Veri ve Grafik, Olasılık, Algoritma) açıldığı 3B
 * sınıfı açar. TEGM geri bildirimi (Kasım 2026): "Atölye" adı, uygulamanın dinamik geometri ve
 * matematik yazılımı olduğunu ilk bakışta göstermiyordu. Kimlik ('atolye') ve sabit adı değişmedi.
 * `aciklama` ana sayfa kartının alt satırıdır ("Dinamik Matematik / Geometri ve cebir yazılımı");
 * "Dinamik geometri ve cebir yazılımı" 290 px'lik kartta iki satıra kırıldığı için kısa tutuldu.
 * `tabela`, adanın önündeki 3B tabelanın yazısıdır; sahneyi üreten scripts/adalar/web_aktar.py
 * aynı yazıyı modele işler ve ana-sayfa.json'a yazar (adaVerisi.test.ts ikisini karşılaştırır).
 */
export const ATOLYE = {
  id: 'atolye',
  ad: 'Dinamik Matematik',
  aciklama: 'Geometri ve cebir yazılımı',
  renk: '#c99a52',
  tabela: 'DİNAMİK MATEMATİK',
} as const;

/** Kademe adasındaki sınıf binalarının rıhtımdaki sırası. */
export const ADA_SINIFLARI: Record<LevelId, readonly GradeId[]> = {
  ilkokul: [1, 2, 3, 4],
  ortaokul: [5, 6, 7, 8],
  lise: [0, 9, 10, 11, 12],
};

export function kademeAdasi(id: string | null | undefined): KademeAdasi | null {
  return KADEME_ADALARI.find((k) => k.id === id) ?? null;
}

/** Sahne verisindeki sınıf kimliğini ('hazirlik', 5, '5') müfredattaki GradeId'ye çevirir. */
export function sinifNumarasi(sahneKimligi: string | number): GradeId | null {
  if (sahneKimligi === 'hazirlik') return 0;
  const n = typeof sahneKimligi === 'number' ? sahneKimligi : Number(sahneKimligi);
  return Number.isInteger(n) && n >= 0 && n <= 12 ? (n as GradeId) : null;
}

/** Müfredattaki GradeId'yi sahne verisindeki kimliğe çevirir (0 → 'hazirlik'). */
export function sahneSinifKimligi(sinif: GradeId): string | number {
  return sinif === 0 ? 'hazirlik' : sinif;
}

export function sinifAdi(sinif: GradeId): string {
  return sinif === 0 ? 'Hazırlık' : `${sinif}. Sınıf`;
}

/**
 * Sınıf panelindeki tema sayısı: "6 tema". TYMM'de (2024) sınıfın büyük bölümleri "tema"dır; alan uzmanları
 * (7, 9 ve 10. sınıf, 2. tur) görünen ve okunan "ünite" sözcüğünün "tema" olmasını istedi.
 */
export const temaSayisiMetni = (n: number): string => `${n} tema`;

/**
 * Tema satırının alt yazısı: "4 öğrenme çıktısı". Uzmanlar "konu" ifadesinin "çıktı" olmasını (10. sınıf) ve ders
 * saatinin öğrenciye gösterilmemesini (7. sınıf) istedi. Sayı temadaki İÇERİK sayısıdır (konuların içerik
 * sayfalarının toplamı; bir konunun birden çok içeriği olabilir), çerçeve/konu sayısı değil — açılan listedeki
 * "N içerik" rozetleriyle tutarlı olsun diye. İçerik listesi henüz yüklenmediyse (`icerikSayisi` yok) konu sayısı
 * yazılır.
 */
export function temaBilgisi(tema: { topics: readonly unknown[]; outcomeCount?: number }, icerikSayisi?: number): string {
  const n = icerikSayisi ?? tema.outcomeCount ?? tema.topics.length;
  return `${n} öğrenme çıktısı`;
}

const KUCUK_KALAN_BAGLACLAR = new Set(['ve', 'ile', 'veya', 'ya', 'da', 'de']);

/**
 * Müfredatta büyük harfle yazılmış ünite adlarını ("SAYILAR VE NİCELİKLER (1)") Türkçe
 * başlık düzenine çevirir ("Sayılar ve Nicelikler (1)"). Başındaki "MAT.x.y" kodu atılır.
 */
export function uniteAdi(hamAd: string): string {
  const temiz = hamAd.replace(/^MAT\.[\d.]+\s*[-–:]?\s*/i, '').trim();
  return temiz
    .toLocaleLowerCase('tr')
    .split(/(\s+)/)
    .map((parca, i) => {
      if (/^\s+$/.test(parca) || (i > 0 && KUCUK_KALAN_BAGLACLAR.has(parca))) return parca;
      const ilkHarf = parca.search(/\p{L}/u);
      if (ilkHarf < 0) return parca;
      return parca.slice(0, ilkHarf) + parca.charAt(ilkHarf).toLocaleUpperCase('tr') + parca.slice(ilkHarf + 1);
    })
    .join('');
}
