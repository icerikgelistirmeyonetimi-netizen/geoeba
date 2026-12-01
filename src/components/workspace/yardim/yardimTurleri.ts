/**
 * YARDIM SİSTEMİ VERİ SÖZLEŞMESİ (kullanıcı, Aralık 2026: "Yardım menüsünde Keşfet olmalı; araç seçilince sağ üst
 * köşede yardım simgesi belirmeli ve neler yapabileceği görsel desteklerle, tüm ayrıntılarıyla anlatılmalı; yazarak
 * 'polinom çizme' deyince ilgili yardımlar sunulmalı; her kademe yalnız kendi kapsamını görmeli").
 *
 * İçerik konu konu yazılır (konular/*.ts): her araç bir 'arac' konusu, her ortak beceri (paylaşma, kaydetme, fonksiyon
 * yazımı, polinom, yazarak komut…) bir 'kesfet' konusudur. Kademeye özgülük üç düzeydedir: konunun `kademeler`i,
 * bölümün / komutun / sağ tık açıklamasının `kademeler`i ve (araç konularında) aracın o kademenin panelinde olup
 * olmadığı (kademeDuzeyleri.aracGorunurMu). Görünmeyen hiçbir şey o kademede gösterilmez ve aramada çıkmaz.
 */
import type { ToolMode } from '@/types/workspace';
import type { KademeId } from '../kademeDuzeyleri';

/** Yardımın kademesi: ilkokul, ortaokul, lise ('tum' kademe seçiminde hepsi görünür) */
export type YardimKademesi = KademeId;

/**
 * Görsel destek: public/yardim/ altındaki ekran görüntüsü (webp). `cekim`, görüntüyü üretecek kişiye tarif: hangi
 * kademe oturumu, sahnede ne var, hangi araç seçili, hangi menü açık. Dosya henüz yoksa arayüz görseli çizmez.
 */
export interface YardimGorseli {
  /** public/yardim/ altındaki dosya adı, ör. 'nokta-polinom-sag-tik.webp' */
  dosya: string;
  /** Görselin altında yazan kısa açıklama (ekran okuyucu metni de budur) */
  aciklama: string;
  /** Çekim tarifi (görüntü üretimi için; arayüzde gösterilmez) */
  cekim: string;
  /** Yalnız bu kademelerde (verilmezse konunun kademelerinin hepsinde) */
  kademeler?: YardimKademesi[];
}

export interface YardimBolumu {
  baslik: string;
  /** Kısa paragraf */
  metin?: string;
  /** Sırasız maddeler */
  maddeler?: string[];
  /** Sıralı adımlar (1, 2, 3 …) */
  adimlar?: string[];
  gorsel?: YardimGorseli;
  /** Yalnız bu kademelerde görünür (verilmezse konunun kademelerinin hepsinde) */
  kademeler?: YardimKademesi[];
}

/** Yazarak (ya da sesle) verilebilecek komut örneği; motorun gerçekten anladığı cümle olmalı */
export interface YardimKomutu {
  ornek: string;
  aciklama?: string;
  kademeler?: YardimKademesi[];
}

/** Bir nesnenin sağ tık menüsündeki maddelerin açıklaması */
export interface YardimSagTik {
  /** Hangi nesneye sağ tıklanınca: "Nokta", "Seçili noktalar", "Fonksiyon grafiği" … */
  nesne: string;
  /** "Madde adı: ne yapar" biçiminde */
  maddeler: string[];
  kademeler?: YardimKademesi[];
}

export interface YardimKonusu {
  /** Tekil kimlik: araç konularında 'arac-<araç kimliği>', keşfet konularında 'kesfet-<ad>' */
  id: string;
  tur: 'arac' | 'kesfet';
  /** Araç konusunun aracı (araç yardım simgesi bu konuyu açar) */
  arac?: ToolMode;
  /** Keşfet'te gruplama başlığı: 'Başlarken', 'Paylaşma, kaydetme ve indirme', 'Fonksiyonlar ve polinomlar' … */
  kategori: string;
  baslik: string;
  /** Bir iki cümlelik özet (listede ve arama sonucunda görünür) */
  ozet: string;
  /** Konunun görüneceği kademeler */
  kademeler: YardimKademesi[];
  /** Arama sözcükleri ve eş anlamlılar: "polinom çiz", "noktalardan eğri", "regresyon" … */
  anahtarSozcukler: string[];
  bolumler: YardimBolumu[];
  komutlar?: YardimKomutu[];
  sagTik?: YardimSagTik[];
  /** Klavye kısayolu (araçlarda toolShortcuts.ts ile aynı) */
  kisayol?: string;
  /** İlgili konuların kimlikleri */
  ilgili?: string[];
}
