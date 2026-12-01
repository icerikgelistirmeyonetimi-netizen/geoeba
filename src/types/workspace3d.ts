// 3D Geometri ve Uzay Modeli Tipleri

/** Hazır cisim türleri: panelden tıklayarak eklenir (Tıkla Ekle, Zeminde Çiz, Ekle penceresi, komutlar). */
export type Solid3DType = 'cube' | 'sphere' | 'cylinder' | 'prism' | 'triangular_prism' | 'cone' | 'pyramid';

/**
 * Dönel cisim (lise): düzlemdeki bir bölgenin (çokgen ya da fonksiyon grafiğinin altı) x ya da y ekseni etrafında
 * döndürülmesiyle oluşur. Hazır cisim değildir; "Dönel Cisim" aracıyla bir 2B bölgeden kurulur (math/donelCisim.ts).
 */
export type DonelCisimTuru = 'donel';

/** Sahnedeki bir cismin türü: hazır cisimler ve dönel cisim */
export type Cisim3DTuru = Solid3DType | DonelCisimTuru;

/** Dönel cismin dönme ekseni: 2B düzlemin x ekseni ya da y ekseni (3B'de zemin düzlemindeki aynı eksenler) */
export type DonelEksen = 'x' | 'y';

/**
 * Dönel cismin tanımı. Bölge `profil` çokgenidir (cismin yerel 2B koordinatlarında; cisim kurulduğunda 2B çizimin
 * koordinatlarıyla aynı). `kaynakId` verilmişse ve o 2B nesne sahnede duruyorsa bölge ondan güncellenir (canlı bağ):
 * çokgenin köşeleri ya da fonksiyonun sürgü değerleri değişince cisim de değişir.
 */
export interface DonelTanim {
  /** Bölgenin kaynağı: 2B çokgen ya da y = f(x) grafiği ile x ekseni arasındaki bölge (x = a'dan x = b'ye) */
  kaynak: 'cokgen' | 'fonksiyon';
  /** Kaynak 2B nesnenin kimliği (çokgen ya da fonksiyon) */
  kaynakId?: string;
  /** Fonksiyon ifadesi (kaynak fonksiyonsa; cisim kurulurken ya da son güncellemede okunan) */
  ifade?: string;
  /** Fonksiyon bölgesinin aralığı: a < b */
  a?: number;
  b?: number;
  /** Bölgenin sınırı (kapalı çokgen; fonksiyonda örneklenmiş eğri) */
  profil: { x: number; y: number }[];
  /** Dönme ekseni */
  eksen: DonelEksen;
  /** Döndürme açısı (derece, 0–360): 0'da yalnız bölge, 360'ta tam cisim */
  aci: number;
  /** Fonksiyon bölgesinde tam dönüşün (360°) hacmi: sayısal integral (Simpson), sürgü değerleriyle hesaplanır */
  tamHacim?: number;
}

export type SelectionMode3D = 'object' | 'face' | 'vertex';

export type Tool3DMode =
  | 'select_move'
  | 'orbit'
  | 'pan'
  | 'inspect'
  | 'delete'
  /** Dönüşüm araçları (3B): cismi döndür, büyüt / küçült, düzleme göre yansıt (kopya), vektörle ötele (kopya). Matematik: math/donusum3d.ts */
  | 'rotate_3d'
  | 'scale_3d'
  | 'reflect_3d'
  | 'translate_3d'
  /** Ayrıt uzunluğu ölçme: bir ayrıta tıklanır, uzunluk etiketi görünür ("Uzunluk Ölçme", ilkokul raporu). */
  | 'measure_edge'
  /** Dönel Cisim (lise): 2B çizimdeki bir bölgeyi x ya da y ekseni etrafında döndürerek cisim kurar (math/donelCisim.ts) */
  | 'donel_cisim'
  | 'create_cube'
  | 'create_sphere'
  | 'create_cylinder'
  | 'create_prism'
  | 'create_triangular_prism'
  | 'create_cone'
  | 'create_pyramid';

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface Face3D {
  vertexIndices: number[];
  normal: Point3D;
  color?: string;
  label?: string;
  faceIndex?: number;
}

export interface Edge3D {
  startIdx: number;
  endIdx: number;
}

export interface Solid3DObject {
  id: string;
  type: Cisim3DTuru;
  name: string;
  position: Point3D;
  dimensions: {
    width: number;
    height: number;
    depth: number;
    radius?: number;
  };
  rotation: Point3D; // Açılar derece cinsinden (x, y, z)
  color: string;
  opacity: number;
  showWireframe: boolean;
  showVertices: boolean;
  showFaces: boolean;
  unfoldProgress: number; // 0 (kapalı cisim) - 1 (tam açınım)
  selectedFaceIndex: number | null;
  selectedVertexIndex?: number | null;
  deletedFaces?: number[];
  deletedVertices?: number[];
  vertexOffsets?: Record<number, Point3D>;
  /** Yüz dizinine göre özel yüz renkleri (Yüzü renklendir aracı) */
  faceColors?: Record<number, string>;
  /**
   * Üçgen prizmanın taban üçgeni (yalnız triangular_prism). Yoksa ikizkenar (eski dosyalar). Dik: tepe sol taban
   * köşesinin tam üstünde (dik açı solda). Eşkenar: tepe ortada ve yükseklik = genişlik · √3 / 2 (Bağlamlar paneli korur).
   */
  tabanUcgeni?: UcgenTabani;
  /** Dönel cismin bölgesi, ekseni ve döndürme açısı (yalnız type === 'donel') */
  donel?: DonelTanim;
}

/** Üçgen prizmanın taban üçgeni türü (uzman 4. tur [174]) */
export type UcgenTabani = 'ikizkenar' | 'dik' | 'eskenar';
export const UCGEN_TABANLARI: readonly UcgenTabani[] = ['ikizkenar', 'dik', 'eskenar'];

export type Solid3D = Solid3DObject;

export interface Camera3D {
  rotX: number; // Pitch (dikey açı, derece)
  rotY: number; // Yaw (yatay açı, derece)
  zoom: number;
  panX: number;
  panY: number;
  perspective: number;
  showGrid: boolean;
  showAxes: boolean;
  showCoordinates: boolean;
}

/** Kamera yakınlaştırma sınırları (tek kaynak) */
export const CAMERA_ZOOM_MIN = 15;
export const CAMERA_ZOOM_MAX = 180;
export const CAMERA_PITCH_LIMIT = 85;
