(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (x) => x * x * (3 - 2 * x);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================
     0. VISITOR STATS  (Umami Cloud, no cookies)
        Paste the site's "Website ID" from Umami between the quotes
        to switch the stats on. Left empty, nothing is loaded or counted.
        Besides visits, these moments are counted (by name):
        video-play, share-whatsapp, share-link, join-telegram, signup, get-book-click, switch-language,
        exit-offer-shown, exit-offer-signup.
     ========================================================= */
  const STATS_WEBSITE_ID = "a7cb5ea3-334a-40bd-b715-496cd27fce0c";
  if (STATS_WEBSITE_ID && /^https?:$/.test(location.protocol)) {
    const s = document.createElement("script");
    s.defer = true;
    s.src = "https://cloud.umami.is/script.js";
    s.dataset.websiteId = STATS_WEBSITE_ID;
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
      vec2 p = vec2(uv.x * aspect * 1.9, uv.y * 1.25);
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
      float a = wisps * (0.38 + 0.62 * low) * mix(0.4, 1.0, aroundTitle) * uDensity * 0.66;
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
    const SCALE = 0.5; // smoke is soft, so half resolution looks the same and is much lighter
    const MAX_W = 640; // and on big screens it stays soft at this width too

    return {
      resize() {
        const k = SCALE * Math.min(1, MAX_W / Math.max(1, canvas.clientWidth * SCALE));
        canvas.width = Math.max(1, Math.round(canvas.clientWidth * k));
        canvas.height = Math.max(1, Math.round(canvas.clientHeight * k));
        gl.viewport(0, 0, canvas.width, canvas.height);
      },
      draw(t, density) {
        if (gl.isContextLost()) return;
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, t);
        gl.uniform1f(uDensity, density);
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
     4. OPENING STAGE: wiring smoke, dust, scroll effects
     ========================================================= */
  const stage = $(".stage");
  const smokeCanvas = $("#smoke");
  const dustCanvas = $("#dust");
  const heroContent = $("#heroContent");
  const heroFilmShell = $("#heroFilmShell");
  const heroFilm = $("#heroFilm");
  const heroFilmToggle = $("#heroFilmToggle");
  const ready = $("#ready");
  const topbar = $("#topbar");
  const main = $("#main");
  const burnLine = $(".burnline");
  const burnFill = burnLine && $("i", burnLine);

  /* The Reach: a silent six-second film behind the live hero title.
     data-film-ready protects live pages from broken media requests while the final files are being prepared.
     Once enabled, only one crop is requested. Reduced-motion visitors see its poster without playback. */
  function setupHeroFilm() {
    if (!stage || !heroFilmShell || !heroFilm || !heroFilmToggle || heroFilmShell.dataset.filmReady !== "true") return;
    const portrait = window.matchMedia("(max-width: 760px), (orientation: portrait)").matches;
    const src = portrait ? heroFilm.dataset.mobileSrc : heroFilm.dataset.desktopSrc;
    const poster = portrait ? heroFilm.dataset.mobilePoster : heroFilm.dataset.desktopPoster;
    if (!src || !poster) return;

    heroFilm.poster = poster;
    const showFilm = () => {
      stage.classList.add("film-active");
      setDensity(density, true);
    };

    if (reduceMotion) {
      showFilm();
      return;
    }

    let finished = false;
    const setPaused = (paused) => {
      heroFilmToggle.classList.toggle("is-paused", paused);
      const label = paused ? heroFilmToggle.dataset.playLabel : heroFilmToggle.dataset.pauseLabel;
      heroFilmToggle.setAttribute("aria-label", label);
      heroFilmToggle.title = label;
    };
    const fallback = () => {
      heroFilmToggle.hidden = true;
      showFilm(); // the poster remains as the quiet fallback
    };

    heroFilm.addEventListener("loadeddata", () => {
      showFilm();
      heroFilmToggle.hidden = false;
      setPaused(false);
      const p = heroFilm.play();
      if (p && p.catch) p.catch(fallback);
    }, { once: true });
    heroFilm.addEventListener("error", fallback, { once: true });
    heroFilm.addEventListener("ended", () => {
      finished = true;
      heroFilmToggle.hidden = true;
      heroFilm.pause(); // browsers keep the last frame visible
    });
    heroFilmToggle.addEventListener("click", () => {
      if (finished) return;
      if (heroFilm.paused) {
        const p = heroFilm.play();
        if (p && p.catch) p.catch(fallback);
        setPaused(false);
      } else {
        heroFilm.pause();
        setPaused(true);
      }
    });

    heroFilm.src = src;
    heroFilm.load();
  }
  buildBurnCorner($("#burnCorner"));
  const smoke = (smokeCanvas && (createGLSmoke(smokeCanvas) || create2DSmoke(smokeCanvas))) || { resize() {}, draw() {} };
  const dust = dustCanvas ? createDust(dustCanvas) : { resize() {}, draw() {} };

  let density = 1;
  setupHeroFilm();
  let running = false;
  let raf = 0;
  let lastDraw = -1e9;
  let scrollingUntil = 0; // while the page is being scrolled, the smoke and the dust hold still
  const T_OFFSET = 30; // start mid-stream so the smoke is already there on load
  const t0 = performance.now();

  function render(now) {
    const t = (now - t0) / 1000 + T_OFFSET;
    smoke.draw(t, 1); // how thick the smoke is (density) is the layers' opacity, set in onScroll
    dust.draw(t, 1);
    lastDraw = now;
  }
  function loop(now) {
    // The smoke moves in slow motion, so 30 frames a second look the same as 60 at half the work; and nothing is
    // drawn while the page is being scrolled, so the scrolling (and what it moves) gets the whole frame on phones.
    if (now >= scrollingUntil && now - lastDraw >= 28) render(now);
    if (running) raf = requestAnimationFrame(loop);
  }
  function setDensity(d, force) {
    if (d === density && !force) return;
    density = d;
    const visibleDensity = d * (stage && stage.classList.contains("film-active") ? 0.18 : 1);
    const o = visibleDensity >= 1 ? "" : visibleDensity.toFixed(3);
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
      }, { threshold: 1, rootMargin: "0px 0px -12% 0px" }).observe(firstLine);
    }
  }

  // THE LAST CIGARETTE SNAPS. The cigarette breaks by itself, once per visit, the first time it is fully on screen
  // (playSnap); the two sentences under it come in with the scroll (drawSnap). The section is tall and its middle
  // holds still (CSS). The finished, broken pose is in styles.css; while it plays, poseSnap writes transform and opacity.
  const snapScene = $("#snapScene");
  const snap = snapScene && {
    art: $(".snap-art", snapScene), box: $(".snap", snapScene),
    l: $$(".snap-l", snapScene), r: $$(".snap-r", snapScene),   // each half and the shadow under it move together
    torn: $$(".snap-torn", snapScene), edge: $$(".snap-edge", snapScene),
    crumbs: $$(".snap-crumbs g", snapScene), lines: $$(".snap-line", snapScene)
  };
  const part = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const SNAP_HOLD = 500, SNAP_BREAK = 880, SNAP_OPEN = 960, SNAP_END = 2000; // milliseconds: still, bends, snaps, settles
  // where the three tobacco flecks come to rest in the gap (the same numbers as .snap-crumbs in styles.css)
  const SNAP_FLECKS = [[272, 30, 40], [281, 13, -70], [276, 39.5, 110]];
  function poseSnap(t) {
    const bend = part(t, SNAP_HOLD, SNAP_BREAK) ** 2;            // it flexes at the break point, slowly then faster...
    const open = 1 - (1 - part(t, SNAP_BREAK, SNAP_OPEN)) ** 3;  // ...snaps in one quick motion...
    const s = part(t, SNAP_OPEN, SNAP_END);                      // ...and settles
    const ring = open * (1 - s) * Math.exp(-6 * s) * Math.cos(s * 12); // a small overshoot that dies away
    const place = (els, x, y, rot) => {
      const v = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${rot.toFixed(2)}deg)`;
      els.forEach((el) => { el.style.transform = v; });
    };
    // distances are in the drawing's own units (it is 460 wide); both halves turn around the break point
    place(snap.l, -open * 8 - ring * 1.4, bend * 0.5 + open * 0.3, bend * 1.5 - open * 0.7 + ring * 0.5);
    place(snap.r, open * 25 + ring * 2.6, bend * 0.5 + open * 2.5, -(bend * 1.5 + open * 3.7 + ring * 1.8));
    const edge = (bend * 0.3 + open * 0.7).toFixed(3);              // a crease first, then the torn edge of the paper
    snap.edge.forEach((el) => { el.style.opacity = edge; });
    const torn = part(t, SNAP_BREAK, SNAP_BREAK + 40).toFixed(3);
    snap.torn.forEach((el) => { el.style.opacity = torn; });        // the tobacco fibres show only once it is open
    snap.crumbs.forEach((c, i) => {                                 // two or three flecks drop into the gap
      const k = 1 - (1 - part(t, SNAP_BREAK + 20 + i * 50, SNAP_BREAK + 560 + i * 90)) ** 3;
      const [x, y, rot] = SNAP_FLECKS[i] || SNAP_FLECKS[0];
      c.style.opacity = Math.min(1, k * 8).toFixed(3);
      c.style.transform = `translate(${(266 + (x - 266) * k).toFixed(2)}px, ${(14 + (y - 14) * k * k).toFixed(2)}px) rotate(${(rot * k).toFixed(1)}deg)`;
    });
  }
  function playSnap() {
    let t0 = 0;
    const step = (now) => {
      if (!t0) t0 = now;
      if (now - t0 < SNAP_END) { poseSnap(now - t0); requestAnimationFrame(step); return; }
      // done: hand over to the finished pose in styles.css, and never play again on this visit
      snap.art.classList.add("done");
      [...snap.l, ...snap.r, ...snap.torn, ...snap.crumbs, ...snap.edge].forEach((el) => { el.style.transform = ""; el.style.opacity = ""; });
    };
    requestAnimationFrame(step);
  }
  if (snap && snap.art) {
    if (reduceMotion || !("IntersectionObserver" in window)) snap.art.classList.add("done"); // already broken
    else {
      const seen = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        playSnap();
      }, { threshold: 1, rootMargin: "0px 0px -8% 0px" });
      seen.observe(snap.box);
    }
  }
  function drawSnap(p) {
    [smooth(part(p, 0.02, 0.18)), smooth(part(p, 0.5, 0.68))].forEach((v, i) => {
      const line = snap.lines[i];
      if (!line) return;
      line.style.opacity = v.toFixed(3);
      line.style.transform = `translateY(${((1 - v) * 24).toFixed(1)}px)`;
    });
  }
  if (snap && reduceMotion) drawSnap(0.95); // "reduce motion": both sentences shown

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
    book.el.style.transform = `translate3d(${shift.toFixed(1)}px, ${((1 - a) * 60).toFixed(1)}px, 0) rotateX(${tilt.toFixed(2)}deg)`;
    book.cover.style.transform = `rotateY(${(-180 * (1 - c) * bookDir).toFixed(2)}deg) translateZ(2px)`;
    book.box.style.opacity = a.toFixed(3);
    book.head.style.opacity = a.toFixed(3);
    book.shadow.style.transform = `scaleX(${(1 - c * 0.45).toFixed(3)})`;
    const cta = smooth(part(pinned, 0.72, 0.9)); // the button comes in once the book is closed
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
    const snapRect = snap && !reduceMotion ? snapScene.getBoundingClientRect() : null;
    const bookRect = book && !reduceMotion ? bookScene.getBoundingClientRect() : null;
    const bookOn = bookRect && bookRect.top < vh && bookRect.bottom > 0;
    const chainRect = chain ? chain.track.getBoundingClientRect() : null;
    const bookW = bookOn ? book.el.offsetWidth : 0;

    // Title drifts up and fades as you scroll
    if (heroContent && !reduceMotion) {
      const k = clamp(y / (vh * 0.75), 0, 1);
      heroContent.style.opacity = (1 - k).toFixed(3);
      heroContent.style.transform = `translateY(${(y * 0.3).toFixed(1)}px)`;
      const vis = k >= 1 ? "hidden" : "visible";
      if (heroContent.style.visibility !== vis) heroContent.style.visibility = vis;
    }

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

    // The last cigarette breaks while its section scrolls by (from when its top is a third of the way up the screen)
    if (snapRect && snapRect.top < vh && snapRect.bottom > 0) {
      drawSnap(clamp((vh * 0.35 - snapRect.top) / Math.max(1, snapRect.height - vh * 0.65), 0, 1));
    }

    // The line under the top bar burns down as you read, and goes out at the end
    if (burnFill) {
      const p = clamp((y - mainTop) / Math.max(1, pageH - vh - mainTop), 0, 1);
      burnFill.style.transform = `translateX(${((p - 1) * 100).toFixed(2)}%)`;
      burnLine.classList.toggle("out", p > 0.995);
    }
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    scrollingUntil = performance.now() + 180; // the smoke and the dust wait until the scrolling stops
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; onScroll(); });
  }, { passive: true });
  onScroll();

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
        and a .play button. A link with data-play-video="<player id>", like the hero's
        "Watch the video", scrolls to that player and starts it.
        Starting one video pauses any other.
     ========================================================= */
  const players = $$(".player").filter((p) => $("video", p) && $(".play", p));
  const pauseOthers = (current) => players.forEach((p) => {
    const v = $("video", p);
    if (p !== current && !v.paused) v.pause();
  });

  players.forEach((player) => {
    const video = $("video", player);
    const playBtn = $(".play", player);

    const start = () => {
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

    // links elsewhere on the page that play this video (the hero's "Watch the video")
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
    const update = () => {
      const n = Number(perDay.value) || 0;
      const price = Math.max(0, Number(packPrice.value) || 0);
      const pack = Math.max(1, Number(perPack.value) || 20);
      const daily = (n / pack) * price * shown;
      perDayOut.textContent = n;
      if (rangeWrap) rangeWrap.style.setProperty("--p", clamp((n - lo) / Math.max(1, hi - lo), 0, 1).toFixed(4));
      $("#rMonth").textContent = fmt(daily * 30.44);
      $("#rYear").textContent = fmt(daily * 365);
      $("#rTen").textContent = fmt(daily * 3652.5);
      $("#rCigs").textContent = Math.round(n * 365 * shown).toLocaleString("en");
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
     ========================================================= */
  const share = $("#share");
  if (share) {
    const canonical = $('link[rel="canonical"]');
    const pageUrl = /^https?:$/.test(location.protocol)
      ? location.origin + location.pathname.replace(/index\.html$/, "")
      : (canonical ? canonical.href : location.href);
    const text = share.dataset.shareText || document.title;
    const wa = $("#shareWa");
    const more = $("#shareMore");
    const msg = $("#shareMsg");
    if (wa) {
      wa.href = "https://wa.me/?text=" + encodeURIComponent(text + " " + pageUrl);
      wa.addEventListener("click", () => track("share-whatsapp"));
    }
    if (more) {
      const label = $("span", more);
      if (!navigator.share && label && share.dataset.copyLabel) label.textContent = share.dataset.copyLabel;
      more.addEventListener("click", async () => {
        track("share-link");
        if (navigator.share) {
          try { await navigator.share({ title: document.title, text, url: pageUrl }); } catch (e) { /* closed the menu */ }
          return;
        }
        try {
          await navigator.clipboard.writeText(pageUrl);
          if (msg) msg.textContent = share.dataset.copied || pageUrl;
        } catch (e) {
          if (msg) msg.textContent = pageUrl; // copying not allowed: show the link to copy by hand
        }
      });
    }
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
      window.addEventListener("resize", () => { pageEnd = document.documentElement.scrollHeight - window.innerHeight; });
      window.addEventListener("scroll", () => {
        const y = window.scrollY, t = performance.now();
        const speed = (y - lastY) / Math.max(1, t - lastT); // pixels per millisecond; below zero means going up
        lastY = y; lastT = t;
        if (y > deepest) { deepest = y; pageEnd = Math.max(pageEnd, y); }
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

  // counted when stats are on: buttons that lead to the book, the Telegram community, and switching language
  $$('a[href="#get"]').forEach((a) => a.addEventListener("click", () => track("get-book-click")));
  $$('a[href^="https://t.me/"]').forEach((a) => a.addEventListener("click", () => track("join-telegram")));
  $$(".lang-link").forEach((a) => a.addEventListener("click", () => track("switch-language")));

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
