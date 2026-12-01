/**
 * 3B stüdyo araç yardımı: 3B panelin (treeToolDefinitions3D.TREE_TOOL_GROUPS_3D) her satırı için bir konu. Kimlik
 * 'arac-3b-<satır kimliği>' biçimindedir (2B'deki 'arac-delete' ile 3B 'Sil' çakışmasın); `arac` alanı yoktur, çünkü
 * sözleşmedeki `arac` 2B araç kipidir (ToolMode) ve araç yardım düğmesi 2B tuvaldedir. Kademeler 3B panelin süzgecinden
 * (kademeDuzeyleri3B.arac3BGorunurMu) türetilir.
 *
 * Kaynaklar: Toolbar3D.tsx (panel, Bağlamlar kartları, Nesneler listesi), Canvas3D.tsx (araç kipleri, şeritler, sağ tık
 * menüleri, kısayollar), canvas3dDonusum.ts, ilkokul3B.ts, kademeDuzeyleri3B.ts, math/donusum3d.ts, math/donelCisim.ts,
 * math/cisimBaglari.ts, math/yapisma3d.ts. 2B'deki harf kısayolları 3B'de kapalıdır; bu konular `kisayol` taşımaz.
 */
import type { Tool3DTreeId } from '../../treeToolDefinitions3D';
import type { YardimBolumu, YardimGorseli, YardimKonusu, YardimSagTik } from '../yardimTurleri';
import { GRUP_3B, ILK, LISE, OL, ORTA, panel3BKademeleri } from './aracOrtak';

/* ------------------------------------------------------------------ ortak parçalar */

/** 3B konusunun kimliği */
export const arac3BKonuKimligi = (id: Tool3DTreeId): string => `arac-3b-${id}`;

/** Cisme sağ tık (ilkokul): ölçme ve sürgü maddeleri yoktur */
const CISIM_MENUSU_ILK: YardimSagTik = {
  nesne: 'Cisim',
  kademeler: ILK,
  maddeler: [
    'Taşı: Başka bir araç seçiliyken görünür; Taşı aracına geçer.',
    'Yüzeyi Seç (…): Yüzey seçme kipine geçer ve dokunduğun yüzü seçer.',
    'Noktayı Sil (Bağlı Yüzeylerle): Bir köşeye sağ tıkladıysan görünür; köşeyi ve ona bağlı yüzleri siler.',
    'Yüzeyi Sil (…): Dokunduğun yüzü siler.',
    'Cismi Sil: Cismi siler.',
  ],
};

/** Cisme sağ tık (ortaokul, lise) */
const CISIM_MENUSU: YardimSagTik = {
  nesne: 'Cisim',
  kademeler: OL,
  maddeler: [
    'Taşı: Başka bir araç seçiliyken görünür; Taşı aracına geçer.',
    'Ölçme ▸ Hacmini ölç · Yüzey alanını ölç: Hacmi ya da yüzey alanını sağ alttaki bilgi kutusunda gösterir; açıksa madde «Hacim ölçümünü gizle» / «Yüzey alanı ölçümünü gizle» olur.',
    'Açınımı sürgüye bağla: Açınım oranı için bir sürgü (t, 0 kapalı – 1 açık) açar ve bağlar; bağlıysa «Açınım t sürgüsüne bağlı» yazar (küre dışındaki cisimlerde).',
    'Ölçüyü sürgüye bağla ▸ …: Cismin ölçülerinden birini (kenar, genişlik, derinlik, yükseklik, yarıçap …) yeni bir sürgüye bağlar; bağlı ölçüler işaretli ve sürgü adıyla görünür.',
    'Yüzeyi Seç (Ön Yüz …): Yüzey seçme kipine geçer ve tıkladığınız yüzü seçer.',
    'Noktayı Sil (Bağlı Yüzeylerle): Bir köşe noktasına sağ tıklandıysa görünür; köşeyi ve ona bağlı yüzleri siler.',
    'Yüzeyi Sil (Ön Yüz …): Tıkladığınız yüzü siler.',
    'Cismi Sil: Cismi siler.',
  ],
};

/** Boş alana sağ tık («3B Görünüm ve Yakalama») */
const BOS_ALAN_3B_ILK: YardimSagTik = {
  nesne: 'Sahnede boş bir yer',
  kademeler: ILK,
  maddeler: [
    'Zemini Göster (Izgara): Kareli zemini açar ya da kapatır.',
    'Mıknatıs (Yakalama): Cisimlerin yan yana ve üst üste düzgün oturmasını açar ya da kapatır.',
    'Düzlem Çizgilerine Yakala (Izgara Snap) · Nesneye Yakala (Nesne Snap): Mıknatısın zemine ve cisimlere yapışmasını ayrı ayrı açar.',
    'Görünüm Ayarları ▸ …: Yüzleri, ayrıtları ve köşeleri gösterir ya da gizler; sahneye izometrik, önden, üstten ya da sağdan bakar.',
    'Görünümü Sıfırla: Bakış açısını ve büyüklüğü ilk hâline döndürür.',
    'Ayarlar: Ayarlar penceresini açar.',
  ],
};
const BOS_ALAN_3B: YardimSagTik = {
  nesne: 'Sahnede boş bir yer',
  kademeler: OL,
  maddeler: [
    'Zemini Göster (Izgara): Zemin ızgarasını açar ya da kapatır.',
    'Eksenleri Göster: x, y, z eksenlerini açar ya da kapatır.',
    'Mıknatıs (Yakalama): Taşınan cismin yanındaki ve altındaki cisme oturmasını açar ya da kapatır.',
    'Düzlem Çizgilerine Yakala (Izgara Snap) · Nesneye Yakala (Nesne Snap): Mıknatısın ızgaraya ve cisimlere yapışmasını ayrı ayrı açar; birini işaretlemek Mıknatısı da açar.',
    'Görünüm Ayarları ▸ Yüzleri Göster · Ayrıtları Göster · Köşeleri Göster · İzometrik Görünüm · Önden Görünüm · Üstten Görünüm · Sağdan Görünüm: Sahne katmanlarını açar / kapatır ya da hazır kamera açısına geçer.',
    'Görünümü Sıfırla: Bakış açısını, yakınlığı (%100) ve kaydırmayı sıfırlar; ızgara ve eksen seçimi korunur.',
    'Ayarlar: Ayarlar penceresini Düzlem sayfasında açar.',
  ],
};

/** Fare ve dokunmatik ile görünüm (her araçta) */
const FARE_MADDELERI_ILK = [
  'Fare tekerleğiyle yakınlaştır ve uzaklaştır; sağ alttaki artı ve eksi düğmeleri de aynı işi yapar.',
  'Sağ tuşla sürüklersen sahne kayar.',
  'Sol üstteki küpün bir yüzüne dokunursan sahneye o yönden bakarsın; küpü sürüklersen sahne döner.',
];
const FARE_MADDELERI = [
  'Orta tuşla sürüklemek sahneyi döndürür, Shift + orta tuş kaydırır; sağ tuşla ya da Alt + sol tuşla sürüklemek de kaydırır.',
  'Tekerlek yakınlaştırır ve uzaklaştırır; sağ alttaki «Yakınlaştır» ve «Uzaklaştır» düğmeleri de vardır. Sol alttaki «Ölçek %…» yakınlığı gösterir.',
  'Sol üstteki görünüm küpünün bir yüzüne (ön, sağ, üst …) tıklamak o görünüme geçer; küpü sürüklemek sahneyi döndürür.',
  'Dokunmatik ekranda tek parmak sol tuş gibidir; iki parmak kaydırır ve sıkıştırarak yakınlaştırır.',
];

/** Seçim kipi (Nesne / Yüzey / Nokta) anlatımı */
const SECIM_KIPI_MADDESI =
  'Sol üstteki seçim kipleri: «Nesne» cismin tamamını, «Yüzey» tıklanan yüzü, «Nokta» tıklanan köşeyi seçer. Yüzey ya da Nokta kipinde Taşı, Cismi Döndür ve Büyüt ve Küçült yalnız o yüze ya da köşeye uygulanır ve cismin biçimi değişir; «Nesne»ye dönmek yüz ve köşe seçimini bırakır.';

/** Cisim oluşturma yöntemi (Katı Cisimler grubunun üstündeki iki düğme) */
const OLUSTURMA_YONTEMI_ILK = [
  'Grubun üstündeki «Tıkla Ekle» seçiliyse sahnede bir yere dokun: Cisim oraya konur. Dokunmadan önce cismin soluk bir önizlemesi imleci izler.',
  '«Zeminde Çiz» seçiliyse zemine bas ve sürükle: Sürükledikçe cisim büyür, bırakınca konur. Büyüklük tam sayı olarak yazılır (ör. «4 br»).',
  'Cisim konunca Taşı aracına dönülür ve yeni cisim seçili kalır.',
];
const OLUSTURMA_YONTEMI = [
  '«Katı Cisimler» grubunun üstünde ekleme yöntemi seçilir: «Tıkla Ekle» (düzlemde tıkladığınız konuma eklenir) ya da «Zeminde Çiz» (tabanı zeminde sürükleyerek çizilir). Satırların yanındaki «Ekle» / «Çiz» etiketi seçili yöntemi gösterir.',
  'Tıkla Ekle: cismin yarı saydam önizlemesi imleci izler; tıkladığınız yere konur. Mıknatıs açıksa önizleme ızgaraya ve yakındaki cisimlere oturur, bir cismin üstüne de konabilir (Alt basılıyken serbest).',
  'Zeminde Çiz: zemine basıp sürükleyin; kesikli bir çember ve «≈ 3,5 br» gibi bir büyüklük yazısı görünür (2 ile 8 br arası). Tabanın merkezi bastığınız yerdedir; yalnızca tıklarsanız büyüklük 2 br olur.',
  'Ekleme sırasında üstte «Cisim oluştur» çubuğu ve «İptal» düğmesi görünür; Esc de vazgeçer. Aynı satıra yeniden tıklamak da ekleme kipinden çıkar. Cisim konunca Taşı aracına dönülür ve yeni cisim seçili kalır.',
];

/** Bağlamlar sekmesi: seçili cismin kartları */
const BAGLAMLAR_ILK = [
  'Cismi seçip sol paneldeki «Bağlamlar» sekmesini aç: «Cismin Özellikleri» kartında yüz, köşe ve ayrıt sayısı ile yüzlerin biçimi yazar.',
  '«Boyutlar» kartındaki sayı kutularına ve kaydırma çubuklarına dokunarak cismin boyutlarını değiştir.',
  '«Renk ve Görünüm» kartından cismin rengini ve saydamlığını seç.',
  'Cisim seçiliyken sağ altta da özellikleri yazar (ör. «6 yüz (6 kare) · 8 köşe · 12 ayrıt»).',
];
const BAGLAMLAR = [
  'Bağlamlar sekmesi (cisim seçiliyken): «Canlı Ölçümler» kartı hacmi (V = … br³) ve yüzey alanını (A = … birimkare) yazar; çok yüzlülerde köşe, ayrıt ve yüz sayısıyla Euler bağıntısını («K - E + Y = 2») gösterir.',
  '«Boyutlar» kartında her ölçünün sayı kutusu (2,5 gibi ondalık yazılır; Enter uygular, Esc vazgeçer), birimi (br) ve kaydırma çubuğu vardır.',
  '«Konum» kartı tabanın merkezinin X, Y, Z koordinatlarını; «Cismi Döndür» kartı x, y, z eksenleri etrafındaki dönme açılarını (−180° ile 180°, 5° adım, «Sıfırla») değiştirir.',
  '«Renk ve Görünüm» kartında dokuz renk ve «Saydamlık» (%10–%100) seçilir.',
  'Nesneler sekmesinde cisimler listelenir: göz düğmesi gizler / gösterir, ada çift tıklayınca ad değişir, çöp kutusu siler.',
];

/** Açınım anlatımı (küp, prizmalar, piramit, silindir, koni) */
function acinimBolumleri(ilkokulVar: boolean): YardimBolumu[] {
  const bolumler: YardimBolumu[] = [];
  if (ilkokulVar) {
    bolumler.push({
      baslik: 'Açınımı',
      kademeler: ILK,
      maddeler: [
        'Cisim seçiliyken sahnenin üstünde açınım çubuğu görünür: Oynat düğmesine basınca cisim yavaşça açılır ve açınımı görünür.',
        '«Açınım oranı» çubuğunu sürükleyerek cismi adım adım aç ya da kapat; «Kapalı» ve «Tam açık» düğmeleri doğrudan başa ve sona götürür.',
      ],
    });
  }
  bolumler.push({
    baslik: 'Açınımı',
    kademeler: OL,
    maddeler: [
      'Cisim seçiliyken üstte «… açınımı» çubuğu görünür: «Açılışı oynat» 2,6 saniyede tam açar (tam açıkken «Kapanışı oynat»), «Açınım oranı» kaydırıcısı (%0–%100), «Kapalı», «Tam açık» ve «Sürgüye bağla» düğmeleri vardır; geniş ekranda «%10 aç» / «%10 kapat» da görünür.',
      'Bağlamlar’daki «Açınım» kartında aynı kaydırıcı ile «Kapalı», «Yarı Açık», «Tam Açık» ve «Açınımı sürgüye bağla» bulunur.',
      'Açınımı sürgüye bağlayınca bir sürgü (t: 0 kapalı, 1 açık) açılır; sürgüyü oynatarak açılmayı canlandırabilirsiniz.',
    ],
  });
  return bolumler;
}

/** Çekim tarifi kısaltması */
const g = (dosya: string, aciklama: string, cekim: string, kademeler?: YardimGorseli['kademeler']): YardimGorseli => ({
  dosya,
  aciklama,
  cekim,
  ...(kademeler ? { kademeler } : {}),
});

/* ------------------------------------------------------------------ katı cisim konusu üretici */

interface CisimTanimi {
  id: Tool3DTreeId;
  ad: string;
  ozet: string;
  anahtar: string[];
  /** Tıkla Ekle ile gelen varsayılan boyut */
  varsayilan: string;
  /** Zeminde Çiz ile boyut kuralı */
  cizim: string;
  /** Boyutlar kartı (ortaokul, lise) */
  boyutlar: string[];
  /** Boyutlar kartı (ilkokul) */
  boyutlarIlk?: string[];
  /** İlkokul özellik satırı */
  ozellikIlk?: string;
  /** Yüz adları ve karşılıklı yüzler gibi ek bilgiler */
  bilgiler: string[];
  /** Ölçüyü sürgüye bağla alt menüsündeki ölçüler */
  surguOlculeri: string;
  acinim: boolean;
  gorsel: YardimGorseli;
  gorselIlk?: YardimGorseli;
  ek?: YardimBolumu[];
}

function cisimKonusu(t: CisimTanimi): YardimKonusu {
  const kademeler = panel3BKademeleri(t.id);
  const ilkokulVar = kademeler.includes('ilkokul');
  const bolumler: YardimBolumu[] = [];
  if (ilkokulVar) {
    bolumler.push({
      baslik: 'Nasıl eklenir',
      kademeler: ILK,
      adimlar: [
        `Sol paneldeki «Geometrik Cisimler» grubundan ${t.ad}’e dokun.`,
        ...OLUSTURMA_YONTEMI_ILK,
      ],
      ...(t.gorselIlk ? { gorsel: t.gorselIlk } : {}),
    });
    bolumler.push({
      baslik: 'Özellikleri ve boyutları',
      kademeler: ILK,
      maddeler: [...(t.ozellikIlk ? [t.ozellikIlk] : []), ...BAGLAMLAR_ILK, ...(t.boyutlarIlk ?? [])],
    });
  }
  bolumler.push({
    baslik: 'Nasıl eklenir',
    kademeler: OL,
    adimlar: [`3B araç panelinde «Katı Cisimler» grubundan ${t.ad} satırına tıklayın.`, ...OLUSTURMA_YONTEMI],
    maddeler: [t.varsayilan, t.cizim, '«Ölçülü Cisim Ekle» (panelin altında) boyutları ve merkezi yazarak cisim ekleyen «Nesne ekle (3D)» penceresini açar.'],
    gorsel: t.gorsel,
  });
  bolumler.push({ baslik: 'Boyutlar ve ölçüler', kademeler: OL, maddeler: [...t.boyutlar, ...BAGLAMLAR] });
  if (t.bilgiler.length) bolumler.push({ baslik: 'Bilmeniz gerekenler', kademeler: OL, maddeler: t.bilgiler });
  if (t.acinim) bolumler.push(...acinimBolumleri(ilkokulVar));
  bolumler.push({
    baslik: 'Ölçüyü sürgüye bağlamak',
    kademeler: OL,
    metin: `Cisme sağ tıklayıp «Ölçüyü sürgüye bağla ▸» altından ${t.surguOlculeri} seçin: yeni bir sürgü açılır (a, b, c …) ve sürgüyü kaydırınca cisim değişir; cismi Bağlamlar’dan değiştirince sürgü de kayar. Sürgüler yalnız 3D görünümünde, görünüm küpünün altındaki «Sürgüler» panelinde de listelenir.`,
  });
  if (t.ek) bolumler.push(...t.ek);
  bolumler.push({
    baslik: 'Sonra neler yapabilirsin',
    kademeler: ILK,
    maddeler: [
      'Taşı aracıyla cismi sürükleyerek yerini değiştir; Mıknatıs açıkken cisimler yan yana ve üst üste düzgün oturur.',
      'Cismi Döndür ile çevir, Büyüt ve Küçült ile boyutunu değiştir.',
      'Yüzü Seç ve Renklendir ile yüzlerini boya, Uzunluk Ölçme ile ayrıtlarını ölç.',
    ],
  });
  bolumler.push({
    baslik: 'Sonra neler yapabilirsiniz',
    kademeler: OL,
    maddeler: [
      'Taşı ile sürükleyin, Cismi Döndür ile çevirin, Büyüt ve Küçült ile ölçekleyin; Yansıt ve Ötele ile dönüşüm kopyalarını ekleyin.',
      'Yüzü Seç ve Renklendir ile bir yüzün alanını görün ve boyayın; Uzunluk Ölçme ile ayrıtları ölçün.',
      '2D görünümde «3B cisimler» düğmesi açıkken cismin üstten görünümü çizilir; üstten görünüme sağ tıklayıp «Ölçüleri göster» ile taban alanını ve hacmi yazdırabilirsiniz.',
    ],
  });
  return {
    id: arac3BKonuKimligi(t.id),
    tur: 'arac',
    kategori: GRUP_3B.cisimler,
    baslik: t.ad,
    ozet: t.ozet,
    kademeler,
    anahtarSozcukler: [...t.anahtar, 'katı cisim', 'geometrik cisim', '3B cisim', 'cisim ekle'],
    bolumler: bolumler.filter((b) => !b.kademeler || b.kademeler.some((k) => kademeler.includes(k))),
    sagTik: [...(ilkokulVar ? [CISIM_MENUSU_ILK] : []), CISIM_MENUSU],
    ilgili: [arac3BKonuKimligi('unfold'), arac3BKonuKimligi('select_move'), arac3BKonuKimligi('inspect'), arac3BKonuKimligi('measure_edge'), 'kesfet-3b'],
  };
}

/* ------------------------------------------------------------------ Temel */

const tasi: YardimKonusu = {
  id: arac3BKonuKimligi('select_move'),
  tur: 'arac',
  kategori: GRUP_3B.temel,
  baslik: 'Taşı (3B)',
  ozet: 'Cisimleri seçer ve zeminde sürükleyerek taşır; cismin yeri değişir, biçimi değişmez.',
  kademeler: panel3BKademeleri('select_move'),
  anahtarSozcukler: ['taşı', 'cismi taşı', 'cisim seç', 'sürükle', '3B seçim', 'cisimleri hizala', 'kutuyla seç'],
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Sol paneldeki ya da sahnenin sol üstündeki «Taşı» düğmesine dokun.',
        'Bir cisme dokun: Seçilir ve üzerinde renkli oklar belirir.',
        'Cismi sürükle: Zemin üzerinde yer değiştirir. Bir oktan tutarsan cisim yalnız o yönde kayar.',
        'Birden çok cisim seçmek için Shift tuşuna basılı tutarak dokun ya da boş yerden sürükleyerek kutu çiz.',
        'Boş bir yere dokunursan seçim kalkar.',
      ],
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Taşı’yı seçin (3B panelin Temel grubu ya da sahnenin sol üstündeki düğme: «cismi seçip sürükleyin; oklarla eksen boyunca taşıyın»).',
        'Bir cisme tıklayın: seçilir; üzerinde x (kırmızı), y (yeşil), z (mavi) okları ve ortada beyaz bir top belirir.',
        'Cismi sürükleyin: tıkladığınız yüksekliğe paralel düzlemde kayar (değerler 0,01’e yuvarlanır).',
        'Bir oku sürüklemek cismi yalnız o eksen boyunca taşır; ortadaki topu Shift basılıyken sürüklemek cismi dikey taşır. Sürüklerken «X: … Y: … Z: …» konumu yazılır.',
        'Shift ya da Ctrl ile tıklayarak cisim ekleyin / çıkarın; boş alanda fareyle sürükleyerek kutu çizin (merkezi kutuya düşen cisimler seçilir, «… cisim seçildi»). Seçili bir cismi sürüklemek hepsini taşır.',
      ],
      gorsel: g(
        '3b-tasi-oklar.webp',
        'Seçili cismin üzerinde eksen okları belirir; bir ok sürüklenince cisim yalnız o eksen boyunca kayar.',
        'Kademe: Ortaokul. 3D görünüm; Küp (3 br) ve Dikdörtgen Prizma sahnede. Taşı seçili, küp seçili: x, y, z okları ve ortadaki top görünüyor; x oku sürüklenirken (bırakılmadan) «X: … Y: … Z: …» rozeti görünsün.',
        OL,
      ),
    },
    {
      baslik: 'Klavye ve seçim',
      kademeler: OL,
      maddeler: [
        'Esc sürükleme sırasında cismi başladığı yere geri koyar; sürükleme yokken seçimi kaldırır.',
        'Delete (ya da Backspace) seçili cisimleri siler; Ctrl+A bütün cisimleri seçer; Ctrl+C / Ctrl+X / Ctrl+V cisimleri kopyalar, keser ve yapıştırır (kopya «… kopyası» adıyla biraz yana ve yukarı konur).',
        'Ctrl+Z geri alır, Ctrl+Y ya da Ctrl+Shift+Z yineler; sahnenin sol üstünde «Geri Al» ve «Yinele» düğmeleri de vardır.',
        SECIM_KIPI_MADDESI,
        'Panelin altındaki «Cisimleri Hizala» bütün cisimleri x ekseni boyunca 6 br aralıkla dizer, dönmelerini sıfırlar ve izometrik görünüme geçer.',
      ],
    },
    {
      baslik: '2B nesneler 3B sahnede',
      kademeler: LISE,
      metin:
        'Lisede 2B çizimdeki noktalar, doğrular, çemberler, çokgenler ve fonksiyon grafikleri 3B sahnede z = 0 düzleminde görünür. Taşı ile bunlar da seçilir ve sürüklenir; okların z oku nesneyi 0,1 adımla yükseltir. Fonksiyon grafikleri ve kilitli nesneler taşınmaz.',
    },
    { baslik: 'İpuçları', kademeler: ILK, maddeler: [...FARE_MADDELERI_ILK, 'Yanlış bir şey yaptıysan sahnenin sol üstündeki Geri Al düğmesine dokun.'] },
    { baslik: 'Görünümü değiştirmek', kademeler: OL, maddeler: FARE_MADDELERI },
  ],
  sagTik: [CISIM_MENUSU_ILK, CISIM_MENUSU, BOS_ALAN_3B_ILK, BOS_ALAN_3B],
  ilgili: [arac3BKonuKimligi('yapisma'), arac3BKonuKimligi('orbit'), arac3BKonuKimligi('rotate_3d'), 'kesfet-3b'],
};

const miknatis: YardimKonusu = {
  id: arac3BKonuKimligi('yapisma'),
  tur: 'arac',
  kategori: GRUP_3B.temel,
  baslik: 'Mıknatıs',
  ozet: 'Açıkken taşınan cisim yanındaki cismin yüzüne dayanır, üstüne konunca oturur, iç içe girmez ve kareli zemine hizalanır.',
  kademeler: panel3BKademeleri('yapisma'),
  anahtarSozcukler: ['mıknatıs', 'yapıştır', 'yakalama', 'snap', 'yan yana koy', 'üst üste koy', 'küplerle yapı', 'hizala'],
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Mıknatıs her zaman açık başlar; paneldeki «Mıknatıs» satırında ya da sahnenin sol üstündeki mıknatıs düğmesinde açık olduğunu görürsün.',
        'Taşı aracıyla bir cismi başka bir cismin yanına ya da üstüne sürükle: Cisimler yan yana ve üst üste düzgün oturur, birbirinin içine girmez.',
        'Cisim her zaman kareli zeminin karelerine tam oturur; birim küplerle yapı kurmak kolaylaşır.',
        'Kapatmak için Mıknatıs satırına ya da düğmesine yeniden dokun.',
      ],
      gorsel: g(
        '3b-miknatis-kuplerle-yapi.webp',
        'Mıknatıs açıkken küpler yan yana ve üst üste düzgün oturur.',
        'Kademe: İlkokul. 3D görünüm, zemin ızgarası açık. Kenarı 1 olan dört küp: üçü yan yana, biri ortadakinin üstünde. Taşı ile dördüncü küp üstteki yere sürüklenirken (bırakılmadan) temas eden yüz turuncu vurgulu.',
        ILK,
      ),
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Mıknatıs her kademede açık başlar; panelde «Mıknatıs» satırı (açıkken işaretli), sahnenin sol üstünde mıknatıs düğmesi ve boş alanın sağ tık menüsünde «Mıknatıs (Yakalama)» vardır.',
        'Taşı ile sürüklediğiniz cisim yanındaki cisme dayanır, onun kenarlarına ya da merkezine hizalanır; altındaki cismin düz üst yüzüne oturur; hiçbir yer tutmazsa 1 br’lik ızgaraya yaklaşınca oturur.',
        'Sürüklerken Alt tuşunu basılı tutarsanız Mıknatıs o an için kapanır (serbest yerleştirme).',
        'Temas eden yüz ve hiza çizgileri turuncu renkle gösterilir.',
      ],
    },
    {
      baslik: 'Kademeye göre',
      kademeler: ORTA,
      maddeler: [
        'Ortaokulda cisim ızgaraya yaklaşık 10 piksel yakınken oturur ve zeminin altına inemez.',
        'Mıknatıs yalnız «Nesne» seçim kipinde ve Tıkla Ekle ile eklerken çalışır; açık (açınımı başlamış) cisimler yapışmaya katılmaz.',
        'Seçim yalnız bu oturum ve bu kademe için saklanır, proje dosyasına yazılmaz.',
      ],
    },
    {
      baslik: 'Kademeye göre',
      kademeler: LISE,
      maddeler: [
        'Lisede cisim ızgaraya yakınken oturur; zemin engeli yoktur, cisim zeminin altına da taşınabilir.',
        'Mıknatıs yalnız «Nesne» seçim kipinde ve Tıkla Ekle ile eklerken çalışır; açınımı başlamış cisimler yapışmaya katılmaz. Başlangıçta iç içe duran cisimler birbirini yok sayar.',
        'Seçim yalnız bu oturum ve bu kademe için saklanır, proje dosyasına yazılmaz.',
      ],
    },
  ],
  sagTik: [BOS_ALAN_3B_ILK, BOS_ALAN_3B],
  ilgili: [arac3BKonuKimligi('select_move'), arac3BKonuKimligi('show_grid'), arac3BKonuKimligi('create_cube')],
};

const dondurIncele: YardimKonusu = {
  id: arac3BKonuKimligi('orbit'),
  tur: 'arac',
  kategori: GRUP_3B.temel,
  baslik: 'Döndür ve İncele',
  ozet: 'Sürükleyerek sahneyi her yönden çevirir; cisimler yerinde kalır, siz etraflarında dolaşırsınız.',
  kademeler: panel3BKademeleri('orbit'),
  anahtarSozcukler: ['döndür ve incele', 'sahneyi çevir', 'kamerayı döndür', 'her yönden bak', 'üç boyutlu görünüm', 'yörünge'],
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        '«Döndür ve İncele»yi seç.',
        'Sahnede herhangi bir yeri sürükle: Bütün sahne döner ve cisimlere başka yönlerden bakarsın.',
        'Cisimler yerinden oynamaz; yalnız sen etraflarında dolaşırsın. Bitince Taşı’ya dön.',
      ],
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        '«Döndür ve İncele»yi panelden ya da sahnenin sol üstündeki düğmeden seçin; düğmeye yeniden basmak Taşı’ya döner.',
        'Sahnede sol tuşla sürükleyin (bir cismin üstünden başlasanız da): sahne döner. Yukarı-aşağı bakış ±85° ile sınırlıdır.',
        'Bu araçta cisme tıklamak onu seçmez; cisimleri seçmek için Taşı’ya geçin.',
      ],
      gorsel: g(
        '3b-dondur-incele.webp',
        'Döndür ve İncele ile sahne her yönden incelenir; cisimler yerinde kalır.',
        'Kademe: Ortaokul. 3D görünüm; Küp, Silindir ve Kare Piramit yan yana. Döndür ve İncele seçili; sahne alttan bakacak biçimde (yaklaşık 20° aşağıdan) çevrilmiş, sol üstteki görünüm küpünün alt yüzü kısmen görünüyor.',
        OL,
      ),
    },
    { baslik: 'Görünümü değiştirmenin başka yolları', kademeler: ILK, maddeler: FARE_MADDELERI_ILK },
    { baslik: 'Görünümü değiştirmenin başka yolları', kademeler: OL, maddeler: [...FARE_MADDELERI, 'Hazır bakışlar için Görünüm grubundaki Önden, Üstten, Sağdan ve İzometrik Görünüm satırlarını kullanın.'] },
  ],
  ilgili: [arac3BKonuKimligi('pan'), arac3BKonuKimligi('view_isometric'), arac3BKonuKimligi('select_move')],
};

const kaydir3B: YardimKonusu = {
  id: arac3BKonuKimligi('pan'),
  tur: 'arac',
  kategori: GRUP_3B.temel,
  baslik: 'Görünümü Kaydır (3B)',
  ozet: 'Sürükleyerek kameranın bakış noktasını kaydırır; cisimler yerinde kalır.',
  kademeler: panel3BKademeleri('pan'),
  anahtarSozcukler: ['görünümü kaydır', 'kaydır', 'el aracı', 'kamerayı kaydır', '3B kaydırma'],
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: ['«Görünümü Kaydır»ı seç.', 'Sahneyi sürükle: Bütün sahne birlikte kayar.', 'Bitince Taşı’ya dön.'],
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Temel grubundan «Görünümü Kaydır»ı seçin; imleç taşıma imlecine döner.',
        'Sol tuşla sürükleyin: kamera kayar, cisimler yerinden oynamaz.',
        'Başka araçlarda kaydırmak için sağ tuşla, Alt + sol tuşla ya da Shift + orta tuşla sürükleyin.',
      ],
      gorsel: g(
        '3b-gorunumu-kaydir.webp',
        'Görünümü Kaydır ile sahne kayar; cisimler yerinde kalır.',
        'Kademe: Ortaokul. 3D görünüm; Küp ve Silindir. Görünümü Kaydır seçili; sahne sağa doğru kaydırılırken (fare bırakılmadan) çek; imleç taşıma imleci olsun ve sol alttaki «Ölçek %…» yazısı görünsün.',
        OL,
      ),
    },
    { baslik: 'İpuçları', kademeler: OL, maddeler: ['Boş alana sağ tıklayıp «Görünümü Sıfırla» kaydırmayı ve yakınlığı sıfırlar.'] },
  ],
  sagTik: [BOS_ALAN_3B_ILK, BOS_ALAN_3B],
  ilgili: [arac3BKonuKimligi('orbit'), arac3BKonuKimligi('view_isometric')],
};

const sil3B: YardimKonusu = {
  id: arac3BKonuKimligi('delete'),
  tur: 'arac',
  kategori: GRUP_3B.temel,
  baslik: 'Sil (3B)',
  ozet: 'Tıklanan cismi siler; cisim seçiliyse satıra basmak seçili cisimleri hemen siler.',
  kademeler: panel3BKademeleri('delete'),
  anahtarSozcukler: ['cismi sil', 'sil', 'yüzü sil', 'köşeyi sil', 'tümünü sil', '3B sil'],
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Panelde «Sil»e dokun.',
        'Silmek istediğin cisme dokun: Cisim hemen silinir.',
        'Yanlış sildiysen sahnenin sol üstündeki Geri Al düğmesine dokun.',
      ],
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Cisim seçiliyken «Sil» satırına basarsanız seçili cisimler hemen silinir (yalnız cisimler; 2B nesneler silinmez).',
        'Seçim yoksa satır Sil kipini açar: tıkladığınız cisim onay sorulmadan silinir.',
        '«Yüzey» seçim kipinde tıklanan yüz, «Nokta» kipinde tıklanan köşe ve ona bağlı yüzler silinir; yüzü kalmayan cisim silinir. Silindirin ya da koninin yan yüzünden bir parça silinince bütün yan yüz, kürenin bir yüzü silinince küre silinir.',
        'Geri almak için Ctrl+Z.',
      ],
      gorsel: g(
        '3b-sil-yuzey-kipi.webp',
        'Yüzey seçim kipinde Sil aracı yalnız tıklanan yüzü siler.',
        'Kademe: Ortaokul. 3D görünüm; Küp. Sol üstteki seçim kiplerinden «Yüzey» seçili, Sil aracı etkin; küpün Üst Taban yüzü silinmiş, içi görünüyor.',
        OL,
      ),
    },
    {
      baslik: 'Başka silme yolları',
      kademeler: OL,
      maddeler: [
        'Cisme sağ tıklayıp «Cismi Sil», «Yüzeyi Sil (…)» ya da «Noktayı Sil (Bağlı Yüzeylerle)».',
        'Seçili cisimleri Delete tuşuyla silin (Delete bütün cismi siler; yalnız bir yüzü silmek için sağ tık ya da Sil kipini kullanın).',
        'Bağlamlar’daki «Seçili Cismi Sil» ve Nesneler listesindeki «Cismi Sil» düğmeleri.',
        'Paneldeki «Tümünü Sil» bütün cisimleri siler; önce «3D Katı Cisim Alanı» onay penceresi açılır («Evet, Tümünü Sil»).',
      ],
    },
  ],
  sagTik: [CISIM_MENUSU_ILK, CISIM_MENUSU],
  ilgili: [arac3BKonuKimligi('select_move')],
};

/* ------------------------------------------------------------------ Katı Cisimler */

const kup = cisimKonusu({
  id: 'create_cube',
  ad: 'Küp',
  ozet: 'Altı yüzü eş kare olan küp ekler; kenar uzunluğu değiştirilir, açınımı adım adım gösterilir.',
  anahtar: ['küp', 'küp ekle', 'birim küp', 'altı kare yüz', 'küpün açınımı', 'küpün yüzleri'],
  varsayilan: 'Tıkla Ekle ile kenarı 3 br olan küp gelir.',
  cizim: 'Zeminde Çiz ile sürüklediğiniz büyüklük küpün kenarı olur.',
  boyutlar: ['Boyutlar: «Kenar (a)» 0,5 ile 10 br arası, 0,5 adımla.'],
  boyutlarIlk: ['Boyutlar kartında «Kenar uzunluğu» değiştirilir.'],
  ozellikIlk: 'Küpün 6 yüzü (6 kare), 8 köşesi ve 12 ayrıtı vardır.',
  bilgiler: [
    'Yüz adları: Alt Taban, Üst Taban, Ön Yüz, Arka Yüz, Sol Yüz, Sağ Yüz. Karşılıklı yüzler: alt–üst, ön–arka, sol–sağ.',
    'Açınımı T biçiminde açılır.',
  ],
  surguOlculeri: '«Kenar uzunluğu»nu (lisede «Dönme açısı (°)» da)',
  acinim: true,
  gorsel: g(
    '3b-kup-baglamlar.webp',
    'Seçili küpün Bağlamlar kartları: canlı ölçümler, kenar uzunluğu ve renk.',
    'Kademe: Ortaokul. 3D görünüm; kenarı 3 br küp seçili. Sol panelde Bağlamlar sekmesi açık: «Canlı Ölçümler» (V = 27 br³, A = 54 birimkare, K = 8 E = 12 Y = 6), «Boyutlar» (Kenar (a) = 3 br).',
    OL,
  ),
  gorselIlk: g(
    '3b-kup-ilkokul-ozellikler.webp',
    'İlkokulda seçili küpün yüz, köşe ve ayrıt sayısı yazılır.',
    'Kademe: İlkokul. 3D görünüm (eksenler yok, zemin ızgarası açık); Tıkla Ekle ile küp eklenmiş ve seçili. Sol panelde Bağlamlar sekmesi: «Cismin Özellikleri» (Yüz 6, Köşe 8, Ayrıt 12, Yüzleri: 6 kare); sağ altta «6 yüz (6 kare) · 8 köşe · 12 ayrıt».',
    ILK,
  ),
});

const kure = cisimKonusu({
  id: 'create_sphere',
  ad: 'Küre',
  ozet: 'Yüzeyindeki her nokta merkezine eşit uzaklıkta olan küre ekler; yarıçapı değiştirilir.',
  anahtar: ['küre', 'top', 'küre ekle', 'yuvarlak cisim'],
  varsayilan: 'Tıkla Ekle ile yarıçapı 1,5 br olan küre gelir.',
  cizim: 'Zeminde Çiz ile sürüklediğiniz büyüklüğün yarısı yarıçap olur.',
  boyutlar: ['Boyutlar: «Yarıçap (r)» 0,25 ile 8 br arası, 0,25 adımla.'],
  boyutlarIlk: ['Boyutlar kartında «Büyüklük» değiştirilir.'],
  ozellikIlk: 'Kürenin tek bir eğri yüzü vardır; köşesi ve ayrıtı yoktur.',
  bilgiler: [
    'Kürenin açınımı yoktur; küre seçiliyken açınım çubuğu görünmez.',
    'Kürenin yüzeyi küçük parçalardan oluşur: Yüzü Seç ve Renklendir ile tıklanınca yalnız bir parça seçilir; kürenin bir yüzü silinirse küre silinir.',
  ],
  surguOlculeri: '«Yarıçap»ı',
  acinim: false,
  gorsel: g(
    '3b-kure-hacim.webp',
    'Kürenin hacmi sağ tık > Ölçme ile sağ alttaki kutuda yazılır.',
    'Kademe: Lise. 3D görünüm; yarıçapı 2 br küre seçili. Sağ tık > «Ölçme ▸ Hacmini ölç» seçilmiş; sağ alttaki kutuda «V ≈ 33,51 br³» yazıyor.',
    OL,
  ),
});

const silindir = cisimKonusu({
  id: 'create_cylinder',
  ad: 'Silindir',
  ozet: 'İki daire tabanı ve kavisli yan yüzeyi olan silindir ekler; yarıçapı ve yüksekliği değiştirilir, açınımı gösterilir.',
  anahtar: ['silindir', 'silindir ekle', 'silindirin açınımı', 'daire taban', 'yan yüzey'],
  varsayilan: 'Tıkla Ekle ile yarıçapı 1,5 br, yüksekliği 3 br olan silindir gelir.',
  cizim: 'Zeminde Çiz ile sürüklediğiniz büyüklük yükseklik, yarısı yarıçap olur.',
  boyutlar: ['Boyutlar: «Yarıçap (r)» 0,25 ile 8 br, «Yükseklik (h)» 0,5 ile 12 br.'],
  boyutlarIlk: ['Boyutlar kartında «Büyüklük» ve «Yükseklik» değiştirilir.'],
  ozellikIlk: 'Silindirin 2 daire yüzü ve 1 eğri yüzü vardır.',
  bilgiler: [
    'Yüz adları: Alt Daire, Üst Daire, Yan Yüzey. Karşılıklı yüzler: iki daire.',
    'Yan yüzey ince şeritlerden oluşur: Yüzü Seç ve Renklendir ile tıklanınca bir şerit seçilir; Uzunluk Ölçme daire kenarında yalnız küçük bir parçayı ölçer.',
  ],
  surguOlculeri: '«Yarıçap» ya da «Yükseklik»i',
  acinim: true,
  gorsel: g(
    '3b-silindir-acinim.webp',
    'Silindir açılınca iki daire ve bir dikdörtgenden oluşan açınımı görünür.',
    'Kademe: Ortaokul. 3D görünüm; yarıçapı 1,5, yüksekliği 3 silindir seçili; açınım çubuğunda oran %70; çubuk («Silindir 1 açınımı», «Açınım oranı», «Kapalı», «Tam açık», «Sürgüye bağla») görünsün.',
    OL,
  ),
});

const dikdortgenPrizma = cisimKonusu({
  id: 'create_prism',
  ad: 'Dikdörtgen Prizma',
  ozet: 'Karşılıklı yüzleri eş dikdörtgen olan prizma ekler; genişlik, derinlik ve yükseklik ayrı ayrı değiştirilir.',
  anahtar: ['dikdörtgenler prizması', 'dikdörtgen prizma', 'kutu', 'prizmanın açınımı'],
  varsayilan: 'Tıkla Ekle ile genişliği 4, derinliği 3, yüksekliği 2 br olan prizma gelir.',
  cizim: 'Zeminde Çiz 4 : 3 : 2 oranını korur: genişlik sürüklenen büyüklük, derinlik onun 0,75 katı, yükseklik 0,5 katı olur.',
  boyutlar: ['Boyutlar: «Genişlik», «Yükseklik», «Derinlik» 0,5 ile 12 br arası, 0,5 adımla.'],
  boyutlarIlk: ['Boyutlar kartında genişlik, yükseklik ve derinlik ayrı ayrı değiştirilir.'],
  ozellikIlk: 'Dikdörtgen prizmanın 6 yüzü, 8 köşesi ve 12 ayrıtı vardır; yüzlerinin biçimi Cismin Özellikleri kartında yazar.',
  bilgiler: ['Yüz adları: Alt Taban, Üst Taban, Ön Yüz, Arka Yüz, Sol Yüz, Sağ Yüz. Karşılıklı yüzler: alt–üst, ön–arka, sol–sağ.'],
  surguOlculeri: '«Genişlik», «Derinlik» ya da «Yükseklik»i (lisede «Dönme açısı (°)» da)',
  acinim: true,
  gorsel: g(
    '3b-dikdortgen-prizma-boyutlar.webp',
    'Dikdörtgen prizmanın genişliği, yüksekliği ve derinliği Bağlamlar’dan ayrı ayrı değiştirilir.',
    'Kademe: Ortaokul. 3D görünüm; 4 × 3 × 2 dikdörtgen prizma seçili; Bağlamlar’daki «Boyutlar» kartında Genişlik 4, Yükseklik 2, Derinlik 3 ve kaydırma çubukları görünsün.',
    OL,
  ),
});

const karePrizma = cisimKonusu({
  id: 'kare_prizma',
  ad: 'Kare Prizma',
  ozet: 'Tabanı kare olan dik prizma ekler (3 × 3 taban, 4 br yükseklik); boyutları dikdörtgen prizma gibi değiştirilir.',
  anahtar: ['kare prizma', 'kare dik prizma', 'tabanı kare prizma', 'prizma ekle'],
  varsayilan: 'Tıkla Ekle ile tabanı 3 × 3, yüksekliği 4 br olan kare prizma gelir.',
  cizim: 'Zeminde Çiz ile sürüklediğiniz büyüklük tabanın kenarı olur; yükseklik aynı oranla büyür.',
  boyutlar: [
    'Boyutlar: «Genişlik», «Yükseklik», «Derinlik» 0,5 ile 12 br. Genişlik ve derinlik ayrı ayrı değiştiği için eşit tutmazsanız taban kare olmaktan çıkar.',
  ],
  boyutlarIlk: ['Boyutlar kartında genişlik, yükseklik ve derinlik değiştirilir; tabanın kare kalması için genişlik ile derinliği eşit tut.'],
  ozellikIlk: 'Kare prizmanın 6 yüzü (2 kare, 4 dikdörtgen), 8 köşesi ve 12 ayrıtı vardır.',
  bilgiler: ['Kare prizma panelde ayrı bir satırdır ama sahnede bir dikdörtgen prizmadır (Nesneler listesinde «Dikdörtgen Prizma» türüyle görünür).'],
  surguOlculeri: '«Genişlik», «Derinlik» ya da «Yükseklik»i (lisede «Dönme açısı (°)» da)',
  acinim: true,
  gorsel: g(
    '3b-kare-prizma-acinim.webp',
    'Kare prizmanın açınımı: iki kare taban ve dört dikdörtgen yan yüz.',
    'Kademe: Ortaokul. 3D görünüm; Kare Prizma (3 × 3 × 4) seçili ve açınım çubuğundan «Tam açık» seçilmiş; üstten görünüme yakın bir açıdan açınım görünsün.',
    OL,
  ),
});

const ucgenPrizma = cisimKonusu({
  id: 'create_triangular_prism',
  ad: 'Üçgen Prizma',
  ozet: 'İki üçgen tabanı ve üç dikdörtgen yan yüzü olan prizma ekler; taban üçgeni ikizkenar, dik ya da eşkenar seçilebilir.',
  anahtar: ['üçgen prizma', 'üçgen dik prizma', 'taban üçgeni', 'eşkenar üçgen prizma', 'prizmanın açınımı'],
  varsayilan: 'Tıkla Ekle ile 3 × 3 × 3 br’lik, tabanı ikizkenar üçgen olan prizma gelir.',
  cizim: 'Zeminde Çiz ile sürüklediğiniz büyüklük üç boyutun hepsine verilir.',
  boyutlar: [
    'Boyutlar: «Genişlik», «Yükseklik», «Derinlik» 0,5 ile 12 br (taban üçgeni genişlik × yükseklik, prizmanın boyu derinliktir).',
    '«Taban üçgeni»: «İkizkenar» (tepe ortada), «Dik» (dik açı solda), «Eşkenar». Eşkenarda genişlik «Kenar (a)» olur ve yükseklik «Yükseklik = a · √3 / 2 ≈ … br» diye hesaplanır.',
  ],
  boyutlarIlk: ['Boyutlar kartında genişlik, yükseklik ve derinlik değiştirilir.'],
  ozellikIlk: 'Üçgen prizmanın 5 yüzü (2 üçgen, 3 dörtgen), 6 köşesi ve 9 ayrıtı vardır.',
  bilgiler: ['Yüz adları: Alt Dikdörtgen, Sağ Dikdörtgen, Sol Dikdörtgen, Ön Üçgen, Arka Üçgen. Karşılıklı yüzler: ön–arka üçgen ve sol–sağ dikdörtgen.'],
  surguOlculeri: '«Taban uzunluğu», «Üçgenin yüksekliği» ya da «Prizma uzunluğu»nu (lisede «Dönme açısı (°)» da)',
  acinim: true,
  gorsel: g(
    '3b-ucgen-prizma-taban.webp',
    'Üçgen prizmanın taban üçgeni ikizkenar, dik ya da eşkenar seçilir.',
    'Kademe: Ortaokul. 3D görünüm; Üçgen Prizma seçili; Bağlamlar’ın «Boyutlar» kartında «Taban üçgeni» düğmelerinden «Eşkenar» seçili, «Yükseklik = a · √3 / 2 ≈ 2,6 br» satırı görünsün.',
    OL,
  ),
});

const koni = cisimKonusu({
  id: 'create_cone',
  ad: 'Koni',
  ozet: 'Daire tabanı ve bir tepe noktası olan koni ekler; yarıçapı ve yüksekliği değiştirilir, açınımı gösterilir.',
  anahtar: ['koni', 'koni ekle', 'koninin açınımı', 'koninin hacmi', 'tepe noktası', 'ana doğru'],
  varsayilan: 'Tıkla Ekle ile yarıçapı 1,5 br, yüksekliği 3 br olan koni gelir.',
  cizim: 'Zeminde Çiz ile sürüklediğiniz büyüklük yükseklik, yarısı yarıçap olur.',
  boyutlar: ['Boyutlar: «Yarıçap (r)» 0,25 ile 8 br, «Yükseklik (h)» 0,5 ile 12 br.'],
  bilgiler: [
    'Yüz adları: Daire Taban, Yan Yüzey; Köşeleri Göster açıkken tepe noktası işaretlenir.',
    'Koninin karşılıklı yüzü yoktur. Yan yüzey ince şeritlerden oluşur; Yüzü Seç ve Renklendir bir şeridi seçer.',
    'Açınımında yan yüzey bir daire dilimi olarak açılır.',
  ],
  surguOlculeri: '«Yarıçap» ya da «Yükseklik»i',
  acinim: true,
  gorsel: g(
    '3b-koni-acinim.webp',
    'Koninin açınımı: daire taban ve daire dilimi biçiminde yan yüzey.',
    'Kademe: Ortaokul. 3D görünüm; yarıçapı 1,5, yüksekliği 3 koni seçili, açınım oranı %100; üstten eğik bakış.',
    OL,
  ),
});

const piramit = cisimKonusu({
  id: 'create_pyramid',
  ad: 'Kare Piramit',
  ozet: 'Kare tabanlı ve tepede birleşen dört üçgen yüzlü piramit ekler; boyutları ve açınımı gösterilir.',
  anahtar: ['piramit', 'kare piramit', 'kare dik piramit', 'piramidin açınımı', 'piramidin hacmi'],
  varsayilan: 'Tıkla Ekle ile tabanı 3 × 3, yüksekliği 3 br olan piramit gelir.',
  cizim: 'Zeminde Çiz ile sürüklediğiniz büyüklük üç boyutun hepsine verilir.',
  boyutlar: ['Boyutlar: «Genişlik», «Yükseklik», «Derinlik» 0,5 ile 12 br; genişlik ve derinlik eşit değilse taban dikdörtgen olur.'],
  bilgiler: [
    'Yüz adları: Kare Taban, Ön Üçgen Yüz, Arka Üçgen Yüz, Sol Üçgen Yüz, Sağ Üçgen Yüz. Piramidin karşılıklı yüzü yoktur.',
    'Kare piramidin 5 yüzü, 5 köşesi ve 8 ayrıtı vardır; Bağlamlar’daki Euler satırı K − E + Y = 2’yi doğrular.',
  ],
  surguOlculeri: '«Genişlik», «Derinlik» ya da «Yükseklik»i (lisede «Dönme açısı (°)» da)',
  acinim: true,
  gorsel: g(
    '3b-piramit-euler.webp',
    'Kare piramidin canlı ölçümleri ve Euler bağıntısı Bağlamlar’da yazılır.',
    'Kademe: Lise. 3D görünüm; Kare Piramit (3 × 3, h = 3) seçili; Bağlamlar’da «Canlı Ölçümler» kartı (Hacim, Yüzey Alanı, «K = 5 E = 8 Y = 5 K - E + Y = 2») görünsün.',
    OL,
  ),
});

/* ------------------------------------------------------------------ Dönel Cisim (lise) */

const donelCisim: YardimKonusu = {
  id: arac3BKonuKimligi('donel_cisim'),
  tur: 'arac',
  kategori: GRUP_3B.cisimler,
  baslik: 'Dönel Cisim',
  ozet: 'Düzlemdeki bir bölgeyi (çokgen ya da fonksiyon grafiğinin altı) x ya da y ekseni etrafında döndürerek cisim oluşturur; 0°’den 360°’ye dönerken hacmin oluşumu izlenir.',
  kademeler: panel3BKademeleri('donel_cisim'),
  anahtarSozcukler: ['dönel cisim', 'dönel yüzey', 'eksen etrafında döndür', 'döndürerek cisim', 'dönel cismin hacmi', 'integral hacim', 'silindir koni oluşumu'],
  bolumler: [
    {
      baslik: 'Hazırlık',
      metin:
        'Döndürülecek bölge 2B çizimden gelir: önce 2D görünümde bir çokgen çizin ya da bir fonksiyon yazın. Lisede 2B nesneler 3B sahnede z = 0 düzleminde görünür.',
    },
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Katı Cisimler grubundan «Dönel Cisim»i seçin; altta «Dönel Cisim» çubuğu açılır.',
        'Bölgeyi seçin: 3B sahnede çokgene ya da fonksiyon grafiğine tıklayın ya da çubuktaki «Bölge» listesinden seçin («Çokgen …» ya da «f(x) = …»). 2D’de seçili bir çokgen ya da fonksiyon varsa kendiliğinden seçilir.',
        'Fonksiyon seçtiyseniz «a =» ve «b =» kutularına aralığı yazın: bölge grafik ile x ekseni arasındaki a ≤ x ≤ b kısmıdır.',
        'Ekseni seçin: «x ekseni» ya da «y ekseni». Bölge altın renginde, tam dönüşün soluk taslağıyla önizlenir.',
        '«Döndür»e basın: «Dönel Cisim N» eklenir ve 4,5 saniyede 0°’den 360°’ye dönerek oluşur; hacmi yazılır ve araç Taşı’ya döner. «İptal» ya da Esc araçtan çıkar.',
      ],
      gorsel: g(
        '3b-donel-cisim-olusum.webp',
        'Fonksiyonun altındaki bölge x ekseni etrafında dönerken cisim adım adım oluşur.',
        'Kademe: Lise. 2D’de f(x) = 0,5x + 1 yazılmış; 3D görünümde Dönel Cisim seçili, Bölge «f(x) = 0,5x + 1», a = 0, b = 4, «x ekseni» seçili; «Döndür»e basılmış ve cisim yaklaşık 220°’ye kadar dönmüş: üstteki açı çubuğu ve hacim yazısı görünsün.',
      ),
    },
    {
      baslik: 'Dönme açısını değiştirmek',
      maddeler: [
        'Dönel cisim seçiliyken üstte açı çubuğu görünür: «x ekseni etrafında 360°» yazısı, «Dönmeyi oynat» (bitince «Dönmeyi baştan oynat»), «Döndürme açısı» kaydırıcısı (0°–360°), «0°» (yalnız bölge), «180°» (yarım dönüş), «360°» (tam dönüş) ve «Sürgüye bağla».',
        'Bağlamlar’daki «Dönel Cisim» kartında aynı kaydırıcı, hacim yazısı ve «Döndürme açısını sürgüye bağla» bulunur.',
        'Hacim çokgende kesin değerle (ör. «V = 4π ≈ 12,57 br³»), fonksiyonda yaklaşık değerle («V ≈ … br³») yazılır; 360°’den küçük açıda «(180°; tam dönüşte … br³)» biçiminde tam dönüşün hacmi de söylenir. Yüzey alanı sağ tık > «Ölçme» ile görülür.',
        'Cisim bölgeye bağlıdır: çokgenin köşeleri taşınınca ya da fonksiyon ve sürgüleri değişince cisim yenilenir. Cisim büyütülür ya da yansıtılırsa bu bağ kopar.',
      ],
    },
    {
      baslik: 'Başka bir yol',
      metin: '3B sahnede bir çokgene ya da fonksiyon grafiğine sağ tıklayıp «Dönel cisim oluştur ▸ x ekseni etrafında döndür / y ekseni etrafında döndür»ü seçin.',
    },
    {
      baslik: 'Hata iletileri',
      maddeler: [
        '«Çokgen x eksenini kesiyor. Bölge dönme ekseninin bir yanında kalmalı (eksene değebilir).»',
        '«[a, b] aralığı y eksenini kesiyor. y ekseni etrafında döndürmek için a ≥ 0 ya da b ≤ 0 olmalı.»',
        '«Aralık geçersiz: a, b’den küçük olmalı.» · «… [a; b] aralığının her noktasında tanımlı değil.»',
        '«Bölge en az üç köşeli olmalı.» · «Bölgenin alanı sıfır: içi dolu bir bölge seçin.»',
        'Çizimde çokgen ya da fonksiyon yoksa çubuk «önce 2B görünümde bir çokgen çizin ya da fonksiyon yazın» der.',
      ],
    },
  ],
  sagTik: [
    {
      nesne: 'Dönel cisim',
      maddeler: [
        'Ölçme ▸ Hacmini ölç · Yüzey alanını ölç: Sağ alttaki kutuda gösterir.',
        'Döndürme açısını sürgüye bağla: Dönme açısı için θ sürgüsü (0–360) açar ve bağlar; sürgüyü oynatınca cisim adım adım oluşur.',
        'Yüzeyi Seç · Yüzeyi Sil · Cismi Sil (yüz adları: «Yanal Yüzey», «Dönen Bölge (ilk konum)», «Dönen Bölge (son konum)»).',
      ],
    },
    {
      nesne: '3B sahnedeki çokgen ya da fonksiyon grafiği',
      maddeler: [
        'Dönel cisim oluştur ▸ x ekseni etrafında döndür · y ekseni etrafında döndür: Bölgeden doğrudan dönel cisim kurar.',
        'Nesneyi Sil / Noktayı Sil: 2B nesneyi siler.',
      ],
    },
  ],
  ilgili: [arac3BKonuKimligi('select_move'), 'arac-function', 'arac-polygon', 'kesfet-3b'],
};

/* ------------------------------------------------------------------ Dönüşüm */

const cismiDondur: YardimKonusu = {
  id: arac3BKonuKimligi('rotate_3d'),
  tur: 'arac',
  kategori: GRUP_3B.donusum,
  baslik: 'Cismi Döndür',
  ozet: 'Cismi fareyle ya da düğmelerle her yöne çevirir; biçimi değişmez, yalnız duruşu değişir.',
  kademeler: panel3BKademeleri('rotate_3d'),
  anahtarSozcukler: ['cismi döndür', 'cismi çevir', 'dönme', 'çeyrek dönüş', 'dönme halkası'],
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        '«Cismi Döndür»ü seç ve bir cisme dokun.',
        'Cisme basıp sürükle: Cisim çevrilir. Ya da alttaki çubuktan bir yön seç: «Kendi çevresinde», «Öne doğru» ya da «Yana doğru».',
        '«Çeyrek dönüş»e bas: Cisim o yönde çeyrek dönüş döner. «Ters yöne» öbür yöne çevirir, «Sıfırla» cismi ilk duruşuna getirir.',
      ],
      gorsel: g(
        '3b-cismi-dondur-ilkokul.webp',
        'İlkokulda cisim yön seçilip çeyrek dönüşlerle çevrilir.',
        'Kademe: İlkokul. 3D görünüm; Üçgen Prizma seçili; Cismi Döndür etkin. Alttaki çubukta «Cisme basıp sürükleyerek çevir ya da yönü seçip çeyrek dönüş döndür», «Kendi çevresinde» (seçili), «Öne doğru», «Yana doğru», «Çeyrek dönüş», «Ters yöne», «Sıfırla» görünsün.',
        ILK,
      ),
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        '«Cismi Döndür»ü seçin; cisim seçili değilse alt çubuk «Önce bir cisim seçin» der.',
        'Serbest döndürme: cisme basıp sürükleyin. Yatay sürükleme cismi dikey (z) eksen etrafında, dikey sürükleme ekrana göre öne-arkaya çevirir; Shift basılıyken 15° adımlarla döner.',
        'Halkalar: seçili cismin merkezinde x (kırmızı), y (yeşil), z (mavi) halkaları görünür; bir halkayı sürüklemek cismi yalnız o eksen etrafında döndürür (Shift ile 15° adım).',
        'Alt çubuk: eksen («X», «Y», «Z») ve açı («30°», «45°», «60°», «90°», «180°») seçip «… döndür»e basın; «Ters yöne» ters yönde döndürür, «Sıfırla» cismi dik konuma getirir. Çubuk anlık açıları «x: 0°, y: 0°, z: 90°» diye yazar.',
      ],
      gorsel: g(
        '3b-cismi-dondur-halkalar.webp',
        'Seçili cismin merkezindeki üç halka, cismi bir eksen etrafında döndürmek içindir.',
        'Kademe: Ortaokul. 3D görünüm; Dikdörtgen Prizma seçili; Cismi Döndür etkin, x, y, z halkaları görünüyor; alt çubukta eksen «Z», açı «90°» seçili ve «90° döndür», «Ters yöne», «Sıfırla» düğmeleri görünsün.',
        OL,
      ),
    },
    {
      baslik: 'Bilmeniz gerekenler',
      kademeler: OL,
      maddeler: [
        'Cisim kendi merkezi etrafında döner; yeri değişmez.',
        'Birden çok cisim seçiliyse (Shift / Ctrl ile) hepsi döner; çubuk «… cisim» yazar.',
        'Bağlamlar’daki «Cismi Döndür» kartında x, y, z açıları −180° ile 180° arasında 5° adımla da ayarlanır.',
        'Sürükleme sırasında Esc sürüklemeyi geri alır.',
        SECIM_KIPI_MADDESI,
      ],
    },
    {
      baslik: 'Dönme açısını sürgüye bağlamak',
      kademeler: LISE,
      metin: 'Küp, prizmalar ve piramitte cisme sağ tıklayıp «Ölçüyü sürgüye bağla ▸ Dönme açısı (°)» seçilirse z ekseni etrafındaki dönme bir sürgüye bağlanır; sürgü oynatılınca cisim döner.',
    },
  ],
  sagTik: [CISIM_MENUSU_ILK, CISIM_MENUSU],
  ilgili: [arac3BKonuKimligi('scale_3d'), arac3BKonuKimligi('select_move'), arac3BKonuKimligi('orbit')],
};

const buyutKucult: YardimKonusu = {
  id: arac3BKonuKimligi('scale_3d'),
  tur: 'arac',
  kategori: GRUP_3B.donusum,
  baslik: 'Büyüt ve Küçült',
  ozet: 'Cismin köşelerindeki tutamaçları sürükleyerek ya da hazır oranlarla cismi büyütür veya küçültür; taban zeminde kalır.',
  kademeler: panel3BKademeleri('scale_3d'),
  anahtarSozcukler: ['büyüt', 'küçült', 'ölçekle', 'kenarları iki katına çıkar', 'cismi büyüt', 'cismi küçült'],
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        '«Büyüt ve Küçült»ü seç ve bir cisme dokun; köşelerinde turuncu küçük küpler (tutamaçlar) belirir.',
        'Bir tutamacı dışarı doğru sürükle: Cisim büyür; içeri doğru sürükle: Küçülür.',
        'Alttaki «×2», «×1,5», «×½» düğmeleri cismi hazır oranlarla değiştirir. Çubuk «Kenarlar 2 katına çıktı» gibi yazar.',
      ],
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        '«Büyüt ve Küçült»ü seçin ve cisme tıklayın; cismin kutusunun 8 köşesinde turuncu tutamaçlar belirir.',
        'Bir tutamacı sürükleyin: cisim her yönde aynı oranda büyür ya da küçülür (oran 0,05 ile 50 arası). Taban merkezi yerinde kaldığı için cisim zeminde durur.',
        'Alt çubuk: «×2», «×1,5», «×½» düğmeleri ve «k =» kutusu (oranı yazıp Enter).',
        'Çubuk sonucun etkisini yazar: «Kenarlar 2 katına çıktı: hacim 8 kat, yüzey alanı 4 kat».',
      ],
      gorsel: g(
        '3b-buyut-kucult-oran.webp',
        'Kenarlar k katına çıkınca hacim k³, yüzey alanı k² katına çıkar; çubuk bunu yazar.',
        'Kademe: Ortaokul. 3D görünüm; kenarı 2 br küp seçili, Büyüt ve Küçült etkin, tutamaçlar görünüyor; «×2»ye basılmış ve alt çubukta «Kenarlar 2 katına çıktı: hacim 8 kat, yüzey alanı 4 kat» yazıyor.',
        OL,
      ),
    },
    {
      baslik: 'Bilmeniz gerekenler',
      kademeler: OL,
      maddeler: [
        'Yüzey seçim kipinde tutamaçlar seçili yüzün köşelerinde çıkar ve yalnız o yüz büyür; cismin biçimi değişir.',
        'Sağ tık > «Ölçme» ile hacim ya da alan istendiyse çubuk yazısı onlarla başlar.',
      ],
    },
  ],
  sagTik: [CISIM_MENUSU_ILK, CISIM_MENUSU],
  ilgili: [arac3BKonuKimligi('rotate_3d'), arac3BKonuKimligi('measure_edge')],
};

const yansit3B: YardimKonusu = {
  id: arac3BKonuKimligi('reflect_3d'),
  tur: 'arac',
  kategori: GRUP_3B.donusum,
  baslik: 'Yansıt (3B)',
  ozet: 'Seçili cismi bir koordinat düzlemine göre yansıtır; ayna görüntüsü mor renkli bir kopya olarak eklenir.',
  kademeler: panel3BKademeleri('reflect_3d'),
  anahtarSozcukler: ['yansıt', 'düzleme göre yansıma', 'ayna görüntüsü', 'simetrik cisim', 'xy düzlemi'],
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Yansıtılacak cismi seçin ve «Yansıt»ı seçin (cisim yoksa çubuk «Önce bir cisim seçin» der).',
        'Alt çubukta düzlemi seçin: «xy düzlemi (z = c)», «xz düzlemi (y = c)» ya da «yz düzlemi (x = c)»; «c =» kutusuna düzlemin yerini yazın (varsayılan xy düzlemi, c = 0). Seçilen düzlem sahnede yarı saydam bir kare olarak görünür.',
        '«Yansıt»a basın: her seçili cismin mor renkli ayna kopyası «… (yansıma)» adıyla eklenir ve seçilir.',
      ],
      gorsel: g(
        '3b-yansit-duzlem.webp',
        'Seçilen düzlem yarı saydam görünür; ayna kopyası mor renkle eklenir.',
        'Kademe: Lise. 3D görünüm, eksenler açık; Kare Piramit (2; 0; 0) civarında. Yansıt etkin, «yz düzlemi (x = c)» seçili, c = 0; düzlem görünüyor ve «Yansıt»a basılmış: mor kopya (−2; 0; 0) civarında.',
      ),
    },
    {
      baslik: 'Bilmeniz gerekenler',
      maddeler: [
        'Varsayılan xy düzlemi (z = 0) zemindir: zeminde duran cisim zeminin altına yansır. Yana yansıma için xz ya da yz düzlemini seçin.',
        'Kopya asıl cisme bağlı değildir; asıl cisim sonradan değişirse kopya değişmez.',
      ],
    },
  ],
  sagTik: [CISIM_MENUSU],
  ilgili: [arac3BKonuKimligi('translate_3d'), arac3BKonuKimligi('rotate_3d'), 'arac-reflect'],
};

const otele3B: YardimKonusu = {
  id: arac3BKonuKimligi('translate_3d'),
  tur: 'arac',
  kategori: GRUP_3B.donusum,
  baslik: 'Ötele (3B)',
  ozet: 'Seçili cismi bir vektör (Δx, Δy, Δz) kadar öteler; ötelenmiş kopya mor renkle eklenir ve bir okla gösterilir.',
  kademeler: panel3BKademeleri('translate_3d'),
  anahtarSozcukler: ['ötele', 'öteleme', 'vektör kadar kaydır', 'cismi kopyala ve taşı', 'Δx Δy Δz'],
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      adimlar: [
        'Ötelenecek cismi seçin ve «Ötele»yi seçin.',
        'Alt çubuktaki «Δx =», «Δy =», «Δz =» kutularına vektörü yazın (varsayılan 4, 0, 0).',
        '«Ötele»ye basın: her seçili cismin ötelenmiş kopyası «… (öteleme)» adıyla mor renkle eklenir ve seçilir.',
        'Asıl cisim ya da kopya bu araçta seçiliyken ikisinin merkezini birleştiren mor bir ok görünür.',
      ],
      gorsel: g(
        '3b-otele-ok.webp',
        'Ötelenmiş kopya ile asıl cismin merkezleri mor bir okla birleştirilir.',
        'Kademe: Ortaokul. 3D görünüm; Küp (0; 0; 0) civarında; Ötele etkin, Δx = 4, Δy = 2, Δz = 0; «Ötele»ye basılmış: mor kopya ve iki merkezi birleştiren ok görünsün.',
      ),
    },
    {
      baslik: 'Bilmeniz gerekenler',
      maddeler: [
        'Bu araçta sahnede tutamaç yoktur; vektör kutulara yazılır. Cismi elle taşımak için Taşı aracını kullanın.',
        'Kopya asıl cisme bağlı değildir.',
      ],
    },
  ],
  sagTik: [CISIM_MENUSU],
  ilgili: [arac3BKonuKimligi('reflect_3d'), arac3BKonuKimligi('select_move'), 'arac-translate'],
};

/* ------------------------------------------------------------------ Ölçme ve İnceleme */

const yuzuSec: YardimKonusu = {
  id: arac3BKonuKimligi('inspect'),
  tur: 'arac',
  kategori: GRUP_3B.olcme,
  baslik: 'Yüzü Seç ve Renklendir',
  ozet: 'Cismin bir yüzüne tıklayınca yüzü seçer ve adını gösterir; yüz paletten renklendirilir, karşı yüz de boyanabilir.',
  kademeler: panel3BKademeleri('inspect'),
  anahtarSozcukler: ['yüzü seç', 'yüzü boya', 'renklendir', 'yüz alanı', 'karşılıklı yüzler', 'taban', 'yan yüz'],
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        '«Yüzü Seç ve Renklendir»i seç.',
        'Cismin bir yüzüne dokun: Yüz parlar ve alttaki çubuk yüzün adını yazar (ör. «Küp 1: Ön Yüz seçili»).',
        'Alttaki renklerden birine dokun: Yüz o renge boyanır.',
        '«Karşı yüzü de boya» karşısındaki yüzü de aynı renge boyar; «Rengi kaldır» boyayı siler.',
      ],
      gorsel: g(
        '3b-yuzu-sec-ilkokul.webp',
        'Seçilen yüz boyanır; karşısındaki yüz de aynı renge boyanabilir.',
        'Kademe: İlkokul. 3D görünüm; Küp seçili; Yüzü Seç ve Renklendir etkin; Ön Yüz kırmızıya, «Karşı yüzü de boya» ile Arka Yüz de kırmızıya boyanmış; alt çubukta «Küp 1: Ön Yüz seçili» ve renkler görünsün.',
        ILK,
      ),
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        '«Yüzü Seç ve Renklendir»i seçin.',
        'Bir yüze tıklayın: yüz vurgulanır, yüzün ortasında alanı yazılır («Alan = 12 br²», yuvarlanmışsa «Alan ≈ 7,07 br²»), alt çubuk «Küp 1: Ön Yüz seçili» der.',
        'Alt çubuktaki dokuz renkten birine tıklayın («Yüzü … yap»).',
        '«Karşı yüzü de boya» karşı yüzü aynı renge boyar (önce bir renk seçilmelidir); «Rengi kaldır» boyayı siler.',
      ],
      gorsel: g(
        '3b-yuzu-sec-alan.webp',
        'Seçilen yüzün ortasında alanı yazılır; yüz paletten boyanır.',
        'Kademe: Ortaokul. 3D görünüm; 4 × 3 × 2 Dikdörtgen Prizma; Yüzü Seç ve Renklendir ile Üst Taban seçilmiş, «Alan = 12 br²» etiketi görünüyor; alt çubukta renkler, «Karşı yüzü de boya», «Rengi kaldır».',
        OL,
      ),
    },
    {
      baslik: 'Bilmeniz gerekenler',
      kademeler: OL,
      maddeler: [
        'Karşı yüz küp ve prizmalarda (alt–üst, ön–arka, sol–sağ), üçgen prizmada (ön–arka üçgen, sol–sağ dikdörtgen) ve silindirde (iki daire) vardır; piramit, koni ve kürede yoktur.',
        'Silindir ve koninin yan yüzü, kürenin yüzeyi ince parçalardan oluşur: tıklama yalnız bir parçayı seçer ve boyar.',
        'Aynı renk seçenekleri Bağlamlar’daki «Seçili Yüz» kartında da vardır («Rengi Kaldır», «Seçimi Bırak»).',
        'Yüz seçimini bırakmak için «Seçimi Bırak»a basın ya da sol üstteki seçim kiplerinden «Nesne»yi seçin. Ölçümler kapalıysa (Ayrıntılı / Sade) alan yazısı görünmez.',
      ],
    },
  ],
  sagTik: [CISIM_MENUSU_ILK, CISIM_MENUSU],
  ilgili: [arac3BKonuKimligi('measure_edge'), arac3BKonuKimligi('show_faces'), arac3BKonuKimligi('unfold')],
};

const uzunlukOlcme3B: YardimKonusu = {
  id: arac3BKonuKimligi('measure_edge'),
  tur: 'arac',
  kategori: GRUP_3B.olcme,
  baslik: 'Uzunluk Ölçme (3B)',
  ozet: 'Cismin bir ayrıtına tıklayınca uzunluğunu birim (br) olarak yazar; aynı ayrıta yeniden tıklayınca etiket kalkar.',
  kademeler: panel3BKademeleri('measure_edge'),
  anahtarSozcukler: ['ayrıt ölç', 'kenar uzunluğu', 'uzunluk ölçme', 'ayrıt uzunluğu', 'cismin kenarı'],
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        '«Uzunluk Ölçme»yi seç; cisimlerin ayrıtları belirgin çizilir.',
        'Bir ayrıta dokun: Ortasında uzunluğu birim (br) olarak yazılır. Tam sayı değilse «yaklaşık» denir.',
        'Aynı ayrıta yeniden dokunursan yazı kalkar; «Tümünü temizle» bütün yazıları siler.',
      ],
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        '«Uzunluk Ölçme»yi seçin; ayrıtlar «Ayrıtları Göster» kapalı olsa da çizilir.',
        'Bir ayrıta tıklayın: ortasında «4 br» ya da «≈ 3,46 br» gibi bir etiket belirir (2 ondalık; Ayarlar’daki «Ölçüleri tam sayı yaz» açıksa tam sayı). Etiketin kenarı cismin rengindedir.',
        'Aynı ayrıta yeniden tıklamak etiketi kaldırır; alt çubuk «… ayrıt ölçüldü» der, «Tümünü temizle» (ya da Esc) hepsini siler.',
      ],
      gorsel: g(
        '3b-uzunluk-olcme-ayrit.webp',
        'Tıklanan ayrıtın uzunluğu ortasında yazılır.',
        'Kademe: Ortaokul. 3D görünüm; 4 × 3 × 2 Dikdörtgen Prizma; Uzunluk Ölçme ile üç farklı yöndeki ayrıta tıklanmış: «4 br», «3 br», «2 br» etiketleri ve alt çubukta «3 ayrıt ölçüldü».',
        OL,
      ),
    },
    {
      baslik: 'Bilmeniz gerekenler',
      kademeler: OL,
      maddeler: [
        'Ölçüm etiketleri proje dosyasına kaydedilmez; cisim silinince etiketleri de gider.',
        'Silindir ve koninin daire kenarı kısa parçalardan oluşur: tıklama yalnız küçük bir parçayı ölçer. Kürenin ayrıtı yoktur.',
        'Ölçümler kapalıysa yeni ölçüm onları yeniden açar.',
      ],
    },
  ],
  sagTik: [CISIM_MENUSU_ILK, CISIM_MENUSU],
  ilgili: [arac3BKonuKimligi('inspect'), arac3BKonuKimligi('show_edges'), arac3BKonuKimligi('scale_3d')],
};

const acinim: YardimKonusu = {
  id: arac3BKonuKimligi('unfold'),
  tur: 'arac',
  kategori: GRUP_3B.olcme,
  baslik: 'Açınım',
  ozet: 'Seçili cismin yüzeylerini açarak açınımını gösterir; üstteki şeritten adım adım açılır ve kapanır.',
  kademeler: panel3BKademeleri('unfold'),
  anahtarSozcukler: ['açınım', 'cismin açınımı', 'küpün açınımı', 'prizmanın açınımı', 'yüzeyleri aç', 'aç kapa'],
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      kademeler: ILK,
      adimlar: [
        'Bir cismi seç (küp, prizmalar ya da silindir).',
        'Paneldeki «Açınım»a dokun: Cisim biraz açılır ve sahnenin üstünde açınım çubuğu görünür.',
        'Oynat düğmesine bas: Cisim yavaşça açılır. «Açınım oranı» çubuğunu sürükleyerek adım adım aç ya da kapat.',
        '«Kapalı» cismi kapatır, «Tam açık» bütünüyle açar.',
      ],
      gorsel: g(
        '3b-acinim-ilkokul-kup.webp',
        'Küp açılınca altı kareden oluşan açınımı görünür.',
        'Kademe: İlkokul. 3D görünüm; Küp seçili ve açınım çubuğunda oran %60; yüzler menteşe gibi açılıyor; çubukta oynat düğmesi, «Açınım oranı», «Kapalı», «Tam açık» görünsün.',
        ILK,
      ),
    },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      adimlar: [
        'Bir cisim seçin: küp, dikdörtgen ya da kare prizma, üçgen prizma, kare piramit, silindir ya da koni.',
        'Ölçme ve İnceleme grubundaki «Açınım» satırına basın: cisim kapalıysa %25 açılır. Hiçbir cisim seçili değilse ilk uygun cisim seçilir; açmak için yeniden basın.',
        'Üstteki «… açınımı» çubuğunu kullanın: «Açılışı oynat» (2,6 saniyede tam açar; tam açıkken «Kapanışı oynat», oynarken «Durdur»), «Açınım oranı» kaydırıcısı, «Kapalı», «Tam açık», geniş ekranda «%10 aç» / «%10 kapat» ve «Sürgüye bağla».',
        'Bağlamlar’daki «Açınım» kartı da aynı denetimleri ve «Yarı Açık» düğmesini sunar.',
      ],
      gorsel: g(
        '3b-acinim-serit.webp',
        'Açınım çubuğuyla cisim adım adım açılır; açınım bir sürgüye bağlanıp canlandırılabilir.',
        'Kademe: Ortaokul. 3D görünüm; Üçgen Prizma seçili, açınım oranı %50; üstte «Üçgen Prizma 1 açınımı %50», «Açılışı oynat», «Açınım oranı», «Kapalı», «Tam açık», «Sürgüye bağla» görünsün.',
        OL,
      ),
    },
    {
      baslik: 'Bilmeniz gerekenler',
      kademeler: OL,
      maddeler: [
        'Kürenin ve dönel cismin açınımı yoktur; onlar seçiliyken satır bir şey yapmaz.',
        'Açınım çubuğu, açınımı olan bir cisim seçili kaldıkça görünür; kapatmak için «Kapalı»ya basın ya da kaydırıcıyı 0’a getirin.',
        '«Sürgüye bağla» bir t sürgüsü açar (0 kapalı, 1 açık); sürgüyü oynatarak açılmayı canlandırabilirsiniz. Açılmaya başlamış cisim Mıknatısa katılmaz.',
        'Sistemde «hareketi azalt» ayarı açıksa oynatma doğrudan sona atlar.',
      ],
    },
  ],
  sagTik: [CISIM_MENUSU_ILK, CISIM_MENUSU],
  ilgili: [arac3BKonuKimligi('create_cube'), arac3BKonuKimligi('kare_prizma'), arac3BKonuKimligi('create_cylinder'), 'kesfet-3b'],
};

/* ------------------------------------------------------------------ Cisim Özellikleri (anahtarlar) */

function katmanKonusu(id: Tool3DTreeId, baslik: string, ozet: string, anahtar: string[], ilk: string[], ol: string[], gorsel?: YardimGorseli): YardimKonusu {
  const kademeler = panel3BKademeleri(id);
  const bolumler: YardimBolumu[] = [];
  if (kademeler.includes('ilkokul')) bolumler.push({ baslik: 'Nasıl kullanılır', kademeler: ILK, maddeler: ilk });
  bolumler.push({ baslik: 'Nasıl kullanılır', kademeler: OL, maddeler: ol, ...(gorsel ? { gorsel } : {}) });
  return {
    id: arac3BKonuKimligi(id),
    tur: 'arac',
    kategori: GRUP_3B.ozellikler,
    baslik,
    ozet,
    kademeler,
    anahtarSozcukler: anahtar,
    bolumler,
    sagTik: [...(kademeler.includes('ilkokul') ? [BOS_ALAN_3B_ILK] : []), BOS_ALAN_3B],
    ilgili: [arac3BKonuKimligi('show_vertices'), arac3BKonuKimligi('show_edges'), arac3BKonuKimligi('show_faces')].filter((k) => k !== arac3BKonuKimligi(id)),
  };
}

const koseleriGoster = katmanKonusu(
  'show_vertices',
  'Köşeleri Göster',
  'Cisimlerin köşe noktalarını işaretler ya da işaretleri kaldırır.',
  ['köşeleri göster', 'köşe sayısı', 'köşe noktaları', 'cismin köşeleri'],
  [
    'Panelde «Köşeleri Göster»e dokun: Cisimlerin köşelerinde küçük noktalar belirir ya da kaybolur.',
    'Köşeleri sayarak cismin kaç köşesi olduğunu bul; Bağlamlar’daki «Cismin Özellikleri» kartıyla karşılaştır.',
  ],
  [
    'Satır bir aç / kapa anahtarıdır (açıkken işaretli); bütün cisimlere birlikte uygulanır. Başlangıçta açıktır.',
    'Noktalar çok yüzlülerin köşelerinde ve koninin tepesinde çizilir; küre ve silindirde köşe noktası yoktur.',
    '«Nokta» seçim kipinde köşeler bu anahtar kapalı olsa da görünür.',
    'Aynı seçenek boş alanın sağ tık menüsünde «Görünüm Ayarları ▸ Köşeleri Göster» olarak da vardır.',
  ],
  g(
    '3b-koseleri-goster.webp',
    'Köşeleri Göster açıkken çok yüzlülerin köşeleri ve koninin tepesi işaretlenir.',
    'Kademe: Ortaokul. 3D görünüm, izometrik bakış; Küp, Kare Piramit ve Koni yan yana. «Köşeleri Göster» açık, «Yüzleri Göster» açık; köşe noktaları belirgin.',
    OL,
  ),
);

const ayritlariGoster = katmanKonusu(
  'show_edges',
  'Ayrıtları Göster',
  'Cisimlerin ayrıtlarını çizgiyle gösterir ya da gizler.',
  ['ayrıtları göster', 'ayrıt sayısı', 'kenarları göster', 'tel kafes'],
  [
    'Panelde «Ayrıtları Göster»e dokun: Cisimlerin ayrıtları çizgiyle belirginleşir ya da kaybolur.',
    'Ayrıtları sayarak cismin kaç ayrıtı olduğunu bul.',
  ],
  [
    'Satır bir aç / kapa anahtarıdır; bütün cisimlere uygulanır ve başlangıçta açıktır.',
    'Uzunluk Ölçme aracı seçiliyken ayrıtlar bu anahtar kapalı olsa da çizilir.',
    'Yüzleri Göster’i kapatıp yalnız ayrıtları bırakmak cismin iskeletini (tel kafes görünümü) verir.',
  ],
  g(
    '3b-ayritlari-goster.webp',
    'Ayrıtları Göster açıkken cisimlerin ayrıtları çizgiyle belirginleşir.',
    'Kademe: Ortaokul. 3D görünüm; Üçgen Prizma ve Dikdörtgen Prizma. İki kare: «Ayrıtları Göster» açık ve kapalı hâli yan yana.',
    OL,
  ),
);

const yuzleriGoster = katmanKonusu(
  'show_faces',
  'Yüzleri Göster',
  'Cisimlerin yüzlerini renkli gösterir ya da gizler.',
  ['yüzleri göster', 'yüz sayısı', 'saydam cisim', 'cismin içi'],
  [
    'Panelde «Yüzleri Göster»e dokun: Cisimlerin yüzleri renkli görünür ya da kaybolur.',
    'Yüzleri kapatınca yalnız ayrıtlar ve köşeler kalır; cismin içini görebilirsin.',
  ],
  [
    'Satır bir aç / kapa anahtarıdır; bütün cisimlere uygulanır ve başlangıçta açıktır.',
    'Tek bir cismin saydamlığı için Bağlamlar’daki «Saydamlık» kaydırıcısını kullanın.',
  ],
  g(
    '3b-yuzleri-gizle-iskelet.webp',
    'Yüzler gizlenince cisimlerin ayrıtları ve köşeleri kalır.',
    'Kademe: Ortaokul. 3D görünüm; Küp ve Üçgen Prizma; «Yüzleri Göster» kapalı, «Ayrıtları Göster» ve «Köşeleri Göster» açık.',
    OL,
  ),
);

/* ------------------------------------------------------------------ Görünüm */

const zeminIzgarasi: YardimKonusu = {
  id: arac3BKonuKimligi('show_grid'),
  tur: 'arac',
  kategori: GRUP_3B.gorunum,
  baslik: 'Zemin Izgarası',
  ozet: 'Zemindeki kareli ızgarayı açar ya da kapatır.',
  kademeler: panel3BKademeleri('show_grid'),
  anahtarSozcukler: ['zemin ızgarası', 'kareli zemin', 'ızgarayı gizle', 'zemin'],
  bolumler: [
    { baslik: 'Nasıl kullanılır', kademeler: ILK, maddeler: ['Panelde «Zemin Izgarası»na dokun: Kareli zemin görünür ya da kaybolur.', 'Mıknatıs cisimleri zeminin karelerine oturtur; ızgara kapalıyken karelere oturtmaz.'] },
    {
      baslik: 'Nasıl kullanılır',
      kademeler: OL,
      maddeler: [
        'Satır bir aç / kapa anahtarıdır. Izgara −24 ile 24 br arasında 1 br’lik karelerden oluşur; her 5 br’de bir çizgi koyudur.',
        'Mıknatıs yalnız ızgara görünürken ızgaraya yapıştırır.',
        'Aynı anahtar boş alanın sağ tık menüsünde «Zemini Göster (Izgara)» olarak da vardır.',
      ],
      gorsel: g(
        '3b-zemin-izgarasi.webp',
        'Zemin ızgarası 1 br’lik karelerden oluşur; her 5 br’de bir çizgi koyudur.',
        'Kademe: Ortaokul. 3D görünüm, üstten eğik bakış; Zemin Izgarası açık, eksenler kapalı; zemine Tıkla Ekle ile kenarı 1 olan üç küp yan yana konmuş.',
        OL,
      ),
    },
  ],
  sagTik: [BOS_ALAN_3B_ILK, BOS_ALAN_3B],
  ilgili: [arac3BKonuKimligi('show_axes'), arac3BKonuKimligi('yapisma')],
};

const eksenler3B: YardimKonusu = {
  id: arac3BKonuKimligi('show_axes'),
  tur: 'arac',
  kategori: GRUP_3B.gorunum,
  baslik: 'Eksenler',
  ozet: 'x, y ve z eksenlerini sayılarıyla birlikte açar ya da kapatır.',
  kademeler: panel3BKademeleri('show_axes'),
  anahtarSozcukler: ['eksenler', 'x y z ekseni', 'koordinat ekseni', 'üç boyutlu koordinat', 'orijin'],
  bolumler: [
    {
      baslik: 'Nasıl kullanılır',
      maddeler: [
        'Satır bir aç / kapa anahtarıdır (başlangıçta açık).',
        'x ekseni kırmızı, y ekseni yeşil, z ekseni mavidir; pozitif yön düz okla, negatif yön kesikli çizgiyle çizilir; eksenlerde sayılar ve orijinde bir nokta vardır.',
        'Aynı anahtar boş alanın sağ tık menüsünde «Eksenleri Göster» olarak da vardır.',
        'Cisimlerin konumu Bağlamlar’daki «Konum» kartında bu eksenlere göre (tabanın merkezi) yazılır.',
      ],
      gorsel: g(
        '3b-eksenler.webp',
        'x (kırmızı), y (yeşil) ve z (mavi) eksenleri sayılarıyla gösterilir.',
        'Kademe: Lise. 3D görünüm, izometrik bakış; Eksenler ve Zemin Izgarası açık; (2; 1; 0) konumunda bir küp.',
      ),
    },
  ],
  sagTik: [BOS_ALAN_3B],
  ilgili: [arac3BKonuKimligi('show_grid'), arac3BKonuKimligi('view_isometric')],
};

function kameraKonusu(id: Tool3DTreeId, baslik: string, ozet: string, anahtar: string[], ilk: string, ol: string, gorsel?: YardimGorseli): YardimKonusu {
  const kademeler = panel3BKademeleri(id);
  return {
    id: arac3BKonuKimligi(id),
    tur: 'arac',
    kategori: GRUP_3B.gorunum,
    baslik,
    ozet,
    kademeler,
    anahtarSozcukler: [...anahtar, 'kamera açısı', 'bakış açısı', 'hazır görünüm'],
    bolumler: [
      ...(kademeler.includes('ilkokul') ? [{ baslik: 'Nasıl kullanılır', kademeler: ILK, metin: ilk }] : []),
      {
        baslik: 'Nasıl kullanılır',
        kademeler: OL,
        metin: `${ol} Satıra basmak kamerayı hemen o konuma alır; yakınlığı %100’e getirir ve kaydırmayı sıfırlar. Aynı görünümler sol üstteki görünüm küpünden ve boş alanın sağ tık menüsünden («Görünüm Ayarları ▸») de seçilir.`,
        ...(gorsel ? { gorsel } : {}),
      },
    ],
    ilgili: [arac3BKonuKimligi('view_front'), arac3BKonuKimligi('view_top'), arac3BKonuKimligi('view_right'), arac3BKonuKimligi('view_isometric'), arac3BKonuKimligi('orbit')].filter((k) => k !== arac3BKonuKimligi(id)),
  };
}

const ondenGorunum = kameraKonusu(
  'view_front',
  'Önden Görünüm',
  'Kamerayı sahnenin tam önüne alır.',
  ['önden görünüm', 'önden bakış', 'ön görünüş'],
  'Panelde «Önden Görünüm»e dokun: Cisimlere tam önden bakarsın.',
  'Kamera tam önden (yatay) bakar; cisimlerin önden görünüşünü incelemek içindir.',
  g(
    '3b-onden-ustten-gorunum.webp',
    'Aynı yapının önden ve üstten görünüşleri farklıdır.',
    'Kademe: Ortaokul. 3D görünüm; birim küplerden L biçimli bir yapı (4 küp). İki kare: «Önden Görünüm» ve «Üstten Görünüm» seçilmiş hâlleri yan yana.',
    OL,
  ),
);
const usttenGorunum = kameraKonusu(
  'view_top',
  'Üstten Görünüm',
  'Kamerayı tam üste alır; cisimlerin tabanları görünür.',
  ['üstten görünüm', 'üstten bakış', 'kuş bakışı', 'taban görünüşü'],
  'Panelde «Üstten Görünüm»e dokun: Cisimlere tam yukarıdan bakarsın.',
  'Kamera yukarıdan (85° eğimle) bakar; tabanları ve yapıların üstten görünüşünü incelemek içindir.',
  g(
    '3b-ustten-gorunum.webp',
    'Üstten görünümde cisimlerin tabanları görünür.',
    'Kademe: Ortaokul. 3D görünüm; Silindir, Küp ve Üçgen Prizma yan yana; «Üstten Görünüm» seçilmiş: daire, kare ve üçgen tabanlar görünsün.',
    OL,
  ),
);
const sagdanGorunum = kameraKonusu(
  'view_right',
  'Sağdan Görünüm',
  'Kamerayı sahnenin sağ yanına alır.',
  ['sağdan görünüm', 'yandan görünüm', 'yan görünüş'],
  'Panelde «Sağdan Görünüm»e dokun: Cisimlere sağ yandan bakarsın.',
  'Kamera sağ yandan (yatay) bakar.',
  g(
    '3b-sagdan-gorunum.webp',
    'Sağdan görünümde yapının sağ yan görünüşü incelenir.',
    'Kademe: Ortaokul. 3D görünüm; birim küplerden basamak biçimli bir yapı (1, 2 ve 3 küp yüksekliğinde üç sütun). «Sağdan Görünüm» seçilmiş.',
    OL,
  ),
);
const izometrikGorunum = kameraKonusu(
  'view_isometric',
  'İzometrik Görünüm',
  'Üç yüzü birden gösteren eğik bakışa geçer.',
  ['izometrik görünüm', 'eğik bakış', 'üç yüzü birden gör', 'başlangıç görünümü'],
  'Panelde «İzometrik Görünüm»e dokun: Cisimlere yukarıdan ve yandan eğik bakarsın; üç yüzü birden görürsün.',
  'Kamera başlangıçtaki eğik bakışa (25° yukarıdan, −40° yandan) döner; cismin üç yüzü birden görünür.',
  g(
    '3b-izometrik-gorunum.webp',
    'İzometrik görünümde cismin üç yüzü birden görünür.',
    'Kademe: Ortaokul. 3D görünüm; Dikdörtgen Prizma (4 × 3 × 2). Önce başka bir açıya döndürülmüş, sonra «İzometrik Görünüm» seçilmiş: ön, sağ ve üst yüzler birlikte görünsün.',
    OL,
  ),
);

/* ------------------------------------------------------------------ dışa aktarım */

export const ARAC_KONULARI_3B: readonly YardimKonusu[] = [
  tasi, miknatis, dondurIncele, kaydir3B, sil3B,
  kup, kure, silindir, dikdortgenPrizma, karePrizma, ucgenPrizma, koni, piramit, donelCisim,
  cismiDondur, buyutKucult, yansit3B, otele3B,
  yuzuSec, uzunlukOlcme3B, acinim,
  koseleriGoster, ayritlariGoster, yuzleriGoster,
  zeminIzgarasi, eksenler3B, ondenGorunum, usttenGorunum, sagdanGorunum, izometrikGorunum,
];

/** Konu kimliğinden 3B satır kimliği ('arac-3b-create_cube' → 'create_cube'); 3B konusu değilse null */
export function konuKimligi3BSatiri(konuId: string): string | null {
  return konuId.startsWith('arac-3b-') ? konuId.slice('arac-3b-'.length) : null;
}
