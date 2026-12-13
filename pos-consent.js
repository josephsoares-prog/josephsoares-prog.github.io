/* pos-consent.js — Proof of Standing's own cookie notice (Dec 12 2026).
   Same consent key as the main site (ci_consent_v1) so fb-lead.js and GA4
   Consent Mode keep working. Styled to the Proof of Standing page: black,
   white text, red accept. Text follows the page language (en/fr/es/pt). */
(function () {
  "use strict";
  var KEY = "ci_consent_v1";
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  var GRANT = { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" };
  var prior = null;
  try { prior = localStorage.getItem(KEY); } catch (e) {}
  if (prior === "granted") { gtag("consent", "update", GRANT); return; }
  if (prior === "denied") { return; }
  var T = {
    en: ["We use cookies to measure visits and improve this page.", "Decline", "Accept"],
    fr: ["Nous utilisons des témoins pour mesurer les visites et améliorer cette page.", "Refuser", "Accepter"],
    es: ["Usamos cookies para medir las visitas y mejorar esta página.", "Rechazar", "Aceptar"],
    pt: ["Usamos cookies para medir as visitas e melhorar esta página.", "Recusar", "Aceitar"]
  };
  var lang = (document.documentElement.getAttribute("lang") || "en").slice(0, 2);
  var t = T[lang] || T.en;
  function apply(state) {
    try { localStorage.setItem(KEY, state); } catch (e) {}
    if (state === "granted") gtag("consent", "update", GRANT);
    var b = document.getElementById("pos-consent"); if (b) b.parentNode.removeChild(b);
  }
  function build() {
    var css = document.createElement("style");
    css.textContent =
      "#pos-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483647;max-width:720px;margin:0 auto;" +
      "background:#0b0b0b;color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:14px 16px;" +
      "display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;" +
      "font:14px/1.45 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5)}" +
      "#pos-consent p{margin:0;flex:1 1 260px;color:rgba(255,255,255,.85)}" +
      "#pos-consent .b{display:flex;gap:8px}" +
      "#pos-consent button{font:700 14px/1 Poppins,system-ui,sans-serif;border-radius:999px;padding:10px 18px;cursor:pointer;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff}" +
      "#pos-consent button.a{background:#E0112B;border-color:#E0112B}";
    document.head.appendChild(css);
    var bar = document.createElement("div");
    bar.id = "pos-consent"; bar.setAttribute("role", "dialog"); bar.setAttribute("aria-label", "Cookies");
    bar.innerHTML = "<p></p><div class='b'><button type='button' class='d'></button><button type='button' class='a'></button></div>";
    bar.querySelector("p").textContent = t[0];
    bar.querySelector(".d").textContent = t[1];
    bar.querySelector(".a").textContent = t[2];
    bar.querySelector(".a").addEventListener("click", function () { apply("granted"); });
    bar.querySelector(".d").addEventListener("click", function () { apply("denied"); });
    document.body.appendChild(bar);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
