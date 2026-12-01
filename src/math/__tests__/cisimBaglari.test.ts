import { describe, expect, it } from 'vitest';
import type { MathObject, SliderObject } from '@/types/math';
import type { Solid3DObject } from '@/types/workspace3d';
import {
  cisimdenSurguye,
  cisimleriSurgudenAl,
  cisimleriTuret,
  cisimOzellikleri,
  cisimSurgusu,
  cisimSurgusuOlustur,
  CISIM_OZELLIKLERI,
} from '../cisimBaglari';
import { sliderBaginiAskiyaAl, sliderBaginiSurdur, detachSliderBindings } from '../sliderBindings';
import { sliderDisplay } from '../sliderDisplay';
import { donelCisimOlustur } from '../donelCisim';

/*
 * 3B cismin özelliğini kaydırıcıya bağlama (cisimBaglari.ts): açınım (0 … 1, adım 0,01, ad t) ve dönel cismin
 * döndürme açısı (0° … 360°, adım 1°, ad θ). Kaydırıcı tek doğru kaynaktır; 3B'de değişen özellik kaydırıcıya döner.
 */

const kup: Solid3DObject = {
  id: 'kup-1', type: 'cube', name: 'Küp 1', position: { x: 0, y: 0, z: 0 }, dimensions: { width: 3, height: 3, depth: 3, radius: 1.5 },
  rotation: { x: 0, y: 0, z: 0 }, color: '#3b82f6', opacity: 0.85, showWireframe: true, showVertices: true, showFaces: true,
  unfoldProgress: 0.25, selectedFaceIndex: null,
};
const donel = donelCisimOlustur({
  id: 'donel-1', name: 'Dönel Cisim 1', color: '#10b981',
  tanim: { kaynak: 'cokgen', profil: [{ x: 0, y: 0 }, { x: 3, y: 0 }, { x: 0, y: 2 }], eksen: 'x', aci: 90 },
});
const yer = { x: -8, y: 6, length: 4 };

const surguDegeri = (objects: MathObject[], id: string, value: number) =>
  objects.map((o) => (o.id === id && o.type === 'slider' ? { ...o, value } : o)) as MathObject[];

describe('bağlanabilen özellikler', () => {
  it('açınım hazır cisimlerde (küre hariç), döndürme açısı yalnız dönel cisimde', () => {
    expect(cisimOzellikleri(kup, { donme: false }).map((o) => o.oz)).toEqual(['kenar', 'acinim']);
    expect(cisimOzellikleri({ ...kup, type: 'sphere' }, { donme: true }).map((o) => o.oz)).toEqual(['yaricap']);
    expect(cisimOzellikleri(donel, { donme: true })).toEqual([{ oz: 'donelAci', ad: 'Döndürme açısı (°)' }]);
    expect(CISIM_OZELLIKLERI).toContain('donelAci');
  });
});

describe('sürgü kurulumu', () => {
  it('açınım sürgüsü: t, 0 … 1, adım 0,01, şimdiki değerle; bağ ve önceki değer saklanır', () => {
    const s = cisimSurgusuOlustur([], kup, 'acinim', yer, 's1', 5);
    expect(s).toMatchObject({ variableName: 't', min: 0, max: 1, step: 0.01, value: 0.25, x: -8, y: 6, length: 4, animMode: 'oscillating' });
    expect(s.sliderType).toBeUndefined();
    expect(s.cisimBagi).toEqual({ cisimId: 'kup-1', ozellik: 'acinim', ad: 'Küp 1: açınım' });
    expect(s.cisimBagOncekiDeger).toBe(0.25);
    // t kullanılıyorsa olağan ad sırası
    const t = { ...s, id: 'eski', cisimBagi: undefined } as SliderObject;
    expect(cisimSurgusuOlustur([t], kup, 'acinim', yer, 's2', 5).variableName).toBe('a');
  });

  it('döndürme açısı sürgüsü: θ, açı türü, 0° … 360°, adım 1°', () => {
    const s = cisimSurgusuOlustur([], donel, 'donelAci', yer, 's1', 5);
    expect(s).toMatchObject({ variableName: 'θ', sliderType: 'angle', min: 0, max: 360, step: 1, value: 90 });
    expect(s.cisimBagi).toEqual({ cisimId: 'donel-1', ozellik: 'donelAci', ad: 'Dönel Cisim 1: döndürme açısı' });
    expect(sliderDisplay([s], s).unit).toBe('°');
    expect(cisimSurgusu([s], 'donel-1', 'donelAci')).toBe(s);
    expect(cisimSurgusu([s], 'donel-1', 'acinim')).toBeUndefined();
  });
});

describe('kaydırıcıdan cisme (tek doğru kaynak)', () => {
  const s = cisimSurgusuOlustur([], kup, 'acinim', yer, 's1', 5);
  const d = cisimSurgusuOlustur([s], donel, 'donelAci', yer, 's2', 5);
  const nesneler: MathObject[] = [s, d];

  it('açınım ve döndürme açısı kaydırıcının değerini alır; değişen yoksa aynı dizi (sonsuz döngü yok)', () => {
    const sahne = [kup, donel];
    const once = cisimleriSurgudenAl(sahne, nesneler, nesneler);
    expect(once).toBe(sahne);
    const sonra = surguDegeri(surguDegeri(nesneler, 's1', 0.6), 's2', 240);
    const yeni = cisimleriSurgudenAl(sahne, sonra, nesneler);
    expect(yeni[0].unfoldProgress).toBe(0.6);
    expect(yeni[1].donel?.aci).toBe(240);
    expect(cisimleriSurgudenAl(yeni, sonra, sonra)).toBe(yeni);
  });

  it('aralık dışı değer kıstırılır (açınım 0 … 1, açı 0° … 360°) ve ikinci geçişte değişmez', () => {
    const tasan = surguDegeri(surguDegeri(nesneler, 's1', 1.7), 's2', 500);
    const yeni = cisimleriSurgudenAl([kup, donel], tasan, nesneler);
    expect(yeni[0].unfoldProgress).toBe(1);
    expect(yeni[1].donel?.aci).toBe(360);
    expect(cisimleriSurgudenAl(yeni, tasan, tasan)).toBe(yeni);
  });

  it('bağ geçici kapatılınca cisim bağdan önceki değerine döner; yeniden açılınca kaydırıcıyı alır', () => {
    const oynatilmis = surguDegeri(nesneler, 's2', 300);
    const sahne = cisimleriSurgudenAl([kup, donel], oynatilmis, nesneler);
    expect(sahne[1].donel?.aci).toBe(300);
    const kapali = sliderBaginiAskiyaAl(oynatilmis, 's2');
    expect((kapali.find((o) => o.id === 's2') as SliderObject).cisimBagi?.askida).toBe(true);
    expect(cisimleriSurgudenAl(sahne, kapali, oynatilmis)[1].donel?.aci).toBe(90);
    const acik = sliderBaginiSurdur(kapali, 's2', () => 'p');
    expect(cisimleriSurgudenAl(sahne, acik, kapali)[1].donel?.aci).toBe(300);
  });

  it('kaydırıcı silinince bağ çözülür: cisim son değerinde kalır', () => {
    const cozuk = detachSliderBindings(nesneler, ['s1']);
    expect((cozuk.find((o) => o.id === 's1') as SliderObject).cisimBagi).toBeUndefined();
    const sahne = [{ ...kup, unfoldProgress: 0.6 }];
    expect(cisimleriSurgudenAl(sahne, cozuk.filter((o) => o.id !== 's1'), nesneler)).toBe(sahne);
  });

  it('bağlı cisim silinmişse bağ etkisizdir (hata yok, sahne aynı)', () => {
    const sahne: Solid3DObject[] = [];
    expect(cisimleriSurgudenAl(sahne, surguDegeri(nesneler, 's1', 0.9), nesneler)).toBe(sahne);
  });
});

describe('cisimden kaydırıcıya (iki yönlü)', () => {
  const s = cisimSurgusuOlustur([], kup, 'acinim', yer, 's1', 5);
  const d = cisimSurgusuOlustur([s], donel, 'donelAci', yer, 's2', 5);
  const nesneler: MathObject[] = [s, d];

  it('3B çubuğunda değişen açınım ve açı kaydırıcıya adımına oturarak yazılır', () => {
    const sonra = [{ ...kup, unfoldProgress: 0.734 }, { ...donel, donel: { ...donel.donel!, aci: 123.6 } }];
    const yeni = cisimdenSurguye(sonra, [kup, donel], nesneler, nesneler);
    expect(yeni.get('s1')).toBe(0.73);
    expect(yeni.get('s2')).toBe(124);
  });

  it('kaydırıcı da değiştiyse (kaydırıcıdan türetilen değişiklik) yazılmaz', () => {
    const sonraNesneler = surguDegeri(nesneler, 's1', 0.5);
    const yeni = cisimdenSurguye([{ ...kup, unfoldProgress: 0.5 }], [kup], sonraNesneler, nesneler);
    expect(yeni.size).toBe(0);
  });

  it('türetme bütünü: kaydırıcıdan alır ve dönel cismin 2B kaynağını yeniler; değişen yoksa aynı dizi', () => {
    const sahne = [kup, donel];
    expect(cisimleriTuret(sahne, nesneler, nesneler)).toBe(sahne);
    const sonra = surguDegeri(nesneler, 's2', 45);
    expect(cisimleriTuret(sahne, sonra, nesneler)[1].donel?.aci).toBe(45);
  });
});
