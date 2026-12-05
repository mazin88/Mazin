/* =========================================================
   NEW IDEAS: PREVIEW ONLY
   Loaded by script.js only when the address has ?preview: https://breathagain.health/?preview (English) and
   https://breathagain.health/ar.html?preview (Arabic). Other visitors never load this file.

   Being tried now (5 December 2026), three ideas about motion:
   1. The letter lights up as you read: in "Can you break the chain?", the sentence in the middle of the screen
      is bright and the others wait dimmed.
   2. Recovery that fills as you scroll (phones and tablets, where the timeline is vertical): the line grows with
      the scroll, and each step lights up when the line reaches it. The last one turns red only then.
   3. Totals that roll: in the calculator, the totals run to their new value instead of jumping.
   None of them runs for visitors who asked their device for less motion.
   The round before went live for everyone on 4 December 2026 (the opening film, the personal invitation, the
   recovery timeline with real dates, the smoke you can touch, and sound).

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
    ["#chainScene", say("The letter lights up as you read", "الرسالة تضيء وأنت تقرأ")],
    ["#recovery", say("Recovery that fills as you scroll", "تعافٍ يكتمل مع التمرير")],
    ["#cost", say("Totals that roll", "أرقام تجري إلى قيمتها")]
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
  badge.appendChild(leave);
  document.body.appendChild(badge);

  /* ======================= THE IDEAS =======================
     Motion only: opacity and transform, nothing that makes the page reflow while it scrolls.
     Skipped entirely for visitors who asked for less motion. */
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const root = document.documentElement;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  root.classList.add("pv-on");

  /* ---------- 1. The letter lights up as you read ----------
     A sentence is lit (.pv-lit) while it is in the middle band of the screen; preview.css dims the others. */
  const lines = Array.from(document.querySelectorAll("#chainScene .chain-line"));
  if (lines.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle("pv-lit", e.isIntersecting));
    }, { rootMargin: "-28% 0px -28% 0px" });
    lines.forEach((line) => io.observe(line));
  }

  /* ---------- 2. Recovery that fills as you scroll ----------
     Only where the timeline is vertical (the same 900px as styles.css). --pv-fill (0 to 1) is how much of the
     line is drawn: it follows a point 70% down the screen. A step is reached (.pv-reached) once the line
     gets to the middle of its icon, and stays reached only while the line is past it. */
  const timeline = document.querySelector(".timeline");
  const vertical = window.matchMedia("(max-width: 900px)");
  if (timeline) {
    const steps = Array.from(timeline.querySelectorAll(".step"));
    const END = 12; // the line starts and ends 12px inside the list (styles.css)
    let waiting = false, near = false;
    const fill = () => {
      waiting = false;
      root.classList.toggle("pv-fill", vertical.matches);
      if (!vertical.matches) return;
      const box = timeline.getBoundingClientRect();
      const drawn = clamp(window.innerHeight * 0.7 - box.top - END, 0, box.height - END * 2);
      timeline.style.setProperty("--pv-fill", (drawn / Math.max(1, box.height - END * 2)).toFixed(4));
      steps.forEach((step) => {
        const icon = step.querySelector(".step-icon");
        if (!icon) return;
        const r = icon.getBoundingClientRect();
        step.classList.toggle("pv-reached", r.top + r.height / 2 - box.top - END <= drawn + 1);
      });
    };
    const ask = () => { if (near && !waiting) { waiting = true; requestAnimationFrame(fill); } };
    // measured only while the timeline is on screen or close to it
    new IntersectionObserver(([e]) => { near = e.isIntersecting; ask(); }, { rootMargin: "30% 0px 30% 0px" }).observe(timeline);
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", () => { waiting = false; near = true; ask(); });
    fill();
  }

  /* ---------- 3. Totals that roll ----------
     script.js writes the totals and then says "site:cost". Once the visitor has touched the calculator, the
     totals shown run from the old amount to the new one in under half a second. The first count-up (script.js)
     is left alone: while it runs the results are marked aria-busy. */
  const site = window.lastCigarette;
  const results = document.querySelector(".calc-results");
  const form = document.getElementById("calcForm");
  const out = ["rMonth", "rYear", "rTen", "rCigs"].map((id) => document.getElementById(id));
  if (site && results && form && out.every(Boolean)) {
    let touched = false, shown = null, raf = 0;
    const write = (v) => {
      out[0].textContent = v.fmt(v.daily * 30.44);
      out[1].textContent = v.fmt(v.daily * 365);
      out[2].textContent = v.fmt(v.daily * 3652.5);
      out[3].textContent = Math.round(v.perDay * 365).toLocaleString("en");
    };
    form.addEventListener("input", () => { touched = true; }, true);
    form.addEventListener("change", () => { touched = true; }, true);
    out[2].addEventListener("animationend", () => out[2].classList.remove("pv-bump"));
    document.addEventListener("site:cost", () => {
      const to = site.cost;
      if (!to) return;
      cancelAnimationFrame(raf);
      if (!touched || !shown || results.getAttribute("aria-busy") === "true") { shown = { daily: to.daily, perDay: to.perDay }; return; }
      const from = { daily: shown.daily, perDay: shown.perDay };
      if (from.daily === to.daily && from.perDay === to.perDay) return;
      const start = performance.now();
      out[2].classList.add("pv-bump");
      const step = (now) => {
        const k = clamp((now - start) / 420, 0, 1);
        const e = 1 - Math.pow(1 - k, 3);
        shown = { daily: from.daily + (to.daily - from.daily) * e, perDay: from.perDay + (to.perDay - from.perDay) * e };
        write({ daily: shown.daily, perDay: shown.perDay, fmt: to.fmt });
        if (k < 1) raf = requestAnimationFrame(step);
      };
      step(start); // straight away, so the new total never flashes before the run starts
    });
  }
})();
