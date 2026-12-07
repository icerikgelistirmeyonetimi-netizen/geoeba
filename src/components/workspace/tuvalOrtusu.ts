/**
 * TUVAL ÖRTÜSÜ: belge sayfaları yakalanırken (WorkspaceMenuBar.belgeSayfalariniYakala) tuval bir an kâğıda göre, ızgarasız
 * çizilir. Ekranda o sırada tuvalin az önceki görüntüsü durur; ızgara ve sayfa gözünün önünde değişip geri gelmez
 * (kullanıcı, 7 Aralık 2026: "önizleme ızgara ayarlarını değiştiriyor").
 */

/** Kopyanın kimlikleri ayrılır: desen ve kırpma tanımları (url(#…)) asıl tuvalinkilerle karışmasın */
export function donukKopya(svgMetni: string): string {
  return svgMetni
    .replace(/ data-workspace-canvas="[^"]*"/, '')
    .replace(/ id="/g, ' id="donuk-')
    .replace(/url\((&quot;|["'])?#/g, (_, tirnak: string | undefined) => `url(${tirnak ?? ''}#donuk-`)
    .replace(/href="#/g, 'href="#donuk-');
}

/** Tuvalin o anki görüntüsünü tuvalin üstüne koyar; dönen işlev kaldırır */
export function tuvaliOrt(svg: SVGSVGElement): () => void {
  const ortu = document.createElement('div');
  ortu.setAttribute('aria-hidden', 'true');
  ortu.setAttribute('data-tuval-ortusu', '');
  ortu.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none';
  ortu.innerHTML = donukKopya(svg.outerHTML);
  svg.after(ortu);
  return () => ortu.remove();
}
