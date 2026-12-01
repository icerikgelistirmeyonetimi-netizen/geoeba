/**
 * Araç yardım konularının ORTAK parçaları: kademe kümeleri, panel kademeleri (konunun `kademeler`i panelden türetilir),
 * kısayol okuma ve her nesnenin sağ tık menüsünde tekrar eden maddeler. Metinler Canvas.tsx'teki gerçek menüyle
 * (contextMenuItems) aynı adları kullanır; menü değişirse burası da değişmelidir.
 */
import type { ToolMode } from '@/types/workspace';
import { KADEME_KIMLIKLERI, aracGorunurMu } from '../../kademeDuzeyleri';
import { arac3BGorunurMu } from '../../kademeDuzeyleri3B';
import type { Tool3DTreeId } from '../../treeToolDefinitions3D';
import { TOOL_SHORTCUTS } from '../../toolShortcuts';
import type { YardimKademesi, YardimSagTik } from '../yardimTurleri';

/* ------------------------------------------------------------------ kademe kümeleri */

export const ILK: YardimKademesi[] = ['ilkokul'];
export const ORTA: YardimKademesi[] = ['ortaokul'];
export const LISE: YardimKademesi[] = ['lise'];
/** Ortaokul ve lise */
export const OL: YardimKademesi[] = ['ortaokul', 'lise'];
/** İlkokul ve ortaokul */
export const IO: YardimKademesi[] = ['ilkokul', 'ortaokul'];
/** İlkokul ve lise */
export const IL: YardimKademesi[] = ['ilkokul', 'lise'];

/** 2B aracın panelde bulunduğu kademeler (kademeDuzeyleri.aracGorunurMu); konunun `kademeler`i budur */
export const panelKademeleri = (arac: ToolMode): YardimKademesi[] => KADEME_KIMLIKLERI.filter((k) => aracGorunurMu(k, arac));

/** 3B satırın panelde bulunduğu kademeler (kademeDuzeyleri3B.arac3BGorunurMu) */
export const panel3BKademeleri = (id: Tool3DTreeId): YardimKademesi[] => KADEME_KIMLIKLERI.filter((k) => arac3BGorunurMu(k, id));

/** Aracın klavye kısayolu (toolShortcuts.ts ile aynı) */
export const kisayolu = (arac: ToolMode): string => TOOL_SHORTCUTS[arac];

/* ------------------------------------------------------------------ 2B araç grupları (panelde görünen adlar) */

export const GRUP = {
  temel: 'Temel Çizim Araçları',
  duzenleme: 'Düzenleme Araçları',
  olcme: 'Ölçme Araçları',
  cember: 'Çember Araçları',
  cokgen: 'Düzgün Çokgenler',
  cebir: 'Cebir & Fonksiyon',
  insa: 'İnşa Araçları',
  donusum: 'Dönüşüm Araçları',
  etkilesim: 'Etkileşim Araçları',
  medya: 'Kesir & Medya',
  tuval: 'Tuval Şeridi',
} as const;

/** 3B araç grupları ("3B" ön ekiyle: Keşfet listesinde 2B gruplarından ayrılsın) */
export const GRUP_3B = {
  temel: '3B Temel',
  cisimler: '3B Katı Cisimler',
  donusum: '3B Dönüşüm',
  olcme: '3B Ölçme ve İnceleme',
  ozellikler: '3B Cisim Özellikleri',
  gorunum: '3B Görünüm',
} as const;

/* ------------------------------------------------------------------ ortak sağ tık maddeleri (2B) */

/** Her nesnenin menüsünün başındaki ve sonundaki ortak maddeler (ortaokul, lise dili) */
export const ORTAK_MADDELER: readonly string[] = [
  'Taşı (V): Başka bir araç seçiliyken görünür; nesneyi seçer ve Seç ve Taşı aracına geçer.',
  'Kopyala: Nesneyi (nesne çoklu seçimin içindeyse bütün seçimi) panoya alır. Boş bir yere sağ tıklayıp «Yapıştır»ı seçince kopya oraya konur.',
  'Yapıştır: Panodaki nesneleri sağ tıkladığınız yere yapıştırır; pano boşsa soluk görünür.',
  'Sil: Nesneyi siler. Nesne çoklu seçimin içindeyse madde «Seçili N nesneyi sil» olur ve hepsini siler. Şeklin başka nesnelerin kullanmadığı noktaları da birlikte silinir.',
  'Yalnızca şekli sil (noktalar kalsın): Şekli siler, köşe ve uç noktalarını yerinde bırakır. Yalnız silme görünür bir noktayı da götürecekse çıkar.',
];

/** İlkokul dilinde ortak maddeler */
export const ORTAK_MADDELER_ILK: readonly string[] = [
  'Taşı (V): Başka bir araç seçiliyken görünür; şekli seçer ve Seç ve Taşı aracına geçer.',
  'Kopyala: Şeklin kopyasını alır. Boş bir yere sağ tıklayıp «Yapıştır»a dokununca kopya oraya konur.',
  'Sil: Şekli siler. Yanlış sildiysen Geri Al düğmesine bas.',
  'Yalnızca şekli sil (noktalar kalsın): Şekli siler, köşe noktaları yerinde kalır.',
];

/** İz maddeleri (izi tutulabilen nesneler: nokta, doğru parçası, doğru, ışın, çember, çokgen, yay, dilim, elips, fonksiyon) */
export const IZ_MADDELERI: readonly string[] = [
  'İzi Göster (İz Bırak): Nesne sürüklendikçe ya da canlandırıldıkça geçtiği yerlerde iz bırakır; iz açıkken madde «İzi Gizle (İz Açık)» olur.',
  'Bu Nesnenin İzini Temizle: Yalnız bu nesnenin bıraktığı izi siler (iz varsa görünür).',
  'Tüm İzleri Temizle: Tuvaldeki bütün izleri siler (iz varsa görünür).',
];

/** "Sürgüye bağla" alt menüsü: ilkokulda yoktur (Canvas.tsx: aracGorunurMu(kademe, 'slider')) */
export const surguyeBaglaMaddesi = (ozellikler: string): string =>
  `Sürgüye bağla ▸ ${ozellikler}: Seçtiğiniz ölçü için yeni bir sürgü açılır ve ölçüye bağlanır. Sürgüyü kaydırınca ölçü değişir; şekli sürükleyince sürgü de kayar.`;

/** Eşitlik çentiği alt menüsü (doğru parçası, tıklanan çokgen kenarı, yay, daire dilimi, açı) */
export const ESITLIK_MADDESI =
  'Eşitlik işareti ▸ Otomatik · Tek çizgi … Sekiz çizgi · İşaretsiz: Kenara (yaya ya da açıya) eşitlik çentiği koyar. «Otomatik»te eş uzunluklar kendiliğinden aynı çentiği alır; çizgi sayısı seçilince eş olanların hepsi birlikte işaretlenir.';

export const ESITLIK_MADDESI_ILK =
  'Eşitlik işareti: Eş kenarlara aynı sayıda küçük çizgi koyar. «Otomatik» eşit kenarları kendisi bulur, «İşaretsiz» çizgiyi kaldırır.';

/** Ölçü etiketinin kendi menüsü (alan, çevre, uzunluk, kenar, yarıçap, açı, eğim etiketine sağ tıklanınca) */
export const ETIKET_MADDELERI: readonly string[] = [
  'Etiketi düzenle…: Ölçü etiketine (uzunluk, kenar, alan, çevre, yarıçap, açı, eğim) sağ tıklayınca çıkar; etikette yazanı elle değiştirirsiniz.',
  'Hesaplanan yazıya dön: Elle yazılan etiketi yeniden hesaplanan ölçüye çevirir.',
  'Köklü gösterimi aç / kapat: İki ucu ızgara noktasında olan uzunluğu √13 br gibi köklü yazar.',
];

/** Boş alanın (tuvalin) sağ tık menüsü */
export const BOS_ALAN_MENUSU: YardimSagTik = {
  nesne: 'Tuvalde boş bir yer',
  maddeler: [
    'Yapıştır: Panoda kopyalanmış nesne varsa en üstte görünür; nesneleri tıkladığınız yere yapıştırır.',
    'Eksenleri Göster: Koordinat eksenlerini açar ya da kapatır.',
    'Izgarayı Göster ▸ Izgara yok · Kareli ızgara · Noktalı ızgara · İzometrik ızgara: Zeminin biçimini seçer.',
    'Izgaraya Sıçra: Açıkken yeni noktalar ve sürüklenen nesneler ızgara noktalarına oturur.',
    'Eş Uzunluk ve Açıları İşaretle: Eşit uzunluk, yay ve açılara otomatik eşitlik çentiği koyar ya da kaldırır.',
    'Ayrıntılı Görünüm / Sade Görünüm: Ölçüleri ve koordinatları gösterir ya da yalnız çizimi bırakır.',
    'Tüm İzleri Temizle: Bırakılan bütün izleri siler (iz yoksa soluk).',
    'Tüm Nesneleri Göster: Görünümü bütün nesneler ekrana sığacak biçimde yakınlaştırır.',
    'Ayarlar: Çalışma alanı ayarlarını (zemin, ızgara, yazı boyutları) açar.',
  ],
  kademeler: OL,
};

export const BOS_ALAN_MENUSU_ILK: YardimSagTik = {
  nesne: 'Tuvalde boş bir yer',
  maddeler: [
    'Yapıştır: Kopyaladığın şekli dokunduğun yere koyar.',
    'Izgarayı Göster: Zemini kareli, noktalı ya da izometrik yapar; «Izgara yok» zemini boşaltır.',
    'Izgaraya Sıçra: Açıkken noktalar karelerin köşelerine oturur.',
    'Eş Uzunluk ve Açıları İşaretle: Eşit kenarlara küçük çizgiler koyar.',
    'Ayrıntılı Görünüm / Sade Görünüm: Ölçüleri gösterir ya da yalnız çizimi bırakır.',
    'Tüm Nesneleri Göster: Bütün şekiller ekrana sığsın diye görünümü ayarlar.',
    'Ayarlar: Zemin ve yazı boyutu ayarlarını açar.',
  ],
  kademeler: ILK,
};

/**
 * Çokgenin (Çokgen, Kare, Dikdörtgen, Düzgün Çokgen ve alan modelinden eklenen dikdörtgen) sağ tık menüsü:
 * Canvas.tsx contextMenuItems 'polygon' dalı + eşitlik + sürgü + iz + ortak maddeler. `ad`: menünün sahibi ("Kare").
 */
export function cokgenSagTik(ad: string): YardimSagTik[] {
  return [
    {
      nesne: ad,
      kademeler: ILK,
      maddeler: [
        '… kenarını ölç: Dokunduğun kenarın uzunluğunu yazar; açıksa madde «… kenar uzunluğunu gizle» olur.',
        'Tüm kenarları ölç / Kenar uzunluklarını gizle: Bütün kenarların uzunluğunu yazar ya da kaldırır.',
        'Çevresini ölç: Şeklin çevre uzunluğunu yazar.',
        ESITLIK_MADDESI_ILK,
        ...ORTAK_MADDELER_ILK,
      ],
    },
    {
      nesne: `${ad} (tıklanan kenarıyla)`,
      kademeler: OL,
      maddeler: [
        '[AB] kenarını ölç (5 br) / [AB] kenar uzunluğunu gizle: Sağ tıkladığınız kenarın uzunluğunu yazar ya da gizler.',
        'Alanı böl (P – Q): Kenarlarda iki ya da daha çok nokta varsa alanı bu iki noktayı birleştiren kirişle iki çokgene böler.',
        'Tüm kenarları ölç / Kenar uzunluklarını gizle: Bütün kenar uzunluklarını yazar ya da kaldırır.',
        'Alanını ölç: Alanı yazar.',
        'Çevresini ölç: Çevre uzunluğunu yazar.',
        ESITLIK_MADDESI,
        surguyeBaglaMaddesi('AB kenar uzunluğu · B köşe açısı (∠ABC) · Kenar sayısı (yalnız düzgün çokgende)'),
        ...IZ_MADDELERI,
        ...ORTAK_MADDELER,
      ],
    },
    { nesne: 'Kenar, alan ya da çevre etiketi', kademeler: OL, maddeler: [...ETIKET_MADDELERI] },
  ];
}

/* ------------------------------------------------------------------ ortak bölüm metinleri */

/** Yanlış adımı geri almak (her kademede) */
export const GERI_AL_MADDESI = 'Yanlış bir adımı Ctrl+Z (Geri Al) ile geri alın, Ctrl+Y ile yineleyin; tuvalin sol üstündeki oklu düğmeler de aynı işi yapar.';
export const GERI_AL_MADDESI_ILK = 'Yanlış bir şey yaptıysan tuvalin sol üstündeki Geri Al düğmesine dokun.';

/** Esc ve Temizle: yarım kalan işlemi bırakmak */
export const TEMIZLE_MADDESI =
  'Noktaları seçmeye başladıktan sonra vazgeçerseniz alt çubuktaki «Temizle» düğmesine basın ya da Esc tuşuna basın; seçtiğiniz noktalar silinmez, yalnız işlem baştan başlar.';
