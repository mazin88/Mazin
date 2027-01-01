/* Visitor stats for every page (Umami Cloud, no cookies). See "Visitor stats" in README.md.
   The home pages already load Umami from script.js; there this file only adds the moments below.
   Counted by name: buy-apple-pay, buy-google-pay, buy-card, buy-paypal, free-introduction-click
   (purchase-completed is sent by the checkout code in the four pages that sell the book). */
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
    } else if (/paypal\.com\/ncp\/payment/.test(t.href)) {
      track("buy-paypal");
    } else if (/#first-page$/.test(t.href)) {
      track("free-introduction-click");
    }
  }, true);
})();
