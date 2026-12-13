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
    ["#get", say("The opening book above the pay buttons", "الكتاب الذي يُفتح فوق أزرار الدفع")]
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
      const sayText = book.querySelector(".gift-say");
      if (sayText) sayText.textContent = say("Open the book", "افتح الكتاب");
      const stage = make("div", "book3d pv-book-stage");
      stage.appendChild(book);
      if (hint) stage.appendChild(hint.cloneNode(true));
      pay.before(stage);
      setup(book);
    });
  }
})();

