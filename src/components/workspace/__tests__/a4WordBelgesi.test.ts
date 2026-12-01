import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { a4WordBelgesi } from '@/utils/exportCanvas';

/* Kullanıcı, 2026-12-01: docx indirince A4 sayfa düzenine göre sayfalara bölünsün. */
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>';
const sayfa = (yatay = false) => ({ png: PNG, svg: SVG, genislik: 10, yukseklik: 10, yatay });

async function belgeXml(blob: Blob) {
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  return zip.file('word/document.xml')!.async('string');
}

describe('A4 Word belgesi', () => {
  it('her A4 sayfa ayrı Word sayfası, kenar boşluğu 0', async () => {
    const xml = await belgeXml(await a4WordBelgesi([sayfa(), sayfa(), sayfa()]));
    expect((xml.match(/<w:drawing>/g) ?? []).length).toBe(3);
    expect((xml.match(/<w:pageBreakBefore\/>/g) ?? []).length).toBe(2);
    expect(xml).toMatch(/<w:pgSz w:w="11906" w:h="16838"/);
    expect(xml).toMatch(/<w:pgMar w:top="0" w:right="0" w:bottom="0" w:left="0"/);
  });

  it('yatay sayfada kâğıt yatay', async () => {
    const xml = await belgeXml(await a4WordBelgesi([sayfa(true)]));
    expect(xml).toMatch(/<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/);
  });
});
