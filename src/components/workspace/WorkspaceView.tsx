'use client';

import { PROJE_YUKLENDI_OLAYI } from '@/state/WorkspaceContext';
import React, { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { ToolMode } from '@/types/workspace';
import { isAnyModalOpen } from '@/components/ui/modalState';
import { workspaceOwnsKeyboard, toolForShortcut } from './toolShortcuts';
import { ARAC_SECILDI_OLAYI } from './olcmeAraclari';
import { Toolbar, type SolSekme } from './Toolbar';
import { aracSecilebilirMi, kapaliAracBildirimi } from './kademeDuzeyleri';
import { arac3BGorunurMu } from './kademeDuzeyleri3B';
import { CISIM_ADLARI } from './treeToolDefinitions3D';
import { aracAdi } from './toolDefinitions';
import { eskiDuzeniCevir } from './gorunumDuzenleri';
import { useAracCubuguKonumu } from './aracCubuguKonumu';
import { useKademeDuzeyi } from '@/hooks/useKademeDuzeyi';
import { useCurriculum } from '@/state/CurriculumContext';
import { useOturum } from '@/state/OturumContext';
import { oturumKaydiniOku, oturumKaydiniYaz, oturumKayitAnahtari } from '@/state/oturumDeposu';
import type { LevelId } from '@/types/curriculum';
import { CommandAssistant } from './CommandAssistant';
import { AracYardimi } from './yardim/AracYardimi';
import { KesfetPaneli } from './yardim/KesfetPaneli';
import { KesirAraciCubugu } from './KesirAraciCubugu';
import { useIlkokulAtolyesi } from './useIlkokulAtolyesi';
import { Canvas } from './Canvas';
import { ActivityPanel } from './ActivityPanel';
import { FunctionDialog } from './FunctionDialog';
import { SliderDialog } from './SliderDialog';
import { SliderSettingsDialog } from './SliderSettingsDialog';
import { SurguPaneli3B } from './SurguPaneli3B';
import { RegularPolygonDialog } from './RegularPolygonDialog';
import { CircleRadiusDialog } from './CircleRadiusDialog';
import { ValuePromptDialog } from './ValuePromptDialog';
import { AddObjectModal } from './AddObjectModal';
import { ConfirmClearModal } from './ConfirmClearModal';

// 3D Bileşenleri
import { Toolbar3D } from './Toolbar3D';
import { Canvas3D } from './Canvas3D';
import { AlgebraView } from './AlgebraView';
import { Solid3DObject, Solid3DType, Tool3DMode, Camera3D, Point3D } from '@/types/workspace3d';
import {
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  LayoutGrid,
  Columns2,
  Rows2,
  Maximize2,
  Sliders,
  RotateCcw,
  Eye,
  PenTool,
  Palette,
  ChevronLeft,
  ChevronRight,
  Settings,
  Grid,
  Contrast,
  Check,
  Lightbulb,
} from 'lucide-react';
import { CubukMetni, KayanCubuk } from './KayanCubuk';
import { useWorkspace } from '@/state/WorkspaceContext';
import { syncUserFunctions } from '@/math/functionNames';
import { createId } from '@/state/ids';
import { validateProjectSolids } from '@/math/projectFile';
import { cisimdenSurguye, cisimleriTuret } from '@/math/cisimBaglari';
import type { MathObject } from '@/types/math';
import { VARSAYILAN_KAMERA_3B, bosKonumBul, cisimOlculeriniBirlestir } from './cisimYerlesimi';
import { CISIM_RENKLERI } from './cisimRenkleri';

const SCENE_STORAGE_KEY = 'matematik_3d_sahne_v1';
const HISTORY_LIMIT = 80;
const COALESCE_MS = 700;

export type LayoutMode = 'default' | 'algebra_only' | 'algebra_2d' | '2d_3d' | 'three_col' | 'algebra_3d' | '2d_only' | '3d_only';

/** Açılış kamerası (Görünümü Sıfırla da buna döner: cisimYerlesimi.kamerayiSifirla) */
const DEFAULT_CAMERA_3D: Camera3D = VARSAYILAN_KAMERA_3B;

const SOLID_COLORS = CISIM_RENKLERI.map((renk) => renk.hex);

/* ------------------------- 3D sahne geçmişi (undo/redo) ------------------------- */

interface SceneState {
  solids: Solid3DObject[];
  past: Solid3DObject[][];
  future: Solid3DObject[][];
  lastKey: string | null;
  lastTime: number;
  dragKey: string | null;
}

type SceneUpdater = (prev: Solid3DObject[]) => Solid3DObject[];

type SceneAction =
  | { type: 'set'; updater: SceneUpdater; key?: string; now: number }
  | { type: 'drag'; updater: SceneUpdater; key: string }
  | { type: 'dragEnd' }
  | { type: 'dragCancel' }
  | { type: 'restore'; solids: Solid3DObject[] }
  /** Türetilen değişiklik (kaydırıcıya bağlı özellik, dönel cismin 2B kaynağı): geçmişe yazılmaz, zaman damgası korunur */
  | { type: 'turet'; updater: SceneUpdater }
  | { type: 'undo' }
  | { type: 'redo' };

/**
 * Her 3B sahne durumunun hangi zamanda OLUŞTURULDUĞU (anahtar: durum dizisinin kendisi).
 * 2B ve 3B geçmişleri ayrı olduğundan ortak geri alma, hangisinin son adımının daha yeni
 * olduğuna bu zamanlarla karar verir (bkz. math/ortakGecmis).
 */
const sahneZamani = new WeakMap<Solid3DObject[], number>();

function pushPast(past: Solid3DObject[][], snapshot: Solid3DObject[]): Solid3DObject[][] {
  const next = [...past, snapshot];
  if (next.length > HISTORY_LIMIT) next.shift();
  return next;
}

function sceneReducer(state: SceneState, action: SceneAction): SceneState {
  switch (action.type) {
    case 'set': {
      const nextSolids = action.updater(state.solids);
      if (nextSolids === state.solids) return state;
      sahneZamani.set(nextSolids, action.now);
      const coalesce = !!action.key && state.lastKey === action.key && action.now - state.lastTime < COALESCE_MS;
      if (coalesce) {
        return { ...state, solids: nextSolids, lastTime: action.now, dragKey: null };
      }
      return {
        solids: nextSolids,
        past: pushPast(state.past, state.solids),
        future: [],
        lastKey: action.key || null,
        lastTime: action.now,
        dragKey: null,
      };
    }
    case 'drag': {
      const nextSolids = action.updater(state.solids);
      if (nextSolids === state.solids) return state;
      sahneZamani.set(nextSolids, Date.now());
      if (state.dragKey === action.key) {
        return { ...state, solids: nextSolids };
      }
      return {
        solids: nextSolids,
        past: pushPast(state.past, state.solids),
        future: [],
        lastKey: null,
        lastTime: 0,
        dragKey: action.key,
      };
    }
    case 'dragEnd': {
      if (state.dragKey === null) return state;
      return { ...state, dragKey: null };
    }
    case 'dragCancel': {
      if (state.dragKey === null || state.past.length === 0) {
        return state.dragKey === null ? state : { ...state, dragKey: null };
      }
      const restored = state.past[state.past.length - 1];
      return {
        ...state,
        solids: restored,
        past: state.past.slice(0, -1),
        dragKey: null,
      };
    }
    case 'restore': {
      return { solids: action.solids, past: [], future: [], lastKey: null, lastTime: 0, dragKey: null };
    }
    case 'turet': {
      const nextSolids = action.updater(state.solids);
      if (nextSolids === state.solids) return state;
      const zaman = sahneZamani.get(state.solids);
      if (zaman !== undefined) sahneZamani.set(nextSolids, zaman);
      return { ...state, solids: nextSolids };
    }
    case 'undo': {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        solids: previous,
        past: state.past.slice(0, -1),
        future: [state.solids, ...state.future],
        lastKey: null,
        lastTime: 0,
        dragKey: null,
      };
    }
    case 'redo': {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      return {
        solids: next,
        past: [...state.past, state.solids],
        future: state.future.slice(1),
        lastKey: null,
        lastTime: 0,
        dragKey: null,
      };
    }
    default:
      return state;
  }
}

function loadSavedScene(kademe: LevelId | null): Solid3DObject[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = oturumKaydiniOku(SCENE_STORAGE_KEY, kademe);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.solids)) throw new Error('Geçersiz 3B kaydı');
    return validateProjectSolids(parsed.solids);
  } catch {
    throw new Error('Kayıtlı 3B sahne açılamadı. Önceki kayıt korunuyor; çalışmanızı Dosya menüsünden kaydedebilirsiniz.');
  }
}

export function WorkspaceView() {
  const { kademe: oturumKademesi } = useOturum();
  const depoAnahtari = oturumKayitAnahtari(SCENE_STORAGE_KEY, oturumKademesi);
  const {
    setSceneBridge,
    setHintMessage,
    hintMessage,
    selectAll,
    objects,
    setSelectedObjectIds,
    setActiveTool,
    activeTool,
    openRegularPolygonDialog,
    studioDimension,
    setStudioDimension,
    clearWorkspace,
    isConfirmClearOpen,
    confirmClearTargetDim,
    setIsConfirmClearOpen,
    requestClearAll,
    isRegularPolygonDialogOpen,
    regularPolygonPos,
    setIsRegularPolygonDialogOpen,
    valuePrompt,
    setValuePrompt,
    isCircleRadiusDialogOpen,
    circleRadiusPos,
    setIsCircleRadiusDialogOpen,
    resetViewport,
    viewport,
    setViewport,
    layoutMode: kayitliDuzen,
    setLayoutMode,
    isFunctionDialogOpen,
    setIsFunctionDialogOpen,
    isSliderDialogOpen,
    setIsSliderDialogOpen,
    sliderSettingsId,
    setSliderSettingsId,
    isAddObjectDialogOpen,
    setIsAddObjectDialogOpen,
    // Ortak geri al / yinele: 2B ve 3B geçmişlerinden zamanca en son adım (menü çubuğuyla aynı yol)
    undoWorkspace,
    redoWorkspace,
    canUndoWorkspace,
    canRedoWorkspace,
    handleSliderChange,
  } = useWorkspace();

  // Eski kayıtlardaki üç bölmeli 'default' düzeni "2D + 3D + Cebir" olarak açılır (gorunumDuzenleri.eskiDuzeniCevir)
  const layoutMode = eskiDuzeniCevir(kayitliDuzen);
  useEffect(() => {
    if (kayitliDuzen !== layoutMode) setLayoutMode(layoutMode);
  }, [kayitliDuzen, layoutMode, setLayoutMode]);

  // Açılışta (pencere her açıldığında) görünüm orijin merkezde, varsayılan yakınlıkta başlar: "Görünümü Sıfırla" ile
  // aynı (alan uzmanı, 4. tur: kayıtlı kaydırmayla x≈-45…-31 aralığı açılıyor, çizilen grafik görünmüyordu).
  // Etkinlik açılışı kendi başlangıç görünümünü (initialViewport) kullanır; ona dokunulmaz.
  const { selectedActivity } = useCurriculum();
  const acilisEtkinligiRef = useRef(selectedActivity);
  useEffect(() => {
    if (!acilisEtkinligiRef.current) resetViewport();
  }, [resetViewport]);

  // Kademe: ortaokulda kısayolla / komutla panel dışı araç seçilemez (kademeDuzeyleri.aracSecilebilirMi)
  const [kademeDuzeyi] = useKademeDuzeyi();
  useEffect(() => {
    if (kademeDuzeyi !== 'ilkokul') return;
    if (!['2d_only', '3d_only', '2d_3d'].includes(layoutMode)) setLayoutMode('2d_only');
    setIsFunctionDialogOpen(false);
    setIsSliderDialogOpen(false);
    setIsAddObjectDialogOpen(false);
  }, [kademeDuzeyi, layoutMode, isFunctionDialogOpen, isSliderDialogOpen, isAddObjectDialogOpen,
    setLayoutMode, setIsFunctionDialogOpen, setIsSliderDialogOpen, setIsAddObjectDialogOpen]);

  // Sol panelin seçili sekmesi: 2B ile 3B araç paneli arasında geçişte (ör. "3D + Cebir" seçilince) korunur
  const [solSekme, setSolSekme] = useState<SolSekme>('araclar');
  // Bağlamlar > "Fonksiyon Formülünü Düzenle": pencere bu fonksiyonla dolu açılır ve onu günceller (alan uzmanı, 4. tur)
  const [duzenlenecekFonksiyonId, setDuzenlenecekFonksiyonId] = useState<string | null>(null);
  const fonksiyonPenceresiniAc = useCallback((duzenlenecekId?: string) => {
    setDuzenlenecekFonksiyonId(duzenlenecekId ?? null);
    setIsFunctionDialogOpen(true);
  }, [setIsFunctionDialogOpen]);

  // Adlı fonksiyonlar (f, g …) tuval çizilmeden önce ayrıştırıcıya bildirilir
  syncUserFunctions(objects);

  // İlkokul kipi (Kademe: İlkokul; 1-4. sınıf etkinliği): kareli zemin, eksen ve koordinat bilgisi yok (ilkokulKipi.ts)
  useIlkokulAtolyesi();

  // Düzen ve Panel Durumları
  const [showWorkspaceSettingsMenu, setShowWorkspaceSettingsMenu] = useState(false);
  const [splitY, setSplitY] = useState<number>(54); // Üst 2D panel yüksekliği yüzdesi (Varsayılan çoklu düzende)
  const [splitX, setSplitX] = useState<number>(44); // Alt/Sol Cebir paneli genişliği yüzdesi
  const [isDraggingY, setIsDraggingY] = useState(false);
  const [isDraggingX, setIsDraggingX] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // 2D & 3D Panel Durumları
  const [showToolbar, setShowToolbar] = useState(true);

  // 3D Stüdyo Durumları (geçmiş destekli)
  const [scene, dispatch] = useReducer(sceneReducer, null, () => ({
    solids: [] as Solid3DObject[],
    past: [] as Solid3DObject[][],
    future: [] as Solid3DObject[][],
    lastKey: null,
    lastTime: 0,
    dragKey: null,
  }));
  const solids = scene.solids;
  const [yuklenenDepoAnahtari, setYuklenenDepoAnahtari] = useState<string | null>(null);

  // Kayıtlı sahneyi geri yükle
  useEffect(() => {
    try {
      const saved = loadSavedScene(oturumKademesi);
      dispatch({ type: 'restore', solids: saved });
      setYuklenenDepoAnahtari(depoAnahtari);
    } catch (error) { setHintMessage((error as Error).message); }
  }, [setHintMessage, oturumKademesi, depoAnahtari]);

  // Sahneyi kaydet
  useEffect(() => {
    if (yuklenenDepoAnahtari !== depoAnahtari) return;
    try { oturumKaydiniYaz(SCENE_STORAGE_KEY, oturumKademesi, JSON.stringify({ version: 1, solids })); } catch { /* Dosya kaydı kullanılabilir. */ }
  }, [solids, oturumKademesi, depoAnahtari, yuklenenDepoAnahtari]);

  const dragKeyRef = useRef<string | null>(null);

  const setSolids = useCallback(
    (updater: Solid3DObject[] | SceneUpdater, key?: string) => {
      const fn: SceneUpdater = typeof updater === 'function' ? updater : () => updater;
      dragKeyRef.current = null;
      dispatch({ type: 'set', updater: fn, key, now: Date.now() });
    },
    []
  );

  const dragSolids = useCallback((updater: SceneUpdater) => {
    if (dragKeyRef.current === null) dragKeyRef.current = createId('drag');
    dispatch({ type: 'drag', updater, key: dragKeyRef.current });
  }, []);

  const handleDragEnd = useCallback(() => {
    dragKeyRef.current = null;
    dispatch({ type: 'dragEnd' });
  }, []);

  const handleDragCancel = useCallback(() => {
    dragKeyRef.current = null;
    dispatch({ type: 'dragCancel' });
  }, []);

  const [selectedSolidIds, setSelectedSolidIds] = useState<string[]>([]);
  const selectedSolidId = selectedSolidIds[0] || null;
  const setSelectedSolidId = (id: string | null) => setSelectedSolidIds(id ? [id] : []);

  const [active3DTool, setActive3DTool] = useState<Tool3DMode>('select_move');
  const [creationMethod3D, setCreationMethod3D] = useState<'instant' | 'draw'>('instant');
  const [creationPreset3D, setCreationPreset3D] = useState<{ width?: number; height?: number; depth?: number; radius?: number } | null>(null);
  useEffect(() => {
    if (!active3DTool.startsWith('create_')) setCreationPreset3D(null);
  }, [active3DTool]);
  // Kademe değişince (Kademe menüsü, 1-4. sınıf etkinliği) o kademede seçilemeyen etkin araç bırakılır: 2B'de Seç ve Taşı,
  // 3B'de Taşı. Aksi hâlde ilkokula geçince ör. Yansıt ya da Doğru Parçası panelde görünmeden çalışmayı sürdürüyordu.
  const etkinAraclarRef = useRef({ arac2B: activeTool, arac3B: active3DTool });
  etkinAraclarRef.current = { arac2B: activeTool, arac3B: active3DTool };
  useEffect(() => {
    const { arac2B, arac3B } = etkinAraclarRef.current;
    if (!aracSecilebilirMi(kademeDuzeyi, arac2B)) setActiveTool('select');
    if (!arac3BGorunurMu(kademeDuzeyi, arac3B)) setActive3DTool('select_move');
  }, [kademeDuzeyi, setActiveTool]);
  // Araç değişince yarım kalmış sürükleme (taşıma, döndürme, ölçek) iptal edilir; geçmişte boş adım kalmaz
  useEffect(() => {
    handleDragCancel();
  }, [active3DTool, handleDragCancel]);
  const [camera3D, setCamera3D] = useState<Camera3D>(DEFAULT_CAMERA_3D);
  const [showGlobalVertices, setShowGlobalVertices] = useState(true);
  const [showGlobalEdges, setShowGlobalEdges] = useState(true);
  const [showGlobalFaces, setShowGlobalFaces] = useState(true);
  // Proje yüklenince köşe / ayrıt / yüz gösterimi varsayılana (açık) döner: önceki sahneden kalmasın
  useEffect(() => {
    const sifirla = () => { setShowGlobalVertices(true); setShowGlobalEdges(true); setShowGlobalFaces(true); };
    window.addEventListener(PROJE_YUKLENDI_OLAYI, sifirla);
    return () => window.removeEventListener(PROJE_YUKLENDI_OLAYI, sifirla);
  }, []);

  useEffect(() => {
    setSceneBridge({
      solids, camera: camera3D, selectedIds: selectedSolidIds,
      canUndo: scene.past.length > 0, canRedo: scene.future.length > 0,
      undoTime: scene.past.length > 0 ? sahneZamani.get(solids) ?? 0 : undefined,
      redoTime: scene.future.length > 0 ? sahneZamani.get(scene.future[0]) ?? 0 : undefined,
      setSolids, setCamera: setCamera3D,
      select: ids => { setSelectedSolidIds(ids); setActive3DTool('select_move'); },
      restore: (next, camera) => { dispatch({ type: 'restore', solids: next }); if (camera) setCamera3D(camera); setSelectedSolidIds([]); },
      undo: () => dispatch({ type: 'undo' }), redo: () => dispatch({ type: 'redo' }),
    });
  }, [solids, camera3D, selectedSolidIds, scene.past.length, scene.future, setSolids, setSceneBridge]);
  useEffect(() => () => setSceneBridge(null), [setSceneBridge]);

  // Silinen cisimler seçimden düşsün
  useEffect(() => {
    setSelectedSolidIds((prev) => {
      const filtered = prev.filter((id) => solids.some((s) => s.id === id));
      return filtered.length === prev.length ? prev : filtered;
    });
  }, [solids]);

  // Kaydırıcı ile cisim bağları ve dönel cisimlerin 2B kaynakları (cisimBaglari.ts, donelCisim.ts). Tek doğru kaynak
  // kaydırıcıdır: bağlı özellik (açınım, döndürme açısı, ölçü) her değişiklikte ondan türetilir; cisim 3B'de değiştirilirse
  // (açınım çubuğu, büyütme) önce kaydırıcı yeni değeri alır. Türetilen değişiklik geçmişe yazılmaz: 3B geri alma bağlı
  // özelliği eski değerine döndürürse kaydırıcı da onu izler. Silinen cismin bağı kaydırıcıda kalır (geri alınınca sürer).
  const baglarOncekiRef = useRef<{ objects: readonly MathObject[]; solids: Solid3DObject[] } | null>(null);
  // Cisimden kaydırıcıya yazılan son değerler: bu yankı kaydırıcı değişikliği sayılmaz (oynatmada cisim arada yine
  // değiştiyse cisim kazanır; yoksa son karede kaydırıcının bir önceki değeri cismi geri çekerdi)
  const surguYankisiRef = useRef(new Map<string, number>());
  useEffect(() => {
    if (yuklenenDepoAnahtari !== depoAnahtari) {
      baglarOncekiRef.current = null;
      return;
    }
    const onceki = baglarOncekiRef.current ?? { objects, solids };
    baglarOncekiRef.current = { objects, solids };
    const yanki = surguYankisiRef.current;
    const oncekiNesneler = yanki.size === 0 ? onceki.objects : onceki.objects.map((o) => {
      const simdi = o.type === 'slider' && yanki.has(o.id) ? objects.find((x) => x.id === o.id) : undefined;
      return simdi?.type === 'slider' && o.type === 'slider' && simdi.value === yanki.get(o.id) ? { ...o, value: simdi.value } : o;
    });
    yanki.clear();
    const surguye = cisimdenSurguye(solids, onceki.solids, objects, oncekiNesneler);
    if (surguye.size > 0) {
      surguye.forEach((deger, surguId) => {
        yanki.set(surguId, deger);
        handleSliderChange(surguId, deger);
      });
      return;
    }
    dispatch({ type: 'turet', updater: (guncel) => cisimleriTuret(guncel, objects, oncekiNesneler) });
  }, [objects, solids, yuklenenDepoAnahtari, depoAnahtari, handleSliderChange]);

  /* ------------------- Bölücüleri Fare ile Boyutlandırma ------------------- */
  const handleMouseDownSplitterY = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingY(true);
  }, []);

  const handleMouseDownSplitterX = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingX(true);
  }, []);

  useEffect(() => {
    if (!isDraggingY && !isDraggingX) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();

      if (isDraggingY) {
        const relativeY = e.clientY - rect.top;
        const percentY = Math.min(80, Math.max(20, (relativeY / rect.height) * 100));
        setSplitY(percentY);
      }

      if (isDraggingX) {
        const relativeX = e.clientX - rect.left;
        const percentX = Math.min(80, Math.max(18, (relativeX / rect.width) * 100));
        setSplitX(percentX);
      }
    };

    const handleMouseUp = () => {
      setIsDraggingY(false);
      setIsDraggingX(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.body.style.userSelect = 'none';
    if (isDraggingY) document.body.style.cursor = 'row-resize';
    if (isDraggingX) document.body.style.cursor = 'col-resize';

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingY, isDraggingX]);

  /* ------------------------------ 3D Eylemler ------------------------------ */

  const handleAddSolid = (
    type: Solid3DType,
    customDimensions?: { width?: number; height?: number; depth?: number; radius?: number },
    customPos?: Point3D
  ) => {
    // Türün varsayılan ölçüsü: dikdörtgen prizma 4 × 3 × 2 (küp değil), ötekiler 3 br; verilen ölçüler bununla tamamlanır
    const dims = cisimOlculeriniBirlestir(type, customDimensions);

    const newId = createId(`solid-${type}`);

    setSolids((prev) => {
      const count = prev.filter((s) => s.type === type).length + 1;
      const color = SOLID_COLORS[prev.length % SOLID_COLORS.length];
      // Kameranın baktığı noktanın yanındaki boş yer (eski kural sıra numarasıyla sola diziyordu: ilk cisim bile
      // merkezin 6,75 br solunda, araç panelinin altında doğuyordu). Hâlâ görünmüyorsa Canvas3D kamerayı ona çevirir.
      const autoPos: Point3D = bosKonumBul(prev, { type, dimensions: dims }, camera3D);

      const newSolid: Solid3DObject = {
        id: newId,
        type,
        // Panelle aynı ad (CISIM_ADLARI): "Dikdörtgen Prizma 1"
        name: `${CISIM_ADLARI[type]} ${count}`,
        position: customPos || autoPos,
        dimensions: dims,
        rotation: { x: 0, y: 0, z: 0 },
        color,
        opacity: 0.85,
        showWireframe: true,
        showVertices: true,
        showFaces: true,
        unfoldProgress: 0,
        selectedFaceIndex: null,
      };
      return [...prev, newSolid];
    });
    setSelectedSolidIds([newId]);
  };

  /** Araç paneli hazır cisimleri (ör. "Kare Prizma" = prism, 3 × 3 × 4): handleAddSolid sarmalayıcısı */
  const handleAddSolidPreset = (type: Solid3DType, dims: { width?: number; height?: number; depth?: number; radius?: number }) => {
    handleAddSolid(type, dims);
  };

  /** Yansıtma / öteleme kopyasını (Canvas3D hazırlar) sahneye ekler ve seçer; ayrı geri alma adımı */
  const handleAddSolidCopy = useCallback(
    (solid: Solid3DObject) => {
      setSolids((prev) => [...prev, solid]);
      setSelectedSolidIds([solid.id]);
    },
    [setSolids]
  );

  /** Ayrık dönüşüm (hazır açı, ×2, sıfırla): cisimler yerine yazılır; anahtarsız → her tıklama ayrı geri alma adımı */
  /** Verilen cisimleri yerine yazar; hiçbiri değişmemişse (aynı nesneler) eski diziyi döndürür → geçmişe boş adım düşmez */
  const cisimleriYerineYaz = (prev: Solid3DObject[], next: Solid3DObject[]): Solid3DObject[] => {
    const yeni = new Map(next.map((s) => [s.id, s]));
    let degisti = false;
    const out = prev.map((s) => {
      const n = yeni.get(s.id);
      if (n && n !== s) degisti = true;
      return n ?? s;
    });
    return degisti ? out : prev;
  };

  const handleTransformSolids = useCallback(
    (next: Solid3DObject[]) => {
      if (next.length === 0) return;
      setSolids((prev) => cisimleriYerineYaz(prev, next));
    },
    [setSolids]
  );

  /** Döndürme / ölçek sürüklemesinin bir karesi: dragSolids ile, onDragEnd'e kadar tek geri alma adımı */
  const handleDragSolidsTransform = useCallback(
    (next: Solid3DObject[]) => {
      if (next.length === 0) return;
      dragSolids((prev) => cisimleriYerineYaz(prev, next));
    },
    [dragSolids]
  );

  const updateSolidById = (id: string, updates: Partial<Solid3DObject>, key?: string) => {
    setSolids((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)), key);
  };

  const handleUpdateSolid = (updates: Partial<Solid3DObject>) => {
    if (!selectedSolidId) return;
    updateSolidById(selectedSolidId, updates, `prop:${selectedSolidId}:${Object.keys(updates).join(',')}`);
  };

  const handleDeleteSolid = () => {
    if (selectedSolidIds.length === 0) return;
    setSolids((prev) => prev.filter((s) => !selectedSolidIds.includes(s.id)));
    setSelectedSolidIds([]);
  };

  const handleDeleteSolidById = useCallback((id: string) => {
    setSolids((prev) => prev.filter((s) => s.id !== id));
    setSelectedSolidIds((prev) => prev.filter((sid) => sid !== id));
  }, []);

  /** Birden çok cismi tek geçmiş adımıyla siler (2B seçim çubuğu ve cisim sağ tık menüsü). */
  const handleDeleteSolidsById = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    const silinecek = new Set(ids);
    setSolids((prev) => prev.filter((s) => !silinecek.has(s.id)));
    setSelectedSolidIds((prev) => prev.filter((sid) => !silinecek.has(sid)));
  }, [setSolids]);

  const handleDragSolidPosition = useCallback(
    (id: string, newPos: Point3D) => {
      dragSolids((prev) => prev.map((s) => (s.id === id ? { ...s, position: newPos } : s)));
    },
    [dragSolids]
  );

  const handleDragSolidsPosition = useCallback(
    (ids: string[], delta: Point3D) => {
      dragSolids((prev) =>
        prev.map((s) =>
          ids.includes(s.id)
            ? {
                ...s,
                position: {
                  x: Number((s.position.x + delta.x).toFixed(2)),
                  y: Number((s.position.y + delta.y).toFixed(2)),
                  z: Number((s.position.z + delta.z).toFixed(2)),
                },
              }
            : s
        )
      );
    },
    [dragSolids]
  );

  const handleClearAllSolids = () => {
    setSolids([]);
    setSelectedSolidIds([]);
  };

  const handleConfirmClear = () => {
    if (confirmClearTargetDim === '2D') clearWorkspace();
    else handleClearAllSolids();
    setIsConfirmClearOpen(false);
  };

  const handleAutoArrange = () => {
    setSolids((prev) =>
      prev.map((solid, idx) => ({
        ...solid,
        position: { x: (idx - (prev.length - 1) / 2) * 6, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
      }))
    );
    setCamera3D((prev) => ({ ...prev, rotX: 25, rotY: -40, panX: 0, panY: 30, zoom: 45 }));
  };

  const handleSetCameraPreset = (preset: 'isometric' | 'front' | 'back' | 'top' | 'bottom' | 'right' | 'left' | 'side') => {
    const presets: Record<typeof preset, Partial<Camera3D>> = {
      isometric: { rotX: 25, rotY: -40, panX: 0, panY: 30, zoom: 55 },
      front: { rotX: 0, rotY: 0, panX: 0, panY: 30, zoom: 55 },
      back: { rotX: 0, rotY: 180, panX: 0, panY: 30, zoom: 55 },
      top: { rotX: 85, rotY: 0, panX: 0, panY: 0, zoom: 55 },
      bottom: { rotX: -85, rotY: 0, panX: 0, panY: 0, zoom: 55 },
      right: { rotX: 0, rotY: -90, panX: 0, panY: 30, zoom: 55 },
      side: { rotX: 0, rotY: -90, panX: 0, panY: 30, zoom: 55 },
      left: { rotX: 0, rotY: 90, panX: 0, panY: 30, zoom: 55 },
    };
    setCamera3D((prev) => ({ ...prev, ...presets[preset] }));
  };

  const activateTool = (tool: ToolMode) => {
    // Ortaokulda panelde olmayan araç (ör. E: Elips) kısayolla ya da komutla seçilmez; neden bildirilir
    if (!aracSecilebilirMi(kademeDuzeyi, tool)) {
      if (kademeDuzeyi !== 'tum') setHintMessage(kapaliAracBildirimi(kademeDuzeyi, aracAdi(tool)));
      return;
    }
    if (tool === 'function') {
      setIsFunctionDialogOpen(true);
      return;
    }
    if (tool === 'slider') {
      setIsSliderDialogOpen(true);
      return;
    }
    setActiveTool(tool);
    // Açık aracın yeniden seçilmesi durum değiştirmez; ölçme araçları bu olayla yeniden ortalanır
    containerRef.current?.dispatchEvent(new CustomEvent(ARAC_SECILDI_OLAYI, { bubbles: true, detail: { tool } }));
    if (tool === 'regular_polygon') openRegularPolygonDialog();
  };

  const shortcutsRef = useRef({ objects, solids, studioDimension, activateTool });
  shortcutsRef.current = { objects, solids, studioDimension, activateTool };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!workspaceOwnsKeyboard(event, containerRef.current) || isAnyModalOpen()) return;
      const current = shortcutsRef.current;
      if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.code === 'KeyA') {
        event.preventDefault();
        selectAll();
        return;
      }
      if (current.studioDimension === '3D') return;
      const tool = toolForShortcut(event);
      if (tool) {
        event.preventDefault();
        current.activateTool(tool);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setActiveTool, setSelectedObjectIds, selectAll]);

  // Fonksiyon, Sürgü ya da Nesne Ekle penceresi açılınca önceki aracın yönergesi (ör. Öteleme) kapanır: pencere
  // kapandıktan sonra tuvalde eski aracın ipucu kalmaz (alan uzmanı, 4. tur). Araç Seç ve Taşı'ya döner.
  useEffect(() => {
    if (isFunctionDialogOpen || isSliderDialogOpen || isAddObjectDialogOpen) setActiveTool('select');
  }, [isFunctionDialogOpen, isSliderDialogOpen, isAddObjectDialogOpen, setActiveTool]);

  const is3DLayout = layoutMode === '3d_only' || layoutMode === 'algebra_3d';
  // "Cebir" (algebra_only) yalnız cebir panelini gösterir; araç paneli son etkin boyutun (2B / 3B) panelidir
  const is2DLayout = layoutMode === '2d_only' || layoutMode === 'algebra_2d';
  const isMultiView = !is3DLayout && !is2DLayout;
  const show3DToolbar = is3DLayout || (isMultiView && studioDimension === '3D');
  // 2B araç çubuğu solda ya da tuvallerin üstünde (TEGM, Kasım 2026; kural: aracCubuguKonumu.ts). 3B paneli hep soldadır.
  const [aracCubuguYeri] = useAracCubuguKonumu(layoutMode);
  const ustCubuk = !show3DToolbar && aracCubuguYeri === 'ust';
  // Tuvalin altındaki palet paneli (Paletlerim): araçları ve seçimi araç çubuğunda olduğu için onun tarafından çizilir
  const [paletYuvasi, setPaletYuvasi] = useState<HTMLDivElement | null>(null);

  const handleSwitchTo3D = useCallback(() => {
    setStudioDimension('3D');
    if (layoutMode === '2d_only') {
      setLayoutMode('3d_only');
    } else if (layoutMode === 'algebra_2d') {
      setLayoutMode('algebra_3d');
    }
  }, [layoutMode, setStudioDimension, setLayoutMode]);

  const handleSwitchTo2D = useCallback(() => {
    setStudioDimension('2D');
    if (layoutMode === '3d_only') {
      setLayoutMode('2d_only');
    } else if (layoutMode === 'algebra_3d') {
      setLayoutMode('algebra_2d');
    }
  }, [layoutMode, setStudioDimension, setLayoutMode]);

  useEffect(() => {
    if ((layoutMode === '3d_only' || layoutMode === 'algebra_3d') && studioDimension !== '3D') {
      setStudioDimension('3D');
    } else if ((layoutMode === '2d_only' || layoutMode === 'algebra_2d') && studioDimension !== '2D') {
      setStudioDimension('2D');
    }
  }, [layoutMode, studioDimension, setStudioDimension]);

  /* ------------------- Render Panelleri Tanımları ------------------- */

  // 1. CEBİR PANELİ
  const renderAlgebraPanel = (
    <div className="flex flex-col h-full w-full bg-card/60 backdrop-blur-sm border-r border-border/60 overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2 bg-muted/40 border-b border-border/60 shrink-0 select-none">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-ada-deniz shadow-sm shadow-ada-deniz/50" />
          <span className="text-xs font-bold tracking-wider text-foreground uppercase">CEBİR</span>
          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
            {objects.length + solids.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsAddObjectDialogOpen(true)}
            className="text-[11px] font-medium text-muted-foreground hover:text-foreground px-2 py-0.5 rounded hover:bg-muted/60 transition-colors"
            title="Yeni Nesne Ekle"
          >
            + Ekle
          </button>
        </div>
      </div>
      <div className="flex-1 min-h-0 overflow-hidden">
        <AlgebraView
          solids={solids}
          onOpenFunctionDialog={() => setIsFunctionDialogOpen(true)}
          onEditFunction={fonksiyonPenceresiniAc}
          onOpenSliderDialog={() => setIsSliderDialogOpen(true)}
          onAddSolid={handleAddSolid}
        />
      </div>
    </div>
  );

  // 2. 2D GRAFİK PANELİ (başlık şeridi yok: tuval dikeyde tüm alanı kullanır)
  const render2DPanel = (
    <div
      onClick={() => {
        if (isMultiView && studioDimension !== '2D') setStudioDimension('2D');
      }}
      className="flex flex-col h-full w-full bg-background relative overflow-hidden"
    >
      <div className="flex-1 min-h-0 relative flex overflow-hidden">
        <div className="flex-1 relative min-w-0">
          <Canvas
            onSwitchTo3D={handleSwitchTo3D}
            onEditFunction={fonksiyonPenceresiniAc}
            solids={solids}
            selectedSolidId={selectedSolidId}
            selectedSolidIds={selectedSolidIds}
            onSelectSolid={setSelectedSolidId}
            onSelectSolids={setSelectedSolidIds}
            onUpdateSolidPosition={handleDragSolidPosition}
            onDeleteSolid={handleDeleteSolidById}
            onDeleteSolids={handleDeleteSolidsById}
            onDragEnd={handleDragEnd}
          />
          <CommandAssistant onSelectTool={activateTool} />
          {/* Araç yardımı: araç panelindeki satırın "?" düğmesiyle açılan yardım paneli (yardim/AracYardimi, AracYardimDugmesi) */}
          <AracYardimi />
          {/* Kesir Göster: pay, payda ve model seçimi (araç etkinken ya da kesir modeli seçiliyken) */}
          <KesirAraciCubugu />
        </div>
      </div>
    </div>
  );

  // 3. 3D GRAFİK PANELİ
  const render3DPanel = (
    <div
      onClick={() => {
        if (isMultiView && studioDimension !== '3D') {
          setStudioDimension('3D');
        }
      }}
      className="flex flex-col h-full w-full bg-background relative overflow-hidden border-l border-border/40"
    >
      {/* 2B paneliyle aynı: başlık şeridi yok, tuval dikeyde tüm alanı kullanır. Cisim ekleme araç panelinde
          (Katı Cisimler) ve Ekle menüsünde, kamera açıları araç panelinin Görünüm grubunda ve tuvalin sağ çubuğundadır. */}
      <div className="flex-1 min-h-0 relative flex overflow-hidden">
        <div className="flex-1 relative min-w-0">
          {/* İPUCU ÇUBUĞU: 3B düzende 2B tuval çizilmediği için silme ipucu ("... noktalarıyla birlikte silindi.
              Geri almak için ...") burada gösterilir; yoksa 3B'den silen öğretmen Geri Al hatırlatmasını hiç görmez. */}
          {hintMessage && (
            <KayanCubuk konum="ust" etkilesimsiz className="z-40" role="status" aria-live="polite">
              <CubukMetni vurgu="altin" simge={<Lightbulb className="w-4 h-4" />} baslik={hintMessage} />
            </KayanCubuk>
          )}
          {/* 3B tek başına açıkken sürgüler 3B tuvalin sol üstündeki panelde (2B tuval çizilmiyor) */}
          {layoutMode === '3d_only' && <SurguPaneli3B />}
          <Canvas3D
            solids={solids}
            selectedSolidId={selectedSolidId}
            selectedSolidIds={selectedSolidIds}
            activeTool={active3DTool}
            creationMethod={creationMethod3D}
            creationPreset={creationPreset3D}
            camera={camera3D}
            showGlobalVertices={showGlobalVertices}
            showGlobalEdges={showGlobalEdges}
            showGlobalFaces={showGlobalFaces}
            setShowGlobalVertices={setShowGlobalVertices}
            setShowGlobalEdges={setShowGlobalEdges}
            setShowGlobalFaces={setShowGlobalFaces}
            onSetCameraPreset={handleSetCameraPreset}
            setCamera={setCamera3D}
            onSelectSolid={setSelectedSolidId}
            onSelectSolids={setSelectedSolidIds}
            onAddSolid={handleAddSolid}
            onDeleteSolid={(id) => {
              if (id) {
                setSolids((prev) => prev.filter((s) => s.id !== id));
                setSelectedSolidIds((prev) => prev.filter((sid) => sid !== id));
              } else {
                handleDeleteSolid();
              }
            }}
            onDeleteSolids={handleDeleteSolid}
            onClearAll={() => requestClearAll('3D')}
            setActive3DTool={setActive3DTool}
            onUpdateSolid={(id, updates) => updateSolidById(id, updates, `prop:${id}:${Object.keys(updates).join(',')}`)}
            onUpdateSolidPosition={handleDragSolidPosition}
            onUpdateSolidsPosition={handleDragSolidsPosition}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
            onSwitchTo2D={handleSwitchTo2D}
            onUndo={canUndoWorkspace ? undoWorkspace : undefined}
            onRedo={canRedoWorkspace ? redoWorkspace : undefined}
            canUndo={canUndoWorkspace}
            canRedo={canRedoWorkspace}
            onAddSolidCopy={handleAddSolidCopy}
            onTransformSolids={handleTransformSolids}
            onDragSolidsTransform={handleDragSolidsTransform}
          />
          {/* 3B araç yardımı: Taşı / Döndür ve İncele dışında bir araç seçilince aynı "?" düğmesi ve panel */}
          <AracYardimi boyut="3D" arac3B={active3DTool} />
        </div>
      </div>
    </div>
  );

  return (
    <div data-calisma-alani className="flex flex-col h-[calc(100vh-3.5rem)] w-full bg-background text-foreground overflow-hidden">
      {studioDimension === '2D' && !is3DLayout && <ActivityPanel />}

      {/* ANA ÇALIŞMA ALANI */}
      <div className={`flex flex-1 min-h-0 relative overflow-hidden ${ustCubuk ? 'flex-col' : ''}`}>
        {/* SOL ARAÇ ÇUBUĞU (üst çubukta: tuvallerin üstünde tam genişlikte; açılır listeleri tuvalin üstündeki çubukları örter) */}
        <div className={ustCubuk ? 'relative flex flex-col shrink-0 w-full z-[45]' : 'relative flex flex-col shrink-0 h-full min-h-0 z-30'}>
          {/* Çoklu görünümde araç paneli, tıklanan tuvale (2B / 3B) göre kendiliğinden değişir; ayrı seçim şeridi yok (8 Ekim 2026). */}
          <div className="flex-1 min-h-0 flex relative">
            {show3DToolbar ? (
              <Toolbar3D
                activeTool={active3DTool}
            creationMethod={creationMethod3D}
            creationPreset={creationPreset3D}
                setActiveTool={setActive3DTool}
                showEdges={showGlobalEdges}
                showVertices={showGlobalVertices}
                showFaces={showGlobalFaces}
                toggleShowEdges={() => setShowGlobalEdges((prev) => !prev)}
                toggleShowVertices={() => setShowGlobalVertices((prev) => !prev)}
                toggleShowFaces={() => setShowGlobalFaces((prev) => !prev)}
                showGrid={camera3D.showGrid}
                showAxes={camera3D.showAxes}
                toggleShowGrid={() => setCamera3D((prev) => ({ ...prev, showGrid: !prev.showGrid }))}
                toggleShowAxes={() => setCamera3D((prev) => ({ ...prev, showAxes: !prev.showAxes }))}
                onAddSolid={handleAddSolid}
                onAddSolidPreset={handleAddSolidPreset}
                onCreationMethodChange={setCreationMethod3D}
                onCreationPresetChange={setCreationPreset3D}
                onDeleteSelected={handleDeleteSolid}
                hasSelection={selectedSolidIds.length > 0}
                onOpenAddObjectDialog={() => setIsAddObjectDialogOpen(true)}
                onAutoArrange={handleAutoArrange}
                onSetCameraPreset={handleSetCameraPreset}
                onClearAll={() => requestClearAll('3D')}
                onSwitchTo2D={handleSwitchTo2D}
                solids={solids}
                selectedSolidId={selectedSolidId}
                selectedSolidIds={selectedSolidIds}
                onSelectSolid={setSelectedSolidId}
                onSelectSolids={setSelectedSolidIds}
                onUpdateSolid={handleUpdateSolid}
                onDeleteSolidById={handleDeleteSolidById}
                layoutMode={layoutMode}
                onLayoutModeChange={setLayoutMode}
                initialTab={solSekme}
                onTabChange={setSolSekme}
                paletYuvasi={paletYuvasi}
              />
            ) : (
              <Toolbar
                onSelectTool={activateTool}
                onOpenFunctionDialog={fonksiyonPenceresiniAc}
                onOpenSliderDialog={() => setIsSliderDialogOpen(true)}
                onOpenAddObjectDialog={() => setIsAddObjectDialogOpen(true)}
                layoutMode={layoutMode}
                onLayoutModeChange={setLayoutMode}
                initialTab={solSekme}
                onTabChange={setSolSekme}
                konum={ustCubuk ? 'ust' : 'sol'}
                paletYuvasi={paletYuvasi}
              />
            )}
          </div>
        </div>

        {/* ÇOKLU GÖRÜNÜM MERKEZİ ALAN */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col">
        <div ref={containerRef} className="flex-1 min-w-0 min-h-0 relative flex flex-col overflow-hidden bg-background">
          {layoutMode === 'algebra_only' && (
            /* 1. YALNIZ CEBİR: cebir paneli tam alanda (üç bölmeli görünüm yalnız "2D + 3D + Cebir"dir) */
            <div className="h-full w-full overflow-hidden" data-duzen="algebra_only">{renderAlgebraPanel}</div>
          )}

          {layoutMode === 'algebra_2d' && (
            /* 2. CEBİR + 2D */
            <div className="flex h-full w-full overflow-hidden">
              <div style={{ width: `${splitX}%` }} className="h-full min-w-[200px] overflow-hidden relative">
                {renderAlgebraPanel}
              </div>
              <div
                onMouseDown={handleMouseDownSplitterX}
                className="w-2 h-full bg-border/40 hover:bg-primary/40 active:bg-primary transition-colors cursor-col-resize flex items-center justify-center shrink-0 group z-30 select-none"
              >
                <div className="h-12 w-1 rounded-full bg-border group-hover:bg-primary/80 transition-colors" />
              </div>
              <div style={{ width: `${100 - splitX}%` }} className="h-full min-w-[200px] overflow-hidden relative">
                {render2DPanel}
              </div>
            </div>
          )}

          {layoutMode === '2d_3d' && (
            /* 3. 2D + 3D */
            <div className="flex h-full w-full overflow-hidden">
              <div style={{ width: `${splitX}%` }} className="h-full min-w-[200px] overflow-hidden relative">
                {render2DPanel}
              </div>
              <div
                onMouseDown={handleMouseDownSplitterX}
                className="w-2 h-full bg-border/40 hover:bg-primary/40 active:bg-primary transition-colors cursor-col-resize flex items-center justify-center shrink-0 group z-30 select-none"
              >
                <div className="h-12 w-1 rounded-full bg-border group-hover:bg-primary/80 transition-colors" />
              </div>
              <div style={{ width: `${100 - splitX}%` }} className="h-full min-w-[200px] overflow-hidden relative">
                {render3DPanel}
              </div>
            </div>
          )}

          {layoutMode === 'three_col' && (
            /* 4. 3 SÜTUN (Cebir | 2D | 3D) */
            <div className="flex h-full w-full overflow-hidden">
              <div className="w-1/4 h-full min-w-[200px] overflow-hidden relative">{renderAlgebraPanel}</div>
              <div className="w-[45%] h-full min-w-[200px] overflow-hidden relative border-x border-border/40">
                {render2DPanel}
              </div>
              <div className="flex-1 h-full min-w-[200px] overflow-hidden relative">{render3DPanel}</div>
            </div>
          )}

          {layoutMode === 'algebra_3d' && (
            /* 5. CEBİR + 3D */
            <div className="flex h-full w-full overflow-hidden">
              <div style={{ width: `${splitX}%` }} className="h-full min-w-[200px] overflow-hidden relative">
                {renderAlgebraPanel}
              </div>
              <div
                onMouseDown={handleMouseDownSplitterX}
                className="w-2 h-full bg-border/40 hover:bg-primary/40 active:bg-primary transition-colors cursor-col-resize flex items-center justify-center shrink-0 group z-30 select-none"
              >
                <div className="h-12 w-1 rounded-full bg-border group-hover:bg-primary/80 transition-colors" />
              </div>
              <div style={{ width: `${100 - splitX}%` }} className="h-full min-w-[200px] overflow-hidden relative">
                {render3DPanel}
              </div>
            </div>
          )}

          {layoutMode === '2d_only' && (
            /* 6. SADECE 2D */
            <div className="h-full w-full overflow-hidden">{render2DPanel}</div>
          )}

          {layoutMode === '3d_only' && (
            /* 7. SADECE 3D */
            <div className="h-full w-full overflow-hidden">{render3DPanel}</div>
          )}
        </div>
        {/* Paletlerim: araç çubuğu palet panelini buraya yerleştirir (PaletPaneli.tsx); kapalıyken yer tutmaz */}
        <div ref={setPaletYuvasi} data-palet-yuvasi className="shrink-0" />
        </div>
      </div>

      {/* 2D & 3D Modalları */}
      <AddObjectModal
        isOpen={isAddObjectDialogOpen}
        onClose={() => setIsAddObjectDialogOpen(false)}
        is3D={show3DToolbar}
        onAddSolid3D={handleAddSolid}
      />
      <FunctionDialog
        isOpen={isFunctionDialogOpen}
        duzenlenecekId={duzenlenecekFonksiyonId}
        onClose={() => {
          setIsFunctionDialogOpen(false);
          setDuzenlenecekFonksiyonId(null);
        }}
      />
      <SliderDialog isOpen={isSliderDialogOpen} onClose={() => setIsSliderDialogOpen(false)} />
      <SliderSettingsDialog sliderId={sliderSettingsId} onClose={() => setSliderSettingsId(null)} />
      <RegularPolygonDialog
        isOpen={isRegularPolygonDialogOpen}
        onClose={() => setIsRegularPolygonDialogOpen(false)}
        targetPos={regularPolygonPos}
      />
      <ValuePromptDialog request={valuePrompt} onClose={() => setValuePrompt(null)} />
      <CircleRadiusDialog
        isOpen={isCircleRadiusDialogOpen}
        onClose={() => setIsCircleRadiusDialogOpen(false)}
        targetPos={circleRadiusPos}
      />
      {/* Yardım > Keşfet: menüden, araç yardımından ve yazarak yardımdan (KESFET_AC_OLAYI) açılan tek pencere */}
      <KesfetPaneli />
      <ConfirmClearModal
        isOpen={isConfirmClearOpen}
        onClose={() => setIsConfirmClearOpen(false)}
        onConfirm={handleConfirmClear}
        targetDimension={confirmClearTargetDim}
        objectCount={confirmClearTargetDim === '2D' ? objects.length : solids.length}
      />
    </div>
  );
}
