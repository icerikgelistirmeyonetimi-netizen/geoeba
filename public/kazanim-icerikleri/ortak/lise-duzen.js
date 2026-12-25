/* LİSE ORTAK DÜZENİ (hata raporu, 2026-12-25) — lise-duzen.css ile birlikte çalışır.
   1) Kontrol panelinde görünmeyen içerik varsa aşağı ok gösterir.
   2) Dikey telefonda yan çevirme uyarısı verir («Yine de devam edelim» ile geçilir).
   3) Yatay telefonda üst şeridi gizleyip sahneyi büyütür. */
(function () {
  "use strict";
  var OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';

  /* ---- 1) Panel kaydırma göstergesi ---- */
  function panelKur(govde) {
    var bolum = govde.parentElement;
    var kutu = document.createElement("div");
    kutu.className = "panel-devami"; kutu.hidden = true; kutu.setAttribute("aria-hidden", "true");
    kutu.innerHTML = '<button type="button" tabindex="-1" title="Panelin devamını görelim">' + OK + "</button>";
    if (getComputedStyle(bolum).position === "static") bolum.style.position = "relative";
    bolum.appendChild(kutu);
    function guncelle() {
      var kalan = govde.scrollHeight - govde.clientHeight - govde.scrollTop;
      var goster = govde.clientHeight > 0 && kalan > 12;
      if (goster) {
        kutu.style.left = govde.offsetLeft + "px"; kutu.style.width = govde.offsetWidth + "px";
        kutu.style.top = govde.offsetTop + govde.offsetHeight - 44 + "px";
      }
      if (kutu.hidden === goster) kutu.hidden = !goster;
    }
    kutu.firstChild.addEventListener("click", function (e) {
      e.stopPropagation();
      govde.scrollBy({ top: govde.clientHeight * 0.8, behavior: "smooth" });
    });
    govde.addEventListener("scroll", guncelle, { passive: true });
    if (!window.ResizeObserver) { guncelle(); return; }
    var boy = new ResizeObserver(guncelle);
    function izle() { boy.disconnect(); boy.observe(govde); for (var i = 0; i < govde.children.length; i++) boy.observe(govde.children[i]); }
    izle();
    new MutationObserver(izle).observe(govde, { childList: true });
  }

  /* ---- Ekrandaki gerçek ölçü: ada panelinde sayfa küçültülmüş çerçevede durur ---- */
  function ekran() {
    var o = { en: innerWidth, boy: innerHeight, oran: 1, dikey: innerHeight > innerWidth, dar: innerWidth, gomulu: false };
    try {
      var c = window.frameElement;
      if (c) {
        var ust = window.parent, r = c.getBoundingClientRect();
        var yan = (r.height > r.width) !== (innerHeight > innerWidth);   // tam ekranda çerçeve yan çevrilmiş
        o.gomulu = true;
        o.oran = (yan ? r.height : r.width) / innerWidth || 1;
        o.en = innerWidth * o.oran; o.boy = innerHeight * o.oran;
        o.dikey = !yan && ust.innerHeight > ust.innerWidth; o.dar = ust.innerWidth;
      }
    } catch (e) { /* başka kökten gömülmüş: yalnız kendi penceresine bakar */ }
    return o;
  }

  /* ---- 2) Dikey telefon uyarısı ---- */
  var ANAHTAR = "lise:dikey-devam";
  function devamEdildi() { try { return sessionStorage.getItem(ANAHTAR) === "1"; } catch (e) { return !!window.__dikeyDevam; } }
  function yonUyarisi(o) {
    var v = document.getElementById("yon-uyarisi");
    var gerek = o.dikey && o.dar <= 600 && !devamEdildi();
    if (!gerek) { if (v) v.remove(); return; }
    if (!v) {
      v = document.createElement("div"); v.id = "yon-uyarisi";
      v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-labelledby", "yon-uyarisi-yazi");
      v.innerHTML = '<svg viewBox="0 0 64 64" fill="none" stroke="#191b34" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="8" y="6" width="22" height="38" rx="4" stroke-dasharray="4 4" opacity=".5"/><rect x="20" y="34" width="38" height="22" rx="4" fill="#ffea9f"/>' +
        '<path d="M38 10a16 16 0 0 1 14 14M52 24l4-6M52 24l-7-3"/></svg><p id="yon-uyarisi-yazi"></p><button type="button">Yine de devam edelim</button>';
      v.querySelector("p").textContent = "Daha rahat çalışmak için telefonu yatay çevirelim" + (o.gomulu ? " ya da “Tam ekran” düğmesine basalım." : ".");
      v.querySelector("button").addEventListener("click", function () {
        window.__dikeyDevam = true;
        try { sessionStorage.setItem(ANAHTAR, "1"); } catch (e) { /* saklanamazsa bu açılışta hatırlanır */ }
        v.remove();
      });
      document.body.appendChild(v);
      v.querySelector("button").focus({ preventScroll: true });
    }
    v.style.fontSize = 16 / (o.oran || 1) + "px";   // çerçeve küçültülmüşse yazı ekranda yine 16 px
  }

  /* ---- 3) Yatay telefon ---- */
  function kisaEkran(o, metrik) {
    var c = document.getElementById("cerceve");
    if (!c || c.classList.contains("teksayfa")) return;
    var kisa = !o.dikey && o.boy < 480 && o.en > o.boy;
    if (c.classList.contains("kisa-ekran") !== kisa) c.classList.toggle("kisa-ekran", kisa);
    if (!kisa) return;
    // 600 px sahne + 44 ekran pikseli boyunda gezinme: k·oran·dugme = 44 ve k·(600 + dugme + 6) = pencere boyu
    var k = Math.min(innerWidth / 1280, (innerHeight - 44 / o.oran) / 606);
    var dugme = 44 / (k * o.oran);
    c.style.setProperty("--dokunma", dugme.toFixed(1) + "px");
    c.style.setProperty("--kisa-boy", (606 + dugme).toFixed(1) + "px");
    c.style.transform = "translate(-50%, -50%) scale(" + k + ")";
    c.style.setProperty("--sablon-olcek", k);
    if (metrik) { metrik.scale = k; metrik.etkin = k * (metrik.dpr || 1); }
  }

  function yerlestir() { var o = ekran(); yonUyarisi(o); kisaEkran(o, window.SABLON_GORSEL_METRIK); }
  addEventListener("sablon:goruntu-degisti", yerlestir, true);
  addEventListener("resize", yerlestir);
  try { if (window.frameElement) window.parent.addEventListener("resize", yerlestir); } catch (e) { /* başka kök */ }

  function kur() {
    document.querySelectorAll(".bolum.etkilesim > .kontrol-govde").forEach(panelKur);
    yerlestir();
  }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", kur); else kur();
})();
