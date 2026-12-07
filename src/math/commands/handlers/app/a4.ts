import type { ViewportTransform } from '@/types/math';
import type { CommandHandler } from '../../types';
import { fold } from '../../text';
import { acilacakSayfa, gorunumeSigdir, olcekYazisi, santimetreOlcegi, sayfaUstPayi, sayfayaOdakla, yonuDegistir } from '@/components/workspace/a4Sayfa';

/**
 * A4 sayfa görünümü komutları (kullanıcı, Aralık 2026: Görünüm menüsünde A4 modu): aç / kapat, dikey / yatay,
 * "1 birim = 1 cm" ve sayfayı görünüme sığdırma. Sayfa dünya koordinatındadır (components/workspace/a4Sayfa.ts).
 */
/** A4 ya da "1 birim = 1 cm" açıkça geçerse komut bu işleyicinindir (yakınlaştırmanın "sığdır"ından önce gelir) */
const A4_ACIK = /\ba ?4\b|\b1 birim (?:= ?)?1 (?:cm|santim)\w*|\bbirim(?:i)? (?:bir )?santim\w*/;
/** "sayfa" sözcükleri yalnız sayfa açıkken (ya da yön söylenince) bu işleyiciye gider; kapalıyken "sayfayı ortala" görünümü ortalar */
const SAYFA = /\bsayfa (?:gorunum|duzen|modu)\w*|\bsayfayi (?:yatay|dikey|gorunume|ekrana)\w*|\b(?:yatay|dikey) sayfa\b|\bsayfayi (?:kapat|kaldir|gizle)\w*/;
const KAPAT = /\b(?:kapat|kaldir|gizle|cik)\w*/;
const SIGDIR = /\b(?:sigdir|ortala|ekrana|gorunume)\w*/;
const SANTIM = /\b1 birim (?:= ?)?1 (?:cm|santim)|\bbirim(?:i)? (?:bir )?santim/;

export const a4Page: CommandHandler = {
  id: 'app.a4Page',
  examples: ['A4 sayfa görünümünü aç', 'A4 görünümünü kapat', 'sayfayı yatay yap', 'A4 dikey sayfa', '1 birim 1 cm olsun', 'A4 sayfayı görünüme sığdır'],
  match(c, scene) {
    const t = fold(c.raw);
    if (A4_ACIK.test(t)) return 95;
    if (SAYFA.test(t) && (scene.options.viewport?.a4Sayfa || /\b(?:yatay|dikey)\b/.test(t))) return 95;
    return 0;
  },
  run(c, scene) {
    const t = fold(c.raw);
    // Görünüm bilgisi olmayan çalıştırmada (yardım örneklerinin denetimi) varsayılan tuval ölçüsü
    const viewport: ViewportTransform = scene.options.viewport ?? ({ zoom: 40, panX: 0, panY: 0, width: 1000, height: 700 } as ViewportTransform);
    const simdiki = viewport.a4Sayfa;
    if (KAPAT.test(t)) {
      scene.act({ kind: 'viewport', patch: { a4Sayfa: undefined } });
      scene.say('A4 sayfa görünümü kapatıldı.');
      return;
    }
    const istenenYon = /\byatay/.test(t) ? 'yatay' : /\bdikey/.test(t) ? 'dikey' : undefined;
    // Kapalıyken açılan sayfa A4 düğmesininkiyle aynıdır (çizime göre kurulur, görünüm ona odaklanır)
    let sayfa = SIGDIR.test(t) ? gorunumeSigdir(viewport, istenenYon ?? simdiki?.yon ?? 'dikey', sayfaUstPayi(viewport))
      : simdiki ? yonuDegistir(simdiki, istenenYon ?? simdiki.yon)
      : acilacakSayfa(scene.objects, viewport, null, istenenYon);
    if (SANTIM.test(t)) sayfa = santimetreOlcegi(sayfa);
    // "1 birim = 1 cm" sayfayı büyütür: görünüm sayfaya odaklanır ki sayfa ekrandan taşmasın
    if (SANTIM.test(t) || (!simdiki && !SIGDIR.test(t))) {
      scene.act({ kind: 'viewport', patch: { a4Sayfa: sayfa, ...sayfayaOdakla(viewport, sayfa, sayfaUstPayi(viewport)) } });
    } else {
      scene.act({ kind: 'viewport', patch: { a4Sayfa: sayfa } });
    }
    scene.say(`A4 ${sayfa.yon} sayfa görünümü açık (${olcekYazisi(sayfa)}). Sayfanın içi PNG, PDF ve yazdırmada kâğıda aynen çıkar; kesikli çizgi 1 cm baskı payıdır.`);
  },
};
