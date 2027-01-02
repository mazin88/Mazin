/* Visitor stats for every page (Umami Cloud, no cookies). See "Visitor stats" in README.md.
   The home pages already load Umami from script.js; there this file only adds the moments below.
   Counted by name: buy-apple-pay, buy-google-pay, buy-card, free-introduction-click
   (purchase-completed is sent by the checkout code in the four pages that sell the book).
   Also here: Google Ads sale counting, only for visitors who came from one of our Google ads. */
(function () {
  "use strict";
  if (!/^https?:$/.test(location.protocol)) return;
  if (!document.querySelector("script[data-website-id]")) {
    var s = document.createElement("script");
    s.defer = true;
    s.src = "https://cloud.umami.is/script.js";
    s.dataset.websiteId = "a7cb5ea3-334a-40bd-b715-496cd27fce0c"; // the same ID as in script.js
    s.dataset.excludeHash = "true"; // the part after "#" is never sent
    document.head.appendChild(s);
  }
  function track(name) {
    try { if (window.umami && typeof window.umami.track === "function") window.umami.track(name); } catch (e) { /* stats must never break the page */ }
  }
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-paddle-buy], a[href]") : null;
    if (!t) return;
    if (t.hasAttribute("data-paddle-buy")) {
      var label = t.getAttribute("aria-label") || "";
      track(/apple/i.test(label) ? "buy-apple-pay" : /google/i.test(label) ? "buy-google-pay" : "buy-card");
    } else if (/#first-page$/.test(t.href)) {
      track("free-introduction-click");
    }
  }, true);
})();

/* Google Ads: tell Google when a visitor who tapped our ad buys the book ("Book sale", added 2 January 2027).
   Google marks those visits with gclid, gbraid or wbraid in the address. Nobody else gets Google's tag at all.
   Ad personalisation is always off (Google does not allow it for health topics), and no name or email is sent. */
(function () {
  "use strict";
  if (!/^https?:$/.test(location.protocol)) return;
  var ID = "AW-1008111595", SALE = "AW-1008111595/5p4mCMHFztodEOuf2uAD", KEY = "ba-from-google-ad", DAYS = 90;
  var fromAd = /[?&](gclid|gbraid|wbraid)=/.test(location.search);
  try {
    if (fromAd) localStorage.setItem(KEY, String(Date.now()));
    else fromAd = Date.now() - Number(localStorage.getItem(KEY) || 0) < DAYS * 864e5;
  } catch (e) { /* private browsing: count within this page only */ }
  if (!fromAd) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("consent", "default", { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "denied", analytics_storage: "denied" });
  // in Europe, where consent is needed first, nothing is stored
  gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied",
    region: ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH"] });
  gtag("set", "allow_ad_personalization_signals", false);
  gtag("js", new Date());
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtm.js?id=" + ID;
  document.head.appendChild(s);
  // called by the checkout code when Paddle confirms the payment
  window.baAdSale = function (data) {
    var d = data || {}, total = Number(d.totals && d.totals.total);
    gtag("event", "conversion", {
      send_to: SALE,
      value: total > 0 ? total : 14.95,
      currency: total > 0 && d.currency_code ? d.currency_code : "USD",
      transaction_id: d.transaction_id || ""
    });
  };
})();
