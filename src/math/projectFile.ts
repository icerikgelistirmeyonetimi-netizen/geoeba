import type { GrafikGoruntusu, MathObject, ViewportTransform } from '@/types/math';
import type { LayoutMode, StyleSettings } from '@/types/workspace';
import { DEFAULT_STYLE_SETTINGS, STYLE_SECENEKLERI } from '@/types/workspace';
import type { Camera3D, Solid3DObject } from '@/types/workspace3d';
import { ESITLIK_EN_COK } from './esitlikIsaretleri';

export interface ProjectFile {
  version: '2.0';
  objects: MathObject[];
  solids: Solid3DObject[];
  viewport?: Partial<ViewportTransform>;
  styleSettings?: StyleSettings;
  camera3D?: Camera3D;
  layoutMode?: LayoutMode;
}

type Row = Record<string, any>;
function fail(message: string): never { throw new Error(`Dosya açılamadı: ${message}. Mevcut çalışma korundu.`); }
const row = (v: unknown): Row => v && typeof v === 'object' && !Array.isArray(v) ? v as Row : fail('geçersiz nesne');
const str = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
function numbers(o: Row, keys: string[], positive = false) {
  for (const k of keys) if (!finite(o[k]) || (positive && o[k] <= 0)) fail(`${o.label || o.id || 'nesne'} için ${k} geçersiz`);
}
function ids(o: Row, key: string, min = 1, max = Infinity): string[] {
  const value = o[key];
  if (!Array.isArray(value) || value.length < min || value.length > max || !value.every(str)) fail(`${key} eksik veya geçersiz`);
  return value;
}
function id(o: Row, key: string): string {
  if (!str(o[key])) fail(`${key} eksik`);
  return o[key];
}
function finiteTree(v: unknown, depth = 0): void {
  if (depth > 30) fail('nesne yapısı çok derin');
  if (typeof v === 'number' && !Number.isFinite(v)) fail('sonlu olmayan sayı');
  if (v && typeof v === 'object') for (const item of Object.values(v)) finiteTree(item, depth + 1);
}

/** Tam dosya önce doğrulanır; tek bir bozuk kayıt bile canlı belgeye kısmen uygulanmaz. */
export function validateProjectObjects(input: unknown): MathObject[] {
  if (!Array.isArray(input)) fail('nesne listesi bulunamadı');
  finiteTree(input);
  const objects: Row[] = input.map(value => {
    const o = { ...row(value) };
    id(o, 'id'); id(o, 'type');
    if (o.label !== undefined && typeof o.label !== 'string') fail('nesne adı geçersiz');
    o.label ??= o.id; o.color ??= '#2563eb'; o.visible ??= true; o.showLabel ??= true; o.createdAt ??= 0;
    if (typeof o.visible !== 'boolean' || typeof o.showLabel !== 'boolean' || !str(o.color)) fail('nesne görünümü geçersiz');
    numbers(o, ['createdAt']);
    for (const key of ['size', 'thickness', 'arcRadius', 'fontSize', 'length', 'width', 'height']) if (o[key] !== undefined) numbers(o, [key], true);
    for (const key of ['rotation', 'animSpeed', 'animProgress', 'fillOpacity']) if (o[key] !== undefined) numbers(o, [key]);
    if (o.fillOpacity !== undefined && (o.fillOpacity < 0 || o.fillOpacity > 1)) fail('dolgu saydamlığı geçersiz');
    for (const key of ['locked', 'selected', 'showTrace', 'animating', 'showLength', 'showEquation', 'showArea', 'showPerimeter', 'showRadius', 'showChordLength', 'showArcLength', 'showCentralAngle', 'showValue', 'reflex', 'major', 'olcumSekli']) if (o[key] !== undefined && typeof o[key] !== 'boolean') fail(`${key} geçersiz`);
    if (o.fillColor !== undefined && !str(o.fillColor)) fail('dolgu rengi geçersiz');
    if (o.dependsOn !== undefined) ids(o, 'dependsOn', 0);
    if (o.bindingTarget !== undefined) {
      if (o.type !== 'slider') fail('ölçü adı yalnızca sürgüye ait olabilir');
      const target = row(o.bindingTarget);
      o.bindingTarget = { objectId: id(target, 'objectId'), propertyKey: id(target, 'propertyKey') };
    }
    if (o.regularSides !== undefined) {
      if (o.type !== 'polygon') fail('kenar sayısı bağı yalnızca çokgene ait olabilir');
      const bag = row(o.regularSides);
      o.regularSides = { sliderId: id(bag, 'sliderId'), orientation: bag.orientation };
      if (![1, -1].includes(bag.orientation)) fail('kenar sayısı bağının yönü geçersiz');
    }
    if (o.preBindingSides !== undefined) numbers(o, ['preBindingSides'], true);
    if (o.preBindingShape !== undefined) {
      if (o.type !== 'polygon') fail('eski köşeler yalnızca çokgene ait olabilir');
      const bicim = row(o.preBindingShape);
      if (!str(bicim.label) || !Array.isArray(bicim.koseler)) fail('çokgenin eski köşeleri geçersiz');
      o.preBindingShape = {
        label: bicim.label,
        koseler: bicim.koseler.map((k: unknown) => { const kose = row(k); numbers(kose, ['x', 'y']); return { x: kose.x, y: kose.y }; }),
      };
    }
    if (o.suspendedBinding !== undefined) {
      if (o.type !== 'slider') fail('kapatılmış bağ yalnızca sürgüye ait olabilir');
      const target = row(o.suspendedBinding);
      o.suspendedBinding = { objectId: id(target, 'objectId'), propertyKey: id(target, 'propertyKey') };
    }
    if (o.sliderBindings !== undefined) {
      if (o.type !== 'ellipse') fail('bu nesnenin sürgü özellikleri desteklenmiyor');
      const bindings = row(o.sliderBindings);
      for (const key of Object.keys(bindings)) {
        if (!['radiusX', 'radiusY', 'rotation'].includes(key)) fail('elipsin sürgü özelliği geçersiz');
        id(bindings, key);
      }
    }
    if (o.onObjectId !== undefined) id(o, 'onObjectId');
    if (['point', 'text', 'image', 'checkbox', 'button', 'input_box', 'fraction'].includes(o.type)) numbers(o, ['x', 'y']);
    if (o.labelOffsets !== undefined) for (const v of Object.values(row(o.labelOffsets))) {
      const k = row(v);
      numbers(k, ['x', 'y']);
      for (const alan of ['eksenBoyunca', 'eksenDik', 'eksenDikTaban']) if (k[alan] !== undefined && !Number.isFinite(k[alan])) fail('etiket kayıklığı geçersiz');
    }
    // Elle yazılmış etiket metinleri: anahtar → düz metin (boş metin saklanmaz)
    if (o.labelTexts !== undefined) {
      const girdiler = Object.entries(row(o.labelTexts));
      if (girdiler.some(([k, v]) => !str(k) || typeof v !== 'string')) fail('etiket metni geçersiz');
      const metinler = girdiler.filter(([, v]) => str(v));
      if (metinler.length) o.labelTexts = Object.fromEntries(metinler);
      else delete o.labelTexts;
    }
    // Köklü gösterimi açık uzunluk etiketleri (kokluGosterim.ts): tanınmayan anahtar ve yineleme düşer
    if (o.kokluEtiketler !== undefined) {
      if (!Array.isArray(o.kokluEtiketler)) fail('köklü gösterim kaydı geçersiz');
      const anahtarlar = [...new Set((o.kokluEtiketler as unknown[]).filter((k): k is string => typeof k === 'string' && /^(?:length|measure|edge\d+)$/.test(k)))];
      if (anahtarlar.length) o.kokluEtiketler = anahtarlar;
      else delete o.kokluEtiketler;
    }
    if (o.labelAnchors !== undefined) {
      o.labelAnchors = Object.fromEntries(Object.entries(row(o.labelAnchors)).map(([kind, value]) => {
        const anchor = row(value);
        const pointIds = ids(anchor, 'pointIds');
        if (new Set(pointIds).size !== pointIds.length) fail('etiket çapasının noktaları yineleniyor');
        const offset = row(anchor.offset);
        numbers(offset, ['x', 'y']);
        if (!['left', 'center', 'right'].includes(anchor.alignment)) fail('etiket hizalaması geçersiz');
        const temiz: Row = { pointIds: [...pointIds], offset: { x: offset.x, y: offset.y }, alignment: anchor.alignment };
        // Bırakıldığı yer + o anki nokta konumları: şekil bozulunca yazı yerinde kalsın
        if (anchor.base !== undefined) { const b = row(anchor.base); numbers(b, ['x', 'y']); temiz.base = { x: b.x, y: b.y }; }
        if (anchor.ref !== undefined) {
          if (!Array.isArray(anchor.ref)) fail('etiket çapası referansı geçersiz');
          temiz.ref = anchor.ref.map((item: unknown) => { const r = row(item); id(r, 'id'); numbers(r, ['x', 'y']); return { id: r.id, x: r.x, y: r.y }; });
        }
        return [kind, temiz];
      }));
    }
    switch (o.type) {
      case 'point':
        o.isIndependent ??= true; if (typeof o.isIndependent !== 'boolean') fail('nokta bağımsızlığı geçersiz');
        // 3B yüksekliği isteğe bağlıdır (yoksa 0); verilmişse sonlu bir sayı olmalı.
        if (o.z !== undefined) numbers(o, ['z']);
        // İfadeli nokta (fonksiyonAraligi.ts): iki koordinat ifadesi
        if (o.ifadeKonumu !== undefined) {
          const k = row(o.ifadeKonumu);
          if (!str(k.x) || !str(k.y) || k.x.length > 200 || k.y.length > 200) fail('ifadeli noktanın koordinatları geçersiz');
          o.ifadeKonumu = { x: k.x, y: k.y };
        }
        break;
      case 'segment': id(o, 'startPointId'); id(o, 'endPointId'); break;
      case 'line': id(o, 'point1Id'); id(o, 'point2Id'); break;
      case 'ray': id(o, 'startPointId'); id(o, 'throughPointId'); break;
      case 'circle':
        if (o.throughPointIds?.length) ids(o, 'throughPointIds', 3, 3);
        else { id(o, 'centerPointId'); if (o.radiusPointId) id(o, 'radiusPointId'); else numbers(o, ['fixedRadius'], true); }
        break;
      case 'ellipse': id(o, 'centerPointId'); numbers(o, ['radiusX', 'radiusY'], true); break;
      case 'arc': case 'sector': id(o, 'centerPointId'); id(o, 'startPointId'); id(o, 'directionPointId'); break;
      case 'angle':
        id(o, 'point1Id'); id(o, 'vertexPointId'); id(o, 'point3Id');
        if (o.valueSliderId !== undefined) id(o, 'valueSliderId');
        break;
      case 'polygon':
        ids(o, 'pointIds', 3);
        if (o.edgeLabels !== undefined && (!Array.isArray(o.edgeLabels) || !o.edgeLabels.every((i: unknown) => Number.isInteger(i) && Number(i) >= 0 && Number(i) < o.pointIds.length))) fail('kenar etiketleri geçersiz');
        break;
      case 'function':
        if (typeof o.expression !== 'string') fail('fonksiyon ifadesi eksik');
        if (o.domain !== undefined && (!Array.isArray(o.domain) || o.domain.length !== 2 || !o.domain.every(finite) || o.domain[0] > o.domain[1])) fail('fonksiyon aralığı geçersiz');
        if (o.nitelOzellikler !== undefined && typeof o.nitelOzellikler !== 'boolean') fail('nitel özellikler ayarı geçersiz');
        // Tanım aralığı (fonksiyonAraligi.ts): sınırlar metin ifadesi, uçlar kapalı/açık
        if (o.tanimAraligi !== undefined) {
          const a = row(o.tanimAraligi);
          for (const k of ['alt', 'ust']) if (a[k] !== undefined && (typeof a[k] !== 'string' || a[k].length > 200)) fail('fonksiyonun tanım aralığı geçersiz');
          for (const k of ['altKapali', 'ustKapali']) if (a[k] !== undefined && typeof a[k] !== 'boolean') fail('fonksiyonun tanım aralığı geçersiz');
          o.tanimAraligi = Object.fromEntries(['alt', 'ust', 'altKapali', 'ustKapali'].filter((k) => a[k] !== undefined).map((k) => [k, a[k]]));
        }
        if (o.goruntu !== undefined) o.goruntu = grafikGoruntusu(o.goruntu);
        // Noktalara uydurulmuş polinomun bağı (polinomUydurma): nokta kimlikleri, derece, son uydurulan ifade
        if (o.uydurma !== undefined) {
          const bag = row(o.uydurma);
          if (!Array.isArray(bag.pointIds) || bag.pointIds.length < 2 || !bag.pointIds.every((k: unknown) => str(k))) fail('polinom uydurmasının noktaları geçersiz');
          if (!Number.isInteger(bag.derece) || bag.derece < 0 || bag.derece > 8) fail('polinom uydurmasının derecesi geçersiz');
          if (typeof bag.ifade !== 'string') fail('polinom uydurmasının ifadesi geçersiz');
          o.uydurma = { pointIds: [...bag.pointIds], derece: bag.derece, ifade: bag.ifade };
        }
        break;
      case 'slider':
        id(o, 'variableName'); numbers(o, ['min', 'max', 'step', 'value']);
        if (!(o.max > o.min) || o.step <= 0 || o.value < o.min || o.value > o.max) fail('sürgü sınırları geçersiz');
        if (o.x !== undefined || o.y !== undefined) numbers(o, ['x', 'y']);
        // 3B cisim bağı (cisimBaglari.ts): cisim kimliği, özellik ve görünen ad; tanınmayan alanlar düşer
        if (o.cisimBagi !== undefined) {
          const bag = row(o.cisimBagi);
          if (!str(bag.cisimId) || typeof bag.ad !== 'string' || !CISIM_BAG_OZELLIKLERI.includes(bag.ozellik)
            || (bag.askida !== undefined && typeof bag.askida !== 'boolean')) fail('sürgünün cisim bağı geçersiz');
          o.cisimBagi = { cisimId: bag.cisimId, ozellik: bag.ozellik, ad: bag.ad, ...(bag.askida ? { askida: true } : {}) };
        }
        if (o.cisimBagOncekiDeger !== undefined) numbers(o, ['cisimBagOncekiDeger']);
        break;
      case 'fraction': numbers(o, ['numerator']); numbers(o, ['denominator', 'radius'], true); if (!['pie', 'bar', 'line'].includes(o.modelType)) fail('kesir modeli geçersiz'); break;
      case 'pen': if (!Array.isArray(o.points)) fail('kalem noktaları eksik'); for (const p of o.points) numbers(row(p), ['x', 'y']); numbers(o, ['thickness'], true); break;
      case 'text':
        if (typeof o.text !== 'string') fail('yazı içeriği eksik');
        if (o.genislik !== undefined && !(finite(o.genislik) && o.genislik >= 40 && o.genislik <= 4000)) fail('yazı genişliği geçersiz');
        for (const k of ['kalin', 'egik', 'altiCizili']) if (o[k] !== undefined && typeof o[k] !== 'boolean') fail('yazı biçimi geçersiz');
        if (o.hiza !== undefined && !['sol', 'orta', 'sag'].includes(o.hiza)) fail('yazı hizası geçersiz');
        break;
      case 'curve':
        // Parametrik eğri (parametrikEgri.ts): dört ifade metni
        for (const k of ['xIfade', 'yIfade', 'tAlt', 'tUst']) if (!str(o[k]) || o[k].length > 300) fail('parametrik eğrinin ifadeleri geçersiz');
        if (o.thickness !== undefined) numbers(o, ['thickness'], true);
        if (o.goruntu !== undefined) o.goruntu = grafikGoruntusu(o.goruntu);
        break;
      case 'image':
        id(o, 'src'); numbers(o, ['width', 'height'], true);
        if (o.donme !== undefined) numbers(o, ['donme']);
        if (o.aynali !== undefined && typeof o.aynali !== 'boolean') fail('görselin aynalama ayarı geçersiz');
        break;
      case 'checkbox': ids(o, 'targetIds', 0); if (typeof o.checked !== 'boolean') fail('işaret kutusu değeri geçersiz'); break;
      case 'button': {
        const a = row(o.action);
        switch (a.kind) {
          case 'toggle': ids(a, 'targetIds', 0); break;
          case 'animate': if (a.sliderIds !== undefined) ids(a, 'sliderIds', 0); if (a.targetIds !== undefined) ids(a, 'targetIds', 0); break;
          case 'setSlider': id(a, 'sliderId'); numbers(a, ['value']); break;
          case 'setValue': id(a, 'targetId'); numbers(a, ['value']); break;
          case 'clearTraces': break;
          default: fail('düğme işlemi geçersiz');
        }
        break;
      }
      case 'input_box': id(o, 'targetId'); if (!['value', 'expression'].includes(o.field)) fail('girdi kutusu alanı geçersiz'); break;
      case 'measurement':
        if (!['distance', 'slope', 'trig', 'arc'].includes(o.kind)) fail('ölçüm türü geçersiz');
        ids(o, 'pointIds', o.kind === 'trig' ? 3 : 2, o.kind === 'trig' ? 3 : 2);
        // Trig ölçümünün tek tek gizlenen etiketleri (açı, sin, cos, tan)
        if (o.hiddenRatios !== undefined && (o.kind !== 'trig' || !Array.isArray(o.hiddenRatios)
          || o.hiddenRatios.some((x: unknown) => !['angle', 'sin', 'cos', 'tan'].includes(x as string)))) fail('gizli oran etiketleri geçersiz');
        // Yay ölçümü: çember + iki uç (+ isteğe bağlı ara nokta). Başvuruların türü aşağıdaki references() ile denetlenir.
        if (o.kind === 'arc') {
          id(o, 'circleId');
          if (o.pointIds[0] === o.pointIds[1]) fail('yay ölçümünün uçları aynı');
          if (o.throughPointId !== undefined) id(o, 'throughPointId');
          // Başlangıç ucu yayın kimliğidir: uçlardan biri olmalı (eski dosyalarda yoktur, ilk işlemde yazılır)
          if (o.startPointId !== undefined) { id(o, 'startPointId'); if (!o.pointIds.includes(o.startPointId)) fail('yay ölçümünün başlangıç ucu geçersiz'); }
        }
        break;
      default: fail(`tanınmayan nesne türü: ${o.type}`);
    }
    // Eşitlik çentikleri (elle): 0 = işaretsiz; üst sınır otomatik işaretlerle aynıdır.
    // Artık var olmayan bir kenarın işareti kaydı reddettirmez, sessizce düşer (süs alanı çizimi açmayı engellemesin).
    if (o.equalityMark !== undefined && (!(['segment', 'arc', 'sector', 'angle'].includes(o.type) || (o.type === 'measurement' && o.kind === 'arc'))
      || !Number.isInteger(o.equalityMark) || o.equalityMark < 0 || o.equalityMark > ESITLIK_EN_COK)) fail('eşitlik işareti geçersiz');
    if (o.edgeEqualityMarks !== undefined) {
      if (o.type !== 'polygon') fail('eşitlik işareti geçersiz');
      const kenarlar: Row = {};
      for (const [k, v] of Object.entries(row(o.edgeEqualityMarks))) {
        if (!/^\d+$/.test(k) || !Number.isInteger(v) || (v as number) < 0 || (v as number) > ESITLIK_EN_COK) fail('kenar eşitlik işaretleri geçersiz');
        if (Number(k) < o.pointIds.length) kenarlar[k] = v;
      }
      if (Object.keys(kenarlar).length) o.edgeEqualityMarks = kenarlar; else delete o.edgeEqualityMarks;
    }
    if (o.insaGosterimi !== undefined) {
      const g = row(o.insaGosterimi);
      if (!['midpoint', 'perp_bisector', 'perpendicular', 'angle_bisector'].includes(g.tur)) fail('inşa gösterimi geçersiz');
      const adet = g.tur === 'midpoint' || g.tur === 'perp_bisector' ? 2 : 3;
      ids(g, 'pointIds', adet, adet);
      if (g.adimlar !== undefined && typeof g.adimlar !== 'boolean') fail('inşa adımları ayarı geçersiz');
    }
    if (o.construction !== undefined) {
      const c = row(o.construction);
      /** Kaydırıcı başvurusu: kimlik dolu olmalı; dosyada başka türde bir nesneye gidiyorsa reddedilir (yokluğu aşağıda denetlenir). */
      const sliderRef = (r: Row, key: string) => {
        const hedef = id(r, key);
        const bulunan = (input as unknown[]).find(x => !!x && typeof x === 'object' && (x as Row).id === hedef) as Row | undefined;
        if (bulunan && bulunan.type !== 'slider') fail('sürgü başvurusu geçersiz');
      };
      switch (c.kind) {
        case 'foot': id(c, 'sourceId'); ids(c, 'linePointIds', 2, 2); break;
        case 'midpoint': ids(c, 'pointIds', 2, 2); break;
        case 'regularVertex':
          id(c, 'firstId'); id(c, 'secondId'); id(c, 'sliderId'); numbers(c, ['index']);
          if (!Number.isInteger(c.index) || c.index < 2 || ![1, -1].includes(c.orientation)) fail('düzgün çokgen köşesi geçersiz');
          break;
        case 'ratio': ids(c, 'pointIds', 2, 2); numbers(c, ['t']); break;
        case 'direction': id(c, 'throughId'); ids(c, 'linePointIds', 2, 2); if (!['parallel', 'perpendicular'].includes(c.mode)) fail('doğru inşası geçersiz'); break;
        case 'bisector': ids(c, 'pointIds', 3, 3); break;
        case 'intersection': ids(c, 'objectIds', 2, 2); numbers(c, ['index']); break;
        case 'tangent': id(c, 'circleId'); id(c, 'sourceId'); if (![1, -1].includes(c.branch)) fail('teğet dalı geçersiz'); break;
        case 'triangleVertex': id(c, 'anchorId'); ids(c, 'sliderIds', 3, 3); numbers(c, ['rotation']); if (![1, 2].includes(c.vertex) || ![1, -1].includes(c.orientation)) fail('üçgen inşası geçersiz'); break;
        case 'sliderPoint':
          if (o.type !== 'point') fail('sürgü inşası bir noktaya ait olmalı');
          id(c, 'sliderId');
          if (c.mode === 'length') {
            id(c, 'anchorId');
            const direction = row(c.direction);
            numbers(direction, ['x', 'y']);
            const magnitude = Math.hypot(direction.x, direction.y);
            if (!(magnitude > 1e-12) || !Number.isFinite(magnitude)) fail('sürgü uzunluğunun yönü geçersiz');
          } else if (c.mode === 'angle') {
            id(c, 'anchorId'); id(c, 'referenceId'); numbers(c, ['radius'], true);
            if (![1, -1].includes(c.orientation)) fail('sürgü açısının yönü geçersiz');
            if (c.maximumDegrees !== undefined && (!finite(c.maximumDegrees) || c.maximumDegrees <= 0 || c.maximumDegrees > 360)) fail('sürgü açısının üst sınırı geçersiz');
          } else if (!['x', 'y'].includes(c.mode)) fail('sürgü inşasının özelliği geçersiz');
          break;
        case 'triangleCenter': ids(c, 'pointIds', 3, 3); if (!['centroid', 'circumcenter', 'incenter', 'orthocenter'].includes(c.center)) fail('üçgen merkezi geçersiz'); break;
        case 'reflect': id(c, 'sourceId'); if (c.axisPointIds) ids(c, 'axisPointIds', 2, 2); else if (c.axisFunctionId !== undefined) id(c, 'axisFunctionId'); else if (!c.centerId && !['x', 'y', 'y=x', 'y=-x'].includes(c.axis)) fail('yansıma ekseni eksik'); break;
        case 'rotate':
          id(c, 'sourceId'); numbers(c, ['degrees']); if (!c.centerId) numbers(row(c.center), ['x', 'y']);
          if (c.sliderSign !== undefined && ![1, -1].includes(c.sliderSign)) fail('döndürme sürgüsünün yönü geçersiz');
          break;
        case 'dilate': id(c, 'sourceId'); numbers(c, ['factor']); if (!c.centerId) numbers(row(c.center), ['x', 'y']); if (c.sliderId !== undefined) sliderRef(c, 'sliderId'); break;
        case 'translate':
          id(c, 'sourceId'); if (c.vectorPointIds) ids(c, 'vectorPointIds', 2, 2); else numbers(row(c.vector), ['x', 'y']);
          // Bileşen / uzunluk kaydırıcıları (sürgülü öteleme)
          for (const key of ['xSliderId', 'ySliderId', 'lengthSliderId']) if (c[key] !== undefined) sliderRef(c, key);
          break;
        // Sürgülü üçgen ve dörtgen köşeleri: uzaklık ve açı kaydırıcıdan ya da sabit sayıdan
        case 'polar':
          id(c, 'anchorId'); if (c.referenceId !== undefined) id(c, 'referenceId'); numbers(c, ['distance', 'degrees']);
          if (c.orientation !== undefined && ![1, -1].includes(c.orientation)) fail('kutupsal noktanın yönü geçersiz');
          for (const key of ['distanceSliderId', 'angleSliderId']) if (c[key] !== undefined) sliderRef(c, key);
          break;
        case 'asaVertex':
          id(c, 'firstId'); id(c, 'secondId'); numbers(c, ['firstDegrees', 'secondDegrees']);
          if (![1, -1].includes(c.orientation)) fail('üçgen köşesinin yönü geçersiz');
          for (const key of ['firstSliderId', 'secondSliderId']) if (c[key] !== undefined) sliderRef(c, key);
          break;
        default: fail('nokta inşası geçersiz');
      }
    }
    return o;
  });
  const byId = new Map(objects.map(o => [o.id, o]));
  if (byId.size !== objects.length) fail('aynı kimliği kullanan birden çok nesne var');
  // Ölçü adı görsel bilgidir; silinmiş hedef eski çizimin açılmasını engellemez.
  for (const o of objects) if (o.bindingTarget && !byId.has(o.bindingTarget.objectId)) delete o.bindingTarget;
  for (const o of objects) if (o.suspendedBinding && !byId.has(o.suspendedBinding.objectId)) delete o.suspendedBinding;
  // Geçici kapalı cisim bağının hatırlanan hedefi 3B cisimdir (nesne listesinde yok): kayıt cisim bağından yeniden kurulur
  for (const o of objects) if (o.cisimBagi?.askida) o.suspendedBinding = { objectId: o.cisimBagi.cisimId, propertyKey: `cisim:${o.cisimBagi.ozellik}` };
  // Etiket çapası süs bilgisidir: eski gruptan bir nokta silinmişse çizim yine açılır.
  // Kısmi bir grubun merkezini kullanmak yazıyı sıçratır; o kayıtta eski kayıklığa dönülür.
  for (const o of objects) if (o.labelAnchors) {
    const anchors = Object.fromEntries(Object.entries(o.labelAnchors as Record<string, Row>)
      .filter(([, anchor]) => anchor.pointIds.every((pointId: string) => byId.get(pointId)?.type === 'point')));
    if (Object.keys(anchors).length) o.labelAnchors = anchors;
    else delete o.labelAnchors;
  }
  const dependencies = new Map<string, string[]>();
  function references(value: unknown, key = '', parent?: Row): string[] {
    // armOfAngleId yalnızca "bu parça şu açının kolu" hatırlatmasıdır: açı silinince parça kalabilir,
    // bu yüzden eksik hedefi kaydı reddettirmemeli (reddedilince kayıtlı çizim boş açılıyordu).
    if (key === 'id' || key === 'releasedRadiusPointId' || key === 'armOfAngleId' || key === 'labelAnchors' || key === 'bindingTarget' || key === 'suspendedBinding' || key === 'cisimBagi') return [];
    if (key === 'centerPointId' && parent?.type === 'circle' && parent.throughPointIds?.length) return [];
    if (key === 'sliderBindings') return Object.values(row(value)).flatMap(sliderId => references(sliderId, 'sliderId'));
    if (typeof value === 'string' && (/Ids?$/.test(key) || key === 'dependsOn')) {
      const target = byId.get(value);
      if (!target) fail(`bulunamayan nesne başvurusu: ${value}`);
      if (/PointIds?$/.test(key) || key === 'pointIds') if (target.type !== 'point') fail('nokta başvurusu başka bir nesneye gidiyor');
      if (['sourceId', 'anchorId', 'referenceId', 'throughId', 'centerId'].includes(key) && target.type !== 'point') fail('inşa noktası geçersiz');
      if ((/^sliderIds?$/.test(key) || key === 'valueSliderId') && target.type !== 'slider') fail('sürgü başvurusu geçersiz');
      if (key === 'circleId' && target.type !== 'circle') fail('çember başvurusu geçersiz');
      return [value];
    }
    if (Array.isArray(value)) return value.flatMap(v => references(v, key));
    if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => references(v, k, value as Row));
    return [];
  }
  for (const o of objects) {
    references(o);
    // Etkileşim hedefleri döngü değildir; yalnız geometrik bağımlılıkları denetle.
    if (!['checkbox', 'button', 'input_box'].includes(o.type)) dependencies.set(o.id, references(o));
  }
  const done = new Set<string>(), active = new Set<string>();
  const visit = (key: string) => {
    if (active.has(key)) fail('geometrik bağımlılıklarda döngü var');
    if (done.has(key)) return;
    active.add(key); for (const dep of dependencies.get(key) ?? []) visit(dep); active.delete(key); done.add(key);
  };
  for (const key of dependencies.keys()) visit(key);
  return objects as MathObject[];
}

/** Fonksiyon grafiğinin dönüşüm görüntüsü (grafikGoruntusu.ts): kaynak, kural ve son matris. Başvurular references() ile denetlenir. */
function grafikGoruntusu(deger: unknown): GrafikGoruntusu {
  const g = row(deger), k = row(g.kural);
  id(g, 'kaynakId');
  const matris = (m: unknown) => { if (!Array.isArray(m) || m.length !== 6 || !m.every(finite)) fail('grafik görüntüsünün matrisi geçersiz'); };
  matris(g.matris);
  if (g.kokMatrisi !== undefined) matris(g.kokMatrisi);
  if (g.kokId !== undefined) id(g, 'kokId');
  if (typeof g.ad !== 'string' || (g.ifade !== undefined && typeof g.ifade !== 'string')) fail('grafik görüntüsü geçersiz');
  switch (k.kind) {
    case 'reflect': if (k.axisPointIds) ids(k, 'axisPointIds', 2, 2); else if (!k.centerId && !k.axisFunctionId && !['x', 'y', 'y=x', 'y=-x'].includes(k.axis)) fail('yansıma ekseni eksik'); break;
    case 'rotate': numbers(k, ['degrees']); if (!k.centerId) numbers(row(k.center), ['x', 'y']); break;
    case 'dilate': numbers(k, ['factor']); if (!k.centerId) numbers(row(k.center), ['x', 'y']); break;
    case 'translate': if (k.vectorPointIds) ids(k, 'vectorPointIds', 2, 2); else numbers(row(k.vector), ['x', 'y']); break;
    default: fail('grafik görüntüsünün dönüşümü geçersiz');
  }
  return g as unknown as GrafikGoruntusu;
}

/** Kaydırıcıya bağlanabilen cisim özellikleri (cisimBaglari.CISIM_OZELLIKLERI ile aynı) */
const CISIM_BAG_OZELLIKLERI: readonly unknown[] = ['kenar', 'genislik', 'derinlik', 'yukseklik', 'yaricap', 'donme', 'acinim', 'donelAci'];

/** Dönel cismin tanımı (donelCisim.ts): bölge profili, eksen, açı; isteğe bağlı kaynak, ifade, aralık ve hacim. Tanınmayan alanlar düşer. */
function donelTanimi(deger: unknown): NonNullable<Solid3DObject['donel']> {
  if (deger === undefined) fail('dönel cismin bölgesi eksik');
  const t = row(deger);
  if (!['cokgen', 'fonksiyon'].includes(t.kaynak) || !['x', 'y'].includes(t.eksen)) fail('dönel cismin bölgesi geçersiz');
  numbers(t, ['aci']);
  if (t.aci < 0 || t.aci > 360) fail('dönel cismin döndürme açısı geçersiz');
  if (!Array.isArray(t.profil) || t.profil.length < 3 || t.profil.length > 5000) fail('dönel cismin bölgesi geçersiz');
  const profil = t.profil.map((p: unknown) => { const q = row(p); numbers(q, ['x', 'y']); return { x: q.x as number, y: q.y as number }; });
  if (t.kaynakId !== undefined && !str(t.kaynakId)) fail('dönel cismin kaynağı geçersiz');
  if (t.ifade !== undefined && typeof t.ifade !== 'string') fail('dönel cismin fonksiyonu geçersiz');
  for (const k of ['a', 'b', 'tamHacim']) if (t[k] !== undefined) numbers(t, [k]);
  if (t.a !== undefined && t.b !== undefined && !(t.b > t.a)) fail('dönel cismin aralığı geçersiz');
  if (t.tamHacim !== undefined && t.tamHacim < 0) fail('dönel cismin hacmi geçersiz');
  const sec = (k: string) => (t[k] !== undefined ? { [k]: t[k] } : {});
  return { kaynak: t.kaynak, eksen: t.eksen, aci: t.aci, profil, ...sec('kaynakId'), ...sec('ifade'), ...sec('a'), ...sec('b'), ...sec('tamHacim') };
}

export function validateProjectSolids(input: unknown): Solid3DObject[] {
  if (!Array.isArray(input)) fail('3B cisim listesi geçersiz');
  finiteTree(input);
  const solids = input.map(value => {
    const o = row(value); id(o, 'id'); id(o, 'name');
    if (!['cube', 'sphere', 'cylinder', 'prism', 'triangular_prism', 'cone', 'pyramid', 'donel'].includes(o.type)) fail('3B cisim türü geçersiz');
    if (o.type === 'donel') o.donel = donelTanimi(o.donel);
    else if (o.donel !== undefined) fail('dönel cisim bilgisi yalnız dönel cisme ait olabilir');
    numbers(row(o.position), ['x', 'y', 'z']); numbers(row(o.rotation), ['x', 'y', 'z']); numbers(row(o.dimensions), ['width', 'height', 'depth'], true);
    if (o.dimensions.radius !== undefined) numbers(o.dimensions, ['radius'], true);
    numbers(o, ['opacity', 'unfoldProgress']);
    for (const key of ['showWireframe', 'showVertices', 'showFaces']) if (typeof o[key] !== 'boolean') fail('3B görünüm seçeneği geçersiz');
    if (o.opacity < 0 || o.opacity > 1 || o.unfoldProgress < 0 || o.unfoldProgress > 1 || !str(o.color)) fail('3B görünüm geçersiz');
    if (o.tabanUcgeni !== undefined && !['ikizkenar', 'dik', 'eskenar'].includes(o.tabanUcgeni)) fail('üçgen prizmanın taban türü geçersiz');
    return o as Solid3DObject;
  });
  if (new Set(solids.map(o => o.id)).size !== solids.length) fail('3B kimlikleri benzersiz değil');
  return solids;
}

export function parseProjectFile(input: unknown): ProjectFile {
  const data = row(input);
  if (!['1.0', '2.0', 1, undefined].includes(data.version)) fail('proje sürümü desteklenmiyor');
  const objects = validateProjectObjects(data.objects);
  const solids = validateProjectSolids(data.solids ?? []);
  const out: ProjectFile = { version: '2.0', objects, solids };
  if (data.viewport !== undefined) {
    const v = row(data.viewport); finiteTree(v);
    const patch: Row = {};
    for (const key of ['zoom', 'panX', 'panY', 'width', 'height', 'gridStep']) if (v[key] !== undefined) { numbers(v, [key], !['panX', 'panY'].includes(key)); patch[key] = v[key]; }
    for (const key of ['showGrid', 'showAxes', 'showCoordinates', 'showMeasurements', 'showQuadrants', 'showFunctionList', 'blackWhite', 'snapToGrid', 'gridStepAuto', 'showEqualityMarks']) if (v[key] !== undefined) { if (typeof v[key] !== 'boolean') fail('düzlem görünümü geçersiz'); patch[key] = v[key]; }
    // A4 sayfa görünümü (a4Sayfa.ts): yön ve dünya koordinatında sayfa
    if (v.a4Sayfa !== undefined && v.a4Sayfa !== null) {
      const a = row(v.a4Sayfa);
      if (!['dikey', 'yatay'].includes(a.yon) || !finite(a.x) || !finite(a.y) || !(finite(a.genislik) && a.genislik > 0)) fail('A4 sayfa görünümü geçersiz');
      patch.a4Sayfa = { yon: a.yon, x: a.x, y: a.y, genislik: a.genislik };
    }
    if (v.backgroundColor !== undefined) { if (!str(v.backgroundColor)) fail('zemin rengi geçersiz'); patch.backgroundColor = v.backgroundColor; }
    if (v.gridOpacity !== undefined) { if (typeof v.gridOpacity !== 'number' || !(v.gridOpacity > 0 && v.gridOpacity <= 1)) fail('ızgara saydamlığı geçersiz'); patch.gridOpacity = v.gridOpacity; }
    for (const [key, allowed] of [['rightAngleStyle', ['arc_dot', 'square', 'arc_fill', 'l_shape']], ['pointSnapMode', ['automatic', 'snapToGrid', 'fixedToGrid', 'off']], ['gridStyle', ['kareli', 'noktali', 'izometrik']]] as const) if (v[key] !== undefined) { if (!(allowed as readonly string[]).includes(v[key])) fail('düzlem seçeneği geçersiz'); patch[key] = v[key]; }
    out.viewport = patch;
  }
  if (data.styleSettings !== undefined) {
    const s = row(data.styleSettings); numbers(s, ['strokeScale', 'fontScale', 'pointRadius', 'pointLabelScale', 'measurementScale', 'axisScale'], true);
    if (typeof s.hideFills !== 'boolean' || (s.showLabelBoxes !== undefined && typeof s.showLabelBoxes !== 'boolean')) fail('stil ayarları geçersiz');
    // Uzaklaşınca yazı alt sınırı bir orandır (0 = sınırsız küçülür, 1 = hiç küçülmez)
    if (s.yaziAltSiniri !== undefined && !(finite(s.yaziAltSiniri) && s.yaziAltSiniri >= 0 && s.yaziAltSiniri <= 1)) fail('stil ayarları geçersiz');
    // Eski dosyalardaki hideLabelBoxes tanınmayan anahtar olarak düşer: kutular artık varsayılan olarak kapalı.
    for (const [k, allowed] of Object.entries(STYLE_SECENEKLERI)) if (s[k] !== undefined && !(allowed as readonly string[]).includes(s[k])) fail('stil ayarları geçersiz');
    // Bilinen alanlar tek tek doğrulanır: tanınmayan anahtarlar düşer, eksik olanlar varsayılandan tamamlanır
    // (1.0/2.0 dosyaları yeni ayarlar olmadan da açılır).
    const temiz = { ...DEFAULT_STYLE_SETTINGS };
    for (const k of Object.keys(DEFAULT_STYLE_SETTINGS) as (keyof StyleSettings)[]) {
      const v = s[k];
      const secenekler = STYLE_SECENEKLERI[k];
      if (secenekler) { if (typeof v === 'string' && secenekler.includes(v)) (temiz[k] as string) = v; }
      else if (typeof DEFAULT_STYLE_SETTINGS[k] === 'boolean') { if (typeof v === 'boolean') (temiz[k] as boolean) = v; }
      else if (finite(v)) (temiz[k] as number) = v;
    }
    out.styleSettings = temiz;
  }
  if (data.camera3D !== undefined) {
    const c = row(data.camera3D); numbers(c, ['rotX', 'rotY', 'panX', 'panY']); numbers(c, ['zoom', 'perspective'], true);
    for (const key of ['showGrid', 'showAxes', 'showCoordinates']) if (typeof c[key] !== 'boolean') fail('3B kamera geçersiz');
    out.camera3D = c as Camera3D;
  }
  if (data.layoutMode !== undefined) {
    if (!['default', 'algebra_only', 'algebra_2d', '2d_3d', 'three_col', 'algebra_3d', '2d_only', '3d_only'].includes(data.layoutMode)) fail('çalışma düzeni geçersiz');
    out.layoutMode = data.layoutMode;
  }
  return out;
}
