(() => {
  "use strict";
  const thisScript = document.currentScript;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (x) => x * x * (3 - 2 * x);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const AR = document.documentElement.lang === "ar";
  // The pages hold their own words; a few carry blanks to fill in, like "Today, {time}"
  const fill = (text, values) => String(text || "").replace(/\{(\w+)\}/g, (m, k) => (k in values ? values[k] : m));
  // NEW IDEAS, PREVIEW ONLY: with ?preview in the address (https://breathagain.health/?preview), preview.js and
  // preview.css add the ideas being tried out (see the end of this file). Other visitors never load them.
  // `site` is what the parts of this file (and preview.js) share: where the smoke is touched, what the calculator
  // shows, and whether the opening film covers the smoke.
  const PREVIEW = /[?&]preview(?:[=&]|$)/.test(location.search);
  const site = window.lastCigarette = { preview: PREVIEW, touch: { x: 0.5, y: 0.5, p: 0, at: 0 }, cost: null, hush: false };
  const tell = (name) => { try { document.dispatchEvent(new CustomEvent("site:" + name)); } catch (e) { /* very old browser */ } };
  // Links to another part of the page glide there (CSS scroll-behavior), but only once the visitor has touched, clicked
  // or pressed a key: a visit that opens at a part of the page (ar.html#cost) jumps straight there, without flying past all the rest.
  const glide = () => document.documentElement.classList.add("smooth-scroll");
  ["pointerdown", "touchstart", "keydown"].forEach((t) => window.addEventListener(t, glide, { once: true, passive: true, capture: true }));

  /* =========================================================
     0. VISITOR STATS  (Umami Cloud, no cookies)
        Paste the site's "Website ID" from Umami between the quotes
        to switch the stats on. Left empty, nothing is loaded or counted.
        Besides visits, these moments are counted (by name):
        video-play, share-whatsapp, share-link, join-telegram, join-whatsapp, signup, get-book-click, switch-language,
        exit-offer-shown, exit-offer-signup.
     ========================================================= */
  const STATS_WEBSITE_ID = "a7cb5ea3-334a-40bd-b715-496cd27fce0c";
  if (STATS_WEBSITE_ID && /^https?:$/.test(location.protocol)) {
    const s = document.createElement("script");
    s.defer = true;
    s.src = "https://cloud.umami.is/script.js";
    s.dataset.websiteId = STATS_WEBSITE_ID;
    s.dataset.excludeHash = "true"; // the part after "#" (a section, or a name) is never sent
    document.head.appendChild(s);
  }
  // The exit offer is shown once per visitor, and never after a sign-up: this browser remembers which
  // (localStorage; when the browser does not allow it, the offer can show once per visit).
  const OFFER_KEY = "lastCigaretteOffer";
  const offerMemory = () => { try { return localStorage.getItem(OFFER_KEY); } catch (e) { return null; } };
  const rememberOffer = (v) => { try { localStorage.setItem(OFFER_KEY, v); } catch (e) { /* not allowed: fine */ } };
  function track(name) {
    try { if (window.umami && typeof window.umami.track === "function") window.umami.track(name); } catch (e) { /* stats must never break the page */ }
  }

  /* =========================================================
     1. SLOW-MOTION SMOKE  (WebGL shader, with a 2D fallback)
     ========================================================= */
  const SMOKE_FRAG = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform vec2 uRes;
    uniform float uTime;
    uniform float uDensity;
    uniform vec3 uTouch;                     /* a finger or the mouse: where (0 to 1, from the bottom left) and how strongly */

    float hash(vec2 p) {
      p = fract(p * vec2(234.34, 435.345));
      p += dot(p, p + 34.23);
      return fract(p.x * p.y);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }
    float fbm(vec2 p) {
      float v = 0.0, a = 0.5;
      mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
      for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
      return v;
    }
    void main() {
      vec2 uv = gl_FragCoord.xy / uRes;
      float aspect = uRes.x / uRes.y;
      vec2 dv = (uv - uTouch.xy) * vec2(aspect, 1.0);
      float g = exp(-dot(dv, dv) * 7.0);                               /* 1 at the touch, fading out around it */
      float near = g * uTouch.z;
      float ring = g * (1.0 - g) * 4.0 * uTouch.z;                     /* the band around it, where the smoke is pushed to */
      vec2 w = uv + (vec2(-dv.y, dv.x) * 0.9 - dv * 0.45) * near / vec2(aspect, 1.0); /* the smoke swirls round it and parts */
      vec2 p = vec2(w.x * aspect * 1.9, w.y * 1.25);
      float t = uTime * 0.035;                 /* slow motion */
      p.y -= t * 1.3;                          /* smoke rises */
      vec2 q = vec2(fbm(p + vec2(0.0, t * 0.6)), fbm(p + vec2(5.2, 1.3) - vec2(t * 0.4, 0.0)));
      vec2 r = vec2(fbm(p + 3.4 * q + vec2(1.7, 9.2) + 0.15 * t),
                    fbm(p + 3.4 * q + vec2(8.3, 2.8) + 0.12 * t));
      float f = fbm(p + 2.8 * r);
      float wisps = smoothstep(0.44, 0.98, f * 1.1 + 0.2 * r.x - 0.04);
      float low = smoothstep(1.15, 0.0, uv.y);                       /* thicker near the bottom */
      vec2 c = (uv - vec2(0.5, 0.56)) * vec2(1.4, 1.0);
      float aroundTitle = smoothstep(0.10, 0.75, length(c));         /* lighter behind the title */
      float a = wisps * (0.38 + 0.62 * low) * mix(0.4, 1.0, aroundTitle) * uDensity * 0.66 * (1.0 - 0.9 * near) * (1.0 + 0.9 * ring);
      vec3 col = mix(vec3(0.31, 0.27, 0.25), vec3(0.6, 0.55, 0.52), f);
      gl_FragColor = vec4(col * a, a);
    }`;

  function createGLSmoke(canvas) {
    let gl = null;
    try {
      gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    } catch (e) { gl = null; }
    if (!gl) return null;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = compile(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}");
    const fs = compile(gl.FRAGMENT_SHADER, SMOKE_FRAG);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uDensity = gl.getUniformLocation(prog, "uDensity");
    const uTouch = gl.getUniformLocation(prog, "uTouch");
    const SCALE = 0.5; // smoke is soft, so half resolution looks the same and is much lighter
    const MAX_W = 640; // and on big screens it stays soft at this width too

    return {
      resize() {
        const k = SCALE * Math.min(1, MAX_W / Math.max(1, canvas.clientWidth * SCALE));
        canvas.width = Math.max(1, Math.round(canvas.clientWidth * k));
        canvas.height = Math.max(1, Math.round(canvas.clientHeight * k));
        gl.viewport(0, 0, canvas.width, canvas.height);
      },
      draw(t, density, touch) {
        if (gl.isContextLost()) return;
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, t);
        gl.uniform1f(uDensity, density);
        gl.uniform3f(uTouch, touch ? touch.x : 0.5, touch ? touch.y : 0.5, touch ? touch.s : 0);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  function create2DSmoke(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return { resize() {}, draw() {} };
    const tex = document.createElement("canvas");
    tex.width = tex.height = 256;
    const t2 = tex.getContext("2d");
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, d = Math.random() * 70;
      const x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * 0.6, r = 18 + Math.random() * 46;
      const g = t2.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(90, 80, 74, 0.10)");
      g.addColorStop(1, "rgba(90, 80, 74, 0)");
      t2.fillStyle = g;
      t2.beginPath(); t2.arc(x, y, r, 0, Math.PI * 2); t2.fill();
    }
    let W = 0, H = 0, puffs = [];
    return {
      resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        W = canvas.clientWidth; H = canvas.clientHeight;
        canvas.width = W * dpr; canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = Math.round(clamp(W / 28, 16, 46));
        puffs = Array.from({ length: n }, () => ({
          x: Math.random(), y0: Math.random(), s: 0.35 + Math.random() * 0.65,
          v: 0.006 + Math.random() * 0.012, rot: Math.random() * 6.28,
          vr: (Math.random() - 0.5) * 0.05, a: 0.3 + Math.random() * 0.5, ph: Math.random() * 6.28
        }));
      },
      draw(t, density) {
        ctx.clearRect(0, 0, W, H);
        const big = Math.max(W, H) * 0.55;
        for (const p of puffs) {
          const size = p.s * big, span = H + size * 1.2;
          const y = H + size * 0.6 - ((p.y0 + p.v * t) % 1) * span;
          const x = p.x * W + Math.sin(t * 0.18 + p.ph) * 24;
          const life = clamp((H + size * 0.6 - y) / (H * 0.35), 0, 1) * clamp((y + size * 0.6) / (H * 0.35), 0, 1);
          ctx.globalAlpha = p.a * life * density;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(p.rot + p.vr * t);
          ctx.drawImage(tex, -size / 2, -size / 2, size, size);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      }
    };
  }

  /* =========================================================
     2. GOLD DUST  (a diagonal band of glitter, like the cover)
     ========================================================= */
  function createDust(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return { resize() {}, draw() {} };
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const s2 = sprite.getContext("2d");
    const g = s2.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(255, 226, 150, 1)");
    g.addColorStop(0.25, "rgba(232, 178, 64, .85)");
    g.addColorStop(1, "rgba(201, 147, 40, 0)");
    s2.fillStyle = g;
    s2.fillRect(0, 0, 32, 32);

    let W = 0, H = 0, parts = [];
    const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 2;
    function seed() {
      const n = Math.round(clamp((W * H) / 7000, 70, 230));
      parts = Array.from({ length: n }, () => {
        const inBand = Math.random() < 0.82;
        return {
          inBand,
          u0: Math.random(),
          off: gauss() * (0.05 + Math.random() * 0.06),
          x0: Math.random(), y0: Math.random(),
          speed: 0.004 + Math.random() * 0.008,
          r: 1.2 + Math.pow(Math.random(), 3) * 7,
          a: 0.35 + Math.random() * 0.65,
          tw: 0.5 + Math.random() * 1.6,
          ph: Math.random() * 6.28
        };
      });
    }
    return {
      resize() {
        const dpr = 1; // soft glitter: sharper pixels would not show, and one pixel per point keeps the canvas light on phones
        const nw = canvas.clientWidth, nh = canvas.clientHeight;
        const reseed = Math.abs(nw - W) > 2 || Math.abs(nh - H) > 140 || !parts.length;
        W = nw; H = nh;
        canvas.width = W * dpr; canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (reseed) seed();
      },
      draw(t, density) {
        ctx.clearRect(0, 0, W, H);
        for (const p of parts) {
          let x, y;
          if (p.inBand) {
            const u = (p.u0 + p.speed * t) % 1;          // drift along the band
            x = u * (W + 40) - 20;
            y = H * (0.80 - 0.44 * u + p.off);
          } else {
            x = p.x0 * W;
            y = ((p.y0 - p.speed * 0.6 * t) % 1 + 1) % 1 * H;
          }
          const tw = 0.5 + 0.5 * Math.sin(t * p.tw + p.ph);
          ctx.globalAlpha = p.a * (0.35 + 0.65 * tw) * density;
          ctx.drawImage(sprite, x - p.r, y - p.r, p.r * 2, p.r * 2);
        }
        ctx.globalAlpha = 1;
      }
    };
  }

  /* =========================================================
     3. BURNT CORNER  (glowing crack, like the cover's top right)
     ========================================================= */
  function buildBurnCorner(svg) {
    if (!svg) return;
    const NS = "http://www.w3.org/2000/svg";
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const P0 = [104, -6], C = [262, 150], P2 = [406, 292];
    const pts = [];
    const N = 40;
    let j = 0;
    for (let i = 0; i <= N; i++) {
      const t = i / N, mt = 1 - t;
      const x = mt * mt * P0[0] + 2 * mt * t * C[0] + t * t * P2[0];
      const y = mt * mt * P0[1] + 2 * mt * t * C[1] + t * t * P2[1];
      const dx = 2 * mt * (C[0] - P0[0]) + 2 * t * (P2[0] - C[0]);
      const dy = 2 * mt * (C[1] - P0[1]) + 2 * t * (P2[1] - C[1]);
      const len = Math.hypot(dx, dy) || 1;
      const notch = rnd() < 0.1 ? (rnd() - 0.3) * 14 : 0;
      j = j * 0.55 + (rnd() - 0.5) * 8 + notch;
      pts.push([x + (-dy / len) * j, y + (dx / len) * j]);
    }
    const line = "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");
    const area = line + " L 406 -6 Z";
    const el = (name, attrs) => {
      const e = document.createElementNS(NS, name);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      return e;
    };
    const defs = el("defs", {});
    const blur = el("filter", { id: "bc-blur", x: "-30%", y: "-30%", width: "160%", height: "160%" });
    blur.appendChild(el("feGaussianBlur", { stdDeviation: "5" }));
    const grad = el("linearGradient", { id: "bc-singe", x1: "0", y1: "1", x2: "1", y2: "0" });
    grad.appendChild(el("stop", { offset: "0", "stop-color": "#9a5a24", "stop-opacity": ".22" }));
    grad.appendChild(el("stop", { offset: ".5", "stop-color": "#b8773a", "stop-opacity": ".10" }));
    grad.appendChild(el("stop", { offset: "1", "stop-color": "#c98f52", "stop-opacity": ".04" }));
    defs.append(blur, grad);
    // Three stacked <svg> layers, so the moving parts never make the browser redraw the rest:
    //   glow (under): the blurred glow; it flickers by changing the opacity of the whole layer
    //   svg (middle): the singed area and the dark crack; never changes
    //   fx (top):     the crawling embers and the sparks; the only part redrawn every frame
    const layer = (cls) => {
      const s = svg.cloneNode(false);
      s.removeAttribute("id");
      s.classList.add(cls);
      return s;
    };
    const glowSvg = layer("burn-glow");
    const fxSvg = layer("burn-fx");
    glowSvg.appendChild(defs);
    glowSvg.appendChild(el("path", { d: line, fill: "none", stroke: "#ef6a1c", "stroke-width": "14", "stroke-opacity": ".6", filter: "url(#bc-blur)" }));
    svg.appendChild(el("path", { d: area, fill: "url(#bc-singe)" }));
    svg.appendChild(el("path", { d: line, fill: "none", stroke: "#2a170d", "stroke-width": "5", "stroke-linejoin": "round", "stroke-linecap": "round" }));
    fxSvg.appendChild(el("path", { d: line, class: "embers", fill: "none", stroke: "#ffb347", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-dasharray": "7 11 2 16 10 7 3 12" }));
    [0.14, 0.3, 0.47, 0.62, 0.78, 0.9].forEach((t, i) => {
      const p = pts[Math.round(t * N)];
      const c = el("circle", { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: (1.4 + (i % 3) * 0.6).toFixed(1), fill: "#ffc861", class: "spark" });
      c.style.animationDelay = (i * 0.7).toFixed(1) + "s";
      fxSvg.appendChild(c);
    });
    svg.before(glowSvg);
    svg.after(fxSvg);
  }

  /* =========================================================
     4. OPENING STAGE: the opening film, wiring smoke, dust, scroll effects
     ========================================================= */
  const stage = $(".stage");
  const smokeCanvas = $("#smoke");
  const dustCanvas = $("#dust");
  const heroContent = $("#heroContent");
  const ready = $("#ready");
  const topbar = $("#topbar");
  const main = $("#main");
  const burnLine = $(".burnline");
  const burnFill = burnLine && $("i", burnLine);
  // The small "scroll" arrow under the title: shown a moment after the title has come in, gone once you scroll
  const scrollCue = $("#scrollCue");
  let cueReady = reduceMotion;

  // THE OPENING FILM: the first screen is a short film. The book floats, a hand takes it and opens it, and its first
  // words write themselves on the page (data-film in the page: assets/opening-tall-en.mp4 for a screen held upright,
  // -wide- for the rest; it switches if a phone is turned). While it plays, only a thin burning line (how far along it
  // is) and "Skip" sit on it. Once the key sentence is written, the title and the buttons come in around the book;
  // scrolling, or reaching a button with the keyboard, brings them in at once. Off screen the film waits; it plays
  // once, then holds on the open book, with "Watch again". With "reduce motion", or when the browser will not start a
  // film by itself (an iPhone saving power), the page opens on the open book with its words, and a button plays it.
  const root = document.documentElement;
  const hero = $(".hero");
  const film = $("#film");
  const filmVideo = film && $("video", film);
  const filmSkip = $("#filmSkip");
  const filmAgain = $("#filmAgain");
  if (hero && heroContent && filmVideo && filmSkip && filmAgain && film.dataset.film) {
    const video = filmVideo;
    const ARRIVE = 2.4;                       // seconds before the end: the key sentence is written, the title comes in
    const shapeNow = () => (window.innerWidth > window.innerHeight ? "wide" : "tall");
    const file = (shape, end) => film.dataset.film.replace("{shape}", shape) + end;
    const lineFill = $(".film-line i", film);
    const againText = $("span", filmAgain);
    const WATCH_AGAIN = againText.textContent;
    const PLAY_FILM = filmAgain.dataset.play || WATCH_AGAIN;
    let shape = shapeNow();
    let arrived = false;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.preload = "auto";
    film.hidden = false;
    filmSkip.hidden = false;
    filmAgain.hidden = false;
    root.classList.add("film-on");
    hero.classList.add("filming");
    root.classList.remove("film-wait");

    const arrive = () => {
      if (arrived) return;
      arrived = true;
      hero.classList.remove("filming");
      hero.classList.add("arrived");
    };
    const finish = (label) => {
      arrive();
      hero.classList.add("ended");
      againText.textContent = label;
    };
    // the browser would not start the film: show the open book with its words, and offer to play it
    const showEnd = () => {
      video.poster = file(shape, "-end.webp");
      finish(PLAY_FILM);
    };
    const play = () => {
      const p = video.play();
      if (p && p.catch) p.catch(() => { if (video.paused && !arrived) showEnd(); });
    };

    // the burning line, and the moment the title comes in, follow the film itself
    let lineRaf = 0;
    const tick = () => {
      lineRaf = 0;
      const d = video.duration;
      if (d && isFinite(d) && lineFill) {
        const p = Math.min(1, video.currentTime / d);
        lineFill.style.transform = `translateX(${((p - 1) * (AR ? -100 : 100)).toFixed(2)}%)`;
        if (!arrived && video.currentTime >= d - ARRIVE) arrive();
      }
      if (!video.paused && !video.ended) lineRaf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!lineRaf) lineRaf = requestAnimationFrame(tick); };
    video.addEventListener("play", wake);
    video.addEventListener("seeked", wake);
    video.addEventListener("ended", () => finish(WATCH_AGAIN));

    filmSkip.addEventListener("click", () => {
      const d = video.duration;
      video.pause();
      if (d && isFinite(d)) {
        video.currentTime = Math.max(0, d - 0.05);   // the last picture: the open book with all its words
        finish(WATCH_AGAIN);
      } else {
        showEnd();
      }
      const first = $(".hero-cta a", heroContent);
      if (first) first.focus({ preventScroll: true });
    });
    filmAgain.addEventListener("click", () => {
      arrived = false;
      hero.classList.remove("arrived", "ended");
      hero.classList.add("filming");
      video.poster = file(shape, "-start.webp");
      try { video.currentTime = 0; } catch (e) { /* not loaded yet */ }
      play();
    });

    // scrolling, or the keyboard reaching a button, brings the title in at once (the film plays on behind it)
    heroContent.addEventListener("focusin", arrive);
    const filmScroll = () => {
      const y = window.scrollY || window.pageYOffset;
      if (y > 30) arrive();
      site.hush = y < 4;                                  // the film covers the smoke: it need not be drawn
      root.classList.toggle("at-top", y < hero.offsetHeight * 0.55);
    };
    window.addEventListener("scroll", filmScroll, { passive: true });
    filmScroll();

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
        const ended = hero.classList.contains("ended");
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
  } else {
    root.classList.remove("film-wait");
  }

  buildBurnCorner($("#burnCorner"));
  const smoke = (smokeCanvas && (createGLSmoke(smokeCanvas) || create2DSmoke(smokeCanvas))) || { resize() {}, draw() {} };
  const dust = dustCanvas ? createDust(dustCanvas) : { resize() {}, draw() {} };

  let density = 1;
  let running = false;
  let raf = 0;
  let lastDraw = -1e9;
  let scrollingUntil = 0; // while the page is being scrolled, the smoke and the dust hold still
  const T_OFFSET = 30; // start mid-stream so the smoke is already there on load
  const t0 = performance.now();

  const touchNow = { x: 0.5, y: 0.5, s: 0 };
  function render(now) {
    const t = (now - t0) / 1000 + T_OFFSET;
    // a touch (set by the finger or the mouse, below) is strongest at first and dies away over two seconds
    const tk = site.touch.at ? clamp(1 - (now - site.touch.at) / 2000, 0, 1) : 0;
    touchNow.x = site.touch.x; touchNow.y = site.touch.y; touchNow.s = site.touch.p * smooth(tk);
    smoke.draw(t, 1, touchNow); // how thick the smoke is (density) is the layers' opacity, set in onScroll
    dust.draw(t, 1);
    lastDraw = now;
  }
  function loop(now) {
    // The smoke moves in slow motion, so 30 frames a second look the same as 60 at half the work; and nothing is
    // drawn while the page is being scrolled, so the scrolling (and what it moves) gets the whole frame on phones.
    // site.hush: the opening film covers the whole opening, so nothing needs drawing
    if (now >= scrollingUntil && now - lastDraw >= 28 && !site.hush) render(now);
    if (running) raf = requestAnimationFrame(loop);
  }
  function setDensity(d) {
    if (d === density) return;
    density = d;
    const o = d >= 1 ? "" : d.toFixed(3);
    if (smokeCanvas) smokeCanvas.style.opacity = o;
    if (dustCanvas) dustCanvas.style.opacity = o;
  }
  function startLoop() {
    if (running) return;
    if (reduceMotion) { render(t0); return; }
    running = true;
    raf = requestAnimationFrame(loop);
  }
  function stopLoop() { running = false; cancelAnimationFrame(raf); }

  // Redraw the canvases only for a real size change. On phones and iPads the browser's toolbars slide in and out
  // while you scroll, which fires "resize"; rebuilding both canvases each time made the opening stutter.
  let lastW = 0, lastH = 0;
  function resizeAll(force) {
    const w = window.innerWidth, h = window.innerHeight;
    if (force !== true && w === lastW && Math.abs(h - lastH) < 160) return;
    lastW = w; lastH = h;
    smoke.resize();
    dust.resize();
    if (!running) render(performance.now());
  }
  resizeAll(true);
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeAll, 120);
  });

  if ("IntersectionObserver" in window && stage) {
    new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? startLoop() : stopLoop()));
    }).observe(stage);
  } else {
    startLoop();
  }

  // SMOKE YOU CAN TOUCH: where a finger taps or the mouse moves over the opening, the smoke swirls away and thins out,
  // then closes again over two seconds. Only the place and the strength are set here; the smoke's shader draws it.
  if (stage && smokeCanvas && !reduceMotion) {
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

  // "Your journey starts now. Are you ready?": once the message is on screen, its words come in
  // one after another by themselves (CSS transitions, see .ready-line .w). Only opacity and position
  // change, which the browser animates without repainting, so scrolling stays smooth.
  let wordIndex = 0;
  $$("[data-words]").forEach((line, lineIndex) => {
    const parts = line.textContent.trim().split(/\s+/);
    line.textContent = "";
    if (lineIndex > 0) wordIndex += 2; // a short pause before the question
    parts.forEach((w, i) => {
      const span = document.createElement("span");
      span.className = "w";
      span.textContent = w;
      span.style.setProperty("--i", wordIndex++);
      line.appendChild(span);
      if (i < parts.length - 1) line.appendChild(document.createTextNode(" "));
    });
  });
  const firstLine = ready && $(".ready-line", ready);
  if (ready && firstLine) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      ready.classList.add("show");
    } else {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) ready.classList.add("show");
        // hide again only after scrolling back up above it, so it plays again next time
        else if (e.boundingClientRect.top > 0) ready.classList.remove("show");
      }, { threshold: 0.6, rootMargin: "0px 0px -4% 0px" }).observe(firstLine); // as soon as it is coming up the screen
    }
  }

  // THE LAST CIGARETTE SNAPS (drawn by createCigarette, section 10). The first sentence comes in as the cigarette comes
  // into view (.seen). A moment after the cigarette and both sentences are all on screen, it flexes and snaps in two,
  // and the second sentence comes in (.snapped). It plays once per visit and stays broken; scrolled away before it
  // bends, it waits for the next time. With "reduce motion" it is simply shown broken, with both sentences.
  const snapScene = $("#snapScene");
  const snapCanvas = snapScene && $(".snap-canvas", snapScene);
  const cig = snapCanvas && snapCanvas.getContext && window.Path2D ? createCigarette(snapCanvas) : null;
  const snap = snapScene && { state: reduceMotion || !cig ? "done" : "wait", t0: 0, raf: 0, near: false, rt: 0 };
  function showSnap() { // the cigarette as it is now: whole, or at rest in two
    if (!cig || !snap.near || snap.state === "play") return;
    if (snap.state === "done") { cig.draw(cig.T.end); cig.release(); } else cig.draw(0);
  }
  function fitSnap() { // match the canvas to its box (on the way in, and when the window changes size), at no more
    if (!cig || !snap.near) return false; // than 2 pixels a point: on sharper phones it looks the same, at half the work
    return cig.resize(snapCanvas.clientWidth, Math.min(window.devicePixelRatio || 1, 2));
  }
  function snapTick(now) {
    const t = (now - snap.t0) / 1000;
    if (t >= cig.T.end) { snap.state = "done"; snap.raf = 0; snapScene.classList.add("snapped"); showSnap(); return; }
    if (t >= cig.T.hold) cig.draw(t); // (until then it lies still, as already drawn)
    if (!snap.told && t >= cig.T.snap) { snap.told = true; tell("snap"); }
    if (t >= cig.T.snap + 0.15) snapScene.classList.add("snapped");
    snap.raf = requestAnimationFrame(snapTick);
  }
  function followSnap(c, h, vh, barH) { // c, h: where the cigarette and the sentences are on screen
    if (c.top < vh - 40) snapScene.classList.add("seen");
    if (snap.state === "wait") {
      // the whole cigarette in view below the top bar, and the sentences too (or, on a screen too short for all of it,
      // the cigarette in the upper part)
      const whole = c.top >= barH && c.bottom <= vh;
      const fits = h.bottom - c.top <= vh * 0.92 - barH;
      if (whole && (fits ? h.bottom <= vh * 0.92 : c.top <= barH + (vh - barH) * 0.6)) {
        snap.state = "play"; snap.t0 = performance.now(); snap.raf = requestAnimationFrame(snapTick);
      }
    } else if (snap.state === "play" && (c.bottom < barH || c.top > vh) && performance.now() - snap.t0 < cig.T.flex * 1000) {
      cancelAnimationFrame(snap.raf); // gone again before it bent: it waits, whole, for the next time
      snap.state = "wait";
      showSnap();
    }
  }
  if (snap) {
    if (snap.state === "done") snapScene.classList.add("seen", "snapped");
    const nearSnap = () => { snap.near = true; fitSnap(); if (cig) cig.prepare(showSnap); };
    if (cig && "IntersectionObserver" in window) {
      // draw it in idle moments while it is still a screen or so away
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); nearSnap(); } }, { rootMargin: "150% 0px" });
      io.observe(snapScene);
    } else if (cig) {
      nearSnap();
    }
    window.addEventListener("resize", () => {
      clearTimeout(snap.rt);
      snap.rt = setTimeout(() => { if (fitSnap()) showSnap(); }, 150); // (while it plays, the next frame draws it anew)
    });
  }

  const part = (p, a, b) => clamp((p - a) / (b - a), 0, 1); // how far p is from a to b (0 to 1)

  // THE BOOK CLOSES: an open book that closes while its section scrolls by, ending on the front cover.
  // "enter" is how far the section has come up the screen; "pinned" is how far you have scrolled while it holds still.
  const bookScene = $("#bookScene");
  const book = bookScene && {
    el: $(".book", bookScene), cover: $(".book-cover", bookScene), shadow: $(".book-shadow", bookScene),
    box: $(".book3d", bookScene), head: $(".book-head", bookScene), cta: $(".book-cta", bookScene)
  };
  const bookDir = document.documentElement.dir === "rtl" ? -1 : 1; // an Arabic book opens the other way
  function drawBook(enter, pinned, bw) {
    const a = smooth(part(enter, 0.2, 0.8));      // the open book comes up into view...
    const c = smooth(part(pinned, 0.04, 0.78));   // ...and closes while the section holds still
    const shift = (1 - c) * (bw / 2) * bookDir;   // keeps the open spread centred, then the closed book
    const tilt = (1 - c) * 22;                    // open, it lies back a little; closed, it faces you
    book.el.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0) rotateX(${tilt.toFixed(2)}deg)`; // (no rise while it moves with the page: it would judder on iPhones)
    book.cover.style.transform = `rotateY(${(-180 * (1 - c) * bookDir).toFixed(2)}deg) translateZ(2px)`;
    book.box.style.opacity = a.toFixed(3);
    book.head.style.opacity = a.toFixed(3);
    book.shadow.style.transform = `scaleX(${(1 - c * 0.45).toFixed(3)})`;
    // the button comes in once the book is closed (at once for keyboard users who reach it, so it never vanishes under them)
    const cta = book.cta.contains(document.activeElement) ? 1 : smooth(part(pinned, 0.72, 0.9));
    book.cta.style.opacity = cta.toFixed(3);
    book.cta.style.transform = `translateY(${((1 - cta) * 14).toFixed(1)}px)`;
    book.cta.style.visibility = cta > 0.02 ? "visible" : "hidden";
  }
  if (book && reduceMotion) drawBook(1, 1, 0); // "reduce motion": the book is simply shown closed

  // CAN YOU BREAK THE CHAIN?: every frame of a short clip of a real chain cracking (assets/chain/f00.webp ...) is
  // drawn on a canvas as you scroll, while the first two sentences come and go; then a link snaps and the picture
  // freezes on the sparks. The chain glides after the scroll (so the steps of a mouse wheel become smooth motion) and
  // neighbouring frames are blended, so it moves like a video. Only with motion allowed (otherwise the still version
  // shows). The frames load, and are decoded ahead of time, once the section gets near.
  const chainScene = $("#chainScene");
  const chain = chainScene && !reduceMotion && window.HTMLCanvasElement && {
    track: $(".chain-track", chainScene), canvas: $(".chain-canvas", chainScene), lines: $$(".chain-pin .chain-line", chainScene),
    halves: $$(".chain-half", chainScene), yes: $(".chain-yes", chainScene), heat: $(".chain-heat", chainScene), title: "",
    dir: document.documentElement.dir === "rtl" ? -1 : 1,
    frames: [], shown: "", count: Number(chainScene.dataset.frames) || 0,
    target: 0, q: -1, raf: 0, last: 0, on: false
  };
  if (chain) {
    chainScene.classList.add("chain-live");
    chain.ctx = chain.canvas.getContext("2d");
    const loadFrames = () => {
      for (let i = 0; i < chain.count; i++) {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          // decode now (off the main thread), so drawing it later never stalls the scrolling
          const ready = () => { img.ok = true; if (chain.q >= 0) drawChain(chain.q); };
          if (img.decode) img.decode().then(ready, ready); else ready();
        };
        img.src = `assets/chain/f${String(i).padStart(2, "0")}.webp`;
        chain.frames[i] = img;
      }
    };
    if ("IntersectionObserver" in window) {
      const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); loadFrames(); } }, { rootMargin: "200% 0px" });
      near.observe(chainScene);
    } else {
      loadFrames();
    }
  }
  const lineTimes = [[-1, 0, 0.26, 0.34], [0.34, 0.42, 0.63, 0.71]]; // in, fully in, going, gone
  const CRACKED = 84, LAST = 87; // the last frame before the link breaks, and the frame it freezes on (sparks in the air)
  function frameAt(k) {
    // the nearest ready frame at or before k (so a slow connection still shows something sensible)
    for (; k >= 0; k--) if (chain.frames[k] && chain.frames[k].ok) return k;
    return -1;
  }
  function drawFrame(f) {
    // between two frames, the next one is blended in (in twelfths: smooth, and few redraws); the break is a clean cut
    const i = Math.floor(f);
    const mix = i >= CRACKED ? 0 : Math.round((f - i) * 12) / 12;
    const a = frameAt(i), b = mix > 0 ? frameAt(i + 1) : -1;
    if (a < 0) return;
    const key = b > a ? a + ":" + mix : String(a);
    if (key === chain.shown) return;
    const { ctx, canvas } = chain;
    ctx.globalAlpha = 1;
    ctx.drawImage(chain.frames[a], 0, 0, canvas.width, canvas.height);
    if (b > a) { ctx.globalAlpha = mix; ctx.drawImage(chain.frames[b], 0, 0, canvas.width, canvas.height); ctx.globalAlpha = 1; }
    chain.shown = key;
  }
  function drawChain(q) {
    // the cracks grow steadily through the two sentences, then the link snaps and the picture freezes on the sparks;
    // at the end the middle stops holding still and the page scrolls on to the last two sentences
    drawFrame(q < 0.75 ? part(q, 0, 0.75) * CRACKED : CRACKED + Math.round(part(q, 0.75, 0.81) * (LAST - CRACKED)));
    if (q >= 0.75 && !chain.told) { chain.told = true; tell("chain"); } else if (q < 0.6) chain.told = false;
    chain.lines.forEach((el, i) => {
      const t = lineTimes[i];
      const v = Math.min(smooth(part(q, t[0], t[1])), 1 - smooth(part(q, t[2], t[3])));
      el.style.opacity = v.toFixed(3);
      el.style.transform = `translateY(${((1 - v) * 18).toFixed(1)}px)`;
    });
    // the question heats up as the chain cracks, splits apart when it snaps, and the answer comes in its place
    const heat = q < 0.75 ? 0.7 * smooth(part(q, 0.04, 0.75)) : q < 0.79 ? 0.7 + 0.3 * part(q, 0.75, 0.79) : 1 - 0.2 * part(q, 0.79, 0.86);
    const brk = smooth(part(q, 0.75, 0.8)), yes = smooth(part(q, 0.78, 0.85));
    const key = heat.toFixed(3) + brk.toFixed(3) + yes.toFixed(3);
    if (!chain.yes || !chain.heat || key === chain.title) return; // (an older cached page has no answer to show)
    chain.title = key;
    chain.heat.style.opacity = heat.toFixed(3);
    chain.halves.forEach((el, i) => {
      const s = (i ? 1 : -1) * chain.dir; // the first half goes one way, the second the other (mirrored in Arabic)
      el.style.opacity = (1 - brk).toFixed(3);
      el.style.transform = brk ? `translate(${(s * brk * 0.35).toFixed(3)}em, ${(brk * 0.18).toFixed(3)}em) rotate(${(s * brk * 5).toFixed(2)}deg)` : "";
    });
    chain.yes.style.opacity = yes.toFixed(3);
    chain.yes.style.transform = `scale(${(0.86 + 0.14 * yes).toFixed(3)})`;
  }
  function chainTick(now) {
    // glide towards where the scroll is (about a seventh of a second behind it)
    const dt = chain.last ? Math.min(0.1, (now - chain.last) / 1000) : 1 / 60;
    chain.last = now;
    chain.q += (chain.target - chain.q) * (1 - Math.exp(-dt / 0.14));
    if (Math.abs(chain.target - chain.q) < 0.0005) chain.q = chain.target;
    drawChain(chain.q);
    if (chain.q !== chain.target) chain.raf = requestAnimationFrame(chainTick);
    else { chain.raf = 0; chain.last = 0; }
  }
  function followChain(q, onScreen) {
    if (!onScreen) { chain.on = false; return; }
    chain.target = q;
    if (!chain.on || chain.q < 0) { chain.on = true; chain.q = q; drawChain(q); return; } // just came into view: no glide from far away
    if (!chain.raf) { chain.last = 0; chain.raf = requestAnimationFrame(chainTick); }
  }

  function onScroll() {
    const vh = window.innerHeight;
    const y = window.scrollY || window.pageYOffset;
    // Measure everything first, then change styles, so the browser never has to lay out the page twice
    const sr = stage ? stage.getBoundingClientRect() : null;
    const stageH = stage ? stage.offsetHeight : 0;
    const mainTop = main ? main.getBoundingClientRect().top + y : 0;
    const pageH = document.documentElement.scrollHeight;
    const snapRect = snap && snap.state !== "done" ? snapCanvas.getBoundingClientRect() : null;
    const snapText = snapRect ? snapCanvas.nextElementSibling.getBoundingClientRect() : null;
    const barH = snapRect && topbar ? topbar.offsetHeight : 0;
    const bookRect = book && !reduceMotion ? bookScene.getBoundingClientRect() : null;
    const bookOn = bookRect && bookRect.top < vh && bookRect.bottom > 0;
    const chainRect = chain ? chain.track.getBoundingClientRect() : null;
    const bookW = bookOn ? book.el.offsetWidth : 0;

    // The title scrolls away with the page and fades into the smoke on its way out. Only its opacity is set here:
    // the phone moves it (a position set from here would trail behind the scrolling on iPhones and make it judder),
    // and it is still fading out while "Your journey starts now" comes up, so the screen is never empty.
    if (heroContent && !reduceMotion) {
      const k = clamp((y - vh * 0.12) / (vh * 0.6), 0, 1);
      const o = (1 - k).toFixed(2);
      if (heroContent.style.opacity !== o) heroContent.style.opacity = o;
      // Once it has faded out it cannot be clicked, but it stays readable (screen readers still find the page's title).
      const pe = k >= 1 ? "none" : "";
      if (heroContent.style.pointerEvents !== pe) heroContent.style.pointerEvents = pe;
    }

    if (scrollCue) scrollCue.classList.toggle("on", cueReady && y < 40);

    // Smoke slowly clears as the journey starts
    if (sr) {
      const s = clamp(-sr.top / Math.max(1, stageH - vh), 0, 1);
      setDensity(s < 0.5 ? 1 : 1 - smooth((s - 0.5) / 0.5) * 0.82);
      if (topbar) topbar.classList.toggle("show", sr.bottom < 80);
    }

    // The book closes while its section scrolls by
    if (bookOn) {
      drawBook(clamp((vh - bookRect.top) / vh, 0, 1), clamp(-bookRect.top / Math.max(1, bookRect.height - vh), 0, 1), bookW);
    }

    // The chain cracks and snaps while the top of its section holds still (it glides after the scroll)
    if (chain) {
      const on = chainRect.top < vh && chainRect.bottom > 0;
      followChain(on ? clamp(-chainRect.top / Math.max(1, chainRect.height - vh), 0, 1) : 0, on);
    }

    // The last cigarette snaps, once, when it and its two sentences are on screen
    if (snapRect) followSnap(snapRect, snapText, vh, barH);

    // The line under the top bar burns down as you read, and goes out at the end
    if (burnFill) {
      const p = clamp((y - mainTop) / Math.max(1, pageH - vh - mainTop), 0, 1);
      burnFill.style.transform = `translateX(${((p - 1) * 100).toFixed(2)}%)`;
      burnLine.classList.toggle("out", p > 0.995);
    }
  }

  // On phones the scroll events start a little after the finger moves: hold the smoke and the dust still from the
  // first touch, so the whole swipe has the phone's full attention. (After a tap they carry on at once.)
  const holdStill = () => { scrollingUntil = Math.max(scrollingUntil, performance.now() + 700); };
  window.addEventListener("touchstart", holdStill, { passive: true });
  window.addEventListener("touchmove", holdStill, { passive: true });
  window.addEventListener("touchend", () => { scrollingUntil = performance.now() + 120; }, { passive: true });
  if (book) { // keyboard: show the button at once when it gets the focus
    book.cta.addEventListener("focusin", () => requestAnimationFrame(onScroll));
    book.cta.addEventListener("focusout", () => requestAnimationFrame(onScroll));
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    scrollingUntil = performance.now() + 180; // the smoke and the dust wait until the scrolling stops
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; onScroll(); });
  }, { passive: true });
  onScroll();
  if (scrollCue && !cueReady) setTimeout(() => { cueReady = true; onScroll(); }, 3000);
  // iPhones show a button's pressed look (.btn:active in styles.css) only when the page listens for touches
  document.addEventListener("touchstart", () => {}, { passive: true });

  /* =========================================================
     5. REVEAL ON SCROLL + NUMBERS THAT COUNT UP
        Each .reveal block gets .in once it is on screen (the CSS does the rest).
        The recovery timeline gets .drawn, so its line draws itself.
        The big numbers in the stories count up from zero, and the cost
        calculator counts up to its totals the first time it appears.
     ========================================================= */
  const animate = "IntersectionObserver" in window && !reduceMotion;
  const revealEls = $$(".reveal");
  const timeline = $(".timeline");
  let calcIntro = () => {}; // set by the calculator (section 7)

  // list items come in one after another: each gets its place in the list as --i
  $$(".q-list, .faq-list, .author-facts").forEach((list) => Array.from(list.children).forEach((item, i) => item.style.setProperty("--i", i)));

  // "Years smoke-free": whole years since the last cigarette (data-years-since), so it goes up by itself each year
  $$("[data-years-since]").forEach((el) => {
    const since = new Date(el.dataset.yearsSince + "T00:00:00");
    const now = new Date();
    let years = now.getFullYear() - since.getFullYear();
    if (now < new Date(now.getFullYear(), since.getMonth(), since.getDate())) years -= 1;
    if (years > 0) el.textContent = String(years);
  });

  const easeOut = (k) => 1 - Math.pow(1 - k, 3);
  const counters = $$(".story-num strong, .author-facts strong").filter((el) => /^\d+$/.test(el.textContent.trim()));
  if (animate) counters.forEach((el) => {
    el.dataset.to = el.textContent.trim();
    el.style.minWidth = el.dataset.to.length + "ch"; // keep the final width, so nothing shifts while it counts
    el.textContent = "0";
  });
  const countUp = (el) => {
    const to = Number(el.dataset.to);
    const start = performance.now();
    const ms = 900 + Math.min(700, to * 25);
    const tick = (now) => {
      const k = clamp((now - start) / ms, 0, 1);
      el.textContent = String(Math.round(to * easeOut(k)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (animate) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        io.unobserve(el);
        if (el === timeline) { el.classList.add("drawn"); return; }
        el.classList.add("in");
        $$("[data-to]", el).forEach(countUp);
        if (el.classList.contains("calc")) calcIntro();
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach((el) => io.observe(el));
    if (timeline) io.observe(timeline);
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
    if (timeline) timeline.classList.add("drawn");
  }

  /* =========================================================
     6. VIDEO PLAYER  ("Follow the smoke")
        Each .player has a <video> with data-src (loaded only when someone presses play)
        and a .play button. A link with data-play-video="<player id>" scrolls to that
        player and starts it (no link uses this right now).
        Starting one video pauses any other.
     ========================================================= */
  const players = $$(".player").filter((p) => $("video", p) && $(".play", p));
  // The still picture shown before play (data-poster) loads only when its player comes near the screen,
  // so it does not hold up the opening.
  const setPoster = (v) => { if (v.dataset.poster && !v.getAttribute("poster")) v.poster = v.dataset.poster; };
  const posterVideos = $$("video[data-poster]");
  if ("IntersectionObserver" in window) {
    const posterIo = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { setPoster(en.target); posterIo.unobserve(en.target); }
    }), { rootMargin: "150% 0px" });
    posterVideos.forEach((v) => posterIo.observe(v));
  } else posterVideos.forEach(setPoster);
  const pauseOthers = (current) => players.forEach((p) => {
    const v = $("video", p);
    if (p !== current && !v.paused) v.pause();
  });

  players.forEach((player) => {
    const video = $("video", player);
    const playBtn = $(".play", player);

    const start = () => {
      setPoster(video);
      if (!video.getAttribute("src")) video.src = video.dataset.src;
      track("video-play");
      pauseOthers(player);
      video.controls = true;
      player.classList.add("playing");
      const p = video.play();
      if (p && p.catch) p.catch(() => { player.classList.remove("playing"); video.controls = false; });
    };
    playBtn.addEventListener("click", start);
    video.addEventListener("play", () => pauseOthers(player));
    video.addEventListener("ended", () => {
      player.classList.remove("playing");
      video.controls = false;
      video.load(); // back to the poster
    });

    // links elsewhere on the page that play this video (data-play-video="<player id>")
    if (player.id) {
      $$(`[data-play-video="${player.id}"]`).forEach((a) => a.addEventListener("click", (e) => {
        e.preventDefault();
        player.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
        start();
      }));
    }
  });

  /* =========================================================
     7. COST CALCULATOR
     ========================================================= */
  const perDay = $("#perDay");
  const perDayOut = $("#perDayOut");
  const packPrice = $("#packPrice");
  const perPack = $("#perPack");
  const currency = $("#currency");
  if (perDay && packPrice && perPack && currency) {
    // Starting guesses only; visitors type in their own price.
    const typicalPrice = { USD: 9, EUR: 8, GBP: 15, SAR: 25, AED: 25, KWD: 1.5, QAR: 20, BHD: 2, OMR: 2, EGP: 100, JOD: 2.5, TRY: 100 };
    const byRegion = {
      US: "USD", GB: "GBP", SA: "SAR", AE: "AED", KW: "KWD", QA: "QAR", BH: "BHD", OM: "OMR", EG: "EGP", JO: "JOD", TR: "TRY",
      DE: "EUR", FR: "EUR", ES: "EUR", IT: "EUR", NL: "EUR", BE: "EUR", AT: "EUR", IE: "EUR", PT: "EUR", FI: "EUR", GR: "EUR"
    };
    const lang = (navigator.languages && navigator.languages[0]) || navigator.language || "en-US";
    const region = (lang.split("-")[1] || "").toUpperCase();
    if (byRegion[region]) {
      currency.value = byRegion[region];
      packPrice.value = typicalPrice[currency.value];
    }
    const fmt = (v) => {
      try {
        return new Intl.NumberFormat("en", { style: "currency", currency: currency.value, maximumFractionDigits: 0 }).format(v);
      } catch (e) {
        return currency.value + " " + Math.round(v).toLocaleString("en");
      }
    };
    let shown = 1; // share of the totals on screen: below 1 only while they count up the first time
    let introRaf = 0;
    const results = $(".calc-results");
    // The slider's wrapper gets --p (0 to 1): the track fills up to the handle and the pulsing ring follows it.
    // The ring stops once the visitor has moved the slider (.moved).
    const rangeWrap = perDay.closest(".range-wrap");
    const lo = Number(perDay.min) || 0;
    const hi = Number(perDay.max) || 100;
    if (rangeWrap) {
      const moved = () => rangeWrap.classList.add("moved");
      perDay.addEventListener("input", moved);
      perDay.addEventListener("pointerdown", moved);
    }
    // What was typed, as a number: Arabic (٠١٢) and Persian (۰۱۲) digits are understood, and so is a comma
    // or "٫" as the decimal mark (1,5 = 1.5). With more than one comma, or a comma before a point, the commas
    // separate thousands (1,250,000 or 1,250.50).
    const toNumber = (text) => {
      let t = String(text || "")
        .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660))
        .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x6F0))
        .replace(/[\s\u066C'\u2019]/g, "") // spaces, "٬" and apostrophes separate thousands
        .replace(/[\u066B]/g, ".")
        .replace(/\u060C/g, ",");
      t = (t.split(",").length > 2 || (t.includes(",") && t.includes("."))) ? t.replace(/,/g, "") : t.replace(",", ".");
      const m = t.match(/\d*\.?\d+/);
      return m ? parseFloat(m[0]) : NaN;
    };
    const update = () => {
      const n = Number(perDay.value) || 0;
      const price = Math.max(0, toNumber(packPrice.value) || 0);
      const pack = Math.max(1, Math.round(toNumber(perPack.value)) || 20);
      const daily = (n / pack) * price * shown;
      perDayOut.textContent = n;
      if (rangeWrap) rangeWrap.style.setProperty("--p", clamp((n - lo) / Math.max(1, hi - lo), 0, 1).toFixed(4));
      $("#rMonth").textContent = fmt(daily * 30.44);
      $("#rYear").textContent = fmt(daily * 365);
      $("#rTen").textContent = fmt(daily * 3652.5);
      $("#rCigs").textContent = Math.round(n * 365 * shown).toLocaleString("en");
      site.cost = { perDay: n, daily: (n / pack) * price, fmt };
      tell("cost");
    };
    const endIntro = () => {
      cancelAnimationFrame(introRaf);
      shown = 1;
      if (results) results.removeAttribute("aria-busy");
    };
    // The first time the calculator comes on screen, its totals count up from zero.
    // aria-busy keeps screen readers from reading every step; they hear the final totals.
    calcIntro = () => {
      if (results) results.setAttribute("aria-busy", "true");
      const start = performance.now();
      const step = (now) => {
        const k = clamp((now - start) / 1400, 0, 1);
        shown = easeOut(k);
        update();
        if (k < 1) introRaf = requestAnimationFrame(step);
        else endIntro();
      };
      introRaf = requestAnimationFrame(step);
    };
    currency.addEventListener("change", () => {
      endIntro();
      packPrice.value = typicalPrice[currency.value] || packPrice.value;
      update();
    });
    [perDay, packPrice, perPack].forEach((el) => el.addEventListener("input", () => { endIntro(); update(); }));
    update();
  }

  /* =========================================================
     8. 29% DISCOUNT SIGN-UP
     Sent to Formspree form mbgozngw by the @formspree/ajax library
     (loaded in the HTML). Each page's own text is shown for success
     and errors. The language is sent with every sign-up. The discount
     code itself is emailed by Formspree's automatic reply.
     ========================================================= */
  window.formspree("initForm", {
    formElement: "#notifyForm",
    formId: "mbgozngw",
    data: { language: document.documentElement.lang },
    // Formspree still shows the page's own thank-you message; with this callback the form is
    // emptied here (Formspree only does that itself when there is no callback) and the sign-up is counted.
    onSuccess: (context) => {
      track("signup");
      rememberOffer("signed-up");
      if (context && context.form) context.form.reset();
    }
  });

  /* =========================================================
     9. SEND IT TO A SMOKER
        WhatsApp opens with the message from data-share-text and this page's address.
        The other button opens the phone's share menu, or copies the link on computers without one.
        A PERSONAL INVITATION: a first name typed in the name box goes into the message and the link (#for=Ahmed).
        Whoever opens that link is greeted at the top of the page (#invite, its words in data-text). The name is
        shown as plain text, letters only (30 at most), and taken out of the address at once, so it is not passed
        on and never reaches the stats.
     ========================================================= */
  const cleanName = (raw) => String(raw || "").normalize("NFC")
    .replace(/[^\p{L}\p{M}\s'’.-]/gu, "")
    .replace(/\s+/g, " ").trim().slice(0, 30).trim();
  const invite = $("#invite");
  const greeting = (invite && invite.dataset.text) || "";
  let invited = "";
  try { invited = cleanName(new URLSearchParams(location.hash.slice(1)).get("for")); } catch (e) { invited = ""; }
  if (invited && invite && greeting.includes("{name}")) {
    const [before, after] = greeting.split("{name}");
    const heart = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    heart.setAttribute("viewBox", "0 0 24 24");
    heart.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M12 21C5.5 16.4 2 12.9 2 8.6 2 5.5 4.4 3 7.4 3c1.9 0 3.6 1 4.6 2.6C13 4 14.7 3 16.6 3 19.6 3 22 5.5 22 8.6c0 4.3-3.5 7.8-10 12.4Z");
    heart.appendChild(path);
    const words = document.createElement("span");
    const strong = document.createElement("strong");
    const bdi = document.createElement("bdi");
    bdi.textContent = invited;
    strong.appendChild(bdi);
    words.append(before, strong, after);
    invite.replaceChildren(heart, words);
    invite.hidden = false;
    const top = invite.closest(".hero");
    if (top) top.classList.add("invited"); // on a phone the greeting takes the place of the line above the title
  }
  if (/(^#|&)for=/.test(location.hash)) {
    try { history.replaceState(history.state, "", location.pathname + location.search); } catch (e) { /* fine */ }
  }

  const share = $("#share");
  if (share) {
    const canonical = $('link[rel="canonical"]');
    const pageUrl = /^https?:$/.test(location.protocol)
      ? location.origin + location.pathname.replace(/index\.html$/, "")
      : (canonical ? canonical.href : location.href);
    const wa = $("#shareWa");
    const more = $("#shareMore");
    const msg = $("#shareMsg");
    const nameBox = $("#nameBox");
    const nameInput = nameBox && $("input", nameBox);
    const nameHint = nameBox && $(".name-hint", nameBox);
    const baseText = share.dataset.shareText || document.title;
    let name = "";
    let text = baseText;
    let link = pageUrl;
    const refresh = () => {
      text = !name ? baseText
        : AR ? `${name}، ${baseText}` : `${name}, ${baseText.charAt(0).toLowerCase()}${baseText.slice(1)}`;
      link = pageUrl + (name ? "#for=" + encodeURIComponent(name) : "");
      if (wa) wa.href = "https://wa.me/?text=" + encodeURIComponent(text + " " + link);
      if (nameHint) nameHint.textContent = name ? fill(nameBox.dataset.hint, { greeting: fill(greeting, { name }) }) : "";
    };
    refresh();
    if (nameInput && greeting) {
      nameBox.hidden = false;
      nameInput.addEventListener("input", () => { name = cleanName(nameInput.value); refresh(); });
      nameInput.addEventListener("keydown", (e) => { if (e.key === "Enter") nameInput.blur(); });
    }
    if (wa) wa.addEventListener("click", () => track("share-whatsapp"));
    if (more) {
      const label = $("span", more);
      if (!navigator.share && label && share.dataset.copyLabel) label.textContent = share.dataset.copyLabel;
      more.addEventListener("click", async () => {
        track("share-link");
        if (navigator.share) {
          try { await navigator.share({ title: document.title, text, url: link }); } catch (e) { /* closed the menu */ }
          return;
        }
        try {
          await navigator.clipboard.writeText(link);
          if (msg) msg.textContent = share.dataset.copied || link;
        } catch (e) {
          if (msg) msg.textContent = link; // copying not allowed: show the link to copy by hand
        }
      });
    }
  }

  /* =========================================================
     10. THE LAST CIGARETTE  (drawn on a canvas)
         A cigarette lying on the page, seen from above, with the light from the top left: ivory paper with its
         seam, a tan filter with fine cork speckles and a thin gold line, a charcoal tip with a restrained red ember,
         and a soft shadow. It is drawn once, in idle moments before its section comes near, into a few layers (the
         two halves, the tobacco of the right half's broken end, the ember, the shadows); each frame then only moves
         those layers. draw(t) shows the moment t seconds into the break, and from T.end on the final, broken pose:
           0 – 0.55 s     still, so it can be recognised
           0.55 – 0.85 s  it flexes at one point (the paper starts to tear underneath)
           0.85 – 0.93 s  it snaps there, in one quick motion
           0.93 – 1.65 s  the lit half settles a little way off; three crumbs of tobacco drop into the gap
           to 2.1 s       the ember dims; then it holds
         Section 4 decides when it plays. The shapes are in drawing units (640 x 128); the tear is TEAR.
         resize(width, pixel ratio) fits the canvas to its box (true if it changed); release() frees the layers.
     ========================================================= */
  function createCigarette(canvas) {
    const W = 640, H = 128;
    const G = { x0: 45, x1: 595, xF: 193, xB: 569, xf: 345, yT: 40, yB: 88 }; // filter end, tip, filter edge, burn line, break, top, bottom
    G.yc = (G.yT + G.yB) / 2;
    const OV = 2;                                     // the left half's paper reaches this far under the right half
    const T = { hold: 0.55, flex: 0.85, snap: 0.93, rest: 1.65, end: 2.1 };
    const FLEX = 1.4;                                 // how far (degrees) each half bends before it snaps
    const ctx = canvas.getContext("2d");
    let s = 0, L = null, steps = null;

    // a small seeded random, so the cigarette (its speckles, its tobacco) is the same on every visit
    const rng = (seed) => () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const pick = (r, a) => a[Math.floor(r() * a.length)];
    const mix = (a, b, k) => a + (b - a) * k;
    const stops = (g, list) => { list.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
    // many small marks, drawn in a few batches (one path per colour) instead of one by one
    function marks(c, how) {
      const paths = new Map();
      const add = (key) => { if (!paths.has(key)) paths.set(key, new Path2D()); return paths.get(key); };
      return {
        add,
        done() {
          paths.forEach((p, key) => {
            const [kind, col, w] = key.split("|");
            if (kind === "f") { c.fillStyle = col; c.fill(p); } else { c.strokeStyle = col; c.lineWidth = +w; c.lineCap = "round"; c.stroke(p); }
          });
          if (how) how();
        }
      };
    }
    const q = (v, step) => Math.round(v / step) * step; // rounds alpha and widths into a few batches

    // the tear: where the paper rips, from just above the top edge to just below the bottom edge (x from xf, y from yT)
    const TEAR = [[-3, -1], [1.4, 2.2], [-1.2, 4.4], [4.6, 7.6], [1.8, 10.2], [5.4, 13], [2.2, 15.8], [-3.4, 19.4], [0.2, 22],
      [-4.2, 25.4], [-0.6, 28.2], [3.6, 31.6], [0.8, 34.6], [4.8, 37.8], [1.4, 40.8], [-2, 44], [2.4, 47], [0.8, 49]];
    const tearX = (y) => {
      const d = y - G.yT;
      for (let i = 1; i < TEAR.length; i++) {
        if (d <= TEAR[i][1]) { const a = TEAR[i - 1], b = TEAR[i]; return G.xf + mix(a[0], b[0], (d - a[1]) / (b[1] - a[1])); }
      }
      return G.xf + TEAR[TEAR.length - 1][0];
    };
    const burnX = (y) => G.xB + 1.4 * Math.sin((y - G.yT) * 0.29) + 0.8 * Math.sin((y - G.yT) * 0.83 + 1.3); // a slightly wavy burn line

    function leftOutline() {                          // from the filter end to the tear
      const p = new Path2D(), r = 2.6;
      p.moveTo(G.x0 + r, G.yT);
      p.lineTo(tearX(G.yT) + OV, G.yT);
      TEAR.forEach(([dx, dy]) => { const y = G.yT + dy; if (y > G.yT && y < G.yB) p.lineTo(G.xf + dx + OV, y); });
      p.lineTo(tearX(G.yB) + OV, G.yB);
      p.lineTo(G.x0 + r, G.yB);
      p.quadraticCurveTo(G.x0, G.yB, G.x0, G.yB - r);
      p.lineTo(G.x0, G.yT + r);
      p.quadraticCurveTo(G.x0, G.yT, G.x0 + r, G.yT);
      p.closePath();
      return p;
    }
    function burnPath(dx) {                           // the burn line, top to bottom
      const p = new Path2D();
      for (let y = G.yT - 1; y <= G.yB + 1; y += 2) (y === G.yT - 1 ? p.moveTo : p.lineTo).call(p, burnX(y) + dx, y);
      return p;
    }
    function rightPaperOutline() {                    // from the tear to the burn line
      const p = new Path2D();
      p.moveTo(tearX(G.yT), G.yT);
      p.lineTo(burnX(G.yT), G.yT);
      for (let y = G.yT + 2; y < G.yB; y += 2) p.lineTo(burnX(y), y);
      p.lineTo(burnX(G.yB), G.yB);
      p.lineTo(tearX(G.yB), G.yB);
      for (let i = TEAR.length - 1; i >= 0; i--) { const y = G.yT + TEAR[i][1]; if (y > G.yT && y < G.yB) p.lineTo(G.xf + TEAR[i][0], y); }
      p.closePath();
      return p;
    }
    function coalOutline() {                          // the burning tip: ash over a glowing coal
      const p = new Path2D(), { x1, yT, yB, yc } = G, top = yT + 1.3, bot = yB - 1.3;
      p.moveTo(burnX(top) - 0.8, top);
      p.lineTo(x1 - 13, yT + 2.3);
      p.bezierCurveTo(x1 - 4, yT + 3.4, x1 + 0.4, yc - 10, x1 + 0.4, yc);
      p.bezierCurveTo(x1 + 0.4, yc + 10, x1 - 4, yB - 3.4, x1 - 13, yB - 2.3);
      p.lineTo(burnX(bot) - 0.8, bot);
      for (let y = bot - 2; y > top; y -= 2) p.lineTo(burnX(y) - 0.8, y);
      p.closePath();
      return p;
    }

    // Each part is drawn on a canvas just big enough for it (box: x, y, width, height in drawing units, starting on a
    // whole pixel so it lands sharp), so that each frame copies as few pixels as possible. k: its resolution (1 or 0.5).
    const BOX = {
      left: [42, 36, 326, 56], right: [338, 36, 260, 56], fibersR: [326, 36, 38, 56], ember: [558, 34, 42, 62],
      shadow: [34, 32, 578, 74], shadowWL: [34, 32, 322, 74], shadowWR: [338, 32, 274, 74], shadowL: [34, 32, 346, 74],
      shadowR: [326, 32, 286, 74]
    };
    function layer(box, k) {
      const sk = s * k, x0 = Math.floor(box[0] * sk), y0 = Math.floor(box[1] * sk); // (in the layer's own pixels)
      const c = document.createElement("canvas");
      c.width = Math.ceil((box[0] + box[2]) * sk) - x0;
      c.height = Math.ceil((box[1] + box[3]) * sk) - y0;
      const x = c.getContext("2d");
      x.setTransform(sk, 0, 0, sk, -x0, -y0);
      c.at = [x0 / k, y0 / k, c.width / k, c.height / k]; // where it goes on the main canvas, in its pixels
      return [c, x];
    }
    function grain() {                                // fine paper grain, as a repeating pattern
      const g = document.createElement("canvas"); g.width = g.height = 64;
      const x = g.getContext("2d"), d = x.createImageData(64, 64), r = rng(11);
      for (let i = 0; i < d.data.length; i += 4) { const v = 120 + r() * 135; d.data[i] = v; d.data[i + 1] = v * 0.96; d.data[i + 2] = v * 0.9; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0);
      return g;
    }
    function paintPaper(c, x0, x1) {                  // the white paper, shaded like a cylinder, with its glued seam
      c.fillStyle = stops(c.createLinearGradient(0, G.yT, 0, G.yB),
        [[0, "#ddd1bf"], [0.07, "#f1eadf"], [0.22, "#fffdf8"], [0.38, "#fdf9f2"], [0.6, "#f0e8dc"], [0.82, "#ddd1c0"], [0.95, "#cabdab"], [1, "#d2c5b3"]]);
      c.fillRect(x0, G.yT - 1, x1 - x0, G.yB - G.yT + 2);
      c.fillStyle = "rgba(232, 222, 205, .22)"; c.fillRect(x0, G.yT + 11.2, x1 - x0, 4.6);
      c.fillStyle = "rgba(150, 128, 100, .13)"; c.fillRect(x0, G.yT + 11.2, x1 - x0, 0.5);
      c.fillStyle = "rgba(255, 255, 255, .35)"; c.fillRect(x0, G.yT + 11.7, x1 - x0, 0.4);
      c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.07;
      c.fillStyle = c.createPattern(L.grain, "repeat"); c.fillRect(x0, G.yT - 1, x1 - x0, G.yB - G.yT + 2);
      c.restore();
    }
    function paintFilter(c) {                         // tan tipping paper, fine cork speckles, a thin gold line
      const r = rng(7), m = marks(c);
      c.fillStyle = "#c49b6b"; c.fillRect(G.x0 - 1, G.yT - 1, G.xF - G.x0 + 1, G.yB - G.yT + 2);
      for (let i = 0; i < 1300; i++) {
        const x = G.x0 + r() * (G.xF - G.x0), y = G.yT + r() * (G.yB - G.yT), k = r(), rad = 0.25 + r() * 0.5, a = q(0.3 + r() * 0.5, 0.1);
        const col = k < 0.55 ? `rgba(150,100,54,${a})` : k < 0.8 ? `rgba(110,68,30,${a})` : `rgba(240,212,168,${a})`;
        const p = m.add("f|" + col), rx = rad * (1 + r() * 0.9);
        p.moveTo(x + rx, y); p.ellipse(x, y, rx, rad, 0, 0, Math.PI * 2);
      }
      m.done();
      c.fillStyle = stops(c.createLinearGradient(0, G.yT, 0, G.yB), [[0, "#806226"], [0.22, "#ecd27e"], [0.5, "#b8913f"], [0.86, "#76581c"], [1, "#8a6a2a"]]);
      c.fillRect(G.xF - 8, G.yT - 1, 1.5, G.yB - G.yT + 2);
      c.fillStyle = stops(c.createLinearGradient(0, G.yT, 0, G.yB), [[0, "rgba(90,55,22,.34)"], [0.1, "rgba(255,240,215,0)"], [0.24, "rgba(255,244,222,.32)"],
        [0.44, "rgba(255,240,215,0)"], [0.72, "rgba(80,48,18,.15)"], [0.93, "rgba(70,40,14,.38)"], [1, "rgba(70,40,14,.26)"]]);
      c.fillRect(G.x0 - 1, G.yT - 1, G.xF - G.x0 + 1, G.yB - G.yT + 2);
      c.fillStyle = "rgba(255, 238, 210, .35)"; c.fillRect(G.xF - 0.6, G.yT - 1, 0.5, G.yB - G.yT + 2);
    }
    function paintChar(c) {                           // the paper scorched brown, then black, up to the burn line
      [[13, "rgba(180,140,95,.22)"], [8, "rgba(150,108,70,.35)"], [4.6, "rgba(84,58,38,.75)"], [2, "#2a1f19"]].forEach(([w, col]) => {
        c.strokeStyle = col; c.lineWidth = w; c.lineJoin = "round"; c.stroke(burnPath(0));
      });
    }
    function paintCoal(c) {                           // grey ash with flakes and the lines of the burnt paper
      const r = rng(23), m = marks(c);
      c.save(); c.clip(coalOutline());
      c.fillStyle = stops(c.createLinearGradient(0, G.yT, 0, G.yB), [[0, "#5b544e"], [0.18, "#a49c93"], [0.34, "#948c83"], [0.6, "#6b645e"], [0.86, "#403a36"], [1, "#4b4440"]]);
      c.fillRect(G.xB - 6, G.yT, G.x1 - G.xB + 8, G.yB - G.yT);
      for (let i = 0; i < 90; i++) {
        const x = G.xB - 2 + r() * (G.x1 - G.xB + 2), y = G.yT + r() * (G.yB - G.yT), sz = 0.6 + r() * 2.2;
        const p = m.add("f|" + (r() < 0.6 ? `rgba(196,188,178,${q(0.18 + r() * 0.4, 0.1)})` : `rgba(38,33,30,${q(0.25 + r() * 0.45, 0.1)})`));
        p.moveTo(x, y); p.lineTo(x + sz, y + (r() - 0.5) * sz); p.lineTo(x + sz * 0.6, y + sz * 0.8); p.lineTo(x - sz * 0.3, y + sz * 0.5); p.closePath();
      }
      for (let i = 0; i < 9; i++) {
        const y = G.yT + 4 + i * 4.8 + (r() - 0.5) * 2, p = m.add(`s|rgba(${r() < 0.5 ? "50,44,40" : "200,192,182"},${q(0.18 + r() * 0.22, 0.1)})|0.45`);
        p.moveTo(burnX(y) - 1, y); p.lineTo(G.x1 - 6 - r() * 6, y + (r() - 0.5) * 1.5);
      }
      for (let i = 0; i < 7; i++) { const x = G.xB + 4 + r() * 16, y = G.yT + 6 + r() * 36, p = m.add("s|rgba(30,26,24,.45)|0.4"); p.moveTo(x, y); p.lineTo(x + 2 + r() * 4, y + (r() - 0.5) * 5); }
      m.done();
      c.restore();
    }
    function paintEmber(c) {                          // a restrained red where the paper turns to ash
      const r = rng(31);
      c.save(); c.clip(coalOutline());
      [[18, "rgba(150,36,16,.18)"], [10, "rgba(190,48,20,.28)"], [5, "rgba(215,58,22,.42)"]].forEach(([w, col]) => {
        c.strokeStyle = col; c.lineWidth = w; c.lineJoin = "round"; c.stroke(burnPath(-0.8));
      });
      c.restore();
      c.save();
      c.shadowColor = "rgba(255,80,24,.9)"; c.shadowBlur = 3 * s; c.lineCap = "round";
      for (let i = 0; i < 16; i++) {
        const y = G.yT + 3 + r() * (G.yB - G.yT - 6), x = burnX(y) + r() * 2.4;
        c.strokeStyle = `rgba(255,${80 + Math.floor(r() * 60)},${30 + Math.floor(r() * 20)},${(0.45 + r() * 0.5).toFixed(2)})`; c.lineWidth = 0.5 + r() * 0.6;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (r() - 0.5) * 2, y + 1.5, x + (r() - 0.5) * 1.5, y + 1.5 + r() * 3); c.stroke();
      }
      c.fillStyle = "#ffc56e";
      for (let i = 0; i < 4; i++) { const y = G.yT + 8 + r() * 32; c.beginPath(); c.arc(burnX(y) + 0.6 + r() * 1.5, y, 0.45 + r() * 0.35, 0, Math.PI * 2); c.fill(); }
      c.restore();
    }
    function paintTorn(c, side) {                     // a torn end: tobacco, loose strands, frayed paper (side 1: the left half's end)
      const r = rng(side > 0 ? 41 : 43), edge = (y) => tearX(y) + (side > 0 ? OV : 0);
      const far = (y) => (side > 0 ? Math.max : Math.min)(edge(y - 1.3), edge(y), edge(y + 1.3)); // the paper's furthest reach nearby
      const top = G.yT + 2, bot = G.yB - 2, blob = new Path2D(), out = [];
      let w = 3.6;
      for (let y = top; y <= bot; y += 1.1) { w = clamp(w + (r() - 0.5) * 2.2, 2.2, 5.6); out.push([far(y) + side * w, y]); }
      blob.moveTo(edge(top) - side * 10, top);
      out.forEach(([x, y]) => blob.lineTo(x, y));
      blob.lineTo(edge(bot) - side * 10, bot);
      blob.closePath();
      c.fillStyle = stops(c.createLinearGradient(0, G.yT, 0, G.yB), [[0, "#8a5527"], [0.26, "#b97c3e"], [0.62, "#8d5829"], [1, "#663c1a"]]);
      c.fill(blob);
      c.save(); c.clip(blob);
      let m = marks(c);
      for (let i = 0; i < 260; i++) {                 // cut strands, mostly along the cigarette
        const y = top + r() * (bot - top), x = edge(y) + side * (6 - r() * 16), len = 1.2 + r() * 3.6, a = (r() - 0.5) * 1.3;
        const p = m.add(`s|${pick(r, ["#b07740", "#7c4b22", "#d09a5c", "#5a3519", "#9a6532", "#c58a4c"])}|${q(0.28 + r() * 0.42, 0.1)}`);
        p.moveTo(x, y); p.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      }
      m.done();
      c.restore();
      m = marks(c);
      for (let i = 0; i < 18; i++) {                  // loose strands sticking out of the break
        const k = Math.floor(r() * out.length), y = out[k][1], x = out[k][0] - side * (0.4 + r() * 1.2);
        const len = 2.2 + r() * 4.6, a = (r() - 0.5) * 1.2;
        const ex = x + side * Math.cos(a) * len, ey = clamp(y + Math.sin(a) * len, G.yT + 2.5, G.yB - 2.5);
        const p = m.add(`s|${pick(r, ["#b57d43", "#8c5a2a", "#d4a064", "#6c401d"])}|${q(0.32 + r() * 0.4, 0.1)}`);
        p.moveTo(x, y); p.quadraticCurveTo((x + ex) / 2 + (r() - 0.5) * 2, (y + ey) / 2 + (r() - 0.5) * 2, ex, ey);
      }
      for (let y = G.yT + 0.6; y < G.yB - 0.4; y += 0.7) { // the paper's torn edge frays into fine fibres
        const x = edge(y), len = 0.5 + r() * 1.5, a = (r() - 0.5) * 1.3, sh = q((y - G.yT) / (G.yB - G.yT), 0.25);
        const p = m.add(`s|rgba(${Math.round(255 - sh * 40)},${Math.round(252 - sh * 44)},${Math.round(245 - sh * 50)},.85)|0.35`);
        p.moveTo(x - side * 0.3, y); p.lineTo(x + side * Math.cos(a) * len, y + Math.sin(a) * len);
      }
      m.done();
    }
    function paintShadow(c, path, k) {                // a soft shadow and a tight contact shadow under a shape (k: layer scale)
      const OFF = 4000;
      [[2.4, 4.6, 7, "rgba(70,45,22,.24)"], [0.5, 1.2, 1.7, "rgba(60,38,18,.32)"]].forEach(([dx, dy, blur, col]) => {
        c.save();
        c.shadowColor = col; c.shadowBlur = blur * s * k; c.shadowOffsetX = dx * s * k + OFF; c.shadowOffsetY = dy * s * k;
        c.translate(-OFF / (s * k), 0); c.fillStyle = "#000"; c.fill(path);
        c.restore();
      });
    }

    // the drawing, in steps small enough to run in idle moments one at a time
    function makeSteps() {
      const leftP = leftOutline(), rightP = rightPaperOutline(), coalP = coalOutline();
      return [
        () => { s = canvas.width / W; L = { grain: grain() }; },
        () => {                                       // the left half: tobacco under its torn end, then the filter and the paper
          const [c, x] = layer(BOX.left, 1);
          paintTorn(x, 1);
          x.save(); x.clip(leftP);
          paintPaper(x, G.xF - 1, G.xf + 12);
          x.fillStyle = stops(x.createLinearGradient(G.xF, 0, G.xF + 2.8, 0), [[0, "rgba(80,50,20,.28)"], [1, "rgba(80,50,20,0)"]]);
          x.fillRect(G.xF, G.yT - 1, 2.8, G.yB - G.yT + 2);
          paintFilter(x);
          x.restore();
          L.left = c;
        },
        () => {                                       // the right half: paper, scorched edge, ash
          const [c, x] = layer(BOX.right, 1);
          x.save(); x.clip(rightP); paintPaper(x, G.xf - 8, G.xB + 4); paintChar(x); x.restore();
          paintCoal(x);
          L.right = c;
        },
        () => { const [c, x] = layer(BOX.fibersR, 1); paintTorn(x, -1); L.fibersR = c; }, // the right half's torn end (under the left half until it breaks)
        () => { const [c, x] = layer(BOX.ember, 1); paintEmber(x); L.ember = c; },
        () => {                                       // shadows, at half size (they are soft anyway). Until it breaks, the whole
          const whole = new Path2D(); whole.addPath(leftP); whole.addPath(rightP); whole.addPath(coalP); // cigarette's, in two
          const [wc, wx] = layer(BOX.shadow, 0.5); paintShadow(wx, whole, 0.5);  // parts that fade into each other across the break, so
          [["shadowWL", 1], ["shadowWR", 0]].forEach(([key, a]) => {  // each follows its half as it flexes, with no seam
            const [c, x] = layer(BOX[key], 0.5);
            x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(wc, (wc.at[0] - c.at[0]) / 2, (wc.at[1] - c.at[1]) / 2); x.restore();
            x.globalCompositeOperation = "destination-in";
            x.fillStyle = stops(x.createLinearGradient(G.xf - 6, 0, G.xf + 6, 0), [[0, `rgba(0,0,0,${a})`], [1, `rgba(0,0,0,${1 - a})`]]);
            x.fillRect(-W, -H, 3 * W, 3 * H);
            L[key] = c;
          });
        },
        () => {                                       // ...and from the break on, each half's own
          const right = new Path2D(); right.addPath(rightPaperOutline()); right.addPath(coalOutline());
          [["shadowL", leftOutline()], ["shadowR", right]].forEach(([key, p]) => { const [c, x] = layer(BOX[key], 0.5); paintShadow(x, p, 0.5); L[key] = c; });
          L.ready = true;
        }
      ];
    }
    let waiting = [];                                 // what to do once the layers are ready
    function prepare(done) {                          // draw the layers in idle moments, one step at a time
      if (L && L.ready) { if (done) done(); return; }
      if (done) waiting.push(done);
      if (steps) return;                              // already under way
      const mine = steps = makeSteps();
      const idle = window.requestIdleCallback || ((f) => setTimeout(f, 30));
      const next = () => {
        if (steps !== mine) return;                   // resized or drawn meanwhile: this run is no longer needed
        steps.shift()();
        if (steps.length) { idle(next, { timeout: 400 }); return; }
        steps = null;
        const w = waiting; waiting = [];
        w.forEach((f) => f());
      };
      idle(next, { timeout: 400 });
    }
    function buildNow() {                             // needed right now: finish the drawing at once
      if (!steps) steps = makeSteps();
      while (steps.length) steps.shift()();
      steps = null; waiting = [];                     // (whoever waited would only have drawn it)
    }

    const easeOut = (k) => 1 - Math.pow(1 - k, 3);
    const spring = (k) => (k >= 1 ? 1 : 1 - Math.exp(-6 * k) * Math.cos(7.5 * k)); // settles with one small overshoot
    function pose(t) {                                // where each half is at time t (degrees, drawing units)
      const P = { L: { a: 0, x: 0, y: 0 }, R: { a: 0, x: 0, y: 0 }, split: 0 };
      if (t > T.hold) { const f = smooth(clamp((t - T.hold) / (T.flex - T.hold), 0, 1)); P.L.a = FLEX * f; P.R.a = -FLEX * f; }
      if (t > T.flex) {                               // the snap: one quick motion
        const e = easeOut(clamp((t - T.flex) / (T.snap - T.flex), 0, 1));
        P.split = 1;
        P.R = { a: mix(-FLEX, -8.2, e), x: mix(0, 35, e), y: mix(0, 1.6, e) };
        P.L = { a: mix(FLEX, -0.7, e), x: mix(0, -1.6, e), y: 0 };
      }
      if (t > T.snap) {                               // the lit half settles a little way off
        const k = spring(clamp((t - T.snap) / (T.rest - T.snap), 0, 1));
        P.R = { a: mix(-8.2, -4.8, k), x: mix(35, 31, k), y: mix(1.6, 3, k) };
        P.L = { a: mix(-0.7, 0, k), x: mix(-1.6, -1, k), y: 0 };
      }
      const out = clamp((t - T.flex) / (T.end - T.flex), 0, 1);
      P.ember = 1 - 0.55 * out; P.glow = 1 - out;     // the ember dims after the break
      return P;
    }
    const CRUMBS = [                                  // three crumbs of tobacco that drop into the gap (from xf, yc)
      { from: [6, -4], to: [16.5, 6], r: 1.9, d: 0, a: 1.2 },
      { from: [8, 3], to: [21, 16], r: 1.5, d: 0.05, a: -0.8 },
      { from: [5, 9], to: [13.5, 29], r: 1.7, d: 0.1, a: 2.1 }
    ];
    function crumb(cx, cy, rad, ang, k) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      const sc = 1.25 - 0.25 * k; ctx.scale(sc, sc);  // a touch bigger while it is still falling
      ctx.fillStyle = `rgba(60,38,18,${(0.28 * k).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(0.4, 0.9, rad, rad * 0.75, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#6b4220"; ctx.beginPath();
      ctx.moveTo(-rad, -rad * 0.2); ctx.lineTo(-rad * 0.3, -rad * 0.9); ctx.lineTo(rad * 0.8, -rad * 0.5); ctx.lineTo(rad, rad * 0.4); ctx.lineTo(0, rad * 0.8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(200,150,90,.6)"; ctx.fillRect(-rad * 0.4, -rad * 0.5, rad * 0.6, rad * 0.25);
      ctx.restore();
    }
    function place(tr) {                             // turn about the break point and move (in canvas pixels)
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.translate((G.xf + tr.x) * s, (G.yc + tr.y) * s);
      ctx.rotate(tr.a * Math.PI / 180);
      ctx.translate(-G.xf * s, -G.yc * s);
    }
    function put(img, tr, alpha) {                   // a layer, in a half's pose
      if (alpha <= 0) return;
      ctx.globalAlpha = alpha;
      place(tr);
      ctx.drawImage(img, img.at[0], img.at[1], img.at[2], img.at[3]);
    }
    function draw(t) {
      if (!L || !L.ready) buildNow();
      const P = pose(t);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      put(L.shadowWL, P.L, 1 - P.split);              // the shadows, on the page
      put(L.shadowWR, P.R, 1 - P.split);
      put(L.shadowL, P.L, P.split);
      put(L.shadowR, P.R, P.split);
      if (P.glow > 0) {                               // the ember's faint warm light on the page
        place(P.R);
        ctx.globalAlpha = 0.85 * P.glow;
        const gx = burnX(G.yc) + 8, gr = ctx.createRadialGradient(gx * s, G.yc * s, 0, gx * s, G.yc * s, 16 * s);
        ctx.fillStyle = stops(gr, [[0, "rgba(255,110,50,.30)"], [1, "rgba(255,110,50,0)"]]);
        ctx.fillRect((gx - 17) * s, (G.yc - 17) * s, 34 * s, 34 * s);
      }
      put(L.fibersR, P.R, 1);                         // under the left half: it shows only once the halves part
      put(L.left, P.L, 1);
      put(L.right, P.R, 1);
      put(L.ember, P.R, P.ember);
      ctx.globalAlpha = 1;
      if (P.split) {
        ctx.setTransform(s, 0, 0, s, 0, 0);
        CRUMBS.forEach((cr) => {
          if (t - T.flex - cr.d < 0) return;
          const k = easeOut(clamp((t - T.flex - cr.d) / 0.5, 0, 1));
          crumb(G.xf + mix(cr.from[0], cr.to[0], k), G.yc + mix(cr.from[1], cr.to[1], k), cr.r, cr.a * k, k);
        });
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    function resize(cssW, dpr) {                      // match the canvas to its box; true if it changed (then draw again)
      const w = Math.round(cssW * dpr);
      if (!w || w === canvas.width) return false;
      canvas.width = w; canvas.height = Math.round(w * H / W);
      L = null; steps = null; waiting = [];
      return true;
    }
    function release() { L = null; steps = null; waiting = []; } // once it rests broken: free the layers (drawn again if needed)
    return { draw, prepare, resize, release, T };
  }

  /* =========================================================
     11. EXIT OFFER  (the pop-up with 50% off)
         Shown once per visitor, when they seem about to leave:
         - computers: the mouse leaves the window through the top (towards the tabs or the close button);
         - phones and tablets: a fast scroll back up after reading at least a third of the page.
         Never in the first 12 seconds, while a video plays, while typing, or after a sign-up.
         Its sign-ups go to the same Formspree form, marked with the offer.
     ========================================================= */
  const exitOffer = $("#exitOffer");
  if (exitOffer && typeof exitOffer.showModal === "function") {
    const readyAt = performance.now() + 12000;
    let shownNow = false;
    const showOffer = () => {
      if (shownNow || offerMemory() || performance.now() < readyAt) return;
      if ($(".player.playing")) return;
      const active = document.activeElement;
      if (active && /^(INPUT|SELECT|TEXTAREA)$/.test(active.tagName)) return;
      shownNow = true;
      rememberOffer("shown");
      exitOffer.showModal();
      track("exit-offer-shown");
    };
    document.addEventListener("mouseout", (e) => { if (!e.relatedTarget && e.clientY <= 0) showOffer(); });
    if (window.matchMedia("(hover: none)").matches) {
      let lastY = window.scrollY, lastT = performance.now(), deepest = 0;
      let pageEnd = document.documentElement.scrollHeight - window.innerHeight;
      // A tap on a link to another part of this page makes the page glide there by itself: that is not someone
      // leaving. Its scrolling is ignored until it has been still for a quarter of a second.
      let jumpUntil = 0;
      document.addEventListener("click", (e) => {
        if (e.target.closest && e.target.closest('a[href^="#"], [data-play-video]')) jumpUntil = performance.now() + 1500;
      }, true);
      window.addEventListener("resize", () => { pageEnd = document.documentElement.scrollHeight - window.innerHeight; });
      window.addEventListener("scroll", () => {
        const y = window.scrollY, t = performance.now();
        const speed = (y - lastY) / Math.max(1, t - lastT); // pixels per millisecond; below zero means going up
        lastY = y; lastT = t;
        if (y > deepest) { deepest = y; pageEnd = Math.max(pageEnd, y); }
        if (t < jumpUntil) { jumpUntil = t + 250; return; }
        if (deepest > pageEnd * 0.33 && speed < -2.5 && y < deepest - window.innerHeight) showOffer();
      }, { passive: true });
    }
    exitOffer.addEventListener("click", (e) => { if (e.target === exitOffer) exitOffer.close(); }); // a tap outside the box closes it
  }
  if ($("#exitForm")) {
    window.formspree("initForm", {
      formElement: "#exitForm",
      formId: "mbgozngw",
      data: { language: document.documentElement.lang, offer: "50% off (exit pop-up)" },
      onSuccess: (context) => {
        track("exit-offer-signup");
        rememberOffer("signed-up");
        if (context && context.form) context.form.reset();
      }
    });
  }

  // counted when stats are on: buttons that lead to the book, the Telegram and WhatsApp channels, and switching language
  $$('a[href="#get"]').forEach((a) => a.addEventListener("click", () => track("get-book-click")));
  $$('a[href^="https://t.me/"]').forEach((a) => a.addEventListener("click", () => track("join-telegram")));
  $$('a[href^="https://whatsapp.com/channel/"]').forEach((a) => a.addEventListener("click", () => track("join-whatsapp")));
  // Switching language keeps your place: the other page opens at the part you are reading (both pages use the
  // same section ids). From the opening it simply opens at the top.
  $$(".lang-link").forEach((a) => a.addEventListener("click", () => {
    track("switch-language");
    const page = (a.getAttribute("href") || "").split("#")[0];
    const line = window.innerHeight * 0.35;
    let here = "";
    $$("main section[id]").forEach((el) => {
      if (el.getBoundingClientRect().top <= line) here = el.id;
    });
    if (here === "top" || window.scrollY < window.innerHeight * 0.5) here = "";
    a.setAttribute("href", page + (PREVIEW ? "?preview" : "") + (here ? "#" + here : ""));
  }));

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* =========================================================
     12. YOUR RECOVERY, WITH REAL DATES
         Each step of the timeline gets its date, counted from this minute ("Tonight, 9:52 PM" ... "3 December 2036"),
         and the money kept by then, from the calculator (it follows any change made there). The words are in the
         page (the timeline's data-now, data-today ... data-saved); when each step comes is in its data-after
         (20m, 12h, 2w-12w, 1y, 10y). The times move on by themselves while the timeline is on screen.
     ========================================================= */
  const steps = timeline ? $$(".step[data-after]", timeline) : [];   // the timeline itself: section 5
  if (timeline && steps.length && window.Intl && Intl.DateTimeFormat) {
    const words = timeline.dataset;
    const UNIT = { m: 60e3, h: 36e5, d: 864e5, w: 6048e5 };
    // "2w" -> the moment two weeks from now ("y": the same day, n years on)
    const at = (now, part) => {
      const n = parseFloat(part) || 0;
      const unit = part.replace(/[\d.\s]/g, "");
      if (unit === "y") { const d = new Date(now.getTime()); d.setFullYear(d.getFullYear() + n); return d; }
      return new Date(now.getTime() + n * (UNIT[unit] || 0));
    };
    // the days of smoking a step saves, counted as the calculator counts them (a year 365 days, ten years 3652.5)
    const daysTo = (part, now) => {
      const n = parseFloat(part) || 0;
      if (/y/.test(part)) return n === 1 ? 365 : n * 365.25;
      return (at(now, part) - now) / 864e5;
    };
    const locale = AR ? "ar-u-nu-latn" : "en-GB";   // Arabic with the digits used across the site
    const time = new Intl.DateTimeFormat(AR ? "ar-u-nu-latn" : "en-US", { hour: "numeric", minute: "2-digit" });
    const dayMonth = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" });
    const fullDate = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" });
    const weekday = new Intl.DateTimeFormat(locale, { weekday: "long" });
    const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    const when = (d, now) => {
      const t = time.format(d);
      const tomorrow = new Date(now.getTime());
      tomorrow.setDate(now.getDate() + 1);
      if (sameDay(d, now)) return fill(d.getHours() >= 18 ? words.tonight : words.today, { time: t });
      if (sameDay(d, tomorrow)) return fill(words.tomorrow, { time: t });
      const away = (d - now) / 864e5;
      if (away < 6.5) return fill(words.day, { day: weekday.format(d), time: t });
      return away < 360 ? dayMonth.format(d) : fullDate.format(d);
    };

    timeline.classList.add("dated");
    const head = $("#recovery .sec-head");
    const nowLine = document.createElement("p");
    nowLine.className = "now-line";
    const dot = document.createElement("span");
    dot.className = "now-dot";
    const nowText = document.createElement("span");
    nowLine.append(dot, nowText);
    if (head) head.insertAdjacentElement("afterend", nowLine);
    const parts = steps.map((step) => {
      const whenEl = document.createElement("p");
      whenEl.className = "step-when";
      const stepTime = $(".step-time", step);
      if (stepTime) stepTime.insertAdjacentElement("afterend", whenEl);
      const kept = document.createElement("span");
      kept.className = "step-kept";
      step.appendChild(kept);
      return { after: step.dataset.after.split("-"), whenEl, kept };
    });

    let lastKey = "";
    const render = () => {
      const now = new Date();
      const cost = site.cost;
      const key = now.getHours() + ":" + now.getMinutes() + "|" + (cost ? cost.daily.toFixed(4) + cost.fmt(1) : "");
      if (key === lastKey) return;
      lastKey = key;
      nowText.textContent = fill(words.now, { time: time.format(now) });
      parts.forEach(({ after, whenEl, kept }) => {
        const last = after[after.length - 1];
        whenEl.textContent = after.length > 1
          ? fill(words.range, { from: dayMonth.format(at(now, after[0])), to: dayMonth.format(at(now, last)) })
          : /y/.test(last) ? fullDate.format(at(now, last)) : when(at(now, last), now);
        kept.textContent = "";
        const days = daysTo(last, now);
        if (cost && cost.daily > 0 && days >= 0.5 && words.saved && words.saved.includes("{amount}")) {
          const [before, rest] = words.saved.split("{amount}");
          const amount = document.createElement("b");
          amount.dir = "ltr";
          amount.textContent = cost.fmt(cost.daily * days);
          kept.append(before, amount, rest);
        }
      });
    };
    render();
    document.addEventListener("site:cost", render);
    let clock = 0;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        clearInterval(clock);
        if (entries.some((e) => e.isIntersecting)) { render(); clock = setInterval(render, 15000); }
      }).observe(timeline);
    }
  }

  /* =========================================================
     13. SOUND, OFF UNTIL SWITCHED ON
         The switch in the bottom corner (#soundSwitch; it steps aside while the opening is on screen). Once it is
         on: a soft crackle of burning while the opening is on screen, a crisp snap when the last cigarette breaks,
         and a metal clink when the chain snaps. All the sounds are made in the browser (no sound files to download).
         The switch is remembered for this visit only. On an iPhone they are silent while the phone is on silent.
     ========================================================= */
  const soundSwitch = $("#soundSwitch");
  const soundLabel = soundSwitch && $("span", soundSwitch);
  if (soundSwitch && soundLabel && (window.AudioContext || window.webkitAudioContext)) {
    const SOUND_KEY = "lastCigaretteSound";
    const OFF_LABEL = soundLabel.textContent;
    const ON_LABEL = soundSwitch.dataset.on || OFF_LABEL;
    soundSwitch.hidden = false;
    let ac = null, out = null, noise = null, soundOn = false;
    const audioReady = () => {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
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
      soundSwitch.setAttribute("aria-pressed", String(on));
      soundLabel.textContent = on ? ON_LABEL : OFF_LABEL;
      try { sessionStorage.setItem(SOUND_KEY, on ? "on" : "off"); } catch (e) { /* fine */ }
      if (on && !quiet) sounds.on();
      setCrackle();
    };
    soundSwitch.addEventListener("click", () => setSound(!soundOn));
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
      soundSwitch.setAttribute("aria-pressed", "true");
      soundLabel.textContent = ON_LABEL;
      const wakeSound = (e) => {
        if (e.target.closest && e.target.closest(".sound-switch")) return;
        window.removeEventListener("pointerdown", wakeSound, true);
        setSound(true, true);
      };
      window.addEventListener("pointerdown", wakeSound, true);
    }
  }

  /* =========================================================
     14. NEW IDEAS, PREVIEW ONLY  (preview.js and preview.css)
         Loaded only with ?preview in the address, so the ideas can be tried on a real phone before they go live.
     ========================================================= */
  if (PREVIEW) {
    const v = (thisScript && thisScript.src.split("?")[1]) || "";
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "preview.css" + (v ? "?" + v : "");
    document.head.appendChild(css);
    const js = document.createElement("script");
    js.src = "preview.js" + (v ? "?" + v : "");
    js.defer = true;
    document.body.appendChild(js);
  }
})();
