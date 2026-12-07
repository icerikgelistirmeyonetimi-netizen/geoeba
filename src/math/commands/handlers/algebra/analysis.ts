import type { FunctionObject, PointObject } from '@/types/math';
import { evaluateNumericInput } from '@/math/parser';
import { araligiCoz, aralikYazimi, kisitliFonksiyon } from '@/math/fonksiyonAraligi';
import { analizSatirlari, fonksiyonuAnalizEt, type AnalizSatiri } from '@/math/fonksiyonAnalizi';
import type { CommandHandler } from '../../types';
import { type Clause, fold } from '../../text';
import { COLORS, type CommandScene, fail, skip, trNum } from '../../scene';
import { evaluatorOf, functionTitle, namedFunctions } from '../constructions/functions';
import { FUNCTION_NOUN, defineFunction } from './shared';

/*
 * FONKSİYON VE POLİNOM ÇÖZÜMLEME KOMUTLARI (TEGM, Aralık 2026: "yazarak komut vermeye polinomla ilgili yeni
 * güncellemelerimizi de dahil edebilir miyiz"). Tuvaldeki yeni özelliklerin yazılı karşılıkları:
 *   - tanım aralığı: "f'nin tanım aralığını [-1; 3) yap", "f'yi -2 ile 2 arasında çiz", "… tanım aralığını kaldır";
 *     tanımın sonunda da: "g(x) = x^2 - 4, x ∈ [-1; 3)", "f(x) = 2x + 1, -1 <= x < 3", "f(x) = sqrt(x), x >= 0"
 *   - uç değerler: "f'nin uç değerlerini işaretle", "parabolün tepe noktasını bul", "f'nin maksimum noktası"
 *   - nitel özellikler kartı: "f'nin nitel özelliklerini göster / gizle", "f'yi incele"
 *   - sorular: "f artan mı", "f'nin görüntü kümesi nedir", "f birebir mi", "f tek mi çift mi", "f'nin periyodu"
 *   - grafik üzerinde (kayan) nokta: "f üzerinde bir nokta koy", "f'nin grafiği üzerinde x = 2 olan P noktası"
 *   - sürgülü kalıplar: "sürgülü ikinci dereceden fonksiyon çiz", "a, b, c sürgülü parabol", "sürgülü sinüs fonksiyonu"
 */

type Aralik = NonNullable<FunctionObject['tanimAraligi']>;

const POLINOM = /\bpolinom/;
const FONKSIYON_SOZU = (c: Clause) => FUNCTION_NOUN.test(c.text) || POLINOM.test(c.text);

/** Cümlenin andığı fonksiyonlar: adıyla ("f", "f'nin"), yoksa seçili / odaktaki, yoksa sahnedeki tek fonksiyon. */
function hedefFonksiyonlar(c: Clause, scene: CommandScene): FunctionObject[] {
  const { fns } = namedFunctions(c, scene);
  if (fns.length) return fns;
  const hepsi = scene.ofType('function');
  const secili = hepsi.filter((f) => scene.selection.includes(f.id) || scene.focus.includes(f.id));
  if (secili.length) return secili;
  return FONKSIYON_SOZU(c) && hepsi.length === 1 ? hepsi : [];
}

const fonksiyonAnildi = (c: Clause, scene: CommandScene) => namedFunctions(c, scene).fns.length > 0 || FONKSIYON_SOZU(c);

function tekFonksiyon(c: Clause, scene: CommandScene): FunctionObject {
  const fns = hedefFonksiyonlar(c, scene);
  if (!fns.length) {
    if (!scene.ofType('function').length) fail('Sahnede fonksiyon yok. Önce bir fonksiyon tanımlayın (ör. “f(x) = x^3 - 3x”).');
    fail('Hangi fonksiyon? Adıyla yazın (ör. “f’nin uç değerlerini işaretle”) ya da fonksiyonu seçin.');
  }
  return fns[0];
}

const kapsam = (scene: CommandScene) => Object.fromEntries(scene.sliders().map((s) => [s.variableName, s.value]));

/** Fonksiyon, tanım aralığına göre kısıtlanmış; ifadesi hesaplanamıyorsa hata */
function hesaplayici(scene: CommandScene, fn: FunctionObject) {
  const f = evaluatorOf(scene, fn) ?? fail(`${functionTitle(fn)} fonksiyonunun ifadesi hesaplanamıyor.`);
  const aralik = araligiCoz(fn, kapsam(scene));
  return { f: kisitliFonksiyon(f, aralik), aralik };
}

function analiz(scene: CommandScene, fn: FunctionObject, pencere?: [number, number]) {
  const { f, aralik } = hesaplayici(scene, fn);
  return {
    f,
    sonuc: fonksiyonuAnalizEt(f, {
      ...(pencere ? { pencere } : {}),
      ...(aralik ? { tanimAraligi: {
        ...(Number.isFinite(aralik.alt) ? { alt: aralik.alt, altKapali: aralik.altKapali } : {}),
        ...(Number.isFinite(aralik.ust) ? { ust: aralik.ust, ustKapali: aralik.ustKapali } : {}),
      } } : {}),
    }),
  };
}

// ---------------------------------------------------------------------------------------------------- tanım aralığı

const SONSUZ = /^(?:[+]?\s*(?:∞|sonsuz|inf|infinity)|[-−]\s*(?:∞|sonsuz|inf|infinity)|\+?∞)$/i;
const ESIT_KUCUK = '(?:<=|≤|=<)';
const KUCUK = '(?:<=|≤|=<|<)';
const BUYUK = '(?:>=|≥|=>|>)';

function sinir(s: string, scope: Record<string, number>): string | undefined {
  const t = s.trim().replace(/[−–]/g, '-').replace(/(\d),(\d)/g, '$1.$2');
  if (!t || SONSUZ.test(t)) return undefined;
  const v = evaluateNumericInput(t, scope);
  if (!v.ok) fail(`Tanım aralığının sınırı “${s.trim()}” anlaşılamadı: sayı, sürgü adı ya da işlem yazın (ör. −2, a, 2*pi).`);
  return t;
}

/**
 * Tanım aralığı yazımları: "x ∈ [-1; 3)", "[-1, 3]", "(0; ∞)", "-1 <= x < 3", "x >= 0", "x < 2", "-1 ile 3 arasında".
 * Anlaşılmazsa null.
 */
export function tanimAraligiOku(metin: string, scope: Record<string, number> = {}): Aralik | null {
  const s = metin.trim().replace(/[−–]/g, '-');
  const parantez = s.match(/([\[(\]])\s*([^;\[\]()]*?(?:\([^()]*\)[^;\[\]()]*?)*)\s*(?:;|,(?=\s)|,(?!\d))\s*([^;\[\]]*?(?:\([^()]*\)[^;\[\]]*?)*)\s*([\])\[])/);
  if (parantez) {
    const [, ac, a, b, kapa] = parantez;
    const alt = sinir(a, scope), ust = sinir(b, scope);
    return { ...(alt !== undefined ? { alt, altKapali: ac === '[' } : {}), ...(ust !== undefined ? { ust, ustKapali: kapa === ']' } : {}) };
  }
  const iki = s.match(new RegExp(`^(.+?)\\s*(${KUCUK})\\s*x\\s*(${KUCUK})\\s*(.+)$`));
  if (iki) {
    const alt = sinir(iki[1], scope), ust = sinir(iki[4], scope);
    return { ...(alt !== undefined ? { alt, altKapali: new RegExp(`^${ESIT_KUCUK}$`).test(iki[2]) } : {}), ...(ust !== undefined ? { ust, ustKapali: new RegExp(`^${ESIT_KUCUK}$`).test(iki[3]) } : {}) };
  }
  const tekSag = s.match(new RegExp(`^x\\s*(${KUCUK}|${BUYUK})\\s*(.+)$`));
  if (tekSag) {
    const deger = sinir(tekSag[2], scope);
    if (deger === undefined) return null;
    const kapali = /[=≤≥]/.test(tekSag[1]);
    return /[<≤]/.test(tekSag[1]) ? { ust: deger, ustKapali: kapali } : { alt: deger, altKapali: kapali };
  }
  const ile = s.match(/(-?[^\s]+)\s+ile\s+(-?[^\s]+?)\s+aras/i);
  if (ile) {
    const alt = sinir(ile[1], scope), ust = sinir(ile[2], scope);
    return { ...(alt !== undefined ? { alt, altKapali: true } : {}), ...(ust !== undefined ? { ust, ustKapali: true } : {}) };
  }
  return null;
}

/** Tanımın sonundaki tanım aralığı ("x^2 - 4, x ∈ [-1; 3)") ayrılır; yoksa gövde olduğu gibi döner. */
export function tanimEkiniAyir(govde: string): { govde: string; ek?: string } {
  const m = govde.match(new RegExp(`^(.*?)\\s*,\\s*((?:x\\s*(?:∈|\\bin\\b)|[^,]*?${KUCUK}\\s*x\\b|x\\s*(?:${KUCUK}|${BUYUK})).*)$`, 'u'));
  return m ? { govde: m[1], ek: m[2] } : { govde };
}

/** Tanımlanan fonksiyona aralığı uygular ve iletiyi yazar */
export function tanimAraligiUygula(scene: CommandScene, fn: FunctionObject, ek: string) {
  const aralik = tanimAraligiOku(ek.replace(/^x\s*(?:∈|\bin\b)\s*/u, ''), kapsam(scene))
    ?? fail(`Tanım aralığı “${ek.trim()}” anlaşılamadı. Örnek: “x ∈ [-1; 3)”, “-1 <= x < 3” ya da “x >= 0”.`);
  aralikDenetle(aralik, scene);
  scene.update(fn.id, { tanimAraligi: aralik });
  scene.say(`Tanım aralığı: x ∈ ${aralikYazimi(aralik)}.`);
}

function aralikDenetle(a: Aralik, scene: CommandScene) {
  if (a.alt === undefined || a.ust === undefined) return;
  const k = kapsam(scene);
  const alt = evaluateNumericInput(a.alt, k), ust = evaluateNumericInput(a.ust, k);
  if (alt.ok && ust.ok && !(alt.value < ust.value || (alt.value === ust.value && a.altKapali && a.ustKapali))) {
    fail('Tanım aralığının alt sınırı üst sınırından küçük olmalı.');
  }
}

const TANIM_SOZU = /\btanim (?:araligi|kumesi)\w*|\b(?:kisitla|sinirla)\w*/;
const KALDIR = /\b(?:kaldir|sil|iptal|sifirla)\w*|\b(?:tum|butun) (?:gercel|reel) sayi/;

export const domainHandler: CommandHandler = {
  id: 'algebra.function.domain',
  examples: [
    'f nin tanım aralığını [-1; 3) yap',
    'f yi -2 ile 2 arasında çiz',
    'g nin tanım kümesini x >= 0 olarak kısıtla',
    'f nin tanım aralığını kaldır',
    'f nin tanım aralığı (0; 5] olsun',
    'g yi 0 ile 6 arasında göster',
  ],
  match(c, scene) {
    if (c.definition || c.assignment || !scene.ofType('function').length || !fonksiyonAnildi(c, scene)) return 0;
    const aralikVar = /[\[(].*[;,].*[\])]/.test(c.raw) || /\bx\s*(?:<|>|≤|≥)/.test(c.raw) || /\bile\b.*\baras/.test(c.text);
    // "tanım aralığını kaldır": silme ailesi fonksiyonu silmesin, yalnız aralık kalksın
    if (TANIM_SOZU.test(c.text) && KALDIR.test(c.text)) return 96;
    if (TANIM_SOZU.test(c.text) && aralikVar) return 90;
    // "f'yi -2 ile 2 arasında çiz": çizim fiili ve "arasında"
    if (/\bile\b.*\baras/.test(c.text) && c.hasVerb('create', 'show') && namedFunctions(c, scene).fns.length) return 88;
    return 0;
  },
  run(c, scene) {
    const fn = tekFonksiyon(c, scene);
    if (KALDIR.test(c.text) && !/[\[(].*[;,].*[\])]/.test(c.raw)) {
      scene.update(fn.id, { tanimAraligi: undefined });
      scene.setFocus([fn.id]);
      scene.say(`${functionTitle(fn)} fonksiyonu yeniden bütün gerçel sayılarda çiziliyor.`);
      return;
    }
    // Aralık yazımı cümlenin içinde: köşeli/normal parantezli, eşitsizlikli ya da "a ile b arasında"
    const ham = c.raw.replace(/[−–]/g, '-');
    const parca = ham.match(/[\[(\]][^\[\]]*?[;,][^\[\]]*?[\])\[]/)?.[0]
      ?? ham.match(new RegExp(`-?[\\w.,]+\\s*${KUCUK}\\s*x\\s*${KUCUK}\\s*-?[\\w.,]+`))?.[0]
      ?? ham.match(new RegExp(`\\bx\\s*(?:${KUCUK}|${BUYUK})\\s*-?[\\w.,]+`))?.[0]
      ?? ham.match(/-?[^\s]+\s+ile\s+-?[^\s]+\s+aras/i)?.[0];
    if (!parca) fail('Tanım aralığını yazın: “[-1; 3)”, “-1 <= x < 3”, “x >= 0” ya da “-2 ile 2 arasında”.');
    tanimAraligiUygula(scene, fn, parca);
    scene.setFocus([fn.id]);
  },
};

// ---------------------------------------------------------------------------------------------------- uç değerler

const UC_DEGER = /\buc deger\w*|\bekstremum\w*|\btepe nokta\w*|\b(?:yerel |mutlak )?(?:maksimum|minimum)\w*|\byerel (?:en )?(?:buyuk|kucuk)\w*/;

export const extremaHandler: CommandHandler = {
  id: 'algebra.function.extrema',
  examples: [
    'f nin uç değerlerini işaretle',
    'fonksiyonun tepe noktasını bul',
    'f nin yerel maksimum ve minimum noktalarını göster',
    'g nin minimum noktası',
    'g nin maksimum noktalarını işaretle',
    'f nin ekstremum noktalarını bul',
  ],
  match(c, scene) {
    // "uç" katlanınca "uc" olur ve sayı sözcüğü "üç" sanılır (#0): uç değer ham metinde de aranır
    if (c.definition || c.assignment || !scene.ofType('function').length || !(UC_DEGER.test(c.text) || UC_DEGER.test(fold(c.raw))) || !fonksiyonAnildi(c, scene)) return 0;
    // "f'nin en büyük değeri kaç": soru (değer) ailesi; nokta istenmedikçe burası değil
    if (c.hasVerb('question') && !/\bnokta/.test(c.text)) return 0;
    return 62;
  },
  run(c, scene) {
    const fn = tekFonksiyon(c, scene);
    const b = scene.viewBounds();
    const pencere: [number, number] = b ? [b.minX, b.maxX] : [-10, 10];
    const { f, sonuc } = analiz(scene, fn, pencere);
    const yalnizMaks = /\bmaksimum|\byerel (?:en )?buyuk/.test(c.text) && !/\bminimum|\bkucuk/.test(c.text);
    const yalnizMin = /\bminimum|\byerel (?:en )?kucuk/.test(c.text) && !/\bmaksimum|\bbuyuk/.test(c.text);
    const { liste, periyot } = sonuc.ekstremumlar;
    const adaylar: { x: number; y: number; ad: string }[] = [];
    for (const e of liste) {
      if ((yalnizMaks && e.tur !== 'maksimum') || (yalnizMin && e.tur !== 'minimum')) continue;
      const ad = `${e.nitelik === 'mutlak' ? 'en ' : 'yerel '}${e.tur === 'maksimum' ? (e.nitelik === 'mutlak' ? 'büyük' : 'maksimum') : (e.nitelik === 'mutlak' ? 'küçük' : 'minimum')}`;
      const xler = periyot
        ? Array.from({ length: Math.min(40, Math.floor((pencere[1] - pencere[0]) / periyot) + 3) }, (_, i) => e.x + (Math.ceil((pencere[0] - e.x) / periyot) + i) * periyot)
        : [e.x];
      for (const x of xler) {
        const y = f(x);
        if (x < pencere[0] || x > pencere[1] || !Number.isFinite(y) || adaylar.some((a) => Math.abs(a.x - x) < 1e-9)) continue;
        adaylar.push({ x, y, ad });
      }
    }
    if (!adaylar.length) {
      fail(sonuc.ekstremumlar.belirsiz ? `${functionTitle(fn)} için uç değerler belirlenemedi.`
        : `${functionTitle(fn)} fonksiyonunun görünen bölgede ${yalnizMaks ? 'maksimum' : yalnizMin ? 'minimum' : 'yerel en büyük ya da en küçük'} noktası yok.`);
    }
    const secilen = adaylar.sort((a, b2) => a.x - b2.x).slice(0, 20);
    const noktalar: PointObject[] = secilen.map((a) => scene.addPoint({ x: Number(a.x.toFixed(4)), y: Number(a.y.toFixed(4)) }, { color: COLORS.intersection ?? '#dc2626' }));
    scene.setFocus(noktalar.map((p) => p.id));
    scene.say(`${functionTitle(fn)} fonksiyonunun uç değerleri: ${secilen.map((a, i) => `${a.ad} ${noktalar[i].label}(${trNum(noktalar[i].x)}; ${trNum(noktalar[i].y)})`).join(', ')}. Noktalar sabittir; fonksiyon değişirse yeniden işaretleyin.`);
  },
};

// ---------------------------------------------------------------------------------------------------- nitel özellikler

const NITEL = /\bnitel\b|\bozellik\w*|\bincele\w*|\banaliz\w*/;

export const analysisCardHandler: CommandHandler = {
  id: 'algebra.function.analysisCard',
  examples: ['f nin nitel özelliklerini göster', 'f yi incele', 'g nin özellik kartını gizle', 'f fonksiyonunu analiz et', 'g nin nitel özelliklerini aç', 'f nin özellik kartını kapat'],
  match(c, scene) {
    if (c.definition || c.assignment || !scene.ofType('function').length || !NITEL.test(c.text) || !fonksiyonAnildi(c, scene)) return 0;
    if (/\bkaydirici|\bsurgu|\bnokta\b/.test(c.text)) return 0;
    return 94;
  },
  run(c, scene) {
    const fns = hedefFonksiyonlar(c, scene);
    if (!fns.length) tekFonksiyon(c, scene);
    const kapat = c.hasVerb('hide', 'delete') || /\bkapat\w*/.test(c.text);
    for (const fn of fns) scene.update(fn.id, { nitelOzellikler: !kapat, ...(kapat ? {} : { visible: true }) });
    scene.setFocus(fns.map((f) => f.id));
    const adlar = fns.map(functionTitle).join(', ');
    if (kapat) {
      scene.say(`${adlar} için nitel özellikler kartı kapatıldı.`);
      return;
    }
    const { sonuc } = analiz(scene, fns[0]);
    const satirlar = analizSatirlari(sonuc).filter((s) => ['tanimKumesi', 'goruntuKumesi', 'artan', 'azalan'].includes(s.anahtar));
    scene.say(`${adlar} için nitel özellikler kartı açıldı. ${satirlar.map((s) => `${s.baslik}: ${s.metin}`).join(' · ')}.`);
  },
};

/** Soru anahtar sözcükleri → analiz satırları */
const SORULAR: [RegExp, string[]][] = [
  [/\btanim kume\w*/, ['tanimKumesi']],
  [/\bgoruntu kume\w*/, ['goruntuKumesi']],
  [/\bartan\w*/, ['artan']],
  [/\bazalan\w*/, ['azalan']],
  [/\bpozitif\w*/, ['pozitif']],
  [/\bnegatif\w*/, ['negatif']],
  [/\bisaret(?:i|ini|inin)?\b/, ['pozitif', 'negatif']],
  [/\ben buyuk deger\w*/, ['enBuyuk']],
  [/\ben kucuk deger\w*/, ['enKucuk']],
  [/\bbirebir\w*/, ['birebir']],
  [/\borten\w*/, ['orten']],
  [/\btek mi\b|\bcift mi\b|\btek (?:fonksiyon|mu)\b|\bcift (?:fonksiyon|mu)\b|\bteklig\w*|\bciftlig\w*|\btekli[gk]\w*|\bcift(?:li[gk])\w*/, ['parite']],
  [/\bperiyo\w*/, ['periyot']],
];

export const analysisQuestionHandler: CommandHandler = {
  id: 'algebra.function.analysisQuestion',
  examples: ['f artan mı', 'f nin görüntü kümesi nedir', 'f birebir mi', 'f tek mi çift mi', 'g nin periyodu kaç', 'f nin en büyük değeri kaç'],
  match(c, scene) {
    if (c.definition || c.assignment || !scene.ofType('function').length || !fonksiyonAnildi(c, scene)) return 0;
    if (!SORULAR.some(([re]) => re.test(c.text))) return 0;
    // "tanım kümesini … yap / kısıtla" bir düzenlemedir (tanım aralığı ailesi)
    if (TANIM_SOZU.test(c.text) && (/[\[(].*[;,].*[\])]/.test(c.raw) || /\bx\s*(?:<|>|≤|≥)/.test(c.raw) || KALDIR.test(c.text))) return 0;
    return 61;
  },
  run(c, scene) {
    const fn = tekFonksiyon(c, scene);
    const anahtarlar = [...new Set(SORULAR.filter(([re]) => re.test(c.text)).flatMap(([, k]) => k))];
    const { sonuc } = analiz(scene, fn);
    const satirlar = analizSatirlari(sonuc).filter((s: AnalizSatiri) => anahtarlar.includes(s.anahtar));
    if (!satirlar.length) skip();
    scene.setFocus([fn.id]);
    scene.say(`${functionTitle(fn)}: ${satirlar.map((s) => `${s.baslik}: ${s.metin}`).join(' · ')}. Bütün özellikler için “${functionTitle(fn)}’nin nitel özelliklerini göster” yazın.`);
  },
};

// ---------------------------------------------------------------------------------------------------- grafik üzerinde nokta

const UZERINDE = /\buzerin(?:de|e)\b|\bgrafi\w*(?:n)?de\b|\begrisinde\b/;

export const pointOnFunctionHandler: CommandHandler = {
  id: 'algebra.function.pointOn',
  examples: [
    'f üzerinde bir nokta koy',
    'f nin grafiği üzerinde x = 2 olan P noktası oluştur',
    'fonksiyonun üzerinde bir nokta al',
    'g grafiği üzerinde bir nokta ekle',
    'f üzerine Q noktasını koy',
    'g nin grafiğinde x = 1 olan nokta oluştur',
  ],
  match(c, scene) {
    if (c.definition || c.assignment || !scene.ofType('function').length || !/\bnokta/.test(c.text) || !UZERINDE.test(c.text)) return 0;
    if (!fonksiyonAnildi(c, scene)) return 0;
    return 72;
  },
  run(c, scene) {
    const fn = tekFonksiyon(c, scene);
    const { f, aralik } = hesaplayici(scene, fn);
    const ham = c.raw.replace(/[−–]/g, '-');
    const xYazi = ham.match(/\bx\s*=\s*(-?[\w.,()+*/^ ]+?)(?=\s+(?:olan|noktas|için|icin)|\s*$|,)/i)?.[1] ?? ham.match(/apsisi\s+(-?[\d.,]+)/i)?.[1];
    let x: number;
    if (xYazi) {
      const v = evaluateNumericInput(xYazi.trim().replace(/(\d),(\d)/g, '$1.$2'), kapsam(scene));
      if (!v.ok) fail(`x = ${xYazi.trim()} anlaşılamadı.`);
      x = v.value;
    } else {
      // Görünen bölgenin ortasına en yakın, fonksiyonun tanımlı olduğu yer
      const b = scene.viewBounds();
      const orta = b ? (b.minX + b.maxX) / 2 : 1;
      const adaylar = [orta + 1, orta, orta - 1, aralik && Number.isFinite(aralik.alt) ? aralik.alt + 0.5 : NaN, aralik && Number.isFinite(aralik.ust) ? aralik.ust - 0.5 : NaN];
      x = adaylar.find((a) => Number.isFinite(a) && Number.isFinite(f(a))) ?? NaN;
    }
    const y = f(x);
    if (!Number.isFinite(y)) fail(`${functionTitle(fn)} fonksiyonu x = ${trNum(x)} için tanımlı değil.`);
    const { labelIndexes } = namedFunctions(c, scene);
    const ad = c.labels.find((ref, i) => !labelIndexes.has(i) && /^[A-ZÇĞİÖŞÜ][0-9′']*$/u.test(ref.text) && !scene.findPoint(ref.text))?.text;
    const p = scene.addPoint({ x, y }, { ...(ad ? { label: ad } : {}), onObjectId: fn.id });
    scene.setFocus([p.id]);
    scene.say(`${p.label}(${trNum(p.x)}; ${trNum(p.y)}) noktası ${functionTitle(fn)} grafiği üzerinde. Sürükleyince grafik üzerinde kayar.`);
  },
};

// ---------------------------------------------------------------------------------------------------- sürgülü kalıplar

const KALIPLAR: { re: RegExp; ifade: string; ad: string }[] = [
  { re: /\b(?:dogrusal|birinci derece|1 ?\. ?derece|#\d+ ?\.? ?derece(?=.*\bbirinci)|lineer)/, ifade: 'm*x + n', ad: 'doğrusal fonksiyon' },
  { re: /\b(?:ikinci derece|2 ?\. ?derece|karesel|kuadratik|parabol)/, ifade: 'a*x^2 + b*x + c', ad: 'ikinci dereceden fonksiyon' },
  { re: /\b(?:ucuncu derece|3 ?\. ?derece|kubik)/, ifade: 'a*x^3 + b*x^2 + c*x + d', ad: 'üçüncü dereceden polinom' },
  { re: /\b(?:sinus|sin\b)/, ifade: 'a*sin(b*x + c) + d', ad: 'sinüs fonksiyonu' },
  { re: /\b(?:kosinus|cosinus|cos\b)/, ifade: 'a*cos(b*x + c) + d', ad: 'kosinüs fonksiyonu' },
  { re: /\bmutlak/, ifade: 'a*abs(x - b) + c', ad: 'mutlak değer fonksiyonu' },
];

export const sliderTemplateHandler: CommandHandler = {
  id: 'algebra.function.sliderTemplate',
  examples: ['sürgülü ikinci dereceden fonksiyon çiz', 'sürgülü karesel fonksiyon oluştur', 'sürgülü doğrusal fonksiyon', 'sürgülü sinüs fonksiyonu çiz', 'sürgülü kübik polinom çiz', 'sürgülü mutlak değer fonksiyonu çiz'],
  match(c) {
    if (c.definition || c.assignment || !/\bsurgu\w*|\bkaydirici\w*|\bparametreli\b/.test(c.text) || !FONKSIYON_SOZU(c)) return 0;
    const metin = c.text.replace(/#(\d+)/g, (_, i) => String(c.numbers[Number(i)] ?? ''));
    return KALIPLAR.some((k) => k.re.test(metin)) ? 64 : 0;
  },
  run(c, scene) {
    const metin = c.text.replace(/#(\d+)/g, (_, i) => String(c.numbers[Number(i)] ?? ''));
    const kalip = KALIPLAR.find((k) => k.re.test(metin)) ?? skip();
    const once = scene.messages.length;
    const fn = defineFunction(scene, { expression: kalip.ifade });
    scene.messages.splice(once);
    scene.say(`Sürgülü ${kalip.ad} çizildi: ${fn.label}. Sürgüleri oynatın ya da sağ tıklayıp «Animasyonu Aç»ı seçin.`);
  },
};

export const analysisHandlers: CommandHandler[] = [domainHandler, extremaHandler, analysisCardHandler, analysisQuestionHandler, pointOnFunctionHandler, sliderTemplateHandler];
