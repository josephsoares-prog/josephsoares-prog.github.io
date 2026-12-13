/* pos-consent.js — Proof of Standing (Dec 12 2026).
   No cookie notice on this page (Joseph's decision, Dec 12 2026, after being told
   the Canadian privacy-law trade-off). Analytics and the Meta Pixel are switched on
   for every visitor. Uses the same key as the main site (ci_consent_v1) so
   fb-lead.js loads the pixel. */
(function () {
  "use strict";
  var KEY = "ci_consent_v1";
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  try { localStorage.setItem(KEY, "granted"); } catch (e) {}
  gtag("consent", "update", { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
})();
