import type { MathObject } from '@/types/math';
import { CommandError, CommandScene, NotApplicable } from './scene';
import { type Clause, fold, parseClause, splitClauses } from './text';
import { HANDLERS } from './handlers';
import { calledUserFunctions, evaluateNumericInput, extractVariableNames, getUserFunctions, setUserFunctions } from '../parser';
import type { CommandHandler, CommandResult, EngineOptions, KomutKapisi } from './types';

export const MAX_COMMAND_LENGTH = 2000;
const MAX_CLAUSES = 40;

/** Cümleye uyan işleyiciler, puana göre (eşitlikte kayıt sırası). Hata ayıklama ve testler için dışa açık. */
export function rankHandlers(clause: Clause, scene: CommandScene, handlers: CommandHandler[] = HANDLERS): { handler: CommandHandler; score: number }[] {
  return handlers
    .map((handler, index) => {
      let score = 0;
      try { score = handler.match(clause, scene); } catch { score = 0; }
      return { handler, score: Number.isFinite(score) ? score : 0, index };
    })
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ handler, score }) => ({ handler, score }));
}

/** Tanınmayan cümle için, sözcük örtüşmesine göre en yakın örnek komutlar. `acik` verilirse kapalı örnekler atlanır. */
export function suggestExamples(text: string, limit = 5, handlers: CommandHandler[] = HANDLERS, acik?: (example: string) => boolean): string[] {
  const words = new Set(fold(text).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length >= 3));
  const scored = handlers.flatMap(h => h.examples).map(example => {
    const exampleWords = fold(example).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length >= 3);
    const score = exampleWords.filter(w => [...words].some(q => q.startsWith(w.slice(0, 4)) || w.startsWith(q.slice(0, 4)))).length;
    return { example, score };
  }).filter(s => s.score > 0).sort((a, b) => b.score - a.score);
  const examples = [...new Set(scored.map(s => s.example))];
  if (!acik) return examples.slice(0, limit);
  const kept: string[] = [];
  for (const example of examples) {
    if (kept.length === limit) break;
    if (acik(example)) kept.push(example);
  }
  return kept;
}

/**
 * Komut (öneri, örnek, yardım satırı) kapıya takılır mı? Çalışan ya da kapıda duran komutta motorun kendi yanıtı geçerlidir.
 * Sahnede hedefi olmadığı için çalışmayan örnekte ("ABC'yi döndür", tuval boş) her cümlenin en güçlü işleyicisine sorulur.
 */
export function komutKapaliMi(raw: string, scene: MathObject[], selection: string[], options: EngineOptions, handlers: CommandHandler[] = HANDLERS): boolean {
  const { kapi } = options;
  if (!kapi) return false;
  const sonuc = korumali(raw, scene, selection, options, handlers, false);
  if (sonuc.ok || sonuc.kapali) return !sonuc.ok;
  const state = new CommandScene(scene, selection, options);
  return splitClauses(raw).some(metin => {
    const clause = parseClause(metin, state.known());
    const [ilk] = rankHandlers(clause, state, handlers);
    return !!ilk && kapi.cumle(ilk.handler.id, clause, state) !== null;
  });
}

/** Cümleyle eklenen arayüz işlemlerinden ilk kapalı olanın iletisi. */
const kapaliEylem = (kapi: KomutKapisi | undefined, state: CommandScene, once: number): string | null => {
  if (!kapi) return null;
  for (const action of state.actions.slice(once)) {
    const ileti = kapi.eylem(action);
    if (ileti !== null) return ileti;
  }
  return null;
};

/**
 * Türkçe metin komutunu çalıştırır. Saf fonksiyondur: verilen sahneyi değiştirmez, yeni sahneyi döndürür.
 * Birden fazla işlem ("üçgen çiz ve alanını göster") sırayla uygulanır; herhangi biri başarısız olursa hiçbiri uygulanmaz.
 */
export function runCommand(raw: string, scene: MathObject[], selection: string[] = [], options: EngineOptions = {}, handlers: CommandHandler[] = HANDLERS): CommandResult {
  return korumali(raw, scene, selection, options, handlers, true);
}

/** `oneriSun` kapalıyken anlaşılmayan komuta örnek aranmaz (komutKapaliMi önerileri kendisi süzer; yeniden aramaya girmesin). */
function korumali(raw: string, scene: MathObject[], selection: string[], options: EngineOptions, handlers: CommandHandler[], oneriSun: boolean): CommandResult {
  // Sahne adlı fonksiyonları (f, g …) ayrıştırıcıya geçici olarak bildirir; deneme çalıştırmaları ekrandaki tabloyu değiştirmesin.
  const previousFunctions = getUserFunctions();
  try {
    return runOnScene(raw, scene, selection, options, handlers, oneriSun);
  } finally {
    setUserFunctions(previousFunctions);
  }
}

/** Koordinattaki fonksiyon değerleri o anki değerle hesaplanır: "(2, f(2)) noktası" → "(2, 4) noktası". */
function withFunctionValues(text: string, state: CommandScene): string {
  if (!/\([^()]*\p{L}\s*\(/u.test(text)) return text;
  const scope: Record<string, number> = {};
  for (const s of state.sliders()) scope[s.variableName] = s.value;
  const part = String.raw`(?:[^(),;]|\([^()]*\))+`;
  return text.replace(new RegExp(String.raw`\(\s*(${part})\s*[,;]\s*(${part})\s*\)`, 'g'), (whole, a: string, b: string) => {
    if (!calledUserFunctions(a).length && !calledUserFunctions(b).length) return whole;
    const x = evaluateNumericInput(a, scope), y = evaluateNumericInput(b, scope);
    return x.ok && y.ok ? `(${x.value}, ${y.value})` : whole;
  });
}

/**
 * Koordinatında kaydırıcı ya da fonksiyon geçen nokta yazımları: "P = (a + h; f(a + h))". Bu cümleyle oluşan nokta
 * ifadeleriyle CANLI kalır (PointObject.ifadeKonumu; fonksiyonAraligi.ifadeliNoktalariGuncelle): kaydırıcı oynadıkça
 * yeni yerine geçer. Limit benzetimi için (TEGM, Kasım 2026). Önceden değer bir kez hesaplanıp nokta sabitleniyordu.
 */
function ifadeliKoordinatlar(text: string, state: CommandScene): { x: string; y: string; xv: number; yv: number }[] {
  const scope: Record<string, number> = {};
  for (const s of state.sliders()) scope[s.variableName] = s.value;
  const degisken = (e: string) => calledUserFunctions(e).length > 0 || extractVariableNames(e).some((v) => v in scope);
  const part = String.raw`(?:[^(),;]|\([^()]*\))+`;
  const sonuc: { x: string; y: string; xv: number; yv: number }[] = [];
  for (const m of text.matchAll(new RegExp(String.raw`\(\s*(${part})\s*[,;]\s*(${part})\s*\)`, 'g'))) {
    const a = m[1].trim(), b = m[2].trim();
    if (!degisken(a) && !degisken(b)) continue;
    const x = evaluateNumericInput(a, scope), y = evaluateNumericInput(b, scope);
    if (x.ok && y.ok) sonuc.push({ x: a, y: b, xv: x.value, yv: y.value });
  }
  return sonuc;
}

function runOnScene(raw: string, scene: MathObject[], selection: string[], options: EngineOptions, handlers: CommandHandler[], oneriSun: boolean): CommandResult {
  const input = (raw ?? '').trim();
  if (!input || input.length > MAX_COMMAND_LENGTH) return { ok: false, message: `1–${MAX_COMMAND_LENGTH} karakterlik bir komut yazın.` };
  const clauses = splitClauses(input);
  if (!clauses.length) return { ok: false, message: 'Bir komut yazın.' };
  if (clauses.length > MAX_CLAUSES) return { ok: false, message: `Tek seferde en fazla ${MAX_CLAUSES} işlem yazın.` };

  const { kapi } = options;
  const oneriler = (metin: string) => oneriSun ? suggestExamples(metin, 5, handlers, kapi && (ornek => !komutKapaliMi(ornek, scene, selection, options, handlers))) : [];
  const state = new CommandScene(scene, selection, options);
  for (let i = 0; i < clauses.length; i++) {
    const prefix = clauses.length > 1 ? `${i + 1}. işlem (“${clauses[i]}”): ` : '';
    const ifadeliler = ifadeliKoordinatlar(clauses[i], state);
    const oncekiKimlikler = ifadeliler.length ? new Set(state.objects.map((o) => o.id)) : null;
    const clause = parseClause(withFunctionValues(clauses[i], state), state.known());
    if (clause.negated) {
      return { ok: false, message: `${prefix}Olumsuz ifadeyi işlem olarak uygulamadım. Yapılmasını istediğiniz işlemi açıkça yazın.` };
    }
    const ranked = rankHandlers(clause, state, handlers);
    if (!ranked.length) {
      return {
        ok: false,
        message: `${prefix}Bu ifadeyi anlayamadım. Şekli, ölçüyü ve yapılacak işi yazın; örneğin “yarıçapı 3 olan çember çiz”.`,
        suggestions: oneriler(clauses[i]),
        unrecognized: true,
      };
    }
    state.beginClause();
    let applied = false;
    let lastSkip = '';
    for (const { handler } of ranked) {
      const snapshot = state.snapshot();
      // Kapalı işleyici yalnız cümle gerçekten onunsa durdurur: atladığı cümle (NotApplicable) sıradaki işleyiciye geçer
      const kapali = kapi?.cumle(handler.id, clause, state) ?? null;
      const eylemSayisi = state.actions.length;
      try {
        handler.run(clause, state);
        const ileti = kapali ?? kapaliEylem(kapi, state, eylemSayisi);
        if (ileti !== null) return { ok: false, message: ileti, kapali: true };
        // Bu cümleyle oluşan ve koordinatı ifadeli yazılan nokta ifadesiyle canlı kalır
        if (oncekiKimlikler) {
          for (const o of state.objects) {
            if (o.type !== 'point' || oncekiKimlikler.has(o.id)) continue;
            const e = ifadeliler.find((c) => Math.abs(c.xv - o.x) < 1e-6 && Math.abs(c.yv - o.y) < 1e-6);
            if (e) state.update(o.id, { ifadeKonumu: { x: e.x, y: e.y }, isIndependent: false });
          }
        }
        state.resolve();
        state.endClause();
        applied = true;
        break;
      } catch (error) {
        state.restore(snapshot);
        if (error instanceof NotApplicable) { lastSkip = error.message; continue; }
        if (kapali !== null) return { ok: false, message: kapali, kapali: true };
        if (error instanceof CommandError) return { ok: false, message: prefix + error.message };
        return { ok: false, message: `${prefix}Komut uygulanamadı: ${error instanceof Error ? error.message : String(error)}` };
      }
    }
    if (!applied) {
      return { ok: false, message: prefix + (lastSkip || 'Bu ifadeyi uygulayabileceğim bir işlem bulamadım.'), suggestions: oneriler(clauses[i]) };
    }
  }

  const alive = (ids: string[]) => ids.filter(id => state.get(id));
  const focus = alive(state.focus);
  return {
    ok: true,
    objects: state.dirty ? state.objects : scene,
    selectedIds: focus.length ? focus : alive(state.selection),
    message: state.messages.join(' ') || 'Tamamlandı.',
    actions: state.actions,
    sceneChanged: state.dirty,
  };
}
