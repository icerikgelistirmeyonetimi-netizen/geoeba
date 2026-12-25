'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Check, Eye, EyeOff, Search, Settings, Shapes, Trash2, X } from 'lucide-react';
import { useWorkspace } from '@/state/WorkspaceContext';
import type {
  AngleObject, CircleObject, EllipseObject, FunctionObject, MathObject, MeasurementObject, PointObject, SegmentObject, SliderObject,
} from '@/types/math';
import { NESNE_RENGI } from '@/utils/nesneRenkleri';
import { calculateAngleDegrees } from '@/math/geometry';
import { formatTurkishNumber } from '@/math/coordinates';
import { DOKUNMA_BASLIK_DUGMESI } from './dokunmaAlani';
import { arcDetachedText, resolveArc } from '@/math/arcMeasure';
import { evaluateNumericInput } from '@/math/parser';
import { nesnedenNokta } from '@/math/olcuYazimlari';
import { type PanelSatiri, ilkokulPanelSatirlari, metinSatiri, nesneSatirlari, panelYazimi, satirMetni } from '@/math/panelYazimlari';
import { useIlkokulKipi } from '@/hooks/useKademeDuzeyi';
import { snapSliderValue } from '@/math/sliderBindings';
import { sliderDisplay } from '@/math/sliderDisplay';
import { surguKapsami } from '@/math/surguKapsami';
import { DONUSUM_ADLARI, donusumTuru } from '@/math/insaYardimcilari';
import { PanelOlcusu } from './PanelOlcusu';
import { MatematikMetni } from './MatematikMetni';
import { NesneAyarlariModali } from './NesneAyarlariModali';
import {
  adDuzenlenebilirMi, adTaslagi, ayirtEdiciAdlar, duzenleyiciVarMi, fonksiyonSatiri, nesneGorunenAdi, nesneTuruAdi,
} from './nesneListesi';
import { nesneyiYenidenAdlandir } from './nesneAyarlari';

/**
 * NESNELER PANELİ (sol araç panelinin "Nesneler" sekmesi; kullanıcı, Aralık 2026: "yıldıza tıklanarak yapılması çok
 * işlevsiz … editör gerekenlerde direkt modal açılmalı, gerekmeyenlerde direkt üzerinde değişiklik yapılabilmeli. Ayar
 * butonu ile renk ve diğer değişiklikler modal ile ayarlanabilir").
 *
 * Satır: göz · renk · ad · özet · dişli · çöp. Bağlamlar sekmesine götüren yıldız kalktı.
 *   - Düzenleme penceresi olan türde (not, fonksiyon, kaydırıcı) ada / formüle tıklamak ya da satıra çift tıklamak o
 *     pencereyi doğrudan açar (Canvas'ın 'geoeba:nesneyi-duzenle' olayı; işlenmezse fonksiyon / kaydırıcı penceresi).
 *   - Ötekilerde ada tıklamak (ya da satıra çift tıklamak) adı yerinde değiştirir: Enter uygular, Esc vazgeçer; kurallar
 *     komut motorunun "adlandır" işleyicisindendir (nesneAyarlari.nesneyiYenidenAdlandir).
 *   - Basit değerler yerinde: serbest noktanın koordinatları, çember yarıçapı, parça uzunluğu, açı, elips yarıçapları,
 *     kaydırıcı değeri (ayrıca satırın altında küçük bir sürgü).
 *   - Dişli: renk, çizgi, dolgu, ad ve görünürlük penceresi (NesneAyarlariModali).
 * Klavye: satırlar arasında ↑ ↓ (Home, End), Enter düzenleyiciyi / ayarları açar, F2 adı değiştirir, Delete siler.
 */

interface NesnelerPaneliProps {
  /** Boş listedeki "Araçlara Git" düğmesi */
  onAraclaraGit: () => void;
  /** Tuval olayı işlemezse fonksiyon penceresi (kimlikle: o fonksiyonu düzenler) */
  onOpenFunctionDialog?: (duzenlenecekId?: string) => void;
}

/** Yerinde değer düzenlemesinin biçimi: tek alan (yarıçap, uzunluk, açı, değer) ya da iki alan (x; y, a × b) */
type DegerBicimi =
  | { mod: 'tekli'; aEtiket: string; birim: string }
  | { mod: 'ikili'; aEtiket: string; bEtiket: string; ayirac: string };

type Duzenleme = { id: string; tur: 'ad' | 'deger' };

/** Koordinatı yerinde yazılabilen nokta: başka nesneye bağlı, inşa edilmiş ya da ifadeyle konumlanmış değil */
const serbestNoktaMi = (p: PointObject) =>
  p.isIndependent !== false && !p.construction && !p.onObjectId && !p.dependsOn?.length && !p.ifadeKonumu && !p.locked;

const IKON_DUGMESI =
  'shrink-0 rounded-lg p-1.5 text-muted-foreground transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';

export function NesnelerPaneli({ onAraclaraGit, onOpenFunctionDialog }: NesnelerPaneliProps) {
  const {
    objects,
    kaynakNesneler,
    selectedObjectId,
    setSelectedObjectId,
    updateObject,
    deleteObject,
    requestClearAll,
    commit,
    recordHistory,
    handleSliderChange,
    assignSliderValue,
    setCircleRadius,
    setSegmentLength,
    setAngleDegrees,
    setHintMessage,
    setSliderSettingsId,
    styleSettings,
    viewport,
  } = useWorkspace();

  const [objectSearch, setObjectSearch] = useState('');
  /** Dişliyle açılan ayar penceresinin nesnesi */
  const [ayarlarId, setAyarlarId] = useState<string | null>(null);
  const [duzenleme, setDuzenlemeDurumu] = useState<Duzenleme | null>(null);
  /** Odak kaybında (blur) güncel düzenleme okunur: Enter ile biten düzenlemenin kutusu sökülürken ikinci kez uygulanmasın */
  const duzenlemeRef = useRef<Duzenleme | null>(null);
  const setDuzenleme = (d: Duzenleme | null) => {
    duzenlemeRef.current = d;
    setDuzenlemeDurumu(d);
  };
  const [taslak, setTaslak] = useState<{ a: string; b: string }>({ a: '', b: '' });
  const [hata, setHata] = useState<{ id: string; metin: string } | null>(null);
  /** Klavyeyle gezilen satır (tek sekme durağı: yalnız bu satır ve düğmeleri Tab ile ulaşılır) */
  const [odakId, setOdakId] = useState<string | null>(null);
  const satirlar = useRef(new Map<string, HTMLDivElement>());
  const odaklanacakRef = useRef<string | null>(null);
  const kokRef = useRef<HTMLDivElement>(null);
  const [pencereKoku, setPencereKoku] = useState<Element | null>(null);
  useEffect(() => {
    setPencereKoku(kokRef.current?.closest('[data-pencere]') ?? document.body);
  }, []);

  // Nesneler listesindeki ölçüler tuvalle AYNI MEB yazımını kullanır (|AB| = 5 br, m(ABC^) = 60°,
  // A(ABC) = 6 br²); adlar yalnızca görünen nokta adlarından kurulur (panelYazimlari.ts).
  const nokta = useMemo(() => nesnedenNokta(objects), [objects]);
  const ilkokul = useIlkokulKipi();
  const yazim = useMemo(() => panelYazimi(styleSettings, ilkokul), [styleSettings, ilkokul]);

  /** Tek satıra sığan özet: nesnenin en ayırt edici bir ya da iki ölçüsü. */
  const nesneOzeti = (obj: MathObject): PanelSatiri[] => {
    if (ilkokul) return ilkokulPanelSatirlari(obj, objects, nokta).slice(0, 1);
    if (obj.type === 'measurement') {
      const m = obj as MeasurementObject;
      if (m.kind === 'arc') {
        const y = m.circleId
          ? resolveArc({ circleId: m.circleId, pointIds: m.pointIds, startPointId: m.startPointId, throughPointId: m.throughPointId, major: m.major }, objects)
          : null;
        const uyari = y ? arcDetachedText(y, objects) : null;
        if (uyari) return [metinSatiri(uyari)];
      }
      return nesneSatirlari(obj, objects, nokta).slice(0, 2);
    }
    const satirlar = nesneSatirlari(obj, objects, nokta);
    // Elipste a ve b (üçüncü satır) listede yarıçaplardan daha bilgilendirici.
    if (obj.type === 'ellipse') return satirlar.slice(2, 3);
    if (obj.type === 'arc' || obj.type === 'sector') return satirlar.slice(0, 2);
    return satirlar.slice(0, 1);
  };

  /** Arama süzgeci ve başlık (title) için özetin düz metni. */
  const getObjectDetails = (obj: MathObject): string => nesneOzeti(obj).map((s) => satirMetni(s, ilkokul ? yazim : undefined)).join(' · ');

  /** Özetin MEB yazımıyla çizilmiş hali (şapka, yay imi, mutlak değer çizgisi). */
  const nesneOzetiYazimi = (obj: MathObject) =>
    nesneOzeti(obj).map((s, i) => (
      <React.Fragment key={i}>
        {i > 0 && <span aria-hidden="true"> · </span>}
        <PanelOlcusu satir={s} ayar={yazim} metinSinifi="font-mono" />
      </React.Fragment>
    ));

  // Aynı adı taşıyan nesneler listede "(2)", "(3)" ekiyle ayırt edilir (alan uzmanı, 4. tur; nesneListesi.ts)
  const listeAdlari = useMemo(() => ayirtEdiciAdlar(objects), [objects]);
  const surguDegerleri = useMemo(() => surguKapsami(objects), [objects]);

  const filteredObjects = objects.filter((obj) => {
    if (!objectSearch.trim()) return true;
    const q = objectSearch.trim().toLocaleLowerCase('tr');
    const label = (listeAdlari.get(obj.id) ?? obj.label ?? '').toLocaleLowerCase('tr');
    const details = getObjectDetails(obj).toLocaleLowerCase('tr');
    const type = `${obj.type} ${nesneTuruAdi(obj as MathObject & { pointIds?: string[] })}`.toLocaleLowerCase('tr');
    return label.includes(q) || details.includes(q) || type.includes(q);
  });

  // Tek sekme durağı: odaktaki satır, yoksa seçili nesnenin satırı, yoksa ilk satır
  const gezinmeId =
    (odakId && filteredObjects.some((o) => o.id === odakId) && odakId) ||
    (selectedObjectId && filteredObjects.some((o) => o.id === selectedObjectId) && selectedObjectId) ||
    filteredObjects[0]?.id;

  // Silme / düzenleme sonrası odak bir sonraki satıra (ya da düzenlenen satıra) döner
  useEffect(() => {
    const id = odaklanacakRef.current;
    if (!id) return;
    odaklanacakRef.current = null;
    const hedef = satirlar.current.get(id) ?? kokRef.current?.querySelector<HTMLElement>('[data-nesne-satiri]');
    hedef?.focus({ preventScroll: false });
  });

  // ------------------------------------------------------------------ düzenleyiciler

  /**
   * Notu / fonksiyonu / kaydırıcıyı kendi penceresinde açar. Tuval olayı işlemezse (tuval kapalı düzen) fonksiyon ve
   * kaydırıcı pencereleri doğrudan açılır; not için ayar penceresi açılır.
   */
  const duzenleyiciyiAc = (obj: MathObject) => {
    setSelectedObjectId(obj.id);
    const detail: { id: string; islendi?: boolean } = { id: obj.id };
    window.dispatchEvent(new CustomEvent('geoeba:nesneyi-duzenle', { detail }));
    if (detail.islendi) return;
    if (obj.type === 'function' && onOpenFunctionDialog) onOpenFunctionDialog(obj.id);
    else if (obj.type === 'slider') setSliderSettingsId(obj.id);
    else setAyarlarId(obj.id);
  };

  const ayarlariAc = (obj: MathObject) => {
    setSelectedObjectId(obj.id);
    setAyarlarId(obj.id);
  };

  const duzenlemeyiBitir = (id: string, odakGeriDonsun: boolean) => {
    setDuzenleme(null);
    setHata(null);
    if (odakGeriDonsun) odaklanacakRef.current = id;
  };

  const adDuzenlemeyiBaslat = (obj: MathObject) => {
    if (!adDuzenlenebilirMi(obj)) {
      duzenleyiciyiAc(obj);
      return;
    }
    setSelectedObjectId(obj.id);
    setOdakId(obj.id);
    setTaslak({ a: adTaslagi(kaynakNesneler.find((o) => o.id === obj.id) ?? obj), b: '' });
    setHata(null);
    setDuzenleme({ id: obj.id, tur: 'ad' });
  };

  /** Adı uygular. Enter'da hata satırda kalır; odak kaybında düzenleme kapanır, hata ipucu satırında söylenir. */
  const adiKaydet = (obj: MathObject, kaynak: 'enter' | 'blur') => {
    if (duzenlemeRef.current?.id !== obj.id || duzenlemeRef.current.tur !== 'ad') return;
    const sonuc = nesneyiYenidenAdlandir(kaynakNesneler, obj.id, taslak.a, { viewport, styleSettings });
    if (!sonuc.ok) {
      if (kaynak === 'blur') {
        duzenlemeyiBitir(obj.id, false);
        setHintMessage(`Ad değiştirilemedi: ${sonuc.message}`);
      } else setHata({ id: obj.id, metin: sonuc.message });
      return;
    }
    duzenlemeyiBitir(obj.id, kaynak === 'enter');
    if (sonuc.degisti) commit(sonuc.objects, sonuc.message.replace(/\.$/, '') || 'Nesne yeniden adlandırıldı');
  };

  /** Yerinde düzenlenebilen değer (fonksiyon ve not kendi penceresinde düzenlenir) */
  const degerBicimi = (obj: MathObject): DegerBicimi | null => {
    switch (obj.type) {
      case 'point':
        return serbestNoktaMi(obj as PointObject) ? { mod: 'ikili', aEtiket: 'x koordinatı', bEtiket: 'y koordinatı', ayirac: ';' } : null;
      case 'ellipse':
        return { mod: 'ikili', aEtiket: 'Yatay yarıçap (a)', bEtiket: 'Dikey yarıçap (b)', ayirac: '×' };
      case 'circle':
        return { mod: 'tekli', aEtiket: 'Yarıçap', birim: 'br' };
      case 'segment':
        return { mod: 'tekli', aEtiket: 'Uzunluk', birim: 'br' };
      case 'angle':
        return { mod: 'tekli', aEtiket: 'Açı', birim: '°' };
      case 'slider':
        return { mod: 'tekli', aEtiket: 'Değer', birim: '' };
      default:
        return null;
    }
  };

  /** Bir nesnenin çember/yay yarıçapı: merkez ile yarıçap noktası arasındaki uzaklık. */
  const cemberYaricapi = (circ: CircleObject): number => {
    if (typeof circ.fixedRadius === 'number') return circ.fixedRadius;
    const merkez = objects.find((o) => o.id === circ.centerPointId && o.type === 'point') as PointObject | undefined;
    const yari = objects.find((o) => o.id === circ.radiusPointId && o.type === 'point') as PointObject | undefined;
    if (!merkez || !yari) return 0;
    return Math.hypot(yari.x - merkez.x, yari.y - merkez.y);
  };

  const degerDuzenlemeyiBaslat = (obj: MathObject) => {
    if (!degerBicimi(obj)) return;
    setSelectedObjectId(obj.id);
    setOdakId(obj.id);
    setHata(null);
    if (obj.type === 'point') {
      const pt = obj as PointObject;
      setTaslak({ a: formatTurkishNumber(pt.x, 4), b: formatTurkishNumber(pt.y, 4) });
    } else if (obj.type === 'ellipse') {
      const e = obj as EllipseObject;
      setTaslak({ a: formatTurkishNumber(e.radiusX, 4), b: formatTurkishNumber(e.radiusY, 4) });
    } else if (obj.type === 'circle') {
      setTaslak({ a: formatTurkishNumber(cemberYaricapi(obj as CircleObject), 4), b: '' });
    } else if (obj.type === 'segment') {
      const seg = obj as SegmentObject;
      const p1 = objects.find((o) => o.id === seg.startPointId) as PointObject | undefined;
      const p2 = objects.find((o) => o.id === seg.endPointId) as PointObject | undefined;
      setTaslak({ a: formatTurkishNumber(p1 && p2 ? Math.hypot(p2.x - p1.x, p2.y - p1.y) : 0, 4), b: '' });
    } else if (obj.type === 'slider') {
      setTaslak({ a: formatTurkishNumber((obj as SliderObject).value, 4), b: '' });
    } else if (obj.type === 'angle') {
      const a = obj as AngleObject;
      const p1 = objects.find((o) => o.id === a.point1Id) as PointObject | undefined;
      const v = objects.find((o) => o.id === a.vertexPointId) as PointObject | undefined;
      const p3 = objects.find((o) => o.id === a.point3Id) as PointObject | undefined;
      const ic = p1 && v && p3 ? calculateAngleDegrees(p1, v, p3) : 0;
      setTaslak({ a: formatTurkishNumber(Math.round(a.reflex ? 360 - ic : ic), 4), b: '' });
    }
    setDuzenleme({ id: obj.id, tur: 'deger' });
  };

  /** Sahnedeki kaydırıcıların o anki değerleri: "a", "2*a" gibi girişler için kapsam. */
  const kaydiriciKapsami = (): Record<string, number> => {
    const kapsam: Record<string, number> = {};
    for (const o of objects) {
      if (o.type === 'slider') kapsam[(o as SliderObject).variableName] = (o as SliderObject).value;
    }
    return kapsam;
  };

  /**
   * Alana yazılanı sayıya çevirir. Düz sayı da olabilir ("3", "7,5"), kaydırıcı adı veya ifade de ("a", "2*a", "pi/2",
   * "sqrt(2)"). Hata varsa { hata } döner.
   */
  const sayiOku = (raw: string): { deger: number } | { hata: string } => {
    const kapsam = kaydiriciKapsami();
    const sonuc = evaluateNumericInput(raw, kapsam);
    if (!sonuc.ok) return { hata: sonuc.error };
    // Kaydırıcıya dayalı bir ifade yazıldıysa değerin ANLIK olduğunu söyle:
    // kaydırıcı sonradan oynatılınca bu değer kendiliğinden güncellenmez.
    const kullanilan = Object.keys(kapsam).filter((ad) =>
      new RegExp(`(^|[^a-zçğıöşü0-9])${ad}([^a-zçğıöşü0-9]|$)`, 'i').test(raw)
    );
    if (kullanilan.length > 0) {
      setHintMessage(
        `${raw.trim()} = ${formatTurkishNumber(sonuc.value)} olarak hesaplandı. ` +
          `Bu bir anlık değerdir: ${kullanilan.join(', ')} sürgüsünü oynatınca kendiliğinden güncellenmez.`
      );
    }
    return { deger: sonuc.value };
  };

  /** Yerinde yazılan değeri uygular; geçersizse hatayı döndürür (null: uygulandı). */
  const degeriUygula = (obj: MathObject): string | null => {
    const ilk = sayiOku(taslak.a);
    if ('hata' in ilk) return ilk.hata;
    const a = ilk.deger;
    if (obj.type === 'point' || obj.type === 'ellipse') {
      const ikinci = sayiOku(taslak.b);
      if ('hata' in ikinci) return ikinci.hata;
      const b = ikinci.deger;
      if (obj.type === 'point') {
        updateObject(obj.id, { x: a, y: b } as Partial<MathObject>);
        return null;
      }
      if (a <= 0 || b <= 0) return 'a ve b sıfırdan büyük olmalı.';
      updateObject(obj.id, { radiusX: a, radiusY: b } as Partial<MathObject>);
      return null;
    }
    if (obj.type === 'circle') {
      if (a <= 0) return 'Yarıçap sıfırdan büyük olmalı.';
      setCircleRadius(obj.id, a);
      return null;
    }
    if (obj.type === 'segment') {
      if (a <= 0) return 'Uzunluk sıfırdan büyük olmalı.';
      setSegmentLength(obj.id, a);
      return null;
    }
    if (obj.type === 'slider') {
      assignSliderValue((obj as SliderObject).variableName, a);
      return null;
    }
    if (obj.type === 'angle') {
      if (a <= 0 || a >= 360) return 'Açı 0 ile 360 arasında olmalı.';
      setAngleDegrees(obj.id, a);
      return null;
    }
    return null;
  };

  const degeriKaydet = (obj: MathObject, kaynak: 'enter' | 'blur') => {
    if (duzenlemeRef.current?.id !== obj.id || duzenlemeRef.current.tur !== 'deger') return;
    const hataMetni = degeriUygula(obj);
    if (!hataMetni) {
      duzenlemeyiBitir(obj.id, kaynak === 'enter');
      return;
    }
    if (kaynak === 'blur') {
      duzenlemeyiBitir(obj.id, false);
      setHintMessage(hataMetni);
    } else setHata({ id: obj.id, metin: hataMetni });
  };

  // ------------------------------------------------------------------ satır işlemleri

  const satiraGit = (id: string | undefined) => {
    if (!id) return;
    setOdakId(id);
    setSelectedObjectId(id);
    satirlar.current.get(id)?.focus();
  };

  const nesneyiSil = (obj: MathObject, sira: number) => {
    const sonraki = filteredObjects[sira + 1] ?? filteredObjects[sira - 1];
    if (selectedObjectId === obj.id) setSelectedObjectId(null);
    if (ayarlarId === obj.id) setAyarlarId(null);
    deleteObject(obj.id);
    if (sonraki) {
      setOdakId(sonraki.id);
      odaklanacakRef.current = sonraki.id;
    }
  };

  /** Satır odaktayken klavye: iç düğme ve kutuların kendi tuşları vardır (hedef satırın kendisi değilse dokunulmaz) */
  const satirTusu = (e: React.KeyboardEvent<HTMLDivElement>, obj: MathObject, sira: number) => {
    if (e.target !== e.currentTarget || e.altKey || e.ctrlKey || e.metaKey) return;
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        // preventDefault: tuval ok tuşlarıyla seçili nesneyi kaydırmasın (workspaceOwnsKeyboard)
        e.preventDefault();
        satiraGit(filteredObjects[sira + (e.key === 'ArrowDown' ? 1 : -1)]?.id);
        break;
      case 'Home':
        e.preventDefault();
        satiraGit(filteredObjects[0]?.id);
        break;
      case 'End':
        e.preventDefault();
        satiraGit(filteredObjects[filteredObjects.length - 1]?.id);
        break;
      case 'Enter':
        e.preventDefault();
        if (duzenleyiciVarMi(obj)) duzenleyiciyiAc(obj);
        else ayarlariAc(obj);
        break;
      case 'F2':
        e.preventDefault();
        adDuzenlemeyiBaslat(obj);
        break;
      case 'Delete':
      case 'Backspace':
        e.preventDefault();
        nesneyiSil(obj, sira);
        break;
      case ' ':
        e.preventDefault();
        setSelectedObjectId(obj.id);
        break;
    }
  };

  /** Yerinde düzenleme kutusunun ortak tuşları: Enter uygular (form), Esc vazgeçer */
  const kutuTusu = (e: React.KeyboardEvent<HTMLInputElement>, id: string) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    // Üst çubuk yaprağı da Esc ile kapanır (Toolbar); önce düzenleme biter
    e.stopPropagation();
    duzenlemeyiBitir(id, true);
  };

  const KUTU_SINIFI =
    'min-w-0 px-1.5 py-0.5 rounded-md bg-background border border-primary/50 text-[13px] text-foreground outline-none focus:ring-2 focus:ring-primary/30';
  const kaydetVazgec = (id: string) => (
    <>
      <button
        type="submit"
        tabIndex={-1}
        aria-label="Uygula"
        title="Uygula (Enter)"
        onMouseDown={(e) => e.preventDefault()}
        className="shrink-0 p-1 rounded-md bg-primary text-primary-foreground hover:opacity-90 cursor-pointer"
      >
        <Check className="w-3 h-3" aria-hidden="true" />
      </button>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Vazgeç"
        title="Vazgeç (Esc)"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => duzenlemeyiBitir(id, true)}
        className="shrink-0 p-1 rounded-md bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
      >
        <X className="w-3 h-3" aria-hidden="true" />
      </button>
    </>
  );

  return (
    <div ref={kokRef} data-nesneler-paneli className="flex-1 flex flex-col min-h-0 bg-card">
      {/* Başlık */}
      <div className="p-3.5 border-b border-border/80 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-sm font-bold text-foreground tracking-tight whitespace-nowrap">Sahne Nesneleri</h3>
          <span className="text-[11px] font-bold text-muted-foreground px-2 py-0.5 rounded-full bg-muted">{objects.length}</span>
        </div>
        {objects.length > 0 && (
          <button
            onClick={() => requestClearAll('2D')}
            className={`shrink-0 text-[11px] font-bold text-destructive hover:text-destructive flex items-center gap-1 hover:bg-destructive/10 px-2 py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${DOKUNMA_BASLIK_DUGMESI}`}
            title="Tüm Girişleri ve Şekilleri Sil"
            aria-label="Tümünü Sil"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {/* Dar ekranda (panel 256 px) yalnız simge: başlık iki satıra bölünmesin */}
            <span className="hidden sm:inline">Tümünü Sil</span>
          </button>
        )}
      </div>

      {/* Arama Kutusu */}
      <div className="p-3 border-b border-border/60 shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={objectSearch}
            onChange={(e) => setObjectSearch(e.target.value)}
            placeholder="Nesne ara (örn: A, doğru, çember)..."
            aria-label="Nesne ara"
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-muted/40 border border-border/80 text-foreground text-[13px] placeholder:text-muted-foreground focus:bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all"
          />
        </div>
      </div>

      {/* Nesne Listesi */}
      <div className="flex-1 overflow-y-auto p-3 scrollbar-thin">
        {objects.length === 0 ? (
          <div className="text-center py-12 px-4 text-muted-foreground text-[13px] space-y-3">
            <Box className="w-10 h-10 mx-auto text-muted-foreground/40" />
            <p className="font-medium">
              Sahnede henüz nesne yok.<br />Çizim araçlarını kullanarak şekiller ekleyin.
            </p>
            <button
              onClick={onAraclaraGit}
              className="px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-[13px] font-semibold hover:opacity-90 transition-all cursor-pointer inline-flex items-center gap-1.5"
            >
              <Shapes className="w-3.5 h-3.5" />
              <span>Araçlara Git</span>
            </button>
          </div>
        ) : filteredObjects.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground text-[13px] font-medium">
            Arama kriterine uygun nesne bulunamadı.
          </div>
        ) : (
          <ul aria-label="Sahne nesneleri" className="space-y-1.5">
            {filteredObjects.map((obj, sira) => {
              const isSelected = selectedObjectId === obj.id;
              const gezinme = gezinmeId === obj.id;
              const sekme = gezinme ? 0 : -1;
              const duzenleyici = duzenleyiciVarMi(obj);
              const bicim = degerBicimi(obj);
              const adDuzenleniyor = duzenleme?.id === obj.id && duzenleme.tur === 'ad';
              const degerDuzenleniyor = duzenleme?.id === obj.id && duzenleme.tur === 'deger' && !!bicim;
              const donusum = obj.type === 'point' ? donusumTuru(obj) : null;
              // Fonksiyon: "f(x) = 2x + 1" (ad + okunur ifade; ham 2*x, x^2 yazılmaz)
              const fnSatiri = obj.type === 'function' ? fonksiyonSatiri(obj as FunctionObject, surguDegerleri) : null;
              const gorunenAd = fnSatiri?.ad ?? listeAdlari.get(obj.id) ?? nesneGorunenAdi(obj);
              const tamAd = obj.type === 'function' || obj.type === 'text' ? nesneGorunenAdi(obj) : gorunenAd;
              const turAdi = nesneTuruAdi(obj as MathObject & { pointIds?: string[] });
              const kaydirici = obj.type === 'slider' ? (obj as SliderObject) : null;
              const satirHatasi = hata?.id === obj.id ? hata.metin : null;
              const gercekGorunur = (kaynakNesneler.find((k) => k.id === obj.id) ?? obj).visible !== false;

              return (
                <li key={obj.id}>
                  <div
                    ref={(el) => {
                      if (el) satirlar.current.set(obj.id, el);
                      else satirlar.current.delete(obj.id);
                    }}
                    data-nesne-satiri={obj.id}
                    data-nesne-turu={obj.type}
                    data-secili={isSelected ? '' : undefined}
                    tabIndex={sekme}
                    aria-label={`${turAdi}: ${tamAd}${isSelected ? ', seçili' : ''}`}
                    aria-keyshortcuts="Enter F2 Delete"
                    onFocus={() => setOdakId(obj.id)}
                    onClick={() => {
                      setSelectedObjectId(obj.id);
                      setOdakId(obj.id);
                    }}
                    onDoubleClick={(e) => {
                      // Ad ve değer kendi tıklamasını yönetir; boş alana / renge çift tıklama düzenler
                      if ((e.target as HTMLElement).closest('button, input, form, [data-tiklanir]')) return;
                      if (duzenleyici) duzenleyiciyiAc(obj);
                      else adDuzenlemeyiBaslat(obj);
                    }}
                    onKeyDown={(e) => satirTusu(e, obj, sira)}
                    className={`rounded-xl border px-1.5 py-1.5 transition-colors cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
                      isSelected
                        ? 'bg-primary/10 border-primary/40 shadow-xs ring-1 ring-primary/20'
                        : 'bg-muted/30 border-border/60 hover:bg-muted/60'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      {/* Görünürlük: gerçek bayrak çevrilir (ilkokul görünümü çember merkezini gizlese de düğme ölü kalmasın) */}
                      <button
                        type="button"
                        tabIndex={sekme}
                        onClick={(e) => {
                          e.stopPropagation();
                          updateObject(obj.id, { visible: !gercekGorunur });
                        }}
                        className="text-muted-foreground hover:text-foreground shrink-0 cursor-pointer p-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        title={obj.visible !== false ? 'Gizle' : 'Göster'}
                        aria-label={`${tamAd}: ${obj.visible !== false ? 'gizle' : 'göster'}`}
                      >
                        {obj.visible !== false ? (
                          <Eye className="w-3.5 h-3.5 text-primary" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-muted-foreground/60" />
                        )}
                      </button>

                      {/* Renk Noktası */}
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-full shrink-0 border border-foreground/15 shadow-xs"
                        style={{ backgroundColor: obj.color || NESNE_RENGI.mavi }}
                      />

                      {adDuzenleniyor ? (
                        /* Ad yerinde: Enter uygular, Esc vazgeçer, odak kaybı uygular */
                        <form
                          className="flex items-center gap-1 min-w-0 flex-1"
                          onSubmit={(e) => {
                            e.preventDefault();
                            adiKaydet(obj, 'enter');
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            autoFocus
                            type="text"
                            value={taslak.a}
                            spellCheck={false}
                            autoComplete="off"
                            aria-label={`${turAdi} adı`}
                            aria-invalid={satirHatasi ? true : undefined}
                            onFocus={(e) => e.currentTarget.select()}
                            onChange={(e) => {
                              setTaslak({ a: e.target.value, b: '' });
                              setHata(null);
                            }}
                            onKeyDown={(e) => kutuTusu(e, obj.id)}
                            onBlur={() => adiKaydet(obj, 'blur')}
                            className={`${KUTU_SINIFI} flex-1 font-bold`}
                          />
                          {kaydetVazgec(obj.id)}
                        </form>
                      ) : degerDuzenleniyor && bicim ? (
                        /* Değer yerinde: nokta (x; y), elips (a × b), yarıçap, uzunluk, açı, kaydırıcı değeri */
                        <form
                          className="flex items-center gap-1 min-w-0 flex-1"
                          onSubmit={(e) => {
                            e.preventDefault();
                            degeriKaydet(obj, 'enter');
                          }}
                          onBlur={(e) => {
                            // Kutular arasında geçiş (x → y) düzenlemeyi bitirmez
                            if (e.relatedTarget && e.currentTarget.contains(e.relatedTarget as Node)) return;
                            degeriKaydet(obj, 'blur');
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="shrink-0 font-bold text-[13px] text-foreground yazim-payi">
                            <MatematikMetni metin={kaydirici ? kaydirici.variableName || gorunenAd : gorunenAd} ayar={yazim} />
                          </span>
                          {bicim.mod === 'ikili' && obj.type === 'point' && <span className="text-[13px] text-muted-foreground">(</span>}
                          {kaydirici && <span className="text-[13px] text-muted-foreground">=</span>}
                          <input
                            autoFocus
                            type="text"
                            inputMode="decimal"
                            value={taslak.a}
                            aria-label={bicim.aEtiket}
                            aria-invalid={satirHatasi ? true : undefined}
                            onFocus={(e) => e.currentTarget.select()}
                            onChange={(e) => {
                              setTaslak({ ...taslak, a: e.target.value });
                              setHata(null);
                            }}
                            onKeyDown={(e) => kutuTusu(e, obj.id)}
                            className={`${KUTU_SINIFI} w-full font-mono`}
                          />
                          {bicim.mod === 'ikili' && (
                            <>
                              <span className="text-[13px] text-muted-foreground">{bicim.ayirac}</span>
                              <input
                                type="text"
                                inputMode="decimal"
                                value={taslak.b}
                                aria-label={bicim.bEtiket}
                                aria-invalid={satirHatasi ? true : undefined}
                                onFocus={(e) => e.currentTarget.select()}
                                onChange={(e) => {
                                  setTaslak({ ...taslak, b: e.target.value });
                                  setHata(null);
                                }}
                                onKeyDown={(e) => kutuTusu(e, obj.id)}
                                className={`${KUTU_SINIFI} w-full font-mono`}
                              />
                              {obj.type === 'point' && <span className="text-[13px] text-muted-foreground">)</span>}
                            </>
                          )}
                          {bicim.mod === 'tekli' && bicim.birim && <span className="text-[11px] text-muted-foreground">{bicim.birim}</span>}
                          {kaydetVazgec(obj.id)}
                        </form>
                      ) : (
                        <div className="flex items-center gap-1 min-w-0 flex-1 overflow-hidden">
                          {fnSatiri || obj.type === 'text' ? (
                            /* Fonksiyon ve not: ad ve formül / metin tek düğme; tıklayınca kendi penceresi açılır */
                            <button
                              type="button"
                              tabIndex={-1}
                              data-nesne-adi
                              title={`${tamAd} (düzenlemek için tıklayın)`}
                              onClick={() => duzenleyiciyiAc(obj)}
                              className="min-w-0 flex-1 truncate yazim-payi text-left text-[13px] text-foreground leading-[1.45] cursor-pointer rounded-md hover:underline decoration-dotted underline-offset-4"
                            >
                              {fnSatiri ? (
                                <>
                                  <MatematikMetni metin={fnSatiri.ad} ayar={yazim} className="font-bold" />
                                  {fnSatiri.ayirac ? ': ' : ' '}
                                  <MatematikMetni metin={fnSatiri.ozet} ayar={yazim} className="text-[12px] text-muted-foreground" />
                                </>
                              ) : (
                                <span className="font-semibold">{tamAd}</span>
                              )}
                            </button>
                          ) : (
                            <>
                              {/* Nesne Adı — alt indis ve üssü yazımla çizilir ("A_1" değil "A₁"). Uzun ad üç noktayla
                                  kısalır, tamamı ipucunda; sağdaki simgelerin alanı sabittir (alan uzmanı, 4. tur).
                                  Tıklayınca: kaydırıcıda ayar penceresi, ötekilerde ad yerinde değişir. */}
                              <button
                                type="button"
                                tabIndex={-1}
                                data-nesne-adi
                                title={duzenleyici ? `${tamAd} (ayarlar için tıklayın)` : `${tamAd} (adı değiştirmek için tıklayın)`}
                                onClick={() => (duzenleyici ? duzenleyiciyiAc(obj) : adDuzenlemeyiBaslat(obj))}
                                className="font-bold text-[13px] text-foreground min-w-0 max-w-[70%] shrink truncate yazim-payi text-left cursor-text rounded-md hover:underline decoration-dotted underline-offset-4"
                              >
                                <MatematikMetni metin={kaydirici ? kaydirici.variableName || gorunenAd : gorunenAd} ayar={yazim} />
                                {/* Dönüşüm görüntüsünün noktası: hangi dönüşüme ait olduğu yazılır (alan uzmanı, 4. tur) */}
                                {donusum && (
                                  <span data-donusum={donusum} className="font-semibold text-[11px] text-muted-foreground">
                                    {' '}({DONUSUM_ADLARI[donusum]})
                                  </span>
                                )}
                                {kaydirici ? '' : ':'}
                              </button>

                              {/* Konum / Boyut / Değer: yazılabilen değere tıklayınca yerinde kutu açılır */}
                              {kaydirici ? (
                                <span
                                  data-tiklanir
                                  title={`${kaydirici.variableName} = ${formatTurkishNumber(kaydirici.value)} (değiştirmek için tıklayın)`}
                                  onClick={() => degerDuzenlemeyiBaslat(obj)}
                                  className="min-w-0 flex-1 truncate text-[12px] text-muted-foreground hover:text-foreground cursor-text tabular-nums"
                                >
                                  = {formatTurkishNumber(kaydirici.value)}
                                  {sliderDisplay(objects, kaydirici, yazim).unit === '°' ? '°' : ''}
                                </span>
                              ) : (
                                <span
                                  data-tiklanir={bicim ? '' : undefined}
                                  title={bicim ? `${getObjectDetails(obj)} (değiştirmek için tıklayın)` : getObjectDetails(obj)}
                                  onClick={bicim ? () => degerDuzenlemeyiBaslat(obj) : undefined}
                                  className={`min-w-0 flex-1 text-[11px] text-muted-foreground truncate yazim-payi leading-[1.45] ${bicim ? 'hover:text-foreground cursor-text' : ''}`}
                                >
                                  {nesneOzetiYazimi(obj)}
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      )}

                      {/* Aksiyon Butonları: ayarlar (renk, çizgi, dolgu, ad …) ve silme */}
                      {!adDuzenleniyor && !degerDuzenleniyor && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            tabIndex={sekme}
                            onClick={(e) => {
                              e.stopPropagation();
                              ayarlariAc(obj);
                            }}
                            className={`${IKON_DUGMESI} hover:bg-background hover:text-primary`}
                            title="Ayarlar (renk, çizgi, görünüm)"
                            aria-label={`${tamAd}: ayarlar`}
                            aria-haspopup="dialog"
                          >
                            <Settings className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            tabIndex={sekme}
                            onClick={(e) => {
                              e.stopPropagation();
                              nesneyiSil(obj, sira);
                            }}
                            className={`${IKON_DUGMESI} hover:bg-destructive/10 hover:text-destructive`}
                            title="Nesneyi Sil"
                            aria-label={`${tamAd}: sil`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Kaydırıcı: satırın altında küçük sürgü; sürüklerken canlı, bırakınca tek geri alma adımı */}
                    {kaydirici && !degerDuzenleniyor && (
                      <input
                        type="range"
                        tabIndex={sekme}
                        min={kaydirici.min}
                        max={kaydirici.max}
                        step={kaydirici.step > 0 ? kaydirici.step : 'any'}
                        value={kaydirici.value}
                        aria-label={`${kaydirici.variableName} değeri`}
                        aria-valuetext={formatTurkishNumber(kaydirici.value)}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          let deger = Number(e.target.value);
                          try {
                            deger = snapSliderValue(deger, kaydirici.min, kaydirici.max, kaydirici.step);
                          } catch {
                            /* geçersiz aralıkta ham değer */
                          }
                          handleSliderChange(kaydirici.id, deger);
                        }}
                        onPointerUp={(e) => recordHistory(`${kaydirici.variableName} = ${formatTurkishNumber(Number(e.currentTarget.value))}`)}
                        onKeyUp={(e) => recordHistory(`${kaydirici.variableName} = ${formatTurkishNumber(Number(e.currentTarget.value))}`)}
                        className="mt-1 block w-full h-4 accent-primary cursor-pointer"
                      />
                    )}

                    {satirHatasi && (
                      <p role="alert" className="mt-1 px-1 text-[11px] leading-snug text-destructive">
                        {satirHatasi}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Dişliyle açılan ayar penceresi (pencere köküne taşınır) */}
      <NesneAyarlariModali
        nesneId={ayarlarId}
        kok={pencereKoku}
        onClose={() => {
          const id = ayarlarId;
          setAyarlarId(null);
          if (id) odaklanacakRef.current = id;
        }}
        onDuzenleyiciAc={(id) => {
          // Odak açılan pencerede kalsın (satıra dönmesin)
          odaklanacakRef.current = null;
          const hedef = objects.find((o) => o.id === id);
          if (hedef) duzenleyiciyiAc(hedef);
        }}
      />
    </div>
  );
}
