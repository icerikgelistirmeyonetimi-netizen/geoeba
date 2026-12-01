import { describe, expect, it } from 'vitest';
import type { CircleObject, MathObject, PointObject, PolygonObject, SliderObject, TextObject } from '@/types/math';
import { resolveCommandBindings } from '@/math/commandBindings';
import { validateProjectObjects } from '@/math/projectFile';
import { surguluDonusumGoruntusu } from '@/math/surguluDonusum';
import { handlers as polygonHandlers } from '../handlers/polygons';
import { handlers as transformHandlers } from '../handlers/transforms';
import { handlers as canliHandlers } from '../handlers/teoremler/canliIliskiler';
import { surguluSekil } from '../handlers/polygons/surgulu';
import { rankHandlers, runCommand } from '../engine';
import { CommandScene } from '../scene';
import { parseClause } from '../text';
import { byType, dist, point } from './helpers';

/*
 * Sürgülü geometri komutları (TEGM, Aralık 2026): kaydırıcı adıyla döndürme / homotete / öteleme, sürgülü üçgenler
 * (K-K-K, K-A-K, A-K-A, dik, eşkenar) ve özel dörtgenler, canlı bağıntı yazıları ve arayüz yardımcısı. Bütün komutlar
 * tüm motorla (HANDLERS) çalıştırılır.
 */

function ok(text: string, scene: MathObject[] = [], selection: string[] = []) {
  const r = runCommand(text, scene, selection);
  if (!r.ok) throw new Error(`“${text}” başarısız: ${r.message}`);
  expect(new Set(r.objects.map(o => o.id)).size).toBe(r.objects.length);
  expect(r.message).not.toMatch(/undefined|NaN/);
  return r;
}
function bad(text: string, scene: MathObject[] = []) {
  const r = runCommand(text, scene);
  if (r.ok) throw new Error(`“${text}” başarısız olmalıydı: ${r.message}`);
  return r.message;
}
const slider = (objects: MathObject[], name: string) => {
  const s = byType(objects, 'slider').find(x => x.variableName === name);
  if (!s) throw new Error(`${name} kaydırıcısı yok`);
  return s;
};
const set = (objects: MathObject[], name: string, value: number) =>
  resolveCommandBindings(objects.map(o => o.type === 'slider' && o.variableName === name ? { ...o, value } as SliderObject : o));
const liveText = (objects: MathObject[]) => byType(objects, 'text').filter(t => t.canliIliski).map(t => t.text);
const angleAt = (v: { x: number; y: number }, p: { x: number; y: number }, q: { x: number; y: number }) =>
  Math.abs(Math.atan2((p.x - v.x) * (q.y - v.y) - (p.y - v.y) * (q.x - v.x), (p.x - v.x) * (q.x - v.x) + (p.y - v.y) * (q.y - v.y))) * 180 / Math.PI;
const triangle = () => ok('A(0; 0), B(4; 0) ve C(0; 3) noktalarını oluştur, ABC üçgenini çiz').objects;
const quad = () => ok('A(0; 0), B(5; 0), C(6; 2) ve D(1; 2) noktalarını oluştur, ABCD dörtgenini çiz').objects;

// ------------------------------------------------------------------------------------------------ örnekler

describe('örnekler tüm motorla kendi işleyicisine gider', () => {
  const cases: [string, string, () => MathObject[]][] = [
    ...surguluSekil.examples.map(e => [surguluSekil.id, e, () => []] as [string, string, () => MathObject[]]),
    ...canliHandlers.flatMap(h => h.examples.map(e => [h.id, e, /ABCD/.test(e) ? quad : triangle] as [string, string, () => MathObject[]])),
    ...transformHandlers.flatMap(h => h.examples.filter(e => /α|θ|\(a; b\)|a birim|\bk oran|oranı m/.test(e)).map(e => [h.id, e, triangle] as [string, string, () => MathObject[]])),
  ];
  it('her işleyicide 6–20 örnek', () => {
    for (const h of [surguluSekil, ...canliHandlers]) {
      expect(h.examples.length).toBeGreaterThanOrEqual(6);
      expect(h.examples.length).toBeLessThanOrEqual(20);
    }
    expect(polygonHandlers).toContain(surguluSekil);
    expect(cases.filter(([id]) => id.startsWith('transforms.')).length).toBe(6);
  });
  it.each(cases)('%s: %s', (id, example, sahne) => {
    const objects = sahne();
    const s = new CommandScene(objects);
    const ranked = rankHandlers(parseClause(example, s.known()), s);
    expect(ranked[0]?.handler.id, ranked.slice(0, 3).map(r => `${r.handler.id}:${r.score}`).join(', ')).toBe(id);
    const r = ok(example, objects);
    expect(r.sceneChanged).toBe(true);
  });
});

// ------------------------------------------------------------------------------------------------ dönüşümler

describe('sürgülü döndürme', () => {
  it('α yoksa 0–360° açı kaydırıcısı oluşturur; görüntü α ile canlı döner', () => {
    const r = ok('ABC üçgenini A etrafında α kadar döndür', triangle());
    const a = slider(r.objects, 'α');
    expect(a).toMatchObject({ min: 0, max: 360, step: 1, value: 45, sliderType: 'angle', animMode: 'oscillating' });
    expect(r.message).toContain('α kadar');
    expect(r.message).toContain('α (0 ile 360 arası, adım 1, değer 45) kaydırıcısı oluşturuldu.');
    expect(point(r.objects, "B'").construction).toMatchObject({ kind: 'rotate', centerId: point(r.objects, 'A').id, sliderId: a.id, sliderVariableName: 'α' });
    const dik = set(r.objects, 'α', 90);
    expect(point(dik, "B'").x).toBeCloseTo(0, 9);
    expect(point(dik, "B'").y).toBeCloseTo(4, 9);
    expect(point(dik, "C'").x).toBeCloseTo(-3, 9);
  });

  it('var olan kaydırıcıyı kullanır; saat yönünde işaret -1 olur; konuşmadaki "alfa" α sayılır', () => {
    // Yunan harfli kaydırıcının değeri betik komutuyla verilir ("θ = 30" atama çözümleyicisinde Yunan harfi yok)
    const once = ok('DeğerAta[θ, 30]', ok('ABC üçgenini A etrafında θ kadar döndür', triangle()).objects).objects;
    expect(slider(once, 'θ').value).toBe(30);
    const r = ok("ABC'yi O merkezli saat yönünde θ derece döndür", once);
    expect(byType(r.objects, 'slider')).toHaveLength(1);
    expect(r.message).not.toContain('oluşturuldu');
    const B2 = byType(r.objects, 'point').find(p => p.construction?.kind === 'rotate' && p.construction.sliderSign === -1 && p.label.startsWith('B'))!;
    expect(B2.construction).toMatchObject({ kind: 'rotate', center: { x: 0, y: 0 }, sliderSign: -1 });
    expect(B2.x).toBeCloseTo(4 * Math.cos(-Math.PI / 6), 9);
    expect(B2.y).toBeCloseTo(4 * Math.sin(-Math.PI / 6), 9);
    const sesli = ok('ABC üçgenini A etrafında alfa kadar döndür', triangle());
    expect(slider(sesli.objects, 'α')).toBeDefined();
  });

  it('yerinde ve elipsle sürgülü döndürme açıklamayla reddedilir', () => {
    expect(bad('ABC üçgenini yerinde A etrafında α kadar döndür', triangle())).toContain('yerinde');
    const elips = ok('yarıçapları 4 ve 2 olan elips çiz').objects;
    expect(bad('elipsi merkezi etrafında α kadar döndür', elips)).toContain('kaydırıcıyla canlı döndürülemez');
  });
});

describe('sürgülü homotete', () => {
  it('k yoksa −3…3 adım 0,1 oluşturur; görüntü k ile canlı büyür, eksi k öbür yana geçer', () => {
    const r = ok('ABC üçgenini O merkezli k oranında büyüt', triangle());
    expect(slider(r.objects, 'k')).toMatchObject({ min: -3, max: 3, step: 0.1, value: 2 });
    expect(point(r.objects, "B'").x).toBeCloseTo(8, 9);
    const yarim = set(r.objects, 'k', 0.5);
    expect(point(yarim, "C'").y).toBeCloseTo(1.5, 9);
    const eksi = set(r.objects, 'k', -1);
    expect(point(eksi, "B'").x).toBeCloseTo(-4, 9);
    expect(r.message).toContain('Benzerlik oranı k kaydırıcısıdır');
  });

  it('küçült ile oluşan k 0,5 başlar; "benzerlik oranı m" biçimi de anlaşılır', () => {
    expect(slider(ok("ABC'yi A merkezli k oranında küçült", triangle()).objects, 'k').value).toBe(0.5);
    const r = ok("ABC'ye A merkezli benzerlik oranı m olan homotetiyi uygula", triangle());
    expect(point(r.objects, "B'").construction).toMatchObject({ kind: 'dilate', sliderId: slider(r.objects, 'm').id });
  });

  it('sabit yarıçaplı çemberin görüntüsü gizli yarıçap noktasıyla canlı büyür', () => {
    const cember = ok('A merkezli yarıçapı 2 olan çember çiz', ok('A(1; 1) noktası oluştur').objects).objects;
    const r = ok('çemberi O merkezli k oranında büyüt', cember);
    const goruntu = byType(r.objects, 'circle').find(c => c.radiusPointId) as CircleObject;
    expect(goruntu.fixedRadius).toBeUndefined();
    const yaricap = (objects: MathObject[]) => {
      const c = objects.find(o => o.id === goruntu.id) as CircleObject;
      return dist(objects.find(o => o.id === c.centerPointId) as PointObject, objects.find(o => o.id === c.radiusPointId) as PointObject);
    };
    expect(yaricap(r.objects)).toBeCloseTo(4, 9);
    expect(yaricap(set(r.objects, 'k', 1.5))).toBeCloseTo(3, 9);
    expect(yaricap(set(r.objects, 'k', -0.5))).toBeCloseTo(1, 9);
    expect(byType(r.objects, 'point').find(p => p.construction?.kind === 'polar')?.visible).toBe(false);
  });

  it('kaydırıcıyla birlikte sayı yazılırsa ne istendiği sorulur', () => {
    expect(bad("ABC'yi O merkezli k oranında 2 kat büyüt", triangle())).toContain('ayrıca sayı yazmayın');
  });
});

describe('sürgülü öteleme', () => {
  it('(a; b) vektörü: bileşen kaydırıcıları −10…10 oluşur, görüntü canlı kayar', () => {
    const r = ok("ABC'yi (a; b) vektörüyle ötele", triangle());
    expect(slider(r.objects, 'a')).toMatchObject({ min: -10, max: 10, step: 1, value: 3 });
    expect(slider(r.objects, 'b')).toMatchObject({ min: -10, max: 10, step: 1, value: 2 });
    expect(point(r.objects, "A'")).toMatchObject({ x: 3, y: 2 });
    const kaydi = set(set(r.objects, 'a', -1), 'b', 5);
    expect(point(kaydi, "B'").x).toBeCloseTo(3, 9);
    expect(point(kaydi, "B'").y).toBeCloseTo(5, 9);
    expect(r.message).toContain('(a; b) vektörüyle ötelendi (şu an (3; 2) vektörü)');
  });

  it('karışık bileşen, eksi işaret, yön sözcükleri ve doğrultu boyunca uzunluk', () => {
    const karisik = ok("ABC'yi (-a; 2) vektörüyle ötele", triangle());
    expect(point(karisik.objects, "A'").construction).toMatchObject({ kind: 'translate', vector: { x: -1, y: 2 }, xSliderId: slider(karisik.objects, 'a').id });
    expect(point(karisik.objects, "A'")).toMatchObject({ x: -3, y: 2 });
    const yon = ok('ABC üçgenini a birim sola b birim aşağı ötele', triangle());
    expect(point(yon.objects, "A'")).toMatchObject({ x: -3, y: -2 });
    const sayili = ok('ABC üçgenini 3 birim sağa b birim yukarı ötele', triangle());
    expect(point(sayili.objects, "A'").construction).toMatchObject({ vector: { x: 3, y: 1 } });
    expect(point(sayili.objects, "A'")).toMatchObject({ x: 3, y: 2 });
    const dogrultu = ok('ABC üçgenini AB yönünde t birim ötele', triangle());
    expect(slider(dogrultu.objects, 't')).toMatchObject({ min: 0, max: 10, value: 3 });
    expect(point(dogrultu.objects, "C'").x).toBeCloseTo(3, 9);
    expect(point(set(dogrultu.objects, 't', 6), "C'").x).toBeCloseTo(6, 9);
  });

  it('aynı doğrultuya iki kaydırıcı ve yerinde öteleme reddedilir; sayılı öteleme eskisi gibi', () => {
    expect(bad('ABC üçgenini a birim sağa b birim sola ötele', triangle())).toContain('Aynı doğrultuya');
    expect(bad("ABC'yi yerinde (a; b) vektörüyle ötele", triangle())).toContain('yerinde');
    const sabit = ok("ABC'yi (3; 2) vektörüyle ötele", triangle());
    expect(byType(sabit.objects, 'slider')).toHaveLength(0);
  });
});

// ------------------------------------------------------------------------------------------------ sürgülü üçgenler

describe('sürgülü üçgenler', () => {
  it('K-A-K: b, c ve α kaydırıcıları; açının köşesi ve kenarlar canlı; kosinüs yazısı', () => {
    const r = ok('kenarları b ve c, aradaki açısı α olan sürgülü üçgen çiz');
    const [A, B, C] = ['A', 'B', 'C'].map(l => point(r.objects, l));
    expect(dist(A, B)).toBeCloseTo(5, 9);
    expect(dist(A, C)).toBeCloseTo(4, 9);
    expect(angleAt(A, B, C)).toBeCloseTo(60, 9);
    expect(byType(r.objects, 'angle')).toHaveLength(3);
    expect(byType(r.objects, 'polygon')[0].edgeLabels).toEqual([0, 1, 2]);
    expect(liveText(r.objects)).toEqual(['Kosinüs teoremi: |BC|² = 21 = 5² + 4² − 2 · 5 · 4 · cos 60°']);
    const yeni = set(set(r.objects, 'α', 90), 'b', 3);
    const [A2, B2, C2] = ['A', 'B', 'C'].map(l => point(yeni, l));
    expect(angleAt(A2, B2, C2)).toBeCloseTo(90, 9);
    expect(dist(A2, C2)).toBeCloseTo(3, 9);
    expect(liveText(yeni)[0]).toBe('Kosinüs teoremi: |BC|² = 34 = 5² + 3² − 2 · 5 · 3 · cos 90°');
    expect(r.selectedIds).toContain(byType(r.objects, 'polygon')[0].id);
  });

  it('dik üçgen: dik açı C\'de kalır, Pisagor yazısı her değerde sağlanır', () => {
    const r = ok('sürgülü dik üçgen çiz');
    for (const [a, b] of [[3, 4], [5, 12], [2.5, 7.1]]) {
      const s = set(set(r.objects, 'a', a), 'b', b);
      const [A, B, C] = ['A', 'B', 'C'].map(l => point(s, l));
      expect(angleAt(C, A, B)).toBeCloseTo(90, 9);
      expect(dist(B, C)).toBeCloseTo(a, 9);
      expect(dist(A, C)).toBeCloseTo(b, 9);
      expect(liveText(s)[0]).toContain('bağıntı sağlanıyor, m(∠ACB) = 90°');
    }
  });

  it('K-K-K: eşitsizliği bozan değer reddedilmez, ileti ve canlı yazı nedenini söyler', () => {
    const r = ok('kenarları a, b ve c olan sürgülü üçgen çiz');
    expect(['a', 'b', 'c'].map(n => slider(r.objects, n).value)).toEqual([5, 4, 6]);
    const bozuk = ok('c = 11', r.objects);
    expect(bozuk.message).toContain('ABC üçgeni oluşmaz (üçgen eşitsizliği): |BC| + |CA| = 5 + 4 = 9 < 11 = |AB|');
    expect(point(bozuk.objects, 'C')).toEqual(point(r.objects, 'C'));
    expect(liveText(bozuk.objects)[0]).toContain('üçgen oluşmaz. Son geçerli üçgen gösteriliyor.');
    // Zaten bozukken başka bir komut aynı uyarıyı yinelemez
    expect(ok('A noktasını kırmızı yap', bozuk.objects).message).not.toContain('oluşmaz');
    const geri = ok('c = 7', bozuk.objects);
    expect(dist(point(geri.objects, 'A'), point(geri.objects, 'B'))).toBeCloseTo(7, 9);
    expect(liveText(geri.objects)[0]).toContain('üçgen oluşur');
  });

  it('A-K-A: açılar toplamı 180°\'ye ulaşınca son geçerli üçgen kalır', () => {
    const r = ok('açıları α ve β, aradaki kenarı c olan sürgülü üçgen çiz');
    const [A, B, C] = ['A', 'B', 'C'].map(l => point(r.objects, l));
    expect(angleAt(A, B, C)).toBeCloseTo(50, 9);
    expect(angleAt(B, A, C)).toBeCloseTo(60, 9);
    const bozuk = ok('DeğerAta[α, 130]', r.objects);
    expect(bozuk.message).toContain('ABC üçgeni oluşmaz: m(∠BAC) + m(∠ABC) = 130° + 60° = 190° > 180°');
    expect(point(bozuk.objects, 'C')).toEqual(C);
    expect(liveText(bozuk.objects)[0]).toContain('> 180°; üçgen oluşmaz');
  });

  it('eşkenar ve ikizkenar üçgen tek kaydırıcıyı paylaşır', () => {
    const e = ok('kaydırıcılı eşkenar üçgen oluştur');
    expect(byType(e.objects, 'slider')).toHaveLength(1);
    const s = set(e.objects, 'a', 3);
    const [A, B, C] = ['A', 'B', 'C'].map(l => point(s, l));
    for (const d of [dist(A, B), dist(B, C), dist(C, A)]) expect(d).toBeCloseTo(3, 9);
    const i = ok('sürgülü ikizkenar üçgen çiz');
    const [P, Q, R] = ['A', 'B', 'C'].map(l => point(i.objects, l));
    expect(dist(P, Q)).toBeCloseTo(dist(P, R), 9);
  });

  it('başlangıç değerleri, köşe adları, var olan ve dolu kaydırıcı adları', () => {
    expect(bad('kenarları 1, 2 ve 5 olan sürgülü üçgen çiz')).toContain('Başlangıç değerleriyle üçgen oluşmaz');
    const adli = ok('sürgülü DEF üçgeni çiz');
    expect(byType(adli.objects, 'polygon')[0].label).toBe('DEF');
    const once = ok('a = 2').objects;
    const r = ok('kenarları a ve b olan sürgülü dikdörtgen çiz', once);
    expect(slider(r.objects, 'a').value).toBe(2);
    expect(dist(point(r.objects, 'A'), point(r.objects, 'B'))).toBeCloseTo(2, 9);
    const ikinci = ok('sürgülü kare çiz', ok('sürgülü kare çiz').objects);
    expect(byType(ikinci.objects, 'slider').map(x => x.variableName)).toEqual(['a', 'b']);
    expect(bad('kenarları a, b, c ve d olan sürgülü dikdörtgen çiz')).toContain('fazladan');
    expect(bad('açısı α olan sürgülü dikdörtgen çiz')).toContain('açıları sabittir');
  });
});

// ------------------------------------------------------------------------------------------------ özel dörtgenler

describe('sürgülü özel dörtgenler', () => {
  const tur = (objects: MathObject[]) => liveText(objects)[0];

  it('paralelkenar: α = 90° dikdörtgen, a = b eşkenar dörtgen, ikisi birlikte kare', () => {
    const r = ok('sürgülü paralelkenar çiz');
    const [A, B, C, D] = ['A', 'B', 'C', 'D'].map(l => point(r.objects, l));
    expect(C.x).toBeCloseTo(B.x + D.x - A.x, 9);
    expect(C.y).toBeCloseTo(B.y + D.y - A.y, 9);
    expect(tur(r.objects)).toBe('ABCD şu an bir paralelkenar: |AB| = 5, |AD| = 3, m(∠DAB) = 60°.');
    expect(tur(set(r.objects, 'α', 90))).toBe('ABCD şu an bir dikdörtgen: |AB| = 5, |AD| = 3, m(∠DAB) = 90°.');
    expect(tur(set(r.objects, 'b', 5))).toBe('ABCD şu an bir eşkenar dörtgen: |AB| = |AD| = 5, m(∠DAB) = 60°.');
    expect(tur(set(set(r.objects, 'b', 5), 'α', 90))).toBe('ABCD şu an bir kare: |AB| = |AD| = 5, m(∠DAB) = 90°.');
    expect(r.message).toContain('α = 90° olunca dikdörtgene, a = b olunca eşkenar dörtgene');
  });

  it('eşkenar dörtgen α = 90° ile kare; dikdörtgen a = b ile kare; kare hep kare', () => {
    expect(tur(set(ok('sürgülü eşkenar dörtgen çiz').objects, 'α', 90))).toContain('bir kare');
    expect(tur(set(ok('sürgülü dikdörtgen çiz').objects, 'b', 5))).toContain('bir kare');
    const kare = ok('sürgülü kare çiz');
    expect(tur(set(kare.objects, 'a', 7))).toBe('ABCD şu an bir kare: |AB| = |AD| = 7, m(∠DAB) = 90°.');
    expect(byType(kare.objects, 'polygon')[0]).toMatchObject({ edgeLabels: [0, 1, 2, 3], showArea: false });
  });

  it('başlangıç değerleri sayılarla verilebilir', () => {
    const r = ok('kenarları 5 ve 3, açısı 60 derece olan kaydırıcılı paralelkenar çiz');
    expect([slider(r.objects, 'a').value, slider(r.objects, 'b').value, slider(r.objects, 'α').value]).toEqual([5, 3, 60]);
    expect(bad('kenarları 5 ve 3, açısı 200 derece olan sürgülü paralelkenar çiz')).toContain('0° ile 180°');
  });

  it('kayıtlı dosya aynı şekli kurar', () => {
    const r = ok('sürgülü paralelkenar çiz');
    const okunan = resolveCommandBindings(validateProjectObjects(JSON.parse(JSON.stringify(set(r.objects, 'α', 75)))));
    const once = set(r.objects, 'α', 75);
    for (const l of ['A', 'B', 'C', 'D']) expect(point(okunan, l)).toEqual(point(once, l));
    expect(liveText(okunan)).toEqual(liveText(once));
  });
});

// ------------------------------------------------------------------------------------------------ canlı bağıntı ve eski komut

describe('canlı bağıntı yazıları', () => {
  it('Pisagor yazısı köşe taşınınca güncellenir; ikinci istek kopya eklemez', () => {
    const r = ok('ABC üçgeninde Pisagor bağıntısını canlı göster', triangle());
    expect(liveText(r.objects)).toEqual(['Pisagor: |CA|² + |AB|² = 9 + 16 = 25 = |BC|²; bağıntı sağlanıyor, m(∠BAC) = 90°.']);
    const tasindi = resolveCommandBindings(r.objects.map(o => o.type === 'point' && o.label === 'C' ? { ...o, x: 1 } as PointObject : o));
    expect(liveText(tasindi)[0]).toContain('dar açılı');
    expect(byType(ok('Pisagor bağıntısını canlı göster', r.objects).objects, 'text')).toHaveLength(1);
  });

  it('kosinüs teoreminde istenen köşe başa alınır; dörtgen türü yazısı', () => {
    const r = ok('B köşesi için kosinüs teoremini sürekli göster', triangle());
    const yazi = byType(r.objects, 'text')[0] as TextObject;
    expect(yazi.canliIliski?.pointIds).toEqual(['B', 'C', 'A'].map(l => point(r.objects, l).id));
    expect(yazi.text).toMatch(/^Kosinüs teoremi: \|CA\|² = 9 = /);
    expect(liveText(ok('ABCD dörtgeninin türünü canlı göster', quad()).objects)).toEqual(['ABCD şu an bir paralelkenar: |AB| = 5, |AD| = 2,24, m(∠DAB) = 63,4°.']);
  });

  it('"canlı" sözcüğü olmadan tek seferlik bağıntı işleyicisi çalışır', () => {
    const s = new CommandScene(triangle());
    expect(rankHandlers(parseClause('kosinüs teoremini göster', s.known()), s)[0].handler.id).toBe('teoremler.kosinusTeoremi');
  });

  it('"üçgenin kenarlarını kaydırıcıya bağla" canlı eşitsizlik yazısı ekler; bağ kaldırılınca yazı köşelerden ölçer', () => {
    const r = ok('üçgenin kenarlarını kaydırıcıya bağla', ok('kenarları 3, 4 ve 5 olan üçgen çiz').objects);
    const yazi = byType(r.objects, 'text').find(t => t.canliIliski)!;
    expect(yazi.canliIliski?.sliderIds).toHaveLength(3);
    expect(r.message).toContain('altındaki yazı nedenini söyler');
    const bozuk = ok('ab = 10', r.objects);
    expect(bozuk.message).toContain('üçgeni oluşmaz');
    const coz = ok('üçgenin kaydırıcı bağını kaldır', bozuk.objects);
    expect(byType(coz.objects, 'text').find(t => t.id === yazi.id)?.canliIliski?.sliderIds).toBeUndefined();
    expect(byType(coz.objects, 'text').find(t => t.id === yazi.id)?.text).toContain('üçgen oluşur');
  });
});

// ------------------------------------------------------------------------------------------------ arayüz yardımcısı

describe('surguluDonusumGoruntusu (arayüz yardımcısı)', () => {
  const ucgenIds = (objects: MathObject[]) => [byType(objects, 'polygon')[0].id];

  it('döndürme: var olan ya da adıyla istenen kaydırıcı; girdi değişmez', () => {
    const objects = triangle();
    const once = JSON.stringify(objects);
    const A = point(objects, 'A');
    const r = surguluDonusumGoruntusu(objects, ucgenIds(objects), { tur: 'dondur', merkezId: A.id, aci: { ad: 'θ' } });
    expect(JSON.stringify(objects)).toBe(once);
    expect(r.olusturulanSurguIds).toHaveLength(1);
    expect(r.surguIds).toEqual(r.olusturulanSurguIds);
    expect(slider(r.nesneler, 'θ')).toMatchObject({ min: 0, max: 360, value: 45, sliderType: 'angle' });
    const goruntu = r.nesneler.find(o => o.id === r.goruntuIds[0]) as PolygonObject;
    expect(goruntu.pointIds).toHaveLength(3);
    expect(r.ileti).toContain('A noktası etrafında saat yönünün tersine θ kadar döndürüldü');
    const ikinci = surguluDonusumGoruntusu(r.nesneler, ucgenIds(objects), { tur: 'dondur', merkezId: A.id, aci: { sliderId: r.surguIds[0] }, yon: -1 });
    expect(ikinci.olusturulanSurguIds).toEqual([]);
    const B2 = ikinci.nesneler.find(o => o.id === (ikinci.nesneler.find(x => x.id === ikinci.goruntuIds[0]) as PolygonObject).pointIds[1]) as PointObject;
    expect(B2.construction).toMatchObject({ kind: 'rotate', sliderSign: -1 });
  });

  it('homotete, bileşenli öteleme ve doğrultu boyunca öteleme', () => {
    const objects = triangle();
    const buyut = surguluDonusumGoruntusu(objects, ucgenIds(objects), { tur: 'buyut', oran: { ad: 'k', value: 3 } });
    expect(slider(buyut.nesneler, 'k').value).toBe(3);
    const goruntu = buyut.nesneler.find(o => o.id === buyut.goruntuIds[0]) as PolygonObject;
    expect((buyut.nesneler.find(o => o.id === goruntu.pointIds[1]) as PointObject).x).toBeCloseTo(12, 9);
    const otele = surguluDonusumGoruntusu(objects, ucgenIds(objects), { tur: 'otele', x: { ad: 'u' }, y: -1 });
    const A2 = otele.nesneler.find(o => o.id === (otele.nesneler.find(x => x.id === otele.goruntuIds[0]) as PolygonObject).pointIds[0]) as PointObject;
    expect(A2).toMatchObject({ x: 3, y: -1 });
    const [A, B] = ['A', 'B'].map(l => point(objects, l).id);
    const boyunca = surguluDonusumGoruntusu(objects, ucgenIds(objects), { tur: 'oteleDogrultu', vektorNoktalari: [A, B], uzunluk: { ad: 's', value: 2 } });
    expect(boyunca.ileti).toContain('AB doğrultusunda s birim ötelendi');
  });

  it('geçersiz istekler Türkçe açıklamayla reddedilir', () => {
    const objects = triangle();
    expect(() => surguluDonusumGoruntusu(objects, [], { tur: 'buyut', oran: { ad: 'k' } })).toThrow('şekli seçin');
    expect(() => surguluDonusumGoruntusu(objects, ucgenIds(objects), { tur: 'otele', x: 1, y: 2 })).toThrow('en az bir bileşeni');
    expect(() => surguluDonusumGoruntusu(objects, ucgenIds(objects), { tur: 'dondur', aci: { sliderId: 'yok' } })).toThrow('kaydırıcısı bulunamadı');
    expect(() => surguluDonusumGoruntusu(objects, ucgenIds(objects), { tur: 'dondur', aci: { ad: 'x' } })).toThrow('kaydırıcı adı olamaz');
  });
});
