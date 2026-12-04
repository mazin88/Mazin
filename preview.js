/* =========================================================
   NEW IDEAS: PREVIEW ONLY
   Loaded by script.js only when the address has ?preview: https://breathagain.health/?preview (English) and
   https://breathagain.health/ar.html?preview (Arabic). Other visitors never load this file.
     1. A personal invitation: a name typed in "Know someone who smokes?" greets the person who opens the link.
     2. The recovery timeline with real dates, counted from this minute, and the money kept by each date.
     3. Smoke you can touch: it swirls away from a finger or the mouse (the swirl itself is in script.js's shader).
     4. Meet the Master: three of his whispers appear and burn away as you scroll, then a card names him.
     5. Days a year with a cigarette in your hand, in the calculator.
     6. Sound, off by default: a switch adds the crackle of burning, the snap of the cigarette and of the chain.
     7. A picture for a WhatsApp status, made on the phone from the site's own words and cover.
     8. The opening film: a hand takes the book and opens it, its first words write themselves, then the title arrives.
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const site = window.lastCigarette || { touch: {}, cost: null };
  const AR = document.documentElement.lang === "ar";
  const say = (en, ar) => (AR ? ar : en);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const svg = (markup) => {
    const t = document.createElement("template");
    t.innerHTML = markup.trim();
    return t.content.firstChild;
  };
  const pageUrl = location.origin + location.pathname.replace(/index\.html$/, "");
  // Words come in one by one: each gets its place as --i (used by the whispers)
  const splitWords = (el, text) => {
    text.split(/\s+/).forEach((w, i, all) => {
      const s = make("span", "w", w);
      s.style.setProperty("--i", i);
      el.appendChild(s);
      if (i < all.length - 1) el.appendChild(document.createTextNode(" "));
    });
  };
  // Something comes in once it is on screen
  const onScreen = (el, fn, margin = "0px 0px -12% 0px") => {
    if (!("IntersectionObserver" in window)) { fn(); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
    }, { rootMargin: margin });
    io.observe(el);
  };

  /* ---------- the badge: what is new, with a link to each idea ---------- */
  const badge = make("details", "pv-badge");
  const summary = make("summary", null, say("8 new ideas", "8 أفكار جديدة"));
  const list = make("ol");
  [
    ["#top", say("The opening film", "الفيلم الافتتاحي")],
    ["#share", say("A personal invitation (type a name)", "دعوة شخصية (اكتب اسمًا)")],
    ["#recovery", say("Your recovery, with real dates", "تعافيك بتواريخ حقيقية")],
    ["#top", say("Touch the smoke", "المس الدخان")],
    ["#master", say("Meet the Master (his whispers)", "تعرّف على السيّد (همساته)")],
    ["#cost", say("Days a year spent smoking", "أيام السنة مع السيجارة")],
    ["#pvSound", say("Sound, off until you switch it on", "الصوت، مطفأ حتى تشغّله")],
    ["#pvStatus", say("A picture for your WhatsApp status", "صورة لحالة واتساب")]
  ].forEach(([href, text]) => {
    const li = make("li");
    const a = make("a", null, text);
    a.href = href;
    a.addEventListener("click", (e) => {
      badge.open = false;
      const sw = href === "#pvSound" && document.getElementById("pvSound");
      if (!sw) return;
      e.preventDefault();
      sw.focus();
      sw.classList.remove("pv-flash");
      void sw.offsetWidth; // start the flash again
      sw.classList.add("pv-flash");
    });
    li.appendChild(a);
    list.appendChild(li);
  });
  const leave = make("a", "pv-leave", say("Leave the preview", "الخروج من المعاينة"));
  leave.href = location.pathname;
  badge.append(summary, list, leave);
  document.body.appendChild(badge);

  /* =========================================================
     1. A PERSONAL INVITATION
        The link from "Know someone who smokes?" can carry a first name (#for=Ahmed). Whoever opens it is greeted
        at the top: "Ahmed, someone who cares about you sent you this." The name is shown as plain text, letters
        only, and taken out of the address at once (so it is not passed on, and never reaches the stats).
     ========================================================= */
  const cleanName = (raw) => String(raw || "").normalize("NFC")
    .replace(/[^\p{L}\p{M}\s'’.-]/gu, "")
    .replace(/\s+/g, " ").trim().slice(0, 30).trim();
  const greeting = (name) => say(`${name}, someone who cares about you sent you this.`, `${name}، شخصٌ يهتمّ بك أرسل لك هذا.`);
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5.5 16.4 2 12.9 2 8.6 2 5.5 4.4 3 7.4 3c1.9 0 3.6 1 4.6 2.6C13 4 14.7 3 16.6 3 19.6 3 22 5.5 22 8.6c0 4.3-3.5 7.8-10 12.4Z"/></svg>';

  let invited = "";
  try { invited = cleanName(new URLSearchParams(location.hash.slice(1)).get("for")); } catch (e) { invited = ""; }
  const heroContent = $("#heroContent");
  if (invited && heroContent) {
    const line = make("p", "pv-invite fade-in");
    line.style.setProperty("--d", ".05s");
    line.appendChild(svg(HEART));
    const text = make("span");
    const strong = make("strong");
    strong.appendChild(make("bdi", null, invited));
    text.append(strong, document.createTextNode(say(", someone who cares about you sent you this.", "، شخصٌ يهتمّ بك أرسل لك هذا.")));
    line.appendChild(text);
    heroContent.insertBefore(line, heroContent.firstChild);
  }
  if (/(^#|&)for=/.test(location.hash)) {
    try { history.replaceState(history.state, "", location.pathname + location.search); } catch (e) { /* fine */ }
  }

  const shareSec = $("#share");
  if (shareSec) {
    const card = $(".share-card", shareSec);
    const btns = $(".share-btns", shareSec);
    const box = make("div", "pv-name");
    const label = make("label", null, say("Their first name (optional)", "اسم من سترسلها له (اختياري)"));
    label.htmlFor = "pvName";
    const input = make("input");
    Object.assign(input, { id: "pvName", type: "text", maxLength: 30, autocomplete: "off", spellcheck: false });
    input.placeholder = say("e.g. Ahmed", "مثلًا: أحمد");
    input.setAttribute("enterkeyhint", "done");
    input.setAttribute("aria-describedby", "pvNameHint");
    const hint = make("p", "pv-name-hint");
    hint.id = "pvNameHint";
    box.append(label, input, hint);
    if (card && btns) card.insertBefore(box, btns);
    const baseText = shareSec.dataset.shareText || document.title;
    const update = () => {
      const name = cleanName(input.value);
      // While this is a preview, the link keeps ?preview, so whoever opens it sees the greeting too
      shareSec.dataset.link = pageUrl + "?preview" + (name ? "#for=" + encodeURIComponent(name) : "");
      shareSec.dataset.text = !name ? baseText
        : AR ? `${name}، ${baseText}` : `${name}, ${baseText.charAt(0).toLowerCase()}${baseText.slice(1)}`;
      hint.textContent = name ? say(`When they open it: “${greeting(name)}”`, `عندما يفتح الرابط يظهر: «${greeting(name)}»`) : "";
      shareSec.dispatchEvent(new CustomEvent("share:update"));
    };
    input.addEventListener("input", update);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") input.blur(); });
    update();
  }

  /* =========================================================
     2. THE RECOVERY TIMELINE, WITH REAL DATES
        Counted from this minute: "Tonight, 9:52 PM: your heart calms down" ... "3 December 2036: half the risk
        of lung cancer". Each step also shows the money kept by then, from the calculator (it follows any change
        made there). The times move on by themselves while the timeline is on screen.
     ========================================================= */
  const timeline = $("#recovery .timeline");
  const stepEls = timeline ? $$(".step", timeline) : [];
  if (stepEls.length === 5) {
    timeline.classList.add("pv-dated");
    const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR;
    // in the same order as the steps on the page: 20 minutes, 12 hours, 2 to 12 weeks, 1 year, 10 years
    const steps = [
      { after: 20 * MIN },
      { after: 12 * HOUR, days: 0.5 },
      { after: 14 * DAY, until: 84 * DAY, days: 84 },
      { years: 1, days: 365 },
      { years: 10, days: 3652.5 }
    ];
    const timeLocale = AR ? "ar-u-nu-latn" : "en-US";
    const dateLocale = AR ? "ar-u-nu-latn" : "en-GB";
    const time = new Intl.DateTimeFormat(timeLocale, { hour: "numeric", minute: "2-digit" });
    const dayMonth = new Intl.DateTimeFormat(dateLocale, { day: "numeric", month: "long" });
    const fullDate = new Intl.DateTimeFormat(dateLocale, { day: "numeric", month: "long", year: "numeric" });
    const weekday = new Intl.DateTimeFormat(dateLocale, { weekday: "long" });
    const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    const when = (d, now) => {
      const t = time.format(d);
      const tomorrow = new Date(now.getTime());
      tomorrow.setDate(now.getDate() + 1);
      if (sameDay(d, now)) return d.getHours() >= 18 ? say(`Tonight, ${t}`, `الليلة، ${t}`) : say(`Today, ${t}`, `اليوم، ${t}`);
      if (sameDay(d, tomorrow)) return say(`Tomorrow, ${t}`, `غدًا، ${t}`);
      return say(`${weekday.format(d)}, ${t}`, `${weekday.format(d)}، ${t}`);
    };
    const inYears = (now, n) => { const d = new Date(now.getTime()); d.setFullYear(d.getFullYear() + n); return d; };

    const head = $("#recovery .sec-head");
    const nowLine = make("p", "pv-now");
    nowLine.appendChild(make("span", "pv-dot"));
    const nowText = make("span");
    nowLine.appendChild(nowText);
    if (head) head.insertAdjacentElement("afterend", nowLine);

    const parts = stepEls.map((step) => {
      const whenEl = make("p", "pv-when");
      const timeEl = $(".step-time", step);
      if (timeEl) timeEl.insertAdjacentElement("afterend", whenEl);
      const kept = make("span", "pv-kept");
      step.appendChild(kept);
      return { whenEl, kept };
    });

    let lastKey = "";
    const render = () => {
      const now = new Date();
      const cost = site.cost;
      const key = now.getHours() + ":" + now.getMinutes() + "|" + (cost ? cost.daily.toFixed(4) + cost.fmt(1) : "");
      if (key === lastKey) return;
      lastKey = key;
      nowText.textContent = say(`If you stopped right now, at ${time.format(now)}:`, `لو توقفت الآن، الساعة ${time.format(now)}:`);
      steps.forEach((s, i) => {
        let text;
        if (s.years) text = fullDate.format(inYears(now, s.years));
        else if (s.until) text = say(`${dayMonth.format(new Date(now.getTime() + s.after))} to ${dayMonth.format(new Date(now.getTime() + s.until))}`,
          `من ${dayMonth.format(new Date(now.getTime() + s.after))} إلى ${dayMonth.format(new Date(now.getTime() + s.until))}`);
        else text = when(new Date(now.getTime() + s.after), now);
        parts[i].whenEl.textContent = text;
        const kept = parts[i].kept;
        kept.textContent = "";
        if (s.days && cost && cost.daily > 0) {
          const amount = make("b", null, cost.fmt(cost.daily * s.days));
          amount.dir = "ltr";
          if (AR) kept.append(document.createTextNode("وفّرت "), amount);
          else kept.append(amount, document.createTextNode(" saved"));
        }
      });
    };
    render();
    document.addEventListener("site:cost", render);
    let tick = 0;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        const on = entries.some((e) => e.isIntersecting);
        clearInterval(tick);
        if (on) { render(); tick = setInterval(render, 15000); }
      }).observe(timeline);
    }
  }

  /* =========================================================
     3. SMOKE YOU CAN TOUCH
        Where a finger taps or the mouse moves over the opening, the smoke swirls away and thins out, then closes
        again over a second and a half. Only the place and the strength are set here; script.js's shader draws it.
     ========================================================= */
  const stage = $(".stage");
  const smokeCanvas = $("#smoke");
  if (stage && smokeCanvas && site.touch && !reduceMotion) {
    const poke = (e, power) => {
      const r = smokeCanvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x = (e.clientX - r.left) / r.width;
      const y = 1 - (e.clientY - r.top) / r.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) return;
      site.touch.x = x; site.touch.y = y; site.touch.p = power; site.touch.at = performance.now();
    };
    let lastMove = 0;
    stage.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      if (now - lastMove < 32) return;
      lastMove = now;
      poke(e, 0.85);
    }, { passive: true });
    stage.addEventListener("pointerdown", (e) => poke(e, 1), { passive: true });
  }

  /* =========================================================
     4. MEET THE MASTER
        Three whispers from the book's chapter 3 ("Know the whisper") appear between the sections as you scroll,
        hang there a moment and burn away. Then, just before "What is the Master costing you?", a card names him.
     ========================================================= */
  const whispers = [
    ["#journey", say("“You deserve a break.”", "«أنت تستحق استراحة.»")],
    ["#different", say("“Coffee won't taste right without it.”", "«القهوة بلا سيجارة لا طعم لها.»")],
    ["#recovery", say("“One can't hurt.”", "«واحدة لن تضرك.»")]
  ];
  whispers.forEach(([after, text]) => {
    const sec = $(after);
    if (!sec) return;
    const box = make("div", "pv-whisper");
    box.setAttribute("aria-hidden", "true"); // the card below quotes them for screen readers
    const p = make("p");
    splitWords(p, text);
    box.appendChild(p);
    sec.insertAdjacentElement("afterend", box);
    if (reduceMotion) { box.classList.add("say"); return; }
    onScreen(box, () => {
      box.classList.add("say");
      setTimeout(() => box.classList.add("burn"), 2600);
    }, "-30% 0px -30% 0px");
  });

  const costSec = $("#cost");
  if (costSec) {
    const card = make("aside", "pv-master");
    card.id = "master";
    card.setAttribute("aria-labelledby", "pvMasterTitle");
    const inner = make("div", "wrap pv-master-inner");
    const img = make("img", "pv-master-img pv-reveal");
    Object.assign(img, {
      src: "assets/master.webp", width: 400, height: 400, loading: "lazy", decoding: "async",
      alt: say("The Master: a crowned brain on a red throne, smiling, with a gold chain in his hand",
        "السيّد: دماغ يلبس تاجًا ويجلس على عرش أحمر، يبتسم وفي يده سلسلة من ذهب")
    });
    const text = make("div", "pv-master-text pv-reveal");
    const kicker = make("p", "kicker", say("That voice has a name", "لهذا الصوت اسم"));
    const h2 = make("h2");
    h2.id = "pvMasterTitle";
    h2.append(document.createTextNode(say("Meet ", "تعرّف على ")), make("span", "red", say("the Master", "السيّد")));
    const p1 = make("p", null, say(
      "“You deserve a break.” “One can't hurt.” Every smoker knows that whisper. It speaks in your own voice, so it feels like your own idea. It isn't: it's the Master, pulling the chain.",
      "«أنت تستحق استراحة.» «واحدة لن تضرك.» كل مدخن يعرف هذا الهمس. إنه يتكلم بصوتك أنت، فتظنه فكرتك. لكنه ليس أنت: إنه السيّد يشدّ السلسلة."));
    const p2 = make("p", null, say(
      "Chapter 3 of the book, “Know the whisper”, teaches you to hear him coming, and what to do when he calls.",
      "الفصل الثالث من الكتاب، «تعرّف على صوت الهمس»، يعلّمك كيف تسمعه قبل أن يصل، وماذا تفعل حين يناديك."));
    const quote = make("p", "pv-master-quote", say("“The whisper may visit. It does not get to decide.”", "«قد يزورني الهمس، لكنه لا يملك قراري.»"));
    text.append(kicker, h2, p1, p2, quote);
    inner.append(img, text);
    card.appendChild(inner);
    costSec.insertAdjacentElement("beforebegin", card);
    const show = () => { img.classList.add("in"); setTimeout(() => text.classList.add("in"), reduceMotion ? 0 : 180); };
    if (reduceMotion) show(); else onScreen(card, show, "0px 0px -18% 0px");
  }

  /* =========================================================
     5. DAYS A YEAR WITH A CIGARETTE IN YOUR HAND
        In the calculator, under the cigarettes a year: at about 5 minutes a cigarette, 20 a day is 25 whole days.
     ========================================================= */
  const results = $(".calc-results");
  if (results) {
    const days = make("p", "res-note pv-days");
    results.appendChild(days);
    const arDays = (d) => (d === 1 ? "يوم واحد" : d === 2 ? "يومان" : d <= 10 ? `${d} أيام` : `${d} يومًا`);
    let lastDays = -1;
    const render = () => {
      if (!site.cost) return;
      const d = Math.round(site.cost.perDay * 365 * 5 / 1440);
      if (d === lastDays) return;
      lastDays = d;
      days.textContent = "";
      const strong = make("strong", null, AR ? arDays(d) : d === 1 ? "1 day" : `${d} days`);
      days.append(strong, document.createTextNode(say(
        " a year with a cigarette in your hand (about 5 minutes each).",
        " في السنة والسيجارة في يدك (نحو 5 دقائق لكل سيجارة).")));
    };
    render();
    document.addEventListener("site:cost", render);
  }

  /* =========================================================
     6. SOUND, OFF BY DEFAULT
        A switch in the corner. Once it is on: a soft crackle of burning while the opening is on screen, a crisp
        snap when the last cigarette breaks, and a metal clink when the chain snaps. All the sounds are made in the
        browser (no sound files to download). The switch is remembered for this visit only.
     ========================================================= */
  const SOUND_KEY = "lastCigaretteSound";
  const soundBtn = make("button", "pv-sound");
  soundBtn.id = "pvSound";
  soundBtn.type = "button";
  soundBtn.setAttribute("aria-pressed", "false");
  soundBtn.appendChild(svg('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="pv-wave" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/><path class="pv-mute" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'));
  const soundLabel = make("span", null, say("Sound", "الصوت"));
  soundBtn.appendChild(soundLabel);
  document.body.appendChild(soundBtn);

  let ac = null, out = null, noise = null, soundOn = false;
  const audioReady = () => {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ac = new AC();
      out = ac.createGain();
      out.gain.value = 0.9;
      out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); // one second of noise, used by every sound
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === "suspended") ac.resume();
    return true;
  };
  // a short burst of filtered noise: clicks, crackles, the paper tearing
  const burst = (t, dur, freq, q, gain, type = "bandpass") => {
    const src = ac.createBufferSource();
    src.buffer = noise;
    const f = ac.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(out);
    src.start(t, Math.random() * 0.8, dur + 0.05);
  };
  // a ringing tone that dies away: the metal of the chain
  const ring = (t, freq, dur, gain) => {
    const o = ac.createOscillator();
    o.type = "sine"; o.frequency.value = freq;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + dur + 0.05);
  };
  const thump = (t, from, to, dur, gain) => {
    const o = ac.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + dur + 0.05);
  };
  const sounds = {
    on() { const t = ac.currentTime + 0.01; burst(t, 0.03, 3200, 1.2, 0.35); burst(t + 0.05, 0.05, 1800, 1, 0.18); }, // a lighter's flick
    snap() {
      const t = ac.currentTime + 0.01;
      burst(t, 0.05, 2600, 0.7, 0.9, "highpass"); // the crack
      burst(t + 0.008, 0.22, 1300, 0.6, 0.32);     // the paper tearing
      burst(t + 0.03, 0.14, 700, 0.8, 0.18);
      thump(t, 150, 55, 0.14, 0.5);                // and a little weight
    },
    chain() {
      const t = ac.currentTime + 0.01;
      burst(t, 0.035, 4200, 1, 0.6, "highpass");
      [[1180, 1.1, 0.16], [1765, 0.8, 0.11], [2630, 0.6, 0.08], [3910, 0.4, 0.05]].forEach(([f, d, g]) => ring(t, f, d, g));
      // the broken link lands a moment later
      burst(t + 0.16, 0.03, 3600, 1, 0.3, "highpass");
      [[1490, 0.5, 0.07], [2240, 0.35, 0.05]].forEach(([f, d, g]) => ring(t + 0.16, f, d, g));
    }
  };
  // the crackle: tiny pops at random moments, only while the opening is on screen
  let crackleOn = false, crackleTimer = 0, openingVisible = true;
  const crackle = () => {
    if (!crackleOn || !soundOn || !ac) return;
    const t = ac.currentTime + 0.02;
    const loud = Math.random() < 0.12;
    burst(t, 0.006 + Math.random() * 0.02, 1500 + Math.random() * 3500, 0.9, loud ? 0.16 : 0.03 + Math.random() * 0.06);
    crackleTimer = setTimeout(crackle, 40 + Math.random() * 230);
  };
  const setCrackle = () => {
    const want = soundOn && openingVisible;
    if (want === crackleOn) return;
    crackleOn = want;
    clearTimeout(crackleTimer);
    if (want) crackle();
  };
  if (stage && "IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      openingVisible = entries.some((e) => e.isIntersecting);
      setCrackle();
    }).observe($(".hero") || stage);
  }
  const setSound = (on, quiet) => {
    if (on && !audioReady()) return;
    soundOn = on;
    soundBtn.setAttribute("aria-pressed", String(on));
    soundLabel.textContent = on ? say("Sound on", "الصوت يعمل") : say("Sound", "الصوت");
    try { sessionStorage.setItem(SOUND_KEY, on ? "on" : "off"); } catch (e) { /* fine */ }
    if (on && !quiet) sounds.on();
    setCrackle();
  };
  soundBtn.addEventListener("click", () => setSound(!soundOn));
  document.addEventListener("site:snap", () => { if (soundOn && ac) sounds.snap(); });
  document.addEventListener("site:chain", () => { if (soundOn && ac) sounds.chain(); });
  document.addEventListener("visibilitychange", () => {
    if (!ac) return;
    if (document.hidden) { clearTimeout(crackleTimer); crackleOn = false; ac.suspend(); }
    else if (soundOn) { ac.resume(); setCrackle(); }
  });
  // Browsers only allow sound after a tap: a visit that had it on starts with the switch on, and the sound wakes
  // with the first tap anywhere
  let remembered = "off";
  try { remembered = sessionStorage.getItem(SOUND_KEY) || "off"; } catch (e) { /* fine */ }
  if (remembered === "on") {
    soundBtn.setAttribute("aria-pressed", "true");
    soundLabel.textContent = say("Sound on", "الصوت يعمل");
    const wake = (e) => {
      if (e.target.closest && e.target.closest(".pv-sound")) return;
      window.removeEventListener("pointerdown", wake, true);
      setSound(true, true);
    };
    window.addEventListener("pointerdown", wake, true);
  }

  /* =========================================================
     7. A PICTURE FOR A WHATSAPP STATUS
        Made on the phone, in the page's language: the snap's two sentences, the cover and the site's address,
        1080 x 1920 (a phone screen, as WhatsApp and Instagram statuses are). The phone's share menu sends it
        (choose WhatsApp, then "My status"); on computers it downloads.
     ========================================================= */
  if (shareSec) {
    const card = $(".share-card", shareSec);
    const box = make("div", "pv-status");
    box.id = "pvStatus";
    const btn = make("button", "btn btn-line");
    btn.type = "button";
    btn.appendChild(svg('<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M9 15.5l2.2-2.6 1.8 2 2-2.6 2 3.2M9.5 8.5h.01"/></svg>'));
    const btnText = make("span", null, say("Picture for your status", "صورة لحالتك على واتساب"));
    btn.appendChild(btnText);
    btn.disabled = true;
    const note = make("p", "pv-status-note", say("Preparing the picture…", "نجهّز الصورة…"));
    const thumb = make("img");
    thumb.alt = say("The picture: the two sentences, the cover and the site's address", "الصورة: الجملتان والغلاف وعنوان الموقع");
    thumb.hidden = true;
    box.append(btn, thumb, note);
    if (card) card.appendChild(box);

    let file = null;
    const loadImage = (src) => new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = src;
    });
    const wrapLines = (ctx, text, maxW) => {
      const words = text.split(/\s+/);
      const lines = [];
      let line = "";
      words.forEach((w) => {
        const test = line ? line + " " + w : w;
        if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
      });
      if (line) lines.push(line);
      return lines;
    };
    // the same number of lines, as even as they can be
    const wrapBalanced = (ctx, text, maxW) => {
      const n = wrapLines(ctx, text, maxW).length;
      if (n < 2) return [text];
      let lo = 0, hi = maxW;
      for (let i = 0; i < 16; i++) {
        const mid = (lo + hi) / 2;
        if (wrapLines(ctx, text, mid).length > n) lo = mid; else hi = mid;
      }
      return wrapLines(ctx, text, hi);
    };
    const build = async () => {
      const W = 1080, H = 1920;
      const display = AR ? '"Cairo", sans-serif' : '"Montserrat", sans-serif';
      try {
        await Promise.all(AR
          ? [document.fonts.load('900 90px "Cairo"', "السيجارة"), document.fonts.load('700 40px "Cairo"', "السيجارة")]
          : [document.fonts.load('italic 900 80px "Montserrat"'), document.fonts.load('800 34px "Montserrat"'), document.fonts.load('700 36px "Montserrat"')]);
      } catch (e) { /* draw with what there is */ }
      const [cover, grain] = await Promise.all([loadImage(AR ? "assets/cover-ar.webp" : "assets/cover-en.webp"), loadImage("assets/paper-grain.webp").catch(() => null)]);
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fbf4ea";
      ctx.fillRect(0, 0, W, H);
      if (grain) { ctx.fillStyle = ctx.createPattern(grain, "repeat"); ctx.fillRect(0, 0, W, H); }
      // a warm glow behind the cover
      const glow = ctx.createRadialGradient(W / 2, 1330, 40, W / 2, 1330, 620);
      glow.addColorStop(0, "rgba(201, 147, 40, .22)");
      glow.addColorStop(1, "rgba(201, 147, 40, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 700, W, 1220);
      ctx.textAlign = "center";
      ctx.direction = AR ? "rtl" : "ltr";
      ctx.textBaseline = "alphabetic";
      // the book's name at the top
      ctx.fillStyle = "#d7141b";
      if (AR) { ctx.font = `800 44px ${display}`; ctx.fillText("السيجارة الأخيرة", W / 2, 190); }
      else {
        ctx.font = `800 34px ${display}`;
        if ("letterSpacing" in ctx) ctx.letterSpacing = "10px";
        ctx.fillText("THE LAST CIGARETTE", W / 2, 180);
        if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
      }
      ctx.fillStyle = "rgba(201, 147, 40, .9)";
      ctx.fillRect(W / 2 - 40, 222, 80, 4);
      // the two sentences
      const first = say("A cigarette feels good for a moment.", "السيجارة تريحك لحظة.");
      const second = say("Quitting feels good for a lifetime.", "وتركها يريحك العمر كله.");
      const size = AR ? 88 : 80;
      ctx.font = AR ? `900 ${size}px ${display}` : `italic 900 ${size}px ${display}`;
      const lh = size * (AR ? 1.45 : 1.14);
      const l1 = wrapBalanced(ctx, first, 920), l2 = wrapBalanced(ctx, second, 920);
      let y = 330 + size;
      ctx.fillStyle = "#1e1612";
      l1.forEach((l) => { ctx.fillText(l, W / 2, y); y += lh; });
      y += size * 0.35;
      ctx.fillStyle = "#d7141b";
      l2.forEach((l) => { ctx.fillText(l, W / 2, y); y += lh; });
      // the cover, with a soft shadow
      const top = Math.max(y + 30, 940);
      const cw = 470, ch = Math.round(cw * cover.naturalHeight / cover.naturalWidth);
      const maxH = H - 170 - top;
      const k = Math.min(1, maxH / ch);
      const dw = Math.round(cw * k), dh = Math.round(ch * k);
      ctx.save();
      ctx.shadowColor = "rgba(30, 22, 18, .45)";
      ctx.shadowBlur = 50;
      ctx.shadowOffsetY = 24;
      ctx.fillStyle = "#fff";
      ctx.fillRect((W - dw) / 2, top, dw, dh);
      ctx.restore();
      ctx.drawImage(cover, (W - dw) / 2, top, dw, dh);
      // the address
      ctx.direction = "ltr";
      ctx.fillStyle = "#4b3c33";
      ctx.font = `700 38px ${AR ? '"Cairo", sans-serif' : display}`;
      ctx.fillText("breathagain.health", W / 2, H - 80);
      // a JPEG: a tenth of the size of a PNG of the same picture, so it sends quickly
      const blob = await new Promise((resolve) => c.toBlob(resolve, "image/jpeg", 0.9));
      if (!blob) throw new Error("no picture");
      file = new File([blob], AR ? "the-last-cigarette-ar.jpg" : "the-last-cigarette.jpg", { type: "image/jpeg" });
      thumb.src = URL.createObjectURL(blob);
      thumb.hidden = false;
      btn.disabled = false;
      note.textContent = navigator.canShare && navigator.canShare({ files: [file] })
        ? say("Tap it, choose WhatsApp, then “My status”.", "اضغط عليها، واختر واتساب، ثم «حالتي».")
        : say("On a computer it downloads; on a phone it opens the share menu.", "على الكمبيوتر تُحمَّل الصورة، وعلى الهاتف تفتح قائمة المشاركة.");
    };
    onScreen(shareSec, () => {
      build().catch(() => { note.textContent = say("The picture could not be made in this browser.", "تعذّر صنع الصورة في هذا المتصفح."); });
    }, "100% 0px");
    btn.addEventListener("click", async () => {
      if (!file) return;
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file] }); } catch (e) { /* closed the menu */ }
        return;
      }
      const a = document.createElement("a");
      a.href = thumb.src;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
  }

  /* =========================================================
     8. THE OPENING FILM
        The first screen becomes a short film: the book floats, a hand takes it and opens it, and its first words
        write themselves on the page. A tall screen gets the tall film, a wide one the wide film (and switches if the
        phone is turned). While it plays, only a thin burning line (how far along it is) and "Skip" sit on it. Once
        the key sentence is written, the title and the buttons come in around the book. Scrolling, or moving to a
        button with the keyboard, brings them in at once. Off screen the film pauses; it plays once, then holds on
        the open book, with "Watch again". With "reduce motion", or when the browser will not start a film by itself
        (an iPhone saving power), the page opens on the open book with its words, and a button plays the film.
     ========================================================= */
  const hero = $(".hero");
  if (hero && heroContent) {
    const root = document.documentElement;
    const LANG = AR ? "ar" : "en";
    const ARRIVE = 2.4;                       // seconds before the end: the key sentence is written, the title comes in
    const shapeNow = () => (window.innerWidth > window.innerHeight ? "wide" : "tall");
    const file = (shape, end) => `assets/opening-${shape}-${LANG}${end}`;
    let shape = shapeNow();
    let arrived = false;

    const film = make("div", "pv-film");
    film.setAttribute("aria-hidden", "true");
    const video = document.createElement("video");
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    ["muted", "playsinline", "disablepictureinpicture", "disableremoteplayback"].forEach((a) => video.setAttribute(a, ""));
    video.preload = "auto";
    const line = make("span", "pv-film-line");
    const fill = make("i");
    line.appendChild(fill);
    film.append(video, line);

    const skip = make("button", "pv-film-skip", say("Skip", "تخطَّ"));
    skip.type = "button";
    const again = make("button", "pv-film-again");
    again.type = "button";
    again.appendChild(svg('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4v4h4"/></svg>'));
    const againText = make("span", null, say("Watch again", "شاهد مرة أخرى"));
    again.appendChild(againText);

    hero.insertBefore(film, hero.firstChild);
    hero.append(skip, again);
    root.classList.add("pv-film-on");
    hero.classList.add("pv-filming");
    if (site.releaseHero) site.releaseHero();

    const arrive = () => {
      if (arrived) return;
      arrived = true;
      hero.classList.remove("pv-filming");
      hero.classList.add("pv-arrived");
    };
    const finish = (label) => {
      arrive();
      hero.classList.add("pv-ended");
      againText.textContent = label;
    };
    // the browser would not start the film: show the open book with its words, and offer to play it
    const showEnd = () => {
      video.poster = file(shape, "-end.webp");
      finish(say("Play the film", "شغّل الفيلم"));
    };
    const play = () => {
      const p = video.play();
      if (p && p.catch) p.catch(() => { if (video.paused && !arrived) showEnd(); });
    };

    // the burning line, and the moment the title comes in, follow the film itself
    let raf = 0;
    const tick = () => {
      raf = 0;
      const d = video.duration;
      if (d && isFinite(d)) {
        const p = Math.min(1, video.currentTime / d);
        fill.style.transform = `translateX(${((p - 1) * (AR ? -100 : 100)).toFixed(2)}%)`;
        if (!arrived && video.currentTime >= d - ARRIVE) arrive();
      }
      if (!video.paused && !video.ended) raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    video.addEventListener("play", wake);
    video.addEventListener("seeked", wake);
    video.addEventListener("ended", () => finish(say("Watch again", "شاهد مرة أخرى")));

    skip.addEventListener("click", () => {
      const d = video.duration;
      video.pause();
      if (d && isFinite(d)) {
        video.currentTime = Math.max(0, d - 0.05);   // the last picture: the open book with all its words
        finish(say("Watch again", "شاهد مرة أخرى"));
      } else {
        showEnd();
      }
      const first = $(".hero-cta a", heroContent);
      if (first) first.focus({ preventScroll: true });
    });
    again.addEventListener("click", () => {
      arrived = false;
      hero.classList.remove("pv-arrived", "pv-ended");
      hero.classList.add("pv-filming");
      video.poster = file(shape, "-start.webp");
      try { video.currentTime = 0; } catch (e) { /* not loaded yet */ }
      play();
    });

    // scrolling, or the keyboard reaching a button, brings the title in at once (the film plays on behind it)
    heroContent.addEventListener("focusin", arrive);
    const sideways = () => {
      const y = window.scrollY || window.pageYOffset;
      if (y > 30) arrive();
      site.hush = y < 4;                                  // the film covers the smoke: it need not be drawn
      root.classList.toggle("pv-at-top", y < hero.offsetHeight * 0.55);
    };
    window.addEventListener("scroll", sideways, { passive: true });
    sideways();

    // off screen, the film waits
    if ("IntersectionObserver" in window) {
      let resume = false;
      new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) {
          resume = !video.paused && !video.ended;
          if (resume) video.pause();
        } else if (resume) {
          resume = false;
          play();
        }
      }).observe(hero);
    }

    // the phone is turned: the other film takes over at the same moment
    let turnTimer = 0;
    window.addEventListener("resize", () => {
      clearTimeout(turnTimer);
      turnTimer = setTimeout(() => {
        const s = shapeNow();
        if (s === shape) return;
        const t = video.currentTime;
        const running = !video.paused && !video.ended;
        const ended = hero.classList.contains("pv-ended");
        shape = s;
        video.poster = file(s, ended ? "-end.webp" : "-start.webp");
        video.src = file(s, ".mp4");
        video.addEventListener("loadedmetadata", () => {
          try { video.currentTime = Math.min(t, video.duration - 0.05); } catch (e) { /* fine */ }
          if (running) play();
        }, { once: true });
      }, 160);
    });

    video.poster = file(shape, reduceMotion ? "-end.webp" : "-start.webp");
    video.src = file(shape, ".mp4");
    if (reduceMotion) {
      video.preload = "metadata";
      showEnd();
    } else {
      play();
    }
  }
})();
