
import type { Point3D, SelectionMode3D, Solid3DObject } from '@/types/workspace3d';
import { generateSolidMesh, rotatePoint3D } from './geometry3d';
import { donelBagiCoz, donelCapasi, donelOlculeri } from './donelCisim';

/**
 * 3B katı cisim dönüşümleri (saf, sınanabilir): döndürme, büyütme / küçültme, düzleme göre yansıtma, öteleme.
 *
 * Cisim modeli (types/workspace3d.ts, geometry3d.generateSolidMesh): yerel köşeler tabanı z = 0 düzleminde ve taban
 * merkezi orijinde olacak biçimde üretilir; sonra `rotation` (derece, X→Y→Z sırası: dünya = Rz·Ry·Rx·yerel) uygulanır
 * ve `position` (TABAN merkezi) eklenir. Bu modül `position`, `rotation` ve `dimensions` alanlarını değiştirir; köşe
 * kaydırmaları (`vertexOffsets`, dünya vektörleri) cisimle birlikte döndürülür, ölçeklenir ve yansıtılır, yansıtılan kopyada
 * silinen yüz / köşeler ve yüz renkleri aynadaki karşılıklarına taşınır. Çizim motoru dokunulmadan kalır.
 *
 *  - Döndürme: yeni dönme matrisi R' = Ra · R (Ra: dünya ekseni etrafında); Euler açıları matristen geri çözülür.
 *    Pivot "merkez" ise taban merkezi, geometrik merkez etrafında döndürülür (cisim yerinde çevrilir).
 *  - Ölçekleme: boyutlar k katı; taban pivotunda konum değişmez (cisim yerde kalır), nokta pivotunda homoteti.
 *  - Yansıtma: dünya aynası S (x = c, y = c ya da z = c düzlemi). Cisim yerel x-aynası M altında simetrik olduğundan
 *    (yedi cisim türünün hepsi) ayna görüntüsü yine bir cisimdir: R' = S·R·M (öz dönme), P' = S(P). Böylece ayna
 *    bayrağı gerekmez; proje dosyası biçimi değişmez.
 */

export type Eksen = 'x' | 'y' | 'z';
/** Ayna düzlemi: 'yz' → x = seviye, 'xz' → y = seviye, 'xy' → z = seviye */
export type AynaDuzlemi = 'yz' | 'xz' | 'xy';
export type Pivot = 'merkez' | 'taban';
type Mat = [[number, number, number], [number, number, number], [number, number, number]];

const d2r = (d: number) => (d * Math.PI) / 180;
const r2d = (r: number) => (r * 180) / Math.PI;
/** −0 ve 1e-12 gibi kalıntıları temizler. */
const temiz = (n: number) => { const v = Math.round(n * 1e9) / 1e9; return v === 0 ? 0 : v; };
/** Açıyı (−180, 180] aralığına getirir. */
export const aciNormalle = (d: number) => { let v = ((d + 180) % 360 + 360) % 360 - 180; if (v === -180) v = 180; return temiz(v); };

export const BIRIM: Mat = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

export function carp(A: Mat, B: Mat): Mat {
  const out: Mat = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) out[i][j] = A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j];
  return out;
}

export function uygula(R: Mat, p: Point3D): Point3D {
  return {
    x: R[0][0] * p.x + R[0][1] * p.y + R[0][2] * p.z,
    y: R[1][0] * p.x + R[1][1] * p.y + R[1][2] * p.z,
    z: R[2][0] * p.x + R[2][1] * p.y + R[2][2] * p.z,
  };
}

/** rotation (derece, X→Y→Z) → dünya matrisi R = Rz·Ry·Rx (rotatePoint3D ile aynı). */
export function eulerMatrisi(rot: Point3D): Mat {
  const [a, b, c] = [d2r(rot.x), d2r(rot.y), d2r(rot.z)];
  const [sa, ca, sb, cb, sc, cc] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b), Math.sin(c), Math.cos(c)];
  return [
    [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa],
    [sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa],
    [-sb, cb * sa, cb * ca],
  ];
}

/** Dünya matrisi → rotation (derece, X→Y→Z). Gimbal kilidinde (|cos y| ≈ 0) z = 0 alınır. */
export function matrisEuler(R: Mat): Point3D {
  const sb = Math.max(-1, Math.min(1, -R[2][0]));
  const b = Math.asin(sb);
  if (Math.abs(Math.cos(b)) < 1e-9) {
    // R[0][1] = cc·sb·sa − sc·ca, R[1][1] = sc·sb·sa + cc·ca; z = 0 alınınca a = atan2(sb·R[0][1], R[1][1])
    return { x: aciNormalle(r2d(Math.atan2(sb * R[0][1], R[1][1]))), y: aciNormalle(r2d(b)), z: 0 };
  }
  return { x: aciNormalle(r2d(Math.atan2(R[2][1], R[2][2]))), y: aciNormalle(r2d(b)), z: aciNormalle(r2d(Math.atan2(R[1][0], R[0][0]))) };
}

/** Koordinat ekseninin birim vektörü: x → (1, 0, 0), y → (0, 1, 0), z → (0, 0, 1) */
export const eksenBirimVektoru = (eksen: Eksen): Point3D => ({ x: eksen === 'x' ? 1 : 0, y: eksen === 'y' ? 1 : 0, z: eksen === 'z' ? 1 : 0 });

/** Birim eksen vektörü ya da serbest vektör etrafında `derece` kadar dönme (Rodrigues). */
export function eksenMatrisi(eksen: Eksen | Point3D, derece: number): Mat {
  const v = typeof eksen === 'string' ? eksenBirimVektoru(eksen) : eksen;
  const len = Math.hypot(v.x, v.y, v.z);
  if (!(len > 1e-12)) throw new RangeError('Dönme ekseni sıfır vektör olamaz.');
  const [x, y, z] = [v.x / len, v.y / len, v.z / len];
  const t = d2r(derece), c = Math.cos(t), s = Math.sin(t), k = 1 - c;
  return [
    [c + x * x * k, x * y * k - z * s, x * z * k + y * s],
    [y * x * k + z * s, c + y * y * k, y * z * k - x * s],
    [z * x * k - y * s, z * y * k + x * s, c + z * z * k],
  ];
}

/** Matrisin devriği (dönme matrisinin tersi) */
const devrik = (M: Mat): Mat => [
  [M[0][0], M[1][0], M[2][0]],
  [M[0][1], M[1][1], M[2][1]],
  [M[0][2], M[1][2], M[2][2]],
];

const topla = (p: Point3D, q: Point3D): Point3D => ({ x: p.x + q.x, y: p.y + q.y, z: p.z + q.z });
const cikar = (p: Point3D, q: Point3D): Point3D => ({ x: p.x - q.x, y: p.y - q.y, z: p.z - q.z });
const olcek = (p: Point3D, k: number): Point3D => ({ x: p.x * k, y: p.y * k, z: p.z * k });
const noktaTemizle = (p: Point3D): Point3D => ({ x: temiz(p.x), y: temiz(p.y), z: temiz(p.z) });

/**
 * Köşe kaydırmalarını (dünya vektörleri) dönüştürür: cisim döner ya da büyürken biçimi bozulmuş köşeler cismi izler.
 * Kaydırma yoksa alan eklenmez (cisim nesnesinin biçimi değişmez).
 */
function kaydirmaAlani(solid: Solid3DObject, donustur: (v: Point3D) => Point3D): Pick<Solid3DObject, 'vertexOffsets'> {
  if (!solid.vertexOffsets) return {};
  const vertexOffsets: Record<number, Point3D> = {};
  for (const [i, v] of Object.entries(solid.vertexOffsets)) vertexOffsets[Number(i)] = noktaTemizle(donustur(v));
  return { vertexOffsets };
}

/** Cismin yerel geometrik merkezinin yüksekliği (taban merkezinden). */
export function merkezYuksekligi(solid: Solid3DObject): number {
  const { width, height, radius } = solid.dimensions;
  // Dönel cismin yerel başlangıcı dönme eksenindeki çapadır (bölgenin eksen boyunca ortası): cisim onun çevresinde döner
  if (solid.type === 'donel') return 0;
  if (solid.type === 'sphere') return radius || (width || 3) / 2;
  if (solid.type === 'cube') return (width || 3) / 2;
  // Koni ve piramidin ağırlık merkezi h/4'tedir; döndürme pivotu olarak sınır kutusunun ortası (h/2) daha sezgiseldir.
  return (height || 3) / 2;
}

/** Cismin dünya koordinatlarındaki geometrik merkezi (döndürme dikkate alınır). */
export function cisimMerkezi(solid: Solid3DObject): Point3D {
  return topla(solid.position, rotatePoint3D({ x: 0, y: 0, z: merkezYuksekligi(solid) }, solid.rotation));
}

/**
 * Cismi dünya ekseni (ya da verilen vektör) etrafında `derece` kadar döndürür.
 * pivot 'merkez': geometrik merkez sabit kalır (cisim yerinde çevrilir); 'taban': taban merkezi (position) sabit kalır.
 */
export function cismiDondur(solid: Solid3DObject, eksen: Eksen | Point3D, derece: number, pivot: Pivot = 'merkez'): Solid3DObject {
  if (!Number.isFinite(derece)) throw new RangeError('Dönme açısı sayı olmalı.');
  const Ra = eksenMatrisi(eksen, derece);
  const rotation = matrisEuler(carp(Ra, eulerMatrisi(solid.rotation)));
  const kaydirmalar = kaydirmaAlani(solid, (v) => uygula(Ra, v));
  if (pivot === 'taban') return { ...solid, rotation, ...kaydirmalar };
  const c = cisimMerkezi(solid);
  const position = noktaTemizle(topla(c, uygula(Ra, cikar(solid.position, c))));
  return { ...solid, rotation, position, ...kaydirmalar };
}

/** Cismin döndürmesini sıfırlar; geometrik merkez yerinde kalır. */
export function donmeyiSifirla(solid: Solid3DObject): Solid3DObject {
  const c = cisimMerkezi(solid);
  // Cismin dünya yönelimi R'den birime döner: kaydırmalar Rᵀ ile çevrilir
  const geriDon = devrik(eulerMatrisi(solid.rotation));
  const dik: Solid3DObject = { ...solid, rotation: { x: 0, y: 0, z: 0 }, ...kaydirmaAlani(solid, (v) => uygula(geriDon, v)) };
  const yeniMerkez = cisimMerkezi(dik);
  return { ...dik, position: noktaTemizle(topla(solid.position, cikar(c, yeniMerkez))) };
}

export const OLCEK_EN_AZ = 0.05;
export const OLCEK_EN_COK = 50;

/**
 * Büyütme / küçültme: bütün boyutlar k katı. pivot 'taban': taban merkezi yerinde (cisim yerde kalır);
 * 'merkez': geometrik merkez yerinde; nokta: o noktaya göre homoteti (P' = M + k(P − M)).
 */
export function cismiOlcekle(solid: Solid3DObject, k: number, pivot: Pivot | Point3D = 'taban'): Solid3DObject {
  if (!Number.isFinite(k) || k <= 0) throw new RangeError('Ölçek çarpanı 0’dan büyük bir sayı olmalı.');
  const oran = Math.min(OLCEK_EN_COK, Math.max(OLCEK_EN_AZ, k));
  const d = solid.dimensions;
  const dimensions = { ...d, width: temiz(d.width * oran), height: temiz(d.height * oran), depth: temiz(d.depth * oran), ...(d.radius !== undefined ? { radius: temiz(d.radius * oran) } : {}) };
  // Dönel cisim: bölge eksendeki çapanın çevresinde k katı büyür (eksen yerinde kalır, hacim k³ katı); 2B bağı çözülür
  const donel = solid.type === 'donel' && solid.donel ? donelOlcekle(solid.donel, oran) : undefined;
  let position = solid.position;
  if (pivot === 'merkez') {
    const c = cisimMerkezi(solid);
    // Merkez sabit: yeni cisimde taban merkezi, merkezden (oran katı) uzaklıkta
    const yeniYukseklik = rotatePoint3D({ x: 0, y: 0, z: merkezYuksekligi({ ...solid, dimensions }) }, solid.rotation);
    position = noktaTemizle(cikar(c, yeniYukseklik));
  } else if (typeof pivot === 'object') {
    position = noktaTemizle(topla(pivot, olcek(cikar(solid.position, pivot), oran)));
  }
  if (donel) return { ...solid, donel, dimensions: { ...d, ...donelOlculeri(donel) }, position, ...kaydirmaAlani(solid, (v) => olcek(v, oran)) };
  return { ...solid, dimensions, position, ...kaydirmaAlani(solid, (v) => olcek(v, oran)) };
}

/** Dönel cismin bölgesini çapanın çevresinde k katı büyütür; bağ çözülür, saklı hacim k³ katı olur */
function donelOlcekle(t: NonNullable<Solid3DObject['donel']>, k: number): NonNullable<Solid3DObject['donel']> {
  const c = donelCapasi(t);
  const profil = t.profil.map((p) => ({ x: temiz(c.x + (p.x - c.x) * k), y: temiz(c.y + (p.y - c.y) * k) }));
  const cozuk = donelBagiCoz(t);
  return { ...cozuk, profil, ...(typeof t.tamHacim === 'number' ? { tamHacim: t.tamHacim * k * k * k } : {}) };
}

/** k katı büyütmede hacim k³, yüzey alanı k² katına çıkar. */
export const olcekSonucu = (k: number) => ({ hacim: k * k * k, alan: k * k });

/** Ayna matrisi: düzleme dik eksen bileşeni ters çevrilir. */
function aynaMatrisi(duzlem: AynaDuzlemi): Mat {
  const i = duzlem === 'yz' ? 0 : duzlem === 'xz' ? 1 : 2;
  const S: Mat = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  S[i][i] = -1;
  return S;
}
/** Bütün cisim türlerinin paylaştığı yerel simetri: x → −x (küp, prizmalar, piramit, silindir, koni, küre). */
const YEREL_AYNA: Mat = [[-1, 0, 0], [0, 1, 0], [0, 0, 1]];
/** Dik üçgen tabanlı prizma x → −x'e göre simetrik değildir (dik açı solda); y → −y simetrisi kullanılır. */
const YEREL_AYNA_Y: Mat = [[1, 0, 0], [0, -1, 0], [0, 0, 1]];

/** Noktanın düzleme göre ayna görüntüsü (yz → x = seviye, xz → y = seviye, xy → z = seviye) */
function aynadaNokta(p: Point3D, duzlem: AynaDuzlemi, seviye: number): Point3D {
  if (duzlem === 'yz') return { ...p, x: 2 * seviye - p.x };
  if (duzlem === 'xz') return { ...p, y: 2 * seviye - p.y };
  return { ...p, z: 2 * seviye - p.z };
}

/**
 * Düzleme göre yansıtılmış KOPYA (ayna görüntüsü). `seviye`: düzlemin konumu (yz → x = seviye, xz → y = seviye, xy → z = seviye).
 * Yüz renkleri, silinen yüz / köşeler ve köşe kaydırmaları aynadaki KARŞILIKLARINA taşınır (yerel ayna yüzlerin ve köşelerin
 * dizinlerini değiştirir; dizin olduğu gibi kopyalanırsa görüntü yanlış yüzü boyar / siler). id ve name çağıranın verdiği
 * değerleri alır (yoksa aynı kalır).
 */
export function cismiYansit(solid: Solid3DObject, duzlem: AynaDuzlemi, seviye = 0, o: { id?: string; name?: string } = {}): Solid3DObject {
  const S = aynaMatrisi(duzlem);
  const yerel = solid.type === 'triangular_prism' && solid.tabanUcgeni === 'dik' ? YEREL_AYNA_Y : YEREL_AYNA;
  const rotation = matrisEuler(carp(carp(S, eulerMatrisi(solid.rotation)), yerel));
  const { faceColors, vertexOffsets, deletedFaces, deletedVertices, ...kalan } = solid;
  const kopya: Solid3DObject = {
    ...kalan,
    id: o.id ?? solid.id,
    name: o.name ?? solid.name,
    position: noktaTemizle(aynadaNokta(solid.position, duzlem, seviye)),
    rotation,
    selectedFaceIndex: null,
    // Dönel cisim yerel x-aynasına göre simetrik değildir: bölge de aynalanır (dönme ekseni yerinde kalır, x → −x
    // dönmeyle sırası değişebilir). Kopyanın 2B bağı yoktur.
    ...(solid.type === 'donel' && solid.donel
      ? { donel: { ...donelBagiCoz(solid.donel), profil: solid.donel.profil.map((p) => ({ x: temiz(-p.x), y: p.y })) } }
      : {}),
  };
  const altYapiVar =
    (faceColors && Object.keys(faceColors).length > 0) ||
    (vertexOffsets && Object.keys(vertexOffsets).length > 0) ||
    !!deletedFaces?.length ||
    !!deletedVertices?.length;
  if (!altYapiVar) return { ...kopya, ...(vertexOffsets ? { vertexOffsets } : {}), ...(deletedFaces ? { deletedFaces } : {}), ...(deletedVertices ? { deletedVertices } : {}) };

  // Ham ağlar (kaydırmasız, silinmemiş) üzerinde köşe ve yüzleri konumla eşle: özgündeki i, kopyada aynadaki j'dir
  const ham = (s: Solid3DObject) => generateSolidMesh({ ...s, vertexOffsets: undefined, deletedFaces: undefined, deletedVertices: undefined });
  const a = ham(solid);
  const b = ham(kopya);
  const yakin = (p: Point3D, q: Point3D) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < 1e-5;
  const koseKarsiligi = (i: number): number | undefined => {
    const v = a.vertices[i];
    if (!v) return undefined;
    const hedef = aynadaNokta(v, duzlem, seviye);
    const j = b.vertices.findIndex((r) => yakin(r, hedef));
    return j >= 0 ? j : undefined;
  };
  const yuzMerkezi = (m: typeof a, f: (typeof a)['faces'][number]) => {
    const k = f.vertexIndices.map((vi) => m.vertices[vi]).filter(Boolean);
    const t = k.reduce((acc, p) => topla(acc, p), { x: 0, y: 0, z: 0 });
    return olcek(t, 1 / Math.max(1, k.length));
  };
  const yuzKarsiligi = (yuzIndisi: number): number | undefined => {
    const fi = a.faces.findIndex((f, idx) => (f.faceIndex ?? idx) === yuzIndisi);
    if (fi < 0) return undefined;
    const hedef = aynadaNokta(yuzMerkezi(a, a.faces[fi]), duzlem, seviye);
    const gi = b.faces.findIndex((g) => yakin(yuzMerkezi(b, g), hedef));
    return gi >= 0 ? b.faces[gi].faceIndex ?? gi : undefined;
  };
  const tasi = <T,>(kayit: Record<number, T> | undefined, karsilik: (i: number) => number | undefined, d: (v: T) => T) => {
    if (!kayit) return undefined;
    const out: Record<number, T> = {};
    for (const [i, v] of Object.entries(kayit)) {
      const j = karsilik(Number(i));
      if (j !== undefined) out[j] = d(v);
    }
    return out;
  };
  const listeTasi = (liste: number[] | undefined, karsilik: (i: number) => number | undefined) =>
    liste?.map(karsilik).filter((j): j is number => j !== undefined);

  const yeniRenkler = tasi(faceColors, yuzKarsiligi, (r) => r);
  const yeniKaydirmalar = tasi(vertexOffsets, koseKarsiligi, (v) => noktaTemizle(uygula(S, v)));
  const yeniSilinenYuzler = listeTasi(deletedFaces, yuzKarsiligi);
  const yeniSilinenKoseler = listeTasi(deletedVertices, koseKarsiligi);
  return {
    ...kopya,
    ...(yeniRenkler ? { faceColors: yeniRenkler } : {}),
    ...(yeniKaydirmalar ? { vertexOffsets: yeniKaydirmalar } : {}),
    ...(yeniSilinenYuzler ? { deletedFaces: yeniSilinenYuzler } : {}),
    ...(yeniSilinenKoseler ? { deletedVertices: yeniSilinenKoseler } : {}),
  };
}

/** Vektörle ötelenmiş KOPYA. */
export function cismiOtele(solid: Solid3DObject, v: Point3D, o: { id?: string; name?: string } = {}): Solid3DObject {
  if (![v.x, v.y, v.z].every(Number.isFinite)) throw new RangeError('Öteleme vektörünün bileşenleri sayı olmalı.');
  return { ...solid, id: o.id ?? solid.id, name: o.name ?? solid.name, position: noktaTemizle(topla(solid.position, v)), selectedFaceIndex: null };
}

/** Seçili alt elemanın (yüz ya da köşe) köşe dizinleri, merkezi ve köşeleri */
export interface AltElemanBilgisi {
  tur: 'face' | 'vertex';
  vertexIndices: number[];
  merkez: Point3D;
  koseler: Point3D[];
}

/**
 * Ağdaki yüzü KALICI kimliğiyle bulur. Yüz silinince dizi kayar; `faceIndex` (yoksa dizideki yeri) yüzün değişmeyen
 * kimliğidir (seçim, renk ve silme bu kimliği kullanır). `mesh.faces[kimlik]` silinmiş cisimde başka yüzü verir.
 */
export function kaliciYuzBul<F extends { faceIndex?: number }>(mesh: { faces: F[] }, kimlik: number): F | undefined {
  return mesh.faces.find((f, idx) => (f.faceIndex ?? idx) === kimlik);
}

/**
 * Yüzey ('face') veya Nokta ('vertex') seçim modunda seçili olan alt elemanın köşe dizinlerini ve merkezini döndürür.
 * Nesne ('object') modundaysa veya seçili alt eleman yoksa null döner.
 */
export function seciliAltElemanBilgisi(solid: Solid3DObject, selectionMode: SelectionMode3D): AltElemanBilgisi | null {
  if (selectionMode === 'vertex' && typeof solid.selectedVertexIndex === 'number') {
    const mesh = generateSolidMesh(solid);
    const v = mesh.vertices[solid.selectedVertexIndex];
    if (!v) return null;
    return {
      tur: 'vertex',
      vertexIndices: [solid.selectedVertexIndex],
      merkez: v,
      koseler: [v],
    };
  }
  if (selectionMode === 'face' && typeof solid.selectedFaceIndex === 'number') {
    const mesh = generateSolidMesh(solid);
    const face = kaliciYuzBul(mesh, solid.selectedFaceIndex);
    if (!face || face.vertexIndices.length === 0) return null;
    const koseler = face.vertexIndices.map((vi) => mesh.vertices[vi]).filter(Boolean);
    if (koseler.length === 0) return null;
    const toplam = koseler.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y, z: acc.z + p.z }), { x: 0, y: 0, z: 0 });
    const n = koseler.length;
    const merkez = { x: toplam.x / n, y: toplam.y / n, z: toplam.z / n };
    return {
      tur: 'face',
      vertexIndices: face.vertexIndices,
      merkez,
      koseler,
    };
  }
  return null;
}

/**
 * Seçili yüzeyin veya köşe noktasının köşelerini verilen `delta` kadar öteler (yalnızca o alt eleman taşınır).
 */
export function altElemaniOtele(solid: Solid3DObject, vertexIndices: readonly number[], delta: Point3D): Solid3DObject {
  const mevcut = solid.vertexOffsets ?? {};
  const yeni: Record<number, Point3D> = { ...mevcut };
  const tekil = new Set<number>(vertexIndices);
  for (const vi of tekil) {
    const eski = mevcut[vi] ?? { x: 0, y: 0, z: 0 };
    yeni[vi] = noktaTemizle(topla(eski, delta));
  }
  return { ...solid, vertexOffsets: yeni };
}

/**
 * Yüzey veya Nokta seçim modunda seçili alt elemanı ölçekler; Nesne modundaysa tüm cismi ölçekler.
 */
export function altElemaniOlcekle(solid: Solid3DObject, selectionMode: SelectionMode3D, k: number): Solid3DObject {
  const bilgi = seciliAltElemanBilgisi(solid, selectionMode);
  if (!bilgi) return cismiOlcekle(solid, k, 'taban');
  const oran = Math.min(OLCEK_EN_COK, Math.max(OLCEK_EN_AZ, k));
  const mesh = generateSolidMesh(solid);
  const pivot = bilgi.tur === 'face' ? bilgi.merkez : cisimMerkezi(solid);
  const mevcut = solid.vertexOffsets ?? {};
  const yeni: Record<number, Point3D> = { ...mevcut };
  const tekil = new Set<number>(bilgi.vertexIndices);
  for (const vi of tekil) {
    const v = mesh.vertices[vi];
    if (!v) continue;
    const dv = olcek(cikar(v, pivot), oran - 1);
    const eski = mevcut[vi] ?? { x: 0, y: 0, z: 0 };
    yeni[vi] = noktaTemizle(topla(eski, dv));
  }
  return { ...solid, vertexOffsets: yeni };
}

/**
 * Yüzey veya Nokta seçim modunda seçili alt elemanı döndürür; Nesne modundaysa tüm cismi döndürür.
 */
export function altElemaniDondur(
  solid: Solid3DObject,
  selectionMode: SelectionMode3D,
  eksen: Eksen | Point3D,
  derece: number
): Solid3DObject {
  const bilgi = seciliAltElemanBilgisi(solid, selectionMode);
  if (!bilgi) return cismiDondur(solid, eksen, derece, 'merkez');
  if (!Number.isFinite(derece)) return solid;
  const Ra = eksenMatrisi(eksen, derece);
  const mesh = generateSolidMesh(solid);
  const pivot = bilgi.tur === 'face' ? bilgi.merkez : cisimMerkezi(solid);
  const mevcut = solid.vertexOffsets ?? {};
  const yeni: Record<number, Point3D> = { ...mevcut };
  const tekil = new Set<number>(bilgi.vertexIndices);
  for (const vi of tekil) {
    const v = mesh.vertices[vi];
    if (!v) continue;
    const vYeni = topla(pivot, uygula(Ra, cikar(v, pivot)));
    const dv = cikar(vYeni, v);
    const eski = mevcut[vi] ?? { x: 0, y: 0, z: 0 };
    yeni[vi] = noktaTemizle(topla(eski, dv));
  }
  return { ...solid, vertexOffsets: yeni };
}

/** Kopya adı: "Küp 1" → "Küp 1 (yansıma)"; aynı ek iki kez eklenmez. */
export function kopyaAdi(name: string, ek: 'yansıma' | 'öteleme' | 'kopya'): string {
  const temel = name.replace(/\s*\((?:yansıma|öteleme|kopya)\)$/u, '');
  return `${temel} (${ek})`;
}
