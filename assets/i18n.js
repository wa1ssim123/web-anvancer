/* ============================================================================
   HORENOVA — Moteur i18n partagé (FR / EN / AR)
   ----------------------------------------------------------------------------
   Principe : le français est la langue source, présente dans le HTML.
   Le moteur parcourt le DOM, découpe la page en « unités » de texte
   (éléments feuilles ou éléments ne contenant que du texte + des balises
   en ligne type <em>, <a>, <span>…), calcule pour chaque unité une CLÉ
   (le texte français normalisé, balises en ligne sérialisées), puis la
   cherche dans le dictionnaire window.HN_DICT (assets/i18n-dict.js) :
        { "Clé française": ["English translation", "الترجمة العربية"], … }

   La traduction est appliquée PAR FUSION EN PLACE : seuls les nœuds texte
   sont réécrits, les éléments en ligne d'origine (et leurs attributs :
   id, class, href, écouteurs…) sont CONSERVÉS. Les scripts des pages
   gardent donc leurs références intactes (ex. le compteur #quoteCount
   de la page Tech, mis à jour par le script de devis).
   L'original français est mémorisé pour revenir au FR à tout moment.
   Un MutationObserver (childList + characterData) retraduit tout contenu
   injecté ou modifié ensuite par les scripts (démos, planning, boutique…).

   Sont volontairement EXCLUS (données, pas interface) :
   - les <option> des <select> : leur texte sert de VALEUR métier
     (ex. rôles du planning stockés dans les données + couleurs associées,
     type d'établissement envoyé dans la demande de devis) ;
   - les <textarea> (valeur de saisie), scripts, styles, SVG.
   ============================================================================ */
(function () {
  "use strict";

  var LS_KEY = "hn-lang";
  var LANGS = ["fr", "en", "ar"];
  var lang = "fr";
  try {
    var saved = localStorage.getItem(LS_KEY);
    if (LANGS.indexOf(saved) >= 0) lang = saved;
  } catch (e) { /* stockage indisponible : FR par défaut */ }

  var DICT = window.HN_DICT || {};

  /* Balises « en ligne » autorisées à l'intérieur d'une unité. */
  var INLINE = { A: 1, EM: 1, STRONG: 1, SPAN: 1, B: 1, I: 1, SMALL: 1, SUP: 1, SUB: 1, U: 1, BR: 1, ABBR: 1, MARK: 1, TIME: 1, CODE: 1, S: 1 };
  /* Balises jamais traduites (code, données, saisie). */
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, OPTION: 1, SELECT: 1, SVG: 1, IFRAME: 1, TEMPLATE: 1, CANVAS: 1, VIDEO: 1, AUDIO: 1 };
  /* Attributs traduisibles. */
  var ATTRS = ["placeholder", "title", "alt", "aria-label"];

  var origHTML = new WeakMap();   /* élément -> innerHTML français d'origine */
  var origAttr = new WeakMap();   /* élément -> {attribut: valeur française} */
  var touched = [];               /* éléments modifiés (pour restaurer le FR) */
  var origTitle = null;
  var applying = false;
  var observer = null;

  function norm(s) { return String(s).replace(/\s+/g, " ").trim(); }

  function isSkipped(el) {
    return SKIP[el.tagName] || el.hasAttribute("data-hn-skip") || (el.closest && el.closest("[data-hn-skip]"));
  }

  /* Sérialise un nœud en ligne : <tag class=".." href="..">…</tag> */
  function serNode(n) {
    if (n.nodeType === 3) return n.textContent;
    if (n.nodeType !== 1) return "";
    var tag = n.tagName.toLowerCase();
    if (tag === "br") return " <br> ";
    var attrs = "";
    var cls = n.getAttribute && n.getAttribute("class");
    var href = n.getAttribute && n.getAttribute("href");
    var style = n.getAttribute && n.getAttribute("style");
    var target = n.getAttribute && n.getAttribute("target");
    if (cls) attrs += ' class="' + cls + '"';
    if (href) attrs += ' href="' + href + '"';
    if (style) attrs += ' style="' + style + '"';
    if (target) attrs += ' target="' + target + '"';
    var inner = "";
    for (var i = 0; i < n.childNodes.length; i++) inner += serNode(n.childNodes[i]);
    return "<" + tag + attrs + ">" + inner + "</" + tag + ">";
  }

  /* Clé d'une unité : texte normalisé, balises en ligne sérialisées. */
  function keyOf(el) {
    var s = "";
    for (var i = 0; i < el.childNodes.length; i++) s += serNode(el.childNodes[i]);
    return norm(s);
  }

  function hasText(el) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.textContent.trim()) return true;
    }
    return false;
  }

  function hasElementChild(el) {
    for (var i = 0; i < el.childNodes.length; i++) if (el.childNodes[i].nodeType === 1) return true;
    return false;
  }

  /* Un élément est-il une unité traduisible à lui seul ? */
  function isUnitEl(el) {
    if (!el || el.nodeType !== 1 || isSkipped(el)) return false;
    var elKids = 0, allInline = true;
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 1) {
        elKids++;
        if (!INLINE[n.tagName] || isSkipped(n)) allInline = false;
      }
    }
    if (!hasText(el)) return false;
    return elKids === 0 || allInline;
  }

  /* Découpe le DOM en unités traduisibles. */
  function collect(root, out) {
    if (!root || root.nodeType !== 1) return out;
    if (isSkipped(root)) return out;
    if (isUnitEl(root)) { out.push(root); return out; }
    for (var i = 0; i < root.childNodes.length; i++) {
      var n = root.childNodes[i];
      if (n.nodeType === 1) collect(n, out);
    }
    return out;
  }

  function tr(key) {
    var e = DICT[key];
    if (!e) return null;
    /* Fichiers dictionnaire séparés par langue : l'entrée ne contient que la
       langue chargée, toujours à l'index 0. L'ancien fichier combiné garde
       le format [EN, AR]. */
    if (window.HN_DICT_LANG) return e[0];
    return lang === "en" ? e[0] : e[1];
  }

  function refreshDict() { DICT = window.HN_DICT || {}; }

  /* Charge à la demande le dictionnaire de la langue cible (un fichier par
     langue, au lieu des 223 Ko combinés). */
  var dictLoading = {};
  function loadDict(l, done) {
    if (window.HN_DICT_LANG === l || dictLoading[l]) { if (done) done(); return; }
    dictLoading[l] = true;
    var s = document.createElement("script");
    s.src = "/assets/i18n-dict-" + l + ".js";
    s.onload = function () { refreshDict(); if (done) done(); };
    s.onerror = function () { if (done) done(); };
    document.head.appendChild(s);
  }

  function markTouched(el) {
    if (touched.indexOf(el) < 0) touched.push(el);
  }

  /* ----- Fusion en place : réécrit les textes sans remplacer les nœuds ----- */

  function significantNodes(el) {
    var out = [];
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 || n.nodeType === 1) out.push(n);
    }
    return out;
  }

  /* Aligne les enfants de target sur ceux du modèle (fragment parsé) :
     texte->texte (copie), élément->élément (récursion, attributs d'origine
     conservés). Renvoie false si les structures ne correspondent pas. */
  function mergeChildren(target, srcParent) {
    var t = significantNodes(target);
    var s = significantNodes(srcParent);
    if (t.length !== s.length) return false;
    for (var i = 0; i < t.length; i++) {
      if (t[i].nodeType !== s[i].nodeType) return false;
      if (t[i].nodeType === 1 && t[i].tagName !== s[i].tagName) return false;
    }
    for (var j = 0; j < t.length; j++) {
      if (t[j].nodeType === 3) {
        if (t[j].textContent !== s[j].textContent) t[j].textContent = s[j].textContent;
      } else if (t[j].tagName !== "BR") {
        if (!mergeChildren(t[j], s[j])) return false;
      }
    }
    return true;
  }

  /* Applique un HTML (traduction ou original) à une unité, en place. */
  function setUnitHTML(el, html) {
    if (!hasElementChild(el)) {
      var tmp = document.createElement("template");
      tmp.innerHTML = html;
      var txt = tmp.content.textContent;
      if (el.textContent !== txt) el.textContent = txt;
      return;
    }
    var tpl = document.createElement("template");
    tpl.innerHTML = html;
    if (!mergeChildren(el, tpl.content)) {
      if (el.innerHTML !== html) el.innerHTML = html; /* repli si structure divergente */
    }
  }

  function applyUnit(el) {
    var k = keyOf(el);
    if (!k) return;
    var t = tr(k);
    if (t == null) return;
    if (!origHTML.has(el)) origHTML.set(el, el.innerHTML);
    markTouched(el);
    setUnitHTML(el, t);
  }

  /* ---------------- Attributs ---------------- */

  function applyAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var name = ATTRS[i];
      if (!el.hasAttribute || !el.hasAttribute(name)) continue;
      var cur = el.getAttribute(name);
      var store = origAttr.get(el) || {};
      var fr = store[name] != null ? store[name] : cur;
      var t = tr(norm(fr));
      if (t != null) {
        if (store[name] == null) { store[name] = cur; origAttr.set(el, store); markTouched(el); }
        if (cur !== t) el.setAttribute(name, t);
      }
    }
    if (el.tagName === "INPUT") {
      var type = (el.getAttribute("type") || "").toLowerCase();
      if (type === "submit" || type === "button" || type === "reset") {
        var v = el.getAttribute("value");
        if (v) {
          var st = origAttr.get(el) || {};
          var frv = st.value != null ? st.value : v;
          var tv = tr(norm(frv));
          if (tv != null) {
            if (st.value == null) { st.value = v; origAttr.set(el, st); markTouched(el); }
            if (v !== tv) el.setAttribute("value", tv);
          }
        }
      }
    }
  }

  function applyRoot(root) {
    if (lang === "fr" || !root || root.nodeType !== 1) return;
    var units = collect(root, []);
    for (var i = 0; i < units.length; i++) applyUnit(units[i]);
    var scope = [root];
    if (root.querySelectorAll) {
      var q = root.querySelectorAll("[placeholder],[title],[alt],[aria-label],input[type=submit],input[type=button],input[type=reset]");
      for (var j = 0; j < q.length; j++) scope.push(q[j]);
    }
    for (var s = 0; s < scope.length; s++) {
      if (!isSkipped(scope[s])) applyAttrs(scope[s]);
    }
    if (origTitle === null) origTitle = document.title;
    var tt = tr(norm(origTitle));
    if (tt != null && document.title !== tt) document.title = tt;
  }

  function restoreAll() {
    for (var i = 0; i < touched.length; i++) {
      var el = touched[i];
      if (!el.isConnected) continue;
      if (origHTML.has(el)) setUnitHTML(el, origHTML.get(el));
      var st = origAttr.get(el);
      if (st) for (var name in st) el.setAttribute(name, st[name]);
    }
    touched = [];
    if (origTitle !== null) document.title = origTitle;
  }

  /* ---------------- Sélecteur de langue ---------------- */

  var CSS = [
    ".hn-langsw{display:inline-flex;align-items:center;gap:2px;flex:0 0 auto;margin-inline-start:.8rem;",
    "background:rgba(9,17,23,.55);border:1px solid rgba(245,230,199,.28);border-radius:999px;padding:3px;",
    "backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font-family:Inter,ui-sans-serif,system-ui,sans-serif}",
    ".hn-langsw button{appearance:none;border:0;background:transparent;color:#f5e6c7;cursor:pointer;",
    "font-size:.78rem;font-weight:600;letter-spacing:.04em;line-height:1;padding:.42rem .6rem;border-radius:999px;min-width:2.2rem}",
    ".hn-langsw button:hover{background:rgba(245,230,199,.14)}",
    ".hn-langsw button.on{background:#a8f3bb;color:#091117}",
    ".hn-langsw .sep{width:1px;height:1rem;background:rgba(245,230,199,.25)}",
    ".hn-langsw.fixed{position:fixed;top:.7rem;inset-inline-end:.7rem;z-index:9999;margin:0}",
    /* Mobile : en pastille flottante sous le header (les headers sont trop chargés
       à 390 px — marque + devis + accueil — la pastille y serait rognée) */
    "@media(max-width:760px){.hn-langsw{position:fixed;top:4.5rem;inset-inline-end:.6rem;z-index:9998;margin:0;box-shadow:0 8px 26px rgba(0,0,0,.4)}}",
    /* Arabe : pas d'espacement entre lettres (casse l'écriture liée) */
    "[dir=rtl] .eyebrow,[dir=rtl] .sec-label,[dir=rtl] .brand,[dir=rtl] nav,[dir=rtl] .hn-langsw button{letter-spacing:0}",
    "html[lang=ar] body{font-family:'Segoe UI',Tahoma,Arial,ui-sans-serif,system-ui,sans-serif}",
    "html[lang=ar] h1,html[lang=ar] h2,html[lang=ar] h3,html[lang=ar] .brand{font-family:'Amiri','Traditional Arabic','Segoe UI',Tahoma,Georgia,serif}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("hn-i18n-css")) return;
    var st = document.createElement("style");
    st.id = "hn-i18n-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function injectSwitcher() {
    if (document.querySelector(".hn-langsw")) return;
    var sw = document.createElement("div");
    sw.className = "hn-langsw";
    sw.setAttribute("data-hn-skip", "");
    sw.setAttribute("role", "group");
    sw.setAttribute("aria-label", "Language / Langue / اللغة");
    sw.innerHTML =
      '<button type="button" data-l="fr" title="Français">FR</button><span class="sep"></span>' +
      '<button type="button" data-l="ar" title="العربية">ع</button><span class="sep"></span>' +
      '<button type="button" data-l="en" title="English">EN</button>';
    var host = document.querySelector("header .wrap") || document.querySelector("header");
    if (host) {
      host.appendChild(sw);
    } else {
      sw.classList.add("fixed");
      document.body.appendChild(sw);
    }
    sw.addEventListener("click", function (ev) {
      var b = ev.target.closest("button[data-l]");
      if (b) setLang(b.getAttribute("data-l"));
    });
    markActive();
  }

  function markActive() {
    var btns = document.querySelectorAll(".hn-langsw button");
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle("on", btns[i].getAttribute("data-l") === lang);
    }
  }

  /* ---------------- Bascule de langue ---------------- */

  function setLang(l) {
    if (LANGS.indexOf(l) < 0) return;
    if (l !== "fr" && window.HN_DICT_LANG !== l) {
      loadDict(l, function () { setLang(l); });
      return;
    }
    stopObserver();
    if (l === "fr") {
      lang = "fr";
      restoreAll();
    } else {
      restoreAll();
      lang = l;
      applyRoot(document.body);
    }
    document.documentElement.lang = l;
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    try { localStorage.setItem(LS_KEY, l); } catch (e) {}
    markActive();
    startObserver();
  }

  /* Remonte au plus proche ancêtre « unité » et le retraduit. */
  function retranslateFrom(node) {
    var el = node && node.nodeType === 3 ? node.parentElement : node;
    var guard = 0;
    while (el && el !== document.body && guard++ < 12) {
      if (isUnitEl(el)) { applyUnit(el); return; }
      el = el.parentElement;
    }
  }

  function startObserver() {
    if (observer || lang === "fr" || !document.body) return;
    observer = new MutationObserver(function (muts) {
      if (applying) return;
      applying = true;
      try {
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (m.type === "characterData") {
            retranslateFrom(m.target);
          } else {
            for (var j = 0; j < m.addedNodes.length; j++) {
              var n = m.addedNodes[j];
              if (n.nodeType === 1) { applyRoot(n); retranslateFrom(n); }
              else if (n.nodeType === 3) retranslateFrom(n);
            }
          }
        }
      } catch (e) {}
      applying = false;
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function stopObserver() {
    if (observer) { observer.disconnect(); observer = null; }
  }

  /* ---------------- Démarrage ---------------- */

  function boot() {
    injectCSS();
    injectSwitcher();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (lang !== "fr") {
      applyRoot(document.body);
      startObserver();
    }
    document.documentElement.classList.remove("hn-pre");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  /* Exposé pour tests / ré-application du système sur d'autres pages. */
  window.HN_I18N = {
    setLang: setLang,
    getLang: function () { return lang; },
    collect: collect,
    keyOf: keyOf,
    applyRoot: applyRoot,
    dict: DICT
  };
})();
