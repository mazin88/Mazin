/* =========================================================
   NEW IDEAS: PREVIEW ONLY
   Loaded by script.js only when the address has ?preview: https://breathagain.health/?preview (English) and
   https://breathagain.health/ar.html?preview (Arabic). Other visitors never load this file.

   Nothing is being tried right now, so the badge says so.
   Once opened with ?preview, the preview stays on in the tab until "Leave the preview" (script.js, PREVIEW).
   The launch price tag and the book above the pay buttons (script.js part 14b), the small pay buttons with card
   logos and "Secure payment" (script.js part 14c) and the open book that stays in place while the page moves
   (script.js part 14) were tried here and went live on 13 December 2026. The hand that taps the book open was tried here and went live for everyone the same day.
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

  // The ideas being tried out: [where the badge takes you, its name]. None right now.
  // For example: ["#recovery", say("Your recovery, with real dates", "تعافيك بتواريخ حقيقية")]
  const IDEAS = [["#topBook", say("No hand: the book opens only on a tap", "بلا يد: الكتاب يفتح فقط عند لمسه")]];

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

})();
