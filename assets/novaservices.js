/* ============================================================================
   NOVASERVICES — Helpers partagés (client Supabase, catégories, numéros)
   Chargé après supabase-js (CDN) et novaservices-config.js.
   Aucune fonction ne lève d'erreur bloquante : en cas de configuration
   absente ou de backend injoignable, nsReady() vaut false et chaque page
   affiche son état propre.
   ============================================================================ */
(function () {
  "use strict";

  var CATEGORIES = [
    "Beauté & bien-être",
    "Maison & travaux",
    "Événementiel",
    "Photo & vidéo",
    "Traiteur & cuisine",
    "Transport & déménagement",
    "Cours & coaching",
    "Informatique & tech",
    "Mode & couture",
    "Divers"
  ];

  function configOk() {
    var c = window.NOVASERVICES_CONFIG || {};
    return typeof c.SUPABASE_URL === "string" &&
      c.SUPABASE_URL.indexOf("http") === 0 &&
      c.SUPABASE_URL.indexOf("REMPLACER") < 0 &&
      typeof c.SUPABASE_ANON_KEY === "string" &&
      c.SUPABASE_ANON_KEY.length > 20 &&
      c.SUPABASE_ANON_KEY.indexOf("REMPLACER") < 0;
  }

  var client = null;
  function getClient() {
    if (client) return client;
    if (!configOk() || !window.supabase || !window.supabase.createClient) return null;
    try {
      client = window.supabase.createClient(
        window.NOVASERVICES_CONFIG.SUPABASE_URL,
        window.NOVASERVICES_CONFIG.SUPABASE_ANON_KEY
      );
    } catch (e) { client = null; }
    return client;
  }

  /* 06 12 34 56 78 / +212612345678 -> 212612345678 (format wa.me) */
  function waNumber(raw) {
    var d = String(raw || "").replace(/\D/g, "");
    if (!d) return "";
    if (d.indexOf("00212") === 0) d = d.slice(2);
    if (d.charAt(0) === "0") d = "212" + d.slice(1);
    if (d.indexOf("212") !== 0 && d.length === 9) d = "212" + d;
    return d;
  }

  function telHref(raw) {
    var d = String(raw || "").replace(/[^\d+]/g, "");
    return d ? "tel:" + d : "#";
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  window.NS = {
    CATEGORIES: CATEGORIES,
    configOk: configOk,
    client: getClient,
    waNumber: waNumber,
    telHref: telHref,
    esc: esc
  };
})();
