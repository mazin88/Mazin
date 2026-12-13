/* =========================================================
   NEW IDEAS: PREVIEW ONLY
   Loaded by script.js only when the address has ?preview: https://breathagain.health/?preview (English) and
   https://breathagain.health/ar.html?preview (Arabic). Other visitors never load this file.

   Being tried out now (13 December 2026): the hand that taps the book open (below the badge).
   The last ideas tried here went live for everyone on 4 December 2026 (the opening film, the personal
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
    ["#bookScene", say("A hand that taps the book open", "يد تنقر الكتاب فيُفتح")],
  ];

  /* ---------- the badge: what is new, with a link to each idea ---------- */
  const badge = make("details", "pv-badge");
  const summary = make("summary", null, IDEAS.length
    ? say(IDEAS.length === 1 ? "1 new idea" : `${IDEAS.length} new ideas`, `أفكار جديدة: ${IDEAS.length}`)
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
  badge.appendChild(leave);
  document.body.appendChild(badge);

  /* ---------- IDEA: a hand that taps the book open (#topBook) ----------
     When the book has risen into place and stays on screen, untouched, for a few seconds (no scrolling, no tap),
     a small pointing hand, like the one on a Mac, glides in from the open side of the book, rests a moment, taps
     the cover (it gives a little, with a soft ring of gold) and the book opens, exactly as a visitor's own tap
     opens it. Once per page visit, never after the visitor has opened the book, never with "reduce motion" on,
     and never while the chat or the reserve pop-up is open. Any scroll, tap or key while it moves sends it away. */
  (() => {
    const book = document.getElementById("topBook");
    const stage = book && book.closest(".book3d");
    const box = book && book.querySelector(".gift-3d");
    if (!book || !stage || !box || !("IntersectionObserver" in window)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const DWELL = 3000;          // ms on screen, untouched, before the hand comes
    const side = AR ? -1 : 1;    // English: the cover opens on the right; Arabic: on the left
    let done = false, seen = false, still = performance.now(), poll = 0, hand = null, run = null;

    book.addEventListener("click", (e) => { if (e.isTrusted) done = true; });   // the visitor opened it: no hand
    const touched = () => {
      still = performance.now();
      if (run) run.cancel();
    };
    ["scroll", "wheel", "touchstart", "pointerdown", "keydown"].forEach((t) => addEventListener(t, touched, { passive: true }));

    // the book has (all but) finished rising into place; on a big screen it never quite reaches 1 while it sits in view
    const arrived = () => parseFloat(book.style.getPropertyValue("--p") || "0") > 0.97;
    const busy = () => book.classList.contains("open") || book.classList.contains("zoom") || document.hidden ||
      document.querySelector("dialog[open], .lc-chat.lc-open");

    const tick = () => {
      if (done || !seen) return;
      if (busy() || !arrived()) { still = performance.now(); return; }
      if (performance.now() - still >= DWELL) { done = true; clearInterval(poll); tap(); }
    };
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      clearInterval(poll);
      if (seen && !done) { still = performance.now(); poll = setInterval(tick, 250); }
    }, { threshold: 0.6 }).observe(book);

    // the hand: white with a dark outline, like the Mac's pointing hand; its fingertip is at (14, 1.5) of 34 x 38, which is
    // also where it turns and presses from (transform-origin in preview.css), mirrored or not
    const HAND = '<svg viewBox="0 0 34 38" aria-hidden="true" focusable="false"><path class="pv-hand-fill" d="M14 1.5c1.9 0 3.2 1.4 3.2 3.3V14.5c.5-.5 1.2-.8 2-.8 1.4 0 2.5 1 2.6 2.3.5-.6 1.3-.9 2.1-.9 1.5 0 2.6 1.1 2.6 2.6.5-.4 1.1-.6 1.8-.6 1.5 0 2.5 1.1 2.5 2.6V26c0 5.5-3.6 10-9.5 10h-3.5c-3.4 0-5.5-1.5-7.2-4.1L3.3 24.6c-.9-1.4-.6-3.1.7-4 1.2-.8 2.8-.6 3.7.6L10.8 25V4.8c0-1.9 1.4-3.3 3.2-3.3Z"/><path class="pv-hand-line" d="M17.2 14.5v6.5M21.8 16v5.5M26.5 17.7v4.8"/></svg>';
    const TIP = [14 / 34, 1.5 / 38];

    const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // slow, fast, slow: like a trackpad glide
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const frames = (ms, each) => new Promise((resolve) => {
      const t0 = performance.now();
      const f = (now) => {
        if (run && run.cancelled) return resolve(false);
        const k = Math.min(1, (now - t0) / ms);
        each(k);
        if (k < 1) requestAnimationFrame(f); else resolve(true);
      };
      requestAnimationFrame(f);
    });

    async function tap() {
      if (busy()) return;
      const s = stage.getBoundingClientRect(), b = box.getBoundingClientRect();
      hand = document.createElement("span");
      hand.className = "pv-hand";
      hand.innerHTML = HAND + '<span class="pv-hand-ring"></span>';
      stage.appendChild(hand);
      const w = hand.offsetWidth, h = hand.offsetHeight;
      // where the fingertip goes: on the cover, toward its open side and a little below the middle
      const tx = b.left - s.left + b.width * (side > 0 ? .62 : .38), ty = b.top - s.top + b.height * .6;
      // where it starts: off the open side, below the book
      const sx = tx + side * b.width * .78, sy = ty + b.height * .62;
      // a gentle curve between the two, bowing outward
      const cx = (sx + tx) / 2 + side * b.width * .22, cy = (sy + ty) / 2 + b.height * .08;
      let x = sx, y = sy, rot = side * -16, sc = 1, op = 0;
      const put = () => {
        hand.style.opacity = op.toFixed(3);
        hand.style.transform = `translate(${(x - w * TIP[0]).toFixed(1)}px, ${(y - h * TIP[1]).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${(sc * side).toFixed(3)}, ${sc.toFixed(3)})`;
      };
      put();
      run = { cancelled: false, cancel() {
        if (this.cancelled) return;
        this.cancelled = true;
        book.classList.remove("pv-press");
        if (hand) { hand.classList.add("pv-hand-out"); const gone = hand; setTimeout(() => gone.remove(), 400); hand = null; }
      } };

      // 1. it glides in along the curve and fades in
      if (!await frames(1250, (k) => {
        const e = ease(k), u = 1 - e;
        x = u * u * sx + 2 * u * e * cx + e * e * tx;
        y = u * u * sy + 2 * u * e * cy + e * e * ty;
        rot = side * (-16 + 10 * e);
        op = Math.min(1, k / .3);
        put();
      })) return;
      // 2. it rests over the cover a moment
      await wait(260);
      if (run.cancelled || busy()) { run.cancel(); return; }
      // 3. the tap: the hand presses down, the cover gives a little, a ring of gold
      hand.classList.add("pv-hand-tap");
      book.classList.add("pv-press");
      if (!await frames(150, (k) => { sc = 1 - .14 * Math.sin(k * Math.PI / 2); put(); })) return;
      await wait(70);
      book.classList.remove("pv-press");
      if (run.cancelled) return;
      run = null;                                   // from here on, nothing stops it: the book opens
      book.classList.remove("tease");
      book.click();                                 // the book's own opening, as if the visitor had tapped it
      const t0 = performance.now();
      await frames(170, (k) => { sc = .86 + .14 * k; put(); });
      // 4. it lifts away as the book comes forward
      await frames(450, (k) => { op = 1 - k; y = ty + 26 * k; x = tx + side * 18 * k; put(); });
      hand.remove();
      hand = null;
    }
  })();
})();
