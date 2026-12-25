'use client';
import { fonksiyonEtiketiYazimi } from '@/math/fonksiyonYazimi';
import { NESNE_RENGI } from '@/utils/nesneRenkleri';
import { resolveCommandBindings, constructionDependencies, commandCircleGeometry } from '@/math/commandBindings';
import { detachSliderBindings } from '@/math/sliderBindings';
import type { PointAnimUpdate } from '@/math/pathAnimation';
import { bagimliZleriHesapla, nesneleriZdeOtele } from '@/math/zEkseni';
import { ortakGeriAlmaHedefi, ortakYinelemeHedefi } from '@/math/ortakGecmis';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
  useReducer,
} from 'react';
import {
  MathObject,
  PointObject,
  SegmentObject,
  CircleObject,
  ArcObject,
  SectorObject,
  AngleObject,
  PolygonObject,
  FunctionObject,
  CurveObject,
  SliderObject,
  Point2D,
  MeasurementKind,
  MeasurementLabelAnchor, type LabelOffset,
  CheckboxObject,
  ButtonObject,
  InputBoxObject,
  MeasurementObject,
  EllipseObject,
  ViewportTransform,
} from '@/types/math';
import { ToolMode, LayoutMode, WorkspaceHistoryStep,
  StyleSettings,
  type BelgeCizimi,
  DEFAULT_STYLE_SETTINGS,
  STYLE_STORAGE_KEY,
  loadStyleSettings,
} from '@/types/workspace';
import {
  calculateDistance,
  calculateAngleDegrees,
  calculatePolygonArea,
  calculatePolygonPerimeter,
  calculateCircumcircle,
  generateNextPointLabel,
  generateNextPointLabels,
  midpoint,
  ratioToT,
  parallelThrough,
  perpendicularThrough,
  perpendicularBisector,
  angleBisectorPoint,
  calculateSlope,
  rightTriangleRatios,
  angleTrigRatios,
  distanceToSegment,
  closestPointOnCircle,
  closestPointOnEllipse,
  closestPointOnPolygonEdge,
  closestPointOnFunction,
  splitPolygonByChord,
  projectOntoHost,
  getArcGeometry,
} from '@/math/geometry';
import { snapToVisibleGrid, formatCoordinate, formatTurkishNumber } from '@/math/coordinates';
import { functionLabel, nextFunctionColor, nextFunctionName, relabelFunction } from '@/math/functionNames';
import { extractVariableNames, compileMathExpression,
  validateMathExpression,
  evaluateNumericInput,
} from '@/math/parser';
import { useCurriculum } from './CurriculumContext';
import { useOturum } from './OturumContext';
import { oturumKaydiniOku, oturumKaydiniYaz, oturumKayitAnahtari } from './oturumDeposu';
import type { LevelId } from '@/types/curriculum';
import { createId } from './ids';
import { pointAngleAction, providesAngleArm } from '@/math/pointAngles';
import { withLengthMeasurement } from '@/math/partialLengths';
import { aci, alan, cevre, olcuMetni, uzunluk } from '@/math/matematikYazimi';
import { nesnedenNokta, trigSatirlari, yayOlcumuYazimi } from '@/math/olcuYazimlari';
import { GERI_AL_IPUCU, NOKTALI_SEKILLER, gorunurNoktaAdlari, noktalariyla, olcumParcasiMi, silmeIpucu } from '@/math/nesneAdlari';
import { birlestirmeIpucu, birlestirmeToleransi, noktalariBirlestir, ustUsteleriBirlestir } from '@/math/noktaBirlestir';
import {
  addArcMeasurement, arcMeasurementDependencies, arcNearMissHint, arcValueText, circlesThroughPoint, commonCircles, dropDanglingArcMeasurements,
  arcTitle, findArcMeasurement, resolveArc, type ArcSpec,
} from '@/math/arcMeasure';
import { fitPolynomial, polynomialToExpression, coefficientOfDetermination, noktalardanTamGeciyor } from '@/math/regression';
import { uydurmaBagi, uydurmalariGuncelle } from '@/math/polinomUydurma';
import { goruntuBagimliliklari, grafikGoruntuleriniGuncelle } from '@/math/grafikGoruntusu';
import { araligiCoz, ifadeliNoktalariGuncelle, kisitliFonksiyon, nesneDegiskenleri } from '@/math/fonksiyonAraligi';
import { egriDegiskenleri } from '@/math/parametrikEgri';
import { surguKapsami } from '@/math/surguKapsami';
import { withUserFunctions } from '@/math/functionNames';
import { nesneyeGoreDonusturulebilir, nesneyeGoreGoruntu } from '@/math/nesneyeGoreDonusum';
import type { HostShape } from '@/math/geometry';
import type { ValuePromptRequest } from '@/components/workspace/ValuePromptDialog';
import confetti from 'canvas-confetti';
import { ObjectClipboard, copyObjects, pasteObjects } from '@/math/objectClipboard';
import { ProjectFile, parseProjectFile } from '@/math/projectFile';
import type { WorkspaceScene } from '@/types/workspaceScene';
import type { Solid3DObject } from '@/types/workspace3d';
import {
  ILKOKUL_COKGEN_SINIRI_IPUCU, ilkokulCokgenSiniriDoldu, ilkokulGorunumu, ilkokulKipindeMi, ilkokulUzunlukMetni, useIlkokulKipindeMi,
} from '@/components/workspace/ilkokulKipi';
import { kesirAyariniOku, kesirAyariniSinirla } from '@/components/workspace/kesirModeli';
import { tamSayiOlcuSimdi, uzunlukOlcuBirimiSimdi } from '@/components/workspace/olcuYuvarlama';
import { surguUzunlugu, yeniSurguYerleri } from '@/components/workspace/surguYerlesimi';
import { a4Sayfalari, acilacakSayfa, bosSayfaninYerine, gorunenSayfaOrani, nesneKutulari, sayfayaOdakla, yonuDegistir, type A4Yonu, type KapananSayfa } from '@/components/workspace/a4Sayfa';
import { ayniKonumdakiNokta, goruntuNoktaAdlari, kareKoseleri } from '@/math/insaYardimcilari';
import {
  DIKDORTGEN_GORUNUMU, KARE_GORUNUMU, NOKTA_URETEN_ARACLAR, cokgenNesnesi, dikdortgenKoseleri, ikiNoktaliSekil, ikiNoktaliTemelAracMi,
  koseliCokgen, olcumCokgeni, olculuParcaNesnesi, yeniNokta, IKI_NOKTALI_INSA_ARACLARI, UC_NOKTALI_INSA_ARACLARI, aciortayNesnesi,
  dikVeyaParalelDogruNesnesi, olcumEtiketiNesnesi, ortaDikmeNesnesi, aciVeKollari, olculenAciNesnesi, olcumParcasiNesnesi,
  ucNoktaliCemberNesnesi, yayUstundeKonum, yayVeyaDilimNesnesi, dugmeNesnesi, etkilesimKonumu, girdiKutusuNesnesi, isaretKutusuNesnesi,
  kesirModeliNesnesi, ayniAciMi, DONDURULEBILIR_TURLER, adlariBirlestir, elipsNesneleri, DOGRUDAS_KOSELER_IPUCU, bekleyenKoseIpucu,
} from '@/components/workspace/cizimNesneleri';
import { olcmeAraciMi } from '@/components/workspace/olcmeAraclari';
import { darEkranMi, yeniSekliSigdir } from '@/components/workspace/darEkran';

/** Proje dosyası (ya da paylaşım bağlantısı) yüklenince yayınlanır: 3B tuval ve çalışma alanı geçici görünüm ayarlarını sıfırlar */
export const PROJE_YUKLENDI_OLAYI = 'geoeba:proje-yuklendi';

export { createId } from './ids';

export type ObjectsUpdater = MathObject[] | ((prev: MathObject[]) => MathObject[]);

interface WorkspaceContextType {
  objectClipboard: ObjectClipboard | null;
  setObjectClipboard: React.Dispatch<React.SetStateAction<ObjectClipboard | null>>;
  sceneBridge: WorkspaceScene | null;
  setSceneBridge: React.Dispatch<React.SetStateAction<WorkspaceScene | null>>;
  getProject: () => ProjectFile;
  loadProject: (project: ProjectFile) => void;
  copySelection: () => void;
  cutSelection: () => void;
  pasteSelection: (location?: Point2D) => void;
  deleteSelection: () => void;
  selectAll: () => void;
  canPaste: boolean;
  undoWorkspace: () => void;
  redoWorkspace: () => void;
  canUndoWorkspace: boolean;
  canRedoWorkspace: boolean;
  constraintError: string | null;
  /** Tüketicilerin GÖRDÜĞÜ nesneler: ilkokul kademesinde adları/ölçüleri gizlenmiş türetilmiş dizi (ilkokulKipi.ilkokulGorunumu) */
  objects: MathObject[];
  /** Gerçek (kaydedilen) nesneler: komut motoru ve kopyalama gibi bütün diziyi geri yazan yollar bunu kullanır */
  kaynakNesneler: MathObject[];
  selectedObjectId: string | null;
  selectedObjectIds: string[];
  activeTool: ToolMode;
  /** Çizim stili (çizgi kalınlığı, yazı boyutu, nokta boyutu) */
  styleSettings: StyleSettings;
  setStyleSettings: React.Dispatch<React.SetStateAction<StyleSettings>>;
  viewport: ViewportTransform;
  /** Word / PDF / A4 çıktısı hazırlanırken tuvalin kâğıda göre çizimi (Canvas); değilse null. Kaydedilmez. */
  belgeCizimi: BelgeCizimi | null;
  setBelgeCizimi: (cizim: BelgeCizimi | null) => void;
  pendingPointIds: string[];
  history: WorkspaceHistoryStep[];
  historyIndex: number;
  canUndo: boolean;
  canRedo: boolean;
  activityCompleted: boolean;
  activeSuccessMessage: string | null;
  hintMessage: string | null;
  studioDimension: '2D' | '3D';
  isConfirmClearOpen: boolean;
  confirmClearTargetDim: '2D' | '3D';
  setIsConfirmClearOpen: (open: boolean) => void;
  requestClearAll: (dimension?: '2D' | '3D') => void;
  isRegularPolygonDialogOpen: boolean;
  regularPolygonPos: Point2D;
  setIsRegularPolygonDialogOpen: (open: boolean) => void;
  openRegularPolygonDialog: (pos?: Point2D) => void;
  /** Araçların sayı/oran sorması için ortak pencere isteği (null = kapalı) */
  valuePrompt: ValuePromptRequest | null;
  setValuePrompt: (r: ValuePromptRequest | null) => void;
  isCircleRadiusDialogOpen: boolean;
  circleRadiusPos: Point2D;
  setIsCircleRadiusDialogOpen: (open: boolean) => void;
  openCircleRadiusDialog: (pos?: Point2D) => void;
  layoutMode: LayoutMode;
  setLayoutMode: React.Dispatch<React.SetStateAction<LayoutMode>>;
  isFunctionDialogOpen: boolean;
  setIsFunctionDialogOpen: (open: boolean) => void;
  isSliderDialogOpen: boolean;
  setIsSliderDialogOpen: (open: boolean) => void;
  sliderSettingsId: string | null;
  setSliderSettingsId: (id: string | null) => void;
  isAddObjectDialogOpen: boolean;
  setIsAddObjectDialogOpen: (open: boolean) => void;
  activateTool: (tool: ToolMode) => void;

  // Eylemler
  setObjects: React.Dispatch<React.SetStateAction<MathObject[]>>;
  setStudioDimension: (dim: '2D' | '3D') => void;
  setActiveTool: (tool: ToolMode) => void;
  setSelectedObjectId: (id: string | null) => void;
  setSelectedObjectIds: React.Dispatch<React.SetStateAction<string[]>>;
  setViewport: React.Dispatch<React.SetStateAction<ViewportTransform>>;
  setHintMessage: (message: string | null) => void;
  commit: (next: ObjectsUpdater, description: string) => void;
  addObject: (obj: MathObject, historyLabel?: string) => void;
  addObjects: (objs: MathObject[], description?: string) => void;
  updateObject: (id: string, updates: Partial<MathObject>, recordHistory?: boolean) => void;
  /** Şekli KENDİ kullanılmayan noktalarıyla siler (planDeletion). `keepPoints` yalnızca şekli siler, noktalar kalır. */
  deleteObject: (id: string, options?: Pick<DeletionOptions, 'keepPoints'>) => void;
  /** Şekilleri KENDİ kullanılmayan noktalarıyla siler (planDeletion). Yalnızca şekli değiştirecek kod `keepPoints` versin. */
  deleteObjects: (ids: string[], description?: string, options?: Pick<DeletionOptions, 'keepPoints'>) => void;
  moveObject: (objectId: string, delta: Point2D, recordHistory?: boolean) => void;
  /** `capa`: sürüklemenin tutulduğu nokta ve onun grubunun isteyeceği öteleme (kısıtlı çapanın eksik kalan kısmı dâhil). */
  moveObjects: (objectIds: string[], delta: Point2D, recordHistory?: boolean, capa?: { id: string; delta: Point2D }) => void;
  /** Nesneleri (tanım noktalarıyla) 3B'de z ekseninde öteler; kilitliler ve konumlu türler (metin, görsel…) atlanır. */
  moveObjectsZ: (objectIds: string[], dz: number, recordHistory?: boolean) => void;
  clearWorkspace: () => void;
  resetViewport: () => void;
  /** A4 sayfa görünümünü açar (sayfa açıksa yalnız yönünü değiştirir); A4 düğmesi, Görünüm menüsü ve belge önizlemesi */
  sayfaGorunumunuAc: (yon?: A4Yonu) => void;
  /** Sayfayı kapatır; yakınlık ve konum, sayfa açılmadan önceki hâline döner */
  sayfaGorunumunuKapat: () => void;
  /**
   * `pendingOverride`: bu tıklamadan önce seçilmiş sayılacak noktalar (bekleyen seçim yerine). Dik / Paralel
   * Doğru'da tıklanan çizginin iki noktası, Uzunluk Ölç'te tıklanan kenarın ilk köşesi böyle verilir.
   */
  handlePointClick: (pointId: string, objectsOverride?: MathObject[], pendingOverride?: string[]) => void;
  handleCanvasClick: (worldPos: Point2D) => void;
  handlePointDrag: (pointId: string, newWorldPos: Point2D) => void;
  handleSliderChange: (sliderId: string, value: number) => void;
  /** Oynatma döngüsü için: birden çok kaydırıcı veya noktanın değerini TEK adımda, geçmişe yazmadan günceller. */
  setSliderValues: (values: Record<string, number>, pointUpdates?: Record<string, PointAnimUpdate>) => void;
  /** `ek.tanimAraligi`: grafiğin çizildiği aralık (sınırlar ifade; fonksiyonAraligi.ts) */
  addFunction: (expression: string, label?: string, ek?: { tanimAraligi?: FunctionObject['tanimAraligi']; surguler?: FonksiyonSurguAyarlari }) => void;
  /** Var olan fonksiyonun formülünü ve etiketini değiştirir (Bağlamlar > "Fonksiyon Formülünü Düzenle"); eksik parametrelere sürgü açar. */
  updateFunction: (id: string, expression: string, label?: string, ek?: { tanimAraligi?: FunctionObject['tanimAraligi'] }) => void;
  /** Parametrik eğri (parametrikEgri.ts): ifadelerdeki kaydırıcısı olmayan adlar (t hariç) için kaydırıcı açılır */
  addCurve: (alanlar: { xIfade: string; yIfade: string; tAlt: string; tUst: string; label?: string }) => void;
  addSlider: (name: string, min: number, max: number, step: number, initialValue: number, sliderType?: 'number' | 'angle' | 'integer', animSpeed?: number, animMode?: 'oscillating' | 'increasing' | 'decreasing' | 'increasing_once') => void;
  /** "a = 2" gibi bir atamayı uygular: kaydırıcı varsa değerini yazar, yoksa oluşturur. */
  assignSliderValue: (name: string, value: number) => void;
  undo: () => void;
  redo: () => void;
  recordHistory: (description: string) => void;
  cancelPendingAction: () => void;
  restartCurrentActivity: () => void;

  // Bağlam menüsü (sağ tık) eylemleri
  measureLength: (objectId: string) => void;
  /** İki nokta arasındaki CANLI uzunluğu gösterir/gizler (parça üzerindeki nokta: |AP|, bölünmüş zincir: |AB|). Aynı çift için ikinci etiket üretmez. */
  setLengthMeasurement: (fromPointId: string, toPointId: string, show: boolean) => void;
  measureArea: (objectId: string) => void;
  measurePerimeter: (objectId: string) => void;
  /**
   * Noktadaki açıyı ölçer. `armIds` verilirse (menüdeki "Açı ölç" alt menüsü bunu verir)
   * TAM O açı kurulur; verilmezse kollar noktanın kendisinden bulunur.
   */
  measureAngleAtPoint: (pointId: string, armIds?: readonly [string, string]) => void;
  measureArcAngle: (shapeId: string) => void;
  /** İşaret kutusunu açıp kapatır; bağlı nesnelerin görünürlüğü buna eşitlenir. */
  toggleCheckbox: (checkboxId: string) => void;
  /** Düğmenin bağlı eylemini çalıştırır. */
  runButton: (buttonId: string) => void;
  /** Girdi kutusuna yazılanı uygular; hata varsa metnini döndürür. */
  applyInputBox: (inputBoxId: string, raw: string) => string | null;
  /** Doğru parçasını, üzerindeki bir noktadan ikiye ayırır. */
  splitSegmentAtPoint: (segmentId: string, pointId: string) => void;
  /** Çemberi, üzerindeki iki noktadan iki yaya ayırır. */
  splitCircleAtPoints: (circleId: string, pointIds: string[]) => void;
  /** Yayı, üzerindeki bir noktadan iki yaya ayırır. */
  splitArcAtPoint: (arcId: string, pointId: string) => void;
  /** Çokgeni, kenarları üzerindeki iki noktayı birleştiren kirişle iki parçaya böler. */
  splitPolygon: (polygonId: string, pointIds: string[]) => void;
  /** Seçili noktaları ardışık doğru parçalarıyla birleştirir. */
  connectPoints: (pointIds: string[]) => void;
  /** Seçili noktalar arasındaki doğru parçalarını kaldırır. */
  disconnectPoints: (pointIds: string[]) => void;
  /** ÜST ÜSTE gelen iki noktayı tek noktaya indirir: biri kalır, her başvuru ona yönlenir (tek geçmiş adımı). */
  mergePoints: (firstPointId: string, secondPointId: string) => void;
  /** Sahnedeki bütün üst üste gelen noktaları birleştirir. */
  mergeCoincidentPoints: (tolerance?: number) => void;
  /** Seçili noktalara en küçük karelerle polinom uydurup fonksiyon olarak ekler. */
  fitPolynomialToPoints: (pointIds: string[], degree: number) => void;
  /** Çokgenin tek bir kenarının uzunluk etiketini açar/kapatır. */
  togglePolygonEdgeLabel: (polygonId: string, edgeIndex: number) => void;
  /** Çokgenin bütün kenar uzunluklarını gösterir veya gizler. */
  setAllPolygonEdgeLabels: (polygonId: string, show: boolean) => void;
  hideMeasurement: (objectId: string, kind: MeasurementKind | string) => void;
  setLabelOffset: (objectId: string, kind: MeasurementKind | string, offset: LabelOffset, recordHistory?: boolean, anchor?: MeasurementLabelAnchor | null) => void;
  measureArcLength: (arcId: string) => void;
  /**
   * Aynı çemberin üzerindeki iki nokta arasındaki yayı ölçer (çember BÖLÜNMEZ). Varsayılan küçük yay;
   * throughPointId o noktayı içeren yayı, major büyük yayı seçer. Ölçümün kimliğini (ya da null) döndürür.
   */
  measureArcBetween: (
    firstPointId: string,
    secondPointId: string,
    options?: { circleId?: string; throughPointId?: string; major?: boolean }
  ) => string | null;
  toggleAngleReflex: (angleId: string) => void;
  setSegmentLength: (segmentId: string, target: number) => void;
  setAngleDegrees: (angleId: string, targetDeg: number) => void;
  bindAngleToSlider: (angleId: string, sliderNameOrVar: string) => void;
  unbindAngleFromSlider: (angleId: string) => void;
  setCircleRadius: (circleId: string, target: number) => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

const WORKSPACE_STORAGE_KEY = 'matematik_calisma_alani_v1';
const WORKSPACE_STORAGE_VERSION = 1;
const MAX_HISTORY_LENGTH = 120;

export const DEFAULT_ZOOM = 44;

/**
 * Ayarlar penceresindeki "Varsayılana Sıfırla"nın geri yüklediği GÖRÜNÜM alanları.
 * Yakınlaştırma, kaydırma ve tuval ölçüsü buraya girmez: sıfırlama çizime bakışı bozmaz.
 */
export const VARSAYILAN_GORUNUM_AYARLARI = {
  showGrid: true,
  showAxes: true,
  showQuadrants: false,
  showCoordinates: false,
  showMeasurements: true,
  snapToGrid: true,
  pointSnapMode: 'snapToGrid',
  gridStep: 1,
  gridStepAuto: true,
  gridStyle: 'kareli',
  gridOpacity: 1,
  backgroundColor: '#ffffff',
  rightAngleStyle: 'square',
  blackWhite: false,
  // Ayarlar > "Eşit Uzunlukları İşaretle" (varsayılan açık): Varsayılana Sıfırla bunu da geri açar (alan uzmanı, 4. tur)
  showEqualityMarks: true,
} satisfies Partial<ViewportTransform>;

const DEFAULT_VIEWPORT: ViewportTransform = {
  zoom: DEFAULT_ZOOM,
  panX: 0,
  panY: 0,
  width: 1200,
  height: 700,
  ...VARSAYILAN_GORUNUM_AYARLARI,
};

const KNOWN_OBJECT_TYPES = new Set<string>([
  'point',
  'segment',
  'line',
  'ray',
  'circle',
  'ellipse',
  'arc',
  'sector',
  'angle',
  'polygon',
  'function',
  'slider',
  'fraction',
  'pen',
  'text',
  'image',
  'checkbox',
  'button',
  'input_box',
  'measurement',
]);

const TYPE_NAMES: Record<MathObject['type'], string> = {
  point: 'Nokta',
  segment: 'Doğru Parçası',
  line: 'Doğru',
  ray: 'Işın',
  circle: 'Çember',
  ellipse: 'Elips',
  arc: 'Yay',
  sector: 'Daire Dilimi',
  angle: 'Açı',
  polygon: 'Çokgen',
  function: 'Fonksiyon',
  slider: 'Sürgü',
  fraction: 'Kesir Modeli',
  pen: 'Serbest Çizim',
  text: 'Metin Notu',
  image: 'Görsel',
  checkbox: 'İşaret Kutusu',
  button: 'Düğme',
  input_box: 'Girdi Kutusu',
  measurement: 'Ölçüm Etiketi',
  curve: 'Parametrik Eğri',
};

/** Fonksiyonla birlikte açılacak kaydırıcıların ayarı (parametre adı → değer, aralık, adım) */
export type FonksiyonSurguAyarlari = Readonly<Record<string, Partial<Pick<SliderObject, 'value' | 'min' | 'max' | 'step'>>>>;

/**
 * Fonksiyon ifadesindeki kaydırıcısı olmayan parametreler ("a*x^2 + b" → a, b) için yeni kaydırıcılar (GeoGebra'nın
 * davranışı). Sürgüler tuvalde boş yerlere konur (surguYerlesimi.ts; alan uzmanı, 4. tur).
 */
function parametreKaydiricilari(
  mevcut: readonly MathObject[],
  vp: ViewportTransform,
  expression: string,
  /** Tanım aralığı sınırları gibi ek ifadeler: içlerindeki adlar için de kaydırıcı açılır ("0 ≤ x ≤ t" → t) */
  ekIfadeler: readonly (string | undefined)[] = [],
  /** Yeni kaydırıcıların ayarı (hızlı şablon); verilmeyen parametre −5 … 5, adım 1, değer 1 */
  ayarlar: FonksiyonSurguAyarlari = {}
): { eksikler: string[]; yeniKaydiricilar: SliderObject[] } {
  const varolanAdlar = new Set(mevcut.filter((o) => o.type === 'slider').map((o) => (o as SliderObject).variableName));
  const adlar = [expression, ...ekIfadeler.filter((e): e is string => !!e && !!e.trim())].flatMap((e) => extractVariableNames(e));
  const eksikler = [...new Set(adlar)].filter((ad) => !varolanAdlar.has(ad));
  if (eksikler.length === 0) return { eksikler, yeniKaydiricilar: [] };
  const uzunluk = surguUzunlugu(vp);
  const yerler = yeniSurguYerleri(vp, mevcut, uzunluk, eksikler.length);
  const yeniKaydiricilar: SliderObject[] = eksikler.map((ad, i) => ({
    id: createId('slider'),
    type: 'slider',
    label: `${ad} Parametresi`,
    showLabel: true,
    variableName: ad,
    min: -5,
    max: 5,
    // Varsayılan ayarlar ondalıksız (kullanıcı, 25.10.2026; Kaydırıcı penceresiyle aynı)
    step: 1,
    value: 1,
    ...ayarlar[ad],
    x: yerler[i].x,
    y: yerler[i].y,
    length: uzunluk,
    color: NESNE_RENGI.mor,
    visible: true,
    createdAt: Date.now(),
  }));
  return { eksikler, yeniKaydiricilar };
}

/** Geçmiş açıklamalarında kullanılacak okunabilir nesne adı (kimlik değil, etiket). */
function describeObject(obj: MathObject | undefined): string {
  if (!obj) return 'Nesne';
  const typeName = TYPE_NAMES[obj.type] || 'Nesne';
  if (!obj.label) return typeName;
  if (obj.type === 'point') return `${obj.label} noktası`;
  return obj.label;
}

/** Silinecek kimliklere bağımlı tüm nesneleri (doğru, çember, açı, çokgen...) toplar. */
/**
 * Bölünen nesnenin ÜZERİNDE duran noktaların bağını çözer.
 *
 * Bölmeden sonra o noktalar yeni parçaların TANIM noktası olur; eski nesne de
 * artık yoktur. Bağ kalsaydı nokta silinmiş bir nesneye asılı kalır, ayrıca
 * "nesneyi sil -> üzerindeki noktaları da sil" kuralı yüzünden bir parçayı
 * silmek noktaları da götürürdü.
 */
function bagiCoz(objects: MathObject[], pointIds: string[]): MathObject[] {
  const kume = new Set(pointIds);
  return objects.map((o) => {
    if (o.type !== 'point' || !kume.has(o.id)) return o;
    const p = o as PointObject;
    if (!p.onObjectId) return o;
    const { onObjectId: _atilan, ...kalan } = p;
    return kalan as MathObject;
  });
}

/**
 * Bölünen taşıyıcıya KİLİTLİ kalan DİĞER noktaları, üzerinde durdukları yeni parçaya devreder.
 * Aksi hâlde silinmiş kimliğe asılı kalıyorlardı: gri çiziliyor, menü "Kilit çöz" diyordu
 * ama nokta artık hiçbir şeye bağlı değildi. Hiçbir parçanın üzerinde değilse bağ kaldırılır.
 */
export function bagiParcalaraDevret(objects: MathObject[], eskiHostId: string, parcalar: MathObject[]): MathObject[] {
  if (!objects.some((o) => o.type === 'point' && o.onObjectId === eskiHostId)) return objects;
  const hepsi = [...objects, ...parcalar];
  const nk = (id: string) => hepsi.find((x) => x.id === id && x.type === 'point') as PointObject | undefined;
  const uzerinde = (p: PointObject, parca: MathObject): boolean => {
    if (parca.type === 'segment') {
      const a = nk(parca.startPointId);
      const b = nk(parca.endPointId);
      return !!a && !!b && distanceToSegment(p, a, b).distance < 1e-3;
    }
    if (parca.type === 'arc') {
      const m = nk(parca.centerPointId);
      const s = nk(parca.startPointId);
      const e = nk(parca.directionPointId);
      const geo = m && s && e ? getArcGeometry(m, s, e) : null;
      if (!m || !geo) return false;
      if (Math.abs(calculateDistance(m, p) - geo.radius) > 1e-3) return false;
      const fark = (((Math.atan2(p.y - m.y, p.x - m.x) - geo.startAngle) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      return fark <= geo.sweep + 1e-6 || fark >= 2 * Math.PI - 1e-6;
    }
    if (parca.type === 'polygon') {
      const kose = parca.pointIds.map(nk).filter(Boolean) as PointObject[];
      const y = kose.length >= 3 ? closestPointOnPolygonEdge(kose, p) : null;
      return !!y && y.distance < 1e-3;
    }
    return false;
  };
  return objects.map((o) => {
    if (o.type !== 'point' || o.onObjectId !== eskiHostId) return o;
    const yeni = parcalar.find((parca) => uzerinde(o, parca));
    if (yeni) return { ...o, onObjectId: yeni.id } as MathObject;
    const { onObjectId: _atilan, ...kalan } = o;
    return kalan as MathObject;
  });
}

/**
 * Bir nesneyi, üzerine nokta iz düşürmek için gereken sade geometrik biçime çevirir.
 * Desteklenmeyen tür için null döner (o türe nokta bağlanamaz).
 */
export function hostBicimi(o: MathObject, objects: MathObject[]): HostShape | null {
  const nk = (id: string) => objects.find((x) => x.id === id && x.type === 'point') as PointObject | undefined;
  if (o.type === 'segment') {
    const a = nk(o.startPointId);
    const b = nk(o.endPointId);
    return a && b ? { kind: 'segment', a, b } : null;
  }
  if (o.type === 'line') {
    const a = nk(o.point1Id);
    const b = nk(o.point2Id);
    return a && b ? { kind: 'line', a, b } : null;
  }
  if (o.type === 'ray') {
    const a = nk(o.startPointId);
    const b = nk(o.throughPointId);
    return a && b ? { kind: 'ray', a, b } : null;
  }
  if (o.type === 'circle') {
    try {
      const geometry = commandCircleGeometry(o, id => {
        const point = nk(id);
        if (!point) throw new Error('Eksik çember noktası');
        return point;
      });
      return geometry.radius > 0 ? { kind: 'circle', ...geometry } : null;
    } catch { return null; }
  }
  if (o.type === 'ellipse') {
    const merkez = nk(o.centerPointId);
    return merkez
      ? { kind: 'ellipse', center: merkez, radiusX: o.radiusX, radiusY: o.radiusY, rotation: o.rotation }
      : null;
  }
  if (o.type === 'arc' || o.type === 'sector') {
    const merkez = nk(o.centerPointId);
    const bas = nk(o.startPointId);
    const son = nk(o.directionPointId);
    if (!merkez || !bas || !son) return null;
    const geometry = getArcGeometry(merkez, bas, son);
    return geometry ? { kind: 'arc', center: merkez, radius: geometry.radius, startAngle: geometry.startAngle, sweep: geometry.sweep, sector: o.type === 'sector' } : null;
  }
  if (o.type === 'polygon') {
    const kose = o.pointIds.map(nk).filter(Boolean) as PointObject[];
    return kose.length >= 3 ? { kind: 'polygon', vertices: kose } : null;
  }
  // Fonksiyon grafiği: kaydırıcıların şimdiki değerleri ve sahnenin fonksiyonlarıyla (f(x) = g(x) + 1) hesaplanır
  if (o.type === 'function') {
    const derlenmis = compileMathExpression(o.expression);
    if (!derlenmis) return null;
    const kapsam = surguKapsami(objects);
    const aralik = araligiCoz(o, kapsam);
    const f = kisitliFonksiyon((x: number) => withUserFunctions(objects, () => {
      try { return derlenmis(x, kapsam); } catch { return NaN; }
    }), aralik);
    return { kind: 'function', f, alt: aralik?.alt ?? -Infinity, ust: aralik?.ust ?? Infinity };
  }
  return null;
}

/**
 * Bir nesnenin ÜZERİNDE oluşturulmuş noktaları, taşındıktan sonra o nesnenin
 * üzerine geri oturtur.
 *
 * Bu olmadan kullanıcı çember üzerindeki bir noktayı sürüklediğinde nokta
 * çemberden kopuyordu; oysa "nesne üzerinde nokta" tanımı gereği nesneden
 * ayrılmamalı, yalnızca onun ÜZERİNDE kaymalıdır.
 *
 * Taşıyıcılar bağımlılık sırasıyla çözülür. Kilitli bir merkez istenen
 * konuma gidemediğinde çemberdeki noktalar gerçek merkez hareketini izler.
 */
/**
 * Taşıyıcısı artık sahnede olmayan noktaların bağını çözer. Bağlantı kaldırma ya da eski bir
 * kayıt bir noktayı silinmiş nesneye asılı bırakırsa nokta gri çizilir ve menü "Kilit çöz"
 * der, oysa hiçbir şeye bağlı değildir. Sarkık bağ yoksa AYNI dizi döner.
 */
export function sarkikBaglariCoz(objects: MathObject[]): MathObject[] {
  const ids = new Set(objects.map((o) => o.id));
  const sarkik = (o: MathObject) => o.type === 'point' && !!o.onObjectId && !ids.has(o.onObjectId);
  // Açısı silinmiş kol parçası: "açının kolu" hatırlatması da düşer (parça sıradan bir parça olur)
  const sahipsizKol = (o: MathObject) => o.type === 'segment' && !!o.armOfAngleId && !ids.has(o.armOfAngleId);
  if (!objects.some((o) => sarkik(o) || sahipsizKol(o))) return objects;
  return objects.map((o) => {
    if (sahipsizKol(o)) {
      const { armOfAngleId: _kol, ...parca } = o as SegmentObject;
      return parca as MathObject;
    }
    if (!sarkik(o)) return o;
    const { onObjectId: _sarkik, ...serbest } = o as PointObject;
    return serbest as MathObject;
  });
}

/**
 * Ölçüm/açı etiketleri ve etkileşim bileşenleri şekil DEĞİLDİR: bir noktayı "kullanan şekil" sayılmazlar
 * (kilitliOtelemeler, yayYonNoktalariniOturt).
 */
const ETIKET_TURLERI = new Set<string>(['measurement', 'angle', 'checkbox', 'button', 'input_box']);

/**
 * Yay ve daire diliminin yön noktası (üçüncü nokta) yalnız AÇIYI verir; araç onu yayın üstüne koyar. Başlangıç noktası
 * ya da merkez kayınca yarıçap değişiyor, nokta yayın dışında kalıp şekilden kopuyordu (kullanıcı, 25.10.2026: "nokta
 * şekilden yay ve dilimlerde ayrılmamalı"). Önceki durumda yayın ÜSTÜNDE duran ve başka hiçbir şeklin kullanmadığı serbest
 * yön noktası kendi doğrultusunda yeni yarıçapa taşınır; kendisi sürüklenince de yay boyunca kayar. Başka bir şekle ait
 * nokta (ör. açısı yayla gösterilen üçgenin köşesi) ya da baştan yayın dışında duran nokta yerinde kalır. Değişiklik
 * yoksa AYNI dizi döner.
 */
export function yayYonNoktalariniOturt(objects: MathObject[], previous: MathObject[]): MathObject[] {
  if (!objects.some((o) => o.type === 'arc' || o.type === 'sector')) return objects;
  const byId = new Map(objects.map((o) => [o.id, o]));
  const oncekiById = new Map(previous.map((o) => [o.id, o]));
  const nokta = (harita: Map<string, MathObject>, id: string) => {
    const o = harita.get(id);
    return o?.type === 'point' ? o : null;
  };
  const kullanan = new Map<string, number>();
  for (const o of objects) {
    if (ETIKET_TURLERI.has(o.type) || o.type === 'point') continue;
    for (const id of objectDependencies(o)) kullanan.set(id, (kullanan.get(id) ?? 0) + 1);
  }
  const yayda = (merkez: Point2D, bas: Point2D, yon: Point2D) => {
    const r = calculateDistance(merkez, bas);
    return r > 1e-9 && Math.abs(calculateDistance(merkez, yon) - r) <= 1e-6 * Math.max(1, r);
  };
  const tasinan = new Map<string, Point2D>();
  for (const o of objects) {
    if (o.type !== 'arc' && o.type !== 'sector') continue;
    const yon = nokta(byId, o.directionPointId);
    if (!yon || yon.construction || yon.onObjectId || kullanan.get(yon.id) !== 1) continue;
    const onceki = oncekiById.get(o.id);
    if (onceki?.type !== o.type) continue; // Yeni şekil: noktayı oluşturan araç yerleştirir
    const [om, ob, oy] = [onceki.centerPointId, onceki.startPointId, onceki.directionPointId].map((id) => nokta(oncekiById, id));
    if (!om || !ob || !oy || !yayda(om, ob, oy)) continue;
    const merkez = nokta(byId, o.centerPointId);
    const bas = nokta(byId, o.startPointId);
    if (!merkez || !bas || yayda(merkez, bas, yon)) continue;
    const r = calculateDistance(merkez, bas);
    const d = calculateDistance(merkez, yon);
    if (!(r > 1e-9) || !(d > 1e-9)) continue;
    tasinan.set(yon.id, { x: merkez.x + ((yon.x - merkez.x) / d) * r, y: merkez.y + ((yon.y - merkez.y) / d) * r });
  }
  if (tasinan.size === 0) return objects;
  return objects.map((o) => {
    const p = tasinan.get(o.id);
    return p ? ({ ...o, ...p } as MathObject) : o;
  });
}

export function bagliNoktalariOturt(objects: MathObject[], previous: MathObject[] = objects): MathObject[] {
  if (!objects.some(o => o.type === 'point' && o.onObjectId)) return objects;
  objects = sarkikBaglariCoz(objects);
  const resolved = new Map(objects.map(o => [o.id, o]));
  const visited = new Set<string>(), visiting = new Set<string>();
  const oldById = new Map(previous.map(o => [o.id, o]));
  const visit = (id: string) => {
    if (visited.has(id)) return;
    if (visiting.has(id)) throw new Error('Nokta bağlantılarında döngü var. Son geçerli çizim korundu.');
    const object = resolved.get(id);
    if (!object) return;
    visiting.add(id);
    for (const dependency of objectDependencies(object)) visit(dependency);
    if (object.type === 'point' && object.onObjectId) {
      const host = resolved.get(object.onObjectId);
      const shape = host && hostBicimi(host, [...resolved.values()]);
      if (shape) {
        let position: Point2D = object;
        if (shape.kind === 'circle' || shape.kind === 'arc' || shape.kind === 'ellipse') {
          const old = oldById.get(id);
          const unchanged = old?.type === 'point' && old.onObjectId === object.onObjectId && old.x === object.x && old.y === object.y;
          const sourceScene = unchanged ? previous : objects;
          const sourceHost = sourceScene.find(o => o.id === object.onObjectId);
          const sourceShape = sourceHost && hostBicimi(sourceHost, sourceScene);
          if (sourceShape && 'center' in sourceShape) {
            position = { x: shape.center.x + object.x - sourceShape.center.x, y: shape.center.y + object.y - sourceShape.center.y };
            if (unchanged && shape.kind === 'ellipse' && sourceShape.kind === 'ellipse') {
              const oldAngle = (sourceShape.rotation ?? 0) * Math.PI / 180;
              const newAngle = (shape.rotation ?? 0) * Math.PI / 180;
              const dx = object.x - sourceShape.center.x, dy = object.y - sourceShape.center.y;
              const x = (Math.cos(oldAngle) * dx + Math.sin(oldAngle) * dy) * shape.radiusX / sourceShape.radiusX;
              const y = (-Math.sin(oldAngle) * dx + Math.cos(oldAngle) * dy) * shape.radiusY / sourceShape.radiusY;
              position = { x: shape.center.x + Math.cos(newAngle) * x - Math.sin(newAngle) * y, y: shape.center.y + Math.sin(newAngle) * x + Math.cos(newAngle) * y };
            }
            if (unchanged && shape.kind === 'arc' && sourceShape.kind === 'arc' && !shape.sector) {
              const tau = 2 * Math.PI;
              const oldAngle = Math.atan2(object.y - sourceShape.center.y, object.x - sourceShape.center.x);
              const t = Math.min(1, (((oldAngle - sourceShape.startAngle) % tau + tau) % tau) / sourceShape.sweep);
              const angle = shape.startAngle + t * shape.sweep;
              position = { x: shape.center.x + shape.radius * Math.cos(angle), y: shape.center.y + shape.radius * Math.sin(angle) };
            }
          }
        }
        // Fonksiyon değişti (kaydırıcı, formül) ama nokta yerinde: x korunur, nokta grafiği dikey izler. Nokta
        // sürüklendiyse grafiğin en yakın noktasına oturur.
        const eski = oldById.get(id);
        const yerinde = eski?.type === 'point' && eski.onObjectId === object.onObjectId && eski.x === object.x && eski.y === object.y;
        const dikeyY = shape.kind === 'function' && yerinde ? shape.f(object.x) : NaN;
        const projected = Number.isFinite(dikeyY) ? { x: object.x, y: dikeyY } : projectOntoHost(position, shape);
        if (projected && Number.isFinite(projected.x) && Number.isFinite(projected.y)) {
          resolved.set(id, { ...object, x: projected.x, y: projected.y });
        }
      }
    }
    visiting.delete(id);
    visited.add(id);
  };
  for (const object of objects) visit(object.id);
  return objects.map(o => resolved.get(o.id)!);
}

/**
 * Birlikte ötelenen noktalardan biri, bu ötelemeyle BÜTÜN olarak kaymayan bir taşıyıcıya
 * (ör. sabit bir doğru ya da çember) KİLİTLİYSE öteleme vektörünü o nokta taşıyıcısında kalacak
 * biçimde kısıtlar. Bütün noktalar bu ORTAK vektörle kaydırılır; böylece şekil bozulmaz
 * (çemberin yarıçapı, parçanın boyu değişmez). Kilitleri birlikte sağlayan bir öteleme yoksa
 * sıfır vektör döner: şekil yerinde kalır.
 */
export function kilitliOtelemeVektoru(objects: MathObject[], pointIdsToShift: ReadonlySet<string>, delta: Point2D): Point2D {
  const byId = new Map(objects.map((o) => [o.id, o]));
  // Taşıyıcı taşınan bir noktaya (dolaylı da olsa) dayanıyorsa SABİT değildir; üzerindeki noktayı eskisi
  // gibi bagliNoktalariOturt yeniden oturtur (ör. çemberdeki Q ile merkezi birleştiren [OQ] sürüklenirken).
  // Kısıt yalnızca sabit taşıyıcılardan gelir; aksi hâlde vektör hareketli bir hedefi kovalayıp donuyordu.
  const kayanaDayanir = (id: string, gorulen = new Set<string>()): boolean => {
    if (pointIdsToShift.has(id)) return true;
    if (gorulen.has(id)) return false;
    gorulen.add(id);
    const o = byId.get(id);
    return !!o && objectDependencies(o).some((dep) => kayanaDayanir(dep, gorulen));
  };
  const kisitli = objects.filter(
    (o): o is PointObject =>
      o.type === 'point' && !!o.onObjectId && pointIdsToShift.has(o.id) && byId.has(o.onObjectId) && !kayanaDayanir(o.onObjectId)
  );
  if (kisitli.length === 0) return delta;
  const bicimler = new Map(kisitli.map((p) => [p.id, hostBicimi(byId.get(p.onObjectId!)!, objects)] as const));
  let d = delta;
  for (let tur = 0; tur < 16; tur++) {
    let hata = 0;
    for (const p of kisitli) {
      const shape = bicimler.get(p.id);
      const hedef = { x: p.x + d.x, y: p.y + d.y };
      const iz = shape ? projectOntoHost(hedef, shape) : null;
      if (!iz || !Number.isFinite(iz.x) || !Number.isFinite(iz.y)) continue;
      hata = Math.max(hata, Math.hypot(iz.x - hedef.x, iz.y - hedef.y));
      d = { x: iz.x - p.x, y: iz.y - p.y };
    }
    if (hata < 1e-7) return d;
  }
  return { x: 0, y: 0 };
}

/**
 * Taşınan noktaları BAĞLI gruplara ayırır (aynı nesnenin tanım noktaları ya da taşınan bir nesnenin
 * üzerinde duran noktalar) ve her gruba kendi kısıtlı öteleme vektörünü verir. Böylece seçimdeki
 * kilitli bir nokta, seçimdeki bağımsız başka şekilleri dondurmaz. Nokta kimliği → vektör.
 * `capa` verilirse sürüklemenin tutulduğu noktanın grubu `delta` yerine `capa.delta`yı ister: kısıtlı çapa
 * farenin gerisinde kalınca eksik kısmı yeniden ister, diğer gruplar ise yalnızca farenin gerçek adımını alır
 * (yoksa kilitli noktadan tutulan karışık seçimde serbest şekiller her karede fazladan kayıyordu).
 */
export function kilitliOtelemeler(
  objects: MathObject[],
  pointIdsToShift: ReadonlySet<string>,
  delta: Point2D,
  capa?: { id: string; delta: Point2D },
  tutulanlar?: ReadonlySet<string>
): Map<string, Point2D> {
  const sonuc = new Map<string, Point2D>();
  const byId = new Map(objects.map((o) => [o.id, o]));
  const kilitli = (id: string) => {
    const p = byId.get(id);
    return p?.type === 'point' && !!p.onObjectId;
  };
  if (![...pointIdsToShift].some(kilitli)) {
    for (const id of pointIdsToShift) sonuc.set(id, delta);
    return sonuc;
  }
  const kok = new Map<string, string>();
  for (const id of pointIdsToShift) kok.set(id, id);
  const bul = (id: string): string => {
    let k = id;
    while (kok.get(k) !== k) k = kok.get(k)!;
    return k;
  };
  const birlestir = (ids: string[]) => {
    const kayanlar = ids.filter((id) => pointIdsToShift.has(id));
    for (const id of kayanlar.slice(1)) kok.set(bul(id), bul(kayanlar[0]));
  };
  // Ölçüm/açı etiketleri ve etkileşim bileşenleri (ETIKET_TURLERI) şekil DEĞİLDİR: bir eğim etiketi serbest üçgeni
  // kilitli noktaya bağlayıp üçgeni dondurmasın. Grupları gerçek şekiller, üzerinde durulan taşıyıcılar ve KENDİSİ
  // sürüklenen açı nesnesi kurar (moveObjects yalnızca açının noktalarını taşır; kolları birlikte kaymazsa açı bozulur).
  // Seçimdeki ölçüm etiketi ya da onay kutusu noktalarını taşımadığından grup bağlamaz.
  for (const o of objects) {
    if (ETIKET_TURLERI.has(o.type) && !(o.type === 'angle' && tutulanlar?.has(o.id))) continue;
    if (o.type !== 'point') birlestir(objectDependencies(o));
    else if (o.onObjectId && byId.has(o.onObjectId)) birlestir([o.id, ...objectDependencies(byId.get(o.onObjectId)!)]);
  }
  const gruplar = new Map<string, Set<string>>();
  for (const id of pointIdsToShift) {
    const k = bul(id);
    if (!gruplar.has(k)) gruplar.set(k, new Set());
    gruplar.get(k)!.add(id);
  }
  for (const grup of gruplar.values()) {
    const istek = capa && grup.has(capa.id) ? capa.delta : delta;
    const v = [...grup].some(kilitli) ? kilitliOtelemeVektoru(objects, grup, istek) : istek;
    for (const id of grup) sonuc.set(id, v);
  }
  return sonuc;
}

/**
 * Bir nesnenin doğrudan BAĞLI OLDUĞU nesnelerin kimlikleri.
 *
 * Tek yerde toplanır ki yeni bir nesne türü eklendiğinde silme, bu listeye
 * eklenmediği için sessizce eksik kalmasın (elips, ölçüm etiketi ve etkileşim
 * bileşenleri tam olarak bu yüzden atlanıyordu: şekil silinince etiketleri
 * ekranda kalıyordu).
 */
export function objectDependencies(o: MathObject): string[] {
  switch (o.type) {
    case 'segment':
      return [o.startPointId, o.endPointId];
    case 'line':
      return [o.point1Id, o.point2Id];
    case 'ray':
      return [o.startPointId, o.throughPointId];
    case 'circle':
      return o.throughPointIds && o.throughPointIds.length > 0
        ? [...o.throughPointIds, ...(o.radiusPointId ? [o.radiusPointId] : [])]
        : [o.centerPointId, ...(o.radiusPointId ? [o.radiusPointId] : [])];
    case 'ellipse':
      return [o.centerPointId, ...Object.values(o.sliderBindings ?? {})];
    case 'arc':
    case 'sector':
      return [o.centerPointId, o.startPointId, o.directionPointId];
    case 'angle':
      return [o.point1Id, o.vertexPointId, o.point3Id, ...(o.valueSliderId ? [o.valueSliderId] : [])];
    case 'polygon':
      return o.pointIds;
    case 'measurement':
      // Yay ölçümü çembere de bağlıdır: çember (ya da merkezi) silinince ölçüm de gider
      return o.kind === 'arc' ? arcMeasurementDependencies(o) : o.pointIds;
    case 'checkbox':
      return o.targetIds;
    case 'button': {
      const act = o.action;
      if (act.kind === 'toggle') return act.targetIds;
      if (act.kind === 'animate') return [...(act.sliderIds ?? []), ...(act.targetIds ?? [])];
      if (act.kind === 'setSlider') return [act.sliderId];
      if (act.kind === 'setValue') return [act.targetId];
      return [];
    }
    case 'input_box':
      return [o.targetId];
    // Canlı bağıntı yazısı (canliIliski.ts): şekli ya da kaydırıcısı silinince yazı da silinir
    case 'text':
      return o.canliIliski ? [...o.canliIliski.pointIds, ...(o.canliIliski.sliderIds ?? [])] : [];
    case 'point':
      // Bir nesnenin ÜZERİNDE duran nokta, o nesneye bağlıdır
      return [...(o.onObjectId ? [o.onObjectId] : []), ...constructionDependencies(o)];
    // Dönüşüm görüntüsü: kaynak grafik, ayna, merkez ya da vektör silinince görüntü de silinir
    case 'function':
    case 'curve':
      return o.goruntu ? goruntuBagimliliklari(o.goruntu) : [];
    default:
      return [];
  }
}

/**
 * Silinecek nesnelerle birlikte kaldırılması gerekenlerin tamamı.
 *
 * Dört kural birlikte çalışır:
 *  1. BAĞIMLILIK: bir nesne, silinen bir nesneye dayanıyorsa o da silinir (geçişli).
 *     Böylece hiçbir nesne var olmayan bir noktaya işaret eder hâlde kalmaz.
 *  2. ŞEKLE AİT ETİKETLER: bir ŞEKİL silindiğinde, yalnızca o şeklin noktalarını
 *     kullanan açı ve ölçüm etiketleri de silinir. Üçgeni silen kullanıcı, üçgenin
 *     açısının ekranda kalmasını beklemez. (Bu fonksiyon noktaları silmez; şeklin kendi noktalarını planDeletion toplar.)
 *  3. KOLU SİLİNEN AÇI: açının bir kolunu çizen şekil (parça, doğru, ışın, çokgen kenarı)
 *     silinir ve o kolu başka hiçbir şekil çizmezse açı da silinir (providesAngleArm).
 *  4. AÇIYLA ÇİZİLEN KOLLAR: açının KENDİSİ silinince, açıyla aynı adımda onun kolu olarak
 *     çizilen parçalar (armOfAngleId) da silinir; kalan bir nesne onlara dayanmıyorsa.
 *
 * keepPoints: "Yalnızca şekli sil" - kullanılmayan çember merkezi de kalır.
 */
export function collectDependentIds(objects: MathObject[], ids: string[], options: { keepPoints?: boolean } = {}): Set<string> {
  const removal = new Set<string>(ids);

  // 1) Geçişli bağımlılık
  let changed = true;
  while (changed) {
    changed = false;
    for (const o of objects) {
      if (removal.has(o.id)) continue;
      if (objectDependencies(o).some((d) => removal.has(d))) {
        removal.add(o.id);
        changed = true;
      }
    }
  }

  // 2) Silinen ŞEKİLLERİN noktaları
  const sekilNoktalari = new Set<string>();
  for (const o of objects) {
    if (!removal.has(o.id)) continue;
    if (o.type === 'point' || o.type === 'angle' || o.type === 'measurement') continue;
    for (const d of objectDependencies(o)) {
      if (objects.some((x) => x.id === d && x.type === 'point')) sekilNoktalari.add(d);
    }
  }

  if (sekilNoktalari.size > 0) {
    let degisti = true;
    while (degisti) {
      degisti = false;
      for (const o of objects) {
        if (removal.has(o.id)) continue;
        if (o.type !== 'angle' && o.type !== 'measurement') continue;
        const kullandigi = objectDependencies(o);
        // Etiket YALNIZCA silinen şeklin noktalarını kullanıyorsa o şekle aittir
        if (kullandigi.length > 0 && kullandigi.every((d) => sekilNoktalari.has(d))) {
          removal.add(o.id);
          degisti = true;
        }
      }
    }
  }

  // 3) KOLU SİLİNEN AÇI: açının iki kolundan biri (köşe -> 1. nokta ya da köşe -> 3. nokta)
  //    silinen bir şekil tarafından çiziliyordu ve artık KALAN hiçbir şekil onu çizmiyorsa açı da gider.
  //    Yoksa yay ve derece rozeti, kolu olmayan bir köşede boşlukta asılı kalıyordu.
  //    Kolu hiçbir şekil tarafından çizilmemiş serbest üç noktalı açılar bu kuraldan etkilenmez.
  const kolSekilleri = objects.filter(
    (o) => o.type === 'segment' || o.type === 'line' || o.type === 'ray' || o.type === 'polygon'
  );
  const silinenKollar = kolSekilleri.filter((o) => removal.has(o.id));
  if (silinenKollar.length > 0) {
    const kalanKollar = kolSekilleri.filter((o) => !removal.has(o.id));
    for (const o of objects) {
      if (o.type !== 'angle' || removal.has(o.id)) continue;
      const koptu = [o.point1Id, o.point3Id].some(
        (uc) =>
          silinenKollar.some((s) => providesAngleArm(s, o.vertexPointId, uc)) &&
          !kalanKollar.some((s) => providesAngleArm(s, o.vertexPointId, uc))
      );
      if (koptu) removal.add(o.id);
    }
  }

  // 4) AÇIYLA BİRLİKTE ÇİZİLEN KOLLAR: kullanıcı AÇININ KENDİSİNİ sildiyse (rozet, yay, liste, "ABC açısını sil"),
  //    Açı aracının ve "ABC açısını çiz" komutunun açıyla aynı adımda çizdiği kol parçaları da gider; yoksa yay
  //    silinse de açının iki turuncu çizgisi ekranda kalıyordu. Parça hâlâ o açının kolu olmalı (kopyası ya da
  //    uçları değişmiş parça sayılmaz). KALAN bir nesnenin dayandığı (üzerindeki nokta, kesişim...) ya da kalan
  //    başka bir açının kolunu tek başına çizen parça korunur. Açı başka bir silmenin sonucu olarak giderse
  //    (kolu, uç noktası, üçgeni silindi) kollar yalnızca yukarıdaki kurallara uyar.
  const istenenler = new Set(ids);
  const silinenAcilar = objects.filter((o): o is AngleObject => o.type === 'angle' && istenenler.has(o.id));
  if (silinenAcilar.length > 0) {
    const adaylar = objects.filter(
      (o): o is SegmentObject =>
        o.type === 'segment' &&
        !removal.has(o.id) &&
        silinenAcilar.some(
          (a) =>
            o.armOfAngleId === a.id &&
            (providesAngleArm(o, a.vertexPointId, a.point1Id) || providesAngleArm(o, a.vertexPointId, a.point3Id))
        )
    );
    if (adaylar.length > 0) {
      const adayIds = new Set(adaylar.map((s) => s.id));
      const kalanlar = objects.filter((o) => !removal.has(o.id) && !adayIds.has(o.id));
      const kalanKolSekilleri = kalanlar.filter(
        (o) => o.type === 'segment' || o.type === 'line' || o.type === 'ray' || o.type === 'polygon'
      );
      for (const s of adaylar) {
        if (kalanlar.some((o) => objectDependencies(o).includes(s.id))) continue;
        const tekKol = kalanlar.some(
          (o) =>
            o.type === 'angle' &&
            [o.point1Id, o.point3Id].some(
              (uc) =>
                providesAngleArm(s, o.vertexPointId, uc) &&
                !kalanKolSekilleri.some((k) => providesAngleArm(k, o.vertexPointId, uc))
            )
        );
        if (!tekKol) removal.add(s.id);
      }
    }
  }

  // Silinen çemberin artık hiçbir nesnede kullanılmayan merkezi sahnede kalmasın.
  // Ortak merkezler ve başka inşaların kullandığı noktalar korunur.
  const centers = new Set<string>(options.keepPoints ? [] : objects.flatMap(o =>
    o.type === 'circle' && removal.has(o.id) && !o.throughPointIds?.length ? [o.centerPointId] : []));
  let centerRemoved = true;
  while (centerRemoved) {
    centerRemoved = false;
    for (const id of centers) {
      if (removal.has(id) || !objects.some(o => o.id === id && o.type === 'point')) continue;
      const inUse = objects.some(o => !removal.has(o.id) && o.id !== id && objectDependencies(o).includes(id));
      if (!inUse) { removal.add(id); centerRemoved = true; }
    }
  }
  return removal;
}

export interface DeletionOptions {
  /**
   * "Yalnızca şekli sil (noktalar kalsın)": hiçbir nokta şeklin kendi noktası diye silinmez, kullanılmayan çember
   * merkezi de kalır. Seçimde şekille birlikte noktalar da varsa (çerçeveyle seçim) o noktalar da kalır; şeklin
   * ÜZERİNDE duran noktalar silinmez, bağı çözülüp serbest nokta olur.
   */
  keepPoints?: boolean;
  /** Kullanımda sayılan kimlikler: yarım kalmış çokgen/parça çiziminin tıklanmış noktaları (pendingPointIds). */
  protectedIds?: readonly string[];
}

export interface DeletionPlan {
  /** Silinecek her şey: istenenler + bağımlıları (collectDependentIds) + şekillerin kullanılmayan kendi noktaları. */
  removal: Set<string>;
  /** Kendi noktaları toplanan (ya da keepPoints'te noktaları korunan) istenen şekiller. İpucu ve yanıt bunları anar. */
  shapeIds: string[];
  /** İstenen bir şekle ait olduğu için giden noktalar (istenenler hariç), sahne sırasıyla. */
  ownPointIds: string[];
  /** keepPoints: varsayılan silmenin ya da seçimin götüreceği ama yerinde kalan noktalar, sahne sırasıyla. */
  keptPointIds: string[];
  /** keepPoints: silinen şeklin ÜZERİNDE durduğu için bağı çözülecek (serbest kalacak) noktalar. */
  unbindIds: string[];
}

/** Dönüşüm kurulumları: merkez, eksen, vektör ve ön görüntü öğretmenin kendi noktasıdır, görüntüye ait değildir. */
const DONUSUM_KURULUMLARI = new Set<string>(['reflect', 'rotate', 'translate', 'dilate']);
const KOL_CIZEN_TURLER = new Set<string>(['segment', 'line', 'ray', 'polygon']);

const baginiCoz = (o: MathObject): MathObject => {
  if (o.type !== 'point' || !o.onObjectId) return o;
  const { onObjectId: _tasiyici, ...serbest } = o;
  return serbest as MathObject;
};

/**
 * ŞEKLİN KENDİ NOKTALARI KURALI: silme planı. Ekrandaki her silme yolu (Delete/Backspace, sağ tık "Sil", Sil aracı,
 * seçim çubuğu, Düzenle > Sil, nesne listesi, çerçeveyle seçim, 3B görünüm) ve yazılı/sesli "sil" komutu bu tek
 * fonksiyondan geçer; aynı şekil hangi yoldan silinirse silinsin aynı noktalar gider.
 *
 * 0) Taban: collectDependentIds (bağımlılar, şekle ait etiketler, kolu kopan açı, açının kolları, çember merkezi).
 * 1) Tohumlar: nokta tanımlı şekiller (çokgen, parça, doğru, ışın, çember, elips, yay, dilim). Açıkça istenen şekil her
 *    zaman tohumdur - çerçeveyle seçimde şekil de seçimin içindedir (isObjectInMarquee bir köşe kutuya girince şekli
 *    seçer), o yüzden kutu nereye denk gelirse gelsin aynı noktalar gider. İstenen bir ŞEKİL yüzünden zincirde giden
 *    şekiller de tohumdur (çemberin üzerindeki noktaya bağlı parçanın öbür ucu ortada kalmasın). Şekil OLMAYAN bir
 *    isteğin (nokta, açı, ölçüm, metin) zincirinde giden şekil tohum olmaz: nokta silmek başka noktaları, açı/ölçüm
 *    silmek hiçbir noktayı silmez. |AB| ölçüm parçası da (Uzunluk/Birim ölç) etiket sayılır, tohum olmaz.
 * 2) Adaylar: tohumların tanım noktaları (köşe, uç, merkez, yarıçap noktası, geçtiği noktalar) ve bunların kurulum
 *    kaynakları (orta nokta, oran, ayak, açıortay, üçgen köşesi/merkezi...); gizli yardımcılar dâhil. Dönüşümlerin
 *    (yansıma, döndürme, öteleme, büyütme) GÖRÜNÜR SERBEST kaynakları (döndürme merkezi O, vektör uçları) aday olmaz.
 *    Silinen bir açının, şeklin kendi noktaları arasında açıyla birlikte çizilmiş kol parçaları (armOfAngleId) da gider:
 *    yoksa üçgenle birlikte ölçülmüş açının turuncu kolları noktaları ekranda tutuyordu.
 * 3) Kullanım denetimi (en büyük sabit nokta): aday, KALAN bir nesne onu kullanıyorsa (bağımlılık, ÜZERİNDE durduğu
 *    şekil, açı, ölçüm, yay ölçümü, onay kutusu/düğme hedefi...), izi açık ya da canlandırılıyorsa veya yarım kalmış bir
 *    çizimin tıklanmış noktasıysa kalır. Kalan aday kendi kaynaklarını da korur.
 * keepPoints ("Yalnızca şekli sil"): 1-3 atlanır, yalnızca şekil ve gerçek bağımlıları gider.
 *
 * Saftır (StrictMode'da güncelleyici iki kez çalışır): girdiyi değiştirmez, kimlik üretmez.
 */
export function planDeletion(objects: MathObject[], ids: string[], options: DeletionOptions = {}): DeletionPlan {
  const byId = new Map(objects.map((o) => [o.id, o]));
  const noktaMi = (id: string | undefined): id is string => !!id && byId.get(id)?.type === 'point';
  const sekilMi = (id: string) => {
    const o = byId.get(id);
    return !!o && NOKTALI_SEKILLER.has(o.type);
  };
  /** Kendi noktaları toplanabilecek şekil: nokta tanımlı ve ölçüm etiketi olmayan (|AB| ölçüm parçası nokta silmez). */
  const tohumOlabilir = (id: string) => {
    const o = byId.get(id);
    return !!o && NOKTALI_SEKILLER.has(o.type) && !olcumParcasiMi(o);
  };

  if (options.keepPoints) {
    const sekiller = ids.filter(sekilMi);
    // Çerçeveyle seçimde şekille birlikte gelen noktalar da kalır: madde "noktalar kalsın" diyor.
    const istenen = sekiller.length ? ids.filter((id) => !noktaMi(id)) : [...ids];
    const istenenSet = new Set(istenen);
    const baglilar = new Set(
      objects.filter((o) => o.type === 'point' && !!o.onObjectId && istenenSet.has(o.onObjectId) && !istenenSet.has(o.id)).map((o) => o.id)
    );
    const gorunum = baglilar.size ? objects.map((o) => (baglilar.has(o.id) ? baginiCoz(o) : o)) : objects;
    const removal = collectDependentIds(gorunum, istenen, { keepPoints: true });
    const unbindIds = objects.filter((o) => baglilar.has(o.id) && !removal.has(o.id)).map((o) => o.id);
    const varsayilan = planDeletion(objects, istenen, { protectedIds: options.protectedIds });
    const kalan = new Set([...varsayilan.ownPointIds, ...ids.filter(noktaMi), ...unbindIds]);
    const keptPointIds = objects.filter((o) => kalan.has(o.id) && !removal.has(o.id)).map((o) => o.id);
    return { removal, shapeIds: sekiller, ownPointIds: [], keptPointIds, unbindIds };
  }

  const istenen = new Set(ids);
  const removal = collectDependentIds(objects, ids);
  const bos: DeletionPlan = { removal, shapeIds: [], ownPointIds: [], keptPointIds: [], unbindIds: [] };
  // Şekil olmayan isteklerin (nokta, açı, ölçüm, metin...) zinciri: bunlar yüzünden giden şekil tohum olmaz, çünkü
  // nokta silmek başka noktaları, açı/ölçüm silmek hiçbir noktayı silmez.
  const sekilOlmayanlar = ids.filter((id) => byId.has(id) && !tohumOlabilir(id));
  const yanSonuc = sekilOlmayanlar.length ? collectDependentIds(objects, sekilOlmayanlar) : new Set<string>();
  const tohumlar = objects.filter(
    (o) => removal.has(o.id) && tohumOlabilir(o.id) && (istenen.has(o.id) || !yanSonuc.has(o.id))
  );
  if (!tohumlar.length) return bos;

  // 2) Adaylar: tanım noktaları ve kurulum kaynakları (yalnızca noktalar; şekil ve kaydırıcıya geçilmez)
  const adaylar = new Set<string>();
  const gezilen = new Set<string>();
  const kuyruk = tohumlar.flatMap((o) => objectDependencies(o)).filter(noktaMi);
  while (kuyruk.length) {
    const id = kuyruk.pop()!;
    if (gezilen.has(id)) continue;
    gezilen.add(id);
    if (!istenen.has(id)) adaylar.add(id);
    const p = byId.get(id) as PointObject;
    const donusum = !!p.construction && DONUSUM_KURULUMLARI.has(p.construction.kind);
    for (const kaynak of constructionDependencies(p)) {
      if (!noktaMi(kaynak)) continue;
      const k = byId.get(kaynak) as PointObject;
      if (donusum && k.visible !== false && !k.construction) continue;
      kuyruk.push(kaynak);
    }
  }

  // Silinen açının şeklin kendi noktaları arasında açıyla birlikte çizilmiş kolları (kural 4'ün korumalarıyla)
  const silinenAcilar = objects.filter((o): o is AngleObject => o.type === 'angle' && removal.has(o.id) && !istenen.has(o.id));
  if (silinenAcilar.length > 0) {
    const kollar = objects.filter(
      (o): o is SegmentObject =>
        o.type === 'segment' &&
        !removal.has(o.id) &&
        !!o.armOfAngleId &&
        adaylar.has(o.startPointId) &&
        adaylar.has(o.endPointId) &&
        silinenAcilar.some(
          (a) =>
            a.id === o.armOfAngleId &&
            (providesAngleArm(o, a.vertexPointId, a.point1Id) || providesAngleArm(o, a.vertexPointId, a.point3Id))
        )
    );
    if (kollar.length > 0) {
      const kolIds = new Set(kollar.map((s) => s.id));
      const kalanlar = objects.filter((o) => !removal.has(o.id) && !kolIds.has(o.id));
      const kalanKolSekilleri = kalanlar.filter((o) => KOL_CIZEN_TURLER.has(o.type));
      for (const s of kollar) {
        if (kalanlar.some((o) => objectDependencies(o).includes(s.id))) continue;
        const tekKol = kalanlar.some(
          (o) =>
            o.type === 'angle' &&
            [o.point1Id, o.point3Id].some(
              (uc) =>
                providesAngleArm(s, o.vertexPointId, uc) &&
                !kalanKolSekilleri.some((k) => providesAngleArm(k, o.vertexPointId, uc))
            )
        );
        if (!tekKol) removal.add(s.id);
      }
    }
  }

  // 3) Kullanım denetimi: ters dizin bir kez kurulur, sonra en büyük sabit nokta
  const kullananlar = new Map<string, string[]>();
  for (const o of objects) {
    if (removal.has(o.id)) continue;
    for (const d of objectDependencies(o)) {
      if (d === o.id || !adaylar.has(d)) continue;
      const liste = kullananlar.get(d);
      if (liste) liste.push(o.id);
      else kullananlar.set(d, [o.id]);
    }
  }
  const korunan = new Set(options.protectedIds ?? []);
  const gidecek = new Set([...adaylar].filter((id) => !removal.has(id)));
  for (let degisti = true; degisti; ) {
    degisti = false;
    for (const id of gidecek) {
      const p = byId.get(id) as PointObject;
      const kalir =
        korunan.has(id) ||
        !!p.showTrace ||
        !!p.animating ||
        (!!p.onObjectId && byId.has(p.onObjectId) && !removal.has(p.onObjectId)) ||
        (kullananlar.get(id) ?? []).some((u) => !gidecek.has(u));
      if (kalir) {
        gidecek.delete(id);
        degisti = true;
      }
    }
  }
  for (const id of gidecek) removal.add(id);
  return {
    ...bos,
    // İpucu ve yanıt yalnızca AÇIKÇA istenen şekli anar; zincirde giden şekiller "Bağlı N nesne" sayısına girer.
    shapeIds: tohumlar.filter((o) => istenen.has(o.id)).map((o) => o.id),
    ownPointIds: objects.filter((o) => adaylar.has(o.id) && removal.has(o.id)).map((o) => o.id),
  };
}

/** Yalnızca silinecek kimlikler (metin gerekmeyen çağıranlar için). */
export function collectDeletionIds(objects: MathObject[], ids: string[], options: DeletionOptions = {}): Set<string> {
  return planDeletion(objects, ids, options).removal;
}

/** Planı uygular: silinecekleri çıkarır, keepPoints'te silinen şeklin üzerindeki noktaların bağını çözer. Saftır. */
export function applyDeletionPlan(objects: MathObject[], plan: DeletionPlan): MathObject[] {
  const coz = new Set(plan.unbindIds);
  // Sahnede gerçekten değişen bir şey yoksa AYNI dizi döner: eskimiş bir seçimle silme boş bir geçmiş adımı açmasın
  // (docReducer, raw === prev olduğunda commit'i atar).
  if (!objects.some((o) => plan.removal.has(o.id) || coz.has(o.id))) return objects;
  return objects.filter((o) => !plan.removal.has(o.id)).map((o) => (coz.has(o.id) ? baginiCoz(o) : o));
}

/**
 * Bir şekli vektör kadar ötelenmiş KOPYASINA çevirir.
 *
 * Öteleme bir izometridir: şeklin biçimi ve boyutu değişmez, yalnızca yeri kayar.
 * Bu yüzden şeklin tanım noktalarının kopyaları üretilip yeni şekil bunlara bağlanır;
 * özgün şekil olduğu gibi kalır (9. sınıf dönüşüm konusunda "görüntü" budur).
 *
 * Desteklenmeyen tür için null döner.
 */
function oteleSekil(
  hedef: MathObject,
  vektor: Point2D,
  objs: MathObject[],
  noktaUret: (x: number, y: number, renk?: string) => PointObject
): MathObject[] | null {
  const noktaBul = (id: string) =>
    objs.find((o) => o.id === id && o.type === 'point') as PointObject | undefined;

  /**
   * Verilen nokta kimliklerinin ötelenmiş kopyalarını üretir; eşleme tablosuyla döner. Görüntü adı başka bir
   * dönüşümde kullanılmışsa bir üs daha alır (A' doluysa A''; alan uzmanı, 4. tur).
   */
  const kopyala = (ids: string[]): { yeniler: PointObject[]; esleme: Map<string, string> } | null => {
    const yeniler: PointObject[] = [];
    const esleme = new Map<string, string>();
    const kaynaklar = ids.map(noktaBul);
    if (kaynaklar.some((p) => !p)) return null;
    const adlar = goruntuNoktaAdlari(
      (kaynaklar as PointObject[]).map((p) => p.label),
      objs.filter((o) => o.type === 'point').map((o) => o.label)
    );
    (kaynaklar as PointObject[]).forEach((p, i) => {
      const yeni = noktaUret(p.x + vektor.x, p.y + vektor.y, NESNE_RENGI.mor);
      yeni.label = adlar[i];
      yeni.donusum = 'oteleme';
      yeniler.push(yeni);
      esleme.set(p.id, yeni.id);
    });
    return { yeniler, esleme };
  };

  const ortak = { visible: true, showLabel: true, createdAt: Date.now(), color: NESNE_RENGI.mor, donusum: 'oteleme' as const };

  // Görsel: kopyası vektör kadar ötede (dönme ve aynalama korunur)
  if (hedef.type === 'image') {
    return [{ ...hedef, id: createId('img'), label: `${hedef.label || 'Görsel'} (öteleme)`, x: hedef.x + vektor.x, y: hedef.y + vektor.y, createdAt: Date.now() } as MathObject];
  }

  if (hedef.type === 'polygon') {
    const k = kopyala(hedef.pointIds);
    if (!k) return null;
    return [
      ...k.yeniler,
      {
        ...ortak,
        id: createId('poly'),
        type: 'polygon',
        label: `${hedef.label || 'Çokgen'} (öteleme)`,
        pointIds: hedef.pointIds.map((id) => k.esleme.get(id) as string),
        fillColor: NESNE_RENGI.mor,
        fillOpacity: 0.15,
      } as MathObject,
    ];
  }

  if (hedef.type === 'segment') {
    const k = kopyala([hedef.startPointId, hedef.endPointId]);
    if (!k) return null;
    return [
      ...k.yeniler,
      {
        ...ortak,
        id: createId('seg'),
        type: 'segment',
        label: `${hedef.label || 'Doğru Parçası'} (öteleme)`,
        startPointId: k.esleme.get(hedef.startPointId) as string,
        endPointId: k.esleme.get(hedef.endPointId) as string,
      } as MathObject,
    ];
  }

  if (hedef.type === 'circle') {
    const merkezId = hedef.centerPointId;
    const ids = [merkezId, hedef.radiusPointId].filter(Boolean) as string[];
    const k = kopyala(ids.length ? ids : []);
    if (!k) return null;
    return [
      ...k.yeniler,
      {
        ...ortak,
        id: createId('circ'),
        type: 'circle',
        label: `${hedef.label || 'Çember'} (öteleme)`,
        centerPointId: k.esleme.get(merkezId) as string,
        radiusPointId: hedef.radiusPointId ? (k.esleme.get(hedef.radiusPointId) as string) : undefined,
        fixedRadius: hedef.fixedRadius,
        fillOpacity: hedef.fillOpacity ?? 0.08,
      } as MathObject,
    ];
  }

  if (hedef.type === 'ellipse') {
    const k = kopyala([hedef.centerPointId]);
    if (!k) return null;
    return [
      ...k.yeniler,
      {
        ...ortak,
        id: createId('elp'),
        type: 'ellipse',
        label: `${hedef.label || 'Elips'} (öteleme)`,
        centerPointId: k.esleme.get(hedef.centerPointId) as string,
        radiusX: hedef.radiusX,
        radiusY: hedef.radiusY,
        rotation: hedef.rotation,
        fillColor: NESNE_RENGI.mor,
        fillOpacity: hedef.fillOpacity ?? 0.12,
      } as MathObject,
    ];
  }

  if (hedef.type === 'arc' || hedef.type === 'sector') {
    const k = kopyala([hedef.centerPointId, hedef.startPointId, hedef.directionPointId]);
    if (!k) return null;
    const taban = {
      ...ortak,
      centerPointId: k.esleme.get(hedef.centerPointId) as string,
      startPointId: k.esleme.get(hedef.startPointId) as string,
      directionPointId: k.esleme.get(hedef.directionPointId) as string,
    };
    return [
      ...k.yeniler,
      hedef.type === 'arc'
        ? ({ ...taban, id: createId('arc'), type: 'arc', label: `${hedef.label || 'Yay'} (öteleme)` } as MathObject)
        : ({
            ...taban,
            id: createId('sec'),
            type: 'sector',
            label: `${hedef.label || 'Daire Dilimi'} (öteleme)`,
            fillColor: NESNE_RENGI.mor,
            fillOpacity: 0.3,
          } as MathObject),
    ];
  }

  if (hedef.type === 'point') {
    // Tek nokta da şekiller gibi: ad doluysa bir üs daha, türü Nesneler listesinde yazılır (denetim, 4. tur)
    const k = kopyala([hedef.id]);
    return k ? k.yeniler : null;
  }

  return null;
}

/** LocalStorage'daki serbest çalışma kaydını doğrulayarak okur. */
function loadSavedSandboxProject(kademe: LevelId | null): ProjectFile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = oturumKaydiniOku(WORKSPACE_STORAGE_KEY, kademe);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.version !== WORKSPACE_STORAGE_VERSION || !Array.isArray(parsed.objects)) throw new Error('Geçersiz yerel kayıt');
    return parseProjectFile({ ...parsed, objects: sarkikBaglariCoz(eskiMerkezAcilariniTasi(parsed.objects)) });
  } catch (e) {
    throw new Error('Kayıtlı çizim açılamadı. Önceki kayıt korunuyor; çalışmanızı Dosya menüsünden kaydedebilirsiniz.');
  }
}

/**
 * ESKİ KAYITLARI ONARIR.
 *
 * Eskiden "Açısını ölç (merkez açı)" yay/dilim için AYRI bir AngleObject üretiyordu.
 * Artık merkez açı şeklin kendi `showCentralAngle` bayrağıyla gösteriliyor. Eski
 * belgeler açıldığında ikisi birden çizilirse aynı açı için İKİ rozet oluşur:
 * kullanıcı birine tıklayıp gizliyor, öteki ekranda kalıyor ("tıklıyorum gizlenmiyor").
 *
 * Üstelik yarım çemberde eski rozet YANLIŞ TARAFTA duruyordu: merkez, başlangıç ve
 * bitiş noktaları doğrusal olduğu için açı 180° oluyor ve "en kısa dönüş" kuralı
 * yayın hangi tarafta olduğunu bilemiyor. Şeklin kendi taraması bunu bildiğinden
 * doğru gösterim yeni yoldur.
 *
 * Bu yüzden eski merkez açı nesneleri kaldırılır ve görünürlükleri şekle aktarılır.
 */
export function eskiMerkezAcilariniTasi(objects: MathObject[]): MathObject[] {
  const yaylar = objects.filter((o) => o.type === 'arc' || o.type === 'sector') as (
    | ArcObject
    | SectorObject
  )[];
  if (yaylar.length === 0) return objects;

  const kaldirilacak = new Map<string, boolean>(); // açı id -> showValue

  for (const y of yaylar) {
    for (const o of objects) {
      if (o.type !== 'angle') continue;
      const a = o as AngleObject;
      if (a.vertexPointId !== y.centerPointId) continue;
      const kollar = [a.point1Id, a.point3Id].sort().join('|');
      const yayKollari = [y.startPointId, y.directionPointId].sort().join('|');
      if (kollar !== yayKollari) continue;
      kaldirilacak.set(a.id, a.showValue !== false);
    }
  }
  if (kaldirilacak.size === 0) return objects;

  return objects
    .filter((o) => !kaldirilacak.has(o.id))
    .map((o) => {
      if (o.type !== 'arc' && o.type !== 'sector') return o;
      const y = o as ArcObject | SectorObject;
      const eslesen = objects.find(
        (x) =>
          x.type === 'angle' &&
          kaldirilacak.has(x.id) &&
          (x as AngleObject).vertexPointId === y.centerPointId
      ) as AngleObject | undefined;
      if (!eslesen) return o;
      return { ...y, showCentralAngle: kaldirilacak.get(eslesen.id) } as MathObject;
    });
}

// ---------------------------------------------------------------------------
// Nesne + Geçmiş Durum Makinesi (Tek atomik "commit" yolu)
// ---------------------------------------------------------------------------

interface DocState {
  constraintError?: string | null;
  objects: MathObject[];
  history: (WorkspaceHistoryStep & { projectChange?: { before: ProjectFile; after: ProjectFile } })[];
  historyIndex: number;
  persist: boolean; // Serbest çalışma masasında LocalStorage'a kaydedilsin mi
}

type DocAction =
  | { type: 'project'; before: ProjectFile; after: ProjectFile }
  // now: eylemin GÖNDERİLDİĞİ an (reducer'ın çalıştığı an değil). 3B cisim geçmişi de gönderim
  // anını kullanır; aynı olay işleyicisindeki karma silme böylece render süresinden bağımsız
  // olarak iki geçmişte de neredeyse aynı zamanı taşır (ortakGecmis).
  | { type: 'commit'; next: ObjectsUpdater; description: string; now?: number }
  | { type: 'set'; next: React.SetStateAction<MathObject[]> }
  | { type: 'record'; description: string; now?: number }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'reset'; objects: MathObject[]; description: string; persist: boolean };

const initialDocState: DocState = {
  objects: [],
  history: [],
  historyIndex: -1,
  persist: false,
};

function resolveUpdater(next: ObjectsUpdater, prev: MathObject[]): MathObject[] {
  const raw = typeof next === 'function' ? next(prev) : next;
  // Güncelleyici hiçbir şeyi değiştirmediyse (aynı dizi) çözümleme zinciri yeni bir dizi üretip
  // "değişiklik var" sanılmasına yol açmasın: aksi hâlde 'record' geçmişe boş bir adım yazıyordu
  // (ör. 3B'de orta noktanın z okuyla sürüklenmesi, ardından Ctrl+Z hiçbir şey yapmıyor gibi).
  if (raw === prev) return prev;
  // Son adım: kurulumlu ve nesne üzerindeki noktaların 3B z'si kaynaklarından türetilir (bkz. zEkseni).
  // Çemberi/noktası kalmamış yay ölçümleri ayıklanır (ör. çember iki yaya bölününce): kayıtlı çizim yeniden açılabilsin.
  // Yay/dilimin yön noktası, üzerindeki noktalar oturtulmadan ÖNCE yaya döner: yayın ucu onun doğrultusundan çıkar.
  // Noktalar yerine oturduktan SONRA onlara uydurulmuş polinomlar yeniden hesaplanır (polinomUydurma): nokta taşınınca eğri izler.
  // İfadeli noktalar ("P = (a + h; f(a + h))") kaydırıcı ve fonksiyonlardan, ilişkiler kurulmadan önce yeniden hesaplanır.
  const cozulmus = uydurmalariGuncelle(bagliNoktalariOturt(yayYonNoktalariniOturt(resolveCommandBindings(ifadeliNoktalariGuncelle(dropDanglingArcMeasurements(raw))), prev), prev));
  // Fonksiyon grafiklerinin dönüşüm görüntüleri (grafikGoruntusu) en son yenilenir; değişen grafiğin ÜZERİNDEKİ noktalar ona oturur.
  const goruntulu = grafikGoruntuleriniGuncelle(cozulmus);
  return bagimliZleriHesapla(goruntulu === cozulmus ? cozulmus : bagliNoktalariOturt(goruntulu, prev));
}

/** İki nesne dizisi içerikçe aynı mı (aynı sıra, aynı alanlar)? Değişmeyen nesneler çoğunlukla aynı başvurudur. */
function ayniIcerik(a: MathObject[], b: MathObject[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i] && JSON.stringify(a[i]) !== JSON.stringify(b[i])) return false;
  }
  return true;
}

function appendHistory(state: DocState, objects: MathObject[], description: string, now: number = Date.now()): DocState {
  const base = state.history.slice(0, state.historyIndex + 1);
  base.push({ objects, description, timestamp: now });
  const trimmed = base.length > MAX_HISTORY_LENGTH ? base.slice(base.length - MAX_HISTORY_LENGTH) : base;
  return {
    ...state,
    objects,
    history: trimmed,
    historyIndex: trimmed.length - 1,
    constraintError: null,
  };
}

function docReducer(state: DocState, action: DocAction): DocState {
  try {
  switch (action.type) {
    case 'project': {
      const next = appendHistory(state, bagimliZleriHesapla(action.after.objects), 'Proje açıldı');
      next.history[next.historyIndex] = { ...next.history[next.historyIndex], projectChange: { before: action.before, after: action.after } };
      return next;
    }
    case 'commit': {
      const nextObjects = resolveUpdater(action.next, state.objects);
      // Hiçbir şey değişmediyse geçmişe boş bir adım yazma (ör. aynı ölçümü ikinci kez istemek):
      // aksi hâlde Ctrl+Z hiçbir şey yapmıyormuş gibi görünür. `.map` her zaman yeni dizi döndürdüğü için
      // karşılaştırma içerikçe yapılır (aynıIcerik).
      if (nextObjects === state.objects || ayniIcerik(nextObjects, state.objects)) return state;
      return appendHistory(state, nextObjects, action.description, action.now);
    }
    case 'set': {
      const nextObjects = resolveUpdater(action.next, state.objects);
      if (nextObjects === state.objects) return state;
      return { ...state, objects: nextObjects, constraintError: null };
    }
    case 'record': {
      const current = state.history[state.historyIndex];
      if (current && current.objects === state.objects) return state;
      return appendHistory(state, state.objects, action.description, action.now);
    }
    case 'undo': {
      if (state.historyIndex <= 0) return state;
      const idx = state.historyIndex - 1;
      return { ...state, historyIndex: idx, objects: state.history[idx].objects, constraintError: null };
    }
    case 'redo': {
      if (state.historyIndex >= state.history.length - 1) return state;
      const idx = state.historyIndex + 1;
      return { ...state, historyIndex: idx, objects: state.history[idx].objects, constraintError: null };
    }
    case 'reset': {
      // Yüklenen kayıtta kurulumlu noktaların z'si henüz türetilmemiş olabilir: ilk durum ve geçmişin
      // başı aynı (türetilmiş) diziyi taşısın ki sonraki ilk 'set' (ör. 3B'de Esc ile geri yükleme)
      // geçmişin dışında kalan bir fark üretmesin.
      const objects = bagimliZleriHesapla(action.objects);
      return {
        objects,
        history: [{ objects, description: action.description, timestamp: Date.now() }],
        historyIndex: 0,
        persist: action.persist,
      };
    }
    default:
      return state;
  }
  } catch (error) {
    return { ...state, constraintError: error instanceof Error ? error.message : 'Geometrik ilişki geçersiz.' };
  }
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { selectedActivity } = useCurriculum();
  const { kademe: oturumKademesi } = useOturum();
  const depoAnahtari = oturumKayitAnahtari(WORKSPACE_STORAGE_KEY, oturumKademesi);
  const [yuklenenDepoAnahtari, setYuklenenDepoAnahtari] = useState<string | null>(null);

  const [doc, dispatch] = useReducer(docReducer, initialDocState);
  const { objects, history, historyIndex } = doc;
  // Kademe bir GÖRÜNÜM tercihidir: ilkokulken tüketicilere adları / ölçüleri gizlenmiş TÜRETİLMİŞ dizi verilir
  // (ilkokulKipi.ilkokulGorunumu); gerçek nesneler (kaynakNesneler, geçmiş, kayıt, proje dosyası) değişmez,
  // başka kademeye geçince her şey geri gelir. Bütün diziyi geri yazan yollar (komut motoru, kopyalama) kaynakNesneler kullanır.
  const ilkokul = useIlkokulKipindeMi();
  const gorunenNesneler = useMemo(() => (ilkokul ? ilkokulGorunumu(objects) : objects), [ilkokul, objects]);
  const docRef = useRef(doc);
  docRef.current = doc;
  const [objectClipboard, setObjectClipboard] = useState<ObjectClipboard | null>(null);
  const [solidClipboard, setSolidClipboard] = useState<Solid3DObject[] | null>(null);
  const [sceneBridge, setSceneBridge] = useState<WorkspaceScene | null>(null);

  const [selectedObjectIds, setSelectedObjectIds] = useState<string[]>([]);
  const selectedObjectId = selectedObjectIds[0] || null;

  const [activeTool, setActiveToolState] = useState<ToolMode>('select');
  const [viewport, setViewport] = useState<ViewportTransform>(DEFAULT_VIEWPORT);
  const [belgeCizimi, setBelgeCizimi] = useState<BelgeCizimi | null>(null);
  // Stil ayarları tarayıcıda saklanır: sayfa yenilendiğinde kullanıcının seçimi korunur.
  // Sunucuda localStorage yok, bu yüzden varsayılanla başlanır ve okuma bağlanma anında yapılır.
  const [styleSettings, setStyleSettings] = useState<StyleSettings>(DEFAULT_STYLE_SETTINGS);
  const okunanStilRef = useRef<StyleSettings | null>(null);

  useEffect(() => {
    const kayitli = loadStyleSettings();
    okunanStilRef.current = kayitli;
    setStyleSettings(kayitli);
  }, []);

  /** Kayıt state'e yansıdı mı? Yansımadan önce yazmak kullanıcının ayarlarını siliyordu. */
  const stilYuklendiRef = useRef(false);

  useEffect(() => {
    const okunan = okunanStilRef.current;
    // Henüz okumadıysak yazma.
    if (!okunan) return;
    if (styleSettings === okunan) stilYuklendiRef.current = true;
    // Okuma yapıldı ama state'e HENÜZ yansımadıysa yazma: aksi hâlde bu efekt,
    // aynı commit'te hâlâ varsayılan olan durumu kaydın üzerine yazıp ayarları siliyordu.
    // (Kayıt yansıdıktan SONRA varsayılana dönmek kullanıcının "Varsayılana Sıfırla" isteğidir; yazılır.)
    if (!stilYuklendiRef.current && styleSettings === DEFAULT_STYLE_SETTINGS) return;
    try {
      localStorage.setItem(STYLE_STORAGE_KEY, JSON.stringify(styleSettings));
    } catch {}
  }, [styleSettings]);
  const [pendingPointIds, setPendingPointIds] = useState<string[]>([]);
  const [activityCompleted, setActivityCompleted] = useState<boolean>(false);
  const [activeSuccessMessage, setActiveSuccessMessage] = useState<string | null>(null);
  const [hintMessage, setHintMessageState] = useState<string | null>(null);
  const [studioDimension, setStudioDimension] = useState<'2D' | '3D'>('2D');
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState<boolean>(false);
  const [confirmClearTargetDim, setConfirmClearTargetDim] = useState<'2D' | '3D'>('2D');
  const [isRegularPolygonDialogOpen, setIsRegularPolygonDialogOpen] = useState<boolean>(false);
  const [regularPolygonPos, setRegularPolygonPos] = useState<Point2D>({ x: 0, y: 0 });
  const [valuePrompt, setValuePrompt] = useState<ValuePromptRequest | null>(null);
  const [isCircleRadiusDialogOpen, setIsCircleRadiusDialogOpen] = useState<boolean>(false);
  const [circleRadiusPos, setCircleRadiusPos] = useState<Point2D>({ x: 0, y: 0 });
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('2d_only');
  const [isFunctionDialogOpen, setIsFunctionDialogOpen] = useState<boolean>(false);
  const [isSliderDialogOpen, setIsSliderDialogOpen] = useState<boolean>(false);
  const [sliderSettingsId, setSliderSettingsId] = useState<string | null>(null);
  const [isAddObjectDialogOpen, setIsAddObjectDialogOpen] = useState<boolean>(false);

  const activateTool = useCallback((tool: ToolMode) => {
    if (tool === 'function') {
      setIsFunctionDialogOpen(true);
      return;
    }
    if (tool === 'slider') {
      setIsSliderDialogOpen(true);
      return;
    }
    setActiveToolState(tool);
    if (tool === 'regular_polygon') {
      setIsRegularPolygonDialogOpen(true);
    }
  }, []);

  // Olay işleyicilerinin her zaman güncel durumu görmesi için "en son değer" referansı
  const latest = useRef({
    objects,
    activeTool,
    pendingPointIds,
    selectedObjectIds,
    viewport,
    studioDimension,
  });
  latest.current = { objects, activeTool, pendingPointIds, selectedObjectIds, viewport, studioDimension };
  /** Araç işleyicilerinin bildirimi tuvaldeki yazımla aynı yuvarlansın diye güncel stil ayarları */
  const stilRef = useRef(styleSettings);
  stilRef.current = styleSettings;

  const setSelectedObjectId = useCallback((id: string | null) => {
    setSelectedObjectIds(id ? [id] : []);
  }, []);

  const setHintMessage = useCallback((message: string | null) => {
    setHintMessageState(message);
  }, []);

  // İpucu mesajını birkaç saniye sonra otomatik gizle
  useEffect(() => {
    if (!hintMessage) return;
    const timer = window.setTimeout(() => setHintMessageState(null), 3500);
    return () => window.clearTimeout(timer);
  }, [hintMessage]);

  const openRegularPolygonDialog = useCallback((pos?: Point2D) => {
    setRegularPolygonPos(pos ?? { x: 0, y: 0 });
    setIsRegularPolygonDialogOpen(true);
  }, []);

  const openCircleRadiusDialog = useCallback((pos?: Point2D) => {
    setCircleRadiusPos(pos ?? { x: 0, y: 0 });
    setIsCircleRadiusDialogOpen(true);
  }, []);

  // Çalışma alanını onay ile temizleme isteği başlatma
  const requestClearAll = useCallback((dim?: '2D' | '3D') => {
    setConfirmClearTargetDim(dim || latest.current.studioDimension);
    setIsConfirmClearOpen(true);
  }, []);

  // Etkinlik değiştiğinde nesneleri yükle / serbest masada kayıtlı çalışmayı geri getir
  useEffect(() => {
    setSelectedObjectIds([]);
    setPendingPointIds([]);
    setActivityCompleted(false);
    setActiveSuccessMessage(null);
    setHintMessageState(null);
    setActiveToolState('select');

    if (selectedActivity) {
      const initial = JSON.parse(JSON.stringify(selectedActivity.initialObjects)) as MathObject[];
      dispatch({
        type: 'reset',
        objects: initial,
        description: `${selectedActivity.title} etkinliği yüklendi`,
        persist: false,
      });

      setViewport((prev) => ({
        ...prev,
        panX: 0,
        panY: 0,
        zoom: DEFAULT_ZOOM,
        ...(selectedActivity.initialViewport || {}),
      }));
    } else {
      try {
        const saved = loadSavedSandboxProject(oturumKademesi);
        dispatch({ type: 'reset', objects: saved?.objects ?? [], description: saved ? 'Kayıtlı çalışma açıldı' : 'Boş çalışma alanı', persist: true });
        setYuklenenDepoAnahtari(depoAnahtari);
        // Kayıtlı görünüm ayarları (ızgara, eksen, zemin) geri gelir; bakış (yakınlık, kaydırma) her açılışta orijin
        // merkezli varsayılandır: "Görünümü Sıfırla" ile aynı (alan uzmanı, 4. tur: grafik ilk bakışta görünmüyordu)
        if (saved?.viewport) setViewport(prev => ({ ...prev, ...saved.viewport, zoom: DEFAULT_ZOOM, panX: 0, panY: 0, width: prev.width, height: prev.height }));
        if (saved?.styleSettings) setStyleSettings({ ...DEFAULT_STYLE_SETTINGS, ...saved.styleSettings });
        if (saved?.layoutMode) setLayoutMode(saved.layoutMode);
      } catch (error) {
        dispatch({ type: 'reset', objects: [], description: 'Kayıt açılamadı', persist: false });
        setHintMessageState((error as Error).message);
      }
    }
  }, [selectedActivity, oturumKademesi, depoAnahtari]);

  // Serbest çalışma masasında her değişikliği LocalStorage'a kaydet
  useEffect(() => {
    if (!doc.persist || selectedActivity || yuklenenDepoAnahtari !== depoAnahtari) return;
    try {
      oturumKaydiniYaz(
        WORKSPACE_STORAGE_KEY,
        oturumKademesi,
        JSON.stringify({ objects, viewport, styleSettings, layoutMode, version: WORKSPACE_STORAGE_VERSION })
      );
    } catch (e) { setHintMessageState('Çalışma tarayıcıya kaydedilemedi. Dosya → Kaydet ile bir kopya alın.'); }
  }, [objects, viewport, styleSettings, layoutMode, doc.persist, selectedActivity, oturumKademesi, depoAnahtari, yuklenenDepoAnahtari]);

  // Etkinlik doğrulaması (Deterministik Kural Motoru)
  useEffect(() => {
    if (!selectedActivity || selectedActivity.validationRules.length === 0) return;
    if (activityCompleted) return;

    const byId = new Map(objects.map((o) => [o.id, o]));
    const pointOf = (id: string) => {
      const p = byId.get(id);
      return p && p.type === 'point' ? (p as PointObject) : undefined;
    };

    const succeed = (message: string) => {
      setActivityCompleted(true);
      setActiveSuccessMessage(message);
      try {
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      } catch (e) {}
    };

    for (const rule of selectedActivity.validationRules) {
      if (rule.type === 'segment_length_equals') {
        const targetSeg = objects.find(
          (o) => o.type === 'segment' && (!rule.targetIds || rule.targetIds.includes(o.id))
        ) as SegmentObject | undefined;

        if (targetSeg) {
          const p1 = pointOf(targetSeg.startPointId);
          const p2 = pointOf(targetSeg.endPointId);
          if (p1 && p2) {
            const dist = calculateDistance(p1, p2);
            if (rule.expectedValue !== undefined && Math.abs(dist - rule.expectedValue) <= (rule.tolerance ?? 0.15)) {
              succeed(rule.successMessage);
              return;
            }
          }
        }
      } else if (rule.type === 'angle_sum_equals') {
        const angles = objects.filter((o) => o.type === 'angle') as AngleObject[];
        if (angles.length >= 3) {
          let sum = 0;
          let valid = true;
          for (const ang of angles) {
            const p1 = pointOf(ang.point1Id);
            const vertex = pointOf(ang.vertexPointId);
            const p3 = pointOf(ang.point3Id);
            if (p1 && vertex && p3) {
              sum += calculateAngleDegrees(p1, vertex, p3);
            } else {
              valid = false;
            }
          }
          if (valid && rule.expectedValue !== undefined && Math.abs(sum - rule.expectedValue) <= (rule.tolerance ?? 2)) {
            succeed(rule.successMessage);
            return;
          }
        }
      } else if (rule.type === 'circle_radius_equals') {
        const circ = objects.find(
          (o) => o.type === 'circle' && (!rule.targetIds || rule.targetIds.includes(o.id))
        ) as CircleObject | undefined;
        if (circ) {
          const center = pointOf(circ.centerPointId);
          let radius = circ.fixedRadius ?? 0;
          if (circ.radiusPointId) {
            const rPoint = pointOf(circ.radiusPointId);
            if (center && rPoint) {
              radius = calculateDistance(center, rPoint);
            }
          }
          if (rule.expectedValue !== undefined && Math.abs(radius - rule.expectedValue) <= (rule.tolerance ?? 0.15)) {
            succeed(rule.successMessage);
            return;
          }
        }
      } else if (rule.type === 'custom') {
        // Kaydırıcı veya genel kural kontrolü
        const sliders = objects.filter((o) => o.type === 'slider') as SliderObject[];
        const targetSlider = sliders.find((s) => s.variableName === 'a');
        if (targetSlider && rule.expectedValue !== undefined) {
          if (Math.abs(targetSlider.value - rule.expectedValue) <= (rule.tolerance ?? 0.1)) {
            succeed(rule.successMessage);
            return;
          }
        }
      }
    }
  }, [objects, selectedActivity, activityCompleted]);

  // -------------------------------------------------------------------------
  // Temel nesne eylemleri (hepsi tek "commit" yolundan geçer)
  // -------------------------------------------------------------------------

  /** Dar ekranda kaydedilen adımdan önceki nesneler: yeni şekil görünmüyorsa görünüm ona sığdırılır (darEkran.ts) */
  const darEkranOncesiRef = useRef<MathObject[] | null>(null);
  const commit = useCallback((next: ObjectsUpdater, description: string) => {
    // İlkokul kuralları (ad, ölçü, derece gizleme) artık nesneye YAZILMAZ; görünüm katmanında uygulanır
    // (gorunenNesneler / ilkokulGorunumu): kademe değişince adlar ve ölçüler geri gelir (kullanıcı, 9 Ekim 2026).
    if (darEkranMi()) darEkranOncesiRef.current ??= latest.current.objects;
    dispatch({ type: 'commit', next, description, now: Date.now() });
  }, []);
  useEffect(() => {
    const onceki = darEkranOncesiRef.current;
    darEkranOncesiRef.current = null;
    if (onceki) setViewport((prev) => yeniSekliSigdir(prev, onceki, objects));
  }, [objects]);

  // Geçmişe kaydetmeden nesneleri değiştirme (sürükleme, kaydırıcı gibi geçici işlemler)
  const setObjects = useCallback<React.Dispatch<React.SetStateAction<MathObject[]>>>((next) => {
    dispatch({ type: 'set', next });
  }, []);

  const addObject = useCallback(
    (obj: MathObject, historyLabel?: string) => {
      commit((prev) => [...prev, obj], historyLabel ?? `${describeObject(obj)} eklendi`);
    },
    [commit]
  );

  const addObjects = useCallback(
    (objs: MathObject[], description?: string) => {
      if (objs.length === 0) return;
      const desc =
        description ??
        (objs.length === 1 ? `${describeObject(objs[0])} eklendi` : `${objs.length} nesne eklendi`);
      commit((prev) => [...prev, ...objs], desc);
    },
    [commit]
  );

  const updateObject = useCallback(
    (id: string, updates: Partial<MathObject>, recordHistory = true) => {
      const updater = (prev: MathObject[]) =>
        prev.map((o) => (o.id === id ? ({ ...o, ...updates } as MathObject) : o));
      if (recordHistory) {
        const target = latest.current.objects.find((o) => o.id === id);
        commit(updater, `${describeObject(target)} güncellendi`);
      } else {
        dispatch({ type: 'set', next: updater });
      }
    },
    [commit]
  );

  /**
   * Nesneleri siler. Bir ŞEKİL silinince (çokgen, parça, doğru, ışın, çember, elips, yay, dilim) artık hiçbir nesnenin
   * kullanmadığı KENDİ noktaları da aynı adımda gider (planDeletion): tek Ctrl+Z şekli ve noktalarını birlikte geri
   * getirir. Yalnızca şekli değiştirmek isteyen kod `{ keepPoints: true }` vermeli ya da doğrudan commit kullanmalı.
   */
  const deleteObjects = useCallback(
    (ids: string[], description?: string, tercih: Pick<DeletionOptions, 'keepPoints'> = {}) => {
      if (ids.length === 0) return;
      const { objects: currentObjects, pendingPointIds: bekleyen } = latest.current;
      const secenek: DeletionOptions = { keepPoints: tercih.keepPoints, protectedIds: bekleyen };
      const requestedSliderIds = currentObjects.filter(o => o.type === 'slider' && ids.includes(o.id)).map(o => o.id);
      let prepared: MathObject[];
      try {
        prepared = detachSliderBindings(currentObjects, requestedSliderIds);
      } catch (error) {
        setHintMessage(error instanceof Error ? error.message : 'Sürgünün bağlı değerleri sabitlenemedi.');
        return;
      }
      const plan = planDeletion(prepared, ids, secenek);
      const removal = plan.removal;
      if (removal.size === 0) return;

      const targets = ids.map((id) => currentObjects.find((o) => o.id === id)).filter(Boolean) as MathObject[];
      const gidenAdlar = gorunurNoktaAdlari(currentObjects, plan.ownPointIds);
      const desc =
        description ??
        (targets.length === 1
          ? `${describeObject(targets[0])}${gidenAdlar.length ? ` (${noktalariyla(gidenAdlar)} birlikte)` : ''} silindi`
          : `${targets.length || ids.length} nesne silindi`);

      commit((prev) => {
        const prepared2 = detachSliderBindings(prev, requestedSliderIds);
        const plan2 = planDeletion(prepared2, ids, secenek);
        return applyDeletionPlan(prepared2, plan2);
      }, desc);

      setSelectedObjectIds((prev) => (prev.some((id) => removal.has(id)) ? prev.filter((id) => !removal.has(id)) : prev));
      setPendingPointIds((prev) => (prev.some((id) => removal.has(id)) ? prev.filter((id) => !removal.has(id)) : prev));

      const ipucu = silmeIpucu(currentObjects, plan.shapeIds, plan.ownPointIds, plan.keptPointIds);
      if (ipucu) setHintMessage(ipucu);
    },
    [commit, setHintMessage]
  );

  const deleteObject = useCallback(
    (id: string, options?: Pick<DeletionOptions, 'keepPoints'>) => {
      deleteObjects([id], undefined, options);
    },
    [deleteObjects]
  );

  const clearWorkspace = useCallback(() => {
    commit([], 'Çalışma alanı temizlendi');
    setSelectedObjectIds([]);
    setPendingPointIds([]);
  }, [commit]);

  const resetViewport = useCallback(() => {
    setViewport((prev) => ({
      ...prev,
      zoom: DEFAULT_ZOOM,
      panX: 0,
      panY: 0,
    }));
  }, []);

  // A4 SAYFA GÖRÜNÜMÜ (a4Sayfa.ts): sayfa hangi yoldan açılırsa açılsın aynı sayfa açılır; kapatınca görünüm, sayfa
  // açılmadan önceki yakınlığına ve konumuna döner.
  const sayfasizGorunumRef = useRef<Pick<ViewportTransform, 'zoom' | 'panX' | 'panY'> | null>(null);
  const kapananSayfaRef = useRef<KapananSayfa | null>(null);
  useEffect(() => {
    const { zoom, panX, panY, a4Sayfa } = viewport;
    if (!a4Sayfa) sayfasizGorunumRef.current = { zoom, panX, panY };
  }, [viewport]);

  const sayfaGorunumunuAc = useCallback((yon?: A4Yonu) => {
    const { viewport: v, objects: nesneler } = latest.current;
    const sayfa = v.a4Sayfa ? yonuDegistir(v.a4Sayfa, yon ?? v.a4Sayfa.yon) : acilacakSayfa(nesneler, v, kapananSayfaRef.current, yon);
    setViewport((prev) => ({ ...prev, a4Sayfa: sayfa, ...(v.a4Sayfa ? {} : sayfayaOdakla(prev, sayfa)) }));
  }, []);

  const sayfaGorunumunuKapat = useCallback(() => {
    const { viewport: v, objects: nesneler } = latest.current;
    if (!v.a4Sayfa) return;
    kapananSayfaRef.current = { sayfa: v.a4Sayfa, sayfaSayisi: a4Sayfalari(v.a4Sayfa, nesneKutulari(nesneler)).length };
    const onceki = sayfasizGorunumRef.current;
    setViewport((prev) => ({ ...prev, ...onceki, a4Sayfa: undefined }));
  }, []);

  // Boşalan ana sayfa kalkar, dolu sayfaların ilki ana sayfa olur (a4Sayfa.bosSayfaninYerine). Silmeyle boşaldıysa ve kalan
  // sayfa ekranda değilse görünüm ona gider; sürükleme sırasında görünüm kaymaz.
  const nesneSayisiRef = useRef(objects.length);
  useEffect(() => {
    const silindi = objects.length < nesneSayisiRef.current;
    nesneSayisiRef.current = objects.length;
    const bos = latest.current.viewport.a4Sayfa;
    const yeni = bos && bosSayfaninYerine(bos, objects);
    if (!yeni) return;
    setViewport((prev) => ({ ...prev, a4Sayfa: yeni, ...(silindi && gorunenSayfaOrani(yeni, prev) < 0.2 ? sayfayaOdakla(prev, yeni) : {}) }));
  }, [objects]);

  // Nokta sürükleme (geçmişe yazmaz; sürükleme bitince recordHistory çağrılmalı)
  const handlePointDrag = useCallback((pointId: string, newWorldPos: Point2D) => {
    const pos = snapToVisibleGrid(newWorldPos, latest.current.viewport);
    dispatch({
      type: 'set',
      next: (prev) =>
        prev.map((o) => (o.id === pointId && o.type === 'point' ? { ...o, x: pos.x, y: pos.y } : o)),
    });
  }, []);

  // Çoklu Nesne Taşıma (Seçim alanındaki tüm nesneleri birlikte kaydırma)
  const moveObjects = useCallback(
    (objectIds: string[], delta: Point2D, recordHistory = false, capa?: { id: string; delta: Point2D }) => {
      if ((delta.x === 0 && delta.y === 0) || objectIds.length === 0) return;

      const updater = (prev: MathObject[]) => {
        const objectIdSet = new Set(objectIds);
        const pointIdsToShift = new Set<string>();

        // Taşınacak tüm köşe ve nokta ID'lerini topla (çift kaydırmayı önler)
        prev.forEach((o) => {
          if (!objectIdSet.has(o.id)) return;

          if (o.type === 'point') {
            pointIdsToShift.add(o.id);
          } else if (o.type === 'polygon') {
            o.pointIds.forEach((pid) => pointIdsToShift.add(pid));
          } else if (o.type === 'segment') {
            pointIdsToShift.add(o.startPointId);
            pointIdsToShift.add(o.endPointId);
          } else if (o.type === 'line') {
            pointIdsToShift.add(o.point1Id);
            pointIdsToShift.add(o.point2Id);
          } else if (o.type === 'ray') {
            pointIdsToShift.add(o.startPointId);
            pointIdsToShift.add(o.throughPointId);
          } else if (o.type === 'circle') {
            pointIdsToShift.add(o.centerPointId);
            if (o.radiusPointId) pointIdsToShift.add(o.radiusPointId);
            // Üç noktadan geçen çemberde merkez/yarıçap bu noktalardan hesaplanır;
            // onları kaydırmazsak çember sürüklendiğinde yerinde kalıyordu.
            o.throughPointIds?.forEach((pid) => pointIdsToShift.add(pid));
          } else if (o.type === 'ellipse') {
            pointIdsToShift.add(o.centerPointId);
          } else if (o.type === 'arc' || o.type === 'sector') {
            // Yay ve daire dilimi üç noktayla tanımlıdır; üçü birlikte kaymazsa şekil bozulur.
            pointIdsToShift.add(o.centerPointId);
            pointIdsToShift.add(o.startPointId);
            pointIdsToShift.add(o.directionPointId);
          } else if (o.type === 'angle') {
            pointIdsToShift.add(o.point1Id);
            pointIdsToShift.add(o.vertexPointId);
            pointIdsToShift.add(o.point3Id);
          }
        });

        // Bir nesne BÜTÜN olarak ötelendiğinde (tüm tanım noktaları kayıyorsa)
        // üzerindeki noktalar da aynı miktarda kaymalıdır. Aksi hâlde çember
        // sürüklenince üzerindeki C ve D yerinde kalıp şekilden düşüyordu.
        for (let tur = 0; tur < prev.length; tur++) {
          const butunKayanlar = new Set<string>();
          prev.forEach((o) => {
            if (o.type === 'point') return;
            const tanim = objectDependencies(o).filter((id) =>
              prev.some((x) => x.id === id && x.type === 'point')
            );
            if (tanim.length > 0 && tanim.every((id) => pointIdsToShift.has(id))) {
              butunKayanlar.add(o.id);
            }
          });
          let eklendi = false;
          prev.forEach((o) => {
            if (o.type !== 'point') return;
            const p = o as PointObject;
            if (!p.onObjectId || pointIdsToShift.has(p.id)) return;
            if (!butunKayanlar.has(p.onObjectId)) return;
            pointIdsToShift.add(p.id);
            eklendi = true;
          });
          if (!eklendi) break;
        }

        // Kilitli bir tanım noktası (ör. doğruya kilitli merkez) sabit taşıyıcısından çıkamaz: her bağlı
        // şekil grubunun öteleme vektörü kısıtlanır ve grubun TÜM noktaları aynı vektörle kayar. Aksi hâlde
        // yalnız kilitli nokta geri oturtuluyor, yarıçap noktası tam kaydığı için çember her karede büyüyordu.
        // Gruplar ayrı tutulur ki seçimdeki kilitli bir nokta, seçimdeki bağımsız şekilleri dondurmasın.
        const vektorler = kilitliOtelemeler(prev, pointIdsToShift, delta, capa, objectIdSet);
        let kaydi = false;
        const kaydirilmis = prev.map((o) => {
          if (o.type === 'point' && pointIdsToShift.has(o.id)) {
            const v = vektorler.get(o.id) ?? delta;
            if (v.x === 0 && v.y === 0) return o;
            kaydi = true;
            return { ...o, x: o.x + v.x, y: o.y + v.y };
          }
          if (objectIdSet.has(o.id)) {
            if (o.type === 'text' || o.type === 'fraction' || o.type === 'image') {
              kaydi = true;
              return { ...o, x: o.x + delta.x, y: o.y + delta.y } as MathObject;
            }
            if (o.type === 'pen') {
              kaydi = true;
              return {
                ...o,
                points: o.points.map((p) => ({ x: p.x + delta.x, y: p.y + delta.y })),
              };
            }
          }
          return o;
        });
        if (!kaydi) return prev;

        // Kalan bağlı noktalar (taşıyıcısı biçim değiştirmiş olanlar) nesnenin
        // üzerine geri oturtulur: nesneden kopmaz, yalnızca üzerinde kayarlar.
        return kaydirilmis;
      };

      if (recordHistory) {
        const labels = objectIds
          .map((id) => latest.current.objects.find((o) => o.id === id))
          .filter(Boolean)
          .map((o) => describeObject(o));
        const desc =
          labels.length === 1 ? `${labels[0]} taşındı` : `${objectIds.length} nesne taşındı`;
        commit(updater, desc);
      } else {
        dispatch({ type: 'set', next: updater });
      }
    },
    [commit]
  );

  const moveObjectsZ = useCallback(
    (objectIds: string[], dz: number, recordHistory = false) => {
      if (!Number.isFinite(dz) || dz === 0 || objectIds.length === 0) return;
      const updater = (prev: MathObject[]) => nesneleriZdeOtele(prev, objectIds, dz);
      if (recordHistory) {
        const labels = objectIds
          .map((id) => latest.current.objects.find((o) => o.id === id))
          .filter(Boolean)
          .map((o) => describeObject(o));
        commit(updater, labels.length === 1 ? `${labels[0]} yükseltildi` : `${objectIds.length} nesne yükseltildi`);
      } else {
        dispatch({ type: 'set', next: updater });
      }
    },
    [commit]
  );

  const moveObject = useCallback(
    (objectId: string, delta: Point2D, recordHistory = false) => {
      moveObjects([objectId], delta, recordHistory);
    },
    [moveObjects]
  );

  // Mevcut (güncel) nesne durumunu geçmişe kaydet
  const recordHistory = useCallback((description: string) => {
    dispatch({ type: 'record', description, now: Date.now() });
  }, []);

  // Kaydırıcı değişimi (geçmişe yazmaz)
  const handleSliderChange = useCallback((sliderId: string, value: number) => {
    dispatch({
      type: 'set',
      next: (prev) => prev.map((o) => (o.id === sliderId && o.type === 'slider' ? { ...o, value } : o)),
    });
  }, []);

  // Oynatma: her karede tek dispatch. 'set' geçmişe yazmaz, böylece animasyon
  // geri alma yığınını yüzlerce adımla doldurmaz.
  const setSliderValues = useCallback((values: Record<string, number>, pointUpdates?: Record<string, PointAnimUpdate>) => {
    dispatch({
      type: 'set',
      next: (prev) =>
        prev.map((o) => {
          if (o.type === 'slider' && values[o.id] !== undefined) {
            return { ...o, value: values[o.id] };
          }
          if (o.type === 'point' && pointUpdates && pointUpdates[o.id] !== undefined) {
            const u = pointUpdates[o.id];
            return { ...o, x: u.x, y: u.y, animProgress: u.progress };
          }
          return o;
        }),
    });
  }, []);

  // Fonksiyon ekleme
  const addFunction = useCallback(
    (expression: string, label?: string, ek?: { tanimAraligi?: FunctionObject['tanimAraligi']; surguler?: FonksiyonSurguAyarlari }) => {
      const { objects: mevcut, viewport: vp } = latest.current;

      // PARAMETRELİ FONKSİYON: "a*x^2 + b" gibi ifadelerde a ve b için kaydırıcı yoksa
      // ifade sessizce NaN üretir ve eğri hiç çizilmez. Bu yüzden eksik parametreler için
      // kaydırıcıları KENDİLİĞİNDEN oluşturuyoruz (GeoGebra'nın davranışı).
      const { eksikler, yeniKaydiricilar } = parametreKaydiricilari(mevcut, vp, expression, [ek?.tanimAraligi?.alt, ek?.tanimAraligi?.ust], ek?.surguler);

      const newFn: FunctionObject = {
        id: createId('fn'),
        type: 'function',
        label: label ?? functionLabel(nextFunctionName(mevcut), expression),
        showLabel: true,
        expression,
        // Her yeni fonksiyon sıradaki renkle: aynı ekrandaki grafikler birbirinden ayrılsın
        color: nextFunctionColor(mevcut),
        ...(ek?.tanimAraligi ? { tanimAraligi: ek.tanimAraligi } : {}),
        thickness: 2.5,
        visible: true,
        createdAt: Date.now(),
      };

      commit(
        (prev) => [...prev, ...yeniKaydiricilar, newFn],
        yeniKaydiricilar.length > 0
          ? `${newFn.label} eklendi (${eksikler.join(', ')} sürgüsü oluşturuldu)`
          : `${newFn.label} fonksiyon grafiği eklendi`
      );

      if (yeniKaydiricilar.length > 0) {
        setHintMessage(
          eksikler.length === 1
            ? `"${eksikler[0]}" parametresi için sürgü oluşturuldu; tuvalden sürükleyerek grafiği değiştirin.`
            : `"${eksikler.join('", "')}" parametreleri için sürgüler oluşturuldu.`
        );
      }
    },
    [commit]
  );

  const addCurve = useCallback(
    (alanlar: { xIfade: string; yIfade: string; tAlt: string; tUst: string; label?: string }) => {
      const { objects: mevcut, viewport: vp } = latest.current;
      // t eğrinin değişkenidir: onun için kaydırıcı açılmaz (egriDegiskenleri t'yi dışarıda bırakır)
      const varolan = new Set(mevcut.filter((o) => o.type === 'slider').map((o) => (o as SliderObject).variableName));
      const gerekli = egriDegiskenleri(alanlar).filter((ad) => !varolan.has(ad));
      const { eksikler, yeniKaydiricilar } = parametreKaydiricilari(mevcut, vp, gerekli.join(' + ') || '0');
      const adlar = new Set(mevcut.map((o) => o.label));
      let ad = alanlar.label?.trim() || 'c';
      for (let i = 1; adlar.has(ad); i++) ad = `c${i}`;
      const egri: CurveObject = {
        id: createId('egri'),
        type: 'curve',
        label: ad,
        showLabel: true,
        xIfade: alanlar.xIfade,
        yIfade: alanlar.yIfade,
        tAlt: alanlar.tAlt,
        tUst: alanlar.tUst,
        color: nextFunctionColor(mevcut),
        thickness: 2.5,
        visible: true,
        createdAt: Date.now(),
      };
      commit(
        (prev) => [...prev, ...yeniKaydiricilar, egri],
        yeniKaydiricilar.length > 0 ? `${ad} parametrik eğrisi eklendi (${eksikler.join(', ')} sürgüsü oluşturuldu)` : `${ad} parametrik eğrisi eklendi`
      );
      setSelectedObjectId(egri.id);
    },
    [commit, setSelectedObjectId]
  );

  // Fonksiyon düzenleme: AYNI nesnenin formülü ve etiketi değişir (alan uzmanı, 4. tur: "Formülü Düzenle" eskiden
  // yeni fonksiyon ekleme penceresini açıyordu). Yeni formüldeki eksik parametrelere eklemedeki gibi sürgü açılır.
  const updateFunction = useCallback(
    (id: string, expression: string, label?: string, ek?: { tanimAraligi?: FunctionObject['tanimAraligi'] }) => {
      const { objects: mevcut, viewport: vp } = latest.current;
      const hedef = mevcut.find((o) => o.id === id && o.type === 'function') as FunctionObject | undefined;
      if (!hedef) return;
      // ek verilmediyse aralık değişmez; ek.tanimAraligi undefined ise aralık kaldırılır
      const aralik = ek ? ek.tanimAraligi : hedef.tanimAraligi;
      const { eksikler, yeniKaydiricilar } = parametreKaydiricilari(mevcut, vp, expression, [aralik?.alt, aralik?.ust]);
      const etiket = label ?? relabelFunction(hedef, expression, mevcut);
      const guncelle = (o: FunctionObject): MathObject => {
        const { tanimAraligi: _eski, ...geri } = o;
        return { ...geri, expression, label: etiket, ...(aralik ? { tanimAraligi: aralik } : {}) } as MathObject;
      };
      commit(
        (prev) => [
          ...prev.map((o) => (o.id === id ? guncelle(o as FunctionObject) : o)),
          ...yeniKaydiricilar,
        ],
        yeniKaydiricilar.length > 0
          ? `${etiket} olarak güncellendi (${eksikler.join(', ')} sürgüsü oluşturuldu)`
          : `Fonksiyon güncellendi: ${etiket}`
      );
    },
    [commit]
  );

  // Kaydırıcı ekleme
  const addSlider = useCallback(
    (
      name: string,
      min: number,
      max: number,
      step: number,
      initialValue: number,
      sliderType?: 'number' | 'angle' | 'integer',
      animSpeed?: number,
      animMode?: 'oscillating' | 'increasing' | 'decreasing' | 'increasing_once'
    ) => {
      // Tuvalde boş bir yer: araç satırının, üstteki yüzen çubukların (Kesir Göster, ipucu) ve var olan nesnelerin
      // dışında (alan uzmanı, 4. tur; surguYerlesimi.ts). Eskiden sol üste, araç çubuğunun altına konuyordu.
      const { viewport: vp, objects: mevcut } = latest.current;
      const uzunluk = surguUzunlugu(vp);
      const [yer] = yeniSurguYerleri(vp, mevcut, uzunluk);

      const newSlider: SliderObject = {
        id: createId('slider'),
        type: 'slider',
        label: `${name} Parametresi`,
        showLabel: true,
        variableName: name,
        min,
        max,
        step,
        value: initialValue,
        sliderType,
        animSpeed: animSpeed ?? 1,
        animMode: animMode ?? 'oscillating',
        x: yer.x,
        y: yer.y,
        length: uzunluk,
        color: NESNE_RENGI.mor,
        visible: true,
        createdAt: Date.now(),
      };
      addObject(newSlider, `${name} sürgüsü eklendi`);
    },
    [addObject]
  );

  /**
   * Cebir girişine yazılan "a = 2" biçimindeki atamayı uygular.
   *
   * Kaydırıcı zaten varsa değeri yazılır; değer aralığın dışındaysa aralık
   * genişletilir (kullanıcı 10 yazdıysa kaydırıcı 5'te takılı kalmamalı).
   * Kaydırıcı yoksa değerin çevresinde makul bir aralıkla yenisi oluşturulur.
   */
  const assignSliderValue = useCallback(
    (name: string, value: number) => {
      const mevcut = latest.current.objects.find(
        (o) => o.type === 'slider' && (o as SliderObject).variableName === name
      ) as SliderObject | undefined;

      if (mevcut) {
        const min = Math.min(mevcut.min, value);
        const max = Math.max(mevcut.max, value);
        const genisledi = min !== mevcut.min || max !== mevcut.max;
        commit(
          (prev) =>
            prev.map((o) =>
              o.id === mevcut.id ? ({ ...o, value, min, max } as MathObject) : o
            ),
          `${name} = ${formatTurkishNumber(value)}`
        );
        setHintMessage(
          genisledi
            ? `${name} = ${formatTurkishNumber(value)} (sürgü aralığı ${formatTurkishNumber(min)} – ${formatTurkishNumber(max)} olarak genişletildi)`
            : `${name} = ${formatTurkishNumber(value)}`
        );
        return;
      }

      // Yeni kaydırıcı: değerin çevresinde simetrik ve okunaklı bir aralık seç
      const genislik = Math.max(5, Math.ceil(Math.abs(value) * 2) || 5);
      addSlider(name, -genislik, genislik, 0.1, value);
      setHintMessage(
        `${name} sürgüsü oluşturuldu ve ${formatTurkishNumber(value)} değeri atandı.`
      );
    },
    [commit, addSlider]
  );


  // -------------------------------------------------------------------------
  // BAĞLAM MENÜSÜ (sağ tık) EYLEMLERİ
  // Ölçüm işlemleri yeni nesne üretmez; nesnenin kendi canlı ölçüm bayrağını açar.
  // Böylece etiket nokta sürüklendikçe kendiliğinden güncellenir.
  // -------------------------------------------------------------------------

  /** Doğru parçası / doğru / ışın uzunluğunu canlı olarak gösterir. */
  const measureLength = useCallback(
    (objectId: string) => {
      commit((prev) => {
        const target = prev.find((o) => o.id === objectId);
        if (!target || !['segment', 'line', 'ray'].includes(target.type)) return prev;
        return prev.map((o) => (o.id === objectId ? ({ ...o, showLength: true } as MathObject) : o));
      }, 'Uzunluk ölçüldü');
    },
    [commit]
  );

  /**
   * İki nokta arasındaki uzunluk etiketini gösterir/gizler. Aynı uçlu parça/doğru/ışın varsa onun
   * showLength bayrağı, yoksa 'distance' ölçüm nesnesi kullanılır; aynı çift için ikinci etiket açılmaz.
   * Kimlik commit'ten ÖNCE üretilir: güncelleyici StrictMode'da iki kez çalışabilir.
   */
  const setLengthMeasurement = useCallback(
    (fromPointId: string, toPointId: string, show: boolean) => {
      const yeniId = createId('olc');
      commit(
        (prev) => withLengthMeasurement(prev, fromPointId, toPointId, show, yeniId),
        show ? 'Uzunluk ölçüldü' : 'Uzunluk etiketi gizlendi'
      );
    },
    [commit]
  );

  /** Çokgen veya çemberin alanını canlı olarak gösterir. */
  const measureArea = useCallback(
    (objectId: string) => {
      commit((prev) => {
        const target = prev.find((o) => o.id === objectId);
        if (
          !target ||
          (target.type !== 'polygon' &&
            target.type !== 'circle' &&
            target.type !== 'ellipse' &&
            target.type !== 'sector')
        )
          return prev;
        return prev.map((o) => (o.id === objectId ? ({ ...o, showArea: true } as MathObject) : o));
      }, 'Alan ölçüldü');
    },
    [commit]
  );

  /** Çokgen veya çemberin çevresini canlı olarak gösterir. */
  const measurePerimeter = useCallback(
    (objectId: string) => {
      commit((prev) => {
        const target = prev.find((o) => o.id === objectId);
        if (
          !target ||
          (target.type !== 'polygon' && target.type !== 'circle' && target.type !== 'ellipse' && target.type !== 'sector')
        )
          return prev;
        return prev.map((o) => (o.id === objectId ? ({ ...o, showPerimeter: true } as MathObject) : o));
      }, 'Çevre ölçüldü');
    },
    [commit]
  );

  /**
   * Bir NOKTADAKİ açıyı ölçer: o noktayı paylaşan iki kenarı kendisi bulur ve
   * aralarında bir açı nesnesi oluşturur. Kullanıcıdan üç nokta seçmesi istenmez.
   */
  const measureAngleAtPoint = useCallback(
    (pointId: string, armIds?: readonly [string, string]) => {
      // Karar ve doğrulama commit'ten ÖNCE, mevcut nesneler üzerinden verilir.
      // (Güncelleyicinin içinde yan etki üretmek StrictMode'da iki kez çalışır ve yanlış sonuç verir.)
      const vertex = objects.find((o) => o.id === pointId && o.type === 'point') as PointObject | undefined;
      if (!vertex) return;

      // Karar sağ tık menüsüyle AYNI yardımcıdan gelir (src/math/pointAngles.ts): komşu kenarlar
      // parça/doğru/ışın uçları ve çokgen komşu köşeleridir; çember merkezi kenar sayılmaz.
      // Yay / daire diliminin MERKEZİNE tıklandıysa merkez açıyı ŞEKLİN KENDİSİ gösterir;
      // burada ayrı bir AngleObject üretmek aynı açı için ikinci bir rozet doğuruyordu.
      // KOLLAR VERİLDİYSE seçim menüde yapılmıştır (üç ve daha çok kollu köşede "Açı ölç"
      // alt menüsü): merkez açı/komşu arama yapılmaz, doğrudan o açı kurulur.
      const aciEylemi = armIds ? null : pointAngleAction(pointId, objects);
      if (aciEylemi?.kind === 'central') {
        // Bölünmüş çemberin merkezinde iki yay olabilir: merkez açıları birlikte açılıp kapanır
        const kimlikler = new Set(aciEylemi.shapes.map((s) => s.id));
        const acik = aciEylemi.shapes.some((s) => s.visible !== false && s.showCentralAngle !== false);
        commit(
          (prev) => prev.map((o) => (kimlikler.has(o.id) ? ({ ...o, showCentralAngle: !acik } as MathObject) : o)),
          acik ? 'Merkez açı gizlendi' : 'Merkez açı ölçüldü'
        );
        setHintMessage(acik ? 'Merkez açı gizlendi.' : 'Merkez açı gösteriliyor.');
        return;
      }
      const kollar = armIds ?? (aciEylemi?.kind === 'vertex' ? aciEylemi.neighbourIds : null);
      if (!kollar) {
        setHintMessage(`${vertex.label || 'Bu'} noktasında açı yok: en az iki kenar gerekiyor.`);
        return;
      }

      const [p1Id, p3Id] = kollar;
      const p1 = objects.find((o) => o.id === p1Id && o.type === 'point') as PointObject | undefined;
      const p3 = objects.find((o) => o.id === p3Id && o.type === 'point') as PointObject | undefined;
      if (!p1 || !p3) {
        setHintMessage('Açı kurulamadı: komşu noktalar bulunamadı.');
        return;
      }

      const zatenVar = objects.some((o) => ayniAciMi(o, pointId, p1.id, p3.id));
      if (zatenVar) {
        // Etiketi tıklayarak gizlemiş olabilir; yeniden ölçmek onu GERİ GETİRİR.
        const mevcut = objects.find((o) => ayniAciMi(o, pointId, p1.id, p3.id));
        // Nesne listesindeki gözle ya da "… açısını gizle" komutuyla GİZLENMİŞ de olabilir: o zaman
        // yalnız değeri açmak yetmez, açının kendisi de geri gelmeli (yoksa madde hiçbir şey yapmıyor gibi görünür).
        if (mevcut && (mevcut.showValue === false || mevcut.visible === false)) {
          commit(
            (prev) =>
              prev.map((o) => (o.id === mevcut.id ? ({ ...o, showValue: true, visible: true } as MathObject) : o)),
            `${mevcut.label} yeniden gösterildi`
          );
          setHintMessage(`${mevcut.label} yeniden gösteriliyor.`);
        } else {
          setHintMessage('Bu açı zaten ölçülmüş.');
        }
        return;
      }

      const label = `∠${p1.label}${vertex.label}${p3.label}`;
      const newAngle: AngleObject = {
        id: createId('ang'),
        type: 'angle',
        label,
        showLabel: true,
        point1Id: p1.id,
        vertexPointId: pointId,
        point3Id: p3.id,
        color: NESNE_RENGI.kehribar,
        visible: true,
        showValue: true,
        createdAt: Date.now(),
      };
      commit((prev) => [...prev, newAngle], `${label} ölçüldü`);
    },
    [objects, commit]
  );

  /**
   * Yay veya daire diliminin MERKEZ AÇISINI ölçer.
   * Şeklin kendisine sağ tıklandığında kullanılır; merkez, başlangıç ve bitiş noktalarından
   * bir açı nesnesi kurar. Yarım çemberde 180°, çeyrekte 90° verir.
   */
  /**
   * Yay / daire diliminin MERKEZ AÇISINI gösterir veya gizler.
   *
   * Önceden burada ayrı bir AngleObject üretiliyordu. Sonuç: aynı yayda İKİ derece
   * rozeti oluyordu — biri şeklin kendi 'centralAngle' etiketi, diğeri bu açı nesnesinin
   * rozeti. Kullanıcı birine tıkladığında öteki ekranda kalıyor ve "açıya tıklıyorum,
   * gizlenmiyor" oluyordu. Üstelik 180°'den geniş yaylarda ikisi FARKLI sayı gösteriyordu:
   * getArcGeometry taramayı [0, 2π) verirken açı nesnesi [0, 180] iç açıyı çiziyordu
   * (270°'lik yayda 270° ve 90°). Artık tek kaynak var: şeklin kendi showCentralAngle bayrağı.
   */
  const measureArcAngle = useCallback(
    (shapeId: string) => {
      const shape = objects.find(
        (o) => o.id === shapeId && (o.type === 'arc' || o.type === 'sector')
      ) as ArcObject | SectorObject | undefined;
      if (!shape) return;

      const acik = shape.showCentralAngle !== false;
      commit(
        (prev) =>
          prev.map((o) => (o.id === shapeId ? ({ ...o, showCentralAngle: !acik } as MathObject) : o)),
        acik ? 'Merkez açı gizlendi' : 'Merkez açı ölçüldü'
      );
      setHintMessage(acik ? 'Merkez açı gizlendi.' : 'Merkez açı gösteriliyor.');
    },
    [objects, commit]
  );

  /** Yay uzunluğunu canlı olarak gösterir. */
  const measureArcLength = useCallback(
    (arcId: string) => {
      commit((prev) => {
        const t = prev.find((o) => o.id === arcId);
        if (!t || (t.type !== 'arc' && t.type !== 'sector')) return prev;
        return prev.map((o) => (o.id === arcId ? ({ ...o, showArcLength: true } as MathObject) : o));
      }, 'Yay uzunluğu ölçüldü');
    },
    [commit]
  );

  /**
   * İKİ NOKTA ARASINDAKİ YAYI ölçer — çember bölünmez, değiştirilmez (src/math/arcMeasure.ts).
   * Çember verilmezse iki noktanın birlikte durduğu görünür çemberlerden ilki kullanılır; aynı yay zaten
   * ölçülmüşse yenisi eklenmez (gizliyse yeniden gösterilir). Oluşturma tek geçmiş adımıdır.
   */
  const measureArcBetween = useCallback(
    (
      firstPointId: string,
      secondPointId: string,
      options: { circleId?: string; throughPointId?: string; major?: boolean } = {}
    ): string | null => {
      const objs = latest.current.objects;
      const noktasi = (id: string) => objs.find((o) => o.id === id && o.type === 'point') as PointObject | undefined;
      const a = noktasi(firstPointId);
      const b = noktasi(secondPointId);
      if (!a || !b || a.id === b.id) {
        setHintMessage('Yay ölçmek için aynı çemberin üzerindeki iki FARKLI noktayı seçin.');
        return null;
      }
      const ortak = commonCircles(a.id, b.id, objs, { visibleOnly: !options.circleId });
      const cember = options.circleId ? ortak.find((c) => c.id === options.circleId) : ortak[0];
      if (!cember) {
        const yakin = arcNearMissHint(a.id, b.id, objs);
        setHintMessage(`${a.label} ile ${b.label} aynı çemberin üzerinde değil; aralarındaki yay ölçülemez.${yakin ? ` ${yakin}` : ''}`);
        return null;
      }
      const spec: ArcSpec = {
        circleId: cember.id,
        pointIds: [a.id, b.id],
        ...(options.throughPointId ? { throughPointId: options.throughPointId } : {}),
        ...(options.major ? { major: true } : {}),
      };
      const sonuc = addArcMeasurement(objs, spec);
      if ('error' in sonuc) {
        setHintMessage(sonuc.error);
        return null;
      }
      const m = sonuc.measurement;
      const yay = resolveArc(m, sonuc.objects);
      const baslik = arcTitle(m, sonuc.objects, yay);
      if (sonuc.created) {
        // Kimlik ve nesne güncelleyicinin DIŞINDA üretilir (StrictMode çift çağrısı); iki hızlı tıklama kopya eklemesin
        commit((prev) => (findArcMeasurement(spec, prev) ? prev : [...prev, m]), `${baslik} ölçüldü`);
      } else if (sonuc.revealed) {
        commit(
          (prev) => prev.map((o) => (o.id === m.id ? ({ ...o, showValue: true, visible: true } as MathObject) : o)),
          `${baslik} yeniden gösterildi`
        );
      }
      // Alt menü maddeleri ve araç, 'olc-' sarmalayıcısının dışında: ölçümler Sade görünümde de görünür olsun
      setViewport((prev) => (prev.showMeasurements === false ? { ...prev, showMeasurements: true } : prev));
      if (typeof window !== 'undefined') window.dispatchEvent(new Event('geoeba:show-measurements'));
      // İpucu, tuvaldeki rozetle AYNI yazımı kullanır: '|P͡Q| ≈ 6,28 br · m(P͡Q) = 90°'
      // (eskiden 'PQ yayı: 6,28 br · 90°' yazıyordu; rozet ile ipucu iki ayrı dil konuşuyordu).
      const yayYazimi = yayOlcumuYazimi(m, sonuc.objects, nesnedenNokta(sonuc.objects));
      const yayDegeri = yayYazimi
        ? `${olcuMetni(yayYazimi.uzunluk)} · ${olcuMetni(yayYazimi.olcu)}`
        : yay ? arcValueText(yay) : '';
      let ipucu =
        sonuc.created || sonuc.revealed
          ? `${yayDegeri}. ${yay?.half ? 'Diğer yarım çember' : yay?.major ? 'Küçük yay' : 'Büyük yay'} için rozete sağ tıklayın.`
          : `${baslik} zaten ölçülmüş.`;
      if (!options.circleId && ortak.length > 1) {
        ipucu += ` (${a.label} ile ${b.label} birden çok çemberin üzerinde; ${cember.label || 'çember'} kullanıldı. Diğeri için noktaya sağ tıklayıp Yay ölç menüsünü kullanın.)`;
      }
      setHintMessage(ipucu);
      return m.id;
    },
    [commit, setHintMessage]
  );

  /** Bir ölçüm etiketini gizler (etikete tıklayınca). Sağ tık menüsünden yeniden açılabilir. */
  /**
   * Çokgenin `edgeIndex` numaralı kenarının uzunluk etiketini açar veya kapatır.
   * i. kenar, pointIds[i] ile pointIds[(i+1) % n] arasındaki kenardır.
   */
  const togglePolygonEdgeLabel = useCallback(
    (polygonId: string, edgeIndex: number) => {
      const poly = objects.find((o) => o.id === polygonId && o.type === 'polygon') as PolygonObject | undefined;
      if (!poly) return;
      const n = poly.pointIds.length;
      if (edgeIndex < 0 || edgeIndex >= n) return;
      const mevcut = poly.edgeLabels || [];
      const acik = mevcut.includes(edgeIndex);
      const sonraki = acik ? mevcut.filter((i) => i !== edgeIndex) : [...mevcut, edgeIndex].sort((a, b) => a - b);
      commit(
        (prev) => prev.map((o) => (o.id === polygonId ? ({ ...o, edgeLabels: sonraki } as MathObject) : o)),
        acik ? 'Kenar uzunluğu gizlendi' : 'Kenar uzunluğu ölçüldü'
      );
      setHintMessage(acik ? 'Kenar uzunluğu gizlendi.' : 'Kenar uzunluğu gösteriliyor.');
    },
    [commit, objects]
  );

  /** Çokgenin bütün kenar uzunluklarını tek adımda gösterir veya gizler. */
  const setAllPolygonEdgeLabels = useCallback(
    (polygonId: string, show: boolean) => {
      const poly = objects.find((o) => o.id === polygonId && o.type === 'polygon') as PolygonObject | undefined;
      if (!poly) return;
      const hepsi = show ? poly.pointIds.map((_, i) => i) : [];
      commit(
        (prev) => prev.map((o) => (o.id === polygonId ? ({ ...o, edgeLabels: hepsi } as MathObject) : o)),
        show ? 'Tüm kenarlar ölçüldü' : 'Kenar ölçümleri gizlendi'
      );
      setHintMessage(show ? 'Tüm kenar uzunlukları gösteriliyor.' : 'Kenar uzunlukları gizlendi.');
    },
    [commit, objects]
  );

  /**
   * Seçili noktaları ARDIŞIK doğru parçalarıyla birleştirir (kırık çizgi).
   * Tıklanma sırası korunur; böylece kullanıcı istediği yolu kendisi belirler.
   * Zaten var olan bir bağlantı ikinci kez kurulmaz.
   */
  const connectPoints = useCallback(
    (pointIds: string[]) => {
      const noktalar = pointIds
        .map((id) => objects.find((o) => o.id === id && o.type === 'point'))
        .filter(Boolean) as PointObject[];
      if (noktalar.length < 2) {
        setHintMessage('Birleştirmek için en az İKİ nokta seçin (Shift ile çoklu seçim).');
        return;
      }

      const varOlan = new Set(
        objects
          .filter((o) => o.type === 'segment')
          .map((o) => {
            const seg = o as SegmentObject;
            return [seg.startPointId, seg.endPointId].sort().join('|');
          })
      );

      const yeniler: SegmentObject[] = [];
      for (let i = 0; i < noktalar.length - 1; i++) {
        const a = noktalar[i];
        const b = noktalar[i + 1];
        const anahtar = [a.id, b.id].sort().join('|');
        if (varOlan.has(anahtar)) continue;
        varOlan.add(anahtar);
        yeniler.push({
          id: createId('seg'),
          type: 'segment',
          label: `[${a.label}${b.label}]`,
          showLabel: true,
          startPointId: a.id,
          endPointId: b.id,
          color: NESNE_RENGI.camgobegi,
          visible: true,
          createdAt: Date.now(),
        });
      }

      if (yeniler.length === 0) {
        setHintMessage('Bu noktalar zaten birbirine bağlı.');
        return;
      }
      commit(
        (prev) => [...prev, ...yeniler],
        yeniler.length === 1 ? `${yeniler[0].label} oluşturuldu` : `${yeniler.length} bağlantı kuruldu`
      );
      setHintMessage(`${yeniler.length} doğru parçası ile noktalar birleştirildi.`);
    },
    [objects, commit]
  );

  /** Seçili noktalar arasındaki doğru parçalarını siler (yalnızca İKİ UCU DA seçili olanlar). */
  const disconnectPoints = useCallback(
    (pointIds: string[]) => {
      const kume = new Set(pointIds);
      const silinecek = objects.filter((o) => {
        if (o.type !== 'segment') return false;
        const seg = o as SegmentObject;
        return kume.has(seg.startPointId) && kume.has(seg.endPointId);
      });
      if (silinecek.length === 0) {
        setHintMessage('Seçili noktalar arasında kaldırılacak bir bağlantı yok.');
        return;
      }
      const idler = new Set(silinecek.map((o) => o.id));
      commit(
        (prev) => prev.filter((o) => !idler.has(o.id)),
        silinecek.length === 1 ? 'Bağlantı kaldırıldı' : `${silinecek.length} bağlantı kaldırıldı`
      );
      setHintMessage(`${silinecek.length} doğru parçası kaldırıldı. Noktalar yerinde kaldı.`);
    },
    [objects, commit]
  );

  /**
   * ÜST ÜSTE gelen iki noktayı TEK noktaya indirir (src/math/noktaBirlestir.ts).
   *
   * Biri kalır, diğeri gider; sahnedeki her başvuru kalan noktaya yönlendirilir. Birleşmeyle
   * çizilemez duruma gelen nesneler (iki ucu aynı parça, köşesi yinelenen çokgen…) aynı adımda
   * kaldırılır: tek Ctrl+Z hepsini geri getirir.
   */
  const mergePoints = useCallback(
    (firstPointId: string, secondPointId: string) => {
      const onizleme = noktalariBirlestir(latest.current.objects, firstPointId, secondPointId);
      if (!onizleme.changed) {
        setHintMessage(onizleme.hata ?? 'Noktalar birleştirilemedi.');
        return;
      }
      // Adımın gerçekten uygulanacağından emin ol: commit'in çözümleme zinciri (resolveUpdater) hata
      // verirse docReducer adımı sessizce reddeder; o hâlde "birleştirildi" demek yanlış olur, üstelik
      // kullanıcı Ctrl+Z ile BAŞKA bir adımını geri alırdı.
      try {
        resolveUpdater(onizleme.objects, latest.current.objects);
      } catch (error) {
        setHintMessage(error instanceof Error ? error.message : 'Noktalar birleştirilemedi.');
        return;
      }
      const giden = onizleme.dropId;
      commit(
        (prev) => {
          const adim = noktalariBirlestir(prev, firstPointId, secondPointId);
          return adim.changed ? adim.objects : prev;
        },
        `${onizleme.dropLabel} noktası ${onizleme.keepLabel} ile birleştirildi`
      );
      const dusenler = new Set([giden, ...onizleme.kaldirilanlar.map((o) => o.id)]);
      setSelectedObjectIds((prev) => (prev.some((id) => dusenler.has(id)) ? prev.filter((id) => !dusenler.has(id)) : prev));
      setPendingPointIds((prev) => (prev.some((id) => dusenler.has(id)) ? prev.filter((id) => !dusenler.has(id)) : prev));
      setHintMessage(birlestirmeIpucu(onizleme));
    },
    [commit, setHintMessage]
  );

  /** Sahnedeki bütün üst üste gelen noktaları birleştirir ("üst üste gelen noktaları birleştir"). */
  const mergeCoincidentPoints = useCallback(
    (tolerance?: number) => {
      const tol = tolerance ?? birlestirmeToleransi(latest.current.viewport.zoom);
      const onizleme = ustUsteleriBirlestir(latest.current.objects, tol);
      if (onizleme.birlesme === 0) {
        setHintMessage(
          onizleme.atlanan
            ? 'Üst üste gelen noktalar birleştirilemedi: kurulumları bozulurdu.'
            : 'Üst üste gelen nokta yok; bütün noktalar ayrı yerlerde.'
        );
        return;
      }
      try {
        resolveUpdater(onizleme.objects, latest.current.objects);
      } catch (error) {
        setHintMessage(error instanceof Error ? error.message : 'Noktalar birleştirilemedi.');
        return;
      }
      const kalanIdler = new Set(onizleme.objects.map((o) => o.id));
      commit(
        (prev) => {
          const adim = ustUsteleriBirlestir(prev, tol);
          return adim.birlesme ? adim.objects : prev;
        },
        `${onizleme.birlesme} nokta çifti birleştirildi`
      );
      setSelectedObjectIds((prev) => (prev.some((id) => !kalanIdler.has(id)) ? prev.filter((id) => kalanIdler.has(id)) : prev));
      setPendingPointIds((prev) => (prev.some((id) => !kalanIdler.has(id)) ? prev.filter((id) => kalanIdler.has(id)) : prev));
      setHintMessage(
        `Üst üste gelen ${onizleme.birlesme} nokta çifti birleştirildi.` +
          (onizleme.kaldirilan ? ` Çizilemez duruma gelen ${onizleme.kaldirilan} nesne kaldırıldı.` : '') +
          (onizleme.atlanan ? ` ${onizleme.atlanan} çift birleştirilemedi (kurulumları bozulurdu).` : '') +
          ` ${GERI_AL_IPUCU}`
      );
    },
    [commit, setHintMessage]
  );

  /**
   * Seçili noktalara EN KÜÇÜK KARELER ile polinom uydurur ve sonucu fonksiyon olarak ekler.
   * (GeoGebra'daki "uydurpolinom" komutunun karşılığı.)
   */
  const fitPolynomialToPoints = useCallback(
    (pointIds: string[], degree: number) => {
      const noktalar = pointIds
        .map((id) => objects.find((o) => o.id === id && o.type === 'point'))
        .filter(Boolean) as PointObject[];
      if (noktalar.length < degree + 1) {
        setHintMessage(
          `${degree}. derece için en az ${degree + 1} nokta gerekir; ${noktalar.length} nokta seçili.`
        );
        return;
      }
      const katsayilar = fitPolynomial(
        noktalar.map((p) => ({ x: p.x, y: p.y })),
        degree
      );
      if (!katsayilar) {
        setHintMessage(
          'Bu noktalara polinom uydurulamadı. Aynı x değerinde birden çok nokta varsa derece düşürülmeli.'
        );
        return;
      }
      const ifade = polynomialToExpression(katsayilar);
      const r2 = coefficientOfDetermination(
        noktalar.map((p) => ({ x: p.x, y: p.y })),
        katsayilar
      );
      const fn: FunctionObject = {
        id: createId('fn'),
        type: 'function',
        label: functionLabel(nextFunctionName(objects), ifade),
        showLabel: true,
        expression: ifade,
        // Fonksiyon aracıyla aynı renk sırası (seçim rengine yakın tonlar sırada yok)
        color: nextFunctionColor(objects),
        thickness: 2.5,
        visible: true,
        createdAt: Date.now(),
        // Canlı bağ: noktalar taşınınca fonksiyon yeniden uydurulur (polinomUydurma.uydurmalariGuncelle)
        uydurma: uydurmaBagi(noktalar.map((p) => p.id), degree, ifade),
      };
      commit((prev) => [...prev, fn], degree === 1 ? 'En uygun doğru uyduruldu' : `${degree}. derece polinom uyduruldu`);
      // Seçim noktalardan yeni fonksiyona geçer: aksi hâlde Delete eğriyi değil noktaları siliyordu.
      setSelectedObjectId(fn.id);
      setHintMessage(
        // R² 4 basamakla: varsayılan 2 basamak 0,9994'ü "1" gösterip tam uyum sanısı veriyordu
        // Tuvaldeki etiketle aynı yazım (ondalık virgül, üs, çarpma işaretsiz): "f(x) = −0,2708x³ + 0,75x² …"
        `${degree === 1 ? 'En uygun doğru' : 'Uydurulan fonksiyon'}: ${fonksiyonEtiketiYazimi(fn)}  ·  R² = ${formatTurkishNumber(r2, 4)}` +
          (noktalardanTamGeciyor(noktalar, katsayilar) ? ' (noktalardan tam geçiyor)' : '')
      );
    },
    [objects, commit, setSelectedObjectId]
  );

  /**
   * İşaret kutusunu açar/kapatır ve bağlı nesnelerin görünürlüğünü buna eşitler.
   * Nesneler SİLİNMEZ, yalnızca `visible` alanı değişir; kutu tekrar açılınca geri gelirler.
   */
  const toggleCheckbox = useCallback(
    (checkboxId: string) => {
      const kutu = objects.find((o) => o.id === checkboxId && o.type === 'checkbox') as
        | CheckboxObject
        | undefined;
      if (!kutu) return;
      const yeni = !kutu.checked;
      const hedef = new Set(kutu.targetIds);
      commit(
        (prev) =>
          prev.map((o) => {
            if (o.id === checkboxId) return { ...o, checked: yeni } as MathObject;
            if (hedef.has(o.id)) return { ...o, visible: yeni } as MathObject;
            return o;
          }),
        yeni ? `${kutu.label} açıldı` : `${kutu.label} kapatıldı`
      );
    },
    [objects, commit]
  );

  /** Düğmeye basıldığında bağlı eylemi çalıştırır. */
  const runButton = useCallback(
    (buttonId: string) => {
      const dugme = objects.find((o) => o.id === buttonId && o.type === 'button') as
        | ButtonObject
        | undefined;
      if (!dugme) return;
      const eylem = dugme.action;

      if (eylem.kind === 'toggle') {
        const hedef = new Set(eylem.targetIds);
        // Hedeflerden biri bile görünüyorsa hepsini gizle; hiçbiri görünmüyorsa hepsini göster
        const gorunenVar = objects.some((o) => hedef.has(o.id) && o.visible !== false);
        commit(
          (prev) => prev.map((o) => (hedef.has(o.id) ? ({ ...o, visible: !gorunenVar } as MathObject) : o)),
          gorunenVar ? 'Nesneler gizlendi' : 'Nesneler gösterildi'
        );
        return;
      }

      if (eylem.kind === 'animate') {
        // Oynatma döngüsü Canvas'ta (useSliderPlayback) yaşıyor; düğme oraya bağlanır.
        // Bu dal yalnızca eylem türü tanınmadığında sessiz kalmamak için var.
        return;
      }

      if (eylem.kind === 'setValue') {
        commit(
          (prev) =>
            prev.map((o) =>
              o.id === eylem.targetId && o.type === 'slider'
                ? ({ ...o, value: eylem.value } as MathObject)
                : o
            ),
          `Değer ${formatTurkishNumber(eylem.value)} olarak atandı`
        );
        return;
      }

      if (eylem.kind === 'setSlider') {
        commit(
          (prev) =>
            prev.map((o) =>
              o.id === eylem.sliderId && o.type === 'slider'
                ? ({ ...o, value: eylem.value } as MathObject)
                : o
            ),
          `Sürgüye ${formatTurkishNumber(eylem.value)} atandı`
        );
        return;
      }
    },
    [objects, commit]
  );

  /**
   * Girdi kutusuna yazılan değeri bağlı nesneye uygular.
   * Hata varsa HATA METNİ döner (kutu kırmızıya döner), başarılıysa null.
   */
  const applyInputBox = useCallback(
    (inputBoxId: string, raw: string): string | null => {
      const kutu = objects.find((o) => o.id === inputBoxId && o.type === 'input_box') as
        | InputBoxObject
        | undefined;
      if (!kutu) return 'Girdi kutusu bulunamadı.';
      const hedef = objects.find((o) => o.id === kutu.targetId);
      if (!hedef) return 'Bağlı nesne silinmiş.';

      if (kutu.field === 'value') {
        const sayi = Number(raw.trim().replace(',', '.'));
        if (!Number.isFinite(sayi)) return 'Geçerli bir sayı girin.';
        const s = hedef as SliderObject;
        if (sayi < s.min || sayi > s.max) {
          return `Değer ${formatTurkishNumber(s.min)} ile ${formatTurkishNumber(s.max)} arasında olmalı.`;
        }
        commit(
          (prev) => prev.map((o) => (o.id === hedef.id ? ({ ...o, value: sayi } as MathObject) : o)),
          `${s.variableName} = ${formatTurkishNumber(sayi)}`
        );
        return null;
      }

      const ifade = raw.trim();
      if (!ifade) return 'İfade boş olamaz.';
      const dogrulama = validateMathExpression(ifade);
      if (!dogrulama.ok) return dogrulama.error;
      commit(
        (prev) =>
          prev.map((o) =>
            o.id === hedef.id ? ({ ...o, expression: ifade, label: relabelFunction(o as FunctionObject, ifade, prev) } as MathObject) : o
          ),
        `Fonksiyon güncellendi: ${ifade}`
      );
      return null;
    },
    [objects, commit]
  );

  /**
   * Bir çokgeni, KENARLARI ÜZERİNDEKİ iki noktadan geçen kirişle iki parçaya böler.
   *
   * Özgün çokgen kaldırılır, yerine iki yeni çokgen ve aradaki kiriş konur.
   * Böylece "alanı parçalara ayır" işlemi gerçek nesnelere dönüşür: her parçanın
   * alanı ayrı ayrı ölçülebilir ve parçalar bağımsız taşınabilir.
   */
  const splitPolygon = useCallback(
    (polygonId: string, pointIds: string[]) => {
      const objs = latest.current.objects;
      const poly = objs.find((o) => o.id === polygonId && o.type === 'polygon') as
        | PolygonObject
        | undefined;
      if (!poly) return;

      const kose = poly.pointIds
        .map((id) => objs.find((o) => o.id === id && o.type === 'point'))
        .filter(Boolean) as PointObject[];
      if (kose.length !== poly.pointIds.length || kose.length < 3) return;

      const kesenler = pointIds
        .map((id) => objs.find((o) => o.id === id && o.type === 'point'))
        .filter(Boolean) as PointObject[];
      if (kesenler.length !== 2) {
        setHintMessage('Alanı bölmek için kenarlar üzerinde İKİ nokta seçin.');
        return;
      }

      // Her kesme noktasının hangi kenarda olduğunu bul (kenara yeterince yakın olmalı)
      const ESIK = 1e-3;
      const yerler = kesenler.map((p) => closestPointOnPolygonEdge(kose, p));
      if (yerler.some((y) => !y || y.distance > ESIK)) {
        setHintMessage('Her iki nokta da çokgenin KENARI üzerinde olmalı.');
        return;
      }
      const [a, b] = yerler as { point: Point2D; edgeIndex: number; distance: number }[];
      if (a.edgeIndex === b.edgeIndex) {
        setHintMessage('İki nokta AYNI kenarda; alan bölünemez. Farklı kenarlarda seçin.');
        return;
      }

      const parcalar = splitPolygonByChord(
        kose,
        a.edgeIndex,
        { x: kesenler[0].x, y: kesenler[0].y },
        b.edgeIndex,
        { x: kesenler[1].x, y: kesenler[1].y }
      );
      if (!parcalar) {
        setHintMessage('Alan bölünemedi.');
        return;
      }

      // Köşe koordinatını nokta kimliğine çevir (kesme noktaları da dâhil)
      const kimlikBul = (p: Point2D): string | null => {
        const hepsi = [...kose, ...kesenler];
        const bulunan = hepsi.find(
          (q) => Math.abs(q.x - p.x) < 1e-6 && Math.abs(q.y - p.y) < 1e-6
        );
        return bulunan ? bulunan.id : null;
      };

      const yeniCokgenler: PolygonObject[] = [];
      const renkler = [NESNE_RENGI.camgobegi, NESNE_RENGI.kehribar];
      for (let i = 0; i < parcalar.length; i++) {
        const ids = parcalar[i].map(kimlikBul);
        if (ids.some((x) => !x)) {
          setHintMessage('Alan bölünemedi: kesme noktaları eşleştirilemedi.');
          return;
        }
        yeniCokgenler.push({
          id: createId('poly'),
          type: 'polygon',
          label: `${poly.label || 'Çokgen'} — ${i + 1}. parça`,
          showLabel: true,
          pointIds: ids as string[],
          color: renkler[i],
          fillColor: renkler[i],
          fillOpacity: 0.22,
          visible: true,
          showArea: true,
          createdAt: Date.now(),
        });
      }

      const kiris: SegmentObject = {
        id: createId('seg'),
        type: 'segment',
        label: `[${kesenler[0].label}${kesenler[1].label}]`,
        showLabel: true,
        startPointId: kesenler[0].id,
        endPointId: kesenler[1].id,
        color: NESNE_RENGI.koyu,
        visible: true,
        createdAt: Date.now(),
      };

      commit(
        (prev) => [
          ...bagiParcalaraDevret(bagiCoz(prev, kesenler.map((k) => k.id)), polygonId, yeniCokgenler).filter((o) => o.id !== polygonId),
          ...yeniCokgenler,
          kiris,
        ],
        `${poly.label || 'Çokgen'} iki parçaya bölündü`
      );
      setHintMessage(
        `Alan ikiye bölündü. Her parçanın alanı ayrı ayrı gösteriliyor; parçalar bağımsız taşınabilir.`
      );
    },
    [commit]
  );

  /**
   * Doğru parçasını ÜZERİNDEKİ bir noktadan iki parçaya ayırır.
   *
   * Özgün parça kaldırılır, yerine [A–P] ve [P–B] konur. Böylece kullanıcı
   * istediği parçayı ayrıca seçip silebilir; tek nesneyken bu mümkün değildi.
   */
  const splitSegmentAtPoint = useCallback(
    (segmentId: string, pointId: string) => {
      const objs = latest.current.objects;
      const seg = objs.find((o) => o.id === segmentId && o.type === 'segment') as
        | SegmentObject
        | undefined;
      const p = objs.find((o) => o.id === pointId && o.type === 'point') as PointObject | undefined;
      if (!seg || !p) return;
      const a = objs.find((o) => o.id === seg.startPointId) as PointObject | undefined;
      const b = objs.find((o) => o.id === seg.endPointId) as PointObject | undefined;
      if (!a || !b) return;
      if (p.id === a.id || p.id === b.id) {
        setHintMessage('Bölme noktası, parçanın UÇLARINDAN biri olamaz.');
        return;
      }
      if (distanceToSegment(p, a, b).distance > 1e-3) {
        setHintMessage('Nokta doğru parçasının ÜZERİNDE değil.');
        return;
      }

      const parca = (bas: PointObject, son: PointObject, renk: string): SegmentObject => ({
        id: createId('seg'),
        type: 'segment',
        label: `[${bas.label}${son.label}]`,
        showLabel: true,
        startPointId: bas.id,
        endPointId: son.id,
        color: renk,
        thickness: seg.thickness,
        style: seg.style,
        visible: true,
        createdAt: Date.now(),
      });

      const sol = parca(a, p, NESNE_RENGI.camgobegi);
      const sag = parca(p, b, NESNE_RENGI.kehribar);
      commit(
        (prev) => [
          // P dışında eski parçaya KİLİTLİ noktalar, üzerinde durdukları yeni parçaya kilitli kalır
          ...bagiParcalaraDevret(bagiCoz(prev, [p.id]), segmentId, [sol, sag]).filter((o) => o.id !== segmentId),
          sol,
          sag,
        ],
        `${seg.label || 'Doğru parçası'} ikiye ayrıldı`
      );
      setHintMessage(`İki parça oluştu: [${a.label}${p.label}] ve [${p.label}${b.label}]. İstediğinizi ayrıca silebilirsiniz.`);
    },
    [commit]
  );

  /**
   * Çemberi, ÜZERİNDEKİ iki noktadan iki yaya ayırır.
   * İki yay birlikte tam çemberi verir; biri silinince diğeri kalır.
   */
  const splitCircleAtPoints = useCallback(
    (circleId: string, pointIds: string[]) => {
      const objs = latest.current.objects;
      const circ = objs.find((o) => o.id === circleId && o.type === 'circle') as
        | CircleObject
        | undefined;
      if (!circ) return;
      const merkez = objs.find((o) => o.id === circ.centerPointId && o.type === 'point') as
        | PointObject
        | undefined;
      if (!merkez) {
        setHintMessage('Bu çemberin merkez noktası yok; üç noktadan geçen çemberler bölünemiyor.');
        return;
      }
      const noktalar = pointIds
        .map((id) => objs.find((o) => o.id === id && o.type === 'point'))
        .filter(Boolean) as PointObject[];
      if (noktalar.length !== 2) {
        setHintMessage('Çemberi bölmek için üzerinde İKİ nokta gerekir.');
        return;
      }
      const yari = circ.radiusPointId
        ? (objs.find((o) => o.id === circ.radiusPointId) as PointObject | undefined)
        : undefined;
      const r = circ.fixedRadius ?? (yari ? calculateDistance(merkez, yari) : 0);
      if (r <= 0) return;
      if (noktalar.some((p) => Math.abs(calculateDistance(merkez, p) - r) > 1e-3)) {
        setHintMessage('Her iki nokta da çemberin ÜZERİNDE olmalı.');
        return;
      }

      const yay = (bas: PointObject, son: PointObject, renk: string): ArcObject => ({
        id: createId('arc'),
        type: 'arc',
        label: `${bas.label}${son.label} Yayı`,
        showLabel: true,
        centerPointId: merkez.id,
        startPointId: bas.id,
        directionPointId: son.id,
        thickness: 3,
        color: renk,
        showArcLength: true,
        visible: true,
        createdAt: Date.now(),
      });

      const y1 = yay(noktalar[0], noktalar[1], NESNE_RENGI.camgobegi);
      const y2 = yay(noktalar[1], noktalar[0], NESNE_RENGI.kehribar);
      commit(
        (prev) => [
          ...bagiParcalaraDevret(bagiCoz(prev, noktalar.map((n) => n.id)), circleId, [y1, y2]).filter((o) => o.id !== circleId),
          y1,
          y2,
        ],
        `${circ.label || 'Çember'} iki yaya ayrıldı`
      );
      // Kullanıcı bölmeyi hangi parça için istediyse onu hemen seçili bırakalım:
      // "seçip silebilmeliyim" dediği adım böylece tek tıklamaya iner.
      setSelectedObjectIds([y1.id]);
      setHintMessage(
        `${y1.label} ve ${y2.label} oluştu. ${y1.label} seçili: sağ tıkla uzunluğunu ölçebilir, Delete ile silebilirsiniz.`
      );
    },
    [commit]
  );

  /** Yayı, ÜZERİNDEKİ bir noktadan iki yaya ayırır. */
  const splitArcAtPoint = useCallback(
    (arcId: string, pointId: string) => {
      const objs = latest.current.objects;
      const arc = objs.find((o) => o.id === arcId && o.type === 'arc') as ArcObject | undefined;
      const p = objs.find((o) => o.id === pointId && o.type === 'point') as PointObject | undefined;
      if (!arc || !p) return;
      const merkez = objs.find((o) => o.id === arc.centerPointId) as PointObject | undefined;
      const bas = objs.find((o) => o.id === arc.startPointId) as PointObject | undefined;
      const bit = objs.find((o) => o.id === arc.directionPointId) as PointObject | undefined;
      if (!merkez || !bas || !bit) return;
      const r = calculateDistance(merkez, bas);
      if (Math.abs(calculateDistance(merkez, p) - r) > 1e-3) {
        setHintMessage('Nokta yayın ÜZERİNDE değil.');
        return;
      }

      const yay = (b1: PointObject, b2: PointObject, renk: string): ArcObject => ({
        ...arc,
        id: createId('arc'),
        label: `${b1.label}${b2.label} Yayı`,
        startPointId: b1.id,
        directionPointId: b2.id,
        color: renk,
        equalityMark: undefined, // elle konmuş eşitlik çentiği bölünen yaylara kopyalanmaz (yanlış eşlik iddiası olurdu)
        createdAt: Date.now(),
      });

      const ilkYay = yay(bas, p, NESNE_RENGI.camgobegi);
      const ikinciYay = yay(p, bit, NESNE_RENGI.kehribar);
      commit(
        (prev) => [
          ...bagiParcalaraDevret(bagiCoz(prev, [p.id]), arcId, [ilkYay, ikinciYay]).filter((o) => o.id !== arcId),
          ilkYay,
          ikinciYay,
        ],
        `${arc.label || 'Yay'} ikiye ayrıldı`
      );
      setHintMessage('Yay ikiye ayrıldı. İstediğiniz parçayı ayrıca silebilirsiniz.');
    },
    [commit]
  );

  const hideMeasurement = useCallback(
    (objectId: string, kind: MeasurementKind | string) => {
      // Çokgen kenarı etiketleri ayrı bir listede tutulur ('edge3' -> 3. kenar)
      const kenar = /^edge(\d+)$/.exec(kind);
      if (kenar) {
        togglePolygonEdgeLabel(objectId, Number(kenar[1]));
        return;
      }
      const alanAdi: Record<MeasurementKind, string> = {
        length: 'showLength',
        area: 'showArea',
        perimeter: 'showPerimeter',
        angle: 'showValue',
        measure: 'showValue',
        // Nokta adı gizlenemez; tıklanınca yalnızca taşınır
        pointLabel: 'showLabel',
        arcLength: 'showArcLength',
        radius: 'showRadius',
        chordLength: 'showChordLength',
        centralAngle: 'showCentralAngle',
      };
      const alan = alanAdi[kind as MeasurementKind];
      if (!alan) {
        // Sessizce dönmek, kullanıcının gördüğü "tıklıyorum ama gizlenmiyor" hatasını
        // teşhis edilemez hâle getiriyordu; yeni bir ölçüm türü eklenirse burada patlasın.
        if (process.env.NODE_ENV !== 'production') {
          console.warn('hideMeasurement: bilinmeyen ölçüm türü', kind);
        }
        setHintMessage('Bu etiket gizlenemiyor.');
        return;
      }
      commit(
        (prev) => prev.map((o) => (o.id === objectId ? ({ ...o, [alan]: false } as MathObject) : o)),
        'Ölçüm etiketi gizlendi'
      );
      setHintMessage('Etiket gizlendi. Geri getirmek için nesneye sağ tıklayıp yeniden ölçün.');
    },
    [commit, togglePolygonEdgeLabel]
  );

  /**
   * Bir ölçüm etiketinin şekle GÖRE kayıklığını yazar.
   * `recordHistory=false` sürükleme sırasında kullanılır; bırakılınca tek adım kaydedilir.
   */
  const setLabelOffset = useCallback(
    (objectId: string, kind: MeasurementKind | string, offset: LabelOffset, recordHistory = true, anchor?: MeasurementLabelAnchor | null) => {
      const guncelle = (prev: MathObject[]) =>
        prev.map((o) => {
          if (o.id !== objectId) return o;
          const labelAnchors = { ...o.labelAnchors };
          if (anchor === null) delete labelAnchors[kind];
          else if (anchor !== undefined) labelAnchors[kind] = anchor;
          return { ...o, labelOffsets: { ...o.labelOffsets, [kind]: offset }, labelAnchors } as MathObject;
        });
      if (recordHistory) commit(guncelle, 'Ölçüm etiketi taşındı');
      else dispatch({ type: 'set', next: guncelle });
    },
    [commit]
  );

  /** Ölçülmüş bir açıyı iç açı <-> dış açı (360° tümleyeni) arasında çevirir. */
  /** Açının ya da yay / daire diliminin merkez açısının iç ↔ dış (360° − iç) gösterimini çevirir. */
  const toggleAngleReflex = useCallback(
    (angleId: string) => {
      const hedef = objects.find((o) => o.id === angleId);
      if (!hedef || (hedef.type !== 'angle' && hedef.type !== 'arc' && hedef.type !== 'sector')) return;
      const alan = hedef.type === 'angle' ? 'reflex' : 'centralAngleReflex';
      const disMi = hedef.type === 'angle' ? !hedef.reflex : !hedef.centralAngleReflex;
      commit(
        (prev) => prev.map((o) => (o.id === angleId ? ({ ...o, [alan]: disMi } as MathObject) : o)),
        disMi ? 'Dış açı gösterildi' : 'İç açı gösterildi'
      );
      setHintMessage(disMi ? 'Dış açı gösteriliyor.' : 'İç açı gösteriliyor.');
    },
    [objects, commit]
  );

  /**
   * Bir kenara kesin uzunluk verir: ilk uç sabit kalır, ikinci uç AYNI YÖNDE
   * hedef uzaklığa taşınır. Uç başka bir şekle bağlıysa (çokgen köşesi) yine taşınır,
   * bu durumda çokgen de birlikte değişir - bu istenen davranıştır.
   */
  const setSegmentLength = useCallback(
    (segmentId: string, target: number) => {
      if (!(target > 0)) {
        setHintMessage('Uzunluk sıfırdan büyük olmalı.');
        return;
      }
      const seg = objects.find((o) => o.id === segmentId && o.type === 'segment') as SegmentObject | undefined;
      if (!seg) return;
      const sabit = objects.find((o) => o.id === seg.startPointId && o.type === 'point') as PointObject | undefined;
      const oynak = objects.find((o) => o.id === seg.endPointId && o.type === 'point') as PointObject | undefined;
      if (!sabit || !oynak) return;

      const dx = oynak.x - sabit.x;
      const dy = oynak.y - sabit.y;
      const uzunluk = Math.hypot(dx, dy);
      if (uzunluk < 1e-9) {
        setHintMessage('İki uç üst üste; yön belirsiz.');
        return;
      }
      const k = target / uzunluk;
      // 10 basamak: 4 basamaklı yuvarlama "AB = 5, AC = 5" yapılan kenarları eşit olmaktan çıkarıyordu (eşitlik çentikleri)
      const yeniX = Number((sabit.x + dx * k).toFixed(10));
      const yeniY = Number((sabit.y + dy * k).toFixed(10));
      commit(
        (prev) => prev.map((o) => (o.id === oynak.id ? ({ ...o, x: yeniX, y: yeniY } as MathObject) : o)),
        `${seg.label || 'Kenar'} uzunluğu ${formatTurkishNumber(target)} yapıldı`
      );
    },
    [objects, commit]
  );

  /**
   * Bir açıya kesin derece verir: köşe sabit kalır, ikinci kol (point3) köşe etrafında
   * eksik açı kadar döndürülür.
   */
  const setAngleDegrees = useCallback(
    (angleId: string, targetDeg: number) => {
      if (!Number.isFinite(targetDeg) || targetDeg <= 0 || targetDeg >= 360) {
        setHintMessage('Açı 0 ile 360 derece arasında olmalı.');
        return;
      }
      commit((prev) => {
        const ang = prev.find((o) => o.id === angleId && o.type === 'angle') as AngleObject | undefined;
        if (!ang) return prev;
        const vertex = prev.find((o) => o.id === ang.vertexPointId && o.type === 'point') as PointObject | undefined;
        const p1 = prev.find((o) => o.id === ang.point1Id && o.type === 'point') as PointObject | undefined;
        const kol = prev.find((o) => o.id === ang.point3Id && o.type === 'point') as PointObject | undefined;
        if (!vertex || !p1 || !kol) return prev;

        const mevcut = calculateAngleDegrees(p1, vertex, kol);
        // Kolun köşeye göre yönünü, eksik açı kadar döndür
        const rx = kol.x - vertex.x;
        const ry = kol.y - vertex.y;
        const yaricap = Math.hypot(rx, ry);
        if (yaricap < 1e-9) return prev;

        // Dönüş yönü: p1'e göre kolun hangi tarafta olduğunu çapraz çarpımla bul
        const capraz = (p1.x - vertex.x) * ry - (p1.y - vertex.y) * rx;
        const yon = capraz >= 0 ? 1 : -1;
        const farkRad = ((targetDeg - mevcut) * Math.PI) / 180 * yon;
        const cos = Math.cos(farkRad);
        const sin = Math.sin(farkRad);
        const yeniX = Number((vertex.x + rx * cos - ry * sin).toFixed(10));
        const yeniY = Number((vertex.y + rx * sin + ry * cos).toFixed(10));
        return prev.map((o) => (o.id === kol.id ? ({ ...o, x: yeniX, y: yeniY } as MathObject) : o));
      }, `Açı ${formatTurkishNumber(targetDeg)}° yapıldı`);
    },
    [commit]
  );

  /**
   * Bir açıyı sürgüye bağlar: Açının dönen kolu (point3), köşe etrafında p1'den başlayarak
   * sürgünün değeri kadar döndürülür. Sürgü henüz yoksa otomatik oluşturulur.
   */
  const bindAngleToSlider = useCallback(
    (angleId: string, sliderNameOrVar: string) => {
      const cleanName = sliderNameOrVar.trim() || 'α';
      commit((prev) => {
        const ang = prev.find((o) => o.id === angleId && o.type === 'angle') as AngleObject | undefined;
        if (!ang) return prev;
        const p1 = prev.find((o) => o.id === ang.point1Id && o.type === 'point') as PointObject | undefined;
        const v = prev.find((o) => o.id === ang.vertexPointId && o.type === 'point') as PointObject | undefined;
        const p3 = prev.find((o) => o.id === ang.point3Id && o.type === 'point') as PointObject | undefined;
        if (!p1 || !v || !p3) return prev;

        let slider = prev.find(
          (o) =>
            o.type === 'slider' &&
            ((o as SliderObject).variableName.toLowerCase() === cleanName.toLowerCase() ||
              o.label.toLowerCase() === cleanName.toLowerCase() ||
              o.id === cleanName)
        ) as SliderObject | undefined;

        let next = [...prev];
        const currentDeg = calculateAngleDegrees(p1, v, p3);

        if (!slider) {
          const sliderId = createId('slider');
          slider = {
            id: sliderId,
            type: 'slider',
            variableName: cleanName,
            label: cleanName,
            min: 0,
            max: 360,
            step: 1,
            value: Math.round(currentDeg) || 45,
            sliderType: 'angle',
            animSpeed: 1,
            animMode: 'oscillating',
            x: -8,
            y: 6 - prev.filter((o) => o.type === 'slider').length * 1.5,
            color: NESNE_RENGI.camgobegi,
            visible: true,
            createdAt: Date.now(),
          } as SliderObject;
          next.push(slider);
        }

        const updatedP3: PointObject = {
          ...p3,
          construction: {
            kind: 'rotate',
            sourceId: p1.id,
            centerId: v.id,
            sliderId: slider.id,
            sliderVariableName: slider.variableName,
            degrees: slider.value,
          },
        };

        next = next.map((o) => (o.id === p3.id ? updatedP3 : o));
        return next;
      }, `Açı ${sliderNameOrVar} sürgüsüne bağlandı`);
      setHintMessage(`Açı “${cleanName}” sürgüsüne bağlandı. Sürgüyü hareket ettirerek veya oynatarak canlandırabilirsiniz.`);
    },
    [commit]
  );

  /** Açının sürgü bağlantısını çözer. */
  const unbindAngleFromSlider = useCallback(
    (angleId: string) => {
      commit((prev) => {
        const ang = prev.find((o) => o.id === angleId && o.type === 'angle') as AngleObject | undefined;
        if (!ang) return prev;
        const p3 = prev.find((o) => o.id === ang.point3Id && o.type === 'point') as PointObject | undefined;
        if (!p3 || !p3.construction) return prev;
        return prev.map((o) => (o.id === p3.id ? ({ ...o, construction: undefined } as MathObject) : o));
      }, 'Açının sürgü bağlantısı kaldırıldı');
      setHintMessage('Açının sürgü bağlantısı kaldırıldı.');
    },
    [commit]
  );

  /** Çemberin yarıçapını kesin değere ayarlar (yarıçap noktasını merkeze göre taşır). */
  const setCircleRadius = useCallback(
    (circleId: string, target: number) => {
      if (!(target > 0)) {
        setHintMessage('Yarıçap sıfırdan büyük olmalı.');
        return;
      }
      commit((prev) => {
        const circ = prev.find((o) => o.id === circleId && o.type === 'circle') as CircleObject | undefined;
        if (!circ) return prev;
        const merkez = prev.find((o) => o.id === circ.centerPointId && o.type === 'point') as PointObject | undefined;
        if (!merkez) return prev;
        const yariNokta = circ.radiusPointId
          ? (prev.find((o) => o.id === circ.radiusPointId && o.type === 'point') as PointObject | undefined)
          : undefined;

        if (!yariNokta) {
          // Yarıçap noktası yoksa sabit yarıçap alanını güncelle
          return prev.map((o) => (o.id === circleId ? ({ ...o, fixedRadius: target } as MathObject) : o));
        }
        const dx = yariNokta.x - merkez.x;
        const dy = yariNokta.y - merkez.y;
        const uz = Math.hypot(dx, dy);
        // Merkezle çakışıksa varsayılan olarak sağa doğru aç
        const ux = uz < 1e-9 ? 1 : dx / uz;
        const uy = uz < 1e-9 ? 0 : dy / uz;
        const yeniX = Number((merkez.x + ux * target).toFixed(10));
        const yeniY = Number((merkez.y + uy * target).toFixed(10));
        return prev.map((o) => (o.id === yariNokta.id ? ({ ...o, x: yeniX, y: yeniY } as MathObject) : o));
      }, `Yarıçap ${formatTurkishNumber(target)} yapıldı`);
    },
    [commit]
  );

  const cancelPendingAction = useCallback(() => {
    setPendingPointIds([]);
  }, []);

  const setActiveTool = useCallback((tool: ToolMode) => {
    setActiveToolState(tool);
    setPendingPointIds([]);
  }, []);

  // -------------------------------------------------------------------------
  // Noktaya tıklanması durumu (Araç oluşturma adımları)
  // objectsOverride: Aynı olay içinde yeni oluşturulmuş noktaları da içeren
  // nesne listesi ([...objects, ...yeniNoktalar] biçiminde olmalı).
  // -------------------------------------------------------------------------
  const handlePointClick = useCallback(
    (pointId: string, objectsOverride?: MathObject[], pendingOverride?: string[]) => {
      const { activeTool: tool, objects: currentObjects } = latest.current;
      const pending = pendingOverride ?? latest.current.pendingPointIds;
      const objs = objectsOverride ?? currentObjects;
      // Henüz duruma yazılmamış (bu olayda yaratılan) nesneler
      const newlyCreated = objectsOverride ? objectsOverride.slice(currentObjects.length) : [];
      const pointOf = (id: string) => objs.find((o) => o.id === id && o.type === 'point') as PointObject | undefined;
      const commitWith = (extra: MathObject[], description: string) => {
        commit((prev) => [...prev, ...newlyCreated, ...extra], description);
      };
      const commitPendingOnly = () => {
        if (newlyCreated.length > 0) {
          const desc =
            newlyCreated.length === 1
              ? `${describeObject(newlyCreated[0])} oluşturuldu`
              : `${newlyCreated.length} nokta oluşturuldu`;
          commitWith([], desc);
        }
      };
      /**
       * n nokta isteyen araçların ortak adımı: nokta eksikse bu tıklamanın noktası bekleyenlere eklenir (bu tıklamayla
       * yaratıldıysa kaydedilir), varsa adım ipucu yazılır ve null döner; n nokta tamamlandıysa bekleyenler döner.
       */
      const noktaTopla = (n: number, adimIpucu?: (konan: number) => string): string[] | null => {
        const nextPending = [...pending, pointId];
        if (nextPending.length >= n) return nextPending;
        commitPendingOnly();
        setPendingPointIds(nextPending);
        if (adimIpucu) setHintMessage(adimIpucu(nextPending.length));
        return null;
      };

      if (tool === 'select') {
        setSelectedObjectId(pointId);
        return;
      }

      if (tool === 'delete') {
        deleteObject(pointId);
        return;
      }

      // Doğru parçası, doğru, ışın, çember: iki FARKLI nokta ister; şekil cizimNesneleri.ts'te kurulur
      if (ikiNoktaliTemelAracMi(tool)) {
        const nextPending = noktaTopla(2);
        if (!nextPending) return;

        if (nextPending[0] !== nextPending[1]) {
          const { nesne, aciklama } = ikiNoktaliSekil(tool, nextPending[0], nextPending[1], pointOf(nextPending[0]), pointOf(nextPending[1]));
          commitWith([nesne], aciklama);
        } else {
          commitPendingOnly();
        }
        setPendingPointIds([]);
        return;
      }

      // AÇIÖLÇER: ölçülen açı tuvalde kalır ve kaynak noktalarla birlikte güncellenir.
      if (tool === 'measure_angle') {
        // İlkokulda açıölçer yalnız tanıtılır, açı ölçülmez (TYMM: "Açı ölçer ile açı ölçme uygulamalarına girilmez")
        if (ilkokulKipindeMi()) {
          setPendingPointIds([]);
          setHintMessage('Açıölçeri tanı: gövdesini taşı, kolunu ve tabanını döndür. Açı ölçme ileriki sınıflarda.');
          return;
        }

        const nextPending = noktaTopla(3, (konan) =>
          konan === 1 ? 'Açı ölçümü: şimdi köşe (tepe) noktasına tıklayın' : 'Açı ölçümü: son olarak üçüncü noktaya tıklayın'
        );
        if (!nextPending) return;

        setPendingPointIds([]);
        const mp1 = pointOf(nextPending[0]);
        const mVertex = pointOf(nextPending[1]);
        const mp3 = pointOf(nextPending[2]);
        if (!mp1 || !mVertex || !mp3 || new Set(nextPending).size < 3) {
          commitPendingOnly();
          setHintMessage('Üç FARKLI nokta seçmelisiniz.');
          return;
        }

        const varOlanAci = objs.find((o) => ayniAciMi(o, mVertex.id, mp1.id, mp3.id));
        if (varOlanAci) {
          commit((prev) => [...prev, ...newlyCreated].map((o) => o.id === varOlanAci.id ? { ...o, showValue: true, visible: true } as MathObject : o), 'Açı ölçüsü gösterildi');
        } else {
          commitWith([olculenAciNesnesi(mp1, mVertex, mp3)], 'Açı ölçüsü tuvale eklendi');
        }

        setHintMessage(
          `Açı ölçümü: ${olcuMetni(aci(mp1, mVertex, mp3, calculateAngleDegrees(mp1, mVertex, mp3), { basamak: 1 }))}`
        );
        return;
      }

      // Üç tıklamalı çember araçları: üç noktadan geçen çember, yay ve daire dilimi
      // ---------------------------------------------------------------------
      // KLASİK İNŞALAR — hepsi tıklanan noktalardan yeni nokta/doğru üretir.
      // ---------------------------------------------------------------------

      /** Yeni bir yardımcı nokta üretir; etiketi sıradaki boş harftir. */
      /** Yardımcı nokta. Üretilen adlar listeye eklenir: art arda iki çağrı AYNI adı vermesin (orta dikme). */
      const yardimciAdlar: string[] = [];
      const yardimciNokta = (x: number, y: number, renk: string = NESNE_RENGI.mor): PointObject => {
        const mevcut = [...objs, ...newlyCreated]
          .filter((o): o is PointObject => o.type === 'point')
          .map((o) => o.label || '')
          .concat(yardimciAdlar);
        const [ad] = generateNextPointLabels(mevcut, 1);
        yardimciAdlar.push(ad);
        return yeniNokta(ad, Number(x.toFixed(10)), Number(y.toFixed(10)), renk);
      };
      /**
       * O konumda zaten bir nokta varsa yenisi açılmaz (alan uzmanı, 4. tur: Orta Nokta ile Orta Dikme aynı yerde
       * iki ayrı nokta üretiyor, D ve F üst üste yazılıyordu). `yeni` false ise nokta sahnede vardır, eklenmez.
       */
      const noktaYaDaYeni = (x: number, y: number, renk?: string): { nokta: PointObject; yeni: boolean } => {
        const var_ = ayniKonumdakiNokta([...objs, ...newlyCreated], x, y);
        return var_ ? { nokta: var_, yeni: false } : { nokta: yardimciNokta(x, y, renk), yeni: true };
      };

      /** Yay Ölç: aynı çemberin üzerindeki iki nokta arasındaki yay (çember bölünmez) */
      if (tool === 'measure_arc') {
        const p = pointOf(pointId);
        if (!p) return;
        if (pending.length === 0) {
          if (!circlesThroughPoint(pointId, objs, { visibleOnly: true }).length) {
            setHintMessage(`${p.label} noktası bir çemberin üzerinde değil. Yay ölçmek için çemberin üzerindeki bir noktaya tıklayın.`);
            return;
          }
          setPendingPointIds([pointId]);
          setHintMessage(`${p.label} seçildi. Şimdi aynı çemberin üzerindeki ikinci noktaya tıklayın.`);
          return;
        }
        const ilk = pointOf(pending[0]);
        if (!ilk) {
          setPendingPointIds([]);
          setHintMessage('İlk nokta artık yok; baştan başlayın.');
          return;
        }
        if (ilk.id === pointId) {
          setPendingPointIds([]);
          setHintMessage('İki FARKLI nokta seçmelisiniz.');
          return;
        }
        if (!commonCircles(ilk.id, pointId, objs, { visibleOnly: true }).length) {
          const yakin = arcNearMissHint(ilk.id, pointId, objs);
          // İlk nokta seçili kalır: öğretmen doğru ikinci noktaya tıklayabilir
          setHintMessage(
            `${ilk.label} ile ${p.label} aynı çemberin üzerinde değil. ${ilk.label} ile aynı çemberde duran bir noktaya tıklayın ya da Temizle ile baştan başlayın.${yakin ? ` ${yakin}` : ''}`
          );
          return;
        }
        setPendingPointIds([]);
        measureArcBetween(ilk.id, pointId);
        return;
      }

      /** İki nokta isteyen inşa araçları */
      if (IKI_NOKTALI_INSA_ARACLARI.includes(tool)) {
        const nextPending = noktaTopla(2);
        if (!nextPending) return;
        setPendingPointIds([]);
        const a = pointOf(nextPending[0]);
        const b = pointOf(nextPending[1]);
        if (!a || !b || nextPending[0] === nextPending[1] || calculateDistance(a, b) < 1e-9) {
          setHintMessage('İki FARKLI nokta seçmelisiniz.');
          commitPendingOnly();
          return;
        }

        if (tool === 'midpoint') {
          const m = midpoint(a, b);
          const { nokta, yeni } = noktaYaDaYeni(m.x, m.y);
          if (!yeni) {
            // Orta noktada zaten bir nokta var (ör. orta dikmenin noktası): ikinci harf açılmaz
            commit((prev) => [...prev, ...newlyCreated].map((o) => o.id === nokta.id ? { ...o, insaGosterimi: { tur: 'midpoint', pointIds: [a.id, b.id] } } as MathObject : o), 'Orta noktanın eş uzunlukları gösterildi');
            setHintMessage(nokta.label + ' zaten [' + a.label + b.label + '] parçasının orta noktası; yeni nokta eklenmedi.');
            return;
          }
          nokta.construction = { kind: 'midpoint', pointIds: [a.id, b.id] };
          nokta.isIndependent = false;
          nokta.insaGosterimi = { tur: 'midpoint', pointIds: [a.id, b.id] };
          commitWith([nokta], nokta.label + ' orta noktası oluşturuldu');
          setHintMessage(nokta.label + ', [' + a.label + b.label + '] parçasının orta noktasıdır.');
          return;
        }

        if (tool === 'perp_bisector') {
          const pb = perpendicularBisector(a, b);
          if (!pb) {
            setHintMessage('Orta dikme kurulamadı: noktalar çakışık.');
            commitPendingOnly();
            return;
          }
          // Orta noktada nokta varsa (Orta Nokta aracı) orta dikme onu kullanır: aynı yerde ikinci harf olmaz
          const orta = noktaYaDaYeni(pb[0].x, pb[0].y, NESNE_RENGI.zumrut);
          const n1 = orta.nokta;
          const n2 = yardimciNokta(pb[1].x, pb[1].y, NESNE_RENGI.zumrut);
          if (orta.yeni) { n1.construction = { kind: 'midpoint', pointIds: [a.id, b.id] }; n1.isIndependent = false; }
          n2.construction = { kind: 'direction', throughId: n1.id, linePointIds: [a.id, b.id], mode: 'perpendicular' };
          n2.isIndependent = false;
          n2.visible = false;
          const dogru = ortaDikmeNesnesi(a, b, n1.id, n2.id);
          commitWith([...(orta.yeni ? [n1] : []), n2, dogru], dogru.label + ' oluşturuldu');
          return;
        }

        if (tool === 'measure_slope') {
          // Sonuç geçici ipucu satırında kaybolmasın: tuvale kalıcı, CANLI bir etiket konur.
          // AB ile BA aynı doğrunun eğimidir: iki sırada da yeniden ölçülmez
          const zatenVar = objs.some((o) => {
            if (o.type !== 'measurement' || (o as MeasurementObject).kind !== 'slope') return false;
            const [p, q] = (o as MeasurementObject).pointIds;
            return (p === a.id && q === b.id) || (p === b.id && q === a.id);
          });
          if (zatenVar) {
            setHintMessage(a.label + b.label + ' eğimi zaten ölçülmüş.');
            commitPendingOnly();
            return;
          }
          const etiket = olcumEtiketiNesnesi('slope', adlariBirlestir(a, b) ? adlariBirlestir(a, b) + ' eğimi' : 'Eğim', [a.id, b.id], NESNE_RENGI.zumrut);
          const egim = calculateSlope(a, b);
          commitWith([etiket], etiket.label + ' ölçüldü');
          setHintMessage(
            egim === null
              ? a.label + b.label + ' dikey bir doğru: eğimi tanımsızdır.'
              : a.label + b.label + ' eğimi = ' + formatTurkishNumber(Number(egim.toFixed(4)))
          );
          return;
        }

        if (tool === 'divide_ratio') {
          // Oran kullanıcıdan sorulur; tıklanan noktalar kaybolmasın diye önce kaydedilir.
          commitPendingOnly();
          setValuePrompt({
            title: 'Oranda Böl',
            label: '[' + a.label + b.label + '] parçasını böl',
            initial: '1:1',
            placeholder: 'örn. 2:1',
            hint:
              a.label +
              ' tarafındaki pay önce yazılır. 2:1 oranı, parçayı ' +
              a.label +
              ' ucuna 2 birim, ' +
              b.label +
              ' ucuna 1 birim uzaklıkta böler.',
            onSubmit: (raw: string) => {
              const parcalar = raw.split(/[:;/]/).map((x) => x.trim().replace(',', '.'));
              if (parcalar.length !== 2) return 'Oranı m:n biçiminde yazın (örn. 2:1).';
              const m = Number(parcalar[0]);
              const n = Number(parcalar[1]);
              if (!Number.isFinite(m) || !Number.isFinite(n) || m < 0 || n < 0) {
                return 'İki tarafta da negatif olmayan birer sayı olmalı.';
              }
              const t = ratioToT(m, n);
              if (t === null) return 'Oran toplamı sıfır olamaz.';
              const nokta = yardimciNokta(
                a.x + (b.x - a.x) * t,
                a.y + (b.y - a.y) * t
              );
              commit((prev) => [...prev, nokta], nokta.label + ' noktası ' + raw + ' oranında oluşturuldu');
              setHintMessage(
                nokta.label + ', [' + a.label + b.label + '] parçasını ' + raw + ' oranında böler.'
              );
              return null;
            },
          });
          return;
        }
      }

      /** Tek nokta + uzunluk isteyen araç: verilen uzunlukta doğru parçası */
      if (tool === 'segment_length') {
        setPendingPointIds([]);
        const bas = pointOf(pointId);
        if (!bas) return;
        commitPendingOnly();
        setValuePrompt({
          title: 'Uzunluğu Verilen Doğru Parçası',
          label: `${bas.label} noktasından başlayan parçanın uzunluğu`,
          unit: 'br',
          initial: '5',
          hint: 'Parça yatay olarak sağa doğru çizilir; sonra uç noktasını sürükleyerek döndürebilirsiniz.',
          onSubmit: (raw: string) => {
            // Düz sayı da olabilir, kaydırıcı/ifade de: "5", "a", "2*a", "sqrt(8)"
            const kapsam: Record<string, number> = {};
            for (const o of latest.current.objects) {
              if (o.type === 'slider') kapsam[(o as SliderObject).variableName] = (o as SliderObject).value;
            }
            const okundu = evaluateNumericInput(raw, kapsam);
            if (!okundu.ok) return okundu.error;
            const uzunluk = okundu.value;
            if (uzunluk <= 0) return 'Uzunluk sıfırdan büyük olmalı.';
            if (uzunluk > 100) return 'Uzunluk en çok 100 br olabilir.';
            const uc = yardimciNokta(bas.x + uzunluk, bas.y, NESNE_RENGI.camgobegi);
            const seg = olculuParcaNesnesi(bas, uc);
            commit(
              (prev) => [...prev, uc, seg],
              `${seg.label} oluşturuldu (${formatTurkishNumber(uzunluk)} br)`
            );
            return null;
          },
        });
        return;
      }

      /**
       * Öteleme: seçili şekil, tıklanan iki noktanın belirlediği vektörle ötelenir. Görüntü vektörün uçlarına BAĞLIDIR
       * (TEGM, Aralık 2026: "nesneye göre"; nesneyeGoreDonusum.ts): uçlar sürüklenince görüntü de kayar. Görsel ve
       * kalem çizgisi gibi noktasız nesneler kopyalanır (oteleSekil).
       */
      if (tool === 'translate') {
        const nextPending = noktaTopla(2, () => 'Şimdi vektörün BİTİŞ noktasına tıklayın.');
        if (!nextPending) return;
        setPendingPointIds([]);
        const a = pointOf(nextPending[0]);
        const b = pointOf(nextPending[1]);
        if (!a || !b || nextPending[0] === nextPending[1]) {
          setHintMessage('Vektör için iki FARKLI nokta seçmelisiniz.');
          commitPendingOnly();
          return;
        }
        // Ötelenecek şekil: "Seç ve Taşı" ile seçili olan (nokta değil, bir ŞEKİL)
        const secili = latest.current.selectedObjectIds;
        const hedef = objs.find((o) => secili.includes(o.id) && o.type !== 'point');
        if (!hedef) {
          setHintMessage('Önce ötelenecek şekle tıklayın, sonra vektörün başlangıç ve bitiş noktalarına (ya da bir doğru parçasına) tıklayın.');
          commitPendingOnly();
          return;
        }
        if (nesneyeGoreDonusturulebilir(hedef)) {
          try {
            const sonuc = nesneyeGoreGoruntu(objs, [hedef.id], { tur: 'otele', vektorNoktalari: [a.id, b.id] });
            commit(() => sonuc.nesneler, sonuc.ileti);
            setHintMessage(`${sonuc.ileti} Vektörün uçları sürüklenince görüntü de kayar.`);
          } catch (hata) {
            setHintMessage(hata instanceof Error ? hata.message : 'Öteleme yapılamadı.');
            commitPendingOnly();
          }
          return;
        }
        const vektor = { x: b.x - a.x, y: b.y - a.y };
        const kopya = oteleSekil(hedef, vektor, [...objs, ...newlyCreated], yardimciNokta);
        if (!kopya) {
          setHintMessage('Bu şekil ötelenemiyor.');
          commitPendingOnly();
          return;
        }
        commitWith(
          kopya,
          `${describeObject(hedef)} ötelendi ${formatCoordinate(vektor)}`
        );
        setHintMessage(
          `Öteleme tamamlandı: görüntü mor renkle çizildi. Vektör = ${formatCoordinate(vektor)}`
        );
        return;
      }

      /** Üç nokta isteyen inşa araçları */
      if (UC_NOKTALI_INSA_ARACLARI.includes(tool)) {
        const nextPending = noktaTopla(3);
        if (!nextPending) return;
        setPendingPointIds([]);
        const a = pointOf(nextPending[0]);
        const b = pointOf(nextPending[1]);
        const c = pointOf(nextPending[2]);
        if (!a || !b || !c || new Set(nextPending).size < 3) {
          setHintMessage('Üç FARKLI nokta seçmelisiniz.');
          commitPendingOnly();
          return;
        }

        if (tool === 'angle_bisector') {
          // a = bir kol, b = KÖŞE, c = diğer kol
          const uc = angleBisectorPoint(a, b, c);
          if (!uc) {
            setHintMessage('Açıortay kurulamadı: kollar aynı doğru üzerinde ve ters yönlü.');
            commitPendingOnly();
            return;
          }
          const n2 = yardimciNokta(uc.x, uc.y, NESNE_RENGI.kehribar);
          n2.construction = { kind: 'bisector', pointIds: [a.id, b.id, c.id] };
          n2.isIndependent = false;
          n2.visible = false;
          const isin = aciortayNesnesi(a, b, c, n2.id);
          commitWith([n2, isin], isin.label + ' oluşturuldu');
          return;
        }

        if (tool === 'perpendicular' || tool === 'parallel') {
          // a,b doğrultuyu verir; c doğrunun geçtiği noktadır
          const ikinci =
            tool === 'perpendicular' ? perpendicularThrough(a, b, c) : parallelThrough(a, b, c);
          if (!ikinci) {
            setHintMessage('Doğrultu kurulamadı: ilk iki nokta çakışık.');
            commitPendingOnly();
            return;
          }
          const n2 = yardimciNokta(ikinci.x, ikinci.y, NESNE_RENGI.mavi);
          n2.construction = { kind: 'direction', throughId: c.id, linePointIds: [a.id, b.id], mode: tool };
          n2.isIndependent = false;
          n2.visible = false;
          const dogru = dikVeyaParalelDogruNesnesi(tool, a, b, c, n2.id);
          commitWith([n2, dogru], dogru.label + ' oluşturuldu');
          return;
        }


        if (tool === 'trig_ratios') {
          // Sıra: bir kol, AÇININ KÖŞESİ, diğer kol — açı aracıyla aynı mantık.
          // Dik üçgen şartı YOK: oranlar açıdan hesaplanır, üçgen dikse kenar
          // oranları da ayrıca gösterilir.
          const o = angleTrigRatios(a, b, c);
          if (!o) {
            setHintMessage('Oranlar hesaplanamadı: noktalar çakışık.');
            commitPendingOnly();
            return;
          }
          const etiket = olcumEtiketiNesnesi(
            'trig',
            adlariBirlestir(a, b, c) ? adlariBirlestir(a, b, c) + ' açısının oranları' : 'Trigonometrik oranlar',
            [a.id, b.id, c.id],
            NESNE_RENGI.mor
          );
          commitWith([etiket], etiket.label + ' ölçüldü');
          // İpucu, tuvaldeki etiketlerle AYNI yazım modelinden kurulur: 'm(AB̂C) ≈ 83,7°  ·  sin B̂ = …'
          // (yuvarlanan değer '≈' alır). Elle kurulan '=' hem yanlış hem de tuvalden farklıydı.
          setHintMessage(
            trigSatirlari(a, b, c, o).map((satir) => olcuMetni(satir)).join('  ·  ') +
              (o.kenarlar ? '  ·  dik üçgen: kenar oranları da gösteriliyor' : '')
          );
          return;
        }
      }

      if (tool === 'circle_3points' || tool === 'arc' || tool === 'sector') {
        const nextPending = noktaTopla(3);
        if (!nextPending) return;
        const [a, b, c] = nextPending.map(pointOf);
        // Şekil kurulamasa da bu tıklamanın yarattığı nokta kaybolmaz (diğer araçlarla aynı: commitPendingOnly)
        if (!a || !b || !c) {
          commitPendingOnly();
          setPendingPointIds([]);
          return;
        }
        // Aynı noktaya iki kez tıklanmışsa ya da yay/dilimde yön noktası merkezle çakışıyorsa şekil kurulamaz (çakışan
        // noktada yay tanımsızdır; eskiden görünmeyen bozuk bir yay oluşuyordu)
        if (new Set(nextPending).size < 3 || (tool !== 'circle_3points' && (calculateDistance(a, b) < 1e-9 || calculateDistance(a, c) < 1e-9))) {
          setHintMessage('Üç FARKLI nokta seçmelisiniz.');
          commitPendingOnly();
          setPendingPointIds([]);
          return;
        }

        if (tool === 'circle_3points') {
          const cc = calculateCircumcircle(a, b, c);
          if (!cc) {
            setHintMessage('Üç nokta aynı doğru üzerinde; çember çizilemez.');
            commitPendingOnly();
            setPendingPointIds([]);
            return;
          }
          const newCircle = ucNoktaliCemberNesnesi(a, b, c);
          commitWith([newCircle], `${newCircle.label} oluşturuldu`);
        } else if (tool === 'arc' || tool === 'sector') {
          // Üçüncü nokta yalnızca AÇIYI belirler; yarıçapı |merkez-başlangıç| verir.
          // Bu yüzden nokta yayın üzerinde durmaz ve kaymış görünür. Nokta BU TIKLAMAYLA
          // yeni oluşturulduysa onu yayın üzerine (aynı açıda, doğru yarıçapta) oturturuz.
          // Var olan bir noktaya tıklandıysa dokunmayız: başka nesneler ona bağlı olabilir.
          const yeniMi = newlyCreated.some((o) => o.id === c.id) && !c.onObjectId;
          const yayUstunde = yeniMi ? yayUstundeKonum(a, b, c) : null;
          const kaydirilmisNoktalar = yayUstunde
            ? newlyCreated.map((o) => (o.id === c.id ? ({ ...o, ...yayUstunde } as MathObject) : o))
            : newlyCreated;

          const yeniSekil: MathObject = yayVeyaDilimNesnesi(tool, a, b, c);

          commit(
            (prev) => [...prev, ...kaydirilmisNoktalar, yeniSekil],
            `${yeniSekil.label} oluşturuldu`
          );
          setPendingPointIds([]);
          return;
        }

        setPendingPointIds([]);
        return;
      }

      if (tool === 'angle') {
        const nextPending = noktaTopla(3);
        if (!nextPending) return;

        // Aynı noktaya tekrar tıklandıysa dejenere açı oluşturma
        if (new Set(nextPending).size < 3) {
          commitPendingOnly();
          setPendingPointIds([]);
          setHintMessage('Üç FARKLI nokta seçmelisiniz.');
          return;
        }

        const p1 = pointOf(nextPending[0]);
        const vertex = pointOf(nextPending[1]);
        const p3 = pointOf(nextPending[2]);
        const deg = p1 && vertex && p3 ? Math.round(calculateAngleDegrees(p1, vertex, p3)) : 0;

        // Açı ve kolları (kollar açının kimliğini taşır: açı silinince kolları da gider)
        const { kollar, aci: newAngle } = aciVeKollari(nextPending[0], nextPending[1], nextPending[2], p1, vertex, p3);

        commitWith([...kollar, newAngle], `${newAngle.label} = ${deg}° açısı oluşturuldu`);
        setPendingPointIds([]);
        return;
      }

      if (tool === 'measure_distance' || tool === 'unit_measure') {
        const isCm = tool === 'measure_distance';
        // Ortaokulda Uzunluk Ölç de br yazar: aynı kenar tuvalde cm, listede br görünmesin (alan uzmanı, 4. tur)
        const unit = isCm ? uzunlukOlcuBirimiSimdi() : 'br';

        const nextPending = noktaTopla(2);
        if (!nextPending) return;

        if (nextPending[0] !== nextPending[1]) {
          const p1 = pointOf(nextPending[0]);
          const p2 = pointOf(nextPending[1]);
          if (p1 && p2) {
            const rawDist = calculateDistance(p1, p2);
            // İlkokulda ölçü pozitif tam sayıdır (ondalık yok; yuvarlanan değer "yaklaşık" der)
            const ilkokul = ilkokulKipindeMi();
            const distStr = ilkokul ? ilkokulUzunlukMetni(rawDist, unit).replace(/ (cm|br)$/, '') : formatTurkishNumber(rawDist);
            const segLabel = adlariBirlestir(p1, p2) ? `|${adlariBirlestir(p1, p2)}|` : 'Uzunluk';

            const newSegment = olcumParcasiNesnesi(nextPending[0], nextPending[1], segLabel, unit, isCm);
            commitWith([newSegment], `${segLabel} = ${distStr} ${unit} ölçüldü`);
            // İpucu kapsülü hem etkinlikte hem serbest masada görünür ve kendiliğinden
            // temizlenir; activeSuccessMessage yalnızca etkinlik başarı kutusuna aittir.
            setHintMessage(
              ilkokul
                ? `${isCm ? 'Uzunluk' : 'Birim'} ölçümü: ${ilkokulUzunlukMetni(rawDist, unit)}`
                : `${isCm ? 'Uzunluk' : 'Birim'} ölçümü: ${olcuMetni(uzunluk(p1, p2, rawDist, { birim: unit }), {
                    olcuYazimi: 'tam',
                    aciYazimi: 'sapka',
                    // Tuvaldeki etiketle aynı sayı: tam sayı ayarı kademeye göre (ortaokulda 2 ondalık)
                    tamSayi: tamSayiOlcuSimdi(stilRef.current),
                  })}`
            );
          } else {
            commitPendingOnly();
          }
        } else {
          commitPendingOnly();
        }
        setPendingPointIds([]);
        return;
      }

      if (tool === 'measure_area' || tool === 'measure_perimeter') {
        // Çokgen köşe noktalarını topla; ilk noktaya tekrar tıklanınca kapat
        if (pending.length >= 3 && pending[0] === pointId) {
          const polyPoints = pending.map((id) => pointOf(id)).filter(Boolean) as PointObject[];
          const isArea = tool === 'measure_area';
          if (calculatePolygonArea(polyPoints) < 1e-9) {
            setHintMessage(DOGRUDAS_KOSELER_IPUCU);
            return;
          }

          // Bu çokgen ÖLÇMEK için kuruldu: silinince kullanıcının noktalarını götürmez (olcumSekli)
          const newPolygon = olcumCokgeni(pending, isArea);
          commitWith(
            [newPolygon],
            isArea
              ? `${olcuMetni(alan(polyPoints, calculatePolygonArea(polyPoints)))} hesaplandı`
              : `${olcuMetni(cevre(polyPoints, calculatePolygonPerimeter(polyPoints)))} hesaplandı`
          );
          setPendingPointIds([]);
        } else if (pending.includes(pointId)) {
          setHintMessage(bekleyenKoseIpucu(pending, pointId));
        } else {
          commitPendingOnly();
          setPendingPointIds([...pending, pointId]);
        }
        return;
      }

      if (tool === 'polygon') {
        // İlk noktaya tekrar tıklandıysa çokgeni kapat (köşeler aynı doğru üzerindeyse kapanmaz: alanı sıfır)
        if (pending.length >= 3 && pending[0] === pointId) {
          const koseler = pending.map(pointOf).filter(Boolean) as PointObject[];
          if (calculatePolygonArea(koseler) < 1e-9) {
            setHintMessage(DOGRUDAS_KOSELER_IPUCU);
            return;
          }
          const newPolygon = cokgenNesnesi(pending, pending.map((id) => pointOf(id)?.label));
          commitWith([newPolygon], `${newPolygon.label} oluşturuldu`);
          setPendingPointIds([]);
        } else if (pending.includes(pointId)) {
          setHintMessage(bekleyenKoseIpucu(pending, pointId));
        } else {
          // İlkokulda çokgen en çok sekizgen: 9. köşe konmaz, ilk köşeye dokunarak kapatılır
          if (ilkokulCokgenSiniriDoldu(pending.length)) {
            setHintMessage(ILKOKUL_COKGEN_SINIRI_IPUCU);
            return;
          }
          commitPendingOnly();
          setPendingPointIds([...pending, pointId]);
        }
        return;
      }

      // Diğer araçlarda yeni nokta oluşturulduysa yine de kaydet
      commitPendingOnly();
    },
    [commit, deleteObject, setSelectedObjectId, measureArcBetween]
  );

  // -------------------------------------------------------------------------
  // Tuval boşluğuna tıklandığında
  // -------------------------------------------------------------------------
  /**
   * Yeni bir nokta konulurken, imleç bir nesnenin KENARINA yeterince yakınsa
   * noktayı tam o kenarın üzerine oturtur ("nesne üzerinde nokta").
   *
   * Kenarı bölmek, alanı parçalamak ya da kesişimi işaretlemek için nokta tam
   * çizginin üzerinde olmalıdır; göz kararı konan nokta birkaç piksel kayar ve
   * sonraki hesaplar (alan bölme, açı) yanlış çıkar.
   *
   * Eşik EKRAN pikseli cinsindendir; yakınlaştırmadan bağımsız davranır.
   */
  const kenaraYapistir = (world: Point2D): { nokta: Point2D; hostId: string | null } => {
    const { objects: objs, viewport: vp } = latest.current;
    const esikDunya = 12 / (vp.zoom || 1);
    const nk = (id: string) => objs.find((o) => o.id === id && o.type === 'point') as PointObject | undefined;

    let enIyi: { nokta: Point2D; uzaklik: number; hostId: string } | null = null;
    let suAnkiHost = '';
    const dene = (nokta: Point2D | null | undefined) => {
      if (!nokta) return;
      const u = calculateDistance(world, nokta);
      if (u <= esikDunya && (!enIyi || u < enIyi.uzaklik)) {
        enIyi = { nokta, uzaklik: u, hostId: suAnkiHost };
      }
    };

    for (const o of objs) {
      if (o.visible === false) continue;
      suAnkiHost = o.id;
      if (o.type === 'segment') {
        const a = nk(o.startPointId);
        const b = nk(o.endPointId);
        if (a && b) dene(distanceToSegment(world, a, b).projection);
      } else if (o.type === 'line' || o.type === 'ray') {
        const a = o.type === 'line' ? nk(o.point1Id) : nk(o.startPointId);
        const b = o.type === 'line' ? nk(o.point2Id) : nk(o.throughPointId);
        if (a && b) {
          // Sonsuz doğruda uçlarla sınırlamamak için yönü uzatarak izdüşüm alırız
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const uz2 = dx * dx + dy * dy;
          if (uz2 > 1e-18) {
            const t = ((world.x - a.x) * dx + (world.y - a.y) * dy) / uz2;
            dene({ x: a.x + dx * t, y: a.y + dy * t });
          }
        }
      } else if (o.type === 'circle') {
        const c = o as CircleObject;
        const merkez = nk(c.centerPointId);
        if (merkez) {
          const yari = c.radiusPointId ? nk(c.radiusPointId) : undefined;
          const r = c.fixedRadius ?? (yari ? calculateDistance(merkez, yari) : 0);
          if (r > 0) dene(closestPointOnCircle(merkez, r, world));
        }
      } else if (o.type === 'ellipse') {
        const e = o as EllipseObject;
        const merkez = nk(e.centerPointId);
        if (merkez) dene(closestPointOnEllipse(merkez, e.radiusX, e.radiusY, world));
      } else if (o.type === 'arc' || o.type === 'sector') {
        const merkez = nk(o.centerPointId);
        const bas = nk(o.startPointId);
        if (merkez && bas) {
          const r = calculateDistance(merkez, bas);
          if (r > 0) dene(closestPointOnCircle(merkez, r, world));
        }
      } else if (o.type === 'polygon') {
        const kose = o.pointIds.map(nk).filter(Boolean) as PointObject[];
        if (kose.length >= 3) {
          const r = closestPointOnPolygonEdge(kose, world);
          if (r) dene(r.point);
        }
      } else if (o.type === 'function') {
        // Fonksiyon grafiği üzerinde nokta (TEGM: "fonksiyon üzerinde hareketli nokta"): sürüklenince grafikte kayar
        const sekil = hostBicimi(o, objs);
        if (sekil?.kind === 'function') dene(closestPointOnFunction(sekil.f, world, sekil.alt, sekil.ust, esikDunya * 3));
      }
    }

    if (!enIyi) return { nokta: world, hostId: null };
    const y = enIyi as { nokta: Point2D; uzaklik: number; hostId: string };
    return {
      nokta: { x: Number(y.nokta.x.toFixed(4)), y: Number(y.nokta.y.toFixed(4)) },
      hostId: y.hostId,
    };
  };

  const handleCanvasClick = useCallback(
    (rawWorldPos: Point2D) => {
      const {
        activeTool: tool,
        objects: currentObjects,
        viewport: vp,
        selectedObjectIds: selIds,
      } = latest.current;
      const currentSelectedId = selIds[0] || null;

      // -------------------------------------------------------------------
      // ETKİLEŞİM BİLEŞENLERİ: işaret kutusu, düğme, girdi kutusu
      // Hepsi tıklanan yere yerleşir ve O AN SEÇİLİ nesnelere bağlanır.
      // -------------------------------------------------------------------
      if (tool === 'checkbox' || tool === 'button' || tool === 'input_box') {
        const hedefler = selIds.filter((id) => currentObjects.some((o) => o.id === id));
        const konum = etkilesimKonumu(rawWorldPos);

        if (tool === 'input_box') {
          // Girdi kutusu TEK bir kaydırıcıya veya fonksiyona bağlanır
          const hedef = currentObjects.find(
            (o) => hedefler.includes(o.id) && (o.type === 'slider' || o.type === 'function')
          );
          if (!hedef) {
            setHintMessage(
              'Önce bir SÜRGÜ veya FONKSİYON seçin ("Seç ve Taşı" ile), sonra girdi kutusunun yerine tıklayın.'
            );
            return;
          }
          const kutu = girdiKutusuNesnesi(konum, hedef);
          commit((prev) => [...prev, kutu], 'Girdi kutusu eklendi');
          setHintMessage(
            `Girdi kutusu ${describeObject(hedef)} nesnesine bağlandı. Değeri yazıp Enter'a basın.`
          );
          return;
        }

        if (hedefler.length === 0) {
          setHintMessage(
            tool === 'checkbox'
              ? 'Önce gösterip gizlemek istediğiniz nesneleri seçin ("Seç ve Taşı" + Shift), sonra kutunun yerine tıklayın.'
              : 'Önce düğmenin etkileyeceği nesneleri veya sürgüleri seçin, sonra düğmenin yerine tıklayın.'
          );
          return;
        }

        if (tool === 'checkbox') {
          const kutu = isaretKutusuNesnesi(konum, hedefler);
          commit((prev) => [...prev, kutu], 'İşaret kutusu eklendi');
          setHintMessage(
            `İşaret kutusu ${hedefler.length} nesneye bağlandı. Kutuyu kapatınca nesneler gizlenir, silinmez.`
          );
          return;
        }

        // Düğme: seçimde kaydırıcı varsa canlandırma, yoksa göster/gizle
        const kaydiricilar = hedefler.filter((id) =>
          currentObjects.some((o) => o.id === id && o.type === 'slider')
        );
        const dugme = dugmeNesnesi(konum, hedefler, kaydiricilar);
        commit((prev) => [...prev, dugme], 'Düğme eklendi');
        setHintMessage(
          kaydiricilar.length > 0
            ? `Düğme ${kaydiricilar.length} sürgünün canlandırmasını başlatıp durduracak.`
            : `Düğme ${hedefler.length} nesneyi gösterip gizleyecek.`
        );
        return;
      }

      // Yay Ölç yalnızca var olan noktalarla çalışır: boş tuvale tıklama nokta üretmez, yol gösterir
      if (tool === 'measure_arc') {
        setHintMessage(
          latest.current.pendingPointIds.length
            ? 'İkinci noktaya tıklayın: ilk noktayla aynı çemberin üzerinde olmalı.'
            : 'Yay ölçmek için çemberin üzerindeki bir noktaya tıklayın.'
        );
        return;
      }

      // Ölçme aletleri (cetvel, gönye, açıölçer, alan modeli), kalem, görsel, metin ve kaydırma:
      // tuval tıklaması burada nesne üretmez (metin notu Canvas'taki diyalogla eklenir).
      if (olcmeAraciMi(tool) || tool === 'pan' || tool === 'pen' || tool === 'image' || tool === 'text') {
        return;
      }

      // Önce NESNE KENARINA yapıştırmayı dene: kenarın üzerine nokta koymak,
      // ızgaraya oturtmaktan daha belirleyicidir (kesişim, alan bölme, açı hep buna dayanır).
      const yapisma = kenaraYapistir(rawWorldPos);
      const kenaraYapisti = yapisma.hostId !== null;
      const worldPos = kenaraYapisti ? yapisma.nokta : snapToVisibleGrid(rawWorldPos, vp);
      const existingLabels = (currentObjects.filter((o) => o.type === 'point') as PointObject[]).map((p) => p.label);

      /**
       * Tıklanan yerde yeni nokta. Nokta bir nesnenin KENARINA oturduysa oraya BAĞLI kalır: sürüklendiğinde nesneden
       * kopmaz, yalnızca üzerinde kayar; nesne taşınınca onunla gelir, silinince o da silinir. Kural nokta koyan bütün
       * araçlarda aynıdır (Nokta, Doğru Parçası, Çember, inşa ve ölçme araçları).
       */
      const tiklananNokta = (label: string, color?: string): PointObject => {
        const nokta = yeniNokta(label, worldPos.x, worldPos.y, color);
        if (yapisma.hostId) nokta.onObjectId = yapisma.hostId;
        return nokta;
      };

      // 1. NOKTA ARACI
      if (tool === 'point') {
        const label = generateNextPointLabel(existingLabels);
        const newPoint = tiklananNokta(label);
        const hedef = yapisma.hostId
          ? currentObjects.find((o) => o.id === yapisma.hostId)
          : undefined;
        addObject(
          newPoint,
          hedef
            ? `${label} noktası ${hedef.label} üzerine eklendi`
            : `${label} noktası oluşturuldu`
        );
        return;
      }

      // 2. KARE: tıklanan nokta sol alt köşedir, kenar uzunluğu sorulur (alan uzmanı, 4. tur: "ilk tıklama merkezli
      // sabit 4×4'lük kare çiziyor, öğrenci kenar uzunluğunu belirleyemiyor"). Sürükleyerek çizim değişmedi.
      // Aracın genel davranışıdır (kademeye özel içerik değil): her kademede aynı.
      if (tool === 'square') {
        const kose = { x: worldPos.x, y: worldPos.y };
        setValuePrompt({
          title: 'Kare',
          label: 'Kenar uzunluğu',
          unit: 'br',
          initial: '4',
          placeholder: 'örn. 3',
          hint: 'Tıkladığınız nokta karenin sol alt köşesi olur; kare sağa ve yukarı çizilir. Köşeden sürükleyerek de çizebilirsiniz.',
          onSubmit: (raw: string) => {
            const kapsam: Record<string, number> = {};
            for (const o of latest.current.objects) {
              if (o.type === 'slider') kapsam[(o as SliderObject).variableName] = (o as SliderObject).value;
            }
            const okundu = evaluateNumericInput(raw, kapsam);
            if (!okundu.ok) return okundu.error;
            const kenar = okundu.value;
            if (!(kenar > 0)) return 'Kenar uzunluğu sıfırdan büyük olmalı.';
            if (kenar > 100) return 'Kenar uzunluğu en çok 100 br olabilir.';
            const adlar = generateNextPointLabels(
              latest.current.objects.filter((o) => o.type === 'point').map((o) => o.label || ''),
              4
            );
            addObjects(koseliCokgen(kareKoseleri(kose, kenar), adlar, NESNE_RENGI.mavi, KARE_GORUNUMU), `Kare oluşturuldu (a = ${formatTurkishNumber(kenar)} br)`);
            return null;
          },
        });
        return;
      }

      // 3. DİKDÖRTGEN ARACI (tıklama ile standart boyut)
      if (tool === 'rectangle') {
        const w = 6;
        const h = 4;
        const x1 = worldPos.x - w / 2;
        const y1 = worldPos.y - h / 2;
        const x2 = x1 + w;
        const y2 = y1 + h;
        const labels = generateNextPointLabels(existingLabels, 4);

        addObjects(
          koseliCokgen(dikdortgenKoseleri(x1, y1, x2, y2), labels, NESNE_RENGI.mavi, DIKDORTGEN_GORUNUMU),
          `Dikdörtgen oluşturuldu (${formatTurkishNumber(w)} x ${formatTurkishNumber(h)} br)`
        );
        return;
      }

      // ELİPS (tıklama ile standart boyut): dikdörtgenin 6 × 4'lük kutusuna içten teğet, merkez tıklanan yer
      if (tool === 'ellipse') {
        const [merkezAdi] = generateNextPointLabels(existingLabels, 1);
        addObjects(elipsNesneleri(worldPos, 3, 2, merkezAdi), 'Elips oluşturuldu (a = 3 br, b = 2 br)');
        return;
      }

      // 4. DÜZGÜN ÇOKGEN (KULLANICI KENAR SAYISI GİRİŞİ DİYALOĞU)
      if (tool === 'regular_polygon') {
        openRegularPolygonDialog(worldPos);
        return;
      }

      // Merkez + sayısal yarıçap: tıklanan yer merkez olur, yarıçap pencereden alınır
      if (tool === 'circle_radius') {
        openCircleRadiusDialog(worldPos);
        return;
      }

      // 5. KESİR MODELİ: pay, payda ve model kesir çubuğundan (KesirAraciCubugu) gelir. Eskiden hep 1/1 daire
      // konuyordu (alan uzmanı, 3. sınıf: "sadece 1/1 kesri daire şeklinde yapılabilmektedir").
      if (tool === 'fraction') {
        const kesir = kesirAyariniSinirla(kesirAyariniOku(), ilkokulKipindeMi());
        const fractionObj = kesirModeliNesnesi(worldPos, kesir);
        addObject(fractionObj, `${kesir.pay}/${kesir.payda} kesir modeli eklendi`);
        setSelectedObjectId(fractionObj.id);
        return;
      }

      // 6. UZUNLUK VE BİRİM ÖLÇÜMÜ (boş tuvale tıklayınca nokta oluşturarak ölç)
      if (tool === 'measure_distance' || tool === 'unit_measure') {
        const isCm = tool === 'measure_distance';
        const label = generateNextPointLabel(existingLabels);
        const newPt = tiklananNokta(label, isCm ? NESNE_RENGI.camgobegi : NESNE_RENGI.zumrut);
        handlePointClick(newPt.id, [...currentObjects, newPt]);
        return;
      }

      // 7. DÖNDÜRME (ROTATE): Dönüş, şekil üzerindeki tutamaç ve hazır derece
      // düğmeleriyle yapılır; boş tuval tıklaması yalnızca yönlendirme verir.
      if (tool === 'rotate') {
        const hasShape = currentObjects.some((o) => o.id === currentSelectedId && DONDURULEBILIR_TURLER.includes(o.type));
        setHintMessage(
          hasShape
            ? ilkokulKipindeMi()
              // İlkokulda derece yok: çeyrek / yarım / tam dönüş (uzman 4. tur [179])
              ? 'Döndürmek için şeklin altındaki çeyrek, yarım ya da tam dönüş düğmelerine dokun'
              : 'Döndürmek için şeklin üzerindeki döndürme tutamacını sürükleyin veya hazır derece düğmelerine tıklayın'
            : 'Önce bir şekil seçin'
        );
        return;
      }

      // 8. YANSITMA / SİMETRİ: Simetri ekseni eksen düğmeleriyle veya tuvaldeki bir
      // doğruya tıklanarak seçilir; boş tuval tıklaması yansıma üretmez.
      if (tool === 'reflect' || tool === 'symmetry') {
        const hasShape = currentObjects.some((o) => o.id === currentSelectedId && nesneyeGoreDonusturulebilir(o));
        setHintMessage(
          hasShape
            ? 'Simetri ekseni için yukarıdaki eksen düğmelerine veya tuvaldeki bir doğruya tıklayın'
            : 'Önce bir şekil seçin'
        );
        return;
      }

      // 9. DOĞRU PARÇASI, DOĞRU, IŞIN, ÇEMBER, AÇI, ÇOKGEN ve klasik inşa araçları: yeni nokta oluştur ve adıma ekle
      // (Nokta aracı 1. adımda kendi dalında biter)
      if (NOKTA_URETEN_ARACLAR.includes(tool)) {
        const label = generateNextPointLabel(existingLabels);
        const newPoint = tiklananNokta(label);
        handlePointClick(newPoint.id, [...currentObjects, newPoint]);
        return;
      }

      if (tool === 'select') {
        setSelectedObjectIds([]);
      }
    },
    [addObject, addObjects, handlePointClick, openRegularPolygonDialog, openCircleRadiusDialog, setSelectedObjectId]
  );

  const documentRef = useRef({ viewport, styleSettings, layoutMode, sceneBridge, studioDimension, objectClipboard, solidClipboard });
  documentRef.current = { viewport, styleSettings, layoutMode, sceneBridge, studioDimension, objectClipboard, solidClipboard };

  const getProject = useCallback((): ProjectFile => {
    const current = documentRef.current;
    return { version: '2.0', objects: latest.current.objects, solids: current.sceneBridge?.solids ?? [], viewport: current.viewport,
      styleSettings: current.styleSettings, layoutMode: current.layoutMode, camera3D: current.sceneBridge?.camera };
  }, []);

  const applyProjectMetadata = useCallback((project: ProjectFile) => {
    sayfasizGorunumRef.current = null;
    kapananSayfaRef.current = null;
    setViewport(prev => ({ ...DEFAULT_VIEWPORT, ...project.viewport, width: prev.width, height: prev.height }));
    setStyleSettings({ ...DEFAULT_STYLE_SETTINGS, ...(project.styleSettings ?? {}) });
    setLayoutMode(project.layoutMode ?? (project.solids.length ? '3d_only' : '2d_only'));
    documentRef.current.sceneBridge?.restore(project.solids, project.camera3D);
    setSelectedObjectIds([]); setPendingPointIds([]); setActiveToolState('select');
  }, []);

  const loadProject = useCallback((input: ProjectFile) => {
    const after = parseProjectFile(input);
    // Bağlantıları da canlı belgeye dokunmadan çöz; geçersiz inşa kısmi yükleme yapmasın.
    after.objects = resolveUpdater(after.objects, after.objects);
    const before = getProject();
    dispatch({ type: 'project', before, after });
    applyProjectMetadata(after);
    // 3B görünüm ayarları (seçim kipi, köşe/ayrıt/yüz gösterimi) projeye ait değil, önceki sahneden kalmasın
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(PROJE_YUKLENDI_OLAYI));
  }, [getProject, applyProjectMetadata]);

  const copySelection = useCallback(() => {
    const current = documentRef.current;
    if (current.studioDimension === '3D' && current.sceneBridge) {
      const scene = current.sceneBridge;
      if (!scene.selectedIds.length) return;
      setSolidClipboard(structuredClone(scene.solids.filter(o => scene.selectedIds.includes(o.id))));
      setObjectClipboard(null);
    } else if (latest.current.selectedObjectIds.length) {
      setObjectClipboard(copyObjects(latest.current.objects, latest.current.selectedObjectIds));
      setSolidClipboard(null);
    }
  }, []);

  // Hangi görünümde olunursa olsun seçili 2B nesneler VE seçili 3B cisimler birlikte silinir
  // (3B'de seçilen 2B nesne 3B'de, 2B'de seçilen cisim 2B'de silinebilir).
  const deleteSelection = useCallback(() => {
    const scene = documentRef.current.sceneBridge;
    const nesneler = latest.current.selectedObjectIds;
    if (scene && scene.selectedIds.length > 0) {
      const silinecek = new Set(scene.selectedIds);
      scene.setSolids(scene.solids.filter(o => !silinecek.has(o.id))); scene.select([]);
    }
    if (nesneler.length > 0) {
      deleteObjects(nesneler, nesneler.length === 1 ? undefined : `${nesneler.length} seçili nesne silindi`);
      setSelectedObjectIds([]);
    }
  }, [deleteObjects]);

  const cutSelection = useCallback(() => { copySelection(); deleteSelection(); }, [copySelection, deleteSelection]);

  const pasteSelection = useCallback((location?: Point2D) => {
    const current = documentRef.current;
    if (current.studioDimension === '3D' && current.sceneBridge && current.solidClipboard?.length) {
      const scene = current.sceneBridge;
      const pasted = structuredClone(current.solidClipboard).map(o => ({ ...o, id: createId('solid'), name: `${o.name} kopyası`, position: { ...o.position, x: o.position.x + 1, z: o.position.z + 1 } }));
      scene.setSolids([...scene.solids, ...pasted]); scene.select(pasted.map(o => o.id));
    } else if (current.studioDimension === '2D' && current.objectClipboard?.objects.length) {
      const v = current.viewport;
      const target = location ?? { x: -v.panX / v.zoom + 1, y: v.panY / v.zoom + 1 };
      const pasted = pasteObjects(current.objectClipboard, latest.current.objects, target);
      addObjects(pasted.objects, 'Nesneler yapıştırıldı');
      setActiveToolState('select'); setSelectedObjectIds(pasted.selectedIds);
    }
  }, [addObjects]);

  const selectAll = useCallback(() => {
    const current = documentRef.current;
    if (current.studioDimension === '3D' && current.sceneBridge) current.sceneBridge.select(current.sceneBridge.solids.map(o => o.id));
    else { setActiveToolState('select'); setSelectedObjectIds(latest.current.objects.map(o => o.id)); }
  }, []);

  // Proje açma, 2B nesneleri ve 3B/görünüm anlık görüntüsünü birlikte geri alır.
  const undo = useCallback(() => {
    const current = docRef.current;
    const change = current.history[current.historyIndex]?.projectChange;
    if (current.historyIndex > 0 && change) applyProjectMetadata(change.before);
    dispatch({ type: 'undo' });
    setSelectedObjectIds([]);
    setPendingPointIds([]);
  }, [applyProjectMetadata]);

  // Yinele
  const redo = useCallback(() => {
    const current = docRef.current;
    const change = current.history[current.historyIndex + 1]?.projectChange;
    if (change) applyProjectMetadata(change.after);
    dispatch({ type: 'redo' });
    setSelectedObjectIds([]);
    setPendingPointIds([]);
  }, [applyProjectMetadata]);

  // 2B ve 3B geçmişleri ayrıdır; hangi görünümde olunursa olsun ZAMANCA en son adım geri alınır
  // (3B'de taşınan/silinen 2B nesne 3B'de, 2B'de silinen cisim 2B'de geri gelir). Bkz. math/ortakGecmis.
  const undoWorkspace = useCallback(() => {
    const scene = documentRef.current.sceneBridge;
    const d = docRef.current;
    const hedef = ortakGeriAlmaHedefi(
      d.historyIndex > 0 ? d.history[d.historyIndex]?.timestamp ?? 0 : undefined,
      scene?.canUndo ? scene.undoTime ?? 0 : undefined
    );
    if (hedef.includes('3b')) scene?.undo();
    if (hedef.includes('2b')) undo();
  }, [undo]);
  const redoWorkspace = useCallback(() => {
    const scene = documentRef.current.sceneBridge;
    const d = docRef.current;
    const hedef = ortakYinelemeHedefi(
      d.historyIndex < d.history.length - 1 ? d.history[d.historyIndex + 1]?.timestamp ?? 0 : undefined,
      scene?.canRedo ? scene.redoTime ?? 0 : undefined
    );
    if (hedef.includes('3b')) scene?.redo();
    if (hedef.includes('2b')) redo();
  }, [redo]);

  // Etkinliği Yeniden Başlat
  const restartCurrentActivity = useCallback(() => {
    if (!selectedActivity) return;
    const initial = JSON.parse(JSON.stringify(selectedActivity.initialObjects)) as MathObject[];
    commit(initial, 'Etkinlik sıfırlandı');
    setSelectedObjectIds([]);
    setPendingPointIds([]);
    setActivityCompleted(false);
    setActiveSuccessMessage(null);
  }, [commit, selectedActivity]);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;
  const canPaste = studioDimension === '3D' ? !!solidClipboard?.length : !!objectClipboard?.objects.length;
  const canUndoWorkspace = canUndo || !!sceneBridge?.canUndo;
  const canRedoWorkspace = canRedo || !!sceneBridge?.canRedo;

  const value = useMemo<WorkspaceContextType>(
    () => ({
      objectClipboard, setObjectClipboard, sceneBridge, setSceneBridge, getProject, loadProject, belgeCizimi, setBelgeCizimi,
      copySelection, cutSelection, pasteSelection, deleteSelection, selectAll, canPaste,
      undoWorkspace, redoWorkspace, canUndoWorkspace, canRedoWorkspace,
      constraintError: doc.constraintError ?? null,
      objects: gorunenNesneler,
      kaynakNesneler: objects,
      selectedObjectId,
      selectedObjectIds,
      activeTool,
      viewport,
      styleSettings,
      setStyleSettings,
      pendingPointIds,
      history,
      historyIndex,
      canUndo,
      canRedo,
      activityCompleted,
      activeSuccessMessage,
      hintMessage,
      setObjects,
      studioDimension,
      setStudioDimension,
      isConfirmClearOpen,
      confirmClearTargetDim,
      setIsConfirmClearOpen,
      requestClearAll,
      isRegularPolygonDialogOpen,
      regularPolygonPos,
      setIsRegularPolygonDialogOpen,
      openRegularPolygonDialog,
      valuePrompt,
      setValuePrompt,
      isCircleRadiusDialogOpen,
      circleRadiusPos,
      setIsCircleRadiusDialogOpen,
      openCircleRadiusDialog,
      layoutMode,
      setLayoutMode,
      isFunctionDialogOpen,
      setIsFunctionDialogOpen,
      isSliderDialogOpen,
      setIsSliderDialogOpen,
      sliderSettingsId,
      setSliderSettingsId,
      isAddObjectDialogOpen,
      setIsAddObjectDialogOpen,
      activateTool,
      setActiveTool,
      setSelectedObjectId,
      setSelectedObjectIds,
      setViewport,
      setHintMessage,
      commit,
      addObject,
      addObjects,
      updateObject,
      deleteObject,
      deleteObjects,
      moveObject,
      moveObjects,
      moveObjectsZ,
      clearWorkspace,
      resetViewport,
      sayfaGorunumunuAc,
      sayfaGorunumunuKapat,
      handlePointClick,
      handleCanvasClick,
      handlePointDrag,
      handleSliderChange,
      setSliderValues,
      addFunction,
      updateFunction,
      addCurve,
      addSlider,
      assignSliderValue,
      undo,
      redo,
      recordHistory,
      cancelPendingAction,
      restartCurrentActivity,
      measureLength,
      setLengthMeasurement,
      measureArea,
      measurePerimeter,
      measureAngleAtPoint,
      measureArcAngle,
      toggleCheckbox,
      runButton,
      applyInputBox,
      splitSegmentAtPoint,
      splitCircleAtPoints,
      splitArcAtPoint,
      splitPolygon,
      connectPoints,
      disconnectPoints,
      mergePoints,
      mergeCoincidentPoints,
      fitPolynomialToPoints,
      togglePolygonEdgeLabel,
      setAllPolygonEdgeLabels,
      hideMeasurement,
      setLabelOffset,
      measureArcLength,
      measureArcBetween,
      toggleAngleReflex,
      setSegmentLength,
      setAngleDegrees,
      bindAngleToSlider,
      unbindAngleFromSlider,
      setCircleRadius,
    }),
    [
      objectClipboard, sceneBridge, getProject, loadProject, belgeCizimi, copySelection, cutSelection, pasteSelection, deleteSelection, selectAll, canPaste,
      undoWorkspace, redoWorkspace, canUndoWorkspace, canRedoWorkspace,
      doc.constraintError,
      objects, gorunenNesneler,
      selectedObjectId,
      selectedObjectIds,
      activeTool,
      viewport,
      styleSettings,
      setStyleSettings,
      pendingPointIds,
      history,
      historyIndex,
      canUndo,
      canRedo,
      activityCompleted,
      activeSuccessMessage,
      hintMessage,
      setObjects,
      studioDimension,
      isConfirmClearOpen,
      confirmClearTargetDim,
      requestClearAll,
      isRegularPolygonDialogOpen,
      regularPolygonPos,
      openRegularPolygonDialog,
      valuePrompt,
      setValuePrompt,
      isCircleRadiusDialogOpen,
      circleRadiusPos,
      setIsCircleRadiusDialogOpen,
      openCircleRadiusDialog,
      layoutMode,
      setLayoutMode,
      isFunctionDialogOpen,
      setIsFunctionDialogOpen,
      isSliderDialogOpen,
      setIsSliderDialogOpen,
      sliderSettingsId,
      setSliderSettingsId,
      isAddObjectDialogOpen,
      setIsAddObjectDialogOpen,
      activateTool,
      setActiveTool,
      setSelectedObjectId,
      setHintMessage,
      commit,
      addObject,
      addObjects,
      updateObject,
      deleteObject,
      deleteObjects,
      moveObject,
      moveObjects,
      moveObjectsZ,
      clearWorkspace,
      resetViewport,
      sayfaGorunumunuAc,
      sayfaGorunumunuKapat,
      handlePointClick,
      handleCanvasClick,
      handlePointDrag,
      handleSliderChange,
      setSliderValues,
      addFunction,
      updateFunction,
      addCurve,
      addSlider,
      undo,
      redo,
      recordHistory,
      cancelPendingAction,
      restartCurrentActivity,
      measureLength,
      setLengthMeasurement,
      measureArea,
      measurePerimeter,
      measureAngleAtPoint,
      measureArcAngle,
      toggleCheckbox,
      runButton,
      applyInputBox,
      splitSegmentAtPoint,
      splitCircleAtPoints,
      splitArcAtPoint,
      splitPolygon,
      connectPoints,
      disconnectPoints,
      mergePoints,
      mergeCoincidentPoints,
      fitPolynomialToPoints,
      togglePolygonEdgeLabel,
      setAllPolygonEdgeLabels,
      hideMeasurement,
      setLabelOffset,
      measureArcLength,
      measureArcBetween,
      toggleAngleReflex,
      setSegmentLength,
      setAngleDegrees,
      bindAngleToSlider,
      unbindAngleFromSlider,
      setCircleRadius,
    ]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace, WorkspaceProvider içinde kullanılmalıdır.');
  }
  return context;
}
