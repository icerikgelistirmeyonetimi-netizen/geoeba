// Matematiksel Nesne ve Koordinat Tipleri

export type Point2D = {
  x: number;
  y: number;
};

export type ScreenPoint = {
  x: number;
  y: number;
};

/** Ölçüm yazısının ortak şekil grubuna bağlı, deformasyonda hizasını koruyan çapası. */
/**
 * Ölçüm etiketinin kayıklığı (dünya birimi). DOĞRUSAL ölçülerde (parça, çokgen kenarı, doğru, ışın,
 * uzunluk ölçümü) etiket merkezi ayrıca kenarın KENDİ EKSENİNE göre saklanır: `eksenBoyunca` orta
 * noktadan kenar boyunun kesri, `eksenDik` ÇİZGİNİN kendisinden işaretli dik uzaklık (dünya birimi).
 * Verildiğinde x/y yerine bunlar kullanılır; böylece kenar kısalıp uzadıkça ya da döndükçe yazı aynı
 * ORANDA ve çizgiye göre aynı yerde kalır (kullanıcı, 2026-09-25: "uzunluğu kısalttığımda yazı
 * orantısal olarak aynı eksende kaymıyor", "dik açıya kaydırdığımda uzunluk ölçümünü uzağa fırlatıyor").
 */
export interface LabelOffset extends Point2D {
  eksenBoyunca?: number;
  eksenDik?: number;
  /**
   * Sürükleme anında etiketin VARSAYILAN yerinin `eksenDik`i (dünya birimi, aynı işaretle). Varsayılan uzaklık
   * sonradan değişirse (uzunluk ölçümü kesikli çizgili kattan çizgi yanındaki yalın banda geçer ya da tersi,
   * eşitlik çentiği gelir) etiket aynı yanda kaldıkça bu farkla birlikte kayar; elle verilen kayıklık korunur,
   * yerleşim değişimi etiketi "uzak" saymaz (2026-09-25).
   */
  eksenDikTaban?: number;
}

export interface MeasurementLabelAnchor {
  /** Merkezi birlikte belirleyen noktalar; geometrik bağımlılık değildir. */
  pointIds: string[];
  /** Hizalama noktasının, noktaların aritmetik merkezine göre dünya birimindeki kayıklığı. */
  offset: Point2D;
  alignment: 'left' | 'center' | 'right';
  /** Sürükleme anındaki MUTLAK dünya konumu (yalnızca `ref` ile birlikte anlamlıdır). */
  base?: Point2D;
  /**
   * Sürükleme anındaki nokta konumları. Kullanıcı isteği: taşınmış ölçü yazısı, bir köşe ya da kenar
   * oynayınca YERİNDE kalır; yalnızca nesnenin TAMAMI aynı vektörle taşınırsa onunla birlikte gider.
   */
  ref?: { id: string; x: number; y: number }[];
}

export type ObjectType =
  | 'point'
  | 'segment'
  | 'line'
  | 'ray'
  | 'circle'
  | 'ellipse'
  | 'arc'
  | 'sector'
  | 'angle'
  | 'polygon'
  | 'function'
  | 'slider'
  | 'fraction'
  | 'pen'
  | 'text'
  | 'image'
  | 'checkbox'
  | 'button'
  | 'input_box'
  | 'measurement'
  | 'curve';

/** Taşınabilir ölçüm etiketlerinin türleri (nesne başına birden çok etiket olabilir). */
export type MeasurementKind =
  /** Nokta adı ve koordinatı (taşınabilir, gizlenemez) */
  | 'pointLabel'
  | 'measure'
  | 'length'
  | 'area'
  | 'perimeter'
  | 'angle'
  | 'arcLength'
  | 'radius'
  | 'chordLength'
  /** Yay ve daire diliminin MERKEZ AÇISI; alan/yay uzunluğundan bağımsız gizlenebilir. */
  | 'centralAngle';

/** Çokgen kenarı etiketi için anahtar üretir: 0. kenar -> 'edge0'. */
export const edgeLabelKey = (index: number) => `edge${index}`;

export interface BaseMathObject {
  id: string;
  type: ObjectType;
  label: string;
  showLabel: boolean;
  color: string;
  visible: boolean;
  locked?: boolean;
  selected?: boolean;
  createdAt: number;
  /**
   * Ölçüm etiketlerinin varsayılan konumdan DÜNYA birimi cinsinden kayıklığı.
   * Kayıklık şekle GÖRE tutulduğu için şekil taşındığında etiket de onunla birlikte gider.
   */
  labelOffsets?: Record<string, LabelOffset>;
  /** Uzaklaştırılmış ölçüm yazılarının ortak şekil merkezine bağlı konumları. */
  labelAnchors?: Record<string, MeasurementLabelAnchor>;
  /**
   * Ölçü etiketinin ELLE YAZILMIŞ metni (sağ tık > Etiketi düzenle…); anahtar labelOffsets ile aynıdır
   * ('area', 'length', 'edge0', 'angle'…). Varsa hesaplanan yazının yerine geçer; silinince hesaplanan yazı döner.
   */
  labelTexts?: Record<string, string>;
  /**
   * Köklü gösterimi AÇIK uzunluk etiketleri; anahtar labelOffsets ile aynıdır ('length', 'edge0', 'measure'). İki ucu
   * kılavuz noktasında olan uzunluk bu etikette kesin kareköklü yazılır (√13 br); sağ tık > "Köklü gösterimi aç"
   * (kokluGosterim.ts; kullanıcı, 2026-10-30: "köklü gösterim ise tercihe bağlı"). İlkokulda uygulanmaz.
   */
  kokluEtiketler?: string[];
  /** Nesne hareket ettikçe ekranda kalıcı iz bırakır mı (GeoGebra Show Trace) */
  showTrace?: boolean;
  /**
   * Yalnızca ÖLÇMEK için kurulmuş şekil (Alanı Bul, Çevre Hesapla gibi araçlar var olan noktaları kullanır).
   * Silinince kendi noktalarını GÖTÜRMEZ: noktalar kullanıcınındır.
   */
  olcumSekli?: boolean;
  /**
   * Dönüşüm görüntüsü (Yansıt / Öteleme araçları): Nesneler listesinde adın yanına türü yazılır
   * (alan uzmanı, 4. tur: "yansıma ve öteleme görüntülerinin ikisi de A', B', C'").
   */
  donusum?: 'yansima' | 'oteleme';
  /** İnşa sonucu ile birlikte çizilen cetvel/pergel adımları ve eşlik ilişkileri. */
  /**
   * İnşa süsü (math/insaGosterimi.ts). `adimlar`: pergel adımları (çemberler, kesişim noktaları) da çizilsin mi?
   * Açıortay ve orta dikmede varsayılan kapalıdır (TEGM geri bildirimi, Kasım 2026: yardımcı çizimler kalabalık ediyor).
   */
  insaGosterimi?: { tur: 'midpoint' | 'perp_bisector' | 'perpendicular' | 'angle_bisector'; pointIds: string[]; adimlar?: boolean };
}

export interface PointObject extends BaseMathObject {
  /**
   * Kaydırıcıya bağlanmadan önceki konum (bağ kurulurken yazılır). Bağ geçici olarak kapatılınca nokta buraya döner
   * (kullanıcı, 25.10.2026: "bağ kaldırıldığında varsayılan konumuna dönse"); bağ kalıcı olarak çözülünce silinir.
   */
  preBindingPosition?: { x: number; y: number };
  /** Kaydırıcıya bağlanmadan önceki sabit dönme açısı (açıyla çizilmiş yayın yön noktası); preBindingPosition gibi. */
  preBindingDegrees?: number;
  /**
   * İfadeli nokta: koordinatlar kaydırıcı ve fonksiyon içeren ifadelerdir ("a + h", "f(a + h)"); her değişiklikte yeniden
   * hesaplanır (math/fonksiyonAraligi.ifadeliNoktalariGuncelle). Limit benzetimi için (TEGM, Kasım 2026).
   */
  ifadeKonumu?: { x: string; y: string };
  /** Türkçe komutlarla kurulan canlı geometrik ilişkiler. */
  construction?:
    | { kind: 'foot'; sourceId: string; linePointIds: [string, string] }
    | { kind: 'midpoint'; pointIds: [string, string] }
    | { kind: 'tangent'; circleId: string; sourceId: string; branch: -1 | 1; direction?: boolean }
    | { kind: 'triangleVertex'; anchorId: string; sliderIds: [string, string, string]; vertex: 1 | 2; rotation: number; orientation: 1 | -1 }
    /** Kaydırıcının canlı yönettiği koordinat, uzunluk veya yönlü açı. */
    | { kind: 'sliderPoint'; sliderId: string; mode: 'x' | 'y' }
    | { kind: 'sliderPoint'; sliderId: string; mode: 'length'; anchorId: string; direction: Point2D }
    | { kind: 'sliderPoint'; sliderId: string; mode: 'angle'; anchorId: string; referenceId: string; radius: number; orientation: 1 | -1; maximumDegrees?: number }
    /** A + t·(B − A); t = m/(m+n) oranında bölme. */
    | { kind: 'ratio'; pointIds: [string, string]; t: number }
    /** throughId noktasından geçen, AB'ye paralel/dik doğrunun ikinci noktası (|AB| kadar ötede). */
    | { kind: 'direction'; throughId: string; linePointIds: [string, string]; mode: 'parallel' | 'perpendicular' }
    /** ∠(P1, V, P3) açıortayı üzerindeki nokta. */
    | { kind: 'bisector'; pointIds: [string, string, string] }
    /** İki nesnenin (doğru/ışın/parça, çember/yay/dilim, elips) index. kesişim noktası; kesişim yoksa son konumda kalır. */
    | { kind: 'intersection'; objectIds: [string, string]; index: number }
    /** Doğruya (axisPointIds), doğrusal fonksiyona (axisFunctionId), noktaya (centerId) veya eksene göre yansıma. */
    | {
        kind: 'reflect'; sourceId: string; axisPointIds?: [string, string]; centerId?: string; axis?: 'x' | 'y' | 'y=x' | 'y=-x';
        /** Ayna doğrusal bir fonksiyonun grafiği (f(x) = 2x + 1); fonksiyon doğrusal değilken görüntü son yerinde bekler. */
        axisFunctionId?: string;
      }
    /**
     * Merkez noktası (centerId) ya da sabit merkez etrafında saat yönünün tersine döndürme. Sürgüye bağlanabilir (canlandırma):
     * sliderId varsa açı sliderSign · (kaydırıcının değeri) olur (sliderSign -1: saat yönünde); degrees yedek değerdir.
     */
    | { kind: 'rotate'; sourceId: string; centerId?: string; center?: Point2D; degrees: number; sliderId?: string; sliderVariableName?: string; sliderSign?: 1 | -1 }
    /**
     * Vektör (vectorPointIds: başlangıç → bitiş) ya da sabit vektör kadar öteleme. Bileşen kaydırıcısı verilmişse o bileşen
     * vector.x · (xSliderId değeri) / vector.y · (ySliderId değeri) olur (vector bileşeni katsayıdır: 1 ya da -1).
     * lengthSliderId: vektörün doğrultusu korunur, uzunluğu kaydırıcının değeri olur.
     */
    | { kind: 'translate'; sourceId: string; vectorPointIds?: [string, string]; vector?: Point2D; xSliderId?: string; ySliderId?: string; lengthSliderId?: string }
    /** Merkeze göre k katı (homotete). sliderId varsa k kaydırıcının değeridir (benzerlik oranı); factor yedek değerdir. */
    | { kind: 'dilate'; sourceId: string; centerId?: string; center?: Point2D; factor: number; sliderId?: string }
    /**
     * Kutupsal nokta: anchorId köşesinden `distance` uzaklıkta; doğrultusu referenceId noktasına göre (yoksa x ekseninden)
     * orientation · `degrees` kadar dönük. distanceSliderId / angleSliderId verilmişse uzaklık / açı kaydırıcıdan okunur.
     * Sürgülü üçgen (K-A-K, dik üçgen) ve özel dörtgenler bununla kurulur (commands/handlers/polygons/surgulu.ts).
     */
    | { kind: 'polar'; anchorId: string; referenceId?: string; distance: number; distanceSliderId?: string; degrees: number; angleSliderId?: string; orientation?: 1 | -1 }
    /**
     * A-K-A üçgeninin üçüncü köşesi: [firstId secondId] kenarına firstId'de firstDegrees, secondId'de secondDegrees açı yapan
     * iki ışının kesişimi (orientation: köşenin kenarın hangi yanında olduğu). Açıların toplamı 180°'ye ulaşınca üçgen
     * oluşmaz; nokta son geçerli konumunda bekler.
     */
    | { kind: 'asaVertex'; firstId: string; secondId: string; firstDegrees: number; firstSliderId?: string; secondDegrees: number; secondSliderId?: string; orientation: 1 | -1 }
    /**
     * Kenar sayısı kaydırıcıya bağlı düzgün çokgenin index. köşesi: ardışık iki köşesi firstId, secondId olan düzgün
     * n-genin köşesi; n kaydırıcının değeridir (math/duzgunCokgen.ts).
     */
    | { kind: 'regularVertex'; firstId: string; secondId: string; sliderId: string; index: number; orientation: 1 | -1 }
    /** Üçgenin ağırlık, çevrel, iç teğet veya diklik merkezi. */
    | { kind: 'triangleCenter'; pointIds: [string, string, string]; center: 'centroid' | 'circumcenter' | 'incenter' | 'orthocenter' };
  type: 'point';
  x: number;
  y: number;
  /**
   * 3B görünümdeki yükseklik (varsayılan 0). 2B görünüm üstten bakıştır ve z'yi yok sayar.
   * Kurulumlu ve nesne üzerindeki noktalarda z, `zEkseni.bagimliZleriHesapla` ile kaynaklardan türetilir.
   */
  z?: number;
  size?: number; // Nokta yarıçapı (piksel)
  isIndependent: boolean; // Bağımsız sürüklenebilir mi yoksa kesişim/bağımlı nokta mı
  /**
   * Nokta bir nesnenin ÜZERİNDE oluşturulduysa o nesnenin kimliği.
   * Sürüklendiğinde bu nesnenin üzerinden ayrılmaz; nesne silinirse nokta da silinir.
   */
  onObjectId?: string;
  dependsOn?: string[]; // Bağımlı olduğu nesne kimlikleri
  /** Nokta canlandırması açık mı (GeoGebra Animation On) */
  animating?: boolean;
  /** Nokta canlandırma hızı */
  animSpeed?: number;
  /** Canlandırma modu (salınan, artan, azalan, bir kez artan) */
  animMode?: 'oscillating' | 'increasing' | 'decreasing' | 'increasing_once';
  /** Yol üzerindeki parametre ilerlemesi (ör. 0..1 veya açı) */
  animProgress?: number;
}

export interface SegmentObject extends BaseMathObject {
  type: 'segment';
  startPointId: string;
  endPointId: string;
  thickness?: number;
  style?: 'solid' | 'dashed' | 'dotted';
  showLength?: boolean;
  unit?: 'cm' | 'br';
  /**
   * Bu parça bir açıyla BİRLİKTE, o açının kolu olarak çizildiyse açının kimliği (Açı aracı, "ABC açısını çiz").
   * Açının kendisi silinince, başka hiçbir nesnenin kullanmadığı bu kollar da gider (collectDependentIds).
   */
  armOfAngleId?: string;
  /** Elle konmuş eşitlik çentiği: 0 = işaretsiz, 1–8 = çizgi sayısı; yoksa otomatik (esitlikIsaretleri.ts). */
  equalityMark?: number;
}

export interface LineObject extends BaseMathObject {
  /** Tanım noktaları arasındaki sonlu mesafe; doğrunun/ışının toplam uzunluğu değildir. */
  showLength?: boolean;
  type: 'line';
  point1Id: string;
  point2Id: string;
  thickness?: number;
  style?: 'solid' | 'dashed';
  showEquation?: boolean;
}

export interface RayObject extends BaseMathObject {
  /** Tanım noktaları arasındaki sonlu mesafe; doğrunun/ışının toplam uzunluğu değildir. */
  showLength?: boolean;
  type: 'ray';
  startPointId: string;
  throughPointId: string;
  thickness?: number;
  style?: 'solid' | 'dashed';
}

export interface CircleObject extends BaseMathObject {
  type: 'circle';
  centerPointId: string;
  radiusPointId?: string; // Yarıçapı belirleyen ikinci nokta
  fixedRadius?: number; // Sabit yarıçaplı ise
  /** Bu nokta çembere KİLİTLENİRKEN yarıçap noktası olmaktan çıkarıldı; kilit çözülünce yarıçap ona geri verilir. */
  releasedRadiusPointId?: string;
  /**
   * Üç noktadan geçen (çevrel) çember: merkez ve yarıçap bu üç noktadan CANLI hesaplanır.
   * Verildiğinde centerPointId yok sayılır; noktalar sürüklendikçe çember yeniden kurulur.
   */
  throughPointIds?: string[];
  fillOpacity?: number;
  showArea?: boolean;
  showPerimeter?: boolean;
  /**
   * Yarıçap etiketi (r = |OT| = …). Verilmemişse alan/çevre etiketleriyle birlikte görünür;
   * etikete tıklamak false yazar, sağ tık menüsü geri açar (cemberYaricapiGorunur).
   */
  showRadius?: boolean;
  /** Denklemi tuvalde yazılır: (x − a)² + (y − b)² = r² (konikDenklemi.ts); denklemle çizilen çemberde açık gelir */
  showEquation?: boolean;
}

/**
 * Elips: merkez noktası ile yatay (a) ve dikey (b) yarıçaplar.
 * a = b olduğunda çemberle aynı şekli verir; ayrı bir tür olmasının nedeni
 * iki yarıçapın birbirinden bağımsız düzenlenebilmesidir.
 */
export interface EllipseObject extends BaseMathObject {
  type: 'ellipse';
  /** Kaydırıcıya bağlanmadan önceki özellik değerleri; bağ geçici olarak kapatılınca bunlara dönülür (PointObject.preBindingPosition gibi). */
  preBindingValues?: Partial<Record<'radiusX' | 'radiusY' | 'rotation', number>>;
  centerPointId: string;
  /** Yatay yarıçap (dünya birimi) */
  radiusX: number;
  /** Dikey yarıçap (dünya birimi) */
  radiusY: number;
  /** Saat yönünün tersine dönme açısı (derece) */
  rotation?: number;
  /** Özelliği canlı belirleyen kaydırıcının kimliği. */
  sliderBindings?: Partial<Record<'radiusX' | 'radiusY' | 'rotation', string>>;
  fillColor?: string;
  fillOpacity?: number;
  showArea?: boolean;
  showPerimeter?: boolean;
  /** Denklemi tuvalde yazılır (döndürülmemiş elipste): x²/a² + y²/b² = 1 (konikDenklemi.ts) */
  showEquation?: boolean;
}

/**
 * Yay: merkez + başlangıç noktası + yön noktası.
 * Yarıçapı |merkez-başlangıç| belirler; yön noktası yalnızca yayın açısını/yönünü verir.
 */
export interface ArcObject extends BaseMathObject {
  showRadius?: boolean;
  showChordLength?: boolean;
  type: 'arc';
  centerPointId: string;
  startPointId: string;
  directionPointId: string;
  thickness?: number;
  showArcLength?: boolean;
  /** Merkez açı yazısı görünür mü? (varsayılan: evet) */
  showCentralAngle?: boolean;
  /** Merkez açının dış (360° − iç) açısı gösterilir (sağ tık > İç açı / dış açı; çokgen açılarındaki reflex gibi) */
  centralAngleReflex?: boolean;
  /** Elle konmuş eşitlik çentiği: 0 = işaretsiz, 1–8 = çizgi sayısı; yoksa otomatik (esitlikIsaretleri.ts). */
  equalityMark?: number;
}

/** Daire dilimi (sektör): yay ile aynı üç nokta, ama içi dolu. */
export interface SectorObject extends BaseMathObject {
  showArcLength?: boolean;
  showRadius?: boolean;
  showChordLength?: boolean;
  type: 'sector';
  centerPointId: string;
  startPointId: string;
  directionPointId: string;
  fillColor?: string;
  fillOpacity?: number;
  showArea?: boolean;
  showPerimeter?: boolean;
  /** Merkez açı yazısı görünür mü? (varsayılan: evet) */
  showCentralAngle?: boolean;
  /** Merkez açının dış (360° − iç) açısı gösterilir (sağ tık > İç açı / dış açı; çokgen açılarındaki reflex gibi) */
  centralAngleReflex?: boolean;
  /** Elle konmuş eşitlik çentiği: 0 = işaretsiz, 1–8 = çizgi sayısı; yoksa otomatik (esitlikIsaretleri.ts). */
  equalityMark?: number;
}

export interface AngleObject extends BaseMathObject {
  type: 'angle';
  /** Bu açı ölçüsünü yöneten kaydırıcı; aynı kollardaki diğer açı ölçümlerini değiştirmez. */
  valueSliderId?: string;
  point1Id: string; // Açının bir kolundaki nokta
  vertexPointId: string; // Açının köşe noktası
  point3Id: string; // Açının diğer kolundaki nokta
  showValue?: boolean;
  arcRadius?: number;
  /**
   * true ise dar/geniş iç açı yerine onu tamamlayan DIŞ açı (360° - iç açı) gösterilir.
   * Örn. iç açı 72° iken dış açı 288° olarak çizilir ve yazılır.
   */
  reflex?: boolean;
  /** Elle konmuş eşitlik çentiği: 0 = işaretsiz, 1–8 = çizgi sayısı; yoksa otomatik (esitlikIsaretleri.ts). */
  equalityMark?: number;
}

export interface PolygonObject extends BaseMathObject {
  type: 'polygon';
  pointIds: string[]; // Sıralı köşe noktaları
  /**
   * Uzunluğu gösterilecek kenarların dizinleri. i. kenar, pointIds[i] ile pointIds[i+1]
   * arasındaki kenardır (son kenar pointIds[n-1] -> pointIds[0]).
   */
  edgeLabels?: number[];
  /** Kenar dizini ('0', '1', …; i. kenar pointIds[i] → pointIds[i+1]) → elle eşitlik çentiği (0 = işaretsiz, 1–8 çizgi). */
  edgeEqualityMarks?: Record<string, number>;
  fillColor?: string;
  fillOpacity?: number;
  showArea?: boolean;
  showPerimeter?: boolean;
  /**
   * Kenar sayısı kaydırıcıya bağlı düzgün çokgen: ilk iki köşe serbest, ötekiler `regularVertex` kurulumlu; köşe sayısı
   * kaydırıcının değerine eşlenir (math/duzgunCokgen.ts). orientation: köşelerin dönüş yönü.
   */
  regularSides?: { sliderId: string; orientation: 1 | -1 };
  /** Kenar sayısı kaydırıcıya bağlanmadan önceki kenar sayısı; bağ geçici kapatılınca çokgen bu sayıya döner. */
  preBindingSides?: number;
  /**
   * Düzgün olmayan çokgenin kenar sayısı sürgüye bağlanmadan önceki adı ve köşeleri; bağ geçici kapatılınca çokgen eski
   * biçimine döner. Köşeler ilk kenara göre yazılır: ilk köşe (0, 0), ikinci köşe (1, 0).
   */
  preBindingShape?: { label: string; koseler: Point2D[] };
}

export interface FunctionObject extends BaseMathObject {
  type: 'function';
  expression: string; // Örn: "2*x + 1" veya "a*x^2 + b"
  domain?: [number, number];
  color: string;
  thickness?: number;
  style?: 'solid' | 'dashed';
  /**
   * Noktalara uydurulmuş polinom (sağ tık "Noktalara polinom uydur…" / "… noktalarına polinom uydur" komutu): noktalar
   * taşınınca ifade yeniden hesaplanır (math/polinomUydurma.ts). `ifade` son uydurulan ifadedir; formül elle
   * değiştirilirse (expression ≠ ifade) ya da noktalar dereceye yetmeyecek kadar azalırsa bağ kendiliğinden çözülür.
   */
  uydurma?: { pointIds: string[]; derece: number; ifade: string };
  /**
   * Nitel özellikler kartı açık mı (tanım ve görüntü kümesi, artan/azalan, işaret, ekstremum, kökler, birebir/örten,
   * tek/çift, periyot; math/fonksiyonAnalizi.ts). Sağ tık "Nitel özellikleri göster" açar, kartın × düğmesi kapatır.
   */
  nitelOzellikler?: boolean;
  /**
   * Tanım aralığı: sınırlar sayı ya da kaydırıcı içeren ifade ("0", "t", "a + 1"); boş sınır o yönde sınırsızdır. Grafik
   * yalnız bu aralıkta çizilir; kapalı uç (varsayılan) dolu, açık uç boş daireyle gösterilir (math/fonksiyonAraligi.ts).
   */
  tanimAraligi?: { alt?: string; ust?: string; altKapali?: boolean; ustKapali?: boolean };
  /** Başka bir grafiğin dönüşüm görüntüsü (yansıma, öteleme, dönme): kaynak ya da ayna değişince ifade yenilenir. */
  goruntu?: GrafikGoruntusu;
}

type KaynaksizKural<T> = T extends { sourceId: string } ? Omit<T, 'sourceId'> : never;
/** Nokta kurulumlarındaki dönüşüm kuralının kaynaksız hâli (kaynak `GrafikGoruntusu.kaynakId`). */
export type DonusumKurali = KaynaksizKural<Extract<NonNullable<PointObject['construction']>, { kind: 'reflect' | 'rotate' | 'translate' | 'dilate' }>>;

/** Afin dönüşüm (x; y) → (a·x + b·y + e; c·x + d·y + f), [a, b, c, d, e, f] sırasıyla. */
export type AfinMatris = [number, number, number, number, number, number];

/**
 * Fonksiyon grafiğinin (ya da eğrinin) CANLI dönüşüm görüntüsü (math/grafikGoruntusu.ts). Görüntü yine y = g(x) biçiminde
 * yazılabiliyorsa fonksiyon, yazılamıyorsa (30° dönmüş parabol, y = x'e göre yansıma) eğri nesnesidir; ayna sürüklendikçe
 * aynı kimlikle biri ötekine dönüşebilir.
 */
export interface GrafikGoruntusu {
  kaynakId: string;
  kural: DonusumKurali;
  /** Fonksiyon biçimindeyken taşıdığı ad ("g"); eğriden fonksiyona dönünce yeniden kullanılır */
  ad: string;
  /** Kuralın son hesaplanan matrisi (kaynaktan görüntüye) */
  matris: AfinMatris;
  /** Fonksiyon: son hesaplanan ifade. Formül elle değiştirilirse (expression ≠ ifade) bağ çözülür. */
  ifade?: string;
  /** Eğri: çizilecek asıl grafik ve ondan görüntüye giden bileşik matris */
  kokId?: string;
  kokMatrisi?: AfinMatris;
}

export interface SliderObject extends BaseMathObject {
  type: 'slider';
  variableName: string; // Örn: 'a', 'b', 'm'
  /** Görünen ölçü adının kaynağıdır; geometrik bağımlılık oluşturmaz. */
  bindingTarget?: { objectId: string; propertyKey: string };
  /**
   * Geçici olarak kapatılmış bağ (sürgünün zincir simgesine tıklanınca; sliderBaginiAskiyaAl): şekil serbesttir, kaydırıcı
   * hangi şeklin hangi özelliğine bağlı olduğunu hatırlar; yeniden tıklanınca bağ kaydırıcının değeriyle kurulur.
   */
  suspendedBinding?: { objectId: string; propertyKey: string };
  /**
   * 3B cismin özelliğine bağ (cisimBaglari.ts): cisim 3B sahnesindedir, bağ kaydırıcıda tutulur. `ad` görünen ölçü adıdır
   * ("Küp 1: kenar uzunluğu"); `askida` bağ geçici olarak kapalı.
   */
  cisimBagi?: { cisimId: string; ozellik: 'kenar' | 'genislik' | 'derinlik' | 'yukseklik' | 'yaricap' | 'donme' | 'acinim' | 'donelAci'; ad: string; askida?: boolean };
  /** Cisim bağından önceki özellik değeri: bağ geçici kapatılınca cisim buna döner */
  cisimBagOncekiDeger?: number;
  min: number;
  max: number;
  step: number;
  value: number;
  /** Tuval üzerindeki çubuğun SOL UCUNUN dünya koordinatı. Yoksa panelde kalır, tuvale çizilmez. */
  x?: number;
  y?: number;
  /** Çubuğun dünya birimi cinsinden uzunluğu (varsayılan 4). */
  length?: number;
  sliderType?: 'number' | 'angle' | 'integer';
  animSpeed?: number;
  animMode?: 'oscillating' | 'increasing' | 'decreasing' | 'increasing_once';
}

export interface FractionObject extends BaseMathObject {
  type: 'fraction';
  numerator: number;
  denominator: number;
  x: number;
  y: number;
  radius: number;
  /** Daire (pasta), şerit ya da sayı doğrusu (alan uzmanı, 21.10.2026: kesir sayı doğrusunda da gösterilsin) */
  modelType: 'pie' | 'bar' | 'line';
}

export interface PenStrokeObject extends BaseMathObject {
  type: 'pen';
  points: Point2D[];
  thickness: number;
}

export type YaziHizasi = 'sol' | 'orta' | 'sag';

export interface TextObject extends BaseMathObject {
  type: 'text';
  text: string;
  x: number;
  y: number;
  fontSize?: number;
  /**
   * Kartın yazı genişliği (ekran pikseli, yazı ölçeği 1'de): yazı bu genişlikte sözcük sınırından alt satıra geçer.
   * Kartın sağ kenarındaki tutamakla ayarlanır; verilmezse NOT_VARSAYILAN_GENISLIGI (kullanıcı, Aralık 2026).
   */
  genislik?: number;
  /** Kalın yazı; verilmezse kalındır */
  kalin?: boolean;
  egik?: boolean;
  altiCizili?: boolean;
  /**
   * Satırların hizası (verilmezse sol). Genişliği ayarlanmamış notta x de bu yandadır (ortalı notta yazının ortası, sağa
   * dayalı notta sağ kenarı); genişliği ayarlanmış notta x hep sol kenardır.
   */
  hiza?: YaziHizasi;
  /**
   * Canlı ilişki yazısı (math/canliIliski.ts): `text` her çözümde noktaların (ve varsa kaydırıcıların) o anki değerinden
   * yeniden yazılır: üçgen eşitsizliği, Pisagor, kosinüs / sinüs teoremi, açılar toplamı, dörtgenin türü. Başvurulan
   * nesne silinince alan düşer; yazı son hâliyle sıradan not olarak kalır.
   */
  canliIliski?: { tur: 'ucgenEsitsizligi' | 'pisagor' | 'kosinusTeoremi' | 'sinusTeoremi' | 'acilarToplami' | 'dortgenTuru'; pointIds: string[]; sliderIds?: string[] };
}

export interface ImageObject extends BaseMathObject {
  type: 'image';
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /**
   * Dönme açısı (derece, saat yönünün tersine; merkezi etrafında) ve aynalama (önce yatay ayna, sonra dönme). Görsele
   * öteleme / yansıma / döndürme uygulanabilsin diye (TEGM, Kasım 2026; math/gorselDonusumu.ts).
   */
  donme?: number;
  aynali?: boolean;
}

/**
 * İŞARET KUTUSU — tuval üzerinde duran bir onay kutusu.
 * Bağlı nesneleri topluca gösterip gizler; böylece bir çizimi silmek yerine
 * geçici olarak kapatmak mümkün olur (etkinlik hazırlarken en çok istenen şey).
 */
export interface CheckboxObject extends BaseMathObject {
  type: 'checkbox';
  x: number;
  y: number;
  /** Görünürlüğü bu kutuya bağlı nesnelerin kimlikleri */
  targetIds: string[];
  checked: boolean;
}

/** DÜĞME — tıklanınca tek bir iş yapar. */
export interface ButtonObject extends BaseMathObject {
  type: 'button';
  x: number;
  y: number;
  action:
    /** Bağlı nesnelerin görünürlüğünü ters çevirir */
    | { kind: 'toggle'; targetIds: string[] }
    /** Canlandırmayı (sürgüler veya nesneler) başlatır/durdurur (GeoGebra StartAnimation) */
    | { kind: 'animate'; sliderIds?: string[]; targetIds?: string[]; play?: boolean }
    /** Bir kaydırıcıya sabit değer atar */
    | { kind: 'setSlider'; sliderId: string; value: number }
    /** Bir nesneye değer atar (GeoGebra SetValue) */
    | { kind: 'setValue'; targetId: string; value: number }
    /** Tuvaldeki izleri temizler */
    | { kind: 'clearTraces' };
}

/**
 * GİRDİ KUTUSU — bir kaydırıcının değerini ya da bir fonksiyonun ifadesini
 * doğrudan tuval üzerinden yazmayı sağlar.
 */
export interface InputBoxObject extends BaseMathObject {
  type: 'input_box';
  x: number;
  y: number;
  /** Bağlı kaydırıcı veya fonksiyon */
  targetId: string;
  /** Kaydırıcıda 'value', fonksiyonda 'expression' */
  field: 'value' | 'expression';
  /** Kutunun genişliği (dünya birimi değil, piksel) */
  width?: number;
}

/**
 * ÖLÇÜM ETİKETİ — tuval üzerinde duran, CANLI hesaplanan bir sonuç yazısı.
 *
 * "AB eğimi = 5" gibi sonuçlar geçici ipucu satırında kaybolmasın diye nesne olarak
 * saklanır: noktalar taşındığında değer kendiliğinden güncellenir, etiket sürüklenebilir
 * ve tıklanınca gizlenebilir.
 */
/** Trigonometrik oran ölçümünün ayrı etiketleri (sırasıyla çizilir). */
export type TrigSatiri = 'angle' | 'sin' | 'cos' | 'tan';

export interface MeasurementObject extends BaseMathObject {
  type: 'measurement';
  /**
   * slope: iki nokta arası eğim · trig: dik üçgende sin/cos/tan · distance: iki nokta arası CANLI uzunluk (ör. parça üzerindeki P için |AP|)
   * · arc: çember üzerindeki iki nokta arasındaki yay (çember BÖLÜNMEDEN; uzunluk ve derece)
   */
  kind: 'slope' | 'trig' | 'distance' | 'arc';
  /** slope / distance / arc: [A, B] · trig: [açı köşesi, DİK köşe, üçüncü köşe] */
  pointIds: string[];
  /** Değer yazısı görünür mü? (tıklayınca kapanır) */
  showValue?: boolean;
  /**
   * trig: gizlenen etiketler. Açı, sin, cos ve tan AYRI etiketlerdir; tıklanan yalnızca kendisi gizlenir.
   * Sonuncusu gizlenince ölçüm bütünüyle kapanır (showValue = false) ve liste temizlenir.
   */
  hiddenRatios?: TrigSatiri[];
  /** arc: yayın üzerinde durduğu çember. Çember silinince ölçüm de silinir. */
  circleId?: string;
  /**
   * arc: yayın SAAT YÖNÜNÜN TERSİNE başladığı uç (pointIds'ten biri) — hangi yayın ölçüldüğünün kimliği.
   * Ölçüm oluşturulurken yazılır; noktalar taşınınca yay taraf değiştirmesin diye `throughPointId`/`major`
   * yerine bu alan kullanılır (eski kayıtlarda yoksa ilk işlemde doldurulur).
   */
  startPointId?: string;
  /** arc: bu noktayı İÇEREN taraf ölçülür ("BCD yayı"); yalnızca yay ilk seçilirken ve başlıkta kullanılır. */
  throughPointId?: string;
  /** arc: yay ilk seçilirken büyük yay istendiyse true (başlangıç ucu yazıldıktan sonra yalnızca hatırlatmadır). */
  major?: boolean;
}

export type MathObject =
  | PointObject
  | SegmentObject
  | LineObject
  | RayObject
  | CircleObject
  | EllipseObject
  | ArcObject
  | SectorObject
  | AngleObject
  | PolygonObject
  | FunctionObject
  | SliderObject
  | FractionObject
  | PenStrokeObject
  | TextObject
  | ImageObject
  | CheckboxObject
  | ButtonObject
  | InputBoxObject
  | MeasurementObject
  | CurveObject;

/**
 * Parametrik eğri: (x(t), y(t)), t ∈ [tAlt, tUst]. İfadeler ve sınırlar kaydırıcı içerebilir; üst sınır bir kaydırıcıya
 * bağlanınca eğri adım adım çizilir (TEGM, Kasım 2026: "Parçalı ve Parametrik Fonksiyonlar"; math/parametrikEgri.ts).
 */
export interface CurveObject extends BaseMathObject {
  type: 'curve';
  xIfade: string;
  yIfade: string;
  tAlt: string;
  tUst: string;
  color: string;
  thickness?: number;
  /** Bir fonksiyon grafiğinin dönüşüm görüntüsü: t ifadeleriyle değil kaynağın grafiğinden çizilir */
  goruntu?: GrafikGoruntusu;
}

export interface ViewportTransform {
  zoom: number; // Piksel / birim ölçeği (varsayılan: 40px = 1 birim)
  panX: number; // Merkezin ekran piksel X ofseti
  panY: number; // Merkezin ekran piksel Y ofseti
  width: number;
  height: number;
  showGrid: boolean;
  showAxes: boolean;
  showCoordinates: boolean;
  showMeasurements?: boolean;
  showQuadrants?: boolean;
  /** Sağ alttaki fonksiyon listesi (renk + formül); undefined/true = açık, yalnız ekranda görünür */
  showFunctionList?: boolean;
  /**
   * Siyah–beyaz (gri tonlamalı) gösterim. Açıkken hem ekrandaki çizim hem de
   * PNG/SVG/PDF/Word çıktıları renksiz üretilir; fotokopi ve baskı için uygundur.
   */
  blackWhite?: boolean;
  /**
   * Eşitlik çentikleri: birbirine değen şekillerde eşit uzunluklar/yaylar otomatik işaretlenir (|, ||, |||).
   * undefined/true = açık (varsayılan), false = kapalı (elle konan işaretler yine çizilir).
   */
  showEqualityMarks?: boolean;
  snapToGrid: boolean;
  /** Sabit ızgara aralığı (dünya birimi); yalnız gridStepAuto === false iken kullanılır */
  gridStep: number;
  /**
   * Izgara aralığı otomatik mi? Varsayılan (undefined/true): yakınlaştırmaya göre seçilir.
   * false: Ayarlar > Izgara aralığı'nda girilen gridStep kullanılır (çizim ve yakalama birlikte).
   */
  gridStepAuto?: boolean;
  /** Izgaranın (kareli, noktalı, izometrik) opaklığı 0,1–1; varsayılan 1. Ayarlar'da "saydamlık" olarak gösterilir. */
  gridOpacity?: number;
  /**
   * Izgara biçimi: kareli (çizgiler, varsayılan), noktalı (kesişimlerde noktalar; "noktalı zemin") ya da
   * izometrik (dikey ve ±30° eğik çizgiler; eşkenar üçgen örgü — izometrik kâğıt)
   */
  gridStyle?: 'kareli' | 'noktali' | 'izometrik';
  backgroundColor?: string;
  rightAngleStyle?: 'arc_dot' | 'square' | 'arc_fill' | 'l_shape';
  pointSnapMode?: 'automatic' | 'snapToGrid' | 'fixedToGrid' | 'off';
  /**
   * A4 sayfa görünümü (components/workspace/a4Sayfa.ts): sayfa dünya koordinatında, sol üst köşesi (x, y) ve dünya
   * genişliği; yüksekliği yönden gelir. Açıkken dışa aktarım ve yazdırma yalnız sayfayı A4 olarak verir.
   */
  a4Sayfa?: { yon: 'dikey' | 'yatay'; x: number; y: number; genislik: number };
}
