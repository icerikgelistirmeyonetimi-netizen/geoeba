// Noktalara uydurulmuş polinomun CANLI bağı.
//
// "Noktalara polinom uydur…" (sağ tık) ve "… noktalarına polinom uydur" (yazılı / sesli komut) fonksiyonu yalnızca
// ifade metniyle saklıyordu: noktalar taşınınca eğri yerinde kalıyordu (TEGM geri bildirimi, Kasım 2026: "polinom
// çizildikten sonra nokta oynatıldığında fonksiyon güncellenmiyor"). Fonksiyon artık hangi noktalardan, kaçıncı
// dereceden uydurulduğunu `uydurma` alanında taşır; bu modül nesne listesi her değiştiğinde ifadeyi yeniden hesaplar.
//
// Saf işlevdir: React'e ve duruma bağlı değildir. WorkspaceContext.resolveUpdater ve CommandScene.resolve çağırır.

import type { FunctionObject, MathObject, PointObject } from '@/types/math';
import { relabelFunction } from './functionNames';
import { fitPolynomial, polynomialToExpression } from './regression';

export type UydurmaBagi = NonNullable<FunctionObject['uydurma']>;

/** Yeni uydurulan fonksiyonun bağı (oluşturma yolları bunu kullanır: bağlam menüsü, yazılı komut). */
export function uydurmaBagi(pointIds: readonly string[], derece: number, ifade: string): UydurmaBagi {
  return { pointIds: [...pointIds], derece, ifade };
}

function bagsiz(fn: FunctionObject): FunctionObject {
  const { uydurma: _uydurma, ...serbest } = fn;
  return serbest;
}

const ayniKimlikler = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((id, i) => id === b[i]);

function yenile(fn: FunctionObject, noktalar: ReadonlyMap<string, PointObject>, objects: readonly MathObject[]): FunctionObject {
  const bag = fn.uydurma!;
  // Formül elle değiştirilmiş (Fonksiyonu Düzenle, cebir satırı, "f(x) = …" komutu, girdi kutusu): artık kullanıcının
  // yazdığı fonksiyondur, noktalar onu ezmez.
  if (fn.expression !== bag.ifade) return bagsiz(fn);

  // Silinen noktalar bağdan düşer; kalanlar dereceye yetiyorsa uydurma onlarla sürer.
  const kalan = bag.pointIds.filter((id, i) => noktalar.has(id) && bag.pointIds.indexOf(id) === i);
  if (kalan.length < bag.derece + 1) return bagsiz(fn);

  const katsayilar = fitPolynomial(kalan.map((id) => { const p = noktalar.get(id)!; return { x: p.x, y: p.y }; }), bag.derece);
  // Uydurulamıyor (ör. sürüklerken iki nokta aynı x'e geldi): son ifade korunur, noktalar ayrılınca kaldığı yerden sürer.
  if (!katsayilar) return ayniKimlikler(kalan, bag.pointIds) ? fn : { ...fn, uydurma: { ...bag, pointIds: kalan } };

  const ifade = polynomialToExpression(katsayilar);
  if (ifade === fn.expression) return ayniKimlikler(kalan, bag.pointIds) ? fn : { ...fn, uydurma: { ...bag, pointIds: kalan } };
  return { ...fn, expression: ifade, label: relabelFunction(fn, ifade, objects), uydurma: { pointIds: kalan, derece: bag.derece, ifade } };
}

/**
 * Noktalara uydurulmuş fonksiyonları noktaların ŞİMDİKİ konumuna göre yeniden hesaplar. Hiçbir şey değişmediyse AYNI
 * diziyi döndürür (çağıranlar başvuru eşitliğiyle "değişiklik yok" der). Adı korunur: "f(x) = …" yine f'dir.
 */
export function uydurmalariGuncelle(objects: MathObject[]): MathObject[] {
  if (!objects.some((o) => o.type === 'function' && o.uydurma)) return objects;
  const noktalar = new Map<string, PointObject>();
  for (const o of objects) if (o.type === 'point') noktalar.set(o.id, o);
  let degisti = false;
  const sonuc = objects.map((o) => {
    if (o.type !== 'function' || !o.uydurma) return o;
    const yeni = yenile(o, noktalar, objects);
    if (yeni !== o) degisti = true;
    return yeni;
  });
  return degisti ? sonuc : objects;
}

/** Fonksiyon noktalara bağlı mı (ifadesi noktalarla birlikte değişiyor mu)? */
export function noktalaraBagliMi(o: MathObject): o is FunctionObject & { uydurma: UydurmaBagi } {
  return o.type === 'function' && !!o.uydurma && o.uydurma.ifade === o.expression;
}

/** Bağı çözer: fonksiyon son ifadesiyle kalır, noktalar taşınınca artık değişmez ("Noktalardan ayır"). */
export function uydurmayiCoz(objects: MathObject[], functionId: string): MathObject[] {
  return objects.map((o) => (o.id === functionId && o.type === 'function' && o.uydurma ? bagsiz(o) : o));
}
