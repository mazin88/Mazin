/* Chat helper window for breathagain.health.
   Add to index.html and ar.html, just before </body>:
     <script src="chat-widget.js" data-endpoint="https://YOUR-WORKER.workers.dev/chat" defer></script>
   It reads the page language (lang="ar" or dir="rtl") and opens in English or Arabic. */
(function () {
  "use strict";
  var script = document.currentScript;
  var ENDPOINT = script && script.getAttribute("data-endpoint");
  // Questions per chat. Keep the same number as MAX_QUESTIONS in the Worker, which enforces it.
  var MAX = parseInt((script && script.getAttribute("data-max-questions")) || "5", 10) || 5;
  if (!ENDPOINT || window.__lcChatLoaded) return;
  window.__lcChatLoaded = true;

  var root = document.documentElement;
  var isAr = /^ar/i.test(root.getAttribute("lang") || "") || root.getAttribute("dir") === "rtl";
  var lang = isAr ? "ar" : "en";
  var T = {
    en: {
      open: "Ask me about the book",
      chips: ["What is the book about?", "Is it for me?", "How much is it?"],
      title: "Ask about the book",
      sub: "Answers come from an AI helper",
      hello: "Hi! I'm the book's helper. Would you like to know what The Last Cigarette is about? You can ask me up to {n} questions.",
      left: "{n} questions left",
      leftOne: "1 question left",
      done: "That's all I can answer in one chat. The full story and the method are in the book.",
      cta: "Get the book",
      locked: "Chat finished",
      placeholder: "Type your question…",
      send: "Send",
      close: "Close chat",
      hide: "Hide the chat helper",
      peek: "Show the chat helper",
      thinking: "Typing…",
      error: "Sorry, something went wrong. Please try again, or reach us on WhatsApp or Telegram.",
      note: "Not medical advice. For health questions, ask a doctor."
    },
    ar: {
      open: "اسألني عن الكتاب",
      chips: ["عمّ يتحدث الكتاب؟", "هل الكتاب مناسب لي؟", "كم سعره؟"],
      title: "اسأل عن الكتاب",
      sub: "الإجابات من مساعد ذكاء اصطناعي",
      hello: "أهلًا بك! أنا مساعد الكتاب. هل تودّ أن تعرف عمّ يتحدث كتاب «السيجارة الأخيرة»؟ يمكنك أن تسألني حتى {n} أسئلة.",
      left: "بقي لك {n} أسئلة",
      leftOne: "بقي لك سؤال واحد",
      done: "هذا كل ما أستطيع الإجابة عنه في محادثة واحدة. القصة كاملة والطريقة موجودة في الكتاب.",
      cta: "احصل على الكتاب",
      locked: "انتهت المحادثة",
      placeholder: "اكتب سؤالك…",
      send: "إرسال",
      close: "إغلاق المحادثة",
      hide: "إخفاء مساعد المحادثة",
      peek: "إظهار مساعد المحادثة",
      thinking: "يكتب…",
      error: "عذرًا، حدث خطأ. حاول مرة أخرى، أو تواصل معنا عبر واتساب أو تيليجرام.",
      note: "ليست نصيحة طبية. لأسئلة الصحة، استشر طبيبًا."
    }
  }[lang];

  var STORE = "lc-chat-" + lang;
  var history = [];
  try { history = JSON.parse(sessionStorage.getItem(STORE) || "[]"); } catch (e) { history = []; }

  var css = "" +
    ".lc-chat,.lc-chat *{box-sizing:border-box}" +
    ".lc-chat{--lc-paper:#fbf4ea;--lc-card:#fffaf3;--lc-ink:#1e1612;--lc-ink2:#4b3c33;--lc-muted:#7a6659;--lc-red:#d7141b;--lc-red-deep:#a80f15;--lc-gold:#c99328;--lc-line:rgba(30,22,18,.12);--lc-ease:cubic-bezier(.2,.8,.2,1);" +
    "position:fixed;bottom:var(--lc-y,max(16px,env(safe-area-inset-bottom,0px)));z-index:900;font-family:var(--font-body,Georgia,serif);color:var(--lc-ink)}" +
    ".lc-chat[data-side=r]{right:max(16px,env(safe-area-inset-right,0px))}.lc-chat[data-side=l]{left:max(16px,env(safe-area-inset-left,0px))}" +
    /* launcher: a small bot head that slides up once the page settles; its eyes follow taps and the pointer */
    ".lc-btn{position:relative;display:block;width:56px;height:56px;padding:0;touch-action:none;-webkit-user-select:none;user-select:none;border:0;border-radius:50%;cursor:pointer;background:transparent;color:var(--lc-ink);" +
    "opacity:0;transform:translateY(18px) scale(.9);transition:opacity .45s var(--lc-ease),transform .45s var(--lc-ease)}" +
    ".lc-bot-svg{position:relative;display:block;width:56px;height:56px;filter:drop-shadow(0 8px 14px rgba(30,22,18,.3));transition:transform .25s var(--lc-ease)}" +
    /* soft gold halo behind the head until the visitor has opened the chat once */
    ".lc-btn:before{content:'';position:absolute;inset:6px;border-radius:50%;background:radial-gradient(circle,rgba(242,196,95,.55),rgba(242,196,95,0) 70%);animation:lcHalo 2.6s ease-in-out infinite}" +
    ".lc-seen .lc-btn:before{animation:none;opacity:0}" +
    "@keyframes lcHalo{0%,100%{transform:scale(1);opacity:.5}50%{transform:scale(1.45);opacity:1}}" +
    ".lc-ready .lc-btn{opacity:1;transform:none}" +
    "@media (hover:hover){.lc-ready .lc-btn:hover .lc-bot-svg{transform:translateY(-3px) rotate(-4deg)}.lc-chat[dir=rtl].lc-ready .lc-btn:hover .lc-bot-svg{transform:translateY(-3px) rotate(4deg)}}" +
    ".lc-float{display:block;animation:lcFloat 3.4s ease-in-out infinite}" +
    "@keyframes lcFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}" +
    ".lc-happy{opacity:0;transition:opacity .15s}" +
    ".lc-joy .lc-happy{opacity:1}.lc-joy .lc-eyes{opacity:0}" +
    ".lc-cheek{transition:opacity .2s}.lc-joy .lc-cheek{opacity:.5}" +
    ".lc-pupil{transform-box:fill-box;transform-origin:center}" +
    ".lc-winking .lc-pupil:last-child{animation:lcWink .55s ease-in-out}" +
    "@keyframes lcWink{0%,100%{scale:1 1}40%,60%{scale:1 .1}}" +
    "@media (hover:hover){.lc-btn:hover .lc-happy{opacity:1}.lc-btn:hover .lc-eyes{opacity:0}.lc-btn:hover .lc-cheek{opacity:.5}}" +
    ".lc-ant{animation:lcAnt 2.2s ease-in-out infinite}" +
    "@keyframes lcAnt{0%,100%{opacity:1}50%{opacity:.45}}" +
    /* eyes: soft blinks (sometimes a double blink), like real eyelids closing and opening */
    ".lc-eyes{transform-box:fill-box;transform-origin:center;animation:lcBlink 7s cubic-bezier(.4,0,.2,1) infinite;transition:opacity .15s}" +
    "@keyframes lcBlink{0%,44%,49%,88%,92.5%,95.5%,100%{transform:scaleY(1)}46.5%,90.5%,94%{transform:scaleY(.08)}}" +
    ".lc-pupil{transition:transform .22s cubic-bezier(.25,.8,.25,1),scale .22s cubic-bezier(.34,1.6,.5,1)}" +
    ".lc-wow .lc-pupil{scale:1.3}" +
    ".lc-wow .lc-bot-svg{animation:lcPerk .4s var(--lc-ease)}" +
    ".lc-joy .lc-bot-svg{animation:lcPerk .45s var(--lc-ease)}" +
    "@keyframes lcPerk{35%{transform:translateY(-5px) scale(1.04)}100%{transform:none}}" +
    "/* a small x on the bot hides it for this visit; a slim tab at the screen edge brings it back */" +
    ".lc-hide{position:absolute;top:-24px;width:22px;height:22px;padding:0;border:0;border-radius:50%;background:var(--lc-ink);color:var(--lc-paper);font:700 14px/22px Arial,sans-serif;text-align:center;cursor:pointer;box-shadow:0 2px 6px rgba(30,22,18,.35);z-index:2;opacity:0;transform:scale(.6);transition:opacity .3s ease .4s,transform .3s var(--lc-ease) .4s,background-color .2s}.lc-hide:after{content:'';position:absolute;inset:-9px}.lc-chat[data-side=r] .lc-hide{left:-20px}.lc-chat[data-side=l] .lc-hide{right:-20px}.lc-ready .lc-hide{opacity:.85;transform:none}.lc-hide:hover{opacity:1;background:var(--lc-red)}.lc-open .lc-hide{opacity:0;pointer-events:none;transition-delay:0s}.lc-peek{position:fixed;bottom:calc(var(--lc-y,max(16px,env(safe-area-inset-bottom,0px))) + 14px);width:18px;height:40px;padding:0;border:0;background:var(--lc-ink);cursor:pointer;display:none;box-shadow:0 4px 12px rgba(30,22,18,.3);opacity:.75;transition:opacity .2s,width .2s}.lc-peek:before{content:'';position:absolute;top:50%;width:6px;height:6px;margin-top:-3px;border-radius:50%;background:#f2c45f}.lc-peek:after{content:'';position:absolute;inset:-10px -4px}.lc-chat[data-side=r] .lc-peek{right:0;border-radius:10px 0 0 10px}.lc-chat[data-side=r] .lc-peek:before{left:6px}.lc-chat[data-side=l] .lc-peek{left:0;border-radius:0 10px 10px 0}.lc-chat[data-side=l] .lc-peek:before{right:6px}.lc-peek:hover{opacity:1;width:22px}.lc-gone .lc-btn,.lc-gone .lc-label,.lc-gone .lc-hide{display:none}.lc-gone .lc-peek{display:block}" +
    "/* tucked: after a while, or once the visitor scrolls, the bot slides mostly off the right edge; a tap brings it back */" +
    ".lc-chat[data-side=r].lc-ready.lc-tucked:not(.lc-open) .lc-btn{transform:translateX(46px) rotate(-12deg)}.lc-chat[data-side=l].lc-ready.lc-tucked:not(.lc-open) .lc-btn{transform:translateX(-46px) rotate(12deg)}.lc-ready:not(.lc-open) .lc-btn{transition:opacity .3s ease .22s,transform .55s cubic-bezier(.34,1.3,.5,1)}.lc-tucked .lc-label,.lc-tucked .lc-hide{opacity:0!important;pointer-events:none;transition-delay:0s!important}.lc-tucked .lc-btn:before{animation:none;opacity:0}" +
    "/* the visitor can drag the bot up or down and to either side; it always snaps to the left or right edge */" +
    ".lc-chat.lc-open{bottom:max(16px,env(safe-area-inset-bottom,0px))}.lc-dragging .lc-btn{cursor:grabbing;transition:none!important}.lc-dragging .lc-label,.lc-dragging .lc-hide{opacity:0!important;transition-delay:0s!important}.lc-dragging .lc-float{animation-play-state:paused}.lc-snap{transition:transform .38s cubic-bezier(.34,1.4,.5,1)}" +
    /* speech bubble beside the head */
    ".lc-label{position:absolute;bottom:12px;white-space:nowrap;background:var(--lc-card);color:var(--lc-ink);border:1px solid var(--lc-line);border-radius:14px;padding:8px 12px;font:700 .85rem/1.2 var(--font-display,Arial,sans-serif);box-shadow:0 8px 20px rgba(30,22,18,.18);pointer-events:none;" +
    "opacity:0;transform:translateY(6px);transition:opacity .35s var(--lc-ease) .5s,transform .35s var(--lc-ease) .5s}" +
    ".lc-chat[data-side=r] .lc-label{right:64px}.lc-chat[data-side=l] .lc-label{left:64px}" +
    ".lc-ready .lc-label{opacity:1;transform:none}" +
    ".lc-quiet .lc-label{opacity:0!important;transform:translateY(6px)!important;transition-delay:0s!important}" +
    /* the glow that bursts from the head when the chat opens */
    ".lc-burst{position:absolute;bottom:0;width:56px;height:56px;border-radius:50%;pointer-events:none;opacity:0;background:radial-gradient(circle,rgba(242,196,95,.9),rgba(239,106,28,.35) 45%,rgba(239,106,28,0) 70%)}" +
    ".lc-chat[data-side=r] .lc-burst{right:0}.lc-chat[data-side=l] .lc-burst{left:0}" +
    ".lc-bursting .lc-burst{animation:lcBurst .7s ease-out}" +
    "@keyframes lcBurst{0%{opacity:.9;transform:scale(.6)}100%{opacity:0;transform:scale(5)}}" +
    ".lc-glowing .lc-panel{animation:lcPanelGlow 1.4s ease-out}" +
    "@keyframes lcPanelGlow{0%{box-shadow:0 0 0 0 rgba(242,196,95,.7),0 18px 50px rgba(30,22,18,.3)}40%{box-shadow:0 0 0 6px rgba(242,196,95,.35),0 0 40px rgba(239,106,28,.35)}100%{box-shadow:0 18px 50px rgba(30,22,18,.3)}}" +
    /* quick-question chips under the greeting */
    ".lc-chips{display:flex;flex-wrap:wrap;gap:6px;animation:lcIn .4s var(--lc-ease) .2s both}" +
    ".lc-chip{border:1px solid var(--lc-gold);background:#fff;color:var(--lc-ink);border-radius:999px;padding:8px 12px;font:600 .85rem/1.2 var(--font-body,Georgia,serif);cursor:pointer;transition:background-color .2s,transform .15s}" +
    "@media (hover:hover){.lc-chip:hover{background:#fff6e6;transform:translateY(-1px)}}" +
    ".lc-nudge .lc-btn{animation:lcNudge .9s var(--lc-ease) 1}" +
    "@keyframes lcNudge{0%,100%{transform:none}30%{transform:translateY(-6px)}55%{transform:translateY(0)}75%{transform:translateY(-2px)}}" +
    /* panel: opens like a Mac app launching, flowing out of the bot head (a circle that grows from the head's centre,
       with a springy scale), and folds back into the head when closed */
    ".lc-panel{--lc-o:calc(100% - 28px) calc(100% - 28px);position:absolute;bottom:0;display:flex;flex-direction:column;width:min(370px,calc(100vw - 32px));height:min(540px,calc(100vh - 110px));background:var(--lc-card);border:1px solid var(--lc-line);border-radius:18px;overflow:hidden;box-shadow:0 18px 50px rgba(30,22,18,.3);" +
    "opacity:0;visibility:hidden;pointer-events:none;clip-path:circle(30px at var(--lc-o));transform:scale(.55);will-change:transform,clip-path;" +
    "transition:clip-path .34s cubic-bezier(.55,0,.75,.2),transform .34s cubic-bezier(.55,0,.75,.2),opacity .2s ease .14s,visibility 0s linear .36s}" +
    ".lc-chat[data-side=r] .lc-panel{right:0;transform-origin:calc(100% - 28px) calc(100% - 28px)}" +
    ".lc-chat[data-side=l] .lc-panel{left:0;--lc-o:28px calc(100% - 28px);transform-origin:28px calc(100% - 28px)}" +
    ".lc-open .lc-panel{opacity:1;visibility:visible;pointer-events:auto;clip-path:circle(150% at var(--lc-o));transform:none;" +
    "transition:clip-path .62s cubic-bezier(.22,1,.36,1),transform .7s cubic-bezier(.34,1.45,.5,1),opacity .12s ease,visibility 0s}" +
    /* the window's parts settle in one after another */
    ".lc-panel>*{opacity:0;transform:translateY(10px);transition:opacity .15s ease,transform .15s ease}" +
    ".lc-open .lc-panel>*{opacity:1;transform:none;transition:opacity .35s ease,transform .45s cubic-bezier(.34,1.4,.5,1)}" +
    ".lc-open .lc-panel>.lc-head{transition-delay:.12s}.lc-open .lc-panel>.lc-log{transition-delay:.2s}.lc-open .lc-panel>.lc-form{transition-delay:.28s}.lc-open .lc-panel>.lc-note{transition-delay:.34s}" +
    /* the head shrinks into the window as it opens, and pops back out after it folds away */
    ".lc-open .lc-btn{opacity:0;transform:scale(.4);pointer-events:none;transition:opacity .18s ease,transform .25s ease}" +
    ".lc-ready:not(.lc-open) .lc-btn{transition:opacity .3s ease .22s,transform .55s cubic-bezier(.34,1.6,.5,1) .22s}" +
    ".lc-head{display:flex;align-items:center;gap:10px;padding:14px 16px;background:var(--lc-ink);color:var(--lc-paper)}" +
    ".lc-head h2{margin:0;font:800 1rem/1.2 var(--font-display,Arial,sans-serif);color:var(--lc-paper)}.lc-head p{margin:2px 0 0;font-size:.75rem;opacity:.75}" +
    ".lc-x{margin-inline-start:auto;background:transparent;border:0;color:var(--lc-paper);font-size:1.5rem;line-height:1;cursor:pointer;padding:4px 8px;border-radius:8px;transition:background-color .2s,transform .2s}" +
    ".lc-x:hover{background:rgba(251,244,234,.12);transform:rotate(90deg)}" +
    ".lc-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:var(--lc-paper);scroll-behavior:smooth}" +
    ".lc-msg{max-width:85%;padding:10px 13px;border-radius:14px;font-size:.95rem;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;animation:lcIn .32s var(--lc-ease) both}" +
    "@keyframes lcIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}" +
    ".lc-bot{align-self:flex-start;background:var(--lc-card);border:1px solid var(--lc-line);border-end-start-radius:4px}" +
    ".lc-user{align-self:flex-end;background:var(--lc-red);color:#fff;border-end-end-radius:4px}" +
    /* while the answer is on its way: shimmering placeholder lines in the reply bubble */
    ".lc-typing{width:78%;display:flex;flex-direction:column;gap:8px;padding:14px 14px}" +
    ".lc-typing i{display:block;height:9px;border-radius:5px;background:linear-gradient(90deg,#efe3d2 0%,#efe3d2 35%,#fff6e6 50%,#efe3d2 65%,#efe3d2 100%);background-size:300% 100%;animation:lcShimmer 1.4s linear infinite}" +
    ".lc-chat[dir=rtl] .lc-typing i{animation-direction:reverse}" +
    ".lc-typing i:nth-child(1){width:92%}.lc-typing i:nth-child(2){width:74%;animation-delay:.12s}.lc-typing i:nth-child(3){width:48%;animation-delay:.24s}" +
    "@keyframes lcShimmer{from{background-position:100% 0}to{background-position:0 0}}" +
    /* the reply then fades in a sentence at a time */
    ".lc-line{opacity:0;animation:lcLine .42s var(--lc-ease) forwards}" +
    "@keyframes lcLine{from{opacity:0;filter:blur(3px)}to{opacity:1;filter:none}}" +
    /* the question box glows softly in the site's gold while the answer is being written */
    ".lc-thinking .lc-in{border-color:var(--lc-gold);animation:lcGlow 1.6s ease-in-out infinite}" +
    "@keyframes lcGlow{0%,100%{box-shadow:0 0 0 2px rgba(201,147,40,.18),0 0 10px rgba(239,106,28,.10)}50%{box-shadow:0 0 0 4px rgba(201,147,40,.32),0 0 22px rgba(239,106,28,.30)}}" +
    ".lc-send.lc-pop{animation:lcPop .3s var(--lc-ease)}" +
    "@keyframes lcPop{40%{transform:scale(.9)}100%{transform:none}}" +
    ".lc-form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--lc-line);background:var(--lc-card)}" +
    ".lc-in{flex:1;min-width:0;border:1px solid var(--lc-line);border-radius:12px;padding:10px 12px;font:inherit;font-size:16px;background:#fff;color:var(--lc-ink);resize:none;max-height:110px;transition:border-color .2s,box-shadow .2s}" +
    ".lc-in:focus{outline:none;border-color:var(--lc-gold);box-shadow:0 0 0 3px rgba(201,147,40,.22)}" +
    ".lc-send{border:0;border-radius:12px;padding:0 16px;background:var(--lc-red);color:#fff;font:700 .9rem var(--font-display,Arial,sans-serif);cursor:pointer;transition:background-color .2s,transform .15s}" +
    ".lc-send:hover{background:var(--lc-red-deep)}.lc-send:active{transform:scale(.96)}.lc-send:disabled{opacity:.5;cursor:default;transform:none}" +
    ".lc-note{margin:0;padding:0 12px 8px;font-size:.7rem;color:var(--lc-muted);background:var(--lc-card)}" +
    ".lc-left{font-weight:700;color:var(--lc-red-deep)}" +
    ".lc-cta{align-self:flex-start;display:inline-block;margin-top:2px;padding:10px 16px;border-radius:999px;background:var(--lc-red);color:#fff!important;text-decoration:none;font:700 .9rem var(--font-display,Arial,sans-serif);animation:lcIn .4s var(--lc-ease) .3s both;transition:background-color .2s,transform .2s}" +
    ".lc-cta:hover{background:var(--lc-red-deep);transform:translateY(-1px)}" +
    ".lc-done .lc-in{background:#f4ede3}" +
    ".lc-chat :focus-visible{outline:3px solid var(--lc-gold);outline-offset:2px}" +
    "@media (max-width:480px){.lc-label{max-width:52vw;overflow:hidden;text-overflow:ellipsis;font-size:.8rem}}" +
    "@media (prefers-reduced-motion:reduce){.lc-chat *,.lc-chat *:after{animation:none!important;transition:none!important;scroll-behavior:auto!important}.lc-btn,.lc-bot-svg{transform:none!important}.lc-burst{display:none}.lc-panel,.lc-panel>*{transform:none!important;clip-path:none!important}.lc-open .lc-panel>*{opacity:1}.lc-line{opacity:1}.lc-typing i{background:#efe3d2}}" +
    "@media print{.lc-chat{display:none}}";
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var wrap = document.createElement("div");
  wrap.className = "lc-chat";
  wrap.setAttribute("dir", isAr ? "rtl" : "ltr");
  wrap.setAttribute("data-side", ((script && script.getAttribute("data-side")) || "right") === "left" ? "l" : "r");
  wrap.setAttribute("lang", lang);
  wrap.innerHTML =
    '<button type="button" class="lc-btn" aria-expanded="false">' +
      '<span class="lc-float"><svg class="lc-bot-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><line x1="32" y1="7" x2="32" y2="15" stroke="#1e1612" stroke-width="3" stroke-linecap="round"/><circle class="lc-ant" cx="32" cy="6" r="4.2" fill="#f2c45f" stroke="#c99328" stroke-width="1"/><rect x="5" y="14" width="54" height="44" rx="18" fill="#1e1612"/><rect x="11" y="21" width="42" height="28" rx="12" fill="#fbf4ea"/><circle class="lc-cheek" cx="17.5" cy="42" r="2.6" fill="#d7141b" opacity=".22"/><circle class="lc-cheek" cx="46.5" cy="42" r="2.6" fill="#d7141b" opacity=".22"/><g class="lc-eyes"><g class="lc-pupil"><circle cx="24" cy="33" r="4.6" fill="#1e1612"/><circle cx="25.7" cy="31.3" r="1.4" fill="#fff"/></g><g class="lc-pupil"><circle cx="40" cy="33" r="4.6" fill="#1e1612"/><circle cx="41.7" cy="31.3" r="1.4" fill="#fff"/></g></g><g class="lc-happy" fill="none" stroke="#1e1612" stroke-width="2.6" stroke-linecap="round"><path d="M19.5 34.5q4.5-5 9 0"/><path d="M35.5 34.5q4.5-5 9 0"/></g><path d="M28.5 42.5q3.5 2.6 7 0" fill="none" stroke="#1e1612" stroke-width="2" stroke-linecap="round"/></svg></span><span class="lc-label"></span></button>' +
    '<button type="button" class="lc-hide">&times;</button><button type="button" class="lc-peek"></button>' +
    '<span class="lc-burst" aria-hidden="true"></span>' +
    '<section class="lc-panel" role="dialog" aria-modal="false">' +
      '<div class="lc-head"><div><h2></h2><p></p></div><button type="button" class="lc-x">&times;</button></div>' +
      '<div class="lc-log" aria-live="polite"></div>' +
      '<form class="lc-form"><textarea class="lc-in" rows="1" maxlength="800"></textarea><button type="submit" class="lc-send"></button></form>' +
      '<p class="lc-note"></p>' +
    '</section>';
  document.body.appendChild(wrap);

  var btn = wrap.querySelector(".lc-btn"), panel = wrap.querySelector(".lc-panel");
  var log = wrap.querySelector(".lc-log"), form = wrap.querySelector(".lc-form");
  var input = wrap.querySelector(".lc-in"), send = wrap.querySelector(".lc-send"), x = wrap.querySelector(".lc-x");
  wrap.querySelector(".lc-label").textContent = T.open;
  btn.setAttribute("aria-label", T.open);
  wrap.querySelector(".lc-head h2").textContent = T.title;
  wrap.querySelector(".lc-head p").textContent = T.sub;
  panel.setAttribute("aria-label", T.title);
  input.placeholder = T.placeholder;
  input.setAttribute("aria-label", T.placeholder);
  send.textContent = T.send;
  x.setAttribute("aria-label", T.close);
  var note = wrap.querySelector(".lc-note");
  function asked() { return history.filter(function (m) { return m.role === "user"; }).length; }
  function showNote() {
    var left = MAX - asked();
    note.textContent = "";
    if (left > 0 && left <= 2) {
      var b = document.createElement("span");
      b.className = "lc-left";
      b.textContent = (left === 1 ? T.leftOne : T.left.replace("{n}", left)) + " · ";
      note.appendChild(b);
    }
    note.appendChild(document.createTextNode(T.note));
  }
  // After the last question: a closing line, a button to the sign-up form, and the box locked.
  function finish(animate, closingShown) {
    form.classList.add("lc-done");
    input.disabled = true; send.disabled = true;
    input.placeholder = T.locked;
    if (wrap.querySelector(".lc-cta")) return;
    if (!closingShown) {
      var d = bubble(T.done, "bot");
      if (!animate) d.style.animation = "none";
    }
    var a = document.createElement("a");
    a.className = "lc-cta";
    a.href = "#get";
    a.textContent = T.cta;
    a.addEventListener("click", function () { setOpen(false); });
    log.appendChild(a);
    log.scrollTop = log.scrollHeight;
  }

  function bubble(text, who) {
    var d = document.createElement("div");
    d.className = "lc-msg " + (who === "user" ? "lc-user" : "lc-bot");
    d.textContent = text; // plain text only, never HTML
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  function save() { try { sessionStorage.setItem(STORE, JSON.stringify(history.slice(-20))); } catch (e) {} }

  bubble(T.hello.replace("{n}", MAX), "bot");
  var chips = null;
  if (!history.length) {
    chips = document.createElement("div");
    chips.className = "lc-chips";
    T.chips.forEach(function (q) {
      var c = document.createElement("button");
      c.type = "button";
      c.className = "lc-chip";
      c.textContent = q;
      c.addEventListener("click", function () {
        input.value = q;
        form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { cancelable: true }));
      });
      chips.appendChild(c);
    });
    log.appendChild(chips);
  }
  history.forEach(function (m) { bubble(m.content, m.role === "user" ? "user" : "bot"); });
  panel.setAttribute("aria-hidden", "true");
  if (history.length) wrap.classList.add("lc-seen");
  showNote();
  if (asked() >= MAX && history.length && history[history.length - 1].role === "assistant") finish(false, asked() > MAX);

  // The small x hides the bot for the rest of this visit; the slim tab at the edge brings it back.
  var HIDE = "lc-chat-hidden";
  var hideBtn = wrap.querySelector(".lc-hide"), peek = wrap.querySelector(".lc-peek");
  hideBtn.setAttribute("aria-label", T.hide); hideBtn.title = T.hide;
  peek.setAttribute("aria-label", T.peek); peek.title = T.peek;
  function setGone(gone) {
    wrap.classList.toggle("lc-gone", gone);
    try { if (gone) sessionStorage.setItem(HIDE, "1"); else sessionStorage.removeItem(HIDE); } catch (e) {}
  }
  try { if (sessionStorage.getItem(HIDE) === "1") wrap.classList.add("lc-gone"); } catch (e) {}
  hideBtn.addEventListener("click", function (e) { e.stopPropagation(); setGone(true); peek.focus(); });
  peek.addEventListener("click", function () { setGone(false); btn.focus(); });

  // If the visitor leaves the bot alone, it tucks itself mostly behind the screen edge: as soon as they scroll
  // (after it has been on screen a few seconds), or after 15 seconds anyway. A tap on the corner brings it back.
  var TUCK_AFTER = 15000, GRACE = 3000, calmUntil = 0, tuckTimer = 0, lastY = window.pageYOffset || 0;
  function tuck() {
    if (wrap.classList.contains("lc-open") || wrap.classList.contains("lc-gone")) return;
    wrap.classList.add("lc-tucked", "lc-quiet");
  }
  function untuck() {
    wrap.classList.remove("lc-tucked");
    calmUntil = Date.now() + GRACE;
    clearTimeout(tuckTimer); tuckTimer = setTimeout(tuck, TUCK_AFTER);
  }
  setTimeout(function () { calmUntil = Date.now() + GRACE; tuckTimer = setTimeout(tuck, TUCK_AFTER); }, 1200);
  window.addEventListener("scroll", function () {
    var y = window.pageYOffset || 0;
    if (Math.abs(y - lastY) > 60) {
      lastY = y;
      if (Date.now() > calmUntil && wrap.classList.contains("lc-ready")) tuck();
    }
  }, { passive: true });
  wrap.addEventListener("click", function (e) {
    if (wrap.classList.contains("lc-tucked") && e.target.closest && e.target.closest(".lc-btn")) {
      e.preventDefault(); e.stopPropagation(); untuck();
    }
  }, true);
  btn.addEventListener("focus", function () { if (!drag && wrap.classList.contains("lc-tucked")) untuck(); }); // keyboard only; a tap is handled on click

  // Drag to move: up or down, and to the left or right side. On release the bot snaps to the nearest edge, never the
  // middle. A drag never counts as a tap. The spot is kept for the rest of the visit.
  var POS = "lc-chat-pos", drag = null, dragged = false;
  function bounds() { return [16, Math.max(16, window.innerHeight - 56 - 96)]; }
  function place(side, y) {
    var b = bounds();
    y = Math.round(Math.min(b[1], Math.max(b[0], y)));
    wrap.setAttribute("data-side", side);
    wrap.style.setProperty("--lc-y", y + "px");
    try { sessionStorage.setItem(POS, JSON.stringify({ side: side, y: y })); } catch (e) {}
  }
  try { var saved = JSON.parse(sessionStorage.getItem(POS) || "null"); if (saved && /^[lr]$/.test(saved.side)) place(saved.side, +saved.y || 16); } catch (e) {}
  btn.addEventListener("pointerdown", function (e) {
    if (wrap.classList.contains("lc-open") || (e.button !== undefined && e.button > 0)) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false };
  });
  btn.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      drag.on = true;
      try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      wrap.classList.remove("lc-tucked", "lc-snap");
      wrap.classList.add("lc-dragging", "lc-quiet");
    }
    wrap.style.transform = "translate(" + dx + "px," + dy + "px)";
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null;
    if (!d.on) return;
    dragged = true; setTimeout(function () { dragged = false; }, 400);
    var before = btn.getBoundingClientRect();
    var cx = before.left + before.width / 2;
    wrap.style.transform = "";
    wrap.classList.remove("lc-dragging");
    place(cx < window.innerWidth / 2 ? "l" : "r", window.innerHeight - before.bottom);
    var after = btn.getBoundingClientRect();
    wrap.style.transform = "translate(" + (before.left - after.left) + "px," + (before.top - after.top) + "px)";
    void wrap.offsetWidth;
    wrap.classList.add("lc-snap");
    wrap.style.transform = "";
    setTimeout(function () { wrap.classList.remove("lc-snap"); }, 450);
    calmUntil = Date.now() + GRACE;
    clearTimeout(tuckTimer); tuckTimer = setTimeout(tuck, TUCK_AFTER);
  }
  btn.addEventListener("pointerup", endDrag);
  btn.addEventListener("pointercancel", endDrag);
  wrap.addEventListener("click", function (e) {
    if (dragged && e.target.closest && e.target.closest(".lc-btn")) { e.preventDefault(); e.stopPropagation(); dragged = false; }
  }, true);
  window.addEventListener("resize", function () {
    var y = parseInt(wrap.style.getPropertyValue("--lc-y"), 10);
    if (y) place(wrap.getAttribute("data-side"), y);
  });

  // The launcher slides in once the page has settled, then nudges once to draw the eye.
  // ...but not while the page's opening film plays, so the bot never covers its Skip button.
  var waitedFilm = 0;
  function showWhenFree() {
    if (document.querySelector(".hero.filming") && waitedFilm < 40) { waitedFilm++; return setTimeout(showWhenFree, 500); }
    setTimeout(function () { wrap.classList.add("lc-ready"); calmUntil = Date.now() + GRACE; clearTimeout(tuckTimer); tuckTimer = setTimeout(tuck, TUCK_AFTER); }, waitedFilm ? 600 : 900);
  }
  setTimeout(showWhenFree, 300);
  setTimeout(function () {
    if (!wrap.classList.contains("lc-open") && !wrap.classList.contains("lc-seen")) {
      wrap.classList.add("lc-nudge");
      setTimeout(function () { wrap.classList.remove("lc-nudge"); }, 1000);
    }
  }, 6000);

  // The bot's eyes follow the mouse and every tap or click on the page.
  var svgHead = wrap.querySelector(".lc-bot-svg");
  var pupils = wrap.querySelectorAll(".lc-pupil");
  var EYES = [[24, 33], [40, 33]];
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var target = null, frame = 0;
  function look() {
    frame = 0;
    if (!target || wrap.classList.contains("lc-open")) return;
    var r = svgHead.getBoundingClientRect();
    if (!r.width) return;
    var k = r.width / 64;
    for (var i = 0; i < pupils.length; i++) {
      var dx = target[0] - (r.left + EYES[i][0] * k), dy = target[1] - (r.top + EYES[i][1] * k);
      var d = Math.sqrt(dx * dx + dy * dy) || 1, m = Math.min(3.2, d / 30);
      pupils[i].style.transform = "translate(" + (dx / d * m).toFixed(2) + "px," + (dy / d * m).toFixed(2) + "px)";
    }
  }
  function aim(x, y, byUser) { if (byUser) lastMove = Date.now(); target = [x, y]; if (!frame) frame = requestAnimationFrame(look); }
  if (!still) {
    document.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") aim(e.clientX, e.clientY, true); }, { passive: true });
    document.addEventListener("pointerdown", function (e) { aim(e.clientX, e.clientY, true); }, { passive: true });
  }
  // The speech bubble steps aside after a while so it never sits on the page for long.
  setTimeout(function () { wrap.classList.add("lc-quiet"); }, window.innerWidth < 600 ? 7000 : 12000);

  function setOpen(open) {
    if (open && !wrap.classList.contains("lc-open")) {
      wrap.classList.remove("lc-bursting", "lc-glowing"); void wrap.offsetWidth;
      wrap.classList.add("lc-bursting", "lc-glowing");
      setTimeout(function () { wrap.classList.remove("lc-bursting", "lc-glowing"); }, 1500);
    }
    wrap.classList.toggle("lc-open", open);
    wrap.classList.add("lc-seen");
    panel.setAttribute("aria-hidden", open ? "false" : "true");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) { setTimeout(function () { input.focus(); }, 30); log.scrollTop = log.scrollHeight; }
    else btn.focus();
  }
  btn.addEventListener("click", function () {
    if (still) { setOpen(true); return; }
    aim(window.innerWidth / 2, window.innerHeight / 2);   // looks up at the page...
    wrap.classList.add("lc-wow");                         // ...eyes widen with a little hop...
    setTimeout(function () { wrap.classList.remove("lc-wow"); setOpen(true); }, 240); // ...then the window flows out
  });
  // When the window folds back, the head pops out with a happy squint.
  x.addEventListener("click", function () {
    if (still) return;
    setTimeout(function () { wrap.classList.add("lc-joy"); }, 380);
    setTimeout(function () { wrap.classList.remove("lc-joy"); }, 1300);
  });
  // When nobody moves for a while, the eyes look around on their own.
  var lastMove = Date.now();
  if (!still) setInterval(function () {
    if (wrap.classList.contains("lc-open") || document.hidden || Date.now() - lastMove < 4000) return;
    var r = svgHead.getBoundingClientRect();
    target = null; aim(r.left + 32 + (Math.random() - .5) * 400, r.top + 32 + (Math.random() - .7) * 300);
  }, 3200);
  // Now and then, a wink.
  if (!still) setInterval(function () {
    if (wrap.classList.contains("lc-open") || document.hidden) return;
    wrap.classList.add("lc-winking");
    setTimeout(function () { wrap.classList.remove("lc-winking"); }, 600);
  }, 9000);
  x.addEventListener("click", function () { setOpen(false); });
  wrap.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit")); }
  });
  input.addEventListener("input", function () { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 110) + "px"; });

  // Swaps the typing dots for the answer, with a soft fade-in.
  function settle(el, text) {
    form.classList.remove("lc-thinking");
    el.classList.remove("lc-typing");
    el.removeAttribute("aria-label");
    el.textContent = "";
    var parts = text.match(/[\s\S]+?(?:[.!?؟]+["'»”)]*(?:\s+|$)|\n+|$)/g) || [text];
    parts.forEach(function (part, i) {
      if (!part) return;
      var span = document.createElement("span");
      span.className = "lc-line";
      span.style.animationDelay = (i * 0.28) + "s";
      span.textContent = part;
      el.appendChild(span);
    });
    el.style.animation = "none"; void el.offsetWidth; el.style.animation = "";
    log.scrollTop = log.scrollHeight;
    setTimeout(function () { log.scrollTop = log.scrollHeight; }, parts.length * 280 + 450);
  }

  var busy = false;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text || busy || form.classList.contains("lc-done")) return;
    if (chips) { chips.remove(); chips = null; }
    busy = true; send.disabled = true;
    input.value = ""; input.style.height = "auto";
    bubble(text, "user");
    history.push({ role: "user", content: text });
    save();
    var wait = bubble("", "bot");
    wait.classList.add("lc-typing");
    wait.setAttribute("aria-label", T.thinking);
    wait.innerHTML = "<i></i><i></i><i></i>";
    form.classList.add("lc-thinking");
    send.classList.remove("lc-pop"); void send.offsetWidth; send.classList.add("lc-pop");
    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang: lang, messages: history.slice(-12) })
    })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (data) {
        var reply = (data && typeof data.reply === "string" && data.reply) || T.error;
        settle(wait, reply);
        if (data && data.limit) { history.push({ role: "assistant", content: reply }); save(); finish(true, true); return; }
        if (data && data.reply && !data.error) { history.push({ role: "assistant", content: reply }); }
        else { history.pop(); } // keep the stored chat valid if the answer failed
        save();
        showNote();
        if (asked() >= MAX && history[history.length - 1].role === "assistant") setTimeout(function () { finish(true); }, 900);
      })
      .catch(function () { settle(wait, T.error); history.pop(); save(); })
      .then(function () {
        busy = false;
        if (!form.classList.contains("lc-done")) { send.disabled = false; input.focus(); }
        log.scrollTop = log.scrollHeight;
      });
  });
})();
