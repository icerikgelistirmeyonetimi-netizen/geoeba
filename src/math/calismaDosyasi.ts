import type { ProjectFile } from './projectFile';

/*
 * ÇALIŞMA DOSYASI (Dosya > Kaydet / Farklı Kaydet / Aç). Alan uzmanı raporu, 02.12.2026: "kaydetme veya farklı kaydetme de
 * direkt iniyor ve kod şeklinde çıkıyor". İki biçim var:
 * - 'sayfa' (.html): çift tıklanınca tarayıcı açılır ve çizimi Çizim Stüdyosu'nda gösterir (paylaşım bağlantısı); çizimin
 *   kendisi de dosyanın içindedir, Dosya > Aç ile de açılır.
 * - 'dosya' (.geoeba): yalnız çizim verisi (JSON); Dosya > Aç ile açılır.
 */

export type CalismaBicimi = 'sayfa' | 'dosya';

export const CALISMA_UZANTISI: Record<CalismaBicimi, string> = { sayfa: '.html', dosya: '.geoeba' };
export const CALISMA_TURU: Record<CalismaBicimi, string> = { sayfa: 'text/html', dosya: 'application/json' };

const VERI_KIMLIGI = 'geoeba-calisma';

/** Yazılan addan dosya adı: Windows'ta geçersiz karakterler ve yazılmış uzantı atılır; boşsa "Çizim" */
export function calismaDosyaAdi(ad: string): string {
  const temiz = ad.replace(/\.(?:geoeba|json|html?)$/i, '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').replace(/^[. ]+|[. ]+$/g, '').slice(0, 80).trim();
  return temiz || 'Çizim';
}

/** İlk kayıtta önerilen ad: "Çizim 07.12.2026" */
export function onerilenCalismaAdi(an: Date = new Date()): string {
  const iki = (n: number) => String(n).padStart(2, '0');
  return `Çizim ${iki(an.getDate())}.${iki(an.getMonth() + 1)}.${an.getFullYear()}`;
}

const htmlKacis = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Çift tıklayınca çizimi tarayıcıda açan sayfa; çizim verisi de içindedir. */
export function calismaSayfasi(ad: string, proje: ProjectFile, baglanti: string): string {
  const baslik = htmlKacis(ad);
  // "<" kaçışlı: veri, betik etiketini kapatamaz
  const veri = JSON.stringify(proje).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${baslik}</title>
<style>
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f4f7fb;color:#16324f;font-family:"Segoe UI",system-ui,sans-serif;text-align:center}
main{padding:24px}
h1{font-size:26px;margin:0 0 8px}
p{font-size:17px;margin:0 0 20px}
a{display:inline-block;padding:14px 26px;border-radius:16px;background:#0f6cbd;color:#fff;font-size:17px;font-weight:700;text-decoration:none}
</style>
</head>
<body>
<main>
<h1>${baslik}</h1>
<p>Çizim açılıyor. Açılmazsa aşağıdaki düğmeye basın.</p>
<a id="ac" href="${htmlKacis(baglanti)}">Çizimi aç</a>
</main>
<script type="application/json" id="${VERI_KIMLIGI}">${veri}</script>
<script>location.replace(document.getElementById('ac').href)</script>
</body>
</html>
`;
}

/** Açılan dosyanın metninden çizim verisi (.geoeba / .json ya da kaydedilen .html). Veri yoksa hata verir. */
export function calismaMetniniCoz(metin: string): unknown {
  const govde = metin.replace(/^\uFEFF/, '').trimStart();
  if (!govde.startsWith('<')) return JSON.parse(govde);
  const bas = govde.indexOf(`id="${VERI_KIMLIGI}">`);
  if (bas < 0) throw new Error('Bu dosyada GeoEBA çizimi yok. Mevcut çalışma korundu.');
  const ilk = bas + `id="${VERI_KIMLIGI}">`.length;
  return JSON.parse(govde.slice(ilk, govde.indexOf('</script>', ilk)));
}
