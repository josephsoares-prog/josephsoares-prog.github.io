/* pos-consent.js: Proof of Standing.
   No cookie notice on this site (Joseph's decision, Dec 12 2026, confirmed Dec 30 2026).
   Analytics and the Meta Pixel are switched on for every visitor. A cookie bar was live
   for a short time on Dec 30 2026: anyone who tapped Decline on it stays switched off. */
(function () {
  "use strict";
  var KEY = "ci_consent_v1";
  try {
    if (JSON.parse(localStorage.getItem("cookie_choice_v1") || "{}").c === "decline") { localStorage.removeItem(KEY); return; }
  } catch (e) {}
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  try { localStorage.setItem(KEY, "granted"); } catch (e) {}
  gtag("consent", "update", { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
})();
