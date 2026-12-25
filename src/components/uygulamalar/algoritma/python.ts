/**
 * Algoritma Laboratuvarı — sözde kodun Python karşılığı (lise; kullanıcı kararı 2026-09-24: "9–12. sınıfta
 * çalıştırılabilir Türkçe sözde kod ve Python görünümü"). Salt okunur bir aynadır: program sözde kodda yazılır,
 * burada satır satır Python 3 karşılığı görünür; çalışırken etkin satır vurgulanır (satır → blok kimliği).
 *
 * Çeviri kuralları:
 * - x ← ifade → `x = ifade`; = ≠ ≤ ≥ → `==`, `!=`, `<=`, `>=`; mod → `%`; ÷ → `/`
 * - VE, VEYA, DEĞİL → `and`, `or`, `not (…)`; HER / EN AZ BİR x ∈ L İÇİN p → `all(p for x in L)` / `any(…)`
 * - HER i İÇİN a ≤ i ≤ b → `for i in range(a, b + 1)`; HER h ∈ M İÇİN → `for h in M`; n KEZ → `for _ in range(n)`
 * - k OLANA KADAR TEKRARLA → `while <k'nin değili>`: karşılaştırmanın işareti ters çevrilir (a < b → a >= b)
 * - Harfler: ALFABE dizgisi; SIRA(h) → `ALFABE.index(h) + 1`, HARF(n) → `ALFABE[n - 1]` (sözde kodda A = 1,
 *   Python'da dizin 0'dan başlar). Yalnız harf yazan YAZDIR → `print(…, end="")`: harfler yan yana çıkar.
 * Tezgâhtaki listeler ve başlangıç değişkenleri programın başında tanımlanır.
 */
import {
  bloklar,
  type Blok,
  type Ifade,
  type IslemOp,
  type KarsilastirmaOp,
  type Kosul,
  type Program,
} from './program';
import { ALFABE, type DunyaTanimi } from './dunya';

export interface PythonSatiri {
  metin: string;
  girinti: number;
  /** Satırı üreten blok (tanımlar, yorumlar ve boş satırlarda null) */
  blokId: string | null;
}

const PY_ISLEM: Record<IslemOp, string> = { '+': '+', '-': '-', '×': '*', '÷': '/', mod: '%', kalan: '%' };
const ONCELIK: Record<IslemOp, number> = { '+': 1, '-': 1, '×': 2, '÷': 2, mod: 2, kalan: 2 };
const PY_KARS: Record<KarsilastirmaOp, string> = { '<': '<', '>': '>', '=': '==', '≠': '!=', '≤': '<=', '≥': '>=' };
/** Karşılaştırmanın değili */
const TERS: Record<KarsilastirmaOp, KarsilastirmaOp> = { '<': '≥', '>': '≤', '=': '≠', '≠': '=', '≤': '>', '≥': '<' };

const sayi = (n: number) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 1e6) / 1e6));

/** Python ifadesi; `ust`: çevreleyen işlemin önceliği (parantez gerekip gerekmediği için) */
export function pyIfade(i: Ifade, ust = 0, sagda = false): string {
  switch (i.tur) {
    case 'sayi':
      return i.deger < 0 && ust > 0 ? `(${sayi(i.deger)})` : sayi(i.deger);
    case 'degisken':
      return i.ad;
    case 'olcum':
      return `robot.${i.olcum}`;
    case 'uzunluk':
      return `len(${i.liste})`;
    case 'harf':
      return `ALFABE[${pyIfade(i.ifade, 1)} - 1]`;
    case 'sira': {
      const m = `ALFABE.index(${pyIfade(i.ifade)}) + 1`;
      return ust > 1 || (sagda && ust === 1) ? `(${m})` : m;
    }
    case 'islem': {
      const o = ONCELIK[i.op];
      const m = `${pyIfade(i.sol, o)} ${PY_ISLEM[i.op]} ${pyIfade(i.sag, o, true)}`;
      return o < ust || (sagda && o === ust) ? `(${m})` : m;
    }
  }
}

/** Python koşulu; `ust`: çevreleyen bağlaç (VE içinde VEYA parantez alır) */
export function pyKosul(k: Kosul, ust: 'and' | 'or' | null = null): string {
  if (typeof k === 'string') return `robot.${k}()`;
  switch (k.tur) {
    case 'karsilastir':
      return `${pyIfade(k.sol)} ${PY_KARS[k.op]} ${pyIfade(k.sag)}`;
    case 'mantik': {
      const op = k.op === 've' ? 'and' : 'or';
      const m = `${pyKosul(k.sol, op)} ${op} ${pyKosul(k.sag, op)}`;
      return ust && ust !== op ? `(${m})` : m;
    }
    case 'degil':
      return `not (${pyKosul(k.kosul)})`;
    case 'niceleyici':
      return `${k.nicelik === 'her' ? 'all' : 'any'}(${pyKosul(k.kosul)} for ${k.degisken} in ${k.liste})`;
  }
}

/** "k olana kadar" döngüsünün `while` koşulu: k'nin değili */
function pyDegil(k: Kosul): string {
  if (typeof k === 'string') return `not robot.${k}()`;
  if (k.tur === 'karsilastir') return `${pyIfade(k.sol)} ${PY_KARS[TERS[k.op]]} ${pyIfade(k.sag)}`;
  if (k.tur === 'degil') return pyKosul(k.kosul);
  return `not (${pyKosul(k)})`;
}

/** range(a, b + 1): b bir sayıysa b + 1 hesaplanır */
function aralik(bas: Ifade | undefined, son: Ifade | undefined): string {
  const a = bas ? pyIfade(bas) : '1';
  const b = !son ? '1' : son.tur === 'sayi' ? sayi(son.deger + 1) : `${pyIfade(son, 1)} + 1`;
  return `range(${a}, ${b})`;
}

/** Değeri harf olan değişkenler (durağan çıkarım): harf listesinin döngü değişkeni, HARF( ) ya da harf atanan */
function harfDegiskenleri(p: Program, dunya: DunyaTanimi | null): Set<string> {
  const harfListe = new Set((dunya?.tezgah?.listeler ?? []).filter((l) => l.harfler !== undefined).map((l) => l.ad));
  const s = new Set<string>();
  const harfMi = (i: Ifade): boolean => i.tur === 'harf' || (i.tur === 'degisken' && s.has(i.ad));
  for (let tur = 0; tur < 3; tur++) {
    for (const b of bloklar(p)) {
      if (b.tur === 'icin' && b.liste && harfListe.has(b.liste)) s.add(b.degisken);
      if (b.tur === 'ata' && harfMi(b.ifade)) s.add(b.degisken);
    }
  }
  return s;
}

/** Programın Python karşılığı, satır satır (önce tezgâhtaki veriler, sonra komut tanımları, sonra program) */
export function pythonSatirlari(p: Program, dunya: DunyaTanimi | null = null): PythonSatiri[] {
  const satirlar: PythonSatiri[] = [];
  const harfler = harfDegiskenleri(p, dunya);
  const ekle = (metin: string, girinti: number, blokId: string | null) => satirlar.push({ metin, girinti, blokId });

  // Tezgâh: kodun kullandığı listeler ve değişkenler
  const metin = JSON.stringify(p);
  const listeler = (dunya?.tezgah?.listeler ?? []).filter((l) => metin.includes(`"${l.ad}"`));
  const harfVar = listeler.some((l) => l.harfler !== undefined) || /"tur":"(sira|harf)"/.test(metin);
  const degiskenler = Object.entries(dunya?.degiskenler ?? {});
  if (harfVar || listeler.length || degiskenler.length) {
    ekle('# Tezgâhtaki veriler', 0, null);
    if (harfVar) ekle(`ALFABE = "${ALFABE}"`, 0, null);
    for (const l of listeler) ekle(l.harfler !== undefined ? `${l.ad} = "${l.harfler}"` : `${l.ad} = [${(l.sayilar ?? []).map(sayi).join(', ')}]`, 0, null);
    for (const [ad, v] of degiskenler) ekle(`${ad} = ${sayi(v)}`, 0, null);
    ekle('', 0, null);
  }

  const yaz = (liste: Blok[], g: number) => {
    if (!liste.length) {
      ekle('pass', g, null);
      return;
    }
    for (const b of liste) {
      switch (b.tur) {
        case 'eylem':
          ekle(`robot.${b.eylem}()`, g, b.id);
          break;
        case 'ata':
          ekle(`${b.degisken} = ${pyIfade(b.ifade)}`, g, b.id);
          break;
        case 'yaz': {
          const hepsiHarf = b.ifadeler.every((i) => i.tur === 'harf' || (i.tur === 'degisken' && harfler.has(i.ad)));
          ekle(hepsiHarf ? `print(${b.ifadeler.map((i) => pyIfade(i, 1)).join(' + ')}, end="")` : `print(${b.ifadeler.map((i) => pyIfade(i)).join(', ')})`, g, b.id);
          break;
        }
        case 'cagir':
          ekle(`${b.ad}()`, g, b.id);
          break;
        case 'tanim':
          break;
        case 'tekrarlaKez':
          ekle(`for _ in range(${b.kezIfade ? pyIfade(b.kezIfade) : b.kez}):`, g, b.id);
          yaz(b.govde, g + 1);
          break;
        case 'tekrarlaKadar':
          ekle(`while ${pyDegil(b.kosul)}:`, g, b.id);
          yaz(b.govde, g + 1);
          break;
        case 'icin':
          ekle(b.liste ? `for ${b.degisken} in ${b.liste}:` : `for ${b.degisken} in ${aralik(b.bas, b.son)}:`, g, b.id);
          yaz(b.govde, g + 1);
          break;
        case 'eger':
          ekle(`if ${pyKosul(b.kosul)}:`, g, b.id);
          yaz(b.govde, g + 1);
          if (b.degilse) {
            ekle('else:', g, b.id);
            yaz(b.degilse, g + 1);
          }
          break;
      }
    }
  };

  for (const t of p) {
    if (t.tur !== 'tanim') continue;
    ekle(`def ${t.ad}():`, 0, t.id);
    yaz(t.govde, 1);
    ekle('', 0, null);
  }
  const ana = p.filter((b) => b.tur !== 'tanim');
  if (ana.length) yaz(ana, 0);
  else ekle('# Program boş', 0, null);
  return satirlar;
}

/** Python metni (öğretmen notu, testler) */
export function pythonKodu(p: Program, dunya: DunyaTanimi | null = null): string {
  return pythonSatirlari(p, dunya)
    .map((s) => '    '.repeat(s.girinti) + s.metin)
    .join('\n');
}
