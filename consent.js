/* consent.js — self-hosted consent gate for GA4 (Google Consent Mode v2)
   Law 25 / PIPEDA compliant: analytics denied by default until the visitor accepts.
   No third-party SaaS. Bilingual EN/FR. Choice persisted in localStorage. */
(function () {
  "use strict";
  var KEY = "ci_consent_v1";
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }

  var prior = null;
  try { prior = localStorage.getItem(KEY); } catch (e) {}

  if (prior === "granted") {
    gtag("consent", "update", { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
    return; // already decided, no banner
  }
  if (prior === "denied") { return; } // stays denied by default, no banner

  function apply(state) {
    try { localStorage.setItem(KEY, state); } catch (e) {}
    if (state === "granted") {
      gtag("consent", "update", { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
    }
    var b = document.getElementById("ci-consent"); if (b) b.parentNode.removeChild(b);
  }

  function build() {
    var css = document.createElement("style");
    css.textContent =
      "#ci-consent{position:fixed;left:0;right:0;bottom:0;z-index:2147483647;background:#0A3161;color:#F2EFE9;" +
      "font-family:'Source Sans 3',system-ui,Arial,sans-serif;font-size:14px;line-height:1.45;" +
      "border-top:2px solid #D4AF37;box-shadow:0 -6px 24px rgba(0,0,0,.35)}" +
      "#ci-consent .ci-wrap{max-width:1080px;margin:0 auto;padding:16px 20px;display:flex;gap:18px;align-items:center;flex-wrap:wrap;justify-content:space-between}" +
      "#ci-consent p{margin:0;flex:1 1 460px;min-width:260px}" +
      "#ci-consent a{color:#D4AF37;text-decoration:underline}" +
      "#ci-consent .ci-btns{display:flex;gap:10px;flex:0 0 auto}" +
      "#ci-consent button{font:inherit;font-weight:600;cursor:pointer;border-radius:3px;padding:9px 18px;border:1px solid #D4AF37}" +
      "#ci-consent .ci-accept{background:#D4AF37;color:#0A3161}" +
      "#ci-consent .ci-decline{background:transparent;color:#F2EFE9}" +
      "#ci-consent .ci-short{display:none}" +
      "@media(max-width:640px){#ci-consent .ci-long{display:none}#ci-consent .ci-short{display:inline}" +
      "#ci-consent{font-size:13px}#ci-consent .ci-wrap{padding:10px 14px;gap:8px}#ci-consent p{flex:1 1 100%;min-width:0}" +
      "#ci-consent .ci-btns{width:100%;gap:8px}#ci-consent button{flex:1;padding:10px 8px;min-height:44px}}";
    document.head.appendChild(css);

    var bar = document.createElement("div");
    bar.id = "ci-consent";
    bar.setAttribute("role", "dialog");
    bar.setAttribute("aria-label", "Cookie consent / Consentement aux témoins");
    bar.innerHTML =
      '<div class="ci-wrap">' +
      '<p><span class="ci-long">We use analytics cookies to understand site usage. You can accept or decline. ' +
      '<span lang="fr">&mdash; Nous utilisons des t&eacute;moins d&rsquo;analyse pour comprendre l&rsquo;utilisation du site. Vous pouvez accepter ou refuser.</span></span>' +
      '<span class="ci-short">We use analytics cookies. <span lang="fr">/ Nous utilisons des t&eacute;moins d&rsquo;analyse.</span></span> ' +
      '<a href="/cookies.html">Details / D&eacute;tails</a></p>' +
      '<div class="ci-btns">' +
      '<button type="button" class="ci-decline">Decline / Refuser</button>' +
      '<button type="button" class="ci-accept">Accept / Accepter</button>' +
      '</div></div>';
    document.body.appendChild(bar);
    bar.querySelector(".ci-accept").addEventListener("click", function () { apply("granted"); });
    bar.querySelector(".ci-decline").addEventListener("click", function () { apply("denied"); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();

/* ---------------------------------------------------------------------------
   Nav + footer unification — added 2026-08-19 (audit item 10).

   One canonical nav, one canonical footer, applied at runtime to every page
   that loads this script. Rewrites .navlinks in place (structure already
   consistent site-wide) and the last <footer> on the page. Skips book.html,
   whose 2-link nav is deliberate (RoD-2026-08-18 do-not-touch), and any page
   with no .navlinks / <footer> (redirects, the imprint/welcome/French pages,
   which carry their own minimal chrome by design).
   --------------------------------------------------------------------------- */
(function () {
  "use strict";
  var PATH = location.pathname.replace(/^\/+/, "");
  /* book.html / livre.html used to keep their own custom nav and footer
     (RoD-2026-08-18). Reversed 2026-09-28 — Joseph flagged the Book page's
     menu as visibly different from the rest of the site (different links,
     a bolted-on "Reserve the book" nav button, and a left-positioned
     language pill instead of the standard right-aligned one) and asked for
     one uniform menu everywhere. Both pages now take the same unified nav
     and footer as every other page; their own hero CTA still carries the
     book-specific "Reserve your copy" ask. */
  var KEEP_OWN_CHROME = false;

  var LANG = (document.documentElement.getAttribute("lang") || "en").toLowerCase();
  var IS_FR = LANG.indexOf("fr") === 0;

  var NAV_HTML =
    '<a href="/index.html">Home</a>' +
    '<a href="/book.html">Book</a>' +
    '<div class="navdrop"><a href="/intelligence.html">Corridor Intelligence</a><div class="navdrop-menu">' +
    '<a href="/podcast.html">Podcast</a><a href="/brief/">Briefs</a><a href="/dispatch.html">Dispatches</a><a href="/writing.html">Writing</a></div></div>' +
    '<a href="/media.html">About</a>' +
    '<a class="cta" href="/subscribe.html">Subscribe</a>';

  var NAV_HTML_FR =
    '<a href="/accueil.html">Accueil</a>' +
    '<a href="/livre.html">Livre</a>' +
    '<div class="navdrop"><a href="/intelligence-fr.html">Corridor Intelligence</a><div class="navdrop-menu">' +
    '<a href="/podcast-fr.html">Balado</a><a href="https://brief-fr.josephsoares.com/">Breffages</a><a href="/dispatch-fr.html">D&eacute;p&ecirc;ches</a><a href="/writing-fr.html">&Eacute;crits</a></div></div>' +
    '<a href="/media-fr.html">&Agrave; propos</a>' +
    '<a class="cta" href="/abonnement.html">S&rsquo;abonner</a>';

  var FOOTER_HTML =
    '<div class="wrap">' +
    '<div class="disc">' +
    '<span style="display:block;margin-top:10px;font-style:normal;font-size:14px;letter-spacing:.02em;opacity:.8">&copy; 2026 Joseph Soares &amp; Co.</span>' +
    '<span class="related" style="display:block;margin-top:8px;font-size:13px;opacity:.75">Related companies: <a href="https://ibprom.com/">IBPROM Corp.</a> &middot; <a href="https://campuscorridor.ca/">Capital Corridor Campus</a> &middot; <a href="https://proofofstanding.com/">Proof of Standing</a></span></div>' +
    '<div class="soc ci-soc">' +
    '<div class="ci-socrow">' +
    '<a href="https://www.youtube.com/@corridorintelligence?sub_confirmation=1" title="Corridor Intelligence &mdash; English channel">YouTube (EN)</a>' +
    '<a href="https://www.youtube.com/@LeCorridorIntelligence?sub_confirmation=1" title="Le Corridor Intelligence &mdash; cha&icirc;ne fran&ccedil;aise">YouTube (FR)</a>' +
    '<a href="https://www.linkedin.com/in/soaresjoseph/">LinkedIn</a>' +
    '<a href="https://x.com/JosephSoares">X</a>' +
    '<a href="https://www.instagram.com/soaresjoseph/">Instagram</a>' +
    '</div>' +
    '<div class="ci-socrow">' +
    '<a href="mailto:info@josephsoares.com">info@josephsoares.com</a>' +
    '<a href="/privacy.html">Privacy</a>' +
    '<a href="/terms.html">Terms</a>' +
    '<a href="/cookies.html">Cookies</a>' +
    '</div>' +
    '</div></div>';

  var FOOTER_HTML_FR =
    '<div class="wrap">' +
    '<div class="disc">' +
    '<span style="display:block;margin-top:10px;font-style:normal;font-size:14px;letter-spacing:.02em;opacity:.8">&copy; 2026 Joseph Soares &amp; Co.</span>' +
    '<span class="related" style="display:block;margin-top:8px;font-size:13px;opacity:.75">Entreprises associ&eacute;es : <a href="https://ibprom.com/index-fr.html">IBPROM Corp.</a> &middot; <a href="https://campuscorridor.ca/">Campus du Corridor de la Capitale</a> &middot; <a href="https://proofofstanding.com/proof-of-standing-fr.html">Proof of Standing</a></span></div>' +
    '<div class="soc ci-soc">' +
    '<div class="ci-socrow">' +
    '<a href="https://www.youtube.com/@LeCorridorIntelligence?sub_confirmation=1" title="Le Corridor Intelligence &mdash; cha&icirc;ne fran&ccedil;aise">YouTube (fran&ccedil;ais)</a>' +
    '<a href="https://www.youtube.com/@corridorintelligence?sub_confirmation=1" title="Corridor Intelligence &mdash; English channel">YouTube (anglais)</a>' +
    '<a href="https://www.linkedin.com/in/soaresjoseph/">LinkedIn</a>' +
    '<a href="https://x.com/JosephSoares">X</a>' +
    '<a href="https://www.instagram.com/soaresjoseph/">Instagram</a>' +
    '</div>' +
    '<div class="ci-socrow">' +
    '<a href="mailto:info@josephsoares.com">info@josephsoares.com</a>' +
    '<a href="/privacy.html">Confidentialit&eacute;</a>' +
    '<a href="/terms.html">Conditions</a>' +
    '<a href="/cookies.html">T&eacute;moins</a>' +
    '</div>' +
    '</div></div>';

  /* Proof of Standing credit, bottom centre of every page (standing order 2026-12-18).
     Re-added after the footer swap, which used to wipe it. */
  var POS_HTML = '<div class="pos-credit" style="clear:both;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;width:100%;box-sizing:border-box;margin:0;padding:28px 16px 32px;margin-top:36px;border-top:1px solid rgba(212,175,55,.28);text-align:center"><a href="https://proofofstanding.com" target="_blank" rel="noopener" aria-label="Designed by Proof of Standing" style="display:inline-flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px;margin:0;padding:6px 0;color:inherit;text-decoration:none;border:0;background:none;opacity:.88;line-height:1"><span style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:inherit;font-weight:500"><span>Designed by</span></span><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 120" aria-hidden="true" focusable="false" style="display:block;height:28px;width:auto;max-width:100%;flex:none"><rect x="4" y="8" width="104" height="104" rx="14" fill="#E0112B"/><rect x="33" y="30" width="46" height="8" rx="2" fill="#FFFFFF"/><rect x="44" y="38" width="24" height="46" fill="#FFFFFF"/><rect x="27" y="84" width="58" height="10" rx="2" fill="#FFFFFF"/><rect x="50" y="44" width="4" height="34" fill="#E0112B"/><rect x="58" y="44" width="4" height="34" fill="#E0112B"/><text x="132" y="50" font-family="Poppins, Inter, Arial, sans-serif" font-weight="600" font-size="22" letter-spacing="7" fill="currentColor">PROOF OF</text><text x="129" y="100" font-family="Poppins, Inter, Arial, sans-serif" font-weight="800" font-size="50" letter-spacing="1" fill="currentColor">STANDING</text></svg></a></div>';

  /* Language toggle. Derived from the hreflang alternates already in <head>,
     so any page that declares a twin gets the toggle with no per-page edit.
     Renders nothing when the page has no counterpart. */
  function altPath(hl) {
    var l = document.querySelector('link[rel="alternate"][hreflang="' + hl + '"]');
    if (!l) return null;
    var href = l.getAttribute("href") || "";
    if (!href) return null;
    var p;
    try { p = new URL(href, location.origin).pathname; } catch (e) { return null; }
    return p.replace(/^\/+/, "") === PATH ? null : p;
  }

  function toggleHTML() {
    return ""; /* 2026-12-19: no language button; the site follows the visitor's browser language (see autoLang below) */
    var target = IS_FR ? altPath("en") : (altPath("fr-CA") || altPath("fr"));
    if (!target) return "";
    var label = IS_FR ? "EN" : "FR";
    var title = IS_FR ? "Read this page in English" : "Lire cette page en fran&ccedil;ais";
    return '<a class="lang" href="' + target + '" hreflang="' + (IS_FR ? "en" : "fr-CA") +
           '" title="' + title + '" aria-label="' + title + '">' + label + '</a>';
  }


  /* CSS for the chrome this script injects — the dropdown nav and the two-line
     footer link block. Injected here so every page picks it up without a
     per-page CSS edit. Idempotent: guarded on its own element id. */
  function navCSS() {
    if (document.getElementById("ci-footcss")) return;
    var st = document.createElement("style");
    st.id = "ci-footcss";
    st.textContent =
      /* Dropdown nav styling. The nav markup above is injected at runtime, so any page
         that never carried .navdrop rules in its own inline <style> rendered the
         Intelligence submenu inline and unstyled. Shipping the rules alongside the nav
         that needs them keeps the two from drifting apart again. Added 2026-09-13. */
      ".navdrop{position:relative}" +
      ".navdrop-menu{display:none;position:absolute;top:100%;left:0;background:var(--panel2,#072244);" +
      "border:1px solid var(--line,rgba(242,239,233,.12));border-radius:3px;padding:10px 0;min-width:150px;z-index:30}" +
      ".navdrop:hover .navdrop-menu,.navdrop:focus-within .navdrop-menu{display:block}" +
      ".navdrop-menu a{display:block;padding:8px 18px;white-space:nowrap}" +
      "@media(max-width:880px){.navdrop{width:100%}" +
      ".navdrop-menu{display:block;position:static;border:0;box-shadow:none;padding:0;background:transparent}" +
      ".navdrop-menu a{text-align:center}}" +
      "footer .ci-soc{display:flex;flex-direction:column;align-items:flex-end;gap:12px}" +
      "footer .ci-socrow{display:flex;flex-wrap:wrap;gap:22px;justify-content:flex-end}" +
      "footer .ci-soc a{margin-left:0}" +
      "@media(max-width:880px){footer .ci-soc{align-items:center;width:100%}" +
      "footer .ci-socrow{justify-content:center;gap:18px}}" +
      /* Mobile nav collapse — added 2026-09-14. The nav markup is injected at runtime, but the CSS
         that collapses it behind the hamburger below 880px lived only in each page's own inline
         <style>. Pages that never carried it rendered the full nav as a ~1300px flex row and blew
         the page out sideways on every phone — sprint-30-jours.html overflowed by 978px,
         media-fr.html by 732px. Shipping the rules with the nav that needs them is the same fix
         as the dropdown CSS above, and it covers pages that do not exist yet. */
      "@media(max-width:880px){" +
      "nav .wrap{position:relative}" +
      ".menutoggle{display:flex;flex-direction:column;gap:5px;background:none;border:0;cursor:pointer;padding:10px 6px}" +
      ".menutoggle span{display:block;width:24px;height:2px;background:var(--bone,#F2EFE9)}" +
      ".navlinks{display:none;position:absolute;top:100%;left:0;right:0;flex-direction:column;align-items:stretch;" +
      "gap:0;background:var(--panel2,#0a2c58);border-bottom:1px solid var(--line,rgba(242,239,233,.12));padding:8px 0}" +
      ".navlinks.open{display:flex}" +
      ".navlinks a{text-align:center;padding:14px 20px}}";
    document.head.appendChild(st);
    langCSS();
  }

  /* The language pill and the table wrapper are the only chrome a page needs when it
     keeps its own nav and footer, so they live in their own style block. navCSS()
     calls this too, so every other page is unchanged. Idempotent on its own id. */
  function langCSS() {
    if (document.getElementById("ci-langcss")) return;
    var st = document.createElement("style");
    st.id = "ci-langcss";
    st.textContent =
      /* A table wider than the screen is the other common cause of sideways scroll. */
      ".ci-tscroll{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}" +
      /* Mobile language pill — added 2026-09-14. The language toggle is rendered
         into .navlinks, which collapses behind the hamburger below 880px, so on a
         phone the FR/EN control was invisible until the reader opened the menu and
         scrolled past nine items to the last one. These rules surface a copy in the
         nav bar itself, beside the hamburger, and hide the in-menu copy so exactly
         one is shown at any width. */
      ".ci-langmob{display:none;align-items:center;justify-content:center;margin-left:auto;margin-right:14px;" +
      "padding:5px 6px;border:0;color:var(--gold,#D4AF37);" +
      "font-family:'Oswald','Source Sans 3',system-ui,sans-serif;font-size:12px;font-weight:500;letter-spacing:.12em;" +
      "line-height:1;text-decoration:none}" +
      /* A page that keeps its own nav gets no in-menu copy of the toggle, so its pill
         is the only control and has to show at every width, not just on a phone. */
      ".ci-langmob.ci-langalways{display:inline-flex}" +
      "@media(max-width:880px){.ci-langmob{display:inline-flex}" +
      "body.ci-langmob-on .navlinks .lang{display:none}}" +
      /* Prominent language button - 2026-10-31 (Joseph's request). A solid gold box with navy
         text so FR/EN reads as a control, not a nav word. Gold, not red: it is the site's
         button colour, and red reads as an error on navy. !important beats the per-page
         inline nav styles. */
      ".navlinks a.lang,a.lang.ci-langmob{background:#D4AF37!important;color:#0A3161!important;" +
      "border:1px solid #D4AF37!important;border-radius:3px!important;padding:8px 14px!important;" +
      "font-weight:600!important;letter-spacing:.14em!important;min-width:44px;min-height:36px;" +
      "box-sizing:border-box;text-align:center;justify-content:center}" +
      ".navlinks a.lang:hover,a.lang.ci-langmob:hover{background:#E6C860!important;border-color:#E6C860!important}";
    document.head.appendChild(st);
  }

  /* Mounts a second copy of the language toggle as a direct child of nav .wrap,
     ahead of the hamburger button, so it is visible on a phone without opening
     the menu. The CSS above shows exactly one of the two at any width, and the
     whole thing renders nothing on a page with no declared twin. */
  function mountMobileToggle() {
    /* A few pages carry a <header> instead of a <nav>. The imprint pages are the pair that
       matters: corridor-house.html and maison-corridor.html each declared the other and
       still had no way to reach it, because there was no nav to hang the control on.
       Fall back to the header's wrap so they get the control too. */
    var wrap = document.querySelector("nav .wrap") || document.querySelector("header .wrap");
    if (!wrap) return;
    var old = wrap.querySelector(".ci-langmob");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var html = toggleHTML();
    if (!html) return;
    langCSS();
    var holder = document.createElement("div");
    holder.innerHTML = html;
    var a = holder.firstChild;
    if (!a) return;
    /* Show the pill at every width whenever this is the only copy of the toggle on the
       page: a page that keeps its own nav, or one with no .navlinks menu to hold the other. */
    var soleCopy = KEEP_OWN_CHROME || !document.querySelector(".navlinks");
    a.className = "lang ci-langmob" + (soleCopy ? " ci-langalways" : "");
    var burger = wrap.querySelector(".menutoggle,.bkburger");
    if (burger) wrap.insertBefore(a, burger); else wrap.appendChild(a);
    if (document.body) document.body.className += " ci-langmob-on";
  }

  /* A table wider than its container makes the whole page scroll sideways. Wrap it so the
     table scrolls inside its own box instead. Idempotent: guarded on the wrapper's class. */
  function wrapWideTables() {
    var ts = document.querySelectorAll("table"), i, t, host, d;
    for (i = 0; i < ts.length; i++) {
      t = ts[i]; host = t.parentNode;
      if (!host || host.className === "ci-tscroll") continue;
      if (t.scrollWidth <= host.clientWidth + 2) continue;
      langCSS();
      d = document.createElement("div"); d.className = "ci-tscroll";
      host.insertBefore(d, t); d.appendChild(t);
    }
  }


  /* ------------------------------------------------------------------
     BOOK PURCHASE PATH - single point of control.

     Every buy button on the site renders from BOOK_BUY below. To put the
     book on sale everywhere, fill in the two URLs and nothing else changes.

     Amazon's rules, which decide what is possible before launch day:
       - Kindle ebook CAN be put on pre-order. Doing so makes the Amazon
         detail page live immediately with a "Pre-order" button, so the
         ebook URL could be filled in before release.
       - Paperback CANNOT be pre-ordered. KDP keeps the detail page hidden
         until the release date, so the paperback URL exists only after release.

     Any page gets the buttons by carrying an empty <div data-book-buy></div>.
     ------------------------------------------------------------------ */
  var BOOK_BUY = {
    ebook: "https://www.amazon.com/dp/B0HNDZXSHK",  // Kindle edition on Amazon (live)
    paperback: "",    // Paperback URL - fill in when the paperback page is confirmed on Amazon
    launchISO: "2026-10-20",
    isbnPaper: "978-0-9868758-2-3",
    isbnEbook: "978-0-9868758-4-7"
  };

  function buyCSS() {
    if (document.getElementById("ci-buycss")) return;
    var st = document.createElement("style");
    st.id = "ci-buycss";
    st.textContent =
      ".jsbuy{margin:22px 0 4px}" +
      ".jsbuy-row{display:flex;flex-wrap:wrap;gap:12px}" +
      ".jsbuy-btn{display:inline-block;font-family:'Oswald',sans-serif;font-size:14px;font-weight:600;" +
      "letter-spacing:.12em;text-transform:uppercase;background:#D4AF37;color:#0A3161;" +
      "padding:.75rem 1.5rem;border-radius:3px;text-decoration:none;border:1px solid #D4AF37}" +
      ".jsbuy-btn:hover{filter:brightness(1.08)}" +
      ".jsbuy-ghost{background:transparent;color:#D4AF37}" +
      ".jsbuy-note{font-size:14px;opacity:.85;margin-top:12px;line-height:1.5}" +
      ".jsbuy-isbn{font-size:12.5px;opacity:.6;margin-top:6px;letter-spacing:.02em}" +
      "@media(max-width:560px){.jsbuy-row{flex-direction:column}.jsbuy-btn{text-align:center}}";
    document.head.appendChild(st);
  }

  function bookBuy() {
    var slots = document.querySelectorAll("[data-book-buy]");
    if (!slots.length) return;
    buyCSS();

    var t = IS_FR ? {
      paper: "Acheter le livre papier", ebook: "Acheter le livre num&eacute;rique",
      pre: "Pr&eacute;commander le livre num&eacute;rique",
      soon: "Disponible sur Amazon.",
      paperSoon: "Disponible maintenant sur Amazon.",
      isbn: "ISBN &mdash; papier " + BOOK_BUY.isbnPaper + " &middot; num&eacute;rique " + BOOK_BUY.isbnEbook
    } : {
      paper: "Buy the paperback", ebook: "Buy the ebook",
      pre: "Pre-order the ebook",
      soon: "Available on Amazon.",
      paperSoon: "Now available on Amazon.",
      isbn: "ISBN &mdash; paperback " + BOOK_BUY.isbnPaper + " &middot; ebook " + BOOK_BUY.isbnEbook
    };

    var launched = new Date() >= new Date(BOOK_BUY.launchISO + "T00:00:00Z");
    var btns = [], note = "";

    if (BOOK_BUY.paperback) {
      btns.push('<a class="jsbuy-btn" href="' + BOOK_BUY.paperback + '" rel="noopener" target="_blank">' + t.paper + "</a>");
    }
    if (BOOK_BUY.ebook) {
      btns.push('<a class="jsbuy-btn' + (btns.length ? " jsbuy-ghost" : "") + '" href="' + BOOK_BUY.ebook +
                '" rel="noopener" target="_blank">' + (launched ? t.ebook : t.pre) + "</a>");
    }

    if (!btns.length) note = t.soon;
    else if (!BOOK_BUY.paperback) note = t.paperSoon;

    var html = '<div class="jsbuy">' +
      (btns.length ? '<div class="jsbuy-row">' + btns.join("") + "</div>" : "") +
      (note ? '<div class="jsbuy-note">' + note + "</div>" : "") +
      '<div class="jsbuy-isbn">' + t.isbn + "</div></div>";

    for (var i = 0; i < slots.length; i++) slots[i].innerHTML = html;

    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest(".jsbuy-btn");
      if (!a) return;
      try { window.gtag && gtag("event", "book_buy_click", { link_url: a.href, page: location.pathname }); } catch (err) {}
    });
  }

  function run() {
    var navlinks = document.querySelector(".navlinks");
    if (navlinks && !KEEP_OWN_CHROME && !document.querySelector("nav[data-own-nav]")) { navCSS(); navlinks.innerHTML = (IS_FR ? NAV_HTML_FR : NAV_HTML) + toggleHTML(); }

    mountMobileToggle();
    wrapWideTables();

    var footers = document.querySelectorAll("footer");
    var footer = footers.length ? footers[footers.length - 1] : null;
    if (footer && !KEEP_OWN_CHROME && !footer.hasAttribute("data-own-footer")) { navCSS(); footer.innerHTML = (IS_FR ? FOOTER_HTML_FR : FOOTER_HTML) + POS_HTML; }

    bookBuy();
  }

  /* Auto language (2026-12-19). Sends visitors to the English or French twin of a page
     to match their browser language, or the language they picked on the homepage
     (localStorage js_lang). The homepage translates itself (i18n-home.js). */
  (function autoLang(){
    try{
      if(/bot|crawl|spider|slurp|lighthouse|preview/i.test(navigator.userAgent||""))return;
      var p=location.pathname;
      if(p==="/accueil.html"){location.replace("/?lang=fr");return;}
      if(p==="/"||p==="/index.html")return;
      var pref=null; try{pref=localStorage.getItem("js_lang");}catch(e){}
      if(!pref){var L=(navigator.languages&&navigator.languages[0])||navigator.language||"en";pref=String(L).toLowerCase().slice(0,2);}
      var want=pref==="fr"?"fr":"en";
      if(want==="fr"&&!IS_FR){var t=altPath("fr-CA")||altPath("fr");if(t&&t!==p&&t.indexOf(p)===-1)location.replace(t);}
      else if(want==="en"&&IS_FR){var u=altPath("en");if(u&&u!==p)location.replace(u);}
    }catch(e){}
  })();

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();

/* ---------------------------------------------------------------------------
   Ghost capture shim — added 2026-08-19.

   WHY THIS EXISTS: the daily Brief publisher on the Ghost droplet still emits a
   capture form posting to app.kit.com. Kit was retired site-wide; Ghost is the
   only list. Every published Brief page already loads /consent.js, so this shim
   repoints those forms to Ghost without editing any auto-published /brief/ output.

   REMOVE THIS BLOCK once the publisher template on the droplet emits Ghost
   markup directly. It is a bridge, not the fix.
   --------------------------------------------------------------------------- */
(function () {
  "use strict";
  var HOOK = "https://hook.us2.make.com/8ntmedlxks61dveah7yjbyoym9vbsunl"; /* Website Sign-ups sheet (Dec 21 2026; Ghost and GoHighLevel retired) */

  function isStrayCapture(form) {
    if (!form || form.tagName !== "FORM") return false;
    var action = (form.getAttribute("action") || "").toLowerCase();
    return action.indexOf("kit.com") > -1 || action.indexOf("convertkit") > -1 || action.indexOf("substack") > -1;
  }

  function say(form, text) {
    var msg = form.parentNode && form.parentNode.querySelector(".ci-capture-msg");
    if (msg) msg.textContent = text;
  }

  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!isStrayCapture(form)) return;

    e.preventDefault();
    e.stopImmediatePropagation();

    var field = form.querySelector('input[type="email"]');
    var email = field && field.value && field.value.trim();
    if (!email) { say(form, "Please enter your email address."); return; }

    var btn = form.querySelector("button");
    if (btn) { btn.disabled = true; }
    say(form, "Sending…");

    var d = new FormData();
    d.append("site", location.hostname.replace(/^www\./, ""));
    d.append("page", location.pathname);
    d.append("form", "brief-capture");
    d.append("email", email);
    d.append("lang", (document.documentElement.getAttribute("lang") || "en").slice(0, 2));
    fetch(HOOK, { method: "POST", body: d, mode: "no-cors"     }).then(function (res) {
      if (res) {
        say(form, "Thank you. You're on the list.");
        form.reset();
        if (window.gtag) { window.gtag("event", "subscribe_submit", { page: location.pathname, source: "brief_capture" }); }
      } else {
        say(form, "That did not go through. Please try again, or subscribe at josephsoares.com/subscribe.html");
      }
    }).catch(function () {
      say(form, "That did not go through. Please try again, or subscribe at josephsoares.com/subscribe.html");
    }).then(function () {
      if (btn) { btn.disabled = false; }
    });
  }, true);
})();

/* ---------------------------------------------------------------------------
   EN/FR switch for the Corridor Brief pages — added 2026-09-14.

   WHY THIS EXISTS: the Brief publisher already writes every string twice, as
   data-en / data-fr attributes, and already ships a working setLang(). What it
   never emits is the .lang-buttons control that calls setLang — so the French
   was sitting on the page with no way for a reader to reach it. The archive
   index and every dated edition are machine-written each morning on the Ghost
   droplet, so putting the control here rather than in that template covers
   every past edition and every future one, with no change to the publisher.

   Skips any page that ships its own .lang-buttons (the Corridor Index does),
   and any page with nothing bilingual to switch. The choice is remembered in
   the same localStorage key the Corridor Index uses, so a French reader stays
   in French from one edition to the next.

   REMOVE THIS BLOCK if the publisher template starts emitting the control
   itself. It is a bridge, not the fix.
   --------------------------------------------------------------------------- */
(function () {
  "use strict";
  var KEY = "js-lang";

  function build() {
    if (typeof window.setLang !== "function") return;
    if (document.querySelector(".lang-buttons")) return;
    if (!document.querySelector("[data-fr]")) return;

    var css = document.createElement("style");
    css.textContent =
      ".ci-langbar{display:flex;justify-content:flex-end;gap:6px;margin:0 0 20px}" +
      ".ci-langbar button{background:transparent;border:1px solid rgba(242,239,233,.12);color:#A9A39A;" +
      "padding:5px 12px;font-size:12px;border-radius:3px;cursor:pointer;" +
      "font-family:'Oswald',sans-serif;letter-spacing:.1em}" +
      ".ci-langbar button:hover{border-color:#D4AF37;color:#D4AF37}" +
      ".ci-langbar button.active{border-color:#D4AF37;color:#D4AF37}";
    document.head.appendChild(css);

    var bar = document.createElement("div");
    bar.className = "ci-langbar lang-buttons";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Language / Langue");
    bar.innerHTML =
      '<button type="button" lang="en" title="Read this edition in English">EN</button>' +
      '<button type="button" lang="fr" title="Lire cette édition en français">FR</button>';

    var crumb = document.querySelector(".crumb");
    if (crumb && crumb.parentNode) {
      crumb.parentNode.insertBefore(bar, crumb.nextSibling);
    } else {
      var host = document.querySelector("main") || document.body;
      host.insertBefore(bar, host.firstChild);
    }

    function pick(l) {
      try { localStorage.setItem(KEY, l); } catch (e) {}
      window.setLang(l);
    }
    bar.children[0].addEventListener("click", function () { pick("en"); });
    bar.children[1].addEventListener("click", function () { pick("fr"); });

    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved === "fr") { window.setLang("fr"); }
    else { bar.children[0].classList.add("active"); }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
  /* Corridor Intelligence promotion (/ci-banner.js), added 2026-09-16.
     Loaded from here so it reaches every page that already loads consent.js,
     rather than editing 155 files and missing some. It decides for itself
     which pages it may appear on. */
  (function loadBanner() {
    if (document.getElementById("ci-banner-js")) return;
    var s = document.createElement("script");
    s.id = "ci-banner-js";
    s.src = "/ci-banner.js?v=20260918";
    s.defer = true;
    document.head.appendChild(s);
  })();

})();

/* Site-wide email sign-up (added 2026-12-21): load /signup.js on every page that loads consent.js,
   so the machine-published /brief/ pages get the sign-up form too. */
(function () {
  if (document.querySelector('script[src*="signup.js"]')) return;
  var s = document.createElement("script"); s.src = "/signup.js?v=20261221"; s.defer = true;
  (document.head || document.documentElement).appendChild(s);
})();
