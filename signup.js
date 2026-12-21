/* Email sign-up for all of Joseph's sites. Saves to the "Website Sign-ups (all sites)" Google Sheet
   through one Make webhook. Replaces the old GoHighLevel links (account closed Dec 12 2026). */
(function () {
  var HOOK = "https://hook.us2.make.com/8ntmedlxks61dveah7yjbyoym9vbsunl";
  var T = {
    en: { h: "Get Chapter One, free", p: "Leave your email and you're on the list for Chapter One of Leadership Under Fire and my Corridor Intelligence notes.", n: "Your name (optional)", e: "Your email", b: "Send it to me", ok: "Thank you. You're on the list.", err: "Something went wrong. Please try again in a moment.", bad: "Please enter a valid email.", x: "Close", note: "No spam. Leave any time." },
    fr: { h: "Recevez le chapitre 1, gratuitement", p: "Laissez votre courriel pour recevoir le chapitre 1 de Leadership Under Fire et mes notes Corridor Intelligence.", n: "Votre nom (facultatif)", e: "Votre courriel", b: "Envoyez-le-moi", ok: "Merci. Vous êtes inscrit.", err: "Une erreur est survenue. Veuillez réessayer dans un instant.", bad: "Veuillez entrer un courriel valide.", x: "Fermer", note: "Aucun pourriel. Désabonnement en tout temps." },
    pt: { h: "Receba o capítulo 1, grátis", p: "Deixe o seu email para receber o capítulo 1 de Leadership Under Fire e as minhas notas Corridor Intelligence.", n: "O seu nome (opcional)", e: "O seu email", b: "Enviem-me", ok: "Obrigado. Está inscrito.", err: "Algo correu mal. Tente de novo dentro de momentos.", bad: "Introduza um email válido.", x: "Fechar", note: "Sem spam. Pode sair quando quiser." },
    es: { h: "Reciba el capítulo 1, gratis", p: "Deje su correo para recibir el capítulo 1 de Leadership Under Fire y mis notas Corridor Intelligence.", n: "Su nombre (opcional)", e: "Su correo", b: "Envíenmelo", ok: "Gracias. Ya está inscrito.", err: "Algo salió mal. Inténtelo de nuevo en un momento.", bad: "Introduzca un correo válido.", x: "Cerrar", note: "Sin spam. Puede darse de baja cuando quiera." }
  };
  function langFor(el) {
    var h = (el && el.getAttribute && (el.getAttribute("href") || "")) || "";
    if (/abonnement|chapitre|inscription/.test(h)) return "fr";
    var l = (document.documentElement.getAttribute("lang") || navigator.language || "en").slice(0, 2).toLowerCase();
    return T[l] ? l : "en";
  }
  function css() {
    if (document.getElementById("su-css")) return;
    var s = document.createElement("style"); s.id = "su-css";
    s.textContent = ".su-ov{position:fixed;inset:0;background:rgba(5,15,30,.72);z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px}" +
      ".su-box{background:#0A3161;color:#F2EFE9;border:1px solid rgba(212,175,55,.45);border-radius:6px;max-width:440px;width:100%;padding:28px 26px;position:relative;font-family:Georgia,'EB Garamond',serif;box-shadow:0 20px 60px rgba(0,0,0,.45)}" +
      ".su-box h3{font-family:'Oswald',Arial,sans-serif;text-transform:uppercase;letter-spacing:.06em;font-size:22px;margin:0 0 10px;color:#D4AF37;line-height:1.2}" +
      ".su-box p{font-size:16px;line-height:1.5;margin:0 0 16px;color:#F2EFE9}" +
      ".su-f input{display:block;width:100%;box-sizing:border-box;font-size:16px;padding:12px 12px;margin:0 0 10px;border:1px solid rgba(242,239,233,.3);border-radius:3px;background:#F2EFE9;color:#0A3161}" +
      ".su-f button{width:100%;font-family:'Oswald',Arial,sans-serif;text-transform:uppercase;letter-spacing:.12em;font-weight:600;font-size:15px;padding:14px;border:0;border-radius:3px;background:#D4AF37;color:#0A3161;cursor:pointer}" +
      ".su-f button[disabled]{opacity:.6}.su-hp{position:absolute!important;left:-9999px!important;height:0;width:0;opacity:0}" +
      ".su-msg{font-size:15px;margin:10px 0 0;min-height:1em}.su-note{font-size:13px;opacity:.75;margin:12px 0 0;font-style:italic}" +
      ".su-x{position:absolute;top:8px;right:10px;background:none;border:0;color:#F2EFE9;font-size:26px;cursor:pointer;line-height:1}" +
      ".su-inline .su-box{box-shadow:none;margin:0 auto}";
    document.head.appendChild(s);
  }
  function build(lang, form, inline, src) {
    var t = Object.assign({}, T[lang] || T.en);
    if (src && src.getAttribute) { if (src.getAttribute("data-title")) t.h = src.getAttribute("data-title"); if (src.getAttribute("data-text") !== null) t.p = src.getAttribute("data-text"); }
    var box = document.createElement("div"); box.className = "su-box"; box.setAttribute("role", "dialog");
    box.innerHTML = (inline ? "" : '<button type="button" class="su-x" aria-label="' + t.x + '">&times;</button>') +
      "<h3>" + t.h + "</h3>" + (t.p ? "<p>" + t.p + "</p>" : "") +
      '<form class="su-f" novalidate><input name="name" type="text" autocomplete="name" placeholder="' + t.n + '" aria-label="' + t.n + '">' +
      '<input name="email" type="email" required autocomplete="email" placeholder="' + t.e + '" aria-label="' + t.e + '">' +
      '<input class="su-hp" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<button type="submit">' + t.b + '</button><div class="su-msg" aria-live="polite"></div></form><div class="su-note">' + t.note + "</div>";
    var f = box.querySelector("form"), msg = box.querySelector(".su-msg"), btn = box.querySelector("button[type=submit]");
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var email = f.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = t.bad; return; }
      if (f.website.value) { msg.textContent = t.ok; return; }
      btn.disabled = true;
      var d = new FormData();
      d.append("site", location.hostname.replace(/^www\./, ""));
      d.append("page", location.pathname);
      d.append("form", form || "newsletter");
      d.append("name", f.name.value.trim());
      d.append("email", email);
      d.append("lang", lang);
      fetch(HOOK, { method: "POST", body: d, mode: "no-cors" }).then(function () {
        f.innerHTML = '<div class="su-msg">' + t.ok + "</div>";
        try { if (window.gtag) gtag("event", "generate_lead", { form: form || "newsletter" }); } catch (e) {}
      }).catch(function () { btn.disabled = false; msg.textContent = t.err; });
    });
    return box;
  }
  function open(lang, form, src) {
    css();
    var ov = document.createElement("div"); ov.className = "su-ov";
    var box = build(lang, form, false, src); ov.appendChild(box);
    function close() { ov.remove(); document.removeEventListener("keydown", esc); }
    function esc(e) { if (e.key === "Escape") close(); }
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    box.querySelector(".su-x").addEventListener("click", close);
    document.addEventListener("keydown", esc);
    document.body.appendChild(ov);
    setTimeout(function () { var i = box.querySelector("input[name=email]"); if (i) i.focus(); }, 30);
  }
  window.SoaresSignup = { open: open };
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[data-portal="signup"], a[data-signup], a[href*="subscribe.html#signup"], a[href*="abonnement.html#inscription"]');
    if (!a) return;
    e.preventDefault();
    open(a.getAttribute("data-lang") || langFor(a), a.getAttribute("data-signup") || "chapter-one", a);
  });
  function inlineForms() {
    var els = document.querySelectorAll("[data-signup-inline]");
    if (!els.length) return; css();
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; el.classList.add("su-inline"); el.innerHTML = "";
      el.appendChild(build(el.getAttribute("data-lang") || langFor(el), el.getAttribute("data-signup-inline") || "newsletter", true, el));
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inlineForms); else inlineForms();
})();
