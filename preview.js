/* =========================================================
   NEW IDEAS: PREVIEW ONLY
   Loaded by script.js only when the address has ?preview: https://breathagain.health/?preview (English) and
   https://breathagain.health/ar.html?preview (Arabic). Other visitors never load this file.

   Being tried now (13 December 2026): ten features that the best book and health sites use and this site
   did not have yet. Each one only adds to the page; nothing already on it changes.
     1. 14-day money-back guarantee beside every Buy button (as the refund policy says)
     2. "What you get" under the main Buy button
     3. "Didn't get your book?" help line under the main Buy button
     4. Self-check: how strong is nicotine's hold (the six-question Fagerström test, answers stay on the device)
     5. One minute to breathe: a guided breathing circle
     6. Real reader reviews: a way for readers to send theirs (nothing is shown until real ones come in)
     7. Quick menu in the top bar, to jump to any part of the page
     8. Back-to-top button
     9. Language suggestion: an Arabic phone on the English page is offered the Arabic page, and the other way round
    10. Price and answers Google can read (structured data: the offer and the FAQ)

   To try a new idea: add it to IDEAS below (where the badge takes you, and its name in both languages), put its
   code after the badge and its styles in preview.css. Once it is approved, move it into the site's own files.
   ========================================================= */
(() => {
  "use strict";

  const AR = document.documentElement.lang === "ar";
  const say = (en, ar) => (AR ? ar : en);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const html = (markup) => { const t = document.createElement("template"); t.innerHTML = markup.trim(); return t.content.firstElementChild; };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EMAIL = "support@breathagain.health";
  const mail = (subject) => "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject);
  const refundsPage = AR ? "ar-refunds.html" : "refunds.html";
  const stat = (name) => { try { if (window.umami && typeof window.umami.track === "function") window.umami.track(name); } catch (e) { /* never break the page */ } };

  // The ideas being tried out: [where the badge takes you, its name]
  const IDEAS = [
    ["#get", say("Money-back guarantee by Buy", "ضمان استرداد المال بجانب زر الشراء")],
    ["#pv-get-more", say("What you get", "ماذا ستحصل عليه")],
    ["#pv-get-more", say("Didn't get your book?", "لم يصلك الكتاب؟")],
    ["#pv-check", say("Self-check: nicotine's hold", "اختبر نفسك: قبضة النيكوتين")],
    ["#pv-breathe", say("One minute to breathe", "دقيقة لتتنفّس من جديد")],
    ["#pv-reviews", say("Real reader reviews", "آراء قرّاء حقيقيين")],
    ["#top", say("Quick menu (top bar)", "قائمة سريعة (الشريط العلوي)")],
    ["#faq", say("Back-to-top button", "زر العودة إلى الأعلى")],
    ["#top", say("Language suggestion", "اقتراح اللغة")],
    ["#faq", say("Price and answers for Google", "السعر والأسئلة لمحركات البحث")]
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

  const ICON = {
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.9-4.9 1.4 1.4-6.3 6.3Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 16.6-4.1-4.1L4 13.9l5.5 5.5L20 8.9l-1.4-1.4z"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5 4.9 12.6l1.4 1.4L11 9.3V19h2V9.3l4.7 4.7 1.4-1.4z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.4 5 5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6 10.6 12 5 6.4z"/></svg>'
  };

  /* =========================================================
     1. MONEY-BACK GUARANTEE beside every Buy button (the refund policy promises 14 days, no reason needed)
     ========================================================= */
  $$("a[data-buy]").forEach((buy) => {
    const g = html(`<a class="pv-guarantee" href="${refundsPage}">${ICON.shield}<span>${say("14-day money-back guarantee", "ضمان استرداد المال خلال 14 يومًا")}</span></a>`);
    const next = buy.nextElementSibling;
    (next && next.classList.contains("form-note") ? next : buy).insertAdjacentElement("afterend", g);
  });

  /* =========================================================
     2 + 3. WHAT YOU GET, and DIDN'T GET YOUR BOOK? (under the main Buy button, in "Ready to break the chain?")
     ========================================================= */
  const getText = $("#get .get-text");
  if (getText) {
    const items = [
      say("The full ebook (PDF), ten chapters", "الكتاب كاملًا بصيغة PDF، في عشرة فصول"),
      say("Reads on any phone, tablet or computer", "يُقرأ على أي هاتف أو جهاز لوحي أو حاسوب"),
      say("In your inbox minutes after you pay", "يصل إلى بريدك بعد الدفع بدقائق"),
      say("One payment, no subscription", "دفعة واحدة، بلا اشتراك")
    ];
    const box = html(`<div class="pv-get-more" id="pv-get-more">
      <p class="pv-mini-title">${say("What you get", "ماذا ستحصل عليه")}</p>
      <ul class="pv-includes">${items.map((t) => `<li>${ICON.check}<span>${t}</span></li>`).join("")}</ul>
      <p class="pv-resend">${say("Paid but no email yet? Check your spam folder, then ", "دفعت ولم يصلك البريد؟ تفقّد مجلد الرسائل غير المرغوب فيها، ثم ")}<a href="${mail(say("Please resend my book", "أرجو إعادة إرسال كتابي"))}">${say("write to us", "راسلنا")}</a>${say(" and we'll send it again.", " وسنرسل لك الكتاب من جديد.")}</p>
    </div>`);
    getText.appendChild(box);
  }

  /* =========================================================
     4 + 5. SELF-CHECK and ONE MINUTE TO BREATHE: two new bands right after the cost calculator
     ========================================================= */
  const Q = [
    [say("How soon after you wake up do you smoke your first cigarette?", "متى تدخّن أول سيجارة بعد أن تستيقظ؟"),
      [[say("Within 5 minutes", "خلال 5 دقائق"), 3], [say("6 to 30 minutes", "من 6 إلى 30 دقيقة"), 2], [say("31 to 60 minutes", "من 31 إلى 60 دقيقة"), 1], [say("After 60 minutes", "بعد أكثر من ساعة"), 0]]],
    [say("Is it hard not to smoke in places where it's forbidden?", "هل يصعب عليك الامتناع عن التدخين في الأماكن التي يُمنع فيها؟"),
      [[say("Yes", "نعم"), 1], [say("No", "لا"), 0]]],
    [say("Which cigarette would you hate most to give up?", "أيّ سيجارة يصعب عليك التخلي عنها أكثر من غيرها؟"),
      [[say("The first one in the morning", "أول سيجارة في الصباح"), 1], [say("Any other", "أي سيجارة أخرى"), 0]]],
    [say("How many cigarettes do you smoke a day?", "كم سيجارة تدخّن في اليوم؟"),
      [[say("10 or fewer", "10 أو أقل"), 0], [say("11 to 20", "من 11 إلى 20"), 1], [say("21 to 30", "من 21 إلى 30"), 2], [say("31 or more", "31 أو أكثر"), 3]]],
    [say("Do you smoke more in the first hours after waking than in the rest of the day?", "هل تدخّن في الساعات الأولى بعد الاستيقاظ أكثر من بقية اليوم؟"),
      [[say("Yes", "نعم"), 1], [say("No", "لا"), 0]]],
    [say("Do you smoke even when you are so ill that you stay in bed most of the day?", "هل تدخّن حتى وأنت مريض تلازم الفراش معظم اليوم؟"),
      [[say("Yes", "نعم"), 1], [say("No", "لا"), 0]]]
  ];
  const LEVELS = [
    [2, say("Very low", "منخفضة جدًا")], [4, say("Low", "منخفضة")], [5, say("Moderate", "متوسطة")],
    [7, say("High", "مرتفعة")], [10, say("Very high", "مرتفعة جدًا")]
  ];

  const check = html(`<section class="band pv-check" id="pv-check" aria-labelledby="pv-check-title">
    <div class="wrap narrow">
      <header class="sec-head center">
        <p class="kicker">${say("Self-check", "اختبر نفسك")}</p>
        <h2 id="pv-check-title">${say('How strong is <span class="red">nicotine\'s hold</span> on you?', 'ما مدى <span class="red">قبضة النيكوتين</span> عليك؟')}</h2>
        <p class="sec-lead">${say("Six quick questions, the same ones doctors use (the Fagerström test). Your answers stay on your device; nothing is sent.", "ستة أسئلة سريعة، هي نفسها التي يستخدمها الأطباء (اختبار فاغرستروم). تبقى إجاباتك على جهازك، ولا يُرسَل منها شيء.")}</p>
      </header>
      <form class="pv-quiz" novalidate>
        ${Q.map(([q, opts], i) => `<fieldset class="pv-q">
          <legend><span class="pv-qn">${i + 1}</span><span>${q}</span></legend>
          <div class="pv-opts">${opts.map(([t, v]) => `<label><input type="radio" name="q${i}" value="${v}"><span>${t}</span></label>`).join("")}</div>
        </fieldset>`).join("")}
        <p class="pv-quiz-hint" aria-live="polite"></p>
        <p class="center"><button class="btn btn-red" type="submit">${say("See my result", "اعرض نتيجتي")}</button></p>
      </form>
      <div class="pv-result" hidden tabindex="-1">
        <p class="pv-score"><span class="pv-score-num"></span><span class="pv-score-of">${say("out of 10", "من 10")}</span></p>
        <p class="pv-level"></p>
        <div class="pv-meter" aria-hidden="true"><span></span></div>
        <p class="pv-result-text">${say("Whatever your score, it measures nicotine's hold, not your strength. The book was written for people who have tried before.", "مهما كانت نتيجتك، فهي تقيس قبضة النيكوتين، لا قوة إرادتك. وقد كُتب هذا الكتاب لمن حاولوا من قبل.")}</p>
        <p class="pv-small">${say("A well-known screening test, not a diagnosis. If you have a health condition, speak to your doctor before you stop.", "هذا اختبار معروف للفحص الأولي، وليس تشخيصًا. إن كانت لديك حالة صحية، فاستشر طبيبك قبل أن تتوقف عن التدخين.")}</p>
        <p class="pv-actions"><a class="btn btn-red" href="#get">${say("Get the book", "احصل على الكتاب")}</a><button class="btn btn-line pv-again" type="button">${say("Start again", "أعد الاختبار")}</button></p>
      </div>
    </div>
  </section>`);

  const breathe = html(`<section class="band pv-breathe" id="pv-breathe" aria-labelledby="pv-breathe-title">
    <div class="wrap narrow center">
      <header class="sec-head center">
        <p class="kicker">${say("Take a breath", "خذ نفَسًا")}</p>
        <h2 id="pv-breathe-title">${say('One minute to <span class="red">breathe again</span>', 'دقيقة واحدة <span class="red">لتتنفّس من جديد</span>')}</h2>
        <p class="sec-lead">${say("Whenever you need a pause, breathe with the circle: in for four, out for six. Six slow breaths, one minute.", "كلما احتجت إلى لحظة هدوء، تنفّس مع الدائرة: شهيق لأربع ثوانٍ، وزفير لست. ستة أنفاس هادئة في دقيقة واحدة.")}</p>
      </header>
      <div class="pv-circle-wrap">
        <div class="pv-circle" aria-hidden="true"><span class="pv-ring"></span><span class="pv-core"></span></div>
        <p class="pv-cue" aria-live="polite">${say("Ready when you are", "حين تكون مستعدًّا")}</p>
        <p class="pv-count" aria-hidden="true"></p>
      </div>
      <p><button class="btn btn-red pv-breathe-btn" type="button">${say("Start", "ابدأ")}</button></p>
    </div>
  </section>`);

  const cost = $("#cost");
  if (cost) {
    cost.insertAdjacentElement("afterend", check);
    check.insertAdjacentElement("afterend", breathe);
  }

  // the self-check
  const quiz = $(".pv-quiz", check);
  const result = $(".pv-result", check);
  const hint = $(".pv-quiz-hint", check);
  const scrollTo = (el) => el.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
  quiz.addEventListener("change", () => { hint.textContent = ""; });
  quiz.addEventListener("submit", (e) => {
    e.preventDefault();
    let total = 0;
    const missing = [];
    Q.forEach((q, i) => {
      const picked = quiz.querySelector(`input[name="q${i}"]:checked`);
      if (picked) total += Number(picked.value); else missing.push(i);
    });
    if (missing.length) {
      hint.textContent = say(`Please answer all six questions (${missing.length} left).`, `أجب عن الأسئلة الستة كلها (بقي ${missing.length}).`);
      const box = quiz.querySelectorAll(".pv-q")[missing[0]];
      if (box) box.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
      return;
    }
    const level = LEVELS.find(([max]) => total <= max)[1];
    $(".pv-score-num", result).textContent = String(total);
    $(".pv-level", result).textContent = say(`Nicotine dependence: ${level}`, `درجة الاعتماد على النيكوتين: ${level}`);
    $(".pv-meter span", result).style.setProperty("--pv-fill", String(total / 10));
    quiz.hidden = true;
    result.hidden = false;
    result.classList.remove("pv-show");
    void result.offsetWidth;
    result.classList.add("pv-show");
    result.focus({ preventScroll: true });
    scrollTo(check);
    stat("self-check-done");
  });
  $(".pv-again", result).addEventListener("click", () => {
    quiz.reset();
    result.hidden = true;
    quiz.hidden = false;
    scrollTo(check);
  });

  // one minute to breathe: in for 4 s, out for 6 s, six times
  const cue = $(".pv-cue", breathe);
  const count = $(".pv-count", breathe);
  const bBtn = $(".pv-breathe-btn", breathe);
  let timers = [];
  const stopBreathing = (done) => {
    timers.forEach(clearTimeout);
    timers = [];
    breathe.classList.remove("pv-on", "pv-in", "pv-out");
    count.textContent = "";
    cue.textContent = done ? say("Well done. That was one minute, just for you.", "أحسنت. كانت هذه دقيقة لك وحدك.") : say("Ready when you are", "حين تكون مستعدًّا");
    bBtn.textContent = done ? say("Again", "مرة أخرى") : say("Start", "ابدأ");
  };
  bBtn.addEventListener("click", () => {
    if (breathe.classList.contains("pv-on")) { stopBreathing(false); return; }
    breathe.classList.add("pv-on");
    bBtn.textContent = say("Stop", "توقّف");
    stat("breathe-start");
    const BREATHS = 6, IN = 4000, OUT = 6000;
    let at = 0;
    for (let n = 0; n < BREATHS; n++) {
      timers.push(setTimeout(() => {
        breathe.classList.remove("pv-out"); breathe.classList.add("pv-in");
        cue.textContent = say("Breathe in", "شهيق");
        count.textContent = say(`Breath ${n + 1} of ${BREATHS}`, `النفَس ${n + 1} من ${BREATHS}`);
      }, at));
      at += IN;
      timers.push(setTimeout(() => {
        breathe.classList.remove("pv-in"); breathe.classList.add("pv-out");
        cue.textContent = say("Breathe out", "زفير");
      }, at));
      at += OUT;
    }
    timers.push(setTimeout(() => stopBreathing(true), at));
  });

  /* =========================================================
     6. REAL READER REVIEWS: readers can send theirs. Nothing is shown here until real ones arrive.
     ========================================================= */
  const stories = $("#stories .wrap") || $("#stories");
  if (stories) {
    stories.appendChild(html(`<div class="pv-reviews" id="pv-reviews">
      <p class="pv-mini-title">${say("Read the book?", "قرأت الكتاب؟")}</p>
      <p class="pv-reviews-text">${say("Tell us how it went. Real words from real readers will appear here, only with their permission.", "أخبرنا كيف كانت تجربتك. ستظهر هنا كلمات قرّاء حقيقيين، وبإذنهم فقط.")}</p>
      <a class="btn btn-line btn-sm" href="${mail(say("My review of The Last Cigarette", "رأيي في كتاب السيجارة الأخيرة"))}">${say("Send your review", "أرسل رأيك")}</a>
    </div>`));
  }

  /* =========================================================
     7. QUICK MENU in the top bar
     ========================================================= */
  const topbarInner = $(".topbar-inner");
  if (topbarInner) {
    const links = [
      ["#questions", say("Inside the book", "داخل الكتاب")],
      ["#first-page", say("Read the first page", "اقرأ الصفحة الأولى")],
      ["#cost", say("What smoking costs you", "كم يكلّفك التدخين")],
      ["#pv-check", say("Self-check", "اختبر نفسك")],
      ["#pv-breathe", say("One minute to breathe", "دقيقة لتتنفّس")],
      ["#faq", say("Questions", "أسئلة شائعة")],
      ["#get", say("Get the book", "احصل على الكتاب")]
    ];
    const wrap = make("div", "pv-menu");
    const btn = html(`<button class="pv-menu-btn" type="button" aria-expanded="false" aria-controls="pv-menu-list" aria-label="${say("Menu", "القائمة")}">${ICON.menu}</button>`);
    const list = html(`<nav class="pv-menu-list" id="pv-menu-list" aria-label="${say("Sections", "أقسام الصفحة")}" hidden><ul>${links.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul></nav>`);
    wrap.append(btn, list);
    const cta = $(".btn", topbarInner);
    const end = make("div", "pv-topbar-end");
    topbarInner.appendChild(end);
    end.appendChild(wrap);
    if (cta) end.appendChild(cta);
    const setOpen = (open) => {
      list.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      btn.innerHTML = open ? ICON.close : ICON.menu;
    };
    btn.addEventListener("click", (e) => { e.stopPropagation(); setOpen(list.hidden); });
    list.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("click", (e) => { if (!list.hidden && !wrap.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !list.hidden) { setOpen(false); btn.focus(); } });
    addEventListener("scroll", () => { if (!list.hidden && !$(".topbar.show")) setOpen(false); }, { passive: true });
  }

  /* =========================================================
     8. BACK TO TOP
     ========================================================= */
  const up = html(`<a class="pv-up" href="#top" aria-label="${say("Back to top", "العودة إلى الأعلى")}">${ICON.up}</a>`);
  document.body.appendChild(up);
  const showUp = () => up.classList.toggle("pv-show", scrollY > innerHeight * 2.2);
  addEventListener("scroll", showUp, { passive: true });
  showUp();

  /* =========================================================
     9. LANGUAGE SUGGESTION: a visitor whose phone is in Arabic, on the English page, is offered the Arabic page
        (and the other way round). Once per visit, after the opening.
     ========================================================= */
  const phoneLang = ((navigator.languages && navigator.languages[0]) || navigator.language || "").toLowerCase();
  const force = /[?&]pv-lang(?:[=&]|$)/.test(location.search); // shows it on any phone, for trying it out
  const wantsOther = force || (AR ? phoneLang !== "" && !phoneLang.startsWith("ar") : phoneLang.startsWith("ar"));
  let seen = false;
  try { seen = sessionStorage.getItem("pv-lang-offer") === "1"; } catch (e) { /* private mode */ }
  const other = $("a.lang-link");
  if (wantsOther && (!seen || force) && other) {
    const offer = html(`<div class="pv-lang" role="dialog" aria-label="${AR ? "Language" : "اللغة"}" lang="${AR ? "en" : "ar"}" dir="${AR ? "ltr" : "rtl"}">
      <p>${AR ? "This page is also in English." : "هذه الصفحة متوفرة بالعربية أيضًا."}</p>
      <a class="btn btn-red btn-sm" href="${other.getAttribute("href")}?preview">${AR ? "Read in English" : "اقرأها بالعربية"}</a>
      <button type="button" class="pv-lang-x" aria-label="${AR ? "Close" : "إغلاق"}">${ICON.close}</button>
    </div>`);
    const remember = () => { try { sessionStorage.setItem("pv-lang-offer", "1"); } catch (e) { /* private mode */ } };
    $(".pv-lang-x", offer).addEventListener("click", () => { offer.classList.remove("pv-show"); remember(); });
    document.body.appendChild(offer);
    let shown = false;
    const show = () => { if (shown) return; shown = true; offer.classList.add("pv-show"); remember(); };
    setTimeout(show, force ? 600 : 6000);
    addEventListener("scroll", () => { if (scrollY > innerHeight * 0.8) show(); }, { passive: true });
  }

  /* =========================================================
     10. PRICE AND ANSWERS GOOGLE CAN READ (structured data). Search engines read it; visitors see nothing.
     ========================================================= */
  const faq = $$(".faq-list details").map((d) => {
    const q = $("summary", d), a = $("p", d);
    return q && a ? { "@type": "Question", name: q.textContent.trim(), acceptedAnswer: { "@type": "Answer", text: a.textContent.replace(/\s+/g, " ").trim() } } : null;
  }).filter(Boolean);
  const url = "https://breathagain.health/" + (AR ? "ar.html" : "");
  const data = [{
    "@context": "https://schema.org",
    "@type": "Book",
    "@id": url + "#book",
    name: AR ? "السيجارة الأخيرة" : "The Last Cigarette",
    inLanguage: AR ? "ar" : "en",
    bookFormat: "https://schema.org/EBook",
    url,
    offers: { "@type": "Offer", price: "14.95", priceCurrency: "USD", availability: "https://schema.org/InStock", url: url + "#get" }
  }];
  if (faq.length) data.push({ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: AR ? "ar" : "en", mainEntity: faq });
  const ld = make("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify(data);
  document.head.appendChild(ld);
})();
