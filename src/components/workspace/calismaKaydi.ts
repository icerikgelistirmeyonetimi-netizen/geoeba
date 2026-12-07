import { CALISMA_TURU, CALISMA_UZANTISI, calismaDosyaAdi, calismaSayfasi, type CalismaBicimi } from '@/math/calismaDosyasi';
import { PAYLASIM_EN_UZUN, paylasimBaglantisi, paylasimVerisiOlustur } from '@/math/cizimPaylasimi';
import type { PaylasimIstegi } from './PaylasimModal';

/*
 * Çalışmayı dosyaya yazma: tarayıcı destekliyorsa (Chrome / Edge) işletim sisteminin "Farklı kaydet" penceresiyle yer
 * seçilir ve sonraki Kaydet aynı dosyaya yazar; desteklemiyorsa (Firefox, gömülü çerçeve) dosya indirilir.
 */

/** Dosya Sistemi Erişimi tutamacı (TypeScript'in DOM türlerinde showSaveFilePicker yok) */
export interface DosyaTutamaci {
  name: string;
  createWritable: () => Promise<{ write: (metin: string) => Promise<void>; close: () => Promise<void> }>;
}

type YerSecici = (secenek: { suggestedName: string; types: { description: string; accept: Record<string, string[]> }[] }) => Promise<DosyaTutamaci>;

export type CalismaIstegi = Omit<PaylasimIstegi, 'kademe'> & { kademe: PaylasimIstegi['kademe'] | null };

/** Dosyanın metni. Sayfa biçiminde çizim bağlantıya sığmıyorsa hata verir. */
export async function calismaMetni(istek: CalismaIstegi, bicim: CalismaBicimi, ad: string): Promise<string> {
  const proje = { ...istek.proje, timestamp: Date.now() };
  if (bicim === 'dosya' || !istek.kademe) return JSON.stringify(proje, null, 2);
  const baglanti = paylasimBaglantisi(istek.kademe, await paylasimVerisiOlustur({ ...istek, kademe: istek.kademe } as PaylasimIstegi));
  if (baglanti.length > PAYLASIM_EN_UZUN) throw new Error('Çizim bu biçim için çok büyük (çoğunlukla eklenen görseller yüzünden). “Çalışma dosyası”nı seçin.');
  return calismaSayfasi(calismaDosyaAdi(ad), proje, baglanti);
}

export async function dosyayaYaz(tutamac: DosyaTutamaci, metin: string): Promise<void> {
  const yazici = await tutamac.createWritable();
  await yazici.write(metin);
  await yazici.close();
}

function indir(dosyaAdi: string, metin: string, tur: string) {
  const url = URL.createObjectURL(new Blob([metin], { type: tur }));
  const a = document.createElement('a');
  a.href = url;
  a.download = dosyaAdi;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export interface KayitSonucu {
  /** Kaydedilen dosyanın adı (uzantılı) */
  dosyaAdi: string;
  /** Yer seçilerek kaydedildiyse tutamaç; indirildiyse null */
  tutamac: DosyaTutamaci | null;
}

/** Yer seçtirip kaydeder, olmuyorsa indirir. Kullanıcı yer seçmekten vazgeçerse null. */
export async function calismayiKaydet(metin: string, ad: string, bicim: CalismaBicimi): Promise<KayitSonucu | null> {
  const dosyaAdi = calismaDosyaAdi(ad) + CALISMA_UZANTISI[bicim];
  const yerSec = (window as unknown as { showSaveFilePicker?: YerSecici }).showSaveFilePicker;
  if (yerSec) {
    try {
      const tutamac = await yerSec.call(window, {
        suggestedName: dosyaAdi,
        types: [{ description: bicim === 'sayfa' ? 'Çizim sayfası' : 'GeoEBA çalışma dosyası', accept: { [CALISMA_TURU[bicim]]: [CALISMA_UZANTISI[bicim]] } }],
      });
      await dosyayaYaz(tutamac, metin);
      return { dosyaAdi: tutamac.name, tutamac };
    } catch (hata) {
      if ((hata as { name?: string })?.name === 'AbortError') return null;
      /* gömülü çerçevede pencere açılamaz: indirme yoluna düşülür */
    }
  }
  indir(dosyaAdi, metin, CALISMA_TURU[bicim]);
  return { dosyaAdi, tutamac: null };
}
