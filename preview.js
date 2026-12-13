/* =========================================================
   NEW IDEAS: PREVIEW ONLY
   Loaded by script.js only when the address has ?preview: https://breathagain.health/?preview (English) and
   https://breathagain.health/ar.html?preview (Arabic). Other visitors never load this file.

   Being tried out now (13 December 2026, Mazin's ask):
   1. A brighter launch price: wherever the page gives the price (halfway down, "Ready to break the chain?" and the
      "Get your copy" pop-up), the old price is struck through, the launch price is large and in colour, with a
      "50% off" badge. Only the figures the page already gives (in the visitor's currency, as script.js part 6 sets
      them); half of the full price in every currency, so "50%" is true everywhere.
   2. The opening book above the pay buttons, halfway down ("Your story could be the next one") and in "Ready to
      break the chain?": a copy of the book at the top of the
      page, with the same rise, tease and opening (script.js part 14, site.setupBook), but no hand: the visitor taps it.

   Earlier: the hand that taps the book open was tried here and went live for everyone on 13 December 2026.
   Before that, the ideas tried here went live for everyone on 4 December 2026 (the opening film, the personal
   invitation, the recovery timeline with real dates, the smoke you can touch, and sound); they now live in
   script.js, styles.css and ar.css. Three were dropped: Meet the Master, days a year, the WhatsApp status picture.

   To try a new idea: add it to IDEAS below (where the badge takes you, and its name in both languages), put its
   code after the badge and its styles in preview.css. Once it is approved, move it into the site's own files.
   ========================================================= */
(() => {
  "use strict";

  const AR = document.documentElement.lang === "ar";
  const say = (en, ar) => (AR ? ar : en);
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  // The ideas being tried out: [where the badge takes you, its name].
  const IDEAS = [
    ["#get", say("A brighter launch price", "سعر الإطلاق أوضح وأجمل")],
    ["#get", say("The opening book above the pay buttons", "الكتاب الذي يُفتح فوق أزرار الدفع")],
    ["#get", say("Smaller pay buttons, card logos, secure payment", "أزرار دفع أصغر، شعارات البطاقات، دفع آمن")]
  ];

  /* ---------- the badge: what is new, with a link to each idea ---------- */
  const badge = make("details", "pv-badge");
  const summary = make("summary", null, IDEAS.length
    ? say(`${IDEAS.length} new ideas`, `أفكار جديدة: ${IDEAS.length}`)
    : say("No new ideas right now", "لا أفكار جديدة الآن"));
  badge.appendChild(summary);
  if (IDEAS.length) {
    const list = make("ol");
    IDEAS.forEach(([href, text]) => {
      const li = make("li");
      const a = make("a", null, text);
      a.href = href;
      a.addEventListener("click", () => { badge.open = false; });
      li.appendChild(a);
      list.appendChild(li);
    });
    badge.appendChild(list);
  }
  const leave = make("a", "pv-leave", say("Leave the preview", "الخروج من المعاينة"));
  leave.href = location.pathname;
  leave.addEventListener("click", () => { try { sessionStorage.removeItem("lc-preview"); } catch (e) { /* nothing kept */ } });
  badge.appendChild(leave);
  document.body.appendChild(badge);

  /* ---------- 1. a brighter launch price ---------- */
  const fixUsd = (el) => { if (/^\$29\.9$/.test(el.textContent.trim())) el.textContent = "$29.90"; };
  document.querySelectorAll(".sec-lead, .exit-lead").forEach((lead) => {
    const half = lead.querySelector(".price-half"), full = lead.querySelector(".price-full");
    if (!half || !full) return;
    fixUsd(full);
    const exit = lead.classList.contains("exit-lead");
    const tag = make("div", "pv-price");
    tag.appendChild(make("span", "pv-note", say("Launch price", "سعر الإطلاق")));
    const off = make("span", "pv-off");
    off.innerHTML = say("<b>50%</b> off", "خصم <b>50%</b>");
    tag.appendChild(off);
    const was = make("span", "pv-was");
    was.appendChild(make("span", "sr-only", say("Usual price: ", "السعر المعتاد: ")));
    const s = make("s");
    s.appendChild(full);
    was.appendChild(s);
    const now = make("span", "pv-now");
    now.appendChild(make("span", "sr-only", say(" Launch price: ", " سعر الإطلاق: ")));
    now.appendChild(half);
    [was, now].forEach((e) => e.setAttribute("dir", "ltr"));
    tag.append(was, now);
    lead.textContent = exit
      ? say("The Last Cigarette is out now, at its launch price.", "صدر كتاب السيجارة الأخيرة الآن بسعر الإطلاق.")
      : say("The book is out now, at its launch price.", "صدر الكتاب الآن بسعر الإطلاق.");
    lead.after(tag);
  });

  /* ---------- 2. the opening book above the pay buttons ("Your story could be the next one" and "Ready to break the chain?") ---------- */
  const top = document.getElementById("topBook");
  const setup = window.lastCigarette && window.lastCigarette.setupBook;
  if (top && setup) {
    const hint = top.parentElement.querySelector(".gift-hint");
    document.querySelectorAll("#midway .pay-stack, #get .pay-stack").forEach((pay) => {
      const book = top.cloneNode(true);
      book.removeAttribute("id");
      book.className = "gift-book pv-buy-book";
      book.removeAttribute("style");
      book.setAttribute("aria-expanded", "false");
      book.querySelectorAll(".gift-hand, .gift-spark").forEach((e) => e.remove());
      book.querySelectorAll(".gift-leaf").forEach((l) => { l.classList.remove("flipped"); l.removeAttribute("style"); });
      book.querySelectorAll("img").forEach((img) => { img.loading = "eager"; img.decoding = "async"; });
      const sayText = book.querySelector(".gift-say");
      if (sayText) sayText.textContent = say("Open the book", "افتح الكتاب");
      const stage = make("div", "book3d pv-book-stage");
      stage.appendChild(book);
      if (hint) stage.appendChild(hint.cloneNode(true));
      pay.before(stage);
      setup(book);
    });
  }

  /* ---------- 3. the pay buttons: one small row, a card button with its logos, "Secure payment" ----------
     Every pay area (halfway down, "Ready to break the chain?", the "Get your copy" pop-up): Apple Pay, Google Pay and
     PayPal side by side and small (PayPal in its own blues on white, not yellow); under them one small "Credit /
     debit card" button with the Visa and Mastercard logos, in place of the big "Pay by card" button; then a lock with
     "Secure payment". The buttons are the same elements as before, so what each one does is unchanged. */
  const VISA = '<svg class="pv-visa" viewBox="0 6 24 12" aria-hidden="true"><path fill="#1A1F71" d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z"/></svg>';
  const MC = '<svg class="pv-mc" viewBox="0 0 38 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#EB001B"/><circle cx="26" cy="12" r="10" fill="#F79E1B"/><path fill="#FF5F00" d="M19 4.8a10 10 0 0 1 0 14.4a10 10 0 0 1 0-14.4z"/></svg>';
  const PP = '<svg class="pv-ppmark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#003087" d="M15.607 4.653H8.941L6.645 19.251H1.82L4.862 0h7.995c3.754 0 6.375 2.294 6.473 5.513-.648-.478-2.105-.86-3.722-.86m6.57 5.546c0 3.41-3.01 6.853-6.958 6.853h-2.493L11.595 24H6.74l1.845-11.538h3.592c4.208 0 7.346-3.634 7.153-6.949a5.24 5.24 0 0 1 2.848 4.686M9.653 5.546h6.408c.907 0 1.942.222 2.363.541-.195 2.741-2.655 5.483-6.441 5.483H8.714Z"/></svg><b class="pv-ppword"><span class="pp-pay">Pay</span><span class="pp-pal">Pal</span></b>';
  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1a5 5 0 0 0-5 5v4H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V6a5 5 0 0 0-5-5Zm-3 9V6a3 3 0 1 1 6 0v4Z"/></svg>';
  document.querySelectorAll(".pay-stack").forEach((stack) => {
    const apple = stack.querySelector('[aria-label="Buy with Apple Pay"]');
    const gpay = stack.querySelector('[aria-label="Buy with Google Pay"]');
    const pp = stack.querySelector('[aria-label="Buy with PayPal"]');
    const card = Array.from(stack.querySelectorAll("[data-paddle-buy]")).find((b) => !b.hasAttribute("aria-label"));
    if (!apple || !gpay || !pp || !card) return;
    stack.removeAttribute("style");
    stack.classList.add("pv-pay");
    [apple, gpay, pp, card].forEach((b) => b.removeAttribute("style"));
    apple.classList.add("pv-btn", "pv-apple");
    gpay.classList.add("pv-btn", "pv-gpay");
    pp.classList.add("pv-btn", "pv-pp");
    pp.innerHTML = PP;
    card.classList.add("pv-btn", "pv-card");
    card.setAttribute("aria-label", say("Pay by credit or debit card", "ادفع ببطاقة ائتمانية أو مدينة"));
    card.innerHTML = '<span class="pv-card-text">' + say("Credit / debit card", "بطاقة ائتمانية أو مدينة") + '</span><span class="pv-card-logos">' + VISA + MC + "</span>";
    stack.append(apple, gpay, pp, card);
    const secure = make("p", "pv-secure");
    secure.innerHTML = LOCK + "<span>" + say("Secure payment", "دفع آمن") + "</span>";
    stack.after(secure);
  });
})();
