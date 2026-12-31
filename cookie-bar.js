/* cookie-bar.js: accept-or-decline cookie bar (Dec 30 2026).
   Google Analytics and the Meta Pixel load only after the visitor taps Accept.
   Set up on the script tag, before </head>:
   <script defer src="/cookie-bar.js" data-ga="G-XXXX" data-pixel="123" data-policy="/cookies.html"
           data-avoid="#form,[data-cta]" data-host="example.com" data-retire="old_key"
           data-bg="#161616" data-ink="#ffffff"></script>
   Any element with data-cookie-settings reopens the bar. The language follows <html lang>. */
(function () {
  "use strict";
  var me = document.currentScript, d = me ? me.dataset : {};
  var KEY = "cookie_choice_v1", KEEP = 365 * 864e5;
  var T = {
    en: { t: "May we use cookies?", b: "They show us how the site is used and measure our ads. The site works the same if you decline.",
          p: "Cookie Policy", y: "Accept", n: "Decline", r: "Cookies",
          on: "You accepted cookies.", off: "You declined cookies.", none: "You have not chosen yet." },
    fr: { t: "Pouvons-nous utiliser des témoins (cookies)?", b: "Ils nous permettent de comprendre comment le site est utilisé et de mesurer l’efficacité de nos publicités. Le site fonctionne de la même façon si vous refusez.",
          p: "Politique sur les témoins (en anglais)", y: "Accepter", n: "Refuser", r: "Témoins",
          on: "Vous avez accepté les témoins.", off: "Vous avez refusé les témoins.", none: "Vous n’avez pas encore fait votre choix." },
    es: { t: "¿Podemos utilizar cookies?", b: "Nos permiten saber cómo se utiliza el sitio y medir la eficacia de nuestros anuncios. El sitio funciona igual si las rechaza.",
          p: "Política de cookies (en inglés)", y: "Aceptar", n: "Rechazar", r: "Cookies",
          on: "Ha aceptado las cookies.", off: "Ha rechazado las cookies.", none: "Todavía no ha elegido." },
    pt: { t: "Podemos utilizar cookies?", b: "Mostram-nos como o site é utilizado e medem o desempenho dos nossos anúncios. O site funciona da mesma forma se recusar.",
          p: "Política de cookies (em inglês)", y: "Aceitar", n: "Recusar", r: "Cookies",
          on: "Aceitou os cookies.", off: "Recusou os cookies.", none: "Ainda não fez a sua escolha." }
  };
  var L = T[(document.documentElement.lang || "en").slice(0, 2).toLowerCase()] || T.en;
  var memory = null, running = false, bar = null, opener = null;

  /* ---- the visitor's choice ---- */
  function choice() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && Date.now() - s.t < KEEP) return s.c;
      if (s) localStorage.removeItem(KEY);
    } catch (e) {}
    return memory;
  }
  function remember(c) {
    memory = c;
    try { localStorage.setItem(KEY, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {}
    state();
  }
  function state() {
    var c = choice(), s = c === "accept" ? L.on : c === "decline" ? L.off : L.none;
    Array.prototype.forEach.call(document.querySelectorAll("[data-cookie-state]"), function (e) { e.textContent = s; });
  }

  /* ---- the trackers: nothing here runs before Accept ---- */
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    if (!running) return;
    window.dataLayer.push(arguments);
    var a = arguments, p = a[2] || {};
    if (a[0] === "event" && window.fbq) {
      if (a[1] === "generate_lead") window.fbq("track", "Lead", { content_name: p.lead_route || "", content_category: p.lead_path || "" });
      if (a[1] === "qualified_lead") window.fbq("trackCustom", "QualifiedLead", { lead_start: p.lead_start || "" });
    }
  };
  function add(src) { var s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); }
  function start() {
    if (running) return;
    running = true;
    if (d.ga) {
      window.gtag("consent", "default", { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
      window.gtag("js", new Date());
      window.gtag("config", d.ga);
      add("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(d.ga));
    }
    if (d.pixel && !window.fbq) {
      var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      window._fbq = n; n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      add("https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", d.pixel);
      window.fbq("track", "PageView");
    }
  }
  function sweep() {
    var h = location.hostname.split("."), hosts = [""];
    for (var i = 0; i < h.length - 1; i++) hosts.push("; domain=" + h.slice(i).join("."), "; domain=." + h.slice(i).join("."));
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (/^(_ga|_gid|_gat|_gcl|_fbp|_fbc)/.test(name))
        hosts.forEach(function (x) { document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + x; });
    });
    try { ["lastExternalReferrer", "lastExternalReferrerTime"].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
  }

  /* ---- the bar ---- */
  var CSS = "#cookie-bar{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:var(--cb-bg);color:var(--cb-ink);" +
    "border-top:1px solid rgba(128,128,128,.45);box-shadow:0 -8px 28px rgba(0,0,0,.35);font-size:14px;line-height:1.45;text-align:left;" +
    "padding:12px 16px calc(12px + env(safe-area-inset-bottom));transition:transform .22s ease,visibility .22s}" +
    "#cookie-bar.away{transform:translateY(105%);visibility:hidden}" +
    "#cookie-bar .cb-in{max-width:1080px;margin:0 auto;display:flex;flex-direction:column;gap:10px}" +
    "#cookie-bar p{margin:0;color:inherit;font-size:14px;line-height:1.45}#cookie-bar strong{color:inherit;font-weight:600}" +
    "#cookie-bar a{color:inherit;text-decoration:underline;text-underline-offset:3px}" +
    "#cookie-bar .cb-btns{display:flex;gap:10px}" +
    "#cookie-bar button{flex:1 1 0;min-height:46px;margin:0;padding:10px 18px;border-radius:999px;border:1.5px solid var(--cb-ink);" +
    "background:var(--cb-ink);color:var(--cb-bg);font:inherit;font-weight:600;font-size:15px;line-height:1.2;cursor:pointer}" +
    "#cookie-bar button:hover{opacity:.88}" +
    "#cookie-bar button:focus-visible,#cookie-bar a:focus-visible,[data-cookie-settings]:focus-visible{outline:3px solid #6AA9FF;outline-offset:2px}" +
    "@media(min-width:760px){#cookie-bar .cb-in{flex-direction:row;align-items:center;gap:28px}#cookie-bar p{flex:1}#cookie-bar button{flex:0 0 auto;min-width:126px}}" +
    "@media(prefers-reduced-motion:reduce){#cookie-bar{transition:none}}@media print{#cookie-bar{display:none}}";
  var pad = "";
  function make(tag, text, parent) { var e = document.createElement(tag); if (text) e.textContent = text; parent.appendChild(e); return e; }
  function show(from) {
    if (bar) { bar.classList.remove("away"); if (from) bar.querySelector("button").focus(); return; }
    opener = from || null;
    if (!document.getElementById("cookie-bar-css")) { var s = make("style", CSS, document.head); s.id = "cookie-bar-css"; }
    bar = document.createElement("div");
    bar.id = "cookie-bar"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", L.r);
    bar.style.setProperty("--cb-bg", d.bg || "#161616"); bar.style.setProperty("--cb-ink", d.ink || "#ffffff");
    var box = make("div", "", bar); box.className = "cb-in";
    var p = make("p", "", box);
    make("strong", L.t, p); p.appendChild(document.createTextNode(" " + L.b + " "));
    if (d.policy) { var a = make("a", L.p, p); a.href = d.policy; if (/\(/.test(L.p)) a.hreflang = "en"; }
    var g = make("div", "", box); g.className = "cb-btns";
    [["decline", L.n], ["accept", L.y]].forEach(function (x) {
      var b = make("button", x[1], g); b.type = "button";
      b.addEventListener("click", function () { choose(x[0]); });
    });
    bar.addEventListener("keydown", function (e) { if (e.key === "Escape" && choice()) hide(); });
    document.body.insertBefore(bar, document.body.firstChild);
    room(); tuck();
    if (from) g.firstChild.focus();
  }
  function hide() {
    if (!bar) return;
    bar.parentNode.removeChild(bar); bar = null; document.body.style.paddingBottom = pad;
    if (opener) opener.focus();
    opener = null;
  }
  function room() { if (bar) document.body.style.paddingBottom = bar.offsetHeight + "px"; } /* the page can always scroll clear of the bar */
  /* steps aside while it would sit on a booking button or form */
  function tuck() {
    if (!bar || !d.avoid) return;
    if (opener || bar.contains(document.activeElement)) { bar.classList.remove("away"); return; }
    var top = window.innerHeight - bar.offsetHeight - 6;
    bar.classList.toggle("away", Array.prototype.some.call(document.querySelectorAll(d.avoid), function (e) {
      var r = e.getBoundingClientRect(); return r.height > 0 && r.bottom > top && r.top < window.innerHeight;
    }));
  }
  function choose(c) {
    var was = running;
    remember(c); hide();
    if (c === "accept") start();
    else { sweep(); if (was) location.reload(); } /* reloading is what unloads trackers already running */
  }

  /* ---- start ---- */
  var here = location.hostname.replace(/^www\./, ""), mine = !d.host || d.host === here;
  if (mine && d.retire) { try { d.retire.split(",").forEach(function (k) { localStorage.removeItem(k.trim()); }); } catch (e) {} }
  var now = choice();
  if (now === "accept") start();
  else if (now === "decline" || mine) sweep();

  function ready() {
    pad = document.body.style.paddingBottom;
    state();
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-cookie-settings]");
      if (b) { e.preventDefault(); show(b); }
    });
    var wait = false;
    function later() { if (!wait) { wait = true; requestAnimationFrame(function () { wait = false; tuck(); }); } }
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", function () { room(); later(); });
    window.addEventListener("load", later);
    if (!choice()) show();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
