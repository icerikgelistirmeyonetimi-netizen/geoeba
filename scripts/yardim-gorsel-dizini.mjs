/**
 * Yardım görsellerinin dizinini üretir: public/yardim/ altındaki .webp / .png / .jpg dosyalarının adlarını ve
 * boyutlarını src/components/workspace/yardim/gorselDizini.ts dosyasına yazar.
 *
 * Neden: yardım arayüzü dosyası henüz çekilmemiş görseli hiç çizmez (kırık resim simgesi yok). Dosyanın varlığını
 * tarayıcıda denemek konsola 404 yazdırıyordu; dizin bunu gereksiz kılar. Boyutlar sayfa kaymasını önler.
 *
 * Kullanım (geoeba klasöründe):  node scripts/yardim-gorsel-dizini.mjs
 * Görsel eklenip bu betik çalıştırılmazsa gorselDizini.test.ts başarısız olur.
 */
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KLASOR = path.join(KOK, 'public', 'yardim');
const HEDEF = path.join(KOK, 'src', 'components', 'workspace', 'yardim', 'gorselDizini.ts');

/** WebP (VP8, VP8L, VP8X), PNG ve JPEG başlığından genişlik ve yükseklik */
export function gorselBoyutu(tampon) {
  if (tampon.length >= 30 && tampon.toString('ascii', 0, 4) === 'RIFF' && tampon.toString('ascii', 8, 12) === 'WEBP') {
    const parca = tampon.toString('ascii', 12, 16);
    if (parca === 'VP8 ') return { en: tampon.readUInt16LE(26) & 0x3fff, boy: tampon.readUInt16LE(28) & 0x3fff };
    if (parca === 'VP8L') {
      const b = tampon.subarray(21, 25);
      return { en: 1 + (((b[1] & 0x3f) << 8) | b[0]), boy: 1 + (((b[3] & 0x0f) << 10) | (b[2] << 2) | ((b[1] & 0xc0) >> 6)) };
    }
    if (parca === 'VP8X') return { en: 1 + tampon.readUIntLE(24, 3), boy: 1 + tampon.readUIntLE(27, 3) };
  }
  if (tampon.length >= 24 && tampon.readUInt32BE(0) === 0x89504e47) return { en: tampon.readUInt32BE(16), boy: tampon.readUInt32BE(20) };
  if (tampon.length >= 4 && tampon[0] === 0xff && tampon[1] === 0xd8) {
    let i = 2;
    while (i + 9 < tampon.length) {
      if (tampon[i] !== 0xff) { i++; continue; }
      const isaret = tampon[i + 1];
      const uzunluk = tampon.readUInt16BE(i + 2);
      if (isaret >= 0xc0 && isaret <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(isaret)) {
        return { boy: tampon.readUInt16BE(i + 5), en: tampon.readUInt16BE(i + 7) };
      }
      i += 2 + uzunluk;
    }
  }
  return null;
}

export function dizinOlustur(klasor = KLASOR) {
  if (!existsSync(klasor)) return {};
  const dizin = {};
  for (const ad of readdirSync(klasor).sort()) {
    if (!/\.(webp|png|jpe?g)$/i.test(ad)) continue;
    const boyut = gorselBoyutu(readFileSync(path.join(klasor, ad)));
    dizin[ad] = boyut ?? { en: 0, boy: 0 };
  }
  return dizin;
}

function yaz() {
  const dizin = dizinOlustur();
  const satirlar = Object.entries(dizin).map(([ad, { en, boy }]) => `  ${JSON.stringify(ad)}: { en: ${en}, boy: ${boy} },`);
  const metin = `/**
 * public/yardim/ altındaki yardım görselleri (ÜRETİLMİŞ DOSYA: elle düzenlemeyin).
 * Yeniden üretmek için geoeba klasöründe: node scripts/yardim-gorsel-dizini.mjs
 * Yardım arayüzü yalnız burada adı geçen görselleri çizer; böylece çekilmemiş görsel için kırık resim ya da konsolda
 * 404 görünmez. gorselDizini.test.ts klasörle bu listenin aynı olduğunu denetler.
 */
export const YARDIM_GORSELLERI: Readonly<Record<string, { en: number; boy: number }>> = {
${satirlar.join('\n')}${satirlar.length ? '\n' : ''}};
`;
  writeFileSync(HEDEF, metin, 'utf8');
  console.log(`${Object.keys(dizin).length} görsel yazıldı: ${path.relative(KOK, HEDEF)}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) yaz();
