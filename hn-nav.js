/* HORENOVA — sélecteur de langue pour les pages sans moteur i18n intégré.
   Les pages principales créent leur propre sélecteur (assets/i18n.js ou
   horenova-i18n.js) ; ce script ne s'active que s'il n'y en a aucun.
   Il écrit la même préférence (hn-lang / mihna-lang) que les autres moteurs,
   appliquée immédiatement aux pages traduites et à la navigation suivante. */
(function () {
  "use strict";
  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }
  ready(function () {
    if (document.getElementById("hn-language-control") ||
        document.getElementById("hn-lang-switcher") ||
        document.querySelector(".hn-lang-switcher,.hn-lang")) return;
    var cur = "fr";
    try { cur = localStorage.getItem("hn-lang") || localStorage.getItem("mihna-lang") || cur; } catch (e) {}
    if (["fr", "en", "ar"].indexOf(cur) < 0) cur = "fr";
    var sel = document.createElement("select");
    sel.id = "hn-lang-fallback";
    sel.setAttribute("aria-label", "Langue / Language / اللغة");
    sel.innerHTML = '<option value="fr">FR</option><option value="en">EN</option><option value="ar">عربي</option>';
    sel.value = cur;
    sel.style.cssText = "background:#0b1220;color:#e8dcc0;border:1px solid rgba(201,168,106,.55);" +
      "border-radius:999px;padding:6px 10px;font:600 12.5px Inter,system-ui,sans-serif;cursor:pointer";
    sel.addEventListener("change", function () {
      try {
        localStorage.setItem("hn-lang", sel.value);
        localStorage.setItem("mihna-lang", sel.value);
      } catch (e) {}
      location.reload();
    });
    var host = document.querySelector("header nav, header, nav, .topbar, .hn-nav");
    if (host) { host.appendChild(sel); return; }
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;justify-content:flex-end;padding:10px 14px;background:#0b1220";
    bar.appendChild(sel);
    document.body.insertBefore(bar, document.body.firstChild);
  });
})();
