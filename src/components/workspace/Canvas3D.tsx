'use client';

import { PROJE_YUKLENDI_OLAYI } from '@/state/WorkspaceContext';
import React, { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import {
  Solid3DObject,
  Solid3DType,
  Camera3D,
  Tool3DMode,
  Point3D,
  CAMERA_ZOOM_MIN,
  CAMERA_ZOOM_MAX,
  CAMERA_PITCH_LIMIT,
  SelectionMode3D,
  type DonelEksen,
} from '@/types/workspace3d';
import {
  Point2D,
  MathObject,
  PointObject,
  SegmentObject,
  LineObject,
  RayObject,
  CircleObject,
  EllipseObject,
  ArcObject,
  SectorObject,
  AngleObject,
  PolygonObject,
  FunctionObject,
  SliderObject,
} from '@/types/math';
import { commandCircleGeometry } from '@/math/commandBindings';
import { getArcGeometry } from '@/math/geometry';
import { noktaZ, tabanZ, nesnelerin3BMerkezi } from '@/math/zEkseni';
import { compileMathExpression } from '@/math/parser';
import { useWorkspace } from '@/state/WorkspaceContext';
import {
  generateSolidMesh,
  computeFaceArea,
  getSolidExtent,
  getVertexMarkerRadius,
  rotatePoint3D,
} from '@/math/geometry3d';
import {
  donelAciSinirla,
  donelCisimOlustur,
  donelEksenParcasi,
  donelKaynaklari,
  donelMeridyenleri,
  donelOlcuMetni,
  donelTanimiKur,
  varsayilanAralik,
  type DonelSecim,
} from '@/math/donelCisim';
import { cisimOzellikleri, cisimSurgusu, cisimSurgusuOlustur, type CisimOzelligi } from '@/math/cisimBaglari';
import { surguUzunlugu, yeniSurguYerleri } from './surguYerlesimi';
import { aracGorunurMu } from './kademeDuzeyleri';
import { CISIM_SURGU_OLAYI, type CisimSurguIstegi } from './cisimSurguOlayi';
import { useDegerOynatma, hareketAzaltildiMi } from './useDegerOynatma';
import { formatTurkishNumber, koordinatMetni } from '@/math/coordinates';
import { isAnyModalOpen } from '@/components/ui/modalState';
import { workspaceOwnsKeyboard } from './toolShortcuts';
import { KayanCubuk, CubukMetni, CubukAyirici, CubukDugmesi } from './KayanCubuk';
import { BookOpen, X as CarpiSimgesi, ZoomIn, ZoomOut } from 'lucide-react';
import {
  RotateCw,
  RotateCcw,
  Plus,
  Minus,
  Grid3x3,
  Box,
  Sparkles,
  ScanSearch,
  MousePointer,
  Orbit,
  Maximize2,
  FlipHorizontal,
  MoveRight,
  Ruler,
} from 'lucide-react';
import { ViewCube3D } from './ViewCube3D';
import { noktalariOlcekle3B, noktaYaricapiPx, type NoktaBoyutu3B } from './noktaBoyutu3B';
import { ContextMenu, type ContextMenuItem } from './ContextMenu';
import { createId } from '@/state/ids';
import {
  cisimMerkezi,
  cismiDondur,
  donmeyiSifirla,
  cismiOlcekle,
  cismiYansit,
  cismiOtele,
  kopyaAdi,
  seciliAltElemanBilgisi,
  altElemaniOtele,
  altElemaniOlcekle,
  altElemaniDondur,
  OLCEK_EN_AZ,
  OLCEK_EN_COK,
  eksenBirimVektoru,
  type AynaDuzlemi,
} from '@/math/donusum3d';
import { CISIM_RENKLERI, KOPYA_RENGI } from './cisimRenkleri';
import { NESNE_RENGI, NESNE_SECIM_RENGI, NESNE_SECIM_RENGI_KOYU_TEMA } from '@/utils/nesneRenkleri';
import { cisimOlculeriniBirlestir, cismiGorunurKil, hazirOlculuCizimOlculeri, kamerayiSifirla, yerlesimKonumuHesapla } from './cisimYerlesimi';
import { useKademeDuzeyi } from '@/hooks/useKademeDuzeyi';
import { arac3BGorunurMu, gizliSecimBirakilir, kademe2BNesneleri3BdeGosterir, kademe3BEksenleriGosterir, type AyrimDurumu } from './kademeDuzeyleri3B';
import { ILKOKUL_3B_DONUS_YONLERI, ilkokulOlcekNotu, ilkokulOzellikMetni } from './ilkokul3B';
import {
  EtiketDokuOnbellegi,
  ACIK_TEMA_3B,
  ayritOlcusuYazisi,
  dokuAnahtari,
  dokuPikseli,
  eksenEtiketleri3B,
  eksenSayisiKaymasi,
  eksenSayisiKati,
  ekranPikseliOlcegi,
  etiketiCiz,
  etiketOlcusu3B,
  noktaAdiBoslugu,
  noktaAdiCizimi,
  pikseleOturt,
  spriteMerkezi,
  temaRenkleri3B,
  yuzAlaniYazisi,
  type EtiketBilgisi3B,
  type EtiketCapasi,
  type EtiketCizimi,
  type OlcuYazisi3B,
  type Tema3B,
} from './etiket3B';
import { turYaziBoyu, yakinlikOlceklenir, yaziOlcegi3B, type YaziBoyuAyarlari } from '@/math/etiketStandardi';
import { metinDugumleri, metniSeslendir, yazimAyari } from '@/math/matematikYazimi';
import { DEFAULT_STYLE_SETTINGS } from '@/types/workspace';
import { tamSayiOlcuEtkin } from './olcuYuvarlama';
import { MatematikEtiketi } from './MatematikEtiketi';
import {
  surukleAcisi,
  halkaAcisi,
  eksenKamerayaBakiyor,
  halkaDuzlemiAcik,
  eksenEtrafindaAci,
  eulerMetni,
  HAZIR_ACILAR,
  tutamacOlcegi,
  HAZIR_OLCEKLER,
  olcekNotu,
  kutuKoseleri,
  karsiYuz,
  ayritiDegistir,
  ayritOlcumuGorunurlukIster,
  ayritAnahtari,
  ayritOlcusu,
  turkceSayiOku,
  turkceSayiYaz,
  ONCE_CISIM_SECIN,
  hacimAlanMetni,
  AYNA_DUZLEMLERI,
  duzlemEtiketi,
  type OlculenAyrit,
  kameraEtkilesimi,
  ikiParmakKamera,
  parmakCifti,
  CISIM_GEREKEN_ARACLAR,
} from './canvas3dDonusum';
import { yapismaOturumuKur, yapistir, surukleKipi, pikselBasinaBirim, type YapismaOturumu } from '@/math/yapisma3d';
import { kilavuzuGuncelle, kilavuzuTemizle, bosKilavuzDurumu, type KilavuzDurumu } from './yapismaKilavuzu3B';
import { useYapisma3B } from './yapisma3BDurumu';
import { Magnet, Trash2, Settings, Eye, Layers, CircleDot, Play, Pause, Link2, Rotate3d } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  Sabitler                                                                   */
/* -------------------------------------------------------------------------- */

const FOV_DEG = 40;
const GRID_SIZE = 24;
const AXIS_LEN = 16;
const AXIS_Z_POS = 14;
const AXIS_Z_NEG = 6;
const ORBIT_SPEED = 0.45;
const DEFAULT_SOLID_COLOR = NESNE_RENGI.mavi;

const AXIS_COLORS = { x: '#ef4444', y: '#10b981', z: '#3b82f6' } as const;
/** Dönel cisim: dönen bölgenin sınırı (altın) ve bölge kopyalarının yüz tonu; açık / koyu tema */
const DONEL_SINIR_RENGI = { acik: '#b45309', koyu: '#fbbf24' } as const;
const DONEL_BOLGE_RENGI = { acik: '#f59e0b', koyu: '#fcd34d' } as const;
/** Oynat düğmeleri: tam dönüş (0° → 360°) ve tam açılış (0 → 1) süreleri; kısmi yol orantılı kısalır */
const DONEL_OYNATMA_MS = 4500;
const ACINIM_OYNATMA_MS = 2600;
/**
 * Üstteki açınım ve döndürme açısı çubuklarının sıkı biçimi. Tuval genişse (UST_SATIR_EN_AZ) araç düğmeleriyle aynı
 * satırda (top-3); dar tuvalde (2D + 3D yan yana) düğme satırının ve seçim kipinin altında, kısaltılmış içerikle.
 */
const UST_CUBUK_SINIFI =
  '!px-2 !py-1 !gap-1 !rounded-xl [&_button]:!min-h-[28px] [&_button]:!h-7 [&_button]:!px-2 [&_button]:!text-[11px] [&_button]:!rounded-lg [&>div]:!py-0 [&>div]:!pl-1 [&>div]:!pr-1.5 [&>div]:!gap-1.5 [&>div>span]:!h-6 [&>div>span]:!w-6 [&>div>span]:!rounded-lg [&>div>p]:!text-[11px] [&>span]:!h-4';
const UST_SATIR_EN_AZ = 1220;
/** Eksenlerin artı / eksi uzunluğu (dünya birimi): çizgi, ok ucu ve etiketler bunu kullanır */
const EKSEN_UZUNLUKLARI = {
  x: { arti: AXIS_LEN, eksi: AXIS_LEN },
  y: { arti: AXIS_LEN, eksi: AXIS_LEN },
  z: { arti: AXIS_Z_POS, eksi: AXIS_Z_NEG },
} as const;
/** 2B nesneler için taşıma gizmosunun ok uzunluğu (dünya birimi) */
const MATH_GIZMO_LEN = 1.8;
/** Eksen rozetinin sahibi: seçili 2B nesnelerin ortak gizmosu (cisim gizmosunda sahip cismin kimliğidir) */
const EKSEN_ROZETI_NESNE = 'nesne';
const yuvarla2 = (n: number) => Number(n.toFixed(2));

type Axis = 'x' | 'y' | 'z';

/* -------------------------------------------------------------------------- */
/*  Kamera (Camera3D durumundan three.js kamerası)                             */
/* -------------------------------------------------------------------------- */

interface CameraBasis {
  camera: THREE.PerspectiveCamera;
  forward: THREE.Vector3;
  up: THREE.Vector3;
  right: THREE.Vector3;
  target: THREE.Vector3;
  distance: number;
}

/**
 * Mevcut Camera3D durumunu (yaw/pitch/zoom/pan) birebir three.js perspektif
 * kamerasına dönüştürür. Böylece ViewCube, bakış açısı ön ayarları ve
 * kaydırma/yakınlaştırma davranışları eskisiyle aynı kalır.
 */
function buildCameraBasis(cam: Camera3D, width: number, height: number): CameraBasis {
  const yaw = (cam.rotY * Math.PI) / 180;
  const pitch = (cam.rotX * Math.PI) / 180;
  const cp = Math.cos(pitch);
  // POZİTİF rotX kamerayı zeminin ÜSTÜNE çıkarmalıdır (ÜST ön ayarı rotX = +85).
  // camera.position = target - forward · distance olduğundan forward.z = -sin(pitch)
  // olmalı; up da aynı işaretle çevrilir, böylece taban ortonormal kalır.
  const sp = -Math.sin(pitch);
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);

  const forward = new THREE.Vector3(sy * cp, cy * cp, sp);
  const up = new THREE.Vector3(-sy * sp, -cy * sp, cp);
  const right = new THREE.Vector3(cy, -sy, 0);

  const zoom = Math.max(1, cam.zoom);
  const halfFov = ((FOV_DEG / 2) * Math.PI) / 180;
  const distance = (Math.max(1, height) / 2) / (zoom * Math.tan(halfFov));

  const target = new THREE.Vector3()
    .addScaledVector(right, -cam.panX / zoom)
    .addScaledVector(up, cam.panY / zoom);

  const camera = new THREE.PerspectiveCamera(FOV_DEG, Math.max(1, width) / Math.max(1, height), 0.1, 4000);
  camera.position.copy(target).addScaledVector(forward, -distance);
  camera.up.copy(up);
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);

  return { camera, forward, up, right, target, distance };
}

/* -------------------------------------------------------------------------- */
/*  2B GÖRÜNÜM PENCERESİ (izdüşüm)                                             */
/* -------------------------------------------------------------------------- */

/**
 * Kullanıcı, 2026-12-01: "3B görünümde üstten, yandan vs. görünümü 2B olarak görebileceğimiz sağda bir buton olsun …
 * yanda bir kare alan içinde çizecek sadece". Ana görünüm perspektif kalır; sağdaki kare pencereye cisimlerin seçilen
 * yönden DİK İZDÜŞÜMÜ (ortografik) aynı sahneden, tuvalin yalnız o karesine (scissor) çizilir. Kare kareli kâğıttır:
 * birim kareler HTML'de tuvalin arkasındadır (tuval saydam), cisimler üstüne çizilir. Ortaokul "önden, yandan ve
 * üstten görünüm" çizimlerinin karşılığıdır.
 */
export type IzdusumYonu = 'ustten' | 'onden' | 'yandan';

/** Bakış: ekranın sağı (u) ve yukarısı (v) hangi dünya ekseni; kamera nereye bakar (z yukarı) */
const IZDUSUM_YONLERI: Record<IzdusumYonu, { ad: string; ileri: [number, number, number]; yukari: [number, number, number]; u: 'x' | 'y'; v: 'y' | 'z' }> = {
  ustten: { ad: 'Üstten', ileri: [0, 0, -1], yukari: [0, 1, 0], u: 'x', v: 'y' },
  onden: { ad: 'Önden', ileri: [0, 1, 0], yukari: [0, 0, 1], u: 'x', v: 'z' },
  yandan: { ad: 'Yandan', ileri: [-1, 0, 0], yukari: [0, 0, 1], u: 'y', v: 'z' },
};

/** Kare pencerenin dünya çerçevesi: merkez (u, v) ve yarım boy (birim); cisimler payıyla sığar */
export function izdusumCercevesi(kutu: { min: Point3D; max: Point3D } | null, yon: IzdusumYonu): { cu: number; cv: number; h: number } {
  const t = IZDUSUM_YONLERI[yon];
  if (!kutu) return { cu: 0, cv: 0, h: 4 };
  const orta = (a: 'x' | 'y' | 'z') => (kutu.min[a] + kutu.max[a]) / 2;
  const boy = (a: 'x' | 'y' | 'z') => kutu.max[a] - kutu.min[a];
  const h = Math.max(2, Math.ceil((Math.max(boy(t.u), boy(t.v)) / 2) * 1.2 + 0.5));
  return { cu: orta(t.u), cv: orta(t.v), h };
}

function izdusumKamerasi(yon: IzdusumYonu, merkez: THREE.Vector3, h: number): THREE.OrthographicCamera {
  const t = IZDUSUM_YONLERI[yon];
  const kamera = new THREE.OrthographicCamera(-h, h, h, -h, 0.1, 10000);
  const ileri = new THREE.Vector3(...t.ileri);
  kamera.position.copy(merkez).addScaledVector(ileri, -4000);
  kamera.up.set(...t.yukari);
  kamera.lookAt(merkez);
  kamera.updateProjectionMatrix();
  kamera.updateMatrixWorld(true);
  return kamera;
}

function projectToScreen(
  p: Point3D | THREE.Vector3,
  camera: THREE.Camera,
  width: number,
  height: number
): { x: number; y: number; behind: boolean } {
  const v = new THREE.Vector3(p.x, p.y, p.z).project(camera);
  return {
    x: ((v.x + 1) / 2) * width,
    y: ((1 - v.y) / 2) * height,
    behind: v.z > 1 || Number.isNaN(v.z),
  };
}

function clampZoom(z: number): number {
  return Math.max(CAMERA_ZOOM_MIN, Math.min(CAMERA_ZOOM_MAX, z));
}

/* -------------------------------------------------------------------------- */
/*  Yazı etiketleri (Sprite)                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Etiket kurulumunun ortak girdileri: biçim 2B ile aynı standarttan (etiket3B.ts, etiketStandardi.ts) gelir.
 * Dokular tuval örneğinin önbelleğindedir (anahtar: dokuAnahtari); sahne yeniden kurulunca `etiketDokulariniSupur`
 * kullanılmayanları siler.
 */
interface EtiketBaglami {
  onbellek: EtiketDokuOnbellegi<THREE.Texture>;
  /** Stil > Yazı Boyutları (StyleSettings) */
  stil: YaziBoyuAyarlari;
  tema: Tema3B;
  /** Renderer'ın piksel oranı (doku pikseli = ekran pikseli) */
  pikselOrani: number;
  /** Yazı tipi yüklendikçe artar: yedek yazı tipiyle çizilmiş dokular yenilenir */
  yaziSurumu: number;
}

/**
 * 2B standardında etiket sprite'ı. Ekranda sabit piksel boydadır (sizeAttenuation: false); ölçeği, merkezi (çapası) ve
 * eksen sayılarının seyrekliği her karede `etiketleriYerlestir` ile ayarlanır. Eksen yazıları derinlik sınamasına
 * uyar ve saydam yüzeylerden önce çizilir. Nokta adları ise okunabilirlik için ön planda kalır.
 */
function makeLabelSprite(b: EtiketBaglami, cizim: EtiketCizimi, capa: EtiketCapasi): THREE.Sprite {
  const anahtar = dokuAnahtari(cizim, b.pikselOrani, b.yaziSurumu);
  const olcu = etiketOlcusu3B(cizim, b.pikselOrani);
  const map = b.onbellek.al(anahtar, () => {
    const canvas = document.createElement('canvas');
    const piksel = dokuPikseli(olcu, b.pikselOrani);
    canvas.width = piksel.genislik;
    canvas.height = piksel.yukseklik;
    const ctx = canvas.getContext('2d');
    if (ctx) etiketiCiz(ctx, cizim, olcu, b.pikselOrani);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    // Doku ekran pikseline birebir düşer (ölçek 1); küçülürken de en çok 0,67'ye iner: mipmap gerekmez, yazı keskin kalır
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  });
  const eksenEtiketi = cizim.tur === 'eksenSayisi' || cizim.tur === 'eksenAdi' || cizim.tur === 'orijin';
  const material = new THREE.SpriteMaterial({
    map,
    transparent: true,
    depthTest: eksenEtiketi,
    depthWrite: false,
    sizeAttenuation: false,
  });
  const sprite = new THREE.Sprite(material);
  // Saydam yüzeyler derinlik yazmayabilir: eksen yazıları zemin (-10) ile şekiller (0) arasında çizilir.
  sprite.renderOrder = eksenEtiketi ? -1 : 5;
  const bilgi: EtiketBilgisi3B = { anahtar, tur: cizim.tur, olcu, capa };
  sprite.userData.etiket3B = bilgi;
  return sprite;
}

/** Sahnedeki etiketlerin kullanmadığı dokuları GPU'dan siler (stil / tema / ad değişince eskiler birikmesin). */
function etiketDokulariniSupur(scene: THREE.Object3D, onbellek: EtiketDokuOnbellegi<THREE.Texture>): number {
  const kullanilan = new Set<string>();
  scene.traverse((o) => {
    const e = o.userData?.etiket3B as EtiketBilgisi3B | undefined;
    if (e) kullanilan.add(e.anahtar);
  });
  return onbellek.supur(kullanilan);
}

const _etiketKonumu = new THREE.Vector3();
const _etiketFarki = new THREE.Vector3();

/**
 * Her karede (render'dan hemen önce) etiket sprite'larını ekrana oturtur:
 * - boy: dokunun CSS boyu × yazı ölçeği (nokta adı ve ölçüde yaziOlcegi3B, eksenlerde 1) → ekranda 2B ile aynı piksel;
 * - çapa: nokta adı kürenin ekran yarıçapı + 4 px sağ üstte, orijin rozeti 8 px sağ altta, eksen sayısı eksenin yanında;
 * - eksen sayıları: komşular üst üste binmesin diye 2B'deki gibi seyreltilir;
 * - sol üst köşe cihaz pikseline oturur (ölçek 1'de yazı bulanıklaşmaz).
 */
function etiketleriYerlestir(
  scene: THREE.Scene,
  basis: CameraBasis,
  width: number,
  height: number,
  pikselOrani: number,
  yaziOlcegi: number
) {
  const cam = basis.camera;
  const k = ekranPikseliOlcegi(height, FOV_DEG);
  const tanYarim = Math.tan((FOV_DEG * Math.PI) / 360);
  const etiketler: { sprite: THREE.Sprite; e: EtiketBilgisi3B }[] = [];
  const enBuyuk: Record<Axis, { w: number; h: number }> = { x: { w: 0, h: 0 }, y: { w: 0, h: 0 }, z: { w: 0, h: 0 } };
  scene.traverse((o) => {
    const e = o.userData?.etiket3B as EtiketBilgisi3B | undefined;
    if (!e || !(o as THREE.Sprite).isSprite) return;
    etiketler.push({ sprite: o as THREE.Sprite, e });
    if (e.capa.tur === 'eksen') {
      const m = enBuyuk[e.capa.eksen];
      m.w = Math.max(m.w, e.olcu.icGenislik);
      m.h = Math.max(m.h, e.olcu.icYukseklik);
    }
  });
  if (etiketler.length === 0) return;

  // Eksenlerin orijindeki ekran doğrultusu ve birim aralığı (px)
  const orijin = projectToScreen({ x: 0, y: 0, z: 0 }, cam, width, height);
  const eksenler = {} as Record<Axis, { yon: { x: number; y: number }; kat: number }>;
  (['x', 'y', 'z'] as Axis[]).forEach((ax) => {
    const u = projectToScreen({ x: ax === 'x' ? 1 : 0, y: ax === 'y' ? 1 : 0, z: ax === 'z' ? 1 : 0 }, cam, width, height);
    const yon = { x: u.x - orijin.x, y: u.y - orijin.y };
    const birimPx = Math.hypot(yon.x, yon.y);
    const kat = orijin.behind || u.behind ? Number.POSITIVE_INFINITY : eksenSayisiKati(birimPx, yon, enBuyuk[ax].w, enBuyuk[ax].h);
    eksenler[ax] = { yon, kat };
  });

  for (const { sprite, e } of etiketler) {
    const s = yakinlikOlceklenir(e.tur) ? yaziOlcegi : 1;
    const W = e.olcu.genislik * s;
    const H = e.olcu.yukseklik * s;
    sprite.scale.set(W * k, H * k, 1);
    sprite.updateWorldMatrix(true, false);
    _etiketKonumu.setFromMatrixPosition(sprite.matrixWorld);
    const ekran = projectToScreen(_etiketKonumu, cam, width, height);
    let merkez: { x: number; y: number };
    if (e.capa.tur === 'noktaSagUst') {
      const derinlik = _etiketFarki.copy(_etiketKonumu).sub(cam.position).dot(basis.forward);
      const birimPx = derinlik > 1e-6 ? height / 2 / (derinlik * tanYarim) : 0;
      merkez = spriteMerkezi(e, s, { bosluk: noktaAdiBoslugu(e.capa.dunyaYaricapi, birimPx) });
    } else if (e.capa.tur === 'eksen') {
      const d = eksenler[e.capa.eksen];
      sprite.visible = Number.isFinite(d.kat) && Math.abs(Math.round(e.capa.deger)) % d.kat === 0;
      merkez = spriteMerkezi(e, s, { kayma: eksenSayisiKaymasi(d.yon, e.olcu.icGenislik * s, e.olcu.icYukseklik * s) });
    } else {
      merkez = spriteMerkezi(e, s);
    }
    if (!ekran.behind) merkez = pikseleOturt(merkez, ekran, W, H, pikselOrani);
    sprite.center.set(merkez.x, merkez.y);
  }
}

/** "(2, 3, 1)", "(2; 3; 0,5)" — 2B'nin formatCoordinate(pt, 1) biçiminin 3B karşılığı */
const koordinat3B = (x: number, y: number, z: number) =>
  koordinatMetni(formatTurkishNumber(x, 1), formatTurkishNumber(y, 1), formatTurkishNumber(z, 1));

/**
 * Yazı tipinin (Manrope, Roboto Mono) yüklenme sürümü. Tuval 2D yazısı yüklenmemiş yazı tipini yedekle çizer;
 * yüklenince sürüm artar, dokular (anahtarında sürüm var) yeniden çizilir.
 */
const ETIKET_YAZI_TIPLERI = ['700 12px Manrope', '900 12px Manrope', '400 10px Manrope', "900 11px 'Roboto Mono'"];
function useEtiketYaziSurumu(): number {
  const [surum, setSurum] = useState(0);
  useEffect(() => {
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    if (!fonts || typeof fonts.load !== 'function') return;
    let iptal = false;
    Promise.all(ETIKET_YAZI_TIPLERI.map((f) => fonts.load(f).catch(() => [])))
      .then(() => fonts.ready)
      .then(() => {
        if (!iptal) setSurum((s) => s + 1);
      })
      .catch(() => {});
    return () => {
      iptal = true;
    };
  }, []);
  return surum;
}

/* -------------------------------------------------------------------------- */
/*  Sahne yardımcıları                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Bir nesne ağacındaki tüm GPU kaynaklarını serbest bırakır.
 *
 * - InstancedMesh.dispose() ayrıca çağrılır; instanceMatrix tamponu yalnızca bu
 *   yolla serbest kalır (köşe işaretçileri her sürükleme karesinde yeniden kurulur).
 * - Aynı geometri/materyal birden çok çocukta paylaşılabildiği için (ör. köşe
 *   işaretçilerinin core ve halo örnekleri aynı küre geometrisini kullanır) her
 *   kaynak yalnızca bir kez dispose edilir.
 * - Sprite'lar three.js içinde MODÜL DÜZEYİNDE ortak bir geometri paylaşır; onu
 *   dispose etmek sonraki tüm etiketleri bozar, bu yüzden atlanır.
 * - Material.dispose() haritayı (texture) serbest bırakmaz: etiket dokuları tuvalin önbelleğindedir (EtiketDokuOnbellegi),
 *   sahne yeniden kurulunca kullanılmayanlar etiketDokulariniSupur ile silinir.
 */
function disposeObject(obj: THREE.Object3D) {
  const seen = new Set<THREE.BufferGeometry | THREE.Material>();
  obj.traverse((child) => {
    const instanced = child as THREE.InstancedMesh;
    if (instanced.isInstancedMesh) instanced.dispose();

    const mesh = child as THREE.Mesh;
    const isSprite = (child as THREE.Sprite).isSprite === true;
    if (!isSprite && mesh.geometry && !seen.has(mesh.geometry)) {
      seen.add(mesh.geometry);
      mesh.geometry.dispose();
    }

    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    const materials = Array.isArray(mat) ? mat : mat ? [mat] : [];
    materials.forEach((m) => {
      if (!seen.has(m)) {
        seen.add(m);
        m.dispose();
      }
    });
  });
}

function clearGroup(group: THREE.Group) {
  while (group.children.length) {
    const child = group.children[0];
    group.remove(child);
    disposeObject(child);
  }
}

function buildGrid(isDark: boolean): THREE.Group {
  const group = new THREE.Group();
  const minor: number[] = [];
  const major: number[] = [];
  for (let i = -GRID_SIZE; i <= GRID_SIZE; i++) {
    if (i === 0) continue;
    const target = i % 5 === 0 ? major : minor;
    target.push(i, -GRID_SIZE, 0, i, GRID_SIZE, 0);
    target.push(-GRID_SIZE, i, 0, GRID_SIZE, i, 0);
  }
  const makeLines = (arr: number[], color: string, opacity: number) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
    return new THREE.LineSegments(geo, mat);
  };
  group.add(makeLines(minor, isDark ? '#64748b' : '#94a3b8', isDark ? 0.35 : 0.45));
  group.add(makeLines(major, isDark ? '#94a3b8' : '#64748b', isDark ? 0.5 : 0.6));

  // Zemin düzlemi (hafif dolgu, cisimlerin zemine oturduğunu hissettirir)
  const planeGeo = new THREE.PlaneGeometry(GRID_SIZE * 2, GRID_SIZE * 2);
  const planeMat = new THREE.MeshBasicMaterial({
    color: isDark ? '#0f172a' : '#f8fafc',
    transparent: true,
    opacity: isDark ? 0.25 : 0.35,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const plane = new THREE.Mesh(planeGeo, planeMat);
  plane.position.z = -0.002;
  plane.renderOrder = -10;
  group.add(plane);
  return group;
}

function buildAxes(b: EtiketBaglami): THREE.Group {
  const group = new THREE.Group();

  const makeAxis = (dir: Axis, posLen: number, negLen: number) => {
    const color = AXIS_COLORS[dir];
    const vec = (t: number): [number, number, number] =>
      dir === 'x' ? [t, 0, 0] : dir === 'y' ? [0, t, 0] : [0, 0, t];

    const solidGeo = new THREE.BufferGeometry();
    solidGeo.setAttribute('position', new THREE.Float32BufferAttribute([...vec(0), ...vec(posLen)], 3));
    group.add(new THREE.Line(solidGeo, new THREE.LineBasicMaterial({ color })));

    const dashGeo = new THREE.BufferGeometry();
    dashGeo.setAttribute('position', new THREE.Float32BufferAttribute([...vec(0), ...vec(-negLen)], 3));
    const dashLine = new THREE.Line(
      dashGeo,
      new THREE.LineDashedMaterial({ color, dashSize: 0.35, gapSize: 0.25, transparent: true, opacity: 0.6 })
    );
    dashLine.computeLineDistances();
    group.add(dashLine);

    // Ok ucu
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.5, 12),
      new THREE.MeshBasicMaterial({ color })
    );
    const dirVec = new THREE.Vector3(...vec(1));
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirVec);
    cone.position.set(...vec(posLen));
    group.add(cone);

  };

  (['x', 'y', 'z'] as Axis[]).forEach((ax) => makeAxis(ax, EKSEN_UZUNLUKLARI[ax].arti, EKSEN_UZUNLUKLARI[ax].eksi));

  // Orijin
  const origin = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 16, 12),
    new THREE.MeshBasicMaterial({ color: '#2563eb' })
  );
  group.add(origin);

  // Eksen adı rozetleri, eksen sayıları ve orijin rozeti: 2B standardında (etiket3B.eksenEtiketleri3B)
  eksenEtiketleri3B(b.stil, b.tema, AXIS_COLORS, EKSEN_UZUNLUKLARI).forEach((e) => {
    const sprite = makeLabelSprite(b, e.cizim, e.capa);
    sprite.position.set(...e.konum);
    group.add(sprite);
  });

  return group;
}

/** Cismin geometrik merkezi (gizmo ve etiket konumu için); döndürülmüş cisimde de doğru yere düşer. */
function getSolidCenter(solid: Solid3DObject): THREE.Vector3 {
  const c = cisimMerkezi(solid);
  return new THREE.Vector3(c.x, c.y, c.z);
}

function dedupeVertices(vertices: Point3D[]): Point3D[] {
  const seen = new Set<string>();
  const out: Point3D[] = [];
  vertices.forEach((v) => {
    const key = `${v.x.toFixed(4)}|${v.y.toFixed(4)}|${v.z.toFixed(4)}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(v);
    }
  });
  return out;
}

interface BuiltSolid {
  group: THREE.Group;
  faceMesh: THREE.Mesh;
  triToFace: number[];
  /** Ayrıt çizgileri (Uzunluk Ölçme aracı bunlara ışın atar); ayrıtlar çizilmiyorsa null */
  edgeLines: THREE.LineSegments | null;
  vertexMesh: THREE.InstancedMesh | null;
  vertexIndices: number[];
}

/**
 * Bir katı cismi three.js nesnelerine dönüştürür (yüzler, ayrıtlar, köşe işaretçileri).
 * Geometri, mevcut generateSolidMesh motorundan üretilir; böylece açınım animasyonu
 * ve tüm cisim tipleri eskisiyle birebir aynı biçimde çalışır.
 */
function buildSolid(
  solid: Solid3DObject,
  opts: {
    selected: boolean;
    showFaces: boolean;
    showEdges: boolean;
    showVertices: boolean;
    isDark: boolean;
    zoom: number;
    /** Tuvalin piksel boyutu: verilirse dönel cismin bölge sınırı kalın çizgiyle (Line2) çizilir */
    cozunurluk?: { width: number; height: number };
  }
): BuiltSolid {
  const group = new THREE.Group();
  group.userData = { solidId: solid.id };
  const mesh = generateSolidMesh(solid);
  const donel = solid.type === 'donel';
  // Küre ve dönel cismin eğri yüzeyi düzgün gölgelenir (dönel ağda yüzeyin köşeleri ayrı köşelerle keskin kalır)
  const smooth = solid.type === 'sphere' || donel;
  const baseColor = new THREE.Color(solid.color || DEFAULT_SOLID_COLOR);
  const highlight = new THREE.Color(opts.isDark ? NESNE_SECIM_RENGI_KOYU_TEMA : NESNE_SECIM_RENGI);
  // Köşe ve ayrıtlar gövdenin tonunu izler; özel gövde ve yüz renkleri saklandığı gibi kalır.
  const outlineColor = baseColor.clone().lerp(new THREE.Color(opts.isDark ? '#edf5f7' : '#182f40'), opts.isDark ? 0.38 : 0.5);

  // --- Yüzler ---
  const geometry = new THREE.BufferGeometry();
  const triToFace: number[] = [];

  if (smooth) {
    const positions = new Float32Array(mesh.vertices.length * 3);
    const colors = new Float32Array(mesh.vertices.length * 3);
    mesh.vertices.forEach((v, i) => {
      positions[i * 3] = v.x;
      positions[i * 3 + 1] = v.y;
      positions[i * 3 + 2] = v.z;
      colors[i * 3] = baseColor.r;
      colors[i * 3 + 1] = baseColor.g;
      colors[i * 3 + 2] = baseColor.b;
    });
    const indices: number[] = [];
    // Dönel cisim: yanal yüzey cismin renginde, dönen bölgenin kopyaları (ilk ve son konum) altın tonlu; yüz renkleri ve
    // seçili yüz köşe rengiyle verilir (yanal yüzey ile bölge kopyaları köşe paylaşmaz)
    const yuzRengi = new Map<number, THREE.Color>();
    const bolgeRengi = baseColor.clone().lerp(new THREE.Color(DONEL_BOLGE_RENGI[opts.isDark ? 'koyu' : 'acik']), 0.7);
    mesh.faces.forEach((face, fIdx) => {
      const idx = face.vertexIndices;
      const kimlik = face.faceIndex ?? fIdx;
      for (let i = 1; i < idx.length - 1; i++) {
        indices.push(idx[0], idx[i], idx[i + 1]);
        triToFace.push(kimlik);
      }
      if (!donel) return;
      let col = yuzRengi.get(kimlik);
      if (!col) {
        const ozel = solid.faceColors?.[kimlik];
        col = ozel ? new THREE.Color(ozel) : kimlik === 0 ? baseColor.clone() : bolgeRengi.clone();
        if (solid.selectedFaceIndex === kimlik) col.lerp(highlight, 0.38);
        yuzRengi.set(kimlik, col);
      }
      for (const vi of idx) {
        colors[vi * 3] = col.r;
        colors[vi * 3 + 1] = col.g;
        colors[vi * 3 + 2] = col.b;
      }
    });
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setIndex(indices);
  } else {
    const positions: number[] = [];
    const colors: number[] = [];
    mesh.faces.forEach((face, fIdx) => {
      const origFIdx = face.faceIndex ?? fIdx;
      const custom = solid.faceColors?.[origFIdx];
      const col = custom ? new THREE.Color(custom) : baseColor.clone();
      if (solid.selectedFaceIndex === origFIdx) col.lerp(highlight, 0.38);
      const idx = face.vertexIndices;
      for (let i = 1; i < idx.length - 1; i++) {
        const tri = [mesh.vertices[idx[0]], mesh.vertices[idx[i]], mesh.vertices[idx[i + 1]]];
        if (tri.some((v) => !v)) continue;
        tri.forEach((v) => {
          positions.push(v.x, v.y, v.z);
          colors.push(col.r, col.g, col.b);
        });
        triToFace.push(face.faceIndex ?? fIdx);
      }
    });
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  }
  geometry.computeVertexNormals();

  const opacity = typeof solid.opacity === 'number' ? solid.opacity : 0.85;
  const faceMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    transparent: opacity < 0.995,
    opacity,
    side: THREE.DoubleSide,
    flatShading: !smooth,
    roughness: 0.78,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  faceMaterial.visible = opts.showFaces;
  const faceMesh = new THREE.Mesh(geometry, faceMaterial);
  faceMesh.userData = { solidId: solid.id, kind: 'face' };
  group.add(faceMesh);

  // --- Ayrıtlar ---
  let edgeLines: THREE.LineSegments | null = null;
  if (opts.showEdges && mesh.edges.length > 0) {
    const edgePositions: number[] = [];
    // Eksik köşeli ayrıt atlanırsa çizgi dizini ile mesh.edges dizini kayar; ölçme için sıra korunur
    mesh.edges.forEach((e) => {
      const a = mesh.vertices[e.startIdx] || { x: 0, y: 0, z: 0 };
      const b = mesh.vertices[e.endIdx] || a;
      edgePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    });
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));
    const edgeColor = opts.selected ? highlight : outlineColor;
    const edgeMat = new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: 0.95 });
    const edges = new THREE.LineSegments(edgeGeo, edgeMat);
    edges.renderOrder = 2;
    edges.userData = { solidId: solid.id, kind: 'edge' };
    group.add(edges);
    edgeLines = edges;
  }

  // --- Köşe (pivot) işaretçileri: boyutu cismin ebadına göre ölçeklenir ---
  let vertexMesh: THREE.InstancedMesh | null = null;
  let vertexIndices: number[] = [];
  const aktifKoseler = new Set<number>();
  mesh.faces.forEach((f) => f.vertexIndices.forEach((vi) => aktifKoseler.add(vi)));
  let markerIndices: number[] = [];
  if (opts.showVertices) {
    let markerPoints: Point3D[] = [];
    if (solid.type === 'cone') {
      const sonIdx = mesh.vertices.length - 1;
      if (sonIdx >= 0 && aktifKoseler.has(sonIdx)) {
        markerPoints = [mesh.vertices[sonIdx]];
        markerIndices = [sonIdx];
      }
    } else if (solid.type !== 'sphere' && solid.type !== 'cylinder' && !donel) {
      const gorulen = new Set<string>();
      mesh.vertices.forEach((v, idx) => {
        if (!aktifKoseler.has(idx)) return;
        const k = `${v.x.toFixed(4)}|${v.y.toFixed(4)}|${v.z.toFixed(4)}`;
        if (!gorulen.has(k)) {
          gorulen.add(k);
          markerPoints.push(v);
          markerIndices.push(idx);
        }
      });
    }

    if (markerPoints.length > 0) {
      // Yarıçap cismin boyutuyla orantılı; ayrıca ekranda çok küçülüp kaybolmasın,
      // çok büyüyüp cismi yutmasın diye kamera yakınlığına göre kıstırılır.
      const r = getVertexMarkerRadius(solid, opts.zoom);
      const sphereGeo = new THREE.SphereGeometry(1, 14, 10);
      const coreMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.78,
        metalness: 0,
      });
      const haloMat = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.BackSide });

      const core = new THREE.InstancedMesh(sphereGeo, coreMat, markerPoints.length);
      const halo = new THREE.InstancedMesh(sphereGeo, haloMat, markerPoints.length);
      const m = new THREE.Matrix4();
      const seciliKose = typeof solid.selectedVertexIndex === 'number' ? mesh.vertices[solid.selectedVertexIndex] : undefined;
      const koseSecimRengi = new THREE.Color('#f59e0b');
      const varsayilanRenk = opts.selected ? highlight : outlineColor;
      markerPoints.forEach((p, i) => {
        const seciliMi =
          solid.selectedVertexIndex === markerIndices[i] ||
          Boolean(seciliKose && Math.hypot(p.x - seciliKose.x, p.y - seciliKose.y, p.z - seciliKose.z) < 1e-4);
        const olcek = seciliMi ? r * 1.45 : r;
        core.setColorAt(i, seciliMi ? koseSecimRengi : varsayilanRenk);
        m.makeScale(olcek, olcek, olcek).setPosition(p.x, p.y, p.z);
        core.setMatrixAt(i, m);
        m.makeScale(r * 1.3, r * 1.3, r * 1.3).setPosition(p.x, p.y, p.z);
        halo.setMatrixAt(i, m);
      });
      core.instanceMatrix.needsUpdate = true;
      halo.instanceMatrix.needsUpdate = true;
      core.renderOrder = 3;
      halo.renderOrder = 3;
      core.userData = { solidId: solid.id, kind: 'vertex' };
      halo.userData = { solidId: solid.id, kind: 'vertex' };
      group.add(halo);
      if (core.instanceColor) core.instanceColor.needsUpdate = true;
      group.add(core);
      vertexMesh = core;
      vertexIndices = markerIndices;
    }
  }

  // Dönel cisim: dönen bölgenin sınırı ilk (0°) ve son (θ) konumda altın renkli; dönme ekseni eksen renginde kesikli.
  // Tıklanmaz (yalnız yüzler ve ayrıtlar seçilir).
  if (donel && solid.donel) {
    const dunya = (p: Point3D) => {
      const r = rotatePoint3D(p, solid.rotation);
      return new THREE.Vector3(r.x + solid.position.x, r.y + solid.position.y, r.z + solid.position.z);
    };
    const sinirRengi = DONEL_SINIR_RENGI[opts.isDark ? 'koyu' : 'acik'];
    donelMeridyenleri(solid.donel).forEach((cizgi) => {
      const noktalar = cizgi.map(dunya);
      let sinir: THREE.Object3D;
      if (opts.cozunurluk) {
        // Kalın çizgi (ekranda sabit 2,5 px): ince WebGL çizgisi eğri yüzeyin üstünde kayboluyordu
        const geo = new LineGeometry();
        geo.setPositions(noktalar.flatMap((v) => [v.x, v.y, v.z]));
        const mat = new LineMaterial({ color: sinirRengi, linewidth: 2.5, transparent: true, opacity: 0.95 });
        mat.resolution.set(opts.cozunurluk.width, opts.cozunurluk.height);
        const kalin = new Line2(geo, mat);
        kalin.computeLineDistances();
        sinir = kalin;
      } else {
        sinir = new THREE.Line(new THREE.BufferGeometry().setFromPoints(noktalar), new THREE.LineBasicMaterial({ color: sinirRengi, transparent: true, opacity: 0.95 }));
      }
      sinir.renderOrder = 4;
      sinir.raycast = () => {};
      group.add(sinir);
    });
    const [eksenA, eksenB] = donelEksenParcasi(solid.donel);
    const eksen = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([dunya(eksenA), dunya(eksenB)]),
      new THREE.LineDashedMaterial({ color: AXIS_COLORS[solid.donel.eksen], dashSize: 0.3, gapSize: 0.2, transparent: true, opacity: 0.95 })
    );
    eksen.computeLineDistances();
    eksen.renderOrder = 4;
    eksen.raycast = () => {};
    group.add(eksen);
  }

  return { group, faceMesh, triToFace, edgeLines, vertexMesh, vertexIndices };
}

/** Gizmo boyutu: cismin en büyük boyutuyla orantılı, makul sınırlar içinde */
function gizmoLen(solid: Solid3DObject): number {
  return Math.min(4.5, Math.max(1.4, getSolidExtent(solid) * 0.5 + 0.5));
}

/**
 * Döndürme gizmosu: cismin merkezinde üç eksen halkası (x kırmızı, y yeşil, z mavi). Halka sürüklenince
 * cisim yalnız o eksen etrafında döner; halkalar derinlik sınaması yapmaz, böylece cismin içinden de görünür.
 */
function buildRotateGizmo(center: THREE.Vector3, radius: number): THREE.Group {
  const group = new THREE.Group();
  const tube = Math.max(0.03, radius * 0.028);
  (['x', 'y', 'z'] as Axis[]).forEach((axis) => {
    const mat = new THREE.MeshBasicMaterial({ color: AXIS_COLORS[axis], depthTest: false, transparent: true, opacity: 0.9 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 10, 72), mat);
    // Torus xy düzlemindedir (normali z); x ve y halkaları normalleri o eksene gelecek biçimde çevrilir
    if (axis === 'x') ring.rotation.y = Math.PI / 2;
    if (axis === 'y') ring.rotation.x = Math.PI / 2;
    ring.position.copy(center);
    ring.renderOrder = 20;
    ring.userData = { rotateAxis: axis };

    // Görünmez ama kalın yakalama halkası
    const grab = new THREE.Mesh(new THREE.TorusGeometry(radius, tube * 4, 8, 48), new THREE.MeshBasicMaterial({ visible: false }));
    grab.rotation.copy(ring.rotation);
    grab.position.copy(center);
    grab.userData = { rotateAxis: axis };
    group.add(ring, grab);
  });
  const centerBall = new THREE.Mesh(
    new THREE.SphereGeometry(tube * 2.4, 14, 10),
    new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false })
  );
  centerBall.position.copy(center);
  centerBall.renderOrder = 22;
  group.add(centerBall);
  return group;
}

/** Büyüt / küçült tutamaçları: sınır kutusunun köşelerinde küçük küpler */
function buildScaleHandles(corners: Point3D[], size: number): THREE.Group {
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(size, size, size);
  const mat = new THREE.MeshBasicMaterial({ color: '#f59e0b', depthTest: false });
  const edgeMat = new THREE.LineBasicMaterial({ color: '#78350f', depthTest: false });
  const grabGeo = new THREE.BoxGeometry(size * 2.6, size * 2.6, size * 2.6);
  const grabMat = new THREE.MeshBasicMaterial({ visible: false });
  corners.forEach((c) => {
    const cube = new THREE.Mesh(geo, mat);
    cube.position.set(c.x, c.y, c.z);
    cube.renderOrder = 21;
    cube.userData = { scaleHandle: true };
    const outline = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
    outline.position.copy(cube.position);
    outline.renderOrder = 22;
    outline.raycast = () => {};
    const grab = new THREE.Mesh(grabGeo, grabMat);
    grab.position.copy(cube.position);
    grab.userData = { scaleHandle: true };
    group.add(cube, outline, grab);
  });
  return group;
}

/** Yansıtma aracı etkinken seçili ayna düzlemi: yarı saydam kenarlı kare */
function buildMirrorPlane(duzlem: AynaDuzlemi, seviye: number, merkez: Point3D, boyut: number): THREE.Group {
  const group = new THREE.Group();
  const dik = duzlem === 'yz' ? 'x' : duzlem === 'xz' ? 'y' : 'z';
  const color = AXIS_COLORS[dik];
  const geo = new THREE.PlaneGeometry(boyut, boyut);
  const plane = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.15, side: THREE.DoubleSide, depthWrite: false })
  );
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.8 }));
  [plane, edges].forEach((o) => {
    if (dik === 'x') o.rotation.y = Math.PI / 2;
    if (dik === 'y') o.rotation.x = Math.PI / 2;
    o.position.set(dik === 'x' ? seviye : merkez.x, dik === 'y' ? seviye : merkez.y, dik === 'z' ? seviye : merkez.z);
    o.raycast = () => {};
    o.renderOrder = 1;
  });
  group.add(plane, edges);
  return group;
}

/**
 * Öteleme oku: özgün cismin merkezinden kopyanın merkezine (mor). Kendi geometrisiyle kurulur; THREE.ArrowHelper
 * modül düzeyinde paylaşılan geometri kullandığından clearGroup'taki dispose sonraki okları etkilerdi.
 */
function buildOtelemeOku(a: THREE.Vector3, b: THREE.Vector3): THREE.Group {
  const group = new THREE.Group();
  const dir = b.clone().sub(a);
  const len = dir.length();
  if (len < 1e-6) return group;
  dir.divideScalar(len);
  const basUzunluk = Math.min(0.8, len * 0.25);
  const basYaricap = Math.min(0.2, len * 0.06);
  const govde = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([a, a.clone().addScaledVector(dir, len - basUzunluk)]),
    new THREE.LineBasicMaterial({ color: KOPYA_RENGI, depthTest: false })
  );
  govde.renderOrder = 20;
  const bas = new THREE.Mesh(new THREE.ConeGeometry(basYaricap, basUzunluk, 14), new THREE.MeshBasicMaterial({ color: KOPYA_RENGI, depthTest: false }));
  bas.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  bas.position.copy(a).addScaledVector(dir, len - basUzunluk / 2);
  bas.renderOrder = 20;
  group.add(govde, bas);
  group.traverse((o) => {
    o.raycast = () => {};
  });
  return group;
}

/** Taşıma gizmosu: oklar ve merkez tutamacı; uzunluk cismin ebadıyla orantılı */
/**
 * Taşıma gizmosu: ince gövdeli, küçük başlı üç ok ve ortada küçük bir tutamaç. Oklar kalın değil zarif
 * olsun diye gövde yarıçapı cismin ölçüsünün ~%1,8'i, baş uzunluğu ok boyunun %20'sidir; yakalama alanı
 * yine geniştir (görünmez tutamaç).
 */
function buildGizmo(center: THREE.Vector3, len: number): THREE.Group {
  const group = new THREE.Group();
  const r = Math.max(0.022, len * 0.018);

  (['x', 'y', 'z'] as Axis[]).forEach((axis) => {
    const dir = new THREE.Vector3().copy(eksenBirimVektoru(axis));
    const mat = new THREE.MeshBasicMaterial({ color: AXIS_COLORS[axis], depthTest: false, transparent: true, opacity: 0.9 });

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len * 0.76, 12), mat);
    shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    shaft.position.copy(center).addScaledVector(dir, len * 0.38);
    shaft.userData = { gizmoAxis: axis };
    shaft.renderOrder = 20;

    const head = new THREE.Mesh(new THREE.ConeGeometry(r * 2.4, len * 0.2, 16), mat);
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    head.position.copy(center).addScaledVector(dir, len * 0.86);
    head.userData = { gizmoAxis: axis };
    head.renderOrder = 20;

    // Görünmez ama tıklanabilir geniş tutamaç (küçük cisimlerde yakalamayı kolaylaştırır)
    const grab = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 3.5, r * 3.5, len, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    grab.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    grab.position.copy(center).addScaledVector(dir, len * 0.5);
    grab.userData = { gizmoAxis: axis };

    group.add(shaft, head, grab);
  });

  const centerHalo = new THREE.Mesh(
    new THREE.SphereGeometry(r * 2.2, 16, 12),
    new THREE.MeshBasicMaterial({ color: '#15302d', depthTest: false, side: THREE.BackSide, transparent: true, opacity: 0.8 })
  );
  centerHalo.position.copy(center);
  centerHalo.renderOrder = 21;
  centerHalo.userData = { gizmoAxis: 'free' };
  const centerBall = new THREE.Mesh(
    new THREE.SphereGeometry(r * 1.7, 16, 12),
    new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false })
  );
  centerBall.position.copy(center);
  centerBall.renderOrder = 22;
  centerBall.userData = { gizmoAxis: 'free' };
  group.add(centerHalo, centerBall);

  return group;
}

/** 3B'de taşınabilecek seçili 2B nesneler: kilitliler ve fonksiyon grafikleri hariç. */
function tasinabilir2B(objects: MathObject[], ids: string[]): string[] {
  return ids.filter((id) => {
    const o = objects.find((x) => x.id === id);
    return !!o && !o.locked && o.type !== 'function';
  });
}

/** Seçili 2B nesnelerin ortak gizmosunun merkezi; taşınabilir nesne yoksa null. */
function mathGizmoMerkezi(objects: MathObject[], ids: string[]) {
  const movable = tasinabilir2B(objects, ids);
  return movable.length > 0 ? nesnelerin3BMerkezi(objects, movable) : null;
}

/* -------------------------------------------------------------------------- */
/*  2D Matematik Nesnelerini 3D Uzayda Çizme (Ortak Matematiksel Model)       */
/* -------------------------------------------------------------------------- */

function buildMathObjects3D(
  objects: MathObject[],
  selectedObjectIds: string[],
  isDark: boolean,
  etiket: EtiketBaglami & { koordinatGoster: boolean; noktaYaricapi: number }
): THREE.Group {
  const group = new THREE.Group();
  const pointsById = new Map(
    objects.filter((o) => o.type === 'point').map((p) => [p.id, p as PointObject])
  );
  const zOf = (id: string) => noktaZ(pointsById.get(id));
  const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const nv = (p: PointObject) => new THREE.Vector3(p.x, p.y, noktaZ(p));
  const cizgi = (pts: THREE.Vector3[], color: string) =>
    new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color }));
  const yuzey = (konumlar: number[], color: string, opacity: number) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(konumlar, 3));
    geo.computeVertexNormals();
    return new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, roughness: 0.78, depthWrite: false })
    );
  };

  const sliderScope: Record<string, number> = {};
  objects.forEach((o) => {
    if (o.type === 'slider') {
      const s = o as SliderObject;
      sliderScope[s.variableName] = s.value;
    }
  });

  for (const obj of objects) {
    if (obj.visible === false) continue;
    const isSelected = selectedObjectIds.includes(obj.id);
    const colorHex = obj.color || NESNE_RENGI.mavi;
    const ilkCocuk = group.children.length;

    switch (obj.type) {
      case 'point': {
        const pt = obj as PointObject;
        const pz = noktaZ(pt);
        const ptGroup = new THREE.Group();
        const yaricapPx = noktaYaricapiPx(pt.size, etiket.noktaYaricapi, isSelected);
        const boyut: NoktaBoyutu3B = { yaricapPx };
        const geo = new THREE.SphereGeometry(1, 16, 16);
        const mat = new THREE.MeshStandardMaterial({
          color: colorHex,
          roughness: 0.78,
          metalness: 0,
          emissive: isSelected ? colorHex : '#000000',
          emissiveIntensity: isSelected ? 0.12 : 0,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(pt.x, pt.y, pz);
        mesh.userData.noktaBoyutu3B = boyut;
        ptGroup.add(mesh);

        // Küçük nokta işareti, görünmez ve ekranda sabit boyutlu bir alanla kolayca seçilebilir.
        const yakalayici = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ visible: false }));
        yakalayici.position.copy(mesh.position);
        yakalayici.userData.noktaBoyutu3B = { yaricapPx: Math.max(12, yaricapPx) } satisfies NoktaBoyutu3B;
        ptGroup.add(yakalayici);

        // Nokta adı 2B ile aynı: "Etiketi göster" (showLabel) kapalıysa yazılmaz; ön plan rengi, kalın, alt indis (A₁),
        // kesme işareti (B′), hafif gölge; koordinat açıksa yanında soluk "(x; y; z)". Seçimde rengi değişmez (2B'de de).
        if (pt.showLabel && pt.label) {
          const cizim = noktaAdiCizimi(pt.label, etiket.stil, etiket.tema, etiket.koordinatGoster ? koordinat3B(pt.x, pt.y, pz) : null);
          // Dünya yarıçapı her karede noktayla birlikte güncellenir; yazı da küçülen küreyi izler.
          const sprite = makeLabelSprite(etiket, cizim, { tur: 'noktaSagUst', dunyaYaricapi: 0 });
          boyut.etiket = sprite.userData.etiket3B as EtiketBilgisi3B;
          sprite.position.set(pt.x, pt.y, pz);
          ptGroup.add(sprite);
        }
        // Havadaki noktadan zemine kesikli dikme: yüksekliği okumayı kolaylaştırır (tıklanmaz)
        if (Math.abs(pz) > 1e-6) {
          const dikme = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([v3(pt.x, pt.y, 0), v3(pt.x, pt.y, pz)]),
            new THREE.LineDashedMaterial({ color: colorHex, dashSize: 0.18, gapSize: 0.12, transparent: true, opacity: 0.55 })
          );
          dikme.computeLineDistances();
          dikme.raycast = () => {};
          ptGroup.add(dikme);
        }
        group.add(ptGroup);
        break;
      }
      case 'segment': {
        const seg = obj as SegmentObject;
        const p1 = pointsById.get(seg.startPointId);
        const p2 = pointsById.get(seg.endPointId);
        if (!p1 || !p2) break;
        group.add(cizgi([nv(p1), nv(p2)], colorHex));
        break;
      }
      case 'line':
      case 'ray': {
        const l = obj as LineObject | RayObject;
        const p1 = pointsById.get(l.type === 'line' ? l.point1Id : l.startPointId);
        const p2 = pointsById.get(l.type === 'line' ? l.point2Id : l.throughPointId);
        if (!p1 || !p2) break;
        const a = nv(p1);
        const b = nv(p2);
        const yon = b.clone().sub(a);
        const len = yon.length();
        if (len < 1e-6) break;
        yon.divideScalar(len);
        const bas = l.type === 'line' ? a.clone().addScaledVector(yon, -30) : a;
        group.add(cizgi([bas, b.clone().addScaledVector(yon, 30)], colorHex));
        break;
      }
      case 'circle': {
        const circ = obj as CircleObject;
        let geo2: { center: Point2D; radius: number } | null = null;
        try {
          geo2 = commandCircleGeometry(circ, (id) => {
            const p = pointsById.get(id);
            if (!p) throw new Error('eksik nokta');
            return p;
          });
        } catch {
          geo2 = null;
        }
        if (!geo2 || !(geo2.radius > 0)) break;
        const cz = tabanZ(circ, zOf);
        const curve = new THREE.EllipseCurve(geo2.center.x, geo2.center.y, geo2.radius, geo2.radius, 0, 2 * Math.PI, false, 0);
        group.add(cizgi(curve.getPoints(64).map((p) => v3(p.x, p.y, cz)), colorHex));
        break;
      }
      case 'ellipse': {
        const el = obj as EllipseObject;
        const c = pointsById.get(el.centerPointId);
        if (!c || !(el.radiusX > 0) || !(el.radiusY > 0)) break;
        const cz = noktaZ(c);
        const rot = ((el.rotation ?? 0) * Math.PI) / 180;
        const curve = new THREE.EllipseCurve(c.x, c.y, el.radiusX, el.radiusY, 0, 2 * Math.PI, false, rot);
        group.add(cizgi(curve.getPoints(72).map((p) => v3(p.x, p.y, cz)), colorHex));
        break;
      }
      case 'arc':
      case 'sector': {
        const a = obj as ArcObject | SectorObject;
        const c = pointsById.get(a.centerPointId);
        const s = pointsById.get(a.startPointId);
        const d = pointsById.get(a.directionPointId);
        if (!c || !s || !d) break;
        const g = getArcGeometry(c, s, d);
        if (!g) break;
        const cz = noktaZ(c);
        const yay: THREE.Vector3[] = [];
        const adim = Math.max(8, Math.ceil((g.sweep / (2 * Math.PI)) * 64));
        for (let i = 0; i <= adim; i++) {
          const t = g.startAngle + (g.sweep * i) / adim;
          yay.push(v3(c.x + g.radius * Math.cos(t), c.y + g.radius * Math.sin(t), cz));
        }
        if (a.type === 'arc') {
          group.add(cizgi(yay, colorHex));
          break;
        }
        const merkez = v3(c.x, c.y, cz);
        group.add(cizgi([merkez, ...yay, merkez], colorHex));
        const konumlar: number[] = [];
        for (let i = 0; i < yay.length - 1; i++) {
          konumlar.push(merkez.x, merkez.y, merkez.z, yay[i].x, yay[i].y, yay[i].z, yay[i + 1].x, yay[i + 1].y, yay[i + 1].z);
        }
        group.add(yuzey(konumlar, a.fillColor || colorHex, a.fillOpacity ?? 0.3));
        break;
      }
      case 'angle': {
        const an = obj as AngleObject;
        const p1 = pointsById.get(an.point1Id);
        const v = pointsById.get(an.vertexPointId);
        const p3 = pointsById.get(an.point3Id);
        if (!p1 || !v || !p3) break;
        const o = nv(v);
        const u1 = nv(p1).sub(o);
        const u3 = nv(p3).sub(o);
        if (u1.lengthSq() < 1e-12 || u3.lengthSq() < 1e-12) break;
        u1.normalize();
        u3.normalize();
        const aci = u1.angleTo(u3);
        if (!(aci > 1e-6) || aci > Math.PI - 1e-6) break;
        const r = 0.8;
        const yay: THREE.Vector3[] = [];
        // Kollar arasındaki açı yayı; kollar farklı yüksekliklerde olsa da kendi düzlemlerinde çizilir
        for (let i = 0; i <= 24; i++) {
          const t = i / 24;
          const w = new THREE.Vector3()
            .addScaledVector(u1, Math.sin((1 - t) * aci) / Math.sin(aci))
            .addScaledVector(u3, Math.sin(t * aci) / Math.sin(aci));
          yay.push(o.clone().addScaledVector(w.normalize(), r));
        }
        group.add(cizgi(yay, colorHex));
        const konumlar: number[] = [];
        for (let i = 0; i < yay.length - 1; i++) {
          konumlar.push(o.x, o.y, o.z, yay[i].x, yay[i].y, yay[i].z, yay[i + 1].x, yay[i + 1].y, yay[i + 1].z);
        }
        group.add(yuzey(konumlar, colorHex, 0.25));
        break;
      }
      case 'polygon': {
        const poly = obj as PolygonObject;
        const pts = poly.pointIds.map((id) => pointsById.get(id)).filter(Boolean) as PointObject[];
        if (pts.length < 3) break;

        // Kenarlar (köşeler kendi z'lerinde)
        const edgePts = pts.map(nv);
        group.add(cizgi([...edgePts, edgePts[0]], colorHex));

        // Yüzey: xy izdüşümünde üçgenlenir, köşeler 3B konumlarıyla yerleştirilir
        const kontur = pts.map((p) => new THREE.Vector2(p.x, p.y));
        const ucgenler = THREE.ShapeUtils.triangulateShape(kontur, []);
        const konumlar: number[] = [];
        ucgenler.forEach((tri) => tri.forEach((i) => konumlar.push(edgePts[i].x, edgePts[i].y, edgePts[i].z)));
        if (konumlar.length > 0) group.add(yuzey(konumlar, poly.fillColor || colorHex, poly.fillOpacity ?? 0.3));
        break;
      }
      case 'function': {
        const fn = obj as FunctionObject;
        const compiled = compileMathExpression(fn.expression);
        if (!compiled) break;

        const curvePts: THREE.Vector3[] = [];
        const step = 0.15;
        for (let x = -15; x <= 15; x += step) {
          try {
            const y = compiled(x, sliderScope);
            if (Number.isFinite(y) && Math.abs(y) < 50) {
              curvePts.push(new THREE.Vector3(x, y, 0));
            }
          } catch {
            // Tanımsız noktaları atla
          }
        }
        if (curvePts.length > 1) {
          const geo = new THREE.BufferGeometry().setFromPoints(curvePts);
          const mat = new THREE.LineBasicMaterial({
            color: colorHex,
          });
          const egri = new THREE.Line(geo, mat);
          // Taşınmaz (mathObjectId yok) ama Dönel Cisim aracı ve sağ tık menüsü grafiği bulabilsin
          egri.userData = { fonksiyonId: fn.id };
          group.add(egri);
        }
        break;
      }
    }

    // 3B'de "Cismi Seç / Taşı" ile tıklanıp sürüklenebilsin diye 2B nesnenin
    // parçalarına kimliği yazılır (fonksiyon grafiği öteleme ile taşınmaz).
    if (obj.type !== 'function') {
      for (let i = ilkCocuk; i < group.children.length; i++) {
        group.children[i].traverse((o) => {
          o.userData = { ...o.userData, mathObjectId: obj.id };
          // Seçili çizgisel nesneler, 2B ile aynı turkuaz vurguyu kullanır.
          if (isSelected && o instanceof THREE.Line && o.material instanceof THREE.LineBasicMaterial) {
            o.material.color.set(isDark ? NESNE_SECIM_RENGI_KOYU_TEMA : NESNE_SECIM_RENGI);
          }
        });
      }
    }
  }

  return group;
}

/* -------------------------------------------------------------------------- */
/*  Bileşen                                                                    */
/* -------------------------------------------------------------------------- */

interface Canvas3DProps {
  solids: Solid3DObject[];
  /**
   * 2B çizimden gelen nesneler (nokta, çember, fonksiyon…) sahnede gösterilsin, seçilip taşınsın mı? Verilmezse kademeden:
   * ilkokul ve ortaokulda hayır (kademeDuzeyleri3B.kademe2BNesneleri3BdeGosterir: 2B ve 3B nesne kümeleri ayrı), lisede evet.
   */
  goster2BNesneler?: boolean;
  selectedSolidId: string | null;
  selectedSolidIds?: string[];
  activeTool: Tool3DMode;
  camera: Camera3D;
  showGlobalVertices: boolean;
  showGlobalEdges: boolean;
  showGlobalFaces: boolean;
  setShowGlobalVertices?: (val: boolean) => void;
  setShowGlobalEdges?: (val: boolean) => void;
  setShowGlobalFaces?: (val: boolean) => void;
  onResetView?: () => void;
  onSetCameraPreset?: (preset: 'isometric' | 'front' | 'back' | 'top' | 'bottom' | 'right' | 'left' | 'side') => void;
  setCamera: React.Dispatch<React.SetStateAction<Camera3D>>;
  onSelectSolid: (id: string | null) => void;
  onSelectSolids?: (ids: string[]) => void;
  onAddSolid?: (
    type: Solid3DType,
    customDim?: { width: number; height: number; depth: number; radius?: number },
    customPos?: Point3D
  ) => void;
  onDeleteSolid?: (id?: string) => void;
  onDeleteSolids?: () => void;
  onClearAll?: () => void;
  setActive3DTool?: (tool: Tool3DMode) => void;
  onUpdateSolid?: (id: string, updates: Partial<Solid3DObject>) => void;
  onUpdateSolidPosition: (id: string, newPos: Point3D) => void;
  onUpdateSolidsPosition?: (ids: string[], delta: Point3D) => void;
  onSwitchTo2D: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  /** Geri al / yinele düğmelerinin etkinliği (ortak geçmiş); verilmezse onUndo/onRedo varlığına bakılır */
  canUndo?: boolean;
  canRedo?: boolean;
  onDragEnd?: () => void;
  /** Esc ile iptal: konumları sürükleme öncesine döndürür ve geçmişte iz bırakmaz */
  onDragCancel?: () => void;
  /** Yansıtma / öteleme kopyasını sahneye ekler ve seçer (ayrı geri alma adımı) */
  onAddSolidCopy?: (solid: Solid3DObject) => void;
  /** Ayrık dönüşüm (hazır açı, ×2, sıfırla): verilen cisimler yerine yazılır, ayrı geri alma adımı */
  onTransformSolids?: (next: Solid3DObject[]) => void;
  /** Sürükleme (döndürme/ölçek) karesi: dragSolids yoluyla, onDragEnd ile tek geri alma adımı */
  onDragSolidsTransform?: (next: Solid3DObject[]) => void;
  creationMethod?: 'instant' | 'draw';
  creationPreset?: { width?: number; height?: number; depth?: number; radius?: number } | null;
}

type Interaction =
  | { type: 'orbit' | 'pan'; lastX: number; lastY: number }
  | {
      /** Cismi döndür: 'free' serbest (yatay → z, dikey → kamera sağ vektörü), eksen → yalnız o halka */
      type: 'rotate';
      axis: Axis | 'free';
      anchorId: string;
      solidIds: string[];
      /** Sürükleme başındaki cisimler: her kare bu anlık görüntüden hesaplanır */
      start: Record<string, Solid3DObject>;
      startClient: Point2D;
      /** Halka sürüklemesinde halka merkezinin ve işaretçinin başlangıçtaki ekran konumu (kenardan görünüm yedeği) */
      merkezEkran: Point2D;
      startScreen: Point2D;
      /** Halka merkezi (dünya) ve işaretçi ışınının halka düzlemini ilk kestiği yarıçap vektörü; düzlem açıksa açı bundan ölçülür */
      merkez3B: Point3D;
      startVec: Point3D | null;
      moved: boolean;
    }
  | {
      /** Büyüt / küçült: köşe tutamacı sürüklenir, k = ekran uzaklığı oranı */
      type: 'scale';
      anchorId: string;
      solidIds: string[];
      start: Record<string, Solid3DObject>;
      startClient: Point2D;
      merkezEkran: Point2D;
      startScreen: Point2D;
      moved: boolean;
      /** Son sürüklemede uygulanan çarpan (ölçekleme notu bunu yazar) */
      sonCarpan?: number;
    }
  | { type: 'marquee'; start: Point2D; current: Point2D }
  | { type: 'create'; startScreen: Point2D; currentScreen: Point2D; groundPos: Point3D | null }
  | {
      type: 'move';
      axis: Axis | 'free';
      /** Gizmonun/tıklamanın ait olduğu cisim: ok izdüşümü bu cismin merkezinden alınır */
      anchorId: string;
      solidIds: string[];
      startPositions: Record<string, Point3D>;
      startClient: Point2D;
      startHit: THREE.Vector3 | null;
      plane: THREE.Plane | null;
      vertical: boolean;
      moved: boolean;
      /** Sürükleme boyunca cisimlere UYGULANMIŞ toplam öteleme (toplu güncelleme için) */
      applied: Point3D;
    }
  | {
      /**
       * 2B çizimden gelen nesneleri (nokta, çokgen, doğru…) taşıma. 'free': nesnenin yüksekliğindeki
       * yatay düzlemde serbest; 'x' / 'y' / 'z': gizmonun okuyla eksen boyunca (z oku yukarı/aşağı).
       */
      type: 'moveMath';
      axis: Axis | 'free';
      objectIds: string[];
      startClient: Point2D;
      /** Serbest sürüklemenin yatay düzleminin z'si */
      planeZ: number;
      startHit: Point2D;
      /** Gizmo merkezinin sürükleme başındaki konumu (eksen izdüşümü buradan alınır) */
      origin: { x: number; y: number; z: number };
      moved: boolean;
      /** Nesnelere şimdiye dek UYGULANMIŞ toplam öteleme (geçmiş kaydı kararı için) */
      applied: { x: number; y: number; z: number };
      /**
       * Sürükleme başındaki nesne dizisi: Esc bunu geçmişe yazmadan BİREBİR geri yükler
       * (ters öteleme, nesneye bağlı noktaları başladıkları yere döndürmüyordu).
       */
      baslangicNesneleri: MathObject[];
    };

/**
 * Şerit sayı girişi: Türkçe virgül kabul eder, Enter ya da odak çıkışında değeri bildirir; geçersiz metin
 * eski değere döner. Tuvalin klavye kısayolları girişte çalışmaz (INPUT hedefi atlanır).
 */
function SayiGirisi({
  etiket,
  deger,
  onCommit,
  genislik = 'w-14',
}: {
  etiket: string;
  deger: number;
  onCommit: (v: number) => void;
  genislik?: string;
}) {
  const [metin, setMetin] = useState(() => turkceSayiYaz(deger));
  const [sonDeger, setSonDeger] = useState(deger);
  if (sonDeger !== deger) {
    setSonDeger(deger);
    setMetin(turkceSayiYaz(deger));
  }
  const bildir = () => {
    const v = turkceSayiOku(metin);
    if (v === null) {
      setMetin(turkceSayiYaz(deger));
      return;
    }
    if (v !== deger) onCommit(v);
    else setMetin(turkceSayiYaz(deger));
  };
  return (
    <label className="inline-flex items-center gap-1 text-[12px] font-bold text-foreground">
      <span className="font-mono text-muted-foreground">{etiket}</span>
      <input
        type="text"
        inputMode="decimal"
        value={metin}
        aria-label={etiket}
        onChange={(e) => setMetin(e.target.value)}
        onBlur={bildir}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            bildir();
            (e.target as HTMLInputElement).blur();
          }
          if (e.key === 'Escape') {
            setMetin(turkceSayiYaz(deger));
            (e.target as HTMLInputElement).blur();
          }
          e.stopPropagation();
        }}
        onMouseDown={(e) => e.stopPropagation()}
        className={`${genislik} min-h-[36px] rounded-lg border border-border bg-muted px-2 text-center font-mono text-[12px] font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
      />
    </label>
  );
}

/**
 * Çubuklardaki "Sürgüye bağla" düğmesi: bağsızken yazılı, bağlıyken zincir ve sürgünün adı (tıklamak sürgüyü seçer).
 */
function SurguBagDugmesi({ surgu, bagliBaslik, bagsizBaslik, kisa = false, onClick }: { surgu?: string; bagliBaslik: string; bagsizBaslik: string; kisa?: boolean; onClick: () => void }) {
  const baslik = surgu ? bagliBaslik : bagsizBaslik;
  return (
    <CubukDugmesi
      aria-label={baslik}
      title={baslik}
      aria-pressed={!!surgu}
      simge={<Link2 className="w-4 h-4" />}
      className={surgu ? '!text-primary' : ''}
      onClick={onClick}
      data-surguye-bagla=""
    >
      {surgu ? <span className="font-bold italic">{surgu}</span> : kisa ? <span className="sr-only">{baslik}</span> : 'Sürgüye bağla'}
    </CubukDugmesi>
  );
}

const CREATE_TYPE_MAP: Partial<Record<Tool3DMode, Solid3DType>> = {
  create_cube: 'cube',
  create_sphere: 'sphere',
  create_cylinder: 'cylinder',
  create_prism: 'prism',
  create_triangular_prism: 'triangular_prism',
  create_cone: 'cone',
  create_pyramid: 'pyramid',
};

/** 2B nesneler gizliyken kullanılan sabit boş diziler (bağımlılık dizileri her çizimde değişmesin) */
const BOS_NESNELER: MathObject[] = [];
const BOS_KIMLIKLER: string[] = [];

export function Canvas3D(props: Canvas3DProps) {
  const {
    goster2BNesneler: goster2BNesnelerProp,
    solids,
    selectedSolidId,
    selectedSolidIds,
    activeTool,
    camera,
    showGlobalVertices,
    showGlobalEdges,
    showGlobalFaces,
    setCamera,
    onSelectSolid,
    onSelectSolids,
    onAddSolid,
    onDeleteSolid,
    onDeleteSolids,
    onClearAll,
    setActive3DTool,
    onUpdateSolid,
    onUpdateSolidPosition,
    onUpdateSolidsPosition,
    onSwitchTo2D,
    onUndo,
    onRedo,
    canUndo: canUndoProp,
    canRedo: canRedoProp,
    onDragEnd,
    onDragCancel,
    onAddSolidCopy,
    onTransformSolids,
    onDragSolidsTransform,
  } = props;
  const creationMethod = props.creationMethod ?? 'instant';
  const creationPreset = props.creationPreset ?? null;
  const onizlemeKonumuRef = useRef<Point3D | null>(null);
  const tuvaldenEklendiRef = useRef(false);
  const baslangicCisimleriRef = useRef<Record<string, Solid3DObject>>({});
  const canUndo = canUndoProp ?? Boolean(onUndo);
  const canRedo = canRedoProp ?? Boolean(onRedo);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const effectiveSelectedIds = useMemo(
    () => selectedSolidIds || (selectedSolidId ? [selectedSolidId] : []),
    [selectedSolidIds, selectedSolidId]
  );

  const workspace = useWorkspace();
  const [kademeDuzeyi] = useKademeDuzeyi();
  const goster2BNesneler = goster2BNesnelerProp ?? kademe2BNesneleri3BdeGosterir(kademeDuzeyi);
  // İlkokul (uzman 4. tur [180]): eksen, eksen sayıları, "(0; 0; 0)" ve konum koordinatları yok; hacim / yüzey alanı yerine
  // yüz, köşe, ayrıt sayısı; döndürme çeyrek dönüşlerle (ilkokul3B.ts)
  const eksenlerGorunur = kademe3BEksenleriGosterir(kademeDuzeyi);
  const ilkokul3B = kademeDuzeyi === 'ilkokul';
  // Mıknatıs (YAP3B): açık mı + kademe profili; sürükleme oturumu ve kılavuz (src/math/yapisma3d.ts, yapismaKilavuzu3B.ts)
  const yapisma3B = useYapisma3B();
  const yapismaAyarRef = useRef(yapisma3B);
  yapismaAyarRef.current = yapisma3B;
  const yapismaOturumuRef = useRef<YapismaOturumu | null>(null);
  const kilavuzRef = useRef<KilavuzDurumu>(bosKilavuzDurumu());
  const sonImlecRef = useRef<{ x: number; y: number } | null>(null);
  const yapismaBittiRef = useRef(0);
  // 2B nesneler gizliyse (ortaokul, ilkokul) sahne, isabet, gizmo ve silme onları hiç görmez
  const objects = goster2BNesneler ? workspace?.objects ?? BOS_NESNELER : BOS_NESNELER;
  const selectedObjectIds = goster2BNesneler ? workspace?.selectedObjectIds ?? BOS_KIMLIKLER : BOS_KIMLIKLER;
  // 3B'ye GEÇİLİRKEN (3B açık kurulurken ya da kademe ortaokula dönünce) 2B'den kalan seçim bırakılır: yoksa 3B'de Sil
  // (menü ya da tuş) görünmeyen 2B nesneleri silerdi. Yalnız geçişte (kademeDuzeyleri3B.gizliSecimBirakilir): 2D + 3D
  // çift görünümde 3B panelden sonra 2B paneldeki ilk tıklamanın seçimi hemen silinmesin (denetim, 4. tur S3).
  const studioDimension = workspace?.studioDimension;
  const ham2BSecimSayisi = workspace?.selectedObjectIds.length ?? 0;
  const set2BSecim = workspace?.setSelectedObjectIds;
  const ayrimDurumuRef = useRef<AyrimDurumu | null>(null);
  useEffect(() => {
    const simdi: AyrimDurumu = { etkin: studioDimension === '3D', gizli: !goster2BNesneler };
    if (gizliSecimBirakilir(ayrimDurumuRef.current, simdi, ham2BSecimSayisi > 0)) set2BSecim?.([]);
    ayrimDurumuRef.current = simdi;
  }, [goster2BNesneler, studioDimension, ham2BSecimSayisi, set2BSecim]);

  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({ width: 1200, height: 700 });
  const [isDark, setIsDark] = useState(false);

  /* ----- Etiket biçimi: 2B ile aynı ayarlar (Stil > Yazı Boyutları, "Uzaklaşınca yazılar en az", etiket kutuları,
     ölçüleri / koordinatları göster, ölçülerin tam sayı kuralı) ----- */
  const stil = workspace?.styleSettings ?? DEFAULT_STYLE_SETTINGS;
  const etiketStili = useMemo<YaziBoyuAyarlari>(
    () => ({ fontScale: stil.fontScale, pointLabelScale: stil.pointLabelScale, measurementScale: stil.measurementScale, axisScale: stil.axisScale }),
    [stil.fontScale, stil.pointLabelScale, stil.measurementScale, stil.axisScale]
  );
  const olculerGorunur = workspace?.viewport.showMeasurements !== false;
  const koordinatGoster = !!workspace?.viewport.showCoordinates && olculerGorunur;
  // Nokta adı ve ölçü yakınlaşınca büyür (en çok %5), uzaklaşınca alt sınırda kalır; 3B %100'de (zoom 55) 1
  const yaziOlcegi = yaziOlcegi3B(camera.zoom, stil.yaziAltSiniri);
  const olcuYazim = useMemo(() => ({ ...yazimAyari(stil), tamSayi: tamSayiOlcuEtkin(stil, kademeDuzeyi) }), [stil, kademeDuzeyi]);
  const yaziSurumu = useEtiketYaziSurumu();
  const [pikselOrani] = useState(() => (typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1));
  const [tema, setTema] = useState<Tema3B>(ACIK_TEMA_3B);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [interaction, setInteraction] = useState<Interaction | null>(null);
  /** Dokunmadan gelen basma: boş alanda kutu yerine görünüm döndürme seçilir (handleMouseDown çağrısı boyunca true). */
  const dokunmaRef = useRef(false);
  /** İki parmak kamera hareketi: son orta nokta ve parmak aralığı; tek parmak kalınca da tamamen kalkana dek dolu kalır. */
  const ikiParmakRef = useRef<ReturnType<typeof parmakCifti> | null>(null);
  const interactionRef = useRef<Interaction | null>(null);

  /* ----------------- Dönüşüm ve inceleme araçlarının şerit durumları ----------------- */
  /** Cismi Döndür: hazır açının ekseni ve değeri */
  const [dondurEkseni, setDondurEkseni] = useState<Axis>('z');
  const [dondurAcisi, setDondurAcisi] = useState<number>(90);
  /** Büyüt ve Küçült: son uygulanan çarpan (şeritteki açıklama notu için) */
  const [sonOlcek, setSonOlcek] = useState<number | null>(null);
  /** Yansıt: ayna düzlemi ve seviyesi (c) */
  const [aynaDuzlemi, setAynaDuzlemi] = useState<AynaDuzlemi>('xy');
  const [aynaSeviyesi, setAynaSeviyesi] = useState<number>(0);
  /** Ötele: vektör ve son kopyanın oku (özgün cisim seçiliyken gösterilir; kalıcı değil) */
  const [otelemeVektoru, setOtelemeVektoru] = useState<Point3D>({ x: 4, y: 0, z: 0 });
  const [otelemeOku, setOtelemeOku] = useState<{ kaynakId: string; kopyaId: string } | null>(null);
  /** Uzunluk Ölçme: etiketli ayrıtlar (yerel; proje dosyasına yazılmaz) */
  const [olculenAyritlar, setOlculenAyritlar] = useState<OlculenAyrit[]>([]);
  const olculenAyritlarRef = useRef(olculenAyritlar);
  olculenAyritlarRef.current = olculenAyritlar;
  /** Dönel Cisim aracı: döndürülecek bölge (2B çokgen ya da fonksiyon), dönme ekseni ve fonksiyonun aralığı (null: varsayılan) */
  const [donelSecim, setDonelSecim] = useState<{ kaynakId: string | null; eksen: DonelEksen; a: number | null; b: number | null }>({
    kaynakId: null,
    eksen: 'x',
    a: null,
    b: null,
  });
  /** Açınım ve döndürme açısının oynatılması (çubuklardaki oynat düğmesi; hareketi azalt açıksa değer hemen sona gelir) */
  const { oynayan, oynat, durdur: oynatmayiDurdur } = useDegerOynatma();
  const donelAraci = activeTool === 'donel_cisim';
  /** Dönel Cisim aracı: çizimdeki kaynaklar, seçili kaynak, fonksiyonun aralığı ve tam dönüşün tanımı (ya da neden kurulamadığı) */
  const donelKaynakListesi = useMemo(() => (donelAraci ? donelKaynaklari(objects) : []), [donelAraci, objects]);
  const donelKaynak = donelAraci && donelSecim.kaynakId
    ? objects.find((o) => o.id === donelSecim.kaynakId && (o.type === 'polygon' || o.type === 'function'))
    : undefined;
  const donelAralik = donelKaynak?.type === 'function'
    ? { a: donelSecim.a ?? varsayilanAralik(donelKaynak).a, b: donelSecim.b ?? varsayilanAralik(donelKaynak).b }
    : null;
  const donelOnizleme = useMemo(
    () =>
      donelKaynak
        ? donelTanimiKur(objects, { kaynakId: donelKaynak.id, eksen: donelSecim.eksen, ...(donelAralik ?? {}) }, 360)
        : null,
    // donelAralik her çizimde yeni nesnedir; değerleri izlenir
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [donelKaynak, objects, donelSecim.eksen, donelAralik?.a, donelAralik?.b]
  );

  // Yeni cisimler sonuç göstermeden başlar. Ölçme isteği yalnız seçilen cisme aittir.
  const [cisimOlcumleri, setCisimOlcumleri] = useState<Record<string, { hacim?: boolean; alan?: boolean }>>({});
  const [selectionMode, setSelectionMode] = useState<SelectionMode3D>('object');
  // Yeni proje yüklenince seçim kipi "Nesne"ye döner (Yüzey kipinde kalınca yeni sahnede cisme tıklamak yüz seçiyordu)
  useEffect(() => {
    const sifirla = () => setSelectionMode('object');
    window.addEventListener(PROJE_YUKLENDI_OLAYI, sifirla);
    return () => window.removeEventListener(PROJE_YUKLENDI_OLAYI, sifirla);
  }, []);
  const [cisimOlcumMenusu, setCisimOlcumMenusu] = useState<{
    solidId?: string | null;
    faceIndex?: number | null;
    vertexIndex?: number | null;
    mathObjectId?: string | null;
    x: number;
    y: number;
  } | null>(null);
  const sagTikRef = useRef<{ x: number; y: number; suruklendi: boolean } | null>(null);

  // Seçili tek cisim (canlı hacim/alan rozeti ve şeritler bunu kullanır)
  const seciliCisim = useMemo(
    () => (effectiveSelectedIds.length === 1 ? solids.find((s) => s.id === effectiveSelectedIds[0]) ?? null : null),
    [solids, effectiveSelectedIds]
  );
  const seciliCisimler = useMemo(() => solids.filter((s) => effectiveSelectedIds.includes(s.id)), [solids, effectiveSelectedIds]);
  const seciliOlcuMetni = seciliCisim && !ilkokul3B && olculerGorunur
    ? seciliCisim.type === 'donel' && seciliCisim.donel
      // Dönel cisim: oluşan hacim (π'li kesin değer ya da Simpson yaklaşığı) ve tam dönüşteki hacim (donelCisim.ts)
      ? donelOlcuMetni(seciliCisim.donel, cisimOlcumleri[seciliCisim.id] ?? {})
      : hacimAlanMetni(seciliCisim, cisimOlcumleri[seciliCisim.id] ?? {})
    : '';
  const olcmeModu = activeTool === 'measure_edge';

  const threeRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    solidsGroup: THREE.Group;
    mathObjectsGroup: THREE.Group;
    gizmoGroup: THREE.Group;
    previewGroup: THREE.Group;
    /** Dönel Cisim aracının önizlemesi: seçilen bölge ve tam dönüşün soluk taslağı */
    donelOnizlemeGroup: THREE.Group;
    gridGroup: THREE.Group | null;
    axesGroup: THREE.Group | null;
    raycaster: THREE.Raycaster;
    builtSolids: Map<string, BuiltSolid>;
    frame: number | null;
    /** Etiket dokuları (tuval örneği başına; kullanılmayan doku sahne her kurulduğunda silinir) */
    etiketDokulari: EtiketDokuOnbellegi<THREE.Texture>;
  } | null>(null);

  const basis = useMemo(() => buildCameraBasis(camera, dimensions.width, dimensions.height), [camera, dimensions]);

  // 2B görünüm penceresi (izdüşüm): yön, karenin tuvaldeki yeri ve çizilen dünya çerçevesi (kareli kâğıt hizası)
  const [izdusum, setIzdusum] = useState<IzdusumYonu | null>(null);
  const [izdusumCerceve, setIzdusumCerceve] = useState<{ cu: number; cv: number; h: number } | null>(null);
  const izdusumKaresi = useMemo(() => {
    if (!izdusum) return null;
    // Telefonda da başlık (üç sekme ve kapat) sığsın: en az 200 px, tuvalden taşmadan; geniş ekranda en çok 260 px
    const kenar = Math.round(Math.min(Math.max(200, Math.min(260, dimensions.width * 0.42, dimensions.height * 0.45)), Math.max(120, dimensions.width - 24)));
    return { yon: izdusum, x: Math.max(8, dimensions.width - 12 - kenar), y: 64 + 40, s: kenar };
  }, [izdusum, dimensions]);

  // En güncel prop/durumları olay dinleyicilerine taşımak için
  const latest = useRef({
    ilkokul3B,
    solids,
    camera,
    dimensions,
    basis,
    activeTool,
    effectiveSelectedIds,
    onSelectSolid,
    onSelectSolids,
    onAddSolid,
    onDeleteSolid,
    onDeleteSolids,
    setActive3DTool,
    onUpdateSolid,
    onUpdateSolidPosition,
    onUpdateSolidsPosition,
    setCamera,
    onUndo,
    onRedo,
    onDragEnd,
    onDragCancel,
    onDragSolidsTransform,
    workspace,
    yaziOlcegi,
    creationMethod,
    creationPreset,
    selectionMode,
    pikselOrani,
    izdusumKaresi,
  });
  latest.current = {
    ilkokul3B,
    solids,
    camera,
    dimensions,
    basis,
    activeTool,
    effectiveSelectedIds,
    onSelectSolid,
    onSelectSolids,
    onAddSolid,
    onDeleteSolid,
    onDeleteSolids,
    setActive3DTool,
    onUpdateSolid,
    onUpdateSolidPosition,
    onUpdateSolidsPosition,
    setCamera,
    onUndo,
    onRedo,
    onDragEnd,
    onDragCancel,
    onDragSolidsTransform,
    workspace,
    yaziOlcegi,
    creationMethod,
    creationPreset,
    selectionMode,
    pikselOrani,
    izdusumKaresi,
  };

  const setInteractionBoth = useCallback((next: Interaction | null) => {
    interactionRef.current = next;
    setInteraction(next);
  }, []);

  /**
   * Sürüklemeyi iptal eder: cisimleri sürükleme başındaki konumlarına geri yazar.
   * Geri yazma, sürükleme sırasında kullanılan YOLUN aynısıyla yapılır; böylece
   * geçmiş anahtarı değişmez ve fazladan bir geri alma adımı oluşmaz.
   */
  const revertMove = useCallback((it: Interaction) => {
    if ((it.type === 'rotate' || it.type === 'scale') && it.moved) {
      const l = latest.current;
      if (l.onDragSolidsTransform) l.onDragSolidsTransform(Object.values(it.start));
      return;
    }
    if (it.type !== 'move' || !it.moved) return;
    if ((latest.current.selectionMode === 'face' || latest.current.selectionMode === 'vertex') && latest.current.onDragSolidsTransform) {
      const baslangiclar = Object.values(baslangicCisimleriRef.current);
      if (baslangiclar.length > 0) {
        latest.current.onDragSolidsTransform(baslangiclar);
        return;
      }
    }
    const { x, y, z } = it.applied;
    if (x === 0 && y === 0 && z === 0) return;
    const l = latest.current;
    if (it.solidIds.length > 1 && l.onUpdateSolidsPosition) {
      l.onUpdateSolidsPosition(it.solidIds, { x: -x, y: -y, z: -z });
      return;
    }
    it.solidIds.forEach((id) => {
      const orig = it.startPositions[id];
      if (orig) l.onUpdateSolidPosition(id, { ...orig });
    });
  }, []);

  /**
   * Süren sürüklemeyi (taşıma, döndürme, ölçek, kamera, kutu) iptal eder: cisimler başladıkları yere döner,
   * geçmişte boş adım kalmaz. İptal edilen bir işlem varsa true. Esc tuşu ve ikinci parmak (dokunmatik) kullanır.
   */
  const etkilesimiIptalEt = useCallback((): boolean => {
    const active = interactionRef.current;
    if (!active) return false;
    const l = latest.current;
    interactionRef.current = null;
    setInteraction(null);
    const wasMove = (active.type === 'move' || active.type === 'rotate' || active.type === 'scale') && active.moved;
    if (active.type === 'moveMath') {
      // Sürükleme öncesi nesne dizisini geçmişe yazmadan birebir geri yükle: nesneye bağlı
      // noktalar da başladıkları yere döner, durum geçmişin başıyla yine aynı referanstır.
      if (active.moved) l.workspace.setObjects(active.baslangicNesneleri);
    } else if (wasMove && l.onDragCancel) {
      // Üst bileşen sürükleme öncesi anlık görüntüyü birebir geri yükler:
      // konumlar tam olarak eski değerine döner ve geçmişte boş bir adım kalmaz.
      l.onDragCancel();
    } else {
      // Geri dönüş yolu: konumları yerel olarak eski haline getir
      revertMove(active);
      if (wasMove && l.onDragEnd) l.onDragEnd();
    }
    return true;
  }, [revertMove]);

  /**
   * Seçili 2B nesneleri (2B'deki silme kuralıyla: bağımlılarıyla birlikte) ve seçili cisimleri siler.
   * Her ikisi de kendi geçmişine yazılır; ortak geri alma aynı eylemin iki adımını birlikte geri getirir.
   */
  const yuzuSil = useCallback((solidId: string, faceIndex: number) => {
    const l = latest.current;
    const solid = l.solids.find((s) => s.id === solidId);
    if (!solid) return;
    if (solid.type === 'sphere') {
      l.onDeleteSolid?.(solidId);
      return;
    }
    let kanonikIndex = faceIndex;
    const henuzDegismedi =
      !solid.deletedFaces?.length &&
      !solid.deletedVertices?.length &&
      !(solid.vertexOffsets && Object.keys(solid.vertexOffsets).length > 0);
    if ((solid.unfoldProgress || 0) > 0 && henuzDegismedi) {
      if (solid.type === 'cube' || solid.type === 'prism') {
        if (faceIndex === 1) kanonikIndex = 2;
        else if (faceIndex === 2) kanonikIndex = 1;
      } else if (solid.type === 'triangular_prism') {
        if (faceIndex === 1) kanonikIndex = 2;
        else if (faceIndex === 2) kanonikIndex = 1;
        else if (faceIndex === 3) kanonikIndex = 4;
        else if (faceIndex === 4) kanonikIndex = 3;
      } else if (solid.type === 'cylinder') {
        if (faceIndex === 47) kanonikIndex = 0;
        else if (faceIndex === 48) kanonikIndex = 1;
        else kanonikIndex = 2;
      }
    }
    const yeniSilinenYuzler = Array.from(new Set([...(solid.deletedFaces ?? []), kanonikIndex]));
    const kalan = generateSolidMesh({ ...solid, deletedFaces: yeniSilinenYuzler }).faces;
    if (kalan.length === 0) {
      l.onDeleteSolid?.(solidId);
    } else {
      l.onUpdateSolid?.(solidId, { deletedFaces: yeniSilinenYuzler, selectedFaceIndex: null });
    }
  }, []);

  const noktayiSil = useCallback((solidId: string, vertexIndex: number) => {
    const l = latest.current;
    const solid = l.solids.find((s) => s.id === solidId);
    if (!solid) return;
    const yeniSilinenKoseler = Array.from(new Set([...(solid.deletedVertices ?? []), vertexIndex]));
    const kalan = generateSolidMesh({ ...solid, deletedVertices: yeniSilinenKoseler }).faces;
    if (kalan.length === 0) {
      l.onDeleteSolid?.(solidId);
    } else {
      l.onUpdateSolid?.(solidId, { deletedVertices: yeniSilinenKoseler, selectedVertexIndex: null, selectedFaceIndex: null });
    }
  }, []);

  const seciliyiSil = useCallback(() => {
    if (latest.current.selectionMode === 'vertex') {
      const koseCismi = latest.current.solids.find((s) => typeof s.selectedVertexIndex === 'number');
      if (koseCismi && typeof koseCismi.selectedVertexIndex === 'number') {
        noktayiSil(koseCismi.id, koseCismi.selectedVertexIndex);
        return;
      }
    }
    if (latest.current.selectionMode === 'face') {
      const yuzCismi = latest.current.solids.find((s) => typeof s.selectedFaceIndex === 'number');
      if (yuzCismi && typeof yuzCismi.selectedFaceIndex === 'number') {
        yuzuSil(yuzCismi.id, yuzCismi.selectedFaceIndex);
        return;
      }
    }
    const l = latest.current;
    const nesneler = l.workspace.selectedObjectIds;
    if (nesneler.length > 0) {
      l.workspace.deleteObjects(nesneler, nesneler.length === 1 ? undefined : `${nesneler.length} seçili nesne silindi`);
      l.workspace.setSelectedObjectIds([]);
    }
    if (l.effectiveSelectedIds.length > 0) {
      if (l.onDeleteSolids) l.onDeleteSolids();
      else if (l.onDeleteSolid && l.effectiveSelectedIds[0]) l.onDeleteSolid(l.effectiveSelectedIds[0]);
    }
  }, []);

  const requestRender = useCallback(() => {
    const t = threeRef.current;
    if (!t || t.frame !== null) return;
    t.frame = requestAnimationFrame(() => {
      t.frame = null;
      const l = latest.current;
      // Noktalar ve etiketler ekranda sabit piksel boyda; önce küreler, sonra yazı çapaları güncellenir.
      noktalariOlcekle3B(t.mathObjectsGroup, l.basis.camera, l.basis.forward, l.dimensions.height);
      etiketleriYerlestir(t.scene, l.basis, l.dimensions.width, l.dimensions.height, l.pikselOrani, l.yaziOlcegi);
      t.renderer.render(t.scene, l.basis.camera);
      if (l.izdusumKaresi) izdusumuCiz(t, l.izdusumKaresi, l.dimensions);
    });
  }, []);

  /**
   * Kare pencereye dik izdüşüm: yalnız cisimler (nokta, eksen, ızgara, tutamak ve yazılar gizlenir), karenin içi önce
   * saydam temizlenir (arkadaki kareli kâğıt görünsün). Çerçeve değişince kareli kâğıt hizası için durum güncellenir.
   */
  const izdusumuCiz = (
    t: NonNullable<typeof threeRef.current>,
    kare: { yon: IzdusumYonu; x: number; y: number; s: number },
    boyut: { width: number; height: number },
  ) => {
    const kutu3 = new THREE.Box3();
    t.solidsGroup.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.visible) kutu3.expandByObject(o); });
    const kutu = kutu3.isEmpty() ? null : { min: { x: kutu3.min.x, y: kutu3.min.y, z: kutu3.min.z }, max: { x: kutu3.max.x, y: kutu3.max.y, z: kutu3.max.z } };
    const cerceve = izdusumCercevesi(kutu, kare.yon);
    const merkez = kutu3.isEmpty() ? new THREE.Vector3(0, 0, 0) : kutu3.getCenter(new THREE.Vector3());
    const kamera = izdusumKamerasi(kare.yon, merkez, cerceve.h);
    const gizlenen: THREE.Object3D[] = [];
    for (const g of [t.mathObjectsGroup, t.gizmoGroup, t.previewGroup, t.donelOnizlemeGroup, t.gridGroup, t.axesGroup]) {
      if (g && g.visible) { g.visible = false; gizlenen.push(g); }
    }
    t.solidsGroup.traverse((o) => { if ((o as THREE.Sprite).isSprite && o.visible) { o.visible = false; gizlenen.push(o); } });
    const r = t.renderer;
    const altY = boyut.height - kare.y - kare.s;
    r.setScissorTest(true);
    r.setViewport(kare.x, altY, kare.s, kare.s);
    r.setScissor(kare.x, altY, kare.s, kare.s);
    r.clear();
    r.render(t.scene, kamera);
    r.setScissorTest(false);
    r.setViewport(0, 0, boyut.width, boyut.height);
    for (const o of gizlenen) o.visible = true;
    setIzdusumCerceve((eski) => (eski && eski.cu === cerceve.cu && eski.cv === cerceve.cv && eski.h === cerceve.h ? eski : cerceve));
  };
  // Pencere açılınca, yön değişince ya da boyut değişince yeniden çiz
  useEffect(() => {
    requestRender();
  }, [izdusumKaresi, requestRender]);

  /* ---------------------------- Tema takibi ---------------------------- */
  useEffect(() => {
    const root = document.documentElement;
    const update = () => setIsDark(root.classList.contains('dark'));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Etiket renkleri tuvalin kapsayıcısındaki tema belirteçlerinden (fill-foreground, zemin halesi)
  useEffect(() => {
    const yeni = temaRenkleri3B(containerRef.current, isDark);
    setTema((onceki) => (onceki.yazi === yeni.yazi && onceki.soluk === yeni.soluk && onceki.zemin === yeni.zemin ? onceki : yeni));
  }, [isDark]);

  /* ---------------------------- Boyut takibi --------------------------- */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      // Yerleşim boyutu (clientWidth): pencere açılış / büyütme canlandırması kapsayıcıyı transform ile ölçekler;
      // getBoundingClientRect o anki küçük boyutu verir ve ResizeObserver canlandırma bitince yeniden haber vermez
      // (tuval düşük çözünürlükte kalıp bulanık büyüyordu).
      const rect = { width: el.clientWidth, height: el.clientHeight };
      if (rect.width > 0 && rect.height > 0) {
        setDimensions((prev) =>
          Math.abs(prev.width - rect.width) < 0.5 && Math.abs(prev.height - rect.height) < 0.5
            ? prev
            : { width: rect.width, height: rect.height }
        );
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  /* ------------------------- Renderer kurulumu ------------------------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (err) {
      setWebglError('Tarayıcınız WebGL desteklemiyor; 3B görünüm için güncel bir tarayıcı gerekir.');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const hemi = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.45);
    hemi.position.set(0, 0, 1);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(6, 5, 9);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.35);
    fill.position.set(-6, -4, 3);
    scene.add(fill);

    const solidsGroup = new THREE.Group();
    const mathObjectsGroup = new THREE.Group();
    const gizmoGroup = new THREE.Group();
    const previewGroup = new THREE.Group();
    previewGroup.visible = false;
    const donelOnizlemeGroup = new THREE.Group();
    scene.add(solidsGroup, mathObjectsGroup, gizmoGroup, previewGroup, donelOnizlemeGroup);

    threeRef.current = {
      renderer,
      scene,
      solidsGroup,
      mathObjectsGroup,
      gizmoGroup,
      previewGroup,
      donelOnizlemeGroup,
      gridGroup: null,
      axesGroup: null,
      raycaster: new THREE.Raycaster(),
      builtSolids: new Map(),
      etiketDokulari: new EtiketDokuOnbellegi<THREE.Texture>(),
      frame: null,
    };

    return () => {
      const t = threeRef.current;
      if (!t) return;
      if (t.frame !== null) cancelAnimationFrame(t.frame);
      clearGroup(t.solidsGroup);
      clearGroup(t.mathObjectsGroup);
      clearGroup(t.gizmoGroup);
      clearGroup(t.previewGroup);
      clearGroup(t.donelOnizlemeGroup);
      if (t.gridGroup) disposeObject(t.gridGroup);
      if (t.axesGroup) disposeObject(t.axesGroup);
      t.etiketDokulari.hepsiniAt();
      t.renderer.dispose();
      threeRef.current = null;
    };
  }, []);

  /* ------------- Izgara ve eksenler (tema, etiket yazı ayarları) ------------- */
  // Yeniden kurulan grup görünürlük ayarını korusun (eskiden tema değişince gizli eksenler geri geliyordu)
  const gorunurlukRef = useRef({ izgara: camera.showGrid, eksen: camera.showAxes && eksenlerGorunur });
  gorunurlukRef.current = { izgara: camera.showGrid, eksen: camera.showAxes && eksenlerGorunur };
  useEffect(() => {
    const t = threeRef.current;
    if (!t) return;
    if (t.gridGroup) {
      t.scene.remove(t.gridGroup);
      disposeObject(t.gridGroup);
    }
    if (t.axesGroup) {
      t.scene.remove(t.axesGroup);
      disposeObject(t.axesGroup);
    }
    t.gridGroup = buildGrid(isDark);
    t.axesGroup = buildAxes({ onbellek: t.etiketDokulari, stil: etiketStili, tema, pikselOrani, yaziSurumu });
    t.gridGroup.visible = gorunurlukRef.current.izgara;
    t.axesGroup.visible = gorunurlukRef.current.eksen;
    t.scene.add(t.gridGroup, t.axesGroup);
    etiketDokulariniSupur(t.scene, t.etiketDokulari);
    requestRender();
  }, [isDark, etiketStili, tema, pikselOrani, yaziSurumu, requestRender]);

  // "Uzaklaşınca yazılar en az" değişince (kamera oynamadan) etiketler yeni ölçekle çizilsin
  useEffect(() => {
    requestRender();
  }, [yaziOlcegi, requestRender]);

  useEffect(() => {
    const t = threeRef.current;
    if (!t) return;
    if (t.gridGroup) t.gridGroup.visible = camera.showGrid;
    if (t.axesGroup) t.axesGroup.visible = camera.showAxes && eksenlerGorunur;
    requestRender();
  }, [camera.showGrid, camera.showAxes, eksenlerGorunur, requestRender]);

  /* --------------------------- Boyut / kamera -------------------------- */
  useEffect(() => {
    const t = threeRef.current;
    if (!t) return;
    t.renderer.setSize(dimensions.width, dimensions.height, false);
    requestRender();
  }, [dimensions, requestRender]);

  useEffect(() => {
    requestRender();
  }, [basis, requestRender]);

  /* ---------------------------- Cisimler ------------------------------- */
  useEffect(() => {
    const t = threeRef.current;
    if (!t) return;
    clearGroup(t.solidsGroup);
    t.builtSolids.clear();
    solids.forEach((solid) => {
      const built = buildSolid(solid, {
        selected: effectiveSelectedIds.includes(solid.id),
        showFaces: showGlobalFaces,
        // Uzunluk Ölçme ayrıtlara tıklar: ayrıtlar gizliyken de ölçülebilsin diye çizilir
        showEdges: showGlobalEdges || olcmeModu,
        showVertices: showGlobalVertices || selectionMode === 'vertex',
        isDark,
        zoom: camera.zoom,
        cozunurluk: dimensions,
      });
      t.builtSolids.set(solid.id, built);
      t.solidsGroup.add(built.group);
    });
    requestRender();
  }, [solids, effectiveSelectedIds, showGlobalFaces, showGlobalEdges, showGlobalVertices, selectionMode, isDark, camera.zoom, olcmeModu, dimensions, requestRender]);

  // Silinen cisimlerin ölçü etiketleri ve öteleme oku düşsün
  useEffect(() => {
    setCisimOlcumleri((prev) => {
      const kalan = Object.fromEntries(Object.entries(prev).filter(([id]) => solids.some((s) => s.id === id)));
      return Object.keys(kalan).length === Object.keys(prev).length ? prev : kalan;
    });
    setCisimOlcumMenusu((prev) => prev && prev.solidId && !solids.some((s) => s.id === prev.solidId) ? null : prev);
    setOlculenAyritlar((prev) => {
      const kalan = prev.filter((a) => solids.some((s) => s.id === a.solidId));
      return kalan.length === prev.length ? prev : kalan;
    });
    setOtelemeOku((prev) =>
      prev && solids.some((s) => s.id === prev.kaynakId) && solids.some((s) => s.id === prev.kopyaId) ? prev : null
    );
  }, [solids]);

  /* ------------------- 2D/3D Ortak Matematik Nesneleri ----------------- */
  useEffect(() => {
    const t = threeRef.current;
    if (!t) return;
    clearGroup(t.mathObjectsGroup);
    const group = buildMathObjects3D(objects, selectedObjectIds, isDark, {
      onbellek: t.etiketDokulari,
      stil: etiketStili,
      tema,
      pikselOrani,
      yaziSurumu,
      koordinatGoster,
      noktaYaricapi: stil.pointRadius,
    });
    while (group.children.length > 0) {
      t.mathObjectsGroup.add(group.children[0]);
    }
    etiketDokulariniSupur(t.scene, t.etiketDokulari);
    requestRender();
  }, [objects, selectedObjectIds, isDark, etiketStili, tema, pikselOrani, yaziSurumu, koordinatGoster, stil.pointRadius, requestRender]);

  /* ---------------- Yeni cisme odak (uzman 4. tur [173]) ---------------- */
  // Bu çizimde İLK KEZ görünen ve seçili gelen cisim (Tıkla Ekle, Ekle penceresi, yansıtma / öteleme kopyası,
  // yapıştırma) güvenli alanda tam görünmüyorsa kamera ona kaydırılır, sığmıyorsa uzaklaşılır. Geri al / yinele ve
  // proje açma seçimi boşalttığından kamerayı oynatmaz; ilk açılıştaki cisimler de "yeni" sayılmaz.
  const oncekiCisimlerRef = useRef<Set<string> | null>(null);
  useEffect(() => {
    const onceki = oncekiCisimlerRef.current;
    oncekiCisimlerRef.current = new Set(solids.map((s) => s.id));
    if (!onceki) return;
    if (tuvaldenEklendiRef.current) {
      tuvaldenEklendiRef.current = false;
      return;
    }
    const yeniler = solids.filter((s) => !onceki.has(s.id) && effectiveSelectedIds.includes(s.id));
    if (yeniler.length === 0) return;
    const koseler = yeniler.flatMap((s) => kutuKoseleri(s));
    const tumKoseler = solids.flatMap((s) => kutuKoseleri(s));
    const { width, height } = latest.current.dimensions;
    setCamera((prev) => cismiGorunurKil(prev, koseler, width, height, tumKoseler));
    // Yalnız cisim listesi değişince bakılır (seçim değişikliği tek başına kamerayı oynatmasın)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solids]);

  /* ---------------- Tıkla Ekle 3B yer tutucu (önizleme) ---------------- */
  useEffect(() => {
    const t = threeRef.current;
    if (!t) return;
    clearGroup(t.previewGroup);
    const solidType = CREATE_TYPE_MAP[activeTool];
    if (!solidType || creationMethod !== 'instant') {
      t.previewGroup.visible = false;
      onizlemeKonumuRef.current = null;
      requestRender();
      return;
    }
    const dims = cisimOlculeriniBirlestir(solidType, creationPreset);
    const nextColor = CISIM_RENKLERI[solids.length % CISIM_RENKLERI.length]?.hex || DEFAULT_SOLID_COLOR;
    const taslak: Solid3DObject = {
      id: '__onizleme__',
      type: solidType,
      name: '',
      position: { x: 0, y: 0, z: 0 },
      dimensions: dims,
      rotation: { x: 0, y: 0, z: 0 },
      color: nextColor,
      opacity: 0.42,
      showWireframe: true,
      showVertices: false,
      showFaces: true,
      unfoldProgress: 0,
      selectedFaceIndex: null,
    };
    const built = buildSolid(taslak, {
      selected: true,
      showFaces: true,
      showEdges: true,
      showVertices: false,
      isDark,
      zoom: camera.zoom,
    });
    if (built.faceMesh.material instanceof THREE.Material) {
      built.faceMesh.material.depthWrite = false;
    }
    t.previewGroup.add(built.group);
    if (onizlemeKonumuRef.current) {
      t.previewGroup.position.set(onizlemeKonumuRef.current.x, onizlemeKonumuRef.current.y, 0);
      t.previewGroup.visible = true;
    } else {
      t.previewGroup.visible = false;
    }
    requestRender();
  }, [activeTool, creationMethod, creationPreset, solids.length, isDark, camera.zoom, requestRender]);

  /* ---------------------- Dönel Cisim aracı önizlemesi ---------------------- */
  // Seçilen bölge altın tonda (0°) ve tam dönüşün soluk taslağı: öğretmen ne döneceğini ve neyin oluşacağını görür
  useEffect(() => {
    const t = threeRef.current;
    if (!t) return;
    clearGroup(t.donelOnizlemeGroup);
    if (donelAraci && donelOnizleme && 'tanim' in donelOnizleme) {
      const renk = CISIM_RENKLERI[solids.length % CISIM_RENKLERI.length]?.hex || DEFAULT_SOLID_COLOR;
      const taslak = donelCisimOlustur({ id: '__donel_onizleme__', name: '', color: renk, tanim: donelOnizleme.tanim });
      const ayar = { selected: false, showFaces: true, showEdges: true, showVertices: false, isDark, zoom: camera.zoom, cozunurluk: dimensions };
      const tamDonus = buildSolid({ ...taslak, opacity: 0.2 }, ayar);
      const bolge = buildSolid({ ...taslak, opacity: 0.75, donel: { ...donelOnizleme.tanim, aci: 0 } }, ayar);
      for (const b of [tamDonus, bolge]) {
        if (b.faceMesh.material instanceof THREE.Material) b.faceMesh.material.depthWrite = false;
        t.donelOnizlemeGroup.add(b.group);
      }
    }
    requestRender();
  }, [donelAraci, donelOnizleme, solids.length, isDark, camera.zoom, dimensions, requestRender]);

  /* ------------------------------ Gizmo -------------------------------- */
  useEffect(() => {
    const t = threeRef.current;
    if (!t) return;
    clearGroup(t.gizmoGroup);
    // Açınım ya da dönme oynatılırken cismin taşıma okları gizlenir: oluşum açıkça görünsün
    const secili = oynayan ? [] : solids.filter((s) => effectiveSelectedIds.includes(s.id));
    if (activeTool === 'select_move') {
      secili.forEach((solid) => {
        const alt = seciliAltElemanBilgisi(solid, selectionMode);
        const merkez = alt ? new THREE.Vector3(alt.merkez.x, alt.merkez.y, alt.merkez.z) : getSolidCenter(solid);
        const gizmo = buildGizmo(merkez, gizmoLen(solid));
        gizmo.userData = { solidId: solid.id };
        t.gizmoGroup.add(gizmo);
      });
      // Seçili 2B nesneler için ORTAK gizmo: tanım noktalarının ortasında x, y, z okları + merkez tutamacı
      const merkez = mathGizmoMerkezi(objects, selectedObjectIds);
      if (merkez) {
        const gizmo = buildGizmo(new THREE.Vector3(merkez.x, merkez.y, merkez.z), MATH_GIZMO_LEN);
        gizmo.userData = { mathGizmo: true };
        t.gizmoGroup.add(gizmo);
      }
    } else if (activeTool === 'rotate_3d') {
      secili.forEach((solid) => {
        const alt = seciliAltElemanBilgisi(solid, selectionMode);
        const merkez = alt ? new THREE.Vector3(alt.merkez.x, alt.merkez.y, alt.merkez.z) : getSolidCenter(solid);
        const gizmo = buildRotateGizmo(merkez, gizmoLen(solid) * 0.7);
        gizmo.userData = { solidId: solid.id };
        t.gizmoGroup.add(gizmo);
      });
    } else if (activeTool === 'scale_3d') {
      secili.forEach((solid) => {
        const alt = seciliAltElemanBilgisi(solid, selectionMode);
        const koseler = alt && alt.tur === 'face' ? alt.koseler : kutuKoseleri(solid);
        const gizmo = buildScaleHandles(koseler, Math.max(0.12, getSolidExtent(solid) * 0.06));
        gizmo.userData = { solidId: solid.id };
        t.gizmoGroup.add(gizmo);
      });
    } else if (activeTool === 'reflect_3d') {
      // Seçili ayna düzlemi: seçili cismin merkezinin düzleme izdüşümünde, cismi ve aynasını kapsayan boyutta
      const ilk = secili[0];
      const merkez = ilk ? cisimMerkezi(ilk) : { x: 0, y: 0, z: 0 };
      const dik = aynaDuzlemi === 'yz' ? 'x' : aynaDuzlemi === 'xz' ? 'y' : 'z';
      const uzaklik = Math.abs(merkez[dik] - aynaSeviyesi);
      const boyut = Math.max(8, 2 * (uzaklik + (ilk ? getSolidExtent(ilk) : 0)) + 2);
      t.gizmoGroup.add(buildMirrorPlane(aynaDuzlemi, aynaSeviyesi, merkez, boyut));
    } else if (activeTool === 'translate_3d' && otelemeOku) {
      // Özgün cisim ya da kopyası seçiliyken ikisinin merkezleri arasında öteleme vektörünün oku
      // (öteleme sonrası kopya seçili kalır; ok hemen görünmeli)
      const kaynak = solids.find((s) => s.id === otelemeOku.kaynakId);
      const kopya = solids.find((s) => s.id === otelemeOku.kopyaId);
      if (kaynak && kopya && (effectiveSelectedIds.includes(kaynak.id) || effectiveSelectedIds.includes(kopya.id))) {
        t.gizmoGroup.add(buildOtelemeOku(getSolidCenter(kaynak), getSolidCenter(kopya)));
      }
    }
    requestRender();
  }, [solids, effectiveSelectedIds, activeTool, selectionMode, objects, selectedObjectIds, aynaDuzlemi, aynaSeviyesi, otelemeOku, oynayan, requestRender]);

  /* ------------------------- Mıknatıs kılavuzu (YAP3B) ------------------ */
  // Taşıma bitince (bırakma, Esc, ikinci parmak: hepsi setInteraction(null)) oturum ve kılavuz silinir.
  useEffect(() => {
    if (interaction?.type === 'move') return;
    if (yapismaOturumuRef.current) yapismaBittiRef.current = performance.now();
    yapismaOturumuRef.current = null;
    sonImlecRef.current = null;
    if (kilavuzuTemizle(kilavuzRef.current)) requestRender();
  }, [interaction, requestRender]);
  useEffect(() => () => { kilavuzuTemizle(kilavuzRef.current, true); }, []);

  /* --------------------------- Yardımcılar ----------------------------- */
  const getPointerNdc = useCallback((clientX: number, clientY: number): THREE.Vector2 => {
    const rect = containerRef.current?.getBoundingClientRect();
    const x = clientX - (rect?.left || 0);
    const y = clientY - (rect?.top || 0);
    // Oran ekrandaki (dönüştürülmüş) kutuya göre: pencere canlandırması sürerken de işaretçi doğru yeri bulur
    const width = rect && rect.width > 0 ? rect.width : latest.current.dimensions.width;
    const height = rect && rect.height > 0 ? rect.height : latest.current.dimensions.height;
    return new THREE.Vector2((x / width) * 2 - 1, -(y / height) * 2 + 1);
  }, []);

  /** Gizmo isabeti: cismin gizmosuysa solidId, seçili 2B nesnelerin ortak gizmosuysa solidId = null. */
  const pickGizmo = useCallback((ndc: THREE.Vector2): { solidId: string | null; axis: Axis | 'free' } | null => {
    const t = threeRef.current;
    if (!t) return null;
    t.raycaster.setFromCamera(ndc, latest.current.basis.camera);
    const hits = t.raycaster.intersectObjects(t.gizmoGroup.children, true);
    for (const hit of hits) {
      const axis = hit.object.userData?.gizmoAxis as Axis | 'free' | undefined;
      if (!axis) continue;
      let parent: THREE.Object3D | null = hit.object;
      while (parent && !parent.userData?.solidId && !parent.userData?.mathGizmo) parent = parent.parent;
      if (parent?.userData?.solidId) return { solidId: parent.userData.solidId as string, axis };
      if (parent?.userData?.mathGizmo) return { solidId: null, axis };
    }
    return null;
  }, []);

  /** Döndürme halkası ya da ölçek tutamacı isabeti (sahibi cismin kimliğiyle). */
  const pickDonusumTutamaci = useCallback((ndc: THREE.Vector2): { solidId: string; rotateAxis?: Axis; scaleHandle?: boolean } | null => {
    const t = threeRef.current;
    if (!t) return null;
    t.raycaster.setFromCamera(ndc, latest.current.basis.camera);
    const hits = t.raycaster.intersectObjects(t.gizmoGroup.children, true);
    for (const hit of hits) {
      const rotateAxis = hit.object.userData?.rotateAxis as Axis | undefined;
      const scaleHandle = hit.object.userData?.scaleHandle as boolean | undefined;
      if (!rotateAxis && !scaleHandle) continue;
      let parent: THREE.Object3D | null = hit.object;
      while (parent && !parent.userData?.solidId) parent = parent.parent;
      if (parent?.userData?.solidId) return { solidId: parent.userData.solidId as string, rotateAxis, scaleHandle };
    }
    return null;
  }, []);

  /** Ayrıt isabeti (Uzunluk Ölçme): LineSegments çizgi dizini → mesh.edges dizini. */
  const pickEdge = useCallback((ndc: THREE.Vector2): OlculenAyrit | null => {
    const t = threeRef.current;
    if (!t) return null;
    t.raycaster.setFromCamera(ndc, latest.current.basis.camera);
    const lines: THREE.Object3D[] = [];
    t.builtSolids.forEach((b) => {
      if (b.edgeLines) lines.push(b.edgeLines);
    });
    if (lines.length === 0) return null;
    const eskiEsik = t.raycaster.params.Line?.threshold ?? 1;
    t.raycaster.params.Line = { ...t.raycaster.params.Line, threshold: 0.18 };
    const hits = t.raycaster.intersectObjects(lines, false);
    t.raycaster.params.Line = { ...t.raycaster.params.Line, threshold: eskiEsik };
    for (const hit of hits) {
      const solidId = hit.object.userData?.solidId as string | undefined;
      if (solidId && typeof hit.index === 'number') return { solidId, edgeIdx: Math.floor(hit.index / 2) };
    }
    return null;
  }, []);

  /** Ekrandaki piksel konumu (kapsayıcıya göre) */
  const ekranKonumu = useCallback((clientX: number, clientY: number): Point2D => {
    const rect = containerRef.current?.getBoundingClientRect();
    return { x: clientX - (rect?.left || 0), y: clientY - (rect?.top || 0) };
  }, []);

  /* ------------------- Ayrık dönüşümler (şerit düğmeleri) ------------------- */
  const donusumUygula = useCallback(
    (f: (s: Solid3DObject) => Solid3DObject) => {
      if (!onTransformSolids || seciliCisimler.length === 0) return;
      onTransformSolids(seciliCisimler.map(f));
    },
    [onTransformSolids, seciliCisimler]
  );
  const hazirAciylaDondur = useCallback(
    (derece: number) => donusumUygula((s) => altElemaniDondur(s, selectionMode, dondurEkseni, derece)),
    [donusumUygula, dondurEkseni, selectionMode]

  );
  const olcekle = useCallback(
    (k: number) => {
      if (!(k > 0)) return;
      // cismiOlcekle çarpanı [0,05; 50] aralığına kırpar; not da gerçekten uygulanan çarpanı anlatmalı
      const uygulanan = Math.min(OLCEK_EN_COK, Math.max(OLCEK_EN_AZ, k));
      donusumUygula((s) => altElemaniOlcekle(s, latest.current.selectionMode, uygulanan));
      setSonOlcek(uygulanan);
    },
    [donusumUygula]
  );
  const yansit = useCallback(() => {
    if (!onAddSolidCopy) return;
    seciliCisimler.forEach((s) => {
      const kopya = cismiYansit(s, aynaDuzlemi, aynaSeviyesi, { id: createId(`solid-${s.type}`), name: kopyaAdi(s.name, 'yansıma') });
      onAddSolidCopy({ ...kopya, color: KOPYA_RENGI });
    });
  }, [onAddSolidCopy, seciliCisimler, aynaDuzlemi, aynaSeviyesi]);
  const otele = useCallback(() => {
    if (!onAddSolidCopy) return;
    let son: { kaynakId: string; kopyaId: string } | null = null;
    seciliCisimler.forEach((s) => {
      const kopya = cismiOtele(s, otelemeVektoru, { id: createId(`solid-${s.type}`), name: kopyaAdi(s.name, 'öteleme') });
      onAddSolidCopy({ ...kopya, color: KOPYA_RENGI });
      son = { kaynakId: s.id, kopyaId: kopya.id };
    });
    setOtelemeOku(son);
  }, [onAddSolidCopy, seciliCisimler, otelemeVektoru]);

  /** Seçili yüzü (ve isteğe bağlı karşı yüzü) boyar; hex null ise rengi kaldırır. */
  const yuzuBoya = useCallback(
    (solid: Solid3DObject, faceIndex: number, hex: string | null, karsiDa = false) => {
      if (!onUpdateSolid) return;
      const next: Record<number, string> = { ...(solid.faceColors || {}) };
      const dizinler = [faceIndex];
      if (karsiDa && solid.type !== 'donel') {
        const k = karsiYuz(solid.type, faceIndex, (solid.unfoldProgress || 0) > 0);
        if (k !== null) dizinler.push(k);
      }
      dizinler.forEach((i) => {
        if (hex) next[i] = hex;
        else delete next[i];
      });
      onUpdateSolid(solid.id, { faceColors: next });
    },
    [onUpdateSolid]
  );

  const pickVertex = useCallback(
    (ndc: THREE.Vector2): { solidId: string; vertexIndex: number; point: THREE.Vector3; distance: number } | null => {
      const t = threeRef.current;
      if (!t) return null;
      t.raycaster.setFromCamera(ndc, latest.current.basis.camera);
      const meshes: THREE.Object3D[] = [];
      t.builtSolids.forEach((b) => {
        if (b.vertexMesh) meshes.push(b.vertexMesh);
      });
      if (meshes.length > 0) {
        const hits = t.raycaster.intersectObjects(meshes, false);
        for (const hit of hits) {
          const solidId = hit.object.userData?.solidId as string | undefined;
          if (!solidId || typeof hit.instanceId !== 'number') continue;
          const built = t.builtSolids.get(solidId);
          const vertexIndex = built?.vertexIndices[hit.instanceId];
          if (vertexIndex !== undefined) {
            return { solidId, vertexIndex, point: hit.point.clone(), distance: hit.distance };
          }
        }
      }
      // Nokta seçim modunda köşenin yakın çevresine (22px) tıklanırsa da o köşeyi yakala
      const l = latest.current;
      if (l.selectionMode === 'vertex') {
        const { width, height } = l.dimensions;
        const sx = ((ndc.x + 1) * 0.5) * width;
        const sy = ((1 - ndc.y) * 0.5) * height;
        let enIyi: { solidId: string; vertexIndex: number; point: THREE.Vector3; distance: number; pxDist: number } | null = null;
        for (const solid of l.solids) {
          const built = t.builtSolids.get(solid.id);
          if (!built || built.vertexIndices.length === 0) continue;
          const mesh = generateSolidMesh(solid);
          for (const vIdx of built.vertexIndices) {
            const v = mesh.vertices[vIdx];
            if (!v) continue;
            const pt = new THREE.Vector3(v.x, v.y, v.z);
            const p = projectToScreen(pt, l.basis.camera, width, height);
            if (p.behind) continue;
            const pxDist = Math.hypot(p.x - sx, p.y - sy);
            if (pxDist <= 22 && (!enIyi || pxDist < enIyi.pxDist)) {
              enIyi = {
                solidId: solid.id,
                vertexIndex: vIdx,
                point: pt,
                distance: t.raycaster.ray.origin.distanceTo(pt),
                pxDist,
              };
            }
          }
        }
        if (enIyi) {
          return { solidId: enIyi.solidId, vertexIndex: enIyi.vertexIndex, point: enIyi.point, distance: enIyi.distance };
        }
      }
      return null;
    },
    []
  );

  const pickSolid = useCallback(
    (ndc: THREE.Vector2): { solidId: string; faceIndex: number | null; point: THREE.Vector3 } | null => {
      const t = threeRef.current;
      if (!t) return null;
      t.raycaster.setFromCamera(ndc, latest.current.basis.camera);
      const meshes: THREE.Object3D[] = [];
      t.builtSolids.forEach((b) => meshes.push(b.faceMesh));
      const hits = t.raycaster.intersectObjects(meshes, false);
      if (hits.length === 0) return null;
      const hit = hits[0];
      const solidId = hit.object.userData?.solidId as string;
      const built = t.builtSolids.get(solidId);
      const faceIndex =
        built && typeof hit.faceIndex === 'number' && built.triToFace[hit.faceIndex] !== undefined
          ? built.triToFace[hit.faceIndex]
          : null;
      return { solidId, faceIndex, point: hit.point.clone() };
    },
    []
  );

  /** 2B çizimden gelen nesneye (nokta, doğru, çember, çokgen…) isabet; ışın uzaklığıyla birlikte döner. */
  const pickMathObject = useCallback((ndc: THREE.Vector2): { objectId: string; distance: number; point: THREE.Vector3 } | null => {
    const t = threeRef.current;
    if (!t) return null;
    t.raycaster.setFromCamera(ndc, latest.current.basis.camera);
    const eskiEsik = t.raycaster.params.Line?.threshold ?? 1;
    t.raycaster.params.Line = { ...t.raycaster.params.Line, threshold: 0.25 };
    const hits = t.raycaster.intersectObjects(t.mathObjectsGroup.children, true);
    t.raycaster.params.Line = { ...t.raycaster.params.Line, threshold: eskiEsik };
    for (const hit of hits) {
      const objectId = hit.object.userData?.mathObjectId as string | undefined;
      if (objectId) return { objectId, distance: hit.distance, point: hit.point.clone() };
    }
    return null;
  }, []);

  const intersectPlane = useCallback((ndc: THREE.Vector2, plane: THREE.Plane): THREE.Vector3 | null => {
    const t = threeRef.current;
    if (!t) return null;
    t.raycaster.setFromCamera(ndc, latest.current.basis.camera);
    const out = new THREE.Vector3();
    return t.raycaster.ray.intersectPlane(plane, out) ? out : null;
  }, []);

  const groundPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);

  /** İşaretçi ışınının halka düzlemini (merkezden geçen, normali eksen) kestiği noktanın merkeze göre vektörü */
  const halkaVektoru = useCallback(
    (ndc: THREE.Vector2, axis: Axis, merkez: Point3D): Point3D | null => {
      const n = new THREE.Vector3().copy(eksenBirimVektoru(axis));
      const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(n, new THREE.Vector3(merkez.x, merkez.y, merkez.z));
      const hit = intersectPlane(ndc, plane);
      return hit ? { x: hit.x - merkez.x, y: hit.y - merkez.y, z: hit.z - merkez.z } : null;
    },
    [intersectPlane]
  );

  const selectIds = useCallback((ids: string[]) => {
    const l = latest.current;
    if (l.onSelectSolids) l.onSelectSolids(ids);
    else l.onSelectSolid(ids[0] || null);
  }, []);

  /* ----------------------- Dönel cisim ve sürgü bağları ----------------------- */

  /** İşaretçinin altındaki dönel cisim kaynağı: 2B çokgen (kenarı ya da içi) ya da fonksiyon grafiği */
  const pickDonelKaynagi = useCallback((ndc: THREE.Vector2): string | null => {
    const t = threeRef.current;
    if (!t) return null;
    t.raycaster.setFromCamera(ndc, latest.current.basis.camera);
    const eskiEsik = t.raycaster.params.Line?.threshold ?? 1;
    t.raycaster.params.Line = { ...t.raycaster.params.Line, threshold: 0.25 };
    const hits = t.raycaster.intersectObjects(t.mathObjectsGroup.children, true);
    t.raycaster.params.Line = { ...t.raycaster.params.Line, threshold: eskiEsik };
    const nesneler = latest.current.workspace.objects;
    for (const hit of hits) {
      const id = (hit.object.userData?.fonksiyonId ?? hit.object.userData?.mathObjectId) as string | undefined;
      const tur = id ? nesneler.find((o) => o.id === id)?.type : undefined;
      if (id && (tur === 'polygon' || tur === 'function')) return id;
    }
    return null;
  }, []);

  /** Döndürme açısını yazar (0,1° adımında; aynıysa yazmaz). Sürgüye bağlıysa sürgü de izler (WorkspaceView). */
  const donelAciYaz = useCallback((cisimId: string, deger: number) => {
    const l = latest.current;
    const c = l.solids.find((s) => s.id === cisimId);
    if (!c?.donel) return;
    const aci = Math.round(donelAciSinirla(deger) * 10) / 10;
    if (aci !== c.donel.aci) l.onUpdateSolid?.(cisimId, { donel: { ...c.donel, aci } });
  }, []);

  /**
   * Oynatmanın bir karesi: cisim sürükleme yoluyla güncellenir (WorkspaceView.dragSolids), oynatmanın tamamı tek geri
   * alma adımı olur (kare aralığı ne olursa olsun). Cisim henüz sahneye işlenmediyse (yeni dönel cisim) `yedek` kullanılır.
   */
  const cisimKaresi = useCallback((cisimId: string, guncelle: (c: Solid3DObject) => Solid3DObject | null, yedek?: Solid3DObject) => {
    const l = latest.current;
    const c = l.solids.find((s) => s.id === cisimId) ?? yedek;
    if (!c) return;
    const yeni = guncelle(c);
    if (!yeni || yeni === c) return;
    if (l.onDragSolidsTransform) l.onDragSolidsTransform([yeni]);
    else l.onUpdateSolid?.(cisimId, yeni);
  }, []);
  const donelAciKaresi = useCallback(
    (cisimId: string, deger: number, yedek?: Solid3DObject) =>
      cisimKaresi(cisimId, (c) => {
        if (!c.donel) return null;
        const aci = Math.round(donelAciSinirla(deger) * 10) / 10;
        return aci === c.donel.aci ? null : { ...c, donel: { ...c.donel, aci } };
      }, yedek),
    [cisimKaresi]
  );
  const acinimKaresi = useCallback(
    (cisimId: string, deger: number) =>
      cisimKaresi(cisimId, (c) => {
        const oran = Math.round(Math.min(1, Math.max(0, deger)) * 1000) / 1000;
        return oran === (c.unfoldProgress || 0) ? null : { ...c, unfoldProgress: oran };
      }),
    [cisimKaresi]
  );
  /** Oynat düğmesinin bitişi: sürükleme adımı kapanır (kesilince değer olduğu yerde kalır) */
  const oynatmaBitti = useCallback(() => latest.current.onDragEnd?.(), []);
  // Araç değişince süren oynatma durur (WorkspaceView araç değişince yarım sürüklemeyi zaten iptal eder)
  const oynatmaAraciRef = useRef(activeTool);
  useEffect(() => {
    if (oynatmaAraciRef.current !== activeTool) oynatmayiDurdur();
    oynatmaAraciRef.current = activeTool;
  }, [activeTool, oynatmayiDurdur]);

  /**
   * Cismin özelliği için yeni kaydırıcı (cisimBaglari.cisimSurgusuOlustur): 2B tuvalde boş bir yere konur, tek geçmiş
   * adımıyla eklenir. Özellik zaten bir kaydırıcıya bağlıysa yenisi kurulmaz, var olan seçilir.
   */
  const cismiSurguyeBagla = useCallback((cisimId: string, ozellik: CisimOzelligi) => {
    const l = latest.current;
    const ws = l.workspace;
    const cisim = l.solids.find((s) => s.id === cisimId);
    if (!cisim) return;
    const nesneler = ws.kaynakNesneler;
    const varolan = cisimSurgusu(nesneler, cisimId, ozellik);
    if (varolan) {
      ws.setSelectedObjectIds([varolan.id]);
      ws.setHintMessage(`${cisim.name || 'Cisim'} zaten ${varolan.variableName} sürgüsüne bağlı: sürgüyü kaydırın ya da oynat düğmesiyle canlandırın.`);
      return;
    }
    const uzunluk = surguUzunlugu(ws.viewport);
    const [yer] = yeniSurguYerleri(ws.viewport, nesneler, uzunluk);
    const surgu = cisimSurgusuOlustur(nesneler, cisim, ozellik, { ...yer, length: uzunluk }, createId('slider'), Date.now());
    const olcuAdi = surgu.cisimBagi?.ad ?? cisim.name;
    ws.addObject(surgu, `${surgu.variableName} sürgüsü eklendi ve bağlandı (${olcuAdi})`);
    const ad = cisim.name || 'Cisim';
    ws.setHintMessage(
      ozellik === 'acinim'
        ? `${surgu.variableName} sürgüsü ${ad} açınımına bağlandı (0 kapalı, 1 açık). Sürgüyü kaydırın ya da oynat düğmesiyle canlandırın.`
        : ozellik === 'donelAci'
          ? `${surgu.variableName} sürgüsü ${ad} döndürme açısına bağlandı (0° … 360°). Sürgüyü oynatınca hacmin oluşumu izlenir.`
          : `${surgu.variableName} sürgüsü eklendi ve bağlandı (${olcuAdi}). Sürgüyü kaydırın ya da oynat düğmesiyle canlandırın.`
    );
  }, []);

  // Araç panelinin Bağlamlar kartlarındaki "Sürgüye bağla" (cisimSurguOlayi.ts)
  useEffect(() => {
    const dinle = (e: Event) => {
      const istek = (e as CustomEvent<CisimSurguIstegi>).detail;
      if (istek?.cisimId && istek.ozellik) cismiSurguyeBagla(istek.cisimId, istek.ozellik);
    };
    window.addEventListener(CISIM_SURGU_OLAYI, dinle);
    return () => window.removeEventListener(CISIM_SURGU_OLAYI, dinle);
  }, [cismiSurguyeBagla]);

  /**
   * Seçimden dönel cisim kurar ve sahneye ekler (Dönel Cisim aracının "Döndür" düğmesi, 2B nesnenin sağ tık menüsü).
   * Cisim 0°'de (yalnız bölge) doğar ve 360°'ye döner; hareketi azalt açıksa doğrudan 360°'de. Hacim rozeti açılır,
   * kamera tam dönüşü görecek biçimde kayar.
   */
  const donelOlustur = useCallback(
    (secim: DonelSecim) => {
      const l = latest.current;
      const ws = l.workspace;
      const sonuc = donelTanimiKur(ws.kaynakNesneler, secim, 360);
      if ('hata' in sonuc) {
        ws.setHintMessage(sonuc.hata);
        return;
      }
      if (!onAddSolidCopy) return;
      const id = createId('solid-donel');
      const sira = l.solids.filter((s) => s.type === 'donel').length + 1;
      const renk = CISIM_RENKLERI[l.solids.length % CISIM_RENKLERI.length]?.hex || DEFAULT_SOLID_COLOR;
      // Cisim tam dönüşüyle (360°) eklenir: tek geri alma adımı. Oluşum canlandırması sürükleme olarak oynar ve sonunda
      // sürükleme geri alınır (cisim zaten 360°'de): geçmişte iz bırakmaz.
      const tam = donelCisimOlustur({ id, name: `Dönel Cisim ${sira}`, color: renk, tanim: sonuc.tanim });
      const { width, height } = l.dimensions;
      tuvaldenEklendiRef.current = true;
      l.setCamera((prev) => cismiGorunurKil(prev, kutuKoseleri(tam), width, height, [...l.solids.flatMap((s) => kutuKoseleri(s)), ...kutuKoseleri(tam)]));
      onAddSolidCopy(tam);
      setCisimOlcumleri((prev) => ({ ...prev, [id]: { ...prev[id], hacim: true } }));
      ws.setSelectedObjectIds([]);
      oynatmaAraciRef.current = 'select_move';
      l.setActive3DTool?.('select_move');
      ws.setHintMessage(`${tam.name}: bölge ${secim.eksen} ekseni etrafında döndürüldü. Açıyı üstteki çubuktan değiştirin ya da sürgüye bağlayın.`);
      oynat(
        `donel:${id}`,
        0,
        360,
        DONEL_OYNATMA_MS,
        (v) => donelAciKaresi(id, v, tam),
        () => latest.current.onDragCancel?.()
      );
    },
    [onAddSolidCopy, oynat, donelAciKaresi]
  );

  /** Dönel Cisim aracında kaynak seçimi: aralık yeni fonksiyonun varsayılanına döner, nesne 2B seçimde vurgulanır */
  const donelKaynaginiSec = useCallback((kaynakId: string) => {
    setDonelSecim((prev) => (prev.kaynakId === kaynakId ? prev : { ...prev, kaynakId, a: null, b: null }));
    latest.current.workspace.setSelectedObjectIds([kaynakId]);
  }, []);

  // Araç açılınca 2B'de seçili bir çokgen ya da fonksiyon varsa bölge olarak o alınır
  const ilkSeciliKaynakRef = useRef(false);
  useEffect(() => {
    if (!donelAraci) {
      ilkSeciliKaynakRef.current = false;
      return;
    }
    if (ilkSeciliKaynakRef.current) return;
    ilkSeciliKaynakRef.current = true;
    const secili = selectedObjectIds.map((id) => objects.find((o) => o.id === id)).find((o) => o?.type === 'polygon' || o?.type === 'function');
    if (secili) donelKaynaginiSec(secili.id);
  }, [donelAraci, selectedObjectIds, objects, donelKaynaginiSec]);

  /* ---------------------- Taşıma gizmosu: sürükleme başlangıcı ---------------------- */
  /**
   * Taşıma gizmosunda sürüklemeyi başlatır. Okun ya da merkez tutamacının ışın isabeti (handleMouseDown) ve ok
   * ucundaki X / Y / Z rozetine basma (eksenRozetineBas) AYNI yoldan geçer: hareket, mıknatıs, koordinat rozeti,
   * geçmiş adımı, Esc ile iptal ve geri alma ikisinde de birdir. solidId null ise seçili 2B nesnelerin ortak gizmosudur.
   */
  const gizmoSuruklemesiniBaslat = (
    g: { solidId: string | null; axis: Axis | 'free' },
    ndc: THREE.Vector2,
    istemci: { x: number; y: number },
    shiftKey: boolean
  ) => {
    if (g.solidId === null) {
      // Seçili 2B nesnelerin gizmosu: ok ekseni boyunca ya da merkez tutamacıyla yatay düzlemde taşıma
      const movable = tasinabilir2B(objects, selectedObjectIds);
      const merkez = nesnelerin3BMerkezi(objects, movable);
      if (movable.length === 0 || !merkez) return;
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -merkez.z);
      const startHit = intersectPlane(ndc, plane);
      setInteractionBoth({
        type: 'moveMath',
        axis: g.axis,
        objectIds: movable,
        startClient: istemci,
        planeZ: merkez.z,
        startHit: startHit ? { x: startHit.x, y: startHit.y } : { x: merkez.x, y: merkez.y },
        origin: merkez,
        moved: false,
        applied: { x: 0, y: 0, z: 0 },
        baslangicNesneleri: workspace.kaynakNesneler, // gerçek nesneler: iptal/geri yükleme ilkokul görünümünü yazmasın
      });
      return;
    }
    const gizmoSolidId = g.solidId;
    const ids = effectiveSelectedIds.includes(gizmoSolidId) ? effectiveSelectedIds : [gizmoSolidId];
    const startPositions: Record<string, Point3D> = {};
    solids.forEach((s) => {
      if (ids.includes(s.id)) startPositions[s.id] = { ...s.position };
    });
    const anchor = solids.find((s) => s.id === gizmoSolidId);
    const startSolids: Record<string, Solid3DObject> = {};
    solids.forEach((s) => {
      if (ids.includes(s.id)) startSolids[s.id] = s;
    });
    baslangicCisimleriRef.current = startSolids;
    const altBilgi = anchor ? seciliAltElemanBilgisi(anchor, selectionMode) : null;
    const duzlemZ = altBilgi ? altBilgi.merkez.z : anchor ? anchor.position.z : 0;
    const plane = anchor ? new THREE.Plane(new THREE.Vector3(0, 0, 1), -duzlemZ) : null;
    const startHit = plane ? intersectPlane(ndc, plane) : null;
    setInteractionBoth({
      type: 'move',
      axis: g.axis,
      anchorId: gizmoSolidId,
      solidIds: ids,
      startPositions,
      startClient: istemci,
      startHit,
      plane,
      // Gizmonun merkez tutamacında Shift seçimi değiştirmez; dikey taşıma anlamındadır
      vertical: shiftKey,
      moved: false,
      applied: { x: 0, y: 0, z: 0 },
    });
  };

  /**
   * Ok ucundaki X / Y / Z rozetine basma (fare, kalem ya da parmak): okun kendisine basmakla aynı eksen sürüklemesi.
   * Hareket ve bırakma tuvalin pencere dinleyicilerine gider (mousemove / mouseup, touchmove / touchend).
   * Orta / sağ tuş ve Alt + sol tuş burada başlamaz: kamera için tuvale geçer (eksenRozetiFareBasmasi).
   */
  const eksenRozetineBas = (e: React.PointerEvent, rozet: { id: string; axis: Axis }) => {
    if (!e.isPrimary || e.button !== 0 || kameraEtkilesimi(e.button, e.shiftKey, e.altKey)) return;
    // İki parmakla kamera hareketi sürerken yeni sürükleme başlamaz (tuvaldeki kural)
    if (ikiParmakRef.current || activeTool !== 'select_move') return;
    sagTikRef.current = null;
    setCisimOlcumMenusu(null);
    gizmoSuruklemesiniBaslat(
      { solidId: rozet.id === EKSEN_ROZETI_NESNE ? null : rozet.id, axis: rozet.axis },
      getPointerNdc(e.clientX, e.clientY),
      { x: e.clientX, y: e.clientY },
      e.shiftKey
    );
  };
  /**
   * Rozetteki sol tuş basması tuvale geçmez: geçerse kutu seçimi başlar ve seçim bırakılırdı (sürükleme rozetin
   * pointerdown'unda başladı). Harfin metin seçimi de başlamasın. Kamera tuşları tuvale geçer: rozetin üstünde de döndürür / kaydırır.
   */
  const eksenRozetiFareBasmasi = (e: React.MouseEvent) => {
    if (kameraEtkilesimi(e.button, e.shiftKey, e.altKey)) return;
    e.stopPropagation();
    e.preventDefault();
  };

  /* -------------------------- Fare: basma ------------------------------ */
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0 && e.button !== 1 && e.button !== 2) return;
    sagTikRef.current = e.button === 2 ? { x: e.clientX, y: e.clientY, suruklendi: false } : null;
    setCisimOlcumMenusu(null);
    const rect = containerRef.current?.getBoundingClientRect();
    const screen = { x: e.clientX - (rect?.left || 0), y: e.clientY - (rect?.top || 0) };
    const ndc = getPointerNdc(e.clientX, e.clientY);
    const tool = activeTool;

    // Kamera tuşları (şema canvas3dDonusum.kameraEtkilesimi'de): orta tuş DÖNDÜRÜR (Shift ile kaydırır), sağ tuş
    // KAYDIRIR, Alt + sol tuş 2B tuvaldeki gibi kaydırır. Sol tuş araca bırakılır.
    const kamera = kameraEtkilesimi(e.button, e.shiftKey, e.altKey);
    if (kamera) {
      // Orta tuşta tarayıcının otomatik kaydırma imlecini, sağ tuşta bağlam menüsünü engelle.
      e.preventDefault();
      setInteractionBoth({ type: kamera, lastX: e.clientX, lastY: e.clientY });
      return;
    }

    // 1. Gizmo (eksen okları / merkez tutamacı)
    if (tool === 'select_move') {
      const g = pickGizmo(ndc);
      if (g) {
        gizmoSuruklemesiniBaslat(g, ndc, { x: e.clientX, y: e.clientY }, e.shiftKey);
        return;
      }
    }

    // 1b. Döndürme halkası / ölçek tutamacı (seçili cisimlerin tümüne uygulanır)
    if (tool === 'rotate_3d' || tool === 'scale_3d') {
      const g = pickDonusumTutamaci(ndc);
      if (g) {
        const ids = effectiveSelectedIds.includes(g.solidId) ? effectiveSelectedIds : [g.solidId];
        const start: Record<string, Solid3DObject> = {};
        solids.forEach((s) => {
          if (ids.includes(s.id)) start[s.id] = s;
        });
        const anchor = solids.find((s) => s.id === g.solidId);
        if (!anchor) return;
        const { width, height } = dimensions;
        const merkez3B = seciliAltElemanBilgisi(anchor, selectionMode)?.merkez ?? cisimMerkezi(anchor);
        const m = projectToScreen(merkez3B, basis.camera, width, height);
        const ortak = {
          anchorId: g.solidId,
          solidIds: ids,
          start,
          startClient: { x: e.clientX, y: e.clientY },
          merkezEkran: { x: m.x, y: m.y },
          startScreen: screen,
          moved: false,
        };
        if (g.rotateAxis && tool === 'rotate_3d') {
          const startVec = halkaDuzlemiAcik(g.rotateAxis, basis.forward) ? halkaVektoru(ndc, g.rotateAxis, merkez3B) : null;
          setInteractionBoth({ type: 'rotate', axis: g.rotateAxis, ...ortak, merkez3B, startVec });
        } else if (g.scaleHandle && tool === 'scale_3d') setInteractionBoth({ type: 'scale', ...ortak });
        return;
      }
    }

    // 1c. Uzunluk Ölçme: ayrıta tıklanınca etiket açılır / kapanır
    if (tool === 'measure_edge') {
      const ayrit = pickEdge(ndc);
      if (ayrit) {
        const gorunurlukIster = ayritOlcumuGorunurlukIster(olculenAyritlarRef.current, ayrit, workspace?.viewport.showMeasurements);
        setOlculenAyritlar((prev) => ayritiDegistir(prev, ayrit));
        // 2B'deki ölçme araçları gibi: yeni ölçüm "Sade görünüm"de / "Ölçümleri göster" kapalıyken de görünsün
        if (gorunurlukIster && workspace) {
          workspace.setViewport((prev) => (prev.showMeasurements === false ? { ...prev, showMeasurements: true } : prev));
          if (typeof window !== 'undefined') window.dispatchEvent(new Event('geoeba:show-measurements'));
        }
        return;
      }
    }

    // 1d. Dönel Cisim: çokgene ya da fonksiyon grafiğine tıklamak döndürülecek bölgeyi seçer (cisim önünde olsa da);
    // boşlukta sürüklemek görünümü döndürür
    if (tool === 'donel_cisim') {
      const kaynakId = pickDonelKaynagi(ndc);
      if (kaynakId) {
        donelKaynaginiSec(kaynakId);
        return;
      }
    }

    // 2. Cisim
    const vHit = selectionMode === 'vertex' ? pickVertex(ndc) : null;
    const hamHit = pickSolid(ndc);
    const hit = vHit
      ? { solidId: vHit.solidId, faceIndex: hamHit?.solidId === vHit.solidId ? hamHit.faceIndex : null, point: vHit.point }
      : hamHit;
    const solidDistance = hit && threeRef.current ? threeRef.current.raycaster.ray.origin.distanceTo(hit.point) : Infinity;

    // 2a. 2B çizimden gelen nesne (nokta, doğru parçası, çokgen…): ondan daha yakın bir cisim yoksa
    // "Cismi Seç / Taşı" onu seçer ve tıklanan yüksekliğin yatay düzleminde sürükler
    // (yukarı/aşağı taşımak için gizmonun mavi z oku kullanılır).
    if (tool === 'select_move') {
      const mathHit = pickMathObject(ndc);
      const planeZ = mathHit ? mathHit.point.z : 0;
      const ground = mathHit ? intersectPlane(ndc, new THREE.Plane(new THREE.Vector3(0, 0, 1), -planeZ)) : null;
      if (mathHit && ground && mathHit.distance <= solidDistance) {
        const current = workspace.selectedObjectIds;
        const already = current.includes(mathHit.objectId);
        let ids: string[];
        if (e.shiftKey || e.ctrlKey) {
          ids = already ? current.filter((id) => id !== mathHit.objectId) : [...current, mathHit.objectId];
        } else {
          ids = already ? current : [mathHit.objectId];
          selectIds([]);
        }
        workspace.setSelectedObjectIds(ids);
        if (!ids.includes(mathHit.objectId)) return;
        const movable = tasinabilir2B(objects, ids);
        if (movable.length === 0) return;
        setInteractionBoth({
          type: 'moveMath',
          axis: 'free',
          objectIds: movable,
          startClient: { x: e.clientX, y: e.clientY },
          planeZ,
          startHit: { x: ground.x, y: ground.y },
          origin: nesnelerin3BMerkezi(objects, movable) ?? { x: ground.x, y: ground.y, z: planeZ },
          moved: false,
          applied: { x: 0, y: 0, z: 0 },
          baslangicNesneleri: workspace.kaynakNesneler, // gerçek nesneler: iptal/geri yükleme ilkokul görünümünü yazmasın
        });
        return;
      }
    }

    if (hit) {
      if (tool === 'select_move' && !e.shiftKey && !e.ctrlKey && selectedObjectIds.length > 0) {
        workspace.setSelectedObjectIds([]);
      }
      if (tool === 'delete') {
        if (selectionMode === 'vertex' && vHit) {
          noktayiSil(vHit.solidId, vHit.vertexIndex);
        } else if (selectionMode === 'face' && typeof hit.faceIndex === 'number') {
          yuzuSil(hit.solidId, hit.faceIndex);
        } else if (onDeleteSolid) {
          onDeleteSolid(hit.solidId);
        }
        return;
      }
      if (tool === 'inspect') {
        selectIds([hit.solidId]);
        if (onUpdateSolid) {
          // Önceki yüz seçimlerini temizle
          solids.forEach((s) => {
            if (s.id !== hit.solidId && s.selectedFaceIndex !== null) onUpdateSolid(s.id, { selectedFaceIndex: null });
          });
          onUpdateSolid(hit.solidId, { selectedFaceIndex: hit.faceIndex });
        }
        return;
      }
      if (tool === 'orbit' || tool === 'pan') {
        setInteractionBoth({ type: tool, lastX: e.clientX, lastY: e.clientY });
        return;
      }
      if (
        onUpdateSolid &&
        (tool === 'select_move' || CISIM_GEREKEN_ARACLAR.includes(tool))
      ) {
        if (selectionMode === 'vertex' && vHit) {
          solids.forEach((s) => {
            if (s.id !== vHit.solidId && (s.selectedVertexIndex != null || s.selectedFaceIndex != null)) {
              onUpdateSolid(s.id, { selectedVertexIndex: null, selectedFaceIndex: null });
            }
          });
          onUpdateSolid(vHit.solidId, { selectedVertexIndex: vHit.vertexIndex, selectedFaceIndex: null });
        } else if (selectionMode === 'face') {
          solids.forEach((s) => {
            if (s.id !== hit.solidId && (s.selectedFaceIndex != null || s.selectedVertexIndex != null)) {
              onUpdateSolid(s.id, { selectedFaceIndex: null, selectedVertexIndex: null });
            }
          });
          onUpdateSolid(hit.solidId, { selectedFaceIndex: hit.faceIndex, selectedVertexIndex: null });
        } else {
          solids.forEach((s) => {
            if (s.selectedFaceIndex != null || s.selectedVertexIndex != null) {
              onUpdateSolid(s.id, { selectedFaceIndex: null, selectedVertexIndex: null });
            }
          });
        }
      }
      if (tool === 'rotate_3d') {
        // Cisme basıp sürükleme: "parmakla her yöne çevirme" (yatay → z, dikey → kamera sağ vektörü)
        const already = effectiveSelectedIds.includes(hit.solidId);
        const ids = e.shiftKey || e.ctrlKey ? (already ? effectiveSelectedIds : [...effectiveSelectedIds, hit.solidId]) : already ? effectiveSelectedIds : [hit.solidId];
        selectIds(ids);
        const start: Record<string, Solid3DObject> = {};
        solids.forEach((s) => {
          if (ids.includes(s.id)) start[s.id] = s;
        });
        if (start[hit.solidId]) {
          start[hit.solidId] =
            selectionMode === 'vertex' && vHit
              ? { ...start[hit.solidId], selectedVertexIndex: vHit.vertexIndex, selectedFaceIndex: null }
              : selectionMode === 'face'
                ? { ...start[hit.solidId], selectedFaceIndex: hit.faceIndex, selectedVertexIndex: null }
                : start[hit.solidId];
        }
        const anchor = start[hit.solidId] || solids.find((s) => s.id === hit.solidId)!;
        const merkez3B = seciliAltElemanBilgisi(anchor, selectionMode)?.merkez ?? cisimMerkezi(anchor);
        const m = projectToScreen(merkez3B, basis.camera, dimensions.width, dimensions.height);
        setInteractionBoth({
          type: 'rotate',
          axis: 'free',
          anchorId: hit.solidId,
          solidIds: ids,
          start,
          startClient: { x: e.clientX, y: e.clientY },
          merkezEkran: { x: m.x, y: m.y },
          startScreen: screen,
          merkez3B,
          startVec: null,
          moved: false,
        });
        return;
      }
      if (tool === 'scale_3d' || tool === 'reflect_3d' || tool === 'translate_3d' || tool === 'measure_edge') {
        // Cisme tıklamak onu seçer (Shift/Ctrl ile seçime ekler / çıkarır); dönüşüm şeritten ya da tutamaçtan yapılır
        const already = effectiveSelectedIds.includes(hit.solidId);
        if (e.shiftKey || e.ctrlKey) selectIds(already ? effectiveSelectedIds.filter((id) => id !== hit.solidId) : [...effectiveSelectedIds, hit.solidId]);
        else selectIds([hit.solidId]);
        return;
      }
      if (tool === 'select_move') {
        const already = effectiveSelectedIds.includes(hit.solidId);
        let ids: string[];
        if (e.shiftKey || e.ctrlKey) {
          ids = already ? effectiveSelectedIds.filter((id) => id !== hit.solidId) : [...effectiveSelectedIds, hit.solidId];
        } else {
          ids = already ? effectiveSelectedIds : [hit.solidId];
        }
        selectIds(ids);
        if (!ids.includes(hit.solidId)) return;

        const startPositions: Record<string, Point3D> = {};
        solids.forEach((s) => {
          if (ids.includes(s.id)) startPositions[s.id] = { ...s.position };
        });
        const startSolids: Record<string, Solid3DObject> = {};
        solids.forEach((s) => {
          if (ids.includes(s.id)) {
            startSolids[s.id] =
              s.id === hit.solidId
                ? selectionMode === 'vertex' && vHit
                  ? { ...s, selectedVertexIndex: vHit.vertexIndex, selectedFaceIndex: null }
                  : selectionMode === 'face'
                    ? { ...s, selectedFaceIndex: hit.faceIndex, selectedVertexIndex: null }
                    : s
                : s;
          }
        });
        baslangicCisimleriRef.current = startSolids;
        const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -hit.point.z);
        setInteractionBoth({
          type: 'move',
          axis: 'free',
          anchorId: hit.solidId,
          solidIds: ids,
          startPositions,
          startClient: { x: e.clientX, y: e.clientY },
          startHit: hit.point.clone(),
          plane,
          // Burada Shift "seçime ekle/çıkar" anlamındadır; dikey taşıma için
          // gizmonun mavi Z oku (veya merkez tutamacı + Shift) kullanılır.
          vertical: false,
          moved: false,
          applied: { x: 0, y: 0, z: 0 },
        });
        return;
      }
      // Oluşturma modunda cisme tıklamak da oluşturma başlatır (aşağıda)
    }

    // 3. Boşluk
    if (CREATE_TYPE_MAP[tool]) {
      const zeminNoktasi = intersectPlane(ndc, groundPlane);
      const solidType = CREATE_TYPE_MAP[tool] || 'cube';
      // Hazır ölçü yoksa ölçüyü WorkspaceView.handleAddSolid tamamlar (aynı cisimOlculeriniBirlestir kuralı)
      const dims = creationPreset ? cisimOlculeriniBirlestir(solidType, creationPreset) : undefined;
      if (creationMethod === 'instant') {
        const yap = yapismaAyarRef.current;
        const hamZemin = zeminNoktasi ? { x: zeminNoktasi.x, y: zeminNoktasi.y, z: 0 } : null;
        const hedefKonum =
          onizlemeKonumuRef.current ??
          (hamZemin
            ? yerlesimKonumuHesapla(solids, solidType, dims ?? cisimOlculeriniBirlestir(solidType), hamZemin, {
                acik: yap.acik && !e.altKey,
                izgaraAcik: yap.izgaraAcik,
                nesneAcik: yap.nesneAcik,
                izgaraGorunur: camera.showGrid,
                pikselBasinaBirim: pikselBasinaBirim(basis.camera.position, basis.forward, hamZemin, dimensions.height),
                profil: yap.profil,
              })
            : null);
        if (hedefKonum && onAddSolid) {
          tuvaldenEklendiRef.current = true;
          onAddSolid(solidType, dims, hedefKonum);
          onizlemeKonumuRef.current = null;
          if (threeRef.current) threeRef.current.previewGroup.visible = false;
          if (setActive3DTool) setActive3DTool('select_move');
        }
        return;
      }
      const ground = intersectPlane(ndc, groundPlane);
      setInteractionBoth({
        type: 'create',
        startScreen: screen,
        currentScreen: screen,
        groundPos: ground ? { x: ground.x, y: ground.y, z: 0 } : null,
      });
      return;
    }

    if (
      tool === 'select_move' ||
      tool === 'inspect' ||
      tool === 'rotate_3d' ||
      tool === 'scale_3d' ||
      tool === 'reflect_3d' ||
      tool === 'translate_3d' ||
      tool === 'measure_edge'
    ) {
      // Boşluğa tıklamak seçimi bırakır (Shift/Ctrl hariç); sürüklemek kamerayı döndürür
      if (!e.shiftKey && !e.ctrlKey) {
        selectIds([]);
        if (tool === 'select_move' && selectedObjectIds.length > 0) workspace.setSelectedObjectIds([]);
      }
      // Dokunmatikte boş alanda tek parmak kutu çizmez, görünümü döndürür (kutu seçimi fareye özgü).
      if (tool === 'select_move' && !dokunmaRef.current) {
        setInteractionBoth({ type: 'marquee', start: screen, current: screen });
      } else {
        setInteractionBoth({ type: 'orbit', lastX: e.clientX, lastY: e.clientY });
      }
      return;
    }

    setInteractionBoth({ type: tool === 'pan' ? 'pan' : 'orbit', lastX: e.clientX, lastY: e.clientY });
  };

  /* ------------------------------ Dokunma ------------------------------ */
  /**
   * Dokunmatik ekran: tek parmak = sol fare tuşu (cisim üzerinde taşıma, boşlukta görünümü döndürme; "Görünümü
   * Kaydır" aracında kaydırma); iki parmak = kaydırma + parmak aralığıyla yakınlaştırma. İkinci parmak inince
   * süren tek parmak işlemi iptal edilir (cisim yerine döner). Şeritlerdeki ve düğmelerdeki dokunmalar tuvale
   * değil kendi öğelerine gider: yalnız WebGL tuvaline değen dokunmalar işlenir.
   */
  const handleTouchStart = (e: React.TouchEvent) => {
    // Eksen rozeti (ok ucundaki X / Y / Z) de tuvalin parçasıdır: ikinci parmak oraya değse de iki parmak hareketi başlar
    const rozeteDokundu = e.target instanceof Element && e.target.closest('[data-eksen-rozeti]') !== null;
    if (!(e.target instanceof HTMLCanvasElement) && !rozeteDokundu) return;
    if (e.touches.length >= 2) {
      etkilesimiIptalEt();
      const [a, b] = [e.touches[0], e.touches[1]];
      ikiParmakRef.current = parmakCifti({ x: a.clientX, y: a.clientY }, { x: b.clientX, y: b.clientY });
      return;
    }
    if (ikiParmakRef.current) return; // iki parmaktan biri kalktı: kalan parmak yeni işlem başlatmaz
    if (rozeteDokundu) return; // tek parmak rozette: eksen sürüklemesini rozetin pointerdown'u başlattı
    const t = e.touches[0];
    dokunmaRef.current = true;
    try {
      handleMouseDown({
        button: 0, clientX: t.clientX, clientY: t.clientY, shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, preventDefault: () => {},
      } as unknown as React.MouseEvent);
    } finally {
      dokunmaRef.current = false;
    }
  };

  /* ----------------- Fare: hareket / bırakma (window) ------------------ */
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const sagTik = sagTikRef.current;
      if (sagTik && Math.hypot(e.clientX - sagTik.x, e.clientY - sagTik.y) > 4) sagTik.suruklendi = true;
      const it = interactionRef.current;
      if (!it) return;
      const l = latest.current;
      const rect = containerRef.current?.getBoundingClientRect();
      const screen = { x: e.clientX - (rect?.left || 0), y: e.clientY - (rect?.top || 0) };
      const ndc = getPointerNdc(e.clientX, e.clientY);

      if (it.type === 'orbit' || it.type === 'pan') {
        const dx = e.clientX - it.lastX;
        const dy = e.clientY - it.lastY;
        interactionRef.current = { ...it, lastX: e.clientX, lastY: e.clientY };
        if (it.type === 'pan') {
          l.setCamera((prev) => ({ ...prev, panX: prev.panX + dx, panY: prev.panY + dy }));
        } else {
          // Aşağı sürüklemek kamerayı yükseltir (cismin üstünü görürsünüz);
          // pozitif rotX kamerayı zeminin üstüne aldığı için işaret artıdır.
          l.setCamera((prev) => ({
            ...prev,
            rotY: (prev.rotY - dx * ORBIT_SPEED) % 360,
            rotX: Math.max(-CAMERA_PITCH_LIMIT, Math.min(CAMERA_PITCH_LIMIT, prev.rotX + dy * ORBIT_SPEED)),
          }));
        }
        return;
      }

      if (it.type === 'marquee') {
        const next = { ...it, current: screen };
        interactionRef.current = next;
        setInteraction(next);
        const minX = Math.min(it.start.x, screen.x);
        const maxX = Math.max(it.start.x, screen.x);
        const minY = Math.min(it.start.y, screen.y);
        const maxY = Math.max(it.start.y, screen.y);
        if (Math.hypot(maxX - minX, maxY - minY) > 8) {
          const { width, height } = l.dimensions;
          const ids = l.solids
            .filter((s) => {
              const p = projectToScreen(getSolidCenter(s), l.basis.camera, width, height);
              return !p.behind && p.x >= minX && p.x <= maxX && p.y >= minY && p.y <= maxY;
            })
            .map((s) => s.id);
          if (l.onSelectSolids) l.onSelectSolids(ids);
          else l.onSelectSolid(ids[0] || null);
        }
        return;
      }

      if (it.type === 'create') {
        const next = { ...it, currentScreen: screen };
        interactionRef.current = next;
        setInteraction(next);
        return;
      }

      if (it.type === 'rotate' || it.type === 'scale') {
        if (!it.moved && Math.hypot(e.clientX - it.startClient.x, e.clientY - it.startClient.y) < 3) return;
        if (!l.onDragSolidsTransform) return;
        let donustur: (s: Solid3DObject) => Solid3DObject;
        if (it.type === 'scale') {
          const k = tutamacOlcegi(it.merkezEkran, it.startScreen, screen);
          interactionRef.current = { ...it, sonCarpan: k };
          donustur = (s) => altElemaniOlcekle(s, l.selectionMode, k);
        } else if (it.axis === 'free') {
          const { zDerece, sagDerece } = surukleAcisi(e.clientX - it.startClient.x, e.clientY - it.startClient.y, e.shiftKey);
          const sag = l.basis.right;
          donustur = (s) => {
            let out = zDerece !== 0 ? altElemaniDondur(s, l.selectionMode, 'z', zDerece) : s;
            if (sagDerece !== 0) out = altElemaniDondur(out, l.selectionMode, { x: sag.x, y: sag.y, z: sag.z }, sagDerece);
            return out;
          };
        } else {
          const eksen = it.axis;
          // Halka düzlemi açıksa açı düzlemdeki kesişim vektörlerinden (eğik bakışta ekran açısı yanıltır);
          // düzlem kenardan görünüyorsa ekrandaki merkez etrafı açısı yedek olarak kullanılır
          const simdiVec = it.startVec ? halkaVektoru(ndc, eksen, it.merkez3B) : null;
          let derece: number;
          if (it.startVec && simdiVec) {
            derece = eksenEtrafindaAci(eksen, it.startVec, simdiVec, e.shiftKey);
          } else {
            const bakiyor = eksenKamerayaBakiyor(eksen, { x: l.basis.forward.x, y: l.basis.forward.y, z: l.basis.forward.z });
            derece = halkaAcisi(it.merkezEkran, it.startScreen, screen, bakiyor, e.shiftKey);
          }
          donustur = (s) => (derece !== 0 ? altElemaniDondur(s, l.selectionMode, eksen, derece) : s);
        }
        interactionRef.current = { ...(interactionRef.current ?? it), moved: true } as Interaction;
        l.onDragSolidsTransform(it.solidIds.map((id) => it.start[id]).filter(Boolean).map(donustur));
        return;
      }

      if (it.type === 'moveMath') {
        if (!it.moved && Math.hypot(e.clientX - it.startClient.x, e.clientY - it.startClient.y) < 3) return;
        let target: { x: number; y: number; z: number };
        if (it.axis === 'free') {
          // Serbest: nesnenin bulunduğu yükseklikteki yatay düzlemde (z değişmez)
          const hit = intersectPlane(ndc, new THREE.Plane(new THREE.Vector3(0, 0, 1), -it.planeZ));
          if (!hit) return;
          target = { x: yuvarla2(hit.x - it.startHit.x), y: yuvarla2(hit.y - it.startHit.y), z: 0 };
        } else {
          // Eksen oku: fare hareketi okun ekrandaki izdüşümüne yansıtılır (cisim gizmosuyla aynı kural)
          const { width, height } = l.dimensions;
          const o = new THREE.Vector3(it.origin.x, it.origin.y, it.origin.z);
          const tip = o.clone();
          tip[it.axis] += MATH_GIZMO_LEN;
          const c = projectToScreen(o, l.basis.camera, width, height);
          const tp = projectToScreen(tip, l.basis.camera, width, height);
          if (c.behind || tp.behind) return;
          const vx = tp.x - c.x;
          const vy = tp.y - c.y;
          const lenSq = vx * vx + vy * vy;
          if (lenSq < 64) return;
          const tParam = ((e.clientX - it.startClient.x) * vx + (e.clientY - it.startClient.y) * vy) / lenSq;
          // Ok boyunca 0,1 birimlik adımlar: "2 birim yukarı" gibi tam değerlere kolayca ulaşılır
          const d = Math.round(tParam * MATH_GIZMO_LEN * 10) / 10;
          target = { x: it.axis === 'x' ? d : 0, y: it.axis === 'y' ? d : 0, z: it.axis === 'z' ? d : 0 };
        }
        const step = { x: target.x - it.applied.x, y: target.y - it.applied.y, z: yuvarla2(target.z - it.applied.z) };
        interactionRef.current = { ...it, moved: true, applied: target };


        if (step.x !== 0 || step.y !== 0) l.workspace.moveObjects(it.objectIds, { x: step.x, y: step.y }, false);
        if (step.z !== 0) l.workspace.moveObjectsZ(it.objectIds, step.z, false);
        return;
      }

      if (it.type === 'move') {
        let delta: Point3D = { x: 0, y: 0, z: 0 };
        const { width, height } = l.dimensions;

        if (it.axis !== 'free') {
          // Eksen oku: fare hareketini okun ekran izdüşümüne yansıt.
          // İzdüşüm, okun ÇİZİLDİĞİ yerden (tutamacın sahibi cismin merkezi)
          // alınmalıdır; tabandan alınırsa perspektifte ölçek kayar.
          const anchor =
            l.solids.find((s) => s.id === it.anchorId) || l.solids.find((s) => s.id === it.solidIds[0]);
          if (!anchor) return;
          const startPos = it.startPositions[anchor.id];
          if (!startPos) return;
          // Çizilen gizmo okuyla aynı uzunluk (gizmoLen): fare oku nerede tutuyorsa orada izler
          const len = gizmoLen(anchor);
          const altBilgi = seciliAltElemanBilgisi(baslangicCisimleriRef.current[anchor.id] ?? anchor, l.selectionMode);
          const originPt = altBilgi
            ? new THREE.Vector3(altBilgi.merkez.x, altBilgi.merkez.y, altBilgi.merkez.z)
            : getSolidCenter({ ...anchor, position: startPos });
          const c = projectToScreen(originPt, l.basis.camera, width, height);
          const tip3D = new THREE.Vector3(
            originPt.x + (it.axis === 'x' ? len : 0),
            originPt.y + (it.axis === 'y' ? len : 0),
            originPt.z + (it.axis === 'z' ? len : 0)
          );
          const tp = projectToScreen(tip3D, l.basis.camera, width, height);
          if (c.behind || tp.behind) return;
          const vx = tp.x - c.x;
          const vy = tp.y - c.y;
          const lenSq = vx * vx + vy * vy;
          // Eksen (neredeyse) kameraya doğru bakıyorsa izdüşüm dejenere olur ve
          // en ufak fare hareketi uçuk ötelemeye dönüşür; bu karede taşıma yapma.
          if (lenSq < 64) return;
          const dx = e.clientX - it.startClient.x;
          const dy = e.clientY - it.startClient.y;
          const tParam = (dx * vx + dy * vy) / lenSq;
          const d = tParam * len;
          delta = { x: it.axis === 'x' ? d : 0, y: it.axis === 'y' ? d : 0, z: it.axis === 'z' ? d : 0 };
        } else if (it.vertical) {
          // Dikey taşıma: kameraya bakan düşey düzlemde kesişim
          if (it.startHit) {
            const n = l.basis.forward.clone();
            n.z = 0;
            if (n.lengthSq() < 1e-6) n.set(0, 1, 0);
            n.normalize();
            const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(n, it.startHit);
            const hit = intersectPlane(ndc, plane);
            if (hit) delta = { x: 0, y: 0, z: hit.z - it.startHit.z };
          }
        } else if (it.plane && it.startHit) {
          const hit = intersectPlane(ndc, it.plane);
          if (hit) delta = { x: hit.x - it.startHit.x, y: hit.y - it.startHit.y, z: 0 };
        }

        if (!it.moved && Math.hypot(e.clientX - it.startClient.x, e.clientY - it.startClient.y) < 3) return;

        // Mıknatıs (YAP3B): ham öteleme yapıştırma kurallarından geçer; yazım, applied, geri al ve Esc yolu aynen kalır
        const yap = { ...yapismaAyarRef.current, acik: yapismaAyarRef.current.acik && l.selectionMode === 'object' };
        if (yap.acik) {
          sonImlecRef.current = { x: e.clientX, y: e.clientY };
          let o = yapismaOturumuRef.current;
          if (!o || o.kaynak !== it.startPositions) {
            o = yapismaOturumuKur(yap.nesneAcik ? l.solids : l.solids.filter((s) => it.solidIds.includes(s.id)), it.solidIds, it.startPositions, surukleKipi(it.axis, it.vertical), yap.profil, it.startPositions);
            yapismaOturumuRef.current = o;
          }
          const capa = l.solids.find((s) => s.id === it.anchorId);
          const pxBr = capa ? pikselBasinaBirim(l.basis.camera.position, l.basis.forward, getSolidCenter(capa), height) : l.camera.zoom;
          const r = yapistir(o, { hamDelta: delta, pikselBasinaBirim: pxBr, dokunma: !(e instanceof MouseEvent), izgaraGorunur: l.camera.showGrid && yap.izgaraAcik, geciciKapali: e.altKey });
          delta = r.delta;
          const t3 = threeRef.current;
          if (t3 && kilavuzuGuncelle(t3.scene, kilavuzRef.current, r.iz, { hizaCizgisi: yap.profil.hizaCizgisi }, requestRender)) requestRender();
        }

        const target: Point3D = {
          x: Number(delta.x.toFixed(2)),
          y: Number(delta.y.toFixed(2)),
          z: Number(delta.z.toFixed(2)),
        };
        interactionRef.current = { ...it, moved: true, applied: target };



        // Birden çok cisim seçiliyse TEK bir toplu güncelleme gönderilir: aksi hâlde
        // her karede cisim başına ayrı `move:<id>` anahtarıyla dispatch edilir,
        // anahtarlar dönüşümlü değiştiği için geçmiş birleştirmesi çalışmaz ve
        // saniyeler içinde tüm geri alma geçmişi taşar.
        if ((l.selectionMode === 'face' || l.selectionMode === 'vertex') && l.onDragSolidsTransform) {
          const guncellenen: Solid3DObject[] = [];
          it.solidIds.forEach((id) => {
            const baslangic = baslangicCisimleriRef.current[id];
            if (!baslangic) return;
            const alt = seciliAltElemanBilgisi(baslangic, l.selectionMode);
            if (alt && alt.vertexIndices.length > 0) {
              guncellenen.push(altElemaniOtele(baslangic, alt.vertexIndices, target));
            }
          });
          if (guncellenen.length > 0) {
            l.onDragSolidsTransform(guncellenen);
            return;
          }
        }

        if (it.solidIds.length > 1 && l.onUpdateSolidsPosition) {
          const step: Point3D = {
            x: target.x - it.applied.x,
            y: target.y - it.applied.y,
            z: target.z - it.applied.z,
          };
          if (step.x !== 0 || step.y !== 0 || step.z !== 0) l.onUpdateSolidsPosition(it.solidIds, step);
          return;
        }

        it.solidIds.forEach((id) => {
          const orig = it.startPositions[id];
          if (!orig) return;
          l.onUpdateSolidPosition(id, {
            x: Number((orig.x + target.x).toFixed(2)),
            y: Number((orig.y + target.y).toFixed(2)),
            z: Number((orig.z + target.z).toFixed(2)),
          });
        });
      }
    };

    const onUp = () => {
      const it = interactionRef.current;
      if (!it) return;
      const l = latest.current;

      if (it.type === 'create' && l.onAddSolid) {
        tuvaldenEklendiRef.current = true;
        const distPx = Math.hypot(it.currentScreen.x - it.startScreen.x, it.currentScreen.y - it.startScreen.y);
        const size = Number(Math.max(2, Math.min(8, distPx / 20)).toFixed(l.ilkokul3B ? 0 : 1));
        const solidType = CREATE_TYPE_MAP[l.activeTool] || 'cube';
        l.onAddSolid(
          solidType,
          // Dikdörtgen prizma küp olmasın: 4 : 3 : 2 oranı; hazır ölçülü satır (Kare Prizma) kendi oranıyla büyür
          hazirOlculuCizimOlculeri(solidType, size, l.creationPreset, l.ilkokul3B),
          it.groundPos ? { x: Number(it.groundPos.x.toFixed(1)), y: Number(it.groundPos.y.toFixed(1)), z: 0 } : undefined
        );
        if (l.setActive3DTool) l.setActive3DTool('select_move');
      }

      if ((it.type === 'move' || it.type === 'rotate' || it.type === 'scale') && it.moved && l.onDragEnd) l.onDragEnd();
      if (it.type === 'scale' && it.moved && it.sonCarpan !== undefined) {
        // Not, gerçekten uygulanan çarpanı yazar (yüz / köşe kipinde boyutlar değişmez, kaydırmalar değişir);
        // şeritteki olcekle ile aynı kırpma
        setSonOlcek(Math.round(Math.min(OLCEK_EN_COK, Math.max(OLCEK_EN_AZ, it.sonCarpan)) * 100) / 100);
      }

      if (it.type === 'moveMath' && it.moved && it.applied.x === 0 && it.applied.y === 0 && it.applied.z === 0) {
        // Sürüklenip başladığı yere geri bırakıldı: kaydedilmemiş ara durum kalmasın
        l.workspace.setObjects(it.baslangicNesneleri);
      } else if (it.type === 'moveMath' && it.moved) {
        const moved = it.objectIds.map((id) => l.workspace.objects.find((o) => o.id === id)).filter(Boolean);
        l.workspace.recordHistory(
          moved.length === 1 ? `${moved[0]!.label || 'Nesne'} taşındı` : `${it.objectIds.length} nesne taşındı`
        );
      }

      interactionRef.current = null;
      setInteraction(null);
    };

    // Dokunma: iki parmak kamerayı kaydırır / yakınlaştırır; tek parmak fare hareketiyle aynı yola gider.
    const onTouchMove = (e: TouchEvent) => {
      const iki = ikiParmakRef.current;
      if (iki && e.touches.length >= 2) {
        e.preventDefault();
        const [a, b] = [e.touches[0], e.touches[1]];
        const simdi = parmakCifti({ x: a.clientX, y: a.clientY }, { x: b.clientX, y: b.clientY });
        const { dPanX, dPanY, zoomCarpani } = ikiParmakKamera(iki, simdi);
        latest.current.setCamera((prev) => ({ ...prev, panX: prev.panX + dPanX, panY: prev.panY + dPanY, zoom: clampZoom(prev.zoom * zoomCarpani) }));
        ikiParmakRef.current = simdi;
        return;
      }
      if (e.touches.length === 1 && interactionRef.current) {
        e.preventDefault();
        const t = e.touches[0];
        onMove({ clientX: t.clientX, clientY: t.clientY, shiftKey: false } as MouseEvent);
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 0) {
        ikiParmakRef.current = null;
        onUp();
      } else if (e.touches.length === 1 && ikiParmakRef.current) {
        // İki parmaktan biri kalktı: kalan parmak yeni bir işlem başlatmasın diye kayıt silinmez; tamamen kalkınca sıfırlanır.
        ikiParmakRef.current = parmakCifti({ x: e.touches[0].clientX, y: e.touches[0].clientY }, { x: e.touches[0].clientX, y: e.touches[0].clientY });
      }
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [getPointerNdc, intersectPlane, groundPlane, halkaVektoru, requestRender]);

  /* ------------------------------ Tekerlek ----------------------------- */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      latest.current.setCamera((prev) => ({ ...prev, zoom: clampZoom(prev.zoom * factor) }));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  /* ------------------------------ Klavye ------------------------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!workspaceOwnsKeyboard(e, containerRef.current)) return;
      // Bir dialog/modal açıkken (ör. "Nesne Ekle") tuval kısayolları çalışmamalı:
      // aksi hâlde modaldaki bir düğme odaklıyken Delete/Backspace arkadaki seçili
      // cismi siler, Ctrl+Z ise 3D geçmişini geri alır.
      if (isAnyModalOpen()) return;
      const target = e.target as HTMLElement | null;
      if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)) return;
      const l = latest.current;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          if (l.onRedo) {
            e.preventDefault();
            l.onRedo();
          }
        } else if (l.onUndo) {
          e.preventDefault();
          l.onUndo();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        if (l.onRedo) {
          e.preventDefault();
          l.onRedo();
        }
        return;
      }
      if (e.key === 'Escape') {
        if (etkilesimiIptalEt()) {
          // süren sürükleme iptal edildi
        } else if ((CREATE_TYPE_MAP[l.activeTool] || l.activeTool === 'donel_cisim') && l.setActive3DTool) {
          l.setActive3DTool('select_move');
        } else if (l.activeTool === 'measure_edge' && olculenAyritlarRef.current.length > 0) {
          setOlculenAyritlar([]);
        } else if (l.onSelectSolids) {
          l.onSelectSolids([]);
        }
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && (l.effectiveSelectedIds.length > 0 || l.workspace.selectedObjectIds.length > 0)) {
        e.preventDefault();
        seciliyiSil();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [etkilesimiIptalEt, seciliyiSil]);

  // Mıknatıs (YAP3B): sürüklerken Alt geçici kapatır. Alt tek başına bırakılınca Windows tarayıcısı menüye odaklanmasın; fare
  // kıpırdamasa da kare yeniden hesaplansın diye son imleç konumuyla sentetik mousemove gönderilir.
  useEffect(() => {
    const onAlt = (e: KeyboardEvent) => {
      if (e.key !== 'Alt') return;
      const tasiyor = interactionRef.current?.type === 'move';
      if (!tasiyor && performance.now() - yapismaBittiRef.current > 1000) return;
      e.preventDefault();
      const p = sonImlecRef.current;
      if (tasiyor && p && !e.repeat) window.dispatchEvent(new MouseEvent('mousemove', { clientX: p.x, clientY: p.y, altKey: e.type === 'keydown' }));
    };
    window.addEventListener('keydown', onAlt);
    window.addEventListener('keyup', onAlt);
    return () => {
      window.removeEventListener('keydown', onAlt);
      window.removeEventListener('keyup', onAlt);
    };
  }, []);

  /* ------------------------- Ekran üstü bindirmeler -------------------- */
  const overlays = useMemo(() => {
    const { width, height } = dimensions;
    const cam = basis.camera;
    const gizmoLabels: { id: string; axis: Axis; x: number; y: number }[] = [];
    const coordBadges: { id: string; x: number; y: number; text: string }[] = [];
    // Koordinat rozeti yalnız sürükleme sırasında: ekranı kapatmasın, durağan konum Bağlamlar sekmesinde okunur.
    const surukleniyor = interaction?.type === 'move' || interaction?.type === 'moveMath';

    if (activeTool === 'select_move' && !oynayan) {
      solids.forEach((solid) => {
        if (!effectiveSelectedIds.includes(solid.id)) return;
        const altBilgi = seciliAltElemanBilgisi(solid, selectionMode);
        const center = altBilgi
          ? new THREE.Vector3(altBilgi.merkez.x, altBilgi.merkez.y, altBilgi.merkez.z)
          : getSolidCenter(solid);
        // Etiketler çizilen okların ucunun biraz ötesinde (gizmoLen; eskiden başka bir uzunlukla okların çok ötesinde kalıyordu)
        const len = gizmoLen(solid);
        (['x', 'y', 'z'] as Axis[]).forEach((axis) => {
          const tip = center.clone();
          tip[axis] += len * 1.12;
          const p = projectToScreen(tip, cam, width, height);
          if (!p.behind) gizmoLabels.push({ id: solid.id, axis, x: p.x, y: p.y });
        });
        const top = center.clone();
        const c = projectToScreen(top, cam, width, height);
        if (!c.behind && surukleniyor) {
          coordBadges.push({
            id: solid.id,
            x: c.x,
            y: c.y - 34,
            text: `X: ${formatTurkishNumber(solid.position.x)}  Y: ${formatTurkishNumber(solid.position.y)}  Z: ${formatTurkishNumber(solid.position.z)}`,
          });
        }
      });
    }

    // Seçili 2B nesnelerin ortak gizmosu: eksen rozetleri ve yükseklik etiketi
    const mathMerkez = activeTool === 'select_move' ? mathGizmoMerkezi(objects, selectedObjectIds) : null;
    if (mathMerkez) {
      const center = new THREE.Vector3(mathMerkez.x, mathMerkez.y, mathMerkez.z);
      (['x', 'y', 'z'] as Axis[]).forEach((axis) => {
        const tip = center.clone();
        tip[axis] += MATH_GIZMO_LEN * 1.12;
        const p = projectToScreen(tip, cam, width, height);
        if (!p.behind) gizmoLabels.push({ id: EKSEN_ROZETI_NESNE, axis, x: p.x, y: p.y });
      });
      const c = projectToScreen(center, cam, width, height);
      const tek = selectedObjectIds.length === 1 ? objects.find((o) => o.id === selectedObjectIds[0]) : undefined;
      if (!c.behind && surukleniyor) {
        coordBadges.push({
          id: 'nesne',
          x: c.x,
          y: c.y - 34,
          text:
            tek && tek.type === 'point'
              ? `X: ${formatTurkishNumber(tek.x)}  Y: ${formatTurkishNumber(tek.y)}  Z: ${formatTurkishNumber(noktaZ(tek))}`
              : `Z: ${formatTurkishNumber(mathMerkez.z)}`,
        });
      }
    }

    let faceBadge: { x: number; y: number; label: string; yazi: OlcuYazisi3B; renk: string } | null = null;
    const inspected = solids.find((s) => s.selectedFaceIndex !== null && s.selectedFaceIndex !== undefined);
    if (inspected && inspected.selectedFaceIndex !== null) {
      const mesh = generateSolidMesh(inspected);
      const face = mesh.faces.find((f, idx) => (f.faceIndex ?? idx) === inspected.selectedFaceIndex);
      if (face) {
        // Dönel cismin bir yüzü (yanal yüzey, bölgenin kopyası) çok sayıda parçadan oluşur: alan ve merkez hepsinden
        const parcalar = inspected.type === 'donel' ? mesh.faces.filter((f, idx) => (f.faceIndex ?? idx) === inspected.selectedFaceIndex) : [face];
        const centroid = new THREE.Vector3();
        let koseSayisi = 0;
        parcalar.forEach((p) => p.vertexIndices.forEach((i) => {
          const v = mesh.vertices[i];
          if (v) {
            centroid.add(new THREE.Vector3(v.x, v.y, v.z));
            koseSayisi += 1;
          }
        }));
        centroid.divideScalar(Math.max(1, koseSayisi));
        const yuzAlani = parcalar.reduce((t, p) => t + computeFaceArea(mesh.vertices, p.vertexIndices), 0);
        const p = projectToScreen(centroid, cam, width, height);
        if (!p.behind) {
          // 2B'deki adsız alan yazımı: "Alan = 12 br²" (ölçülerin tam sayı kuralı kademeye göre)
          faceBadge = {
            x: p.x,
            y: p.y,
            label: face.label || 'Yüz',
            yazi: yuzAlaniYazisi(yuzAlani, olcuYazim),
            renk: inspected.color || DEFAULT_SOLID_COLOR,
          };
        }
      }
    }

    // Uzunluk Ölçme etiketleri: ayrıtın orta noktasında, 2B'deki adsız uzunluk yazımıyla ("≈ 3,46 br", "4 br")
    const edgeLabels: { key: string; x: number; y: number; yazi: OlcuYazisi3B; renk: string }[] = [];
    olculenAyritlar.forEach((a) => {
      const solid = solids.find((s) => s.id === a.solidId);
      if (!solid) return;
      const olcu = ayritOlcusu(solid, a.edgeIdx);
      if (!olcu) return;
      const p = projectToScreen(olcu.orta, cam, width, height);
      // İlkokulda ayrıt tam sayı birim; tam değilse "yaklaşık" (2B ile aynı kural, 4. tur [176])
      if (!p.behind) {
        edgeLabels.push({ key: ayritAnahtari(a), x: p.x, y: p.y, yazi: ayritOlcusuYazisi(olcu.uzunluk, olcuYazim, ilkokul3B), renk: solid.color || DEFAULT_SOLID_COLOR });
      }
    });

    return { gizmoLabels, coordBadges, faceBadge, edgeLabels };
  }, [solids, effectiveSelectedIds, activeTool, basis, dimensions, objects, selectedObjectIds, olculenAyritlar, interaction, ilkokul3B, olcuYazim, oynayan]);

  /**
   * Ekran üstü bindirmeler (ipucu şeritleri, kapsüller, araç çubukları) kök
   * kapsayıcının İÇİNDE olduğu için mousedown olayları tuvalin handleMouseDown'ına
   * sızar; bu da düğmeye basıldığı anda seçimin temizlenmesine, kutu-seçim
   * başlamasına veya oluşturma modunda istenmeyen bir cisim eklenmesine yol açar.
   * Etkileşimli her bindirme bu koruyucuyu kullanmalıdır.
   */
  const stopMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
  }, []);

  const isCreationMode = Boolean(CREATE_TYPE_MAP[activeTool]);
  const cursorClass =
    activeTool === 'pan'
      ? 'cursor-move'
      : activeTool === 'delete'
        ? 'cursor-not-allowed'
        : activeTool === 'inspect' || activeTool === 'measure_edge' || activeTool === 'donel_cisim'
          ? 'cursor-crosshair'
          : activeTool === 'scale_3d'
            ? 'cursor-nwse-resize'
            : isCreationMode
              ? 'cursor-crosshair'
              : 'cursor-grab active:cursor-grabbing';

  const unfoldTarget =
    solids.find((s) => s.id === selectedSolidId) || (solids.length === 1 ? solids[0] : null);
  // Sürgüye bağlama yalnız kaydırıcı aracı olan kademede (ilkokulda kaydırıcı yok)
  const surguVar = aracGorunurMu(kademeDuzeyi, 'slider');
  // Üst çubuk (açınım, döndürme açısı): geniş tuvalde düğme satırında, dar tuvalde altında ve kısa
  const genisUst = dimensions.width >= UST_SATIR_EN_AZ;
  // Dar tuvalde görünüm küpünün (sol üst, 90 px) yanından geçsin diye biraz sağa kayar
  // Sağa 3rem kaydığı için genişliği de iki yandan 3rem daralır: 2D + 3D düzeninde dar 3B bölmede sağdan taşıyordu
  // (Dönel Cisim açı çubuğu; denetim 2026-12-01). Sığmayan öğeler alt satıra geçer (KayanCubuk flex-wrap).
  const ustCubukSinifi = `${UST_CUBUK_SINIFI} ${genisUst ? '!top-3' : '!top-[6.25rem] !left-[calc(50%+3rem)] !max-w-[calc(100%-8rem)]'}`;

  // Şeritlerin ortak açıklaması: cisim seçili değilse yönerge
  const secimYok = seciliCisimler.length === 0;
  const kopyaDugmesiKapali = secimYok || !onAddSolidCopy;

  // İnceleme: seçili yüzün cismi, dizini, rengi ve karşı yüzü
  const incelenen = solids.find((s) => s.selectedFaceIndex !== null && s.selectedFaceIndex !== undefined) ?? null;
  const incelenenYuz = incelenen && incelenen.selectedFaceIndex !== null ? incelenen.selectedFaceIndex : null;
  const incelenenRenk = incelenen && incelenenYuz !== null ? incelenen.faceColors?.[incelenenYuz] ?? null : null;
  const incelenenKarsi =
    incelenen && incelenenYuz !== null && incelenen.type !== 'donel'
      ? karsiYuz(incelenen.type, incelenenYuz, (incelenen.unfoldProgress || 0) > 0)
      : null;

  const koseDugmesi = (etkin: boolean, kapali = false) =>
    `w-9 h-9 shrink-0 rounded-xl flex items-center justify-center border shadow-sm backdrop-blur-md transition-colors ${
      etkin
        ? 'bg-primary border-primary text-primary-foreground cursor-pointer'
        : kapali
          ? 'bg-card/95 border-border text-muted-foreground/50 cursor-not-allowed'
          : 'bg-card/95 border-border text-foreground hover:bg-accent cursor-pointer'
    }`;
  const secenekDugmesi = (etkin: boolean) =>
    `inline-flex min-h-[36px] items-center rounded-lg px-2.5 text-[12px] font-bold transition-colors cursor-pointer ${
      etkin ? 'bg-accent text-foreground ring-1 ring-primary/25' : 'text-foreground hover:bg-muted'
    }`;

  const olcumMenusuCismi = cisimOlcumMenusu?.solidId ? solids.find((s) => s.id === cisimOlcumMenusu.solidId) : undefined;
  const olcumMenusu2BNesne = cisimOlcumMenusu?.mathObjectId ? objects.find((o) => o.id === cisimOlcumMenusu.mathObjectId) : undefined;
  const cisimOlcumunuDegistir = (solidId: string, tur: 'hacim' | 'alan') => {
    const goster = !cisimOlcumleri[solidId]?.[tur];
    setCisimOlcumleri((prev) => ({ ...prev, [solidId]: { ...prev[solidId], [tur]: goster } }));
    if (goster) {
      workspace.setViewport((prev) => prev.showMeasurements === false ? { ...prev, showMeasurements: true } : prev);
      window.dispatchEvent(new Event('geoeba:show-measurements'));
    }
  };

  const sagTikBasligi = useMemo(() => {
    if (!cisimOlcumMenusu) return '3B Uzay';
    if (olcumMenusu2BNesne) {
      return olcumMenusu2BNesne.label || (olcumMenusu2BNesne.type === 'point' ? 'Nokta' : 'Nesne');
    }
    if (olcumMenusuCismi) {
      if (typeof cisimOlcumMenusu.vertexIndex === 'number') {
        return `${olcumMenusuCismi.name} · Köşe Noktası`;
      }
      if (typeof cisimOlcumMenusu.faceIndex === 'number') {
        const yuzAdi =
          generateSolidMesh(olcumMenusuCismi).faces.find((f, idx) => (f.faceIndex ?? idx) === cisimOlcumMenusu.faceIndex)?.label || 'Yüzey';
        return `${olcumMenusuCismi.name} · ${yuzAdi}`;
      }
      return olcumMenusuCismi.name || 'Cisim';
    }
    return '3B Görünüm ve Yakalama';
  }, [cisimOlcumMenusu, olcumMenusu2BNesne, olcumMenusuCismi]);

  const sagTikMaddeleri = useMemo<ContextMenuItem[]>(() => {
    if (!cisimOlcumMenusu) return [];

    if (olcumMenusu2BNesne) {
      const noktaMi = olcumMenusu2BNesne.type === 'point';
      const nesne = olcumMenusu2BNesne;
      // Lisede çokgen ve fonksiyon grafiği eksen etrafında döndürülebilir (Dönel Cisim aracıyla aynı iş)
      const donelOlur = (nesne.type === 'polygon' || nesne.type === 'function') && arac3BGorunurMu(kademeDuzeyi, 'donel_cisim');
      const donelMaddesi: ContextMenuItem[] = donelOlur
        ? [
            {
              id: 'donel-cisim-olustur',
              label: 'Dönel cisim oluştur',
              icon: <Rotate3d className="w-4 h-4" />,
              submenu: (['x', 'y'] as DonelEksen[]).map((eksen) => ({
                id: `donel-eksen-${eksen}`,
                label: `${eksen} ekseni etrafında döndür`,
                onSelect: () => donelOlustur({ kaynakId: nesne.id, eksen }),
              })),
            },
          ]
        : [];
      return [
        ...donelMaddesi,
        {
          id: 'nesne-2b-sil',
          label: noktaMi ? 'Noktayı Sil' : 'Nesneyi Sil',
          icon: <Trash2 className="w-4 h-4" />,
          danger: true,
          separatorBefore: donelMaddesi.length > 0,
          onSelect: () => {
            workspace.deleteObjects([olcumMenusu2BNesne.id]);
            workspace.setSelectedObjectIds([]);
          },
        },
      ];
    }

    if (olcumMenusuCismi) {
      const maddeler: ContextMenuItem[] = [];
      if (activeTool !== 'select_move' && setActive3DTool) {
        maddeler.push({
          id: 'cisim-tasi',
          label: 'Taşı',
          icon: <MousePointer className="w-4 h-4" />,
          onSelect: () => {
            selectIds([olcumMenusuCismi.id]);
            setActive3DTool('select_move');
          },
        });
      }
      if (!ilkokul3B) {
        maddeler.push({
          id: 'cisim-olcme',
          label: 'Ölçme',
          icon: <Ruler className="w-4 h-4" />,
          submenu: [
            {
              id: 'cisim-hacim',
              label: cisimOlcumleri[olcumMenusuCismi.id]?.hacim ? 'Hacim ölçümünü gizle' : 'Hacmini ölç',
              onSelect: () => cisimOlcumunuDegistir(olcumMenusuCismi.id, 'hacim'),
            },
            {
              id: 'cisim-alan',
              label: cisimOlcumleri[olcumMenusuCismi.id]?.alan ? 'Yüzey alanı ölçümünü gizle' : 'Yüzey alanını ölç',
              onSelect: () => cisimOlcumunuDegistir(olcumMenusuCismi.id, 'alan'),
            },
          ],
        });
      }
      // Sürgüye bağla (cisimBaglari.ts): açınım ya da dönel cismin döndürme açısı doğrudan, ölçüler alt menüde. Kaydırıcı
      // aracı olmayan kademede (ilkokul) yok; cismin dönme açısı yalnız lisede.
      if (aracGorunurMu(kademeDuzeyi, 'slider')) {
        const cisim = olcumMenusuCismi;
        const ozellikler = cisimOzellikleri(cisim, { donme: kademeDuzeyi === 'lise' || kademeDuzeyi === 'tum' });
        const bagliSurgu = (oz: CisimOzelligi) => cisimSurgusu(workspace.kaynakNesneler, cisim.id, oz);
        const anaOzellik = ozellikler.find((o) => o.oz === 'acinim' || o.oz === 'donelAci');
        if (anaOzellik) {
          const bagli = bagliSurgu(anaOzellik.oz);
          const acinimMi = anaOzellik.oz === 'acinim';
          maddeler.push({
            id: `cisim-surgu-${anaOzellik.oz}`,
            label: bagli
              ? `${acinimMi ? 'Açınım' : 'Döndürme açısı'} ${bagli.variableName} sürgüsüne bağlı`
              : `${acinimMi ? 'Açınımı' : 'Döndürme açısını'} sürgüye bağla`,
            icon: <Link2 className="w-4 h-4" />,
            separatorBefore: maddeler.length > 0,
            onSelect: () => cismiSurguyeBagla(cisim.id, anaOzellik.oz),
          });
        }
        const olculer = ozellikler.filter((o) => o !== anaOzellik);
        if (olculer.length > 0) {
          maddeler.push({
            id: 'cisim-surgu-olcu',
            label: 'Ölçüyü sürgüye bağla',
            icon: <Link2 className="w-4 h-4" />,
            separatorBefore: !anaOzellik && maddeler.length > 0,
            submenu: olculer.map(({ oz, ad }) => {
              const bagli = bagliSurgu(oz);
              return {
                id: `cisim-surgu-${oz}`,
                label: bagli ? `${ad} (${bagli.variableName})` : ad,
                checked: !!bagli,
                onSelect: () => cismiSurguyeBagla(cisim.id, oz),
              };
            }),
          });
        }
      }
      if (typeof cisimOlcumMenusu.faceIndex === 'number') {
        const fIdx = cisimOlcumMenusu.faceIndex;
        const yuzAdi =
          generateSolidMesh(olcumMenusuCismi).faces.find((f, idx) => (f.faceIndex ?? idx) === fIdx)?.label || 'Yüzey';
        maddeler.push({
          id: 'yuzeyi-sec',
          label: `Yüzeyi Seç (${yuzAdi})`,
          icon: <Layers className="w-4 h-4" />,
          separatorBefore: maddeler.length > 0,
          onSelect: () => {
            setSelectionMode('face');
            selectIds([olcumMenusuCismi.id]);
            onUpdateSolid?.(olcumMenusuCismi.id, { selectedFaceIndex: fIdx, selectedVertexIndex: null });
          },
        });
      }
      if (typeof cisimOlcumMenusu.vertexIndex === 'number') {
        const vIdx = cisimOlcumMenusu.vertexIndex;
        maddeler.push({
          id: 'noktayi-sil',
          label: 'Noktayı Sil (Bağlı Yüzeylerle)',
          icon: <Trash2 className="w-4 h-4" />,
          danger: true,
          separatorBefore: maddeler.length > 0,
          onSelect: () => noktayiSil(olcumMenusuCismi.id, vIdx),
        });
      }
      if (typeof cisimOlcumMenusu.faceIndex === 'number') {
        const fIdx = cisimOlcumMenusu.faceIndex;
        const yuzAdi =
          generateSolidMesh(olcumMenusuCismi).faces.find((f, idx) => (f.faceIndex ?? idx) === fIdx)?.label || 'Yüzey';
        maddeler.push({
          id: 'yuzeyi-sil',
          label: `Yüzeyi Sil (${yuzAdi})`,
          icon: <Trash2 className="w-4 h-4" />,
          danger: true,
          separatorBefore: typeof cisimOlcumMenusu.vertexIndex !== 'number' && maddeler.length > 0,
          onSelect: () => yuzuSil(olcumMenusuCismi.id, fIdx),
        });
      }
      maddeler.push({
        id: 'cismi-sil',
        label: 'Cismi Sil',
        icon: <Trash2 className="w-4 h-4" />,
        danger: true,
        separatorBefore: maddeler.length > 0,
        onSelect: () => onDeleteSolid?.(olcumMenusuCismi.id),
      });
      return maddeler;
    }

    // Boş alan / düzlem sağ tık menüsü (2B tuval ile uyumlu: görünüm ayarları + yakalama/snap seçenekleri)
    const bosta: ContextMenuItem[] = [
      {
        id: 'zemini-goster',
        label: 'Zemini Göster (Izgara)',
        icon: <Grid3x3 className="w-4 h-4" />,
        checked: camera.showGrid,
        onSelect: () => setCamera((prev) => ({ ...prev, showGrid: !prev.showGrid })),
      },
      ...(!ilkokul3B
        ? [
            {
              id: 'eksenleri-goster',
              label: 'Eksenleri Göster',
              checked: camera.showAxes,
              onSelect: () => setCamera((prev) => ({ ...prev, showAxes: !prev.showAxes })),
            } as ContextMenuItem,
          ]
        : []),
      {
        id: 'miknatis-acik',
        label: 'Mıknatıs (Yakalama)',
        icon: <Magnet className="w-4 h-4" />,
        separatorBefore: true,
        checked: yapisma3B.acik,
        onSelect: () => yapisma3B.degistir(),
      },
      {
        id: 'duzlem-cizgilerine-snap',
        label: 'Düzlem Çizgilerine Yakala (Izgara Snap)',
        checked: yapisma3B.acik && yapisma3B.izgaraAcik,
        onSelect: () => {
          if (!yapisma3B.acik) yapisma3B.degistir();
          if (yapisma3B.acik || !yapisma3B.izgaraAcik) yapisma3B.izgaraDegistir();
        },
      },
      {
        id: 'nesneye-snap',
        label: 'Nesneye Yakala (Nesne Snap)',
        checked: yapisma3B.acik && yapisma3B.nesneAcik,
        onSelect: () => {
          if (!yapisma3B.acik) yapisma3B.degistir();
          if (yapisma3B.acik || !yapisma3B.nesneAcik) yapisma3B.nesneDegistir();
        },
      },
      {
        id: 'gorunum-ayarlari',
        label: 'Görünüm Ayarları',
        icon: <Eye className="w-4 h-4" />,
        separatorBefore: true,
        submenu: [
          {
            id: 'gorunum-yuzler',
            label: 'Yüzleri Göster',
            checked: showGlobalFaces,
            onSelect: () => props.setShowGlobalFaces?.(!showGlobalFaces),
          },
          {
            id: 'gorunum-ayritlar',
            label: 'Ayrıtları Göster',
            checked: showGlobalEdges,
            onSelect: () => props.setShowGlobalEdges?.(!showGlobalEdges),
          },
          {
            id: 'gorunum-koseler',
            label: 'Köşeleri Göster',
            checked: showGlobalVertices,
            onSelect: () => props.setShowGlobalVertices?.(!showGlobalVertices),
          },
          {
            id: 'kamera-izometrik',
            label: 'İzometrik Görünüm',
            separatorBefore: true,
            onSelect: () =>
              props.onSetCameraPreset
                ? props.onSetCameraPreset('isometric')
                : setCamera((prev) => ({ ...prev, rotX: 25, rotY: -40, panX: 0, panY: 30, zoom: 55 })),
          },
          {
            id: 'kamera-onden',
            label: 'Önden Görünüm',
            onSelect: () =>
              props.onSetCameraPreset
                ? props.onSetCameraPreset('front')
                : setCamera((prev) => ({ ...prev, rotX: 0, rotY: 0, panX: 0, panY: 30, zoom: 55 })),
          },
          {
            id: 'kamera-ustten',
            label: 'Üstten Görünüm',
            onSelect: () =>
              props.onSetCameraPreset
                ? props.onSetCameraPreset('top')
                : setCamera((prev) => ({ ...prev, rotX: 85, rotY: 0, panX: 0, panY: 0, zoom: 55 })),
          },
          {
            id: 'kamera-sagdan',
            label: 'Sağdan Görünüm',
            onSelect: () =>
              props.onSetCameraPreset
                ? props.onSetCameraPreset('right')
                : setCamera((prev) => ({ ...prev, rotX: 0, rotY: -90, panX: 0, panY: 30, zoom: 55 })),
          },
        ],
      },
      {
        id: 'gorunumu-sifirla',
        label: 'Görünümü Sıfırla',
        icon: <RotateCcw className="w-4 h-4" />,
        separatorBefore: true,
        onSelect: () => (props.onResetView ? props.onResetView() : setCamera(kamerayiSifirla)),
      },
      {
        id: 'ayarlar-3b',
        label: 'Ayarlar',
        icon: <Settings className="w-4 h-4" />,
        onSelect: () => window.dispatchEvent(new CustomEvent('geoeba:calisma-ayarlari', { detail: 'duzlem' })),
      },
    ];
    return bosta;
  }, [
    cisimOlcumMenusu,
    olcumMenusu2BNesne,
    olcumMenusuCismi,
    activeTool,
    setActive3DTool,
    selectIds,
    ilkokul3B,
    cisimOlcumleri,
    onUpdateSolid,
    noktayiSil,
    yuzuSil,
    onDeleteSolid,
    camera.showGrid,
    camera.showAxes,
    setCamera,
    yapisma3B,
    showGlobalFaces,
    showGlobalEdges,
    showGlobalVertices,
    props,
    workspace,
    kademeDuzeyi,
    cismiSurguyeBagla,
    donelOlustur,
  ]);
  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={(e) => {
        const solidType = CREATE_TYPE_MAP[activeTool];
        const t = threeRef.current;
        if (!solidType || creationMethod !== 'instant' || !t) return;
        const ndc = getPointerNdc(e.clientX, e.clientY);
        const ground = intersectPlane(ndc, groundPlane);
        if (ground && Math.hypot(ground.x, ground.y) <= 200) {
          const dims = cisimOlculeriniBirlestir(solidType, creationPreset);
          const yap = yapismaAyarRef.current;
          const ham = { x: ground.x, y: ground.y, z: 0 };
          const konum = yerlesimKonumuHesapla(solids, solidType, dims, ham, {
            acik: yap.acik && !e.altKey,
            izgaraAcik: yap.izgaraAcik,
            nesneAcik: yap.nesneAcik,
            izgaraGorunur: camera.showGrid,
            pikselBasinaBirim: pikselBasinaBirim(basis.camera.position, basis.forward, ham, dimensions.height),
            profil: yap.profil,
          });
          onizlemeKonumuRef.current = konum;
          t.previewGroup.position.set(konum.x, konum.y, konum.z);
          t.previewGroup.visible = true;
        } else {
          onizlemeKonumuRef.current = null;
          t.previewGroup.visible = false;
        }
        requestRender();
      }}
      onMouseLeave={() => {
        onizlemeKonumuRef.current = null;
        if (threeRef.current && threeRef.current.previewGroup.visible) {
          threeRef.current.previewGroup.visible = false;
          requestRender();
        }
      }}
      onTouchStart={handleTouchStart}
      onContextMenu={(e) => {
        e.preventDefault();
        const sagTik = sagTikRef.current;
        sagTikRef.current = null;
        // Sağ tuşla sürükleme kamerayı kaydırmaya devam eder; yalnız kısa tıklama menü açar.
        if (sagTik?.suruklendi || e.target !== canvasRef.current) return;
        const ndc = getPointerNdc(e.clientX, e.clientY);
        const vHit = pickVertex(ndc);
        const hit = pickSolid(ndc);
        const mathHit = pickMathObject(ndc);
        const solidDist = hit && threeRef.current ? threeRef.current.raycaster.ray.origin.distanceTo(hit.point) : Infinity;
        if (vHit && vHit.distance <= solidDist + 0.45) {
          selectIds([vHit.solidId]);
          workspace.setSelectedObjectIds([]);
          onUpdateSolid?.(vHit.solidId, { selectedVertexIndex: vHit.vertexIndex, selectedFaceIndex: null });
          setCisimOlcumMenusu({
            solidId: vHit.solidId,
            faceIndex: hit?.solidId === vHit.solidId ? hit.faceIndex : null,
            vertexIndex: vHit.vertexIndex,
            x: e.clientX,
            y: e.clientY,
          });
          return;
        }
        if (mathHit && mathHit.distance <= solidDist) {
          selectIds([]);
          workspace.setSelectedObjectIds([mathHit.objectId]);
          setCisimOlcumMenusu({ mathObjectId: mathHit.objectId, x: e.clientX, y: e.clientY });
          return;
        }
        // Fonksiyon grafiği (taşınmadığı için mathObjectId taşımaz): menüsünde lisede "Dönel cisim oluştur" var
        const fonksiyonId = !hit && !mathHit ? pickDonelKaynagi(ndc) : null;
        if (fonksiyonId && objects.find((o) => o.id === fonksiyonId)?.type === 'function') {
          selectIds([]);
          workspace.setSelectedObjectIds([fonksiyonId]);
          setCisimOlcumMenusu({ mathObjectId: fonksiyonId, x: e.clientX, y: e.clientY });
          return;
        }
        if (!hit) {
          setCisimOlcumMenusu({ solidId: null, faceIndex: null, vertexIndex: null, mathObjectId: null, x: e.clientX, y: e.clientY });
          return;
        }
        selectIds([hit.solidId]);
        workspace.setSelectedObjectIds([]);
        if (selectionMode === 'face' && onUpdateSolid) {
          onUpdateSolid(hit.solidId, { selectedFaceIndex: hit.faceIndex, selectedVertexIndex: null });
        }
        setCisimOlcumMenusu({ solidId: hit.solidId, faceIndex: hit.faceIndex, vertexIndex: null, x: e.clientX, y: e.clientY });
      }}
      className={`flex-1 w-full h-full min-h-0 relative select-none overflow-hidden touch-none bg-background ${cursorClass}`}
    >
      {/* 2B GÖRÜNÜM PENCERESİNİN KARELİ KÂĞIDI: tuvalin ARKASINDA; tuval bu karede saydam temizlenir, cisimler üstüne çizilir */}
      {izdusumKaresi && (() => {
        const { x, y, s: kenar } = izdusumKaresi;
        const c = izdusumCerceve ?? izdusumCercevesi(null, izdusumKaresi.yon);
        const birim = kenar / (2 * c.h);
        const cizgiler: React.ReactNode[] = [];
        for (let u = Math.ceil(c.cu - c.h); u <= Math.floor(c.cu + c.h); u++) {
          const px = (u - (c.cu - c.h)) * birim;
          cizgiler.push(<line key={`u${u}`} x1={px} y1={0} x2={px} y2={kenar} className={u === 0 ? 'stroke-foreground/55' : 'stroke-foreground/25'} strokeWidth={u === 0 ? 1.4 : 1} />);
        }
        for (let v = Math.ceil(c.cv - c.h); v <= Math.floor(c.cv + c.h); v++) {
          const py = (c.cv + c.h - v) * birim;
          cizgiler.push(<line key={`v${v}`} x1={0} y1={py} x2={kenar} y2={py} className={v === 0 ? 'stroke-foreground/55' : 'stroke-foreground/25'} strokeWidth={v === 0 ? 1.4 : 1} />);
        }
        return (
          <svg aria-hidden="true" data-izdusum-kagidi className="absolute bg-card" style={{ left: x, top: y, width: kenar, height: kenar }} width={kenar} height={kenar}>
            {cizgiler}
          </svg>
        );
      })()}

      {/* WebGL tuvali */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

      {/* 2B GÖRÜNÜM PENCERESİ: başlık, yön sekmeleri ve çerçeve (tuvalin üstünde) */}
      {izdusumKaresi && (
        <div
          role="region"
          aria-label={`${IZDUSUM_YONLERI[izdusumKaresi.yon].ad} görünüm`}
          data-izdusum={izdusumKaresi.yon}
          className="absolute z-30 pointer-events-none"
          style={{ left: izdusumKaresi.x, top: izdusumKaresi.y - 40, width: izdusumKaresi.s, height: izdusumKaresi.s + 40 }}
        >
          <div className="pointer-events-auto flex h-10 items-center gap-1 rounded-t-2xl border border-b-0 border-border bg-card/95 px-1.5 shadow-sm backdrop-blur-md" onMouseDown={stopMouseDown}>
            {(Object.keys(IZDUSUM_YONLERI) as IzdusumYonu[]).map((yon) => (
              <button
                key={yon}
                type="button"
                data-izdusum-yonu={yon}
                aria-pressed={izdusumKaresi.yon === yon}
                onClick={() => setIzdusum(yon)}
                className={`h-7 min-w-0 flex-1 rounded-lg px-0.5 text-[12px] font-bold transition-colors cursor-pointer ${
                  izdusumKaresi.yon === yon ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-accent'
                }`}
              >
                {IZDUSUM_YONLERI[yon].ad}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setIzdusum(null)}
              aria-label="2B görünümü kapat"
              title="Kapat"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <CarpiSimgesi className="h-4 w-4" />
            </button>
          </div>
          {/* Kare tuvalin üstündedir: içine basmak arkadaki 3B sahneye geçmez */}
          <div className="h-[calc(100%-2.5rem)] rounded-b-2xl border border-border shadow-sm pointer-events-auto" onMouseDown={stopMouseDown} onWheel={(e) => e.stopPropagation()} />
        </div>
      )}

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm font-bold text-muted-foreground">
          {webglError}
        </div>
      )}

      {/* 1. ÜST KONTROL ŞERİDİ & 2D / 3D GEÇİŞ BUTONLARI */}
      <div className="absolute top-3 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
        {/* Sol üst köşe: 2B tuvaldeki gibi Taşı · Döndür ve İncele · Geri Al · Yinele + cisim sayısı */}
        <div className="flex items-center gap-2 pointer-events-auto" onMouseDown={stopMouseDown}>
          <div
            className="absolute top-12 left-0 flex items-center p-0.5 rounded-xl bg-card/95 backdrop-blur-md border border-border shadow-sm"
            role="group"
            aria-label="Seçim modu"
          >
            {([
              { kip: 'object' as SelectionMode3D, etiket: 'Nesne', baslik: 'Nesne Seç — tıklanan katı cismin tamamı seçilir', simge: <Box className="w-3.5 h-3.5" /> },
              { kip: 'face' as SelectionMode3D, etiket: 'Yüzey', baslik: 'Yüzey Seç — tıklanan yüzey seçilir; taşıma ve büyütme o şekle uygulanır', simge: <Layers className="w-3.5 h-3.5" /> },
              { kip: 'vertex' as SelectionMode3D, etiket: 'Nokta', baslik: 'Nokta Seç — tıklanan köşe noktası seçilir; silindiğinde bağlı yüzeyler de silinir', simge: <CircleDot className="w-3.5 h-3.5" /> },
            ]).map((m) => {
              const etkin = selectionMode === m.kip;
              return (
                <button
                  key={m.kip}
                  type="button"
                  onClick={() => {
                    setSelectionMode(m.kip);
                    if (m.kip === 'object' && onUpdateSolid) {
                      solids.forEach((s) => {
                        if (s.selectedFaceIndex != null || s.selectedVertexIndex != null) {
                          onUpdateSolid(s.id, { selectedFaceIndex: null, selectedVertexIndex: null });
                        }
                      });
                    }
                  }}
                  aria-pressed={etkin}
                  title={m.baslik}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    etkin ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  {m.simge}
                  <span>{m.etiket}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setActive3DTool?.('select_move')}
            aria-label="Taşı"
            aria-pressed={activeTool === 'select_move'}
            title="Taşı — cismi seçip sürükleyin; oklarla eksen boyunca taşıyın"
            className={koseDugmesi(activeTool === 'select_move')}
          >
            <MousePointer className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setActive3DTool?.(activeTool === 'orbit' ? 'select_move' : 'orbit')}
            aria-label="Döndür ve İncele"
            aria-pressed={activeTool === 'orbit'}
            title="Döndür ve İncele — sürükleyerek sahneyi her yönden inceleyin"
            className={koseDugmesi(activeTool === 'orbit')}
          >
            <Orbit className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={yapisma3B.degistir}
            aria-label="Mıknatıs"
            aria-pressed={yapisma3B.acik}
            title={ilkokul3B ? 'Mıknatıs — cisimler yan yana ve üst üste düzgün oturur' : 'Mıknatıs — taşınan cisim yanındaki ve altındaki cisme oturur, iç içe girmez (sürüklerken Alt: serbest)'}
            className={koseDugmesi(yapisma3B.acik)}
          >
            <Magnet className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => onUndo?.()}
            disabled={!canUndo}
            aria-label="Geri Al"
            aria-keyshortcuts="Control+Z"
            title="Geri Al (Ctrl+Z)"
            className={koseDugmesi(false, !canUndo)}
          >
            <RotateCcw className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => onRedo?.()}
            disabled={!canRedo}
            aria-label="Yinele"
            aria-keyshortcuts="Control+Y"
            title="Yinele (Ctrl+Y)"
            className={koseDugmesi(false, !canRedo)}
          >
            <RotateCw className="w-[18px] h-[18px]" />
          </button>
        </div>

        <div
          className="flex items-center p-1 rounded-2xl bg-card/95 backdrop-blur-md border border-border shadow-md pointer-events-auto"
          role="group"
          aria-label="2B / 3B görünüm"
          onMouseDown={stopMouseDown}
        >
          <button
            type="button"
            onClick={onSwitchTo2D}
            aria-pressed="false"
            title="2B çizim düzlemine geç"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold text-muted-foreground hover:text-foreground hover:bg-muted transition-all cursor-pointer"
          >
            <Grid3x3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>2B</span>
          </button>
          <button
            type="button"
            aria-pressed="true"
            title="3B uzay (açık)"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-ada-deniz to-ada-vurgu text-primary-foreground shadow-sm cursor-default"
          >
            <Box className="w-3.5 h-3.5" aria-hidden="true" />
            <span>3B</span>
          </button>
        </div>
      </div>

      {/* Navigasyon Küpü (kendi sürükleme mantığı var; tuval etkileşimine karışmasın) */}
      <div onMouseDown={stopMouseDown} className="contents">
        <ViewCube3D camera={camera} setCamera={setCamera} />
      </div>

      {/* Gizmo eksen rozetleri ve koordinat etiketleri (HTML bindirme) */}
      {/* Eksen harfleri: ok ucunda küçük, kenarlıksız yuvarlak (ekranı kapatmasın). Rozet de tutamaçtır: basıp
          sürüklemek cismi / nesneyi o eksen boyunca taşır (okla aynı yol). Görünür daire 14 px; çevresindeki
          görünmez dolgu yakalamayı kolaylaştırır (fare 28 px, dokunmatik 40 px). */}
      {/* İlkokulda eksen harfi ve koordinat rozeti yok (4. tur [180]) */}
      {eksenlerGorunur && overlays.gizmoLabels.map((g) => (
        <div
          key={`gl-${g.id}-${g.axis}`}
          data-eksen-rozeti={g.axis}
          data-gizmo-sahibi={g.id}
          title={`${g.axis.toUpperCase()} ekseni boyunca taşımak için sürükleyin`}
          onPointerDown={(e) => eksenRozetineBas(e, g)}
          onMouseDown={eksenRozetiFareBasmasi}
          className="group absolute z-10 w-7 h-7 [@media(pointer:coarse)]:w-10 [@media(pointer:coarse)]:h-10 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing touch-none select-none"
          style={{ left: g.x, top: g.y }}
        >
          <span
            aria-hidden="true"
            className="w-3.5 h-3.5 rounded-full text-white text-[8px] font-bold font-mono leading-none flex items-center justify-center shadow-sm opacity-90 transition-transform group-hover:scale-125 group-hover:opacity-100 group-active:scale-125"
            style={{ backgroundColor: AXIS_COLORS[g.axis] }}
          >
            {g.axis.toUpperCase()}
          </span>
        </div>
      ))}
      {/* Koordinat rozeti: yalnız sürüklerken, açık zeminli ve küçük */}
      {eksenlerGorunur && overlays.coordBadges.map((b) => (
        <div
          key={`cb-${b.id}`}
          className="absolute z-10 -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md bg-card/90 backdrop-blur-sm text-foreground text-[10px] font-mono font-semibold border border-border shadow-sm whitespace-nowrap pointer-events-none"
          style={{ left: b.x, top: b.y }}
        >
          {b.text}
        </div>
      ))}
      {/* Ölçü yazıları (yüz alanı, ayrıt uzunluğu): 2B'nin AYNI bileşeni (MatematikEtiketi) — Manrope kalın, fs(11, 'measure')
          × yazı ölçeği, ön plan rengi, kutusuzken zemin halesi; "Etiket kutularını kaldır" kapalıysa beyaz kutu ve cismin
          renginde çerçeve. "Ölçümleri göster" kapalıysa (2B ile aynı) yazılmaz. Yüzün adı alt şeritte yazar. */}
      {olculerGorunur && (overlays.edgeLabels.length > 0 || (overlays.faceBadge && !ilkokul3B)) && (
        <svg
          className="absolute inset-0 z-10 w-full h-full overflow-visible pointer-events-none"
          width={dimensions.width}
          height={dimensions.height}
          data-olcu-yazilari-3b=""
        >
          {overlays.faceBadge && !ilkokul3B && (
            <g data-yuz-alani="">
              <MatematikEtiketi
                olcek={yaziOlcegi}
                satirlar={overlays.faceBadge.yazi.satirlar}
                x={overlays.faceBadge.x}
                y={overlays.faceBadge.y}
                px={turYaziBoyu('olcu', etiketStili)}
                renk="on"
                kutu={{ dolgu: '#ffffff', dolguOpakligi: 0.92, cizgi: overlays.faceBadge.renk, cizgiKalinligi: 1.2, rx: 8, sinif: 'shadow-sm dark:fill-card' }}
                kutuGizli={!stil.showLabelBoxes}
                sesli={overlays.faceBadge.yazi.sesli}
                ipucu={overlays.faceBadge.yazi.ipucu}
              />
            </g>
          )}
          {overlays.edgeLabels.map((e) => (
            <g key={`el-${e.key}`} data-ayrit-olcusu={e.yazi.metin}>
              <MatematikEtiketi
                olcek={yaziOlcegi}
                satirlar={e.yazi.satirlar}
                x={e.x}
                y={e.y}
                px={turYaziBoyu('olcu', etiketStili)}
                renk="on"
                kutu={{ dolgu: '#ffffff', dolguOpakligi: 0.92, cizgi: e.renk, cizgiKalinligi: 1.2, sinif: 'dark:fill-card' }}
                kutuGizli={!stil.showLabelBoxes}
                sesli={e.yazi.sesli}
                ipucu={e.yazi.ipucu}
              />
            </g>
          ))}
        </svg>
      )}

      {/* İlkokulda cisim özellikleri; diğer kademelerde yalnız açıkça istenen ölçüm sonuçları. */}
      {seciliCisim && (ilkokul3B || seciliOlcuMetni) && (
        <div
          className="absolute bottom-8 right-16 z-20 max-w-[calc(100%-5rem)] px-2.5 py-1 rounded-xl bg-card/85 backdrop-blur-md border border-border/80 shadow-sm text-[11px] font-mono font-semibold text-foreground pointer-events-none text-right"
          role="status"
          aria-label={`${seciliCisim.name}: ${ilkokul3B ? ilkokulOzellikMetni(seciliCisim) : seciliOlcuMetni}`}
          data-cisim-ozeti
        >
          {/* İlkokulda hacim ve yüzey alanı yerine yüz, köşe, ayrıt sayısı ve yüz biçimleri (4. tur [180]) */}
          {ilkokul3B ? ilkokulOzellikMetni(seciliCisim) : seciliOlcuMetni}
        </div>
      )}

      {/* Kutuyla seçim */}
      {interaction?.type === 'marquee' && (
        <div
          className="absolute z-10 rounded border border-dashed border-primary bg-primary/15 pointer-events-none"
          style={{
            left: Math.min(interaction.start.x, interaction.current.x),
            top: Math.min(interaction.start.y, interaction.current.y),
            width: Math.abs(interaction.start.x - interaction.current.x),
            height: Math.abs(interaction.start.y - interaction.current.y),
          }}
        >
          {effectiveSelectedIds.length > 0 && (
            <span className="absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-ada-murekkep text-ada-fildisi text-[10px] font-bold whitespace-nowrap">
              {effectiveSelectedIds.length} cisim seçildi
            </span>
          )}
        </div>
      )}

      {/* Sürükleyerek oluşturma önizlemesi */}
      {interaction?.type === 'create' && (() => {
        const distPx = Math.hypot(
          interaction.currentScreen.x - interaction.startScreen.x,
          interaction.currentScreen.y - interaction.startScreen.y
        );
        const size = Math.max(2, Math.min(8, distPx / 20));
        const metin = ilkokul3B ? `${Math.round(size)} br` : `≈ ${formatTurkishNumber(size, 1)} br`;
        return (
          <>
            <div
              className="absolute z-10 rounded-full border-2 border-dashed border-ada-lavanta bg-ada-lavanta/10 pointer-events-none"
              style={{
                left: interaction.startScreen.x - distPx,
                top: interaction.startScreen.y - distPx,
                width: distPx * 2,
                height: distPx * 2,
              }}
            />
            <svg
              className="absolute inset-0 z-10 w-full h-full overflow-visible pointer-events-none"
              width={dimensions.width}
              height={dimensions.height}
            >
              <MatematikEtiketi
                satirlar={[metinDugumleri(metin)]}
                x={interaction.startScreen.x}
                y={interaction.startScreen.y}
                px={turYaziBoyu('olcu', etiketStili)}
                olcek={yaziOlcegi}
                renk="on"
                kutu={{ sinif: 'fill-background/95 stroke-border' }}
                kutuGizli={!stil.showLabelBoxes}
                sesli={metniSeslendir(metin)}
                ipucu={metin}
              />
            </svg>
          </>
        );
      })()}

      {/* Açınım kontrol çubuğu (sade kayan çubuk) */}
      {unfoldTarget && unfoldTarget.type !== 'sphere' && unfoldTarget.type !== 'donel' && (() => {
        const progress = unfoldTarget.unfoldProgress || 0;
        const setProgress = (v: number) => {
          // Elle değiştirmek oynatmayı keser
          oynatmayiDurdur();
          if (onUpdateSolid) onUpdateSolid(unfoldTarget.id, { unfoldProgress: v });
        };
        const hedefId = unfoldTarget.id;
        const oynuyor = oynayan === `acinim:${hedefId}`;
        const kapanis = progress >= 0.99;
        const oynatmaAdi = oynuyor ? 'Durdur' : kapanis ? 'Kapanışı oynat' : 'Açılışı oynat';
        const surgu = surguVar ? cisimSurgusu(workspace.kaynakNesneler, hedefId, 'acinim') : undefined;
        // Geniş ekranda en üste, araç düğmeleriyle aynı satıra hizalanır; dar ekranda düğmelerin altında kalır. Sıkı iç boşluk.
        return (
          <KayanCubuk konum="ust" className={ustCubukSinifi} onMouseDown={stopMouseDown} data-acinim-cubugu>
            <CubukMetni
              vurgu="altin"
              simge={<BookOpen className="w-3.5 h-3.5" />}
              baslik={genisUst ? `${unfoldTarget.name || 'Cisim'} açınımı` : 'Açınım'}
              aciklama={`%${Math.round(progress * 100)}`}
            />
            <CubukAyirici />
            {/* Oynat: bulunduğu yerden tam açığa (tam açıksa kapalıya) akıcı geçiş; hareketi azalt açıksa hemen */}
            <CubukDugmesi
              aria-label={oynatmaAdi}
              title={oynatmaAdi}
              aria-pressed={oynuyor}
              simge={oynuyor ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              onClick={() => {
                if (oynuyor) {
                  oynatmayiDurdur();
                  return;
                }
                const hedef = kapanis ? 0 : 1;
                oynat(`acinim:${hedefId}`, progress, hedef, ACINIM_OYNATMA_MS * Math.abs(hedef - progress), (v) => acinimKaresi(hedefId, v), oynatmaBitti);
              }}
            >
              <span className="sr-only">{oynatmaAdi}</span>
            </CubukDugmesi>
            {genisUst && (
              <CubukDugmesi
                aria-label="%10 kapat"
                title="%10 kapat"
                simge={<Minus className="w-4 h-4" />}
                onClick={() => setProgress(Math.max(0, Number((progress - 0.1).toFixed(2))))}
              >
                <span className="sr-only">%10 kapat</span>
              </CubukDugmesi>
            )}
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={progress}
              aria-label="Açınım oranı"
              onChange={(e) => setProgress(parseFloat(e.target.value))}
              onMouseDown={(e) => e.stopPropagation()}
              className="w-24 sm:w-32 h-1.5 rounded-lg cursor-pointer accent-primary"
            />
            {genisUst && (
              <CubukDugmesi
                aria-label="%10 aç"
                title="%10 aç"
                simge={<Plus className="w-4 h-4" />}
                onClick={() => setProgress(Math.min(1, Number((progress + 0.1).toFixed(2))))}
              >
                <span className="sr-only">%10 aç</span>
              </CubukDugmesi>
            )}
            <CubukAyirici />
            <CubukDugmesi tur={progress === 0 ? 'birincil' : 'normal'} aria-pressed={progress === 0} onClick={() => setProgress(0)}>
              Kapalı
            </CubukDugmesi>
            <CubukDugmesi tur={progress >= 0.99 ? 'birincil' : 'normal'} aria-pressed={progress >= 0.99} onClick={() => setProgress(1)}>
              Tam açık
            </CubukDugmesi>
            {surguVar && (
              <>
                <CubukAyirici />
                <SurguBagDugmesi
                  surgu={surgu?.variableName}
                  bagliBaslik={`Açınım ${surgu?.variableName ?? ''} sürgüsüne bağlı: sürgüyü kaydırın ya da oynatın`}
                  bagsizBaslik="Açınımı sürgüye bağla (0 kapalı, 1 açık)"
                  kisa={!genisUst}
                  onClick={() => cismiSurguyeBagla(hedefId, 'acinim')}
                />
              </>
            )}
          </KayanCubuk>
        );
      })()}

      {/* Dönel cisim: döndürme açısı çubuğu (0° yalnız bölge, 360° tam cisim); oynat, hazır açılar, sürgüye bağla */}
      {unfoldTarget && unfoldTarget.type === 'donel' && unfoldTarget.donel && (() => {
        const tanim = unfoldTarget.donel;
        const hedefId = unfoldTarget.id;
        const aci = donelAciSinirla(tanim.aci);
        const oynuyor = oynayan === `donel:${hedefId}`;
        const aciAyarla = (v: number) => {
          oynatmayiDurdur();
          donelAciYaz(hedefId, v);
        };
        const oynatmaAdi = oynuyor ? 'Durdur' : aci >= 360 ? 'Dönmeyi baştan oynat' : 'Dönmeyi oynat';
        const surgu = surguVar ? cisimSurgusu(workspace.kaynakNesneler, hedefId, 'donelAci') : undefined;
        return (
          <KayanCubuk konum="ust" className={ustCubukSinifi} onMouseDown={stopMouseDown} data-donel-aci-cubugu>
            <CubukMetni
              vurgu="altin"
              simge={<Rotate3d className="w-3.5 h-3.5" />}
              baslik={unfoldTarget.name || 'Dönel Cisim'}
              aciklama={genisUst ? `${tanim.eksen} ekseni etrafında ${formatTurkishNumber(aci, 1)}°` : `${tanim.eksen} · ${formatTurkishNumber(aci, 1)}°`}
            />
            <CubukAyirici />
            <CubukDugmesi
              aria-label={oynatmaAdi}
              title={oynatmaAdi}
              aria-pressed={oynuyor}
              simge={oynuyor ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              onClick={() => {
                if (oynuyor) {
                  oynatmayiDurdur();
                  return;
                }
                const bas = aci >= 360 ? 0 : aci;
                oynat(`donel:${hedefId}`, bas, 360, Math.max(400, (DONEL_OYNATMA_MS * (360 - bas)) / 360), (v) => donelAciKaresi(hedefId, v), oynatmaBitti);
              }}
            >
              <span className="sr-only">{oynatmaAdi}</span>
            </CubukDugmesi>
            <input
              type="range"
              min={0}
              max={360}
              step={1}
              value={aci}
              aria-label="Döndürme açısı"
              aria-valuetext={`${formatTurkishNumber(aci, 1)} derece`}
              onChange={(e) => aciAyarla(parseFloat(e.target.value))}
              onMouseDown={(e) => e.stopPropagation()}
              className={`${genisUst ? 'w-40' : 'w-24'} h-1.5 rounded-lg cursor-pointer accent-primary`}
            />
            <CubukAyirici />
            <CubukDugmesi tur={aci === 0 ? 'birincil' : 'normal'} aria-pressed={aci === 0} title="Yalnız bölge (0°)" onClick={() => aciAyarla(0)}>
              0°
            </CubukDugmesi>
            <CubukDugmesi tur={aci === 180 ? 'birincil' : 'normal'} aria-pressed={aci === 180} title="Yarım dönüş (180°)" onClick={() => aciAyarla(180)}>
              180°
            </CubukDugmesi>
            <CubukDugmesi tur={aci >= 360 ? 'birincil' : 'normal'} aria-pressed={aci >= 360} title="Tam dönüş (360°)" onClick={() => aciAyarla(360)}>
              360°
            </CubukDugmesi>
            {surguVar && (
              <>
                <CubukAyirici />
                <SurguBagDugmesi
                  surgu={surgu?.variableName}
                  bagliBaslik={`Döndürme açısı ${surgu?.variableName ?? ''} sürgüsüne bağlı: sürgüyü kaydırın ya da oynatın`}
                  bagsizBaslik="Döndürme açısını sürgüye bağla (0° … 360°)"
                  kisa={!genisUst}
                  onClick={() => cismiSurguyeBagla(hedefId, 'donelAci')}
                />
              </>
            )}
          </KayanCubuk>
        );
      })()}

      {/* Dönel Cisim aracı: bölge (tıklayarak ya da listeden), fonksiyonda aralık, eksen ve Döndür */}
      {donelAraci && (() => {
        const hata = donelOnizleme && 'hata' in donelOnizleme ? donelOnizleme.hata : null;
        const hazir = !!donelOnizleme && 'tanim' in donelOnizleme;
        const eksenAdi = `${donelSecim.eksen} ekseni`;
        const aciklama =
          donelKaynakListesi.length === 0
            ? 'Çizimde çokgen ya da fonksiyon yok: önce 2B görünümde bir çokgen çizin ya da fonksiyon yazın'
            : !donelKaynak
              ? 'Döndürülecek bölgeye tıklayın (çokgen ya da fonksiyon grafiği) ya da listeden seçin'
              : hata
                ? hata
                : donelKaynak.type === 'function'
                  ? 'grafik ile x ekseni arası, a ≤ x ≤ b'
                  : `çokgen ${eksenAdi} etrafında döner`;
        return (
          <KayanCubuk konum="alt" onMouseDown={stopMouseDown} data-donel-araci-cubugu>
            <CubukMetni vurgu="altin" simge={<Rotate3d className="w-4 h-4" />} baslik="Dönel Cisim" aciklama={aciklama} />
            {donelKaynakListesi.length > 0 && (
              <>
                <CubukAyirici />
                <label className="inline-flex items-center gap-1 text-[12px] font-bold text-foreground">
                  <span className="text-muted-foreground">Bölge</span>
                  <select
                    value={donelKaynak?.id ?? ''}
                    aria-label="Döndürülecek bölge"
                    onChange={(e) => {
                      if (e.target.value) donelKaynaginiSec(e.target.value);
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                    className="min-h-[36px] max-w-[12rem] truncate rounded-lg border border-border bg-muted px-2 text-[12px] font-bold text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="" disabled>
                      Seçin
                    </option>
                    {donelKaynakListesi.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.ad}
                      </option>
                    ))}
                  </select>
                </label>
                {donelAralik && (
                  <>
                    <SayiGirisi etiket="a =" deger={donelAralik.a} onCommit={(v) => setDonelSecim((p) => ({ ...p, a: v }))} />
                    <SayiGirisi etiket="b =" deger={donelAralik.b} onCommit={(v) => setDonelSecim((p) => ({ ...p, b: v }))} />
                  </>
                )}
                <div className="flex items-center gap-0.5" role="group" aria-label="Dönme ekseni">
                  {(['x', 'y'] as DonelEksen[]).map((eksen) => (
                    <button
                      key={eksen}
                      type="button"
                      onClick={() => setDonelSecim((p) => ({ ...p, eksen }))}
                      aria-pressed={donelSecim.eksen === eksen}
                      title={`${eksen} ekseni etrafında döndür`}
                      className={secenekDugmesi(donelSecim.eksen === eksen)}
                      style={{ color: AXIS_COLORS[eksen] }}
                    >
                      {eksen} ekseni
                    </button>
                  ))}
                </div>
                <CubukDugmesi
                  tur="birincil"
                  simge={<Rotate3d className="w-4 h-4" />}
                  disabled={!hazir}
                  className={hazir ? '' : 'opacity-50 !cursor-not-allowed'}
                  title={hazir ? `Bölgeyi ${eksenAdi} etrafında 0°'den 360°'ye döndür` : hata ?? 'Önce bir bölge seçin'}
                  onClick={() => {
                    if (!hazir || !donelKaynak) return;
                    donelOlustur({ kaynakId: donelKaynak.id, eksen: donelSecim.eksen, ...(donelAralik ?? {}) });
                  }}
                >
                  Döndür
                </CubukDugmesi>
              </>
            )}
            {setActive3DTool && (
              <>
                <CubukAyirici />
                <CubukDugmesi simge={<CarpiSimgesi className="w-4 h-4" />} onClick={() => setActive3DTool('select_move')}>
                  İptal
                </CubukDugmesi>
              </>
            )}
          </KayanCubuk>
        );
      })()}

      {/* Yüzü Seç ve Renklendir: yüz adı/alanı tuvaldeki rozette; şeritte renk paleti */}
      {activeTool === 'inspect' && (
        <KayanCubuk konum="alt" onMouseDown={stopMouseDown} data-yuz-cubugu>
          <CubukMetni
            simge={<ScanSearch className="w-4 h-4" />}
            baslik="Yüzü Seç ve Renklendir"
            aciklama={
              incelenen && incelenenYuz !== null
                ? `${incelenen.name}: ${overlays.faceBadge?.label ?? 'yüz'} seçili`
                : 'Cismin bir yüzüne tıklayın; adı ve alanı gösterilir'
            }
          />
          {incelenen && incelenenYuz !== null && (
            <>
              <CubukAyirici />
              <div className="flex items-center gap-1 px-1" role="group" aria-label="Yüz rengi">
                {CISIM_RENKLERI.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => yuzuBoya(incelenen, incelenenYuz, c.hex)}
                    title={`Yüzü ${c.name} yap`}
                    aria-label={`Yüzü ${c.name} yap`}
                    aria-pressed={incelenenRenk === c.hex}
                    className={`h-6 w-6 rounded-lg transition-transform cursor-pointer ${
                      incelenenRenk === c.hex ? 'scale-110 ring-2 ring-primary ring-offset-1' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
              {incelenenKarsi !== null && (
                <CubukDugmesi
                  simge={<FlipHorizontal className="w-4 h-4" />}
                  disabled={!incelenenRenk}
                  title={incelenenRenk ? 'Karşılıklı yüzü de aynı renge boya' : 'Önce bir renk seçin'}
                  className={incelenenRenk ? '' : 'opacity-50 !cursor-not-allowed'}
                  onClick={() => incelenenRenk && yuzuBoya(incelenen, incelenenYuz, incelenenRenk, true)}
                >
                  Karşı yüzü de boya
                </CubukDugmesi>
              )}
              <CubukDugmesi tur="tehlike" disabled={!incelenenRenk} className={incelenenRenk ? '' : 'opacity-50 !cursor-not-allowed'} onClick={() => yuzuBoya(incelenen, incelenenYuz, null)}>
                Rengi kaldır
              </CubukDugmesi>
            </>
          )}
        </KayanCubuk>
      )}

      {/* Cismi Döndür */}
      {activeTool === 'rotate_3d' && (
        <KayanCubuk konum="alt" onMouseDown={stopMouseDown} data-dondur-cubugu>
          <CubukMetni
            vurgu="lavanta"
            simge={<RotateCw className="w-4 h-4" />}
            baslik="Cismi Döndür"
            aciklama={
              secimYok
                ? ONCE_CISIM_SECIN
                : ilkokul3B
                  // İlkokul: derece ve eksen harfi yok; yön seçilir, cisim çeyrek dönüş döner (4. tur [179], [180])
                  ? 'Cisme basıp sürükleyerek çevir ya da yönü seçip çeyrek dönüş döndür'
                  : seciliCisim
                    ? eulerMetni(seciliCisim.rotation)
                    : `${seciliCisimler.length} cisim · cisme basıp sürükleyin, Shift ile 15° adım`
            }
          />
          {!secimYok && ilkokul3B && (
            <>
              <CubukAyirici />
              <div className="flex items-center gap-0.5" role="group" aria-label="Dönme yönü" data-ilkokul-donus-yonleri>
                {ILKOKUL_3B_DONUS_YONLERI.map((y) => (
                  <button
                    key={y.eksen}
                    type="button"
                    onClick={() => setDondurEkseni(y.eksen)}
                    aria-pressed={dondurEkseni === y.eksen}
                    className={secenekDugmesi(dondurEkseni === y.eksen)}
                  >
                    {y.ad}
                  </button>
                ))}
              </div>
              <CubukDugmesi tur="birincil" simge={<RotateCw className="w-4 h-4" />} onClick={() => hazirAciylaDondur(90)}>
                Çeyrek dönüş
              </CubukDugmesi>
              <CubukDugmesi simge={<RotateCcw className="w-4 h-4" />} onClick={() => hazirAciylaDondur(-90)}>
                Ters yöne
              </CubukDugmesi>
              <CubukAyirici />
              <CubukDugmesi onClick={() => donusumUygula(donmeyiSifirla)} title="Döndürmeyi sıfırla (cisim dik durur)">
                Sıfırla
              </CubukDugmesi>
            </>
          )}
          {!secimYok && !ilkokul3B && (
            <>
              <CubukAyirici />
              <div className="flex items-center gap-0.5" role="group" aria-label="Dönme ekseni">
                {(['x', 'y', 'z'] as Axis[]).map((eksen) => (
                  <button
                    key={eksen}
                    type="button"
                    onClick={() => setDondurEkseni(eksen)}
                    aria-pressed={dondurEkseni === eksen}
                    title={`${eksen} ekseni etrafında döndür`}
                    className={secenekDugmesi(dondurEkseni === eksen)}
                    style={{ color: AXIS_COLORS[eksen] }}
                  >
                    {eksen.toUpperCase()}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-0.5" role="group" aria-label="Dönme açısı">
                {HAZIR_ACILAR.map((aci) => (
                  <button
                    key={aci}
                    type="button"
                    onClick={() => setDondurAcisi(aci)}
                    aria-pressed={dondurAcisi === aci}
                    className={secenekDugmesi(dondurAcisi === aci)}
                  >
                    {aci}°
                  </button>
                ))}
              </div>
              <CubukDugmesi tur="birincil" simge={<RotateCw className="w-4 h-4" />} onClick={() => hazirAciylaDondur(dondurAcisi)} title={`${dondurEkseni} ekseni etrafında ${dondurAcisi}° döndür`}>
                {dondurAcisi}° döndür
              </CubukDugmesi>
              <CubukDugmesi simge={<RotateCcw className="w-4 h-4" />} onClick={() => hazirAciylaDondur(-dondurAcisi)} title={`${dondurEkseni} ekseni etrafında ters yöne ${dondurAcisi}° döndür`}>
                Ters yöne
              </CubukDugmesi>
              <CubukAyirici />
              <CubukDugmesi onClick={() => donusumUygula(donmeyiSifirla)} title="Döndürmeyi sıfırla (cisim dik durur)">
                Sıfırla
              </CubukDugmesi>
            </>
          )}
        </KayanCubuk>
      )}

      {/* Büyüt ve Küçült */}
      {activeTool === 'scale_3d' && (
        <KayanCubuk konum="alt" onMouseDown={stopMouseDown} data-olcek-cubugu>
          <CubukMetni
            vurgu="lavanta"
            simge={<Maximize2 className="w-4 h-4" />}
            baslik="Büyüt ve Küçült"
            aciklama={
              secimYok
                ? ONCE_CISIM_SECIN
                : ilkokul3B
                  // İlkokul: hacim ve yüzey alanı katı yazılmaz (4. tur [180])
                  ? sonOlcek !== null
                    ? ilkokulOlcekNotu(sonOlcek)
                    : 'köşedeki tutamacı sürükleyin'
                  : seciliOlcuMetni
                    ? sonOlcek !== null
                      ? `${seciliOlcuMetni} · ${olcekNotu(sonOlcek)}`
                      : `${seciliOlcuMetni} · köşedeki tutamacı sürükleyin`
                    : sonOlcek !== null
                      ? olcekNotu(sonOlcek)
                      : `${seciliCisimler.length} cisim · köşedeki tutamacı sürükleyin`
            }
          />
          {!secimYok && (
            <>
              <CubukAyirici />
              {HAZIR_OLCEKLER.map((o) => (
                <CubukDugmesi key={o.etiket} onClick={() => olcekle(o.k)} title={`Kenarları ${turkceSayiYaz(o.k)} katına getir`}>
                  {o.etiket}
                </CubukDugmesi>
              ))}
              {/* Her onaylanan çarpan uygulanır (son çarpan girişe bağlanırsa aynı değer ikinci kez yazılınca hiçbir şey olmaz) */}
              <SayiGirisi etiket="k =" deger={1} onCommit={(v) => olcekle(v)} />
            </>
          )}
        </KayanCubuk>
      )}

      {/* Yansıt */}
      {activeTool === 'reflect_3d' && (
        <KayanCubuk konum="alt" onMouseDown={stopMouseDown} data-yansit-cubugu>
          <CubukMetni
            vurgu="lavanta"
            simge={<FlipHorizontal className="w-4 h-4" />}
            baslik="Yansıt"
            aciklama={secimYok ? ONCE_CISIM_SECIN : `${duzlemEtiketi(aynaDuzlemi, aynaSeviyesi)} · ayna kopyası mor renkte eklenir`}
          />
          <CubukAyirici />
          <div className="flex items-center gap-0.5" role="group" aria-label="Ayna düzlemi">
            {AYNA_DUZLEMLERI.map((d) => (
              <button
                key={d.duzlem}
                type="button"
                onClick={() => setAynaDuzlemi(d.duzlem)}
                aria-pressed={aynaDuzlemi === d.duzlem}
                title={duzlemEtiketi(d.duzlem, aynaSeviyesi)}
                className={secenekDugmesi(aynaDuzlemi === d.duzlem)}
              >
                {d.ad} ({d.dik} = c)
              </button>
            ))}
          </div>
          <SayiGirisi etiket="c =" deger={aynaSeviyesi} onCommit={setAynaSeviyesi} />
          <CubukDugmesi
            tur="birincil"
            simge={<FlipHorizontal className="w-4 h-4" />}
            disabled={kopyaDugmesiKapali}
            className={kopyaDugmesiKapali ? 'opacity-50 !cursor-not-allowed' : ''}
            onClick={yansit}
          >
            Yansıt
          </CubukDugmesi>
        </KayanCubuk>
      )}

      {/* Ötele */}
      {activeTool === 'translate_3d' && (
        <KayanCubuk konum="alt" onMouseDown={stopMouseDown} data-otele-cubugu>
          <CubukMetni
            vurgu="lavanta"
            simge={<MoveRight className="w-4 h-4" />}
            baslik="Ötele"
            aciklama={secimYok ? ONCE_CISIM_SECIN : 'Vektör kadar ötelenmiş kopya eklenir; ok özgün cisimle kopyayı birleştirir'}
          />
          <CubukAyirici />
          {(['x', 'y', 'z'] as Axis[]).map((eksen) => (
            <SayiGirisi
              key={eksen}
              etiket={`Δ${eksen} =`}
              deger={otelemeVektoru[eksen]}
              onCommit={(v) => setOtelemeVektoru((prev) => ({ ...prev, [eksen]: v }))}
            />
          ))}
          <CubukDugmesi
            tur="birincil"
            simge={<MoveRight className="w-4 h-4" />}
            disabled={kopyaDugmesiKapali}
            className={kopyaDugmesiKapali ? 'opacity-50 !cursor-not-allowed' : ''}
            onClick={otele}
          >
            Ötele
          </CubukDugmesi>
        </KayanCubuk>
      )}

      {/* Uzunluk Ölçme */}
      {activeTool === 'measure_edge' && (
        <KayanCubuk konum="alt" onMouseDown={stopMouseDown} data-olcme-cubugu>
          <CubukMetni
            vurgu="altin"
            simge={<Ruler className="w-4 h-4" />}
            baslik="Uzunluk Ölçme"
            aciklama={
              olculenAyritlar.length === 0
                ? 'Bir ayrıta tıklayın; uzunluğu gösterilir. Aynı ayrıta tekrar tıklayınca etiket kalkar'
                : `${olculenAyritlar.length} ayrıt ölçüldü`
            }
          />
          {olculenAyritlar.length > 0 && (
            <>
              <CubukAyirici />
              <CubukDugmesi tur="tehlike" simge={<CarpiSimgesi className="w-4 h-4" />} onClick={() => setOlculenAyritlar([])}>
                Tümünü temizle
              </CubukDugmesi>
            </>
          )}
        </KayanCubuk>
      )}

      {/* Yakınlaştır / uzaklaştır — sağ alt köşe, 2B tuvalle birebir aynı iki düğme. Izgara, eksenler ve kamera
          açıları araç panelinin Görünüm grubunda; sahneyi temizleme panel başlığında. */}
      <div className="absolute bottom-3 right-3 z-30 flex flex-col gap-1.5 pointer-events-auto" onMouseDown={stopMouseDown}>
        {/* 2B görünüm penceresi (üstten / önden / yandan dik izdüşüm) */}
        <button
          type="button"
          onClick={() => setIzdusum((y) => (y ? null : 'ustten'))}
          aria-pressed={!!izdusum}
          data-izdusum-dugmesi
          title="2B görünüm: cisimlerin üstten, önden ve yandan görünümü (kare pencerede)"
          aria-label="2B görünüm penceresi"
          className={`w-9 h-9 rounded-xl flex items-center justify-center border shadow-sm backdrop-blur-md transition-colors cursor-pointer text-[11px] font-black ${
            izdusum ? 'bg-primary text-primary-foreground border-primary' : 'bg-card/95 border-border text-foreground hover:bg-accent'
          }`}
        >
          2B
        </button>
        <button
          type="button"
          onClick={() => setCamera((prev) => ({ ...prev, zoom: clampZoom(prev.zoom * 1.2) }))}
          title="Yakınlaştır (+)"
          aria-label="Yakınlaştır"
          className="w-9 h-9 rounded-xl flex items-center justify-center border shadow-sm backdrop-blur-md transition-colors cursor-pointer bg-card/95 border-border text-foreground hover:bg-accent"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setCamera((prev) => ({ ...prev, zoom: clampZoom(prev.zoom / 1.2) }))}
          title="Uzaklaştır (-)"
          aria-label="Uzaklaştır"
          className="w-9 h-9 rounded-xl flex items-center justify-center border shadow-sm backdrop-blur-md transition-colors cursor-pointer bg-card/95 border-border text-foreground hover:bg-accent"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
      </div>

      {/* Oluşturma modu ipucu */}
      {isCreationMode && (
        <KayanCubuk konum="ust" className="!top-4" onMouseDown={stopMouseDown}>
          <CubukMetni
            simge={<Sparkles className="w-4 h-4" />}
            baslik="Cisim oluştur"
            aciklama={
              creationMethod === 'instant'
                ? 'düzlemde istediğiniz konuma tıklayarak cismi yerleştirin'
                : 'zemine basıp sürükleyerek cismi istediğiniz boyutta ve konumda oluşturun'
            }
          />
          {setActive3DTool && (
            <>
              <CubukAyirici />
              <CubukDugmesi simge={<CarpiSimgesi className="w-4 h-4" />} onClick={() => setActive3DTool('select_move')}>
                İptal
              </CubukDugmesi>
            </>
          )}
        </KayanCubuk>
      )}

      {/* Alt bilgi: 2B tuvaldeki gibi köşede yalın metin — çubuk/kutu yok (ölçek, cisim sayısı, fare tuşu ipucu) */}
      <div className="absolute bottom-3 left-3 z-10 flex items-center gap-2 text-[11px] font-medium leading-none text-muted-foreground select-none pointer-events-none">
        <span>
          Ölçek <span className="font-mono text-foreground">%{Math.round((camera.zoom / 55) * 100)}</span>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          Cisim <span className="font-mono text-foreground">{solids.length}</span>
        </span>
        <span aria-hidden="true" className="hidden sm:inline">·</span>
        <span className="hidden sm:inline">Orta tuş: döndür · Sağ sürükle: kaydır{!ilkokul3B && ' · Sağ tık: ölçme'} · Tekerlek: yakınlaştır</span>
      </div>

      <ContextMenu
        open={!!cisimOlcumMenusu && sagTikMaddeleri.length > 0}
        x={cisimOlcumMenusu?.x ?? 0}
        y={cisimOlcumMenusu?.y ?? 0}
        title={sagTikBasligi}
        ariaLabel="Cisim ölçümleri"
        items={sagTikMaddeleri}
        onClose={() => setCisimOlcumMenusu(null)}
      />
    </div>
  );
}
