/**
 * A4'E SIĞDIR (kullanıcı, 2026-12-01: "A4 görünüm aktifken tüm şekiller seçilip sağ klik yapılırsa A4 sığdır seçeneği
 * aktif olsun ve otomatik 1 sütun veya 2 sütun olacak şekilde sığdırılsın").
 *
 * Seçili nesneler birbirine bağlı ŞEKİLLERE ayrılır (ortak noktası olanlar tek şekildir: üçgen köşeleriyle, çember
 * merkeziyle, inşa noktaları kaynaklarıyla). Şekiller çalışma kâğıdı gibi dizilir: hepsi yarım sütuna sığıyorsa iki
 * sütun, sığmıyorsa tek sütun; sayfa dolunca alttaki sayfaya geçilir (a4Sayfa.ts sayfa ızgarası). Şekiller yalnız
 * ÖTELENİR (boyutları ve biçimleri değişmez); en büyük şekil sütuna ya da sayfaya sığmıyorsa sayfanın ölçeği
 * büyütülür (sayfa daha çok birim alır), şekil küçültülmez. Fonksiyon grafikleri sonsuz olduğundan taşınmaz.
 */
import type { MathObject, Point2D } from '@/types/math';
import { nesneKutusu, type DunyaKutusu } from '@/math/commands/viewActions';
import { A4_KENAR_MM, A4_MM, a4Yuksekligi, komsuSayfa, type A4Sayfa } from './a4Sayfa';

/** Taşınamayan türler: sonsuz ya da tuvale değil panele bağlı */
const TASINMAZ = new Set<MathObject['type']>(['function', 'curve', 'inequality', 'measurement', 'checkbox', 'button', 'inputBox'] as MathObject['type'][]);

export interface A4Yerlesimi {
  /** Her nesnenin ötelemesi (dünya birimi) */
  oteleme: Map<string, Point2D>;
  /** Ölçeği büyütülmüş olabilen ana sayfa */
  sayfa: A4Sayfa;
  sutun: 1 | 2;
  /** Kullanılan sayfa sayısı (ana sayfadan aşağı) */
  sayfaSayisi: number;
  /** Dizilen şekil sayısı */
  sekilSayisi: number;
}

/** Nesnenin içinde geçen başka nesne kimlikleri (noktalar, kaynaklar, köşeler …): bağ grafiği için */
function baglar(o: MathObject, kimlikler: ReadonlySet<string>): string[] {
  const bulunan: string[] = [];
  const gez = (deger: unknown, derinlik: number) => {
    if (derinlik > 3 || deger === null || deger === undefined) return;
    if (typeof deger === 'string') {
      if (deger !== o.id && kimlikler.has(deger)) bulunan.push(deger);
    } else if (Array.isArray(deger)) {
      for (const d of deger) gez(d, derinlik + 1);
    } else if (typeof deger === 'object') {
      for (const [anahtar, d] of Object.entries(deger as Record<string, unknown>)) if (anahtar !== 'id') gez(d, derinlik + 1);
    }
  };
  gez(o, 0);
  return bulunan;
}

/** Seçimden şekiller: her biri birbirine bağlı nesne kimlikleri (seçilenlerin noktaları da şekle katılır) */
export function sekillereAyir(objects: readonly MathObject[], seciliIds: readonly string[]): string[][] {
  const byId = new Map(objects.map((o) => [o.id, o]));
  const kimlikler = new Set(byId.keys());
  const ebeveyn = new Map<string, string>();
  const bul = (x: string): string => {
    let k = x;
    while (ebeveyn.get(k) !== k) k = ebeveyn.get(k)!;
    ebeveyn.set(x, k);
    return k;
  };
  const birlestir = (a: string, b: string) => { const ka = bul(a), kb = bul(b); if (ka !== kb) ebeveyn.set(ka, kb); };
  const kume = new Set<string>();
  const ekle = (id: string) => {
    if (kume.has(id)) return;
    const o = byId.get(id);
    if (!o || TASINMAZ.has(o.type)) return;
    kume.add(id);
    ebeveyn.set(id, id);
    // Seçilen şeklin noktaları (ve noktaların inşa kaynakları) şekle katılır
    for (const b of baglar(o, kimlikler)) {
      const hedef = byId.get(b);
      if (!hedef || TASINMAZ.has(hedef.type)) continue;
      if (hedef.type === 'point' || kume.has(b) || seciliIds.includes(b)) {
        ekle(b);
        birlestir(id, b);
      }
    }
  };
  for (const id of seciliIds) ekle(id);
  // Seçimde olup bir şekle bağlı olanlar (ör. noktanın üzerindeki açı ölçüsü) birleşir
  for (const id of kume) for (const b of baglar(byId.get(id)!, kimlikler)) if (kume.has(b)) birlestir(id, b);
  const gruplar = new Map<string, string[]>();
  for (const id of kume) {
    const k = bul(id);
    if (!gruplar.has(k)) gruplar.set(k, []);
    gruplar.get(k)!.push(id);
  }
  return [...gruplar.values()];
}

/** Şeklin dünya kutusu (nesneKutusu + elips, yay ve dilim uçları) */
function sekilKutusu(objects: readonly MathObject[], ids: readonly string[]): DunyaKutusu | null {
  const kutu = nesneKutusu(objects, new Set(ids));
  const byId = new Map(objects.map((o) => [o.id, o]));
  let k = kutu ? { ...kutu } : null;
  const genislet = (x: number, y: number, pay = 0) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    k = k
      ? { minX: Math.min(k.minX, x - pay), minY: Math.min(k.minY, y - pay), maxX: Math.max(k.maxX, x + pay), maxY: Math.max(k.maxY, y + pay) }
      : { minX: x - pay, minY: y - pay, maxX: x + pay, maxY: y + pay };
  };
  for (const id of ids) {
    const o = byId.get(id);
    if (!o) continue;
    if (o.type === 'ellipse') {
      const m = byId.get(o.centerPointId);
      if (m && m.type === 'point') genislet(m.x, m.y, Math.max(Math.abs(o.radiusX), Math.abs(o.radiusY)));
    } else if (o.type === 'slider' && o.x !== undefined && o.y !== undefined) {
      genislet(o.x, o.y);
      genislet(o.x + (o.length ?? 4), o.y);
    }
  }
  return k;
}

/**
 * Yerleşimi hesaplar. Sıra: şekiller şimdiki yerlerine göre yukarıdan aşağı, soldan sağa okunur. İki sütunda satır
 * satır: sol sütun, sağ sütun, alt satır. Her şekil sütununun ortasına, satırın üstüne hizalanır. `pay` şeklin
 * çevresinde ad ve ölçü yazılarına bırakılan boşluktur (sayfa genişliğinin oranı).
 */
export function a4Yerlesimi(objects: readonly MathObject[], seciliIds: readonly string[], ana: A4Sayfa, pay = 0.035): A4Yerlesimi | null {
  const sekiller = sekillereAyir(objects, seciliIds)
    .map((ids) => ({ ids, kutu: sekilKutusu(objects, ids) }))
    .filter((s): s is { ids: string[]; kutu: DunyaKutusu } => !!s.kutu);
  if (!sekiller.length) return null;
  sekiller.sort((a, b) => b.kutu.maxY - a.kutu.maxY || a.kutu.minX - b.kutu.minX);

  // Sayfa ölçeği: en büyük şekil (payıyla) tek sütuna ve sayfa boyuna sığmalı
  const yerlesim = (sayfa: A4Sayfa) => {
    const kenar = (sayfa.genislik * A4_KENAR_MM) / (sayfa.yon === 'dikey' ? A4_MM.kisa : A4_MM.uzun);
    const p = sayfa.genislik * pay;
    return { kenar, p, en: sayfa.genislik - 2 * kenar, boy: a4Yuksekligi(sayfa) - 2 * kenar };
  };
  let sayfa = ana;
  {
    const { p, en, boy } = yerlesim(sayfa);
    const enBuyuk = Math.max(...sekiller.map((s) => Math.max((s.kutu.maxX - s.kutu.minX + 2 * p) / en, (s.kutu.maxY - s.kutu.minY + 2 * p) / boy)));
    if (enBuyuk > 1) {
      // Sol üst köşe yerinde kalır, sayfa daha çok birim alır
      sayfa = { ...sayfa, genislik: sayfa.genislik * enBuyuk * 1.001 };
    }
  }
  const { kenar, p, en, boy } = yerlesim(sayfa);
  const ara = p; // sütunlar ve satırlar arası
  const sutunEni = (en - ara) / 2;
  const sutun: 1 | 2 = sekiller.length > 1 && sekiller.every((s) => s.kutu.maxX - s.kutu.minX + 2 * p <= sutunEni) ? 2 : 1;
  const hucreEni = sutun === 2 ? sutunEni : en;

  const oteleme = new Map<string, Point2D>();
  let sayfaNo = 0;
  let ust = 0; // sayfanın içerik alanının üstünden aşağı (birim)
  for (let i = 0; i < sekiller.length; i += sutun) {
    const satir = sekiller.slice(i, i + sutun);
    const satirBoyu = Math.max(...satir.map((s) => s.kutu.maxY - s.kutu.minY + 2 * p));
    if (ust > 0 && ust + satirBoyu > boy + 1e-9) {
      sayfaNo++;
      ust = 0;
    }
    const s0 = komsuSayfa(sayfa, 0, sayfaNo);
    satir.forEach((s, j) => {
      const genislik = s.kutu.maxX - s.kutu.minX;
      const hucreSol = s0.x + kenar + j * (hucreEni + ara);
      const hedefMinX = hucreSol + (hucreEni - genislik) / 2;
      const hedefMaxY = s0.y - kenar - ust - p;
      const d = { x: hedefMinX - s.kutu.minX, y: hedefMaxY - s.kutu.maxY };
      for (const id of s.ids) oteleme.set(id, d);
    });
    ust += satirBoyu + ara;
  }
  return { oteleme, sayfa, sutun, sayfaSayisi: sayfaNo + 1, sekilSayisi: sekiller.length };
}

/** Ötelemeleri nesnelere uygular (yeni dizi; dokunulmayanlar aynı nesne kalır) */
export function otelemeleriUygula(objects: readonly MathObject[], oteleme: ReadonlyMap<string, Point2D>): MathObject[] {
  return objects.map((o) => {
    const d = oteleme.get(o.id);
    if (!d || (Math.abs(d.x) < 1e-12 && Math.abs(d.y) < 1e-12)) return o;
    switch (o.type) {
      case 'point':
      case 'text':
      case 'image':
      case 'fraction':
        return { ...o, x: o.x + d.x, y: o.y + d.y } as MathObject;
      case 'slider':
        return o.x !== undefined && o.y !== undefined ? ({ ...o, x: o.x + d.x, y: o.y + d.y } as MathObject) : o;
      case 'pen':
        return { ...o, points: o.points.map((q) => ({ ...q, x: q.x + d.x, y: q.y + d.y })) } as MathObject;
      default:
        return o;
    }
  });
}
