# The Last Cigarette

Website for the book **The Last Cigarette** (Arabic: **السيجارة الأخيرة**), a book about breaking free from nicotine.

The site is in two languages. It is a plain static site (HTML, CSS and JavaScript), so there is nothing to install or build.

- **English:** `index.html`
- **Arabic (right to left):** `ar.html`

Each page links to the other from a small button in the top corner of the opening screen (top right in English, top left in Arabic) and from the footer. Switching language always opens the other page at its top.

## Files

| File | What it is |
| --- | --- |
| `index.html` | English page |
| `ar.html` | Arabic page |
| `styles.css` | Colours, fonts and layout, shared by both pages |
| `ar.css` | Arabic font and right-to-left changes (loaded only on `ar.html`) |
| `script.js` | Smoke and gold-dust animation, scroll effects, video player, cost calculator, sign-up form, share buttons, visitor stats (Umami). Works for both languages |
| `assets/cover-en.webp`, `assets/cover-ar.webp` | The book cover in each language, as the page shows it: 720px wide (about 140 KB each), less than half the size of the originals and the same to the eye |
| `assets/cover-en.jpg`, `assets/cover-ar.jpg` | The full-size covers (Google reads these, from the book details in each page). When the final covers are ready, replace these and make new `.webp` copies from them |
| `preview.js`, `preview.css` | New ideas being tried out. They load only for addresses ending in `?preview` (see "Trying new ideas" below). Nothing is being tried right now, so they hold only the badge that says so |
| `assets/opening-wide-en.mp4`, `assets/opening-tall-en.mp4`, `assets/opening-wide-ar.mp4`, `assets/opening-tall-ar.mp4` | The opening film (see "The opening film" below): a hand takes the book, opens it, and its first words write themselves on the page. "wide" is for computers and phones held sideways, "tall" for phones held upright. The Arabic films are mirrored, so the book opens the Arabic way, with the Arabic cover and spine, and the Arabic title page and introduction inside. 11 to 12 seconds and 1.3 to 1.4 MB each, no sound. In the Arabic films the front cover is the real cover picture (`assets/cover-ar.jpg`), placed on the book frame by frame until it opens |
| `assets/opening-…-start.webp`, `assets/opening-…-end.webp` | The first and last picture of each opening film. The first is shown while the film loads; the last (the open book with its words) when the film is skipped, when "reduce motion" is on, or when the phone will not start a film by itself |
| `assets/journey-en.mp4`, `assets/journey-ar.mp4` | "Follow the smoke": a vertical video of about 20 seconds, right after "Can you break the chain?" (English on `index.html`, Arabic on `ar.html`) |
| `assets/journey-poster.webp` | Still image shown before "Follow the smoke" plays (the same for both languages). It loads only when the video comes near the screen; `journey-poster.jpg` is its full-size original |
| `assets/share-en.jpg`, `assets/share-ar.jpg` | Picture shown when a page is shared on social media or in a chat app (`og:image`) |
| `assets/fonts/` | The site's fonts (Montserrat, Lora, Cairo, Amiri), kept here instead of loading them from Google Fonts. Each is split by alphabet, so a visitor downloads only the parts a page uses. Their licence (SIL Open Font License) is in `assets/fonts/LICENSE-OFL.txt` |
| `assets/paper-grain.webp` | The faint paper texture behind the whole site: a small square (128 px) that repeats |
| `assets/formspree-ajax-1.1.5.js` | A copy of Formspree's sign-up library (`@formspree/ajax` 1.1.5, MIT licence), so the forms do not depend on another server |
| `favicon.ico`, `assets/favicon.svg`, `assets/apple-touch-icon.png`, `assets/icon-192.png`, `assets/icon-512.png`, `site.webmanifest` | The site's icon in the browser tab, on an iPhone home screen and on Android |
| `404.html` | The "page not found" page (in both languages) that GitHub Pages shows for a wrong address |
| `assets/book-en-360.webp`, `-540.webp` (and `book-ar-…`) | Smaller copies of the book cover for phones and small screens. If you change `book-en.webp` or `book-ar.webp`, make these again too |
| `sitemap.xml` | The list of pages for search engines, with each page's other-language version |
| `robots.txt` | Tells search engines they may read the site |
| `CNAME` | The site's own web address, `breathagain.health` (GitHub Pages reads it; keep only the address in it) |

## The site's address

The site is at **https://breathagain.health** (Arabic: **https://breathagain.health/ar.html**). It is hosted free on GitHub Pages; the address was bought from Namecheap. The old address, https://mazin88.github.io/Mazin/, forwards to the new one by itself.

## Updating the site: the version tag

Both pages load `styles.css`, `ar.css` and `script.js` with a version tag, like `styles.css?v=20261203-6`. Browsers keep a copy of these files for a while, so after a change a visitor could otherwise get the new page with the old design (a broken mix). **Whenever `styles.css`, `ar.css`, `script.js`, `preview.js` or `preview.css` changes, change the `?v=` tag in both pages** (for example the date plus a number); browsers then fetch the new files at once. (`script.js` passes its own tag on to `preview.js` and `preview.css`.)

## Putting the site online (GitHub Pages, free)

1. Open <https://github.com/mazin88/Mazin> and tap **Settings**. On a phone, use the browser's "Desktop site" option if you don't see it.
2. In the left menu, choose **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Set **Branch** to `claude/sharp-dijkstra-1gd1ph` (or `main` once it is merged there) and the folder to `/ (root)`. Tap **Save**.
5. Wait one or two minutes. The site will be at **https://breathagain.health** (see "Own web address" below).

To view the site without hosting, download the repository as a ZIP, unzip it and open `index.html` in a browser. Clicking `index.html` inside GitHub only shows the code.

## Email sign-up and the 50% discount

The sign-up form at the bottom of both pages is connected to Formspree (form `mbgozngw`) through the `@formspree/ajax` library (a copy is kept in `assets/`, see above). Each sign-up also records the page language (`en` or `ar`).

The book is not out yet, so the page tells people they are on the list and will get a 50% discount code by email on launch day (the book costs $29.9, so $14.95 with the code). Until then, any automatic reply should say only that ("You're on the list. Your code is coming on launch day"), not send a code. On launch day, the code goes out in one of these:

- **Formspree:** export the sign-ups (Formspree → the form → Submissions → Export) and email the code to everyone on the list; then change the form's automatic reply to send the code to new sign-ups.
- **An email service** (MailerLite or Mailchimp): import the list, send the launch email, and set a welcome email for each new subscriber.

## The opening film

The first screen is a short film, 11 to 12 seconds and silent: the book floats, a hand takes it and opens it, and its first words write themselves on the page. Once the key sentence is written, the title and the buttons come in around the book: above and below it on a phone held upright, beside it on a computer. Scrolling, or reaching a button with the keyboard, brings them in at once.

- While it plays, only a thin burning line (how far along it is) and "Skip" sit on it. "Skip" jumps to the open book. At the end the film holds on the open book, with "Watch again".
- Phones held upright get the tall film; computers and phones held sideways get the wide one (it switches if the phone is turned). On the Arabic page the film is mirrored, so the book opens the Arabic way, with the Arabic cover, spine and pages.
- With "reduce motion" on, or when a phone saving power will not start a film by itself, the page opens on the open book with its words, and a button plays the film.
- Off screen, the film pauses, and it carries on when you come back up. While it covers the opening, the smoke behind it is not drawn.
- Until `script.js` has put the film in place, the title waits unseen (at most 4 seconds: the `film-wait` line at the top of each page). The film's first picture is fetched early (the `preload` lines in each page's head), so the screen is never empty.
- The films and their first and last pictures are in `assets/` (see "Files"). Each page names its own in `data-film` on `#film` (`assets/opening-{shape}-en`, where `{shape}` becomes `wide` or `tall`). To change when the title comes in, change `ARRIVE` in `script.js` (seconds before the end).
- When the page was sent with someone's name, a greeting sits above the title (see "Know someone who smokes?").

## The "Follow the smoke" video

The man from the cover smokes, the camera follows the smoke into his lungs (a dark tar cave where the Master waits), a ball of light becomes a book, and the cave turns into a sunny forest. It ends on the real cover with "Order the book now. Change your life forever." and a short voice line.

- The story part (15 seconds, no words) was made with Higgsfield (Seedance 2.5), from the cover's characters.
- The end card, the voice line (ElevenLabs, through Higgsfield) and the sound mix were added afterwards for each language. The music under the end card comes from the soundtrack of an earlier trailer, which has since been removed from the site.
- The files in `assets/` are smaller copies for the website. The full-quality versions for social media are kept outside this repository.

To add another video like this, copy the `journey` section in both pages, give its `figure` a new `id`, and change `data-src` and `data-poster`. Any `.player` with a `data-src` works without changes to `script.js`. A link with `data-play-video="<that id>"` scrolls to it and plays it (no link uses this at the moment).

## "Can you break the chain?"

Right after the book, a dark band holds the author's own words. At the top, the question "Can you break the chain?" in rusty bronze, and under it the answer "Yes, you can!" glowing like sparks (Arabic: «هل تستطيع كسر السلسلة؟» / «نعم، تستطيع!»). Then four sentences, which come in one after another as you scroll, like the rest of the site's text: "I smoked for 13 years…", "Read it at your own pace…", "I won't make you a promise…" and "That's why I wrote this book… — The author". To change the words, edit section `chainScene` in both pages.

Until 4 December 2026 a film of a real chain cracking and snapping played here as you scrolled. It was taken out because it was heavy on phones and did not catch the eye; something new may take its place later.

## "Read the first page" and "About the author"

- **Read the first page** shows the opening of the book's introduction, set like a printed page (the Arabic page uses the Amiri book font). It ends with the start of the next paragraph fading out, "Want the rest?" and a red "Reserve your copy" button that opens the reserve pop-up. If the opening of the book changes, update the text in both pages (section `first-page`).
- **About the author** is told in the author's own words, from chapter 1. On purpose, it shows no name (the heading is just "About the author") and gives no year for the last cigarette. It also shows no count of years smoke-free.

## "Know someone who smokes?"

The section after the channels card (just before the FAQ) has two buttons. **Send on WhatsApp** opens WhatsApp with a short ready-made message and the page's address. **Share the link** opens the phone's share menu; on a computer without one it copies the link.

- The message is in the section's `data-share-text` (one per language). The page address is added by `script.js` from the address the visitor is on, so it keeps working if the site moves to its own web address.
- **A personal invitation.** Above the buttons, a box asks for the first name of the person it is for (optional). The message and the link then carry the name (`#for=Ahmed`), and a line under the box shows what they will see. Whoever opens that link is greeted at the top of the page: "Ahmed, someone who cares about you sent you this." (Arabic: «أحمد، شخصٌ يهتمّ بك أرسل لك هذا.»). Only letters are kept (at most 30), the name is shown as plain text, and it is taken out of the address at once, so it is not passed on and never reaches the stats. The words are in the page: the greeting in `data-text` on `#invite`, the line under the box in `data-hint` on `#nameBox`.
- The `href` written in the HTML is only a fallback for browsers without JavaScript.

## WhatsApp and Telegram channels

The "Join the community" card (right after "About the author", before "Know someone who smokes?") and the footer lead to the book's channels, one pair for each language: a WhatsApp button and a Telegram button side by side (one above the other on phones). Each link appears twice in its page (the card and the footer):

| Page | WhatsApp channel | Telegram channel |
| --- | --- | --- |
| English (`index.html`) | `https://whatsapp.com/channel/0029VbEE9674inorXGwgAH1q` | `https://t.me/breathagain1eng` |
| Arabic (`ar.html`) | `https://whatsapp.com/channel/0029VbEbTcRISTkFl4dkKV1n` | `https://t.me/breathagain1ar` |

To change a link, replace it in both places in that page.

## Smooth scrolling and animation

The site is built to scroll smoothly on phones. Keep it that way when changing it:

- Three things follow the reader (`script.js`, "MOTION THAT FOLLOWS THE READER"; live since 5 December 2026). In "Can you break the chain?", the sentence in the middle of the screen is bright and the others wait dimmed. On phones and tablets the recovery timeline's line grows with the scroll, and each step lights up when the line reaches it; the last one turns red only then. In the calculator, the totals run to their new value instead of jumping. None of this runs for visitors who asked their device for less motion.
- Animate only `opacity` and `transform` while the page scrolls. A `filter: blur()` that changes on every scroll step, or a `backdrop-filter`, makes scrolling stutter, especially on iPhones.
- The words "Your journey starts now. Are you ready?" come in by themselves once the message is on screen (CSS transitions in `styles.css`, started by `script.js`); scrolling only decides when, not how fast. Each word keeps its own layer (`will-change`), so the big text is not redrawn the moment the words finish, which used to make it stutter, and the message holds only briefly (`.ready` is 125vh tall).
- The smoke and gold-dust canvases are rebuilt only when the window really changes size, not each time a phone or iPad slides its toolbars in or out while scrolling.
- The smoke and the gold dust hold still while the page is being scrolled and start again a moment after it stops (`scrollingUntil` in `script.js`); otherwise they are drawn 30 times a second, which looks the same for slow smoke at half the work. The smoke thinning out as you scroll is done by fading the two canvases (`opacity`), not by redrawing them. The gold dust is drawn at one pixel per screen point (soft glitter looks the same). On a slowed-down phone test this took the opening from about 47 to 60 frames a second while scrolling.
- Never animate a `filter` (such as `drop-shadow`) on something that keeps moving: the browser repaints it every frame. The burn hole's breathing glow is a soft halo that fades in and out (`opacity`) instead.
- The blurred glow of the burnt corner is its own layer, so its flicker never redraws the blur; the crawling embers and sparks are on a small layer of their own too.
- The smoke can be touched: it parts and swirls around a finger or the mouse, then closes again over two seconds (where the smoke shows: as the opening film scrolls away, and behind "Your journey starts now"). The touch only sets where and how strongly (`site.touch` in `script.js`); the smoke's own drawing does the swirl, so it costs nothing extra.
- The other effects play once, when their part of the page comes on screen (`script.js` adds `.in`; the CSS is in the "MOTION" part of `styles.css`):
  - the line under the top bar burns down like a cigarette as you read, and goes out at the end;
  - the recovery timeline draws itself, step by step;
  - the words come in gently, one part after another: in each section heading the small label, then the heading, then the line under it; in each story card its number, who it is, the title and the story (each part rises a little and fades in);
  - once on screen, the four story cards and the WhatsApp and Telegram buttons in "Join the community" float gently up and down, each at its own pace (`floaty` in `styles.css`; it uses the separate `translate` property, so it adds to the other movements instead of replacing them);
  - the numbers in the stories and the calculator's totals count up;
  - the calculator's slider has a big round red handle, and a red ring pulses out from it until the visitor first moves it;
  - questions and FAQ items come in one after another;
  - a gold brush stroke sweeps under the red words of each heading;
  - the last page ("Ready to break the chain?" and the sign-up form) is a banner: a picture of a broken cigarette beside an open book with a red ribbon (`assets/last-page-*.webp`, 960/1280/1672 wide) runs across the full width, its top fading into the page, with the heading and the form on the empty paper in its middle. On tablets and phones (900px and narrower) the picture is a strip with the heading on it, and the rest follows below it.
  - a hand-drawn red arrow points at the video ("20 seconds that could change your life"): it fades in, nudges gently toward the video, and fades away when the video plays. It sits beside the video on wider screens and above it on phones.
  - right after "Are you ready?", the book that opens (`#topBook`, the same as the one above the footer, described below), with a "Be the first to read it" button beside it on computers and under it on phones;
  - the last cigarette snaps, once per visit: a realistic, unbranded cigarette drawn on a canvas (`createCigarette` in `script.js`, section 10) waits whole while "A cigarette feels good for a moment." comes in. About half a second after the cigarette and the room for both sentences are fully on screen, it flexes, snaps in one quick motion with the paper tearing and the tobacco showing, the lit half settles a little way off and three crumbs drop into the gap; then "Quitting feels good for a lifetime." comes in (Arabic: «السيجارة تريحك لحظة.» / «وتركها يريحك العمر كله.»). It takes about two seconds and then stays broken. Scrolled away before it bends, it waits for the next time. The drawing is made in the browser's idle moments while the section is still a screen or so away, and each frame then only moves a few ready-made pictures; once it rests, those are freed. On the Arabic page it lies the other way (filter on the right). To change the timing, edit `T` in `createCigarette`.
  - a small arrow bobs gently under the opening title, a few seconds after it comes in, and fades away as soon as you scroll (tapping it scrolls down);
  - FAQ answers slide open and fade in, instead of popping open;
  - on computers, the story cards and the author's numbers lift a little under the mouse, and the questions turn red;
  - every button presses in slightly when tapped or clicked.
- Nothing is moved from `script.js` while the page scrolls if CSS can do it: on iPhones the page scrolls on its own, ahead of the scripts, so anything a script moves trails behind and jumps. The opening title therefore only fades as you scroll; it no longer slides.
- The paper texture is a small picture (`assets/paper-grain.webp`), not a texture drawn by the browser (an SVG filter): Safari redrew that filter over and over while scrolling, which made the page jump on iPhones.
- People who turn on "reduce motion" on their phone or computer see everything in place, without the movement.

## Screen sizes

The page is checked on small phones (320px wide), ordinary phones, phones held sideways, tablets and computers, in both languages.

- **Phones held sideways** (screens 520px tall or less, in `styles.css` and `ar.css` under "SHORT SCREENS"): the opening is smaller so its buttons stay on the first screen, and the closing book sits beside its text instead of shrinking under it.
- **Tablets** (900px and narrower): the recovery timeline runs as a vertical list (five columns were too tight), and the author's two numbers sit side by side.
- **Small phones** (400px and narrower): smaller small labels and buttons, so nothing runs off the screen; a long button label wraps; a long amount in the calculator moves to its own line instead of breaking in the middle of the number.

## Cost calculator

Visitors set how many cigarettes they smoke a day, the price of a pack and how many are in a pack; the totals per month, per year and over ten years follow at once. The price boxes understand Arabic digits (٠١٢٣) and Persian digits (۰۱۲۳), and a comma or "٫" as the decimal mark (so 1,5 and ١٫٥ both mean 1.5). The starting price is a rough typical price for the visitor's country, guessed from their browser's language.

## Your recovery, with real dates

Each step of the recovery timeline shows its date, counted from the minute the page is open ("Today, 10:43 AM", "Tonight, 10:23 PM", "18 December to 26 February", "4 December 2036"), and the money kept by then, worked out from the calculator (it follows any change made there; the first step, 20 minutes, has no amount). A line above the timeline says "If you stopped right now, at 10:23 AM:". While the timeline is on screen, the times move on by themselves. The words are in the timeline's `data-now` to `data-saved` in each page, and when each step comes in its `data-after` (`20m`, `12h`, `2w-12w`, `1y`, `10y`).

## The book that opens

The book that opens appears twice: right after "Are you ready?" (`#topBook`) and at the very end of each page, just above the footer (`#giftBook`), with the new cover (`assets/book-en.webp`, `assets/book-ar.webp`). As it scrolls into view it rises, comes closer and its cover starts to lift, as if it wants to open; on phones, once it has arrived, the cover lifts and falls every few seconds to invite a tap. Under the mouse it lifts, turns toward you and a glint crosses the cover. A tap or click slides it to the middle and turns the cover and three pages one after another, then the message on the last page writes itself in with a few sparks of gold: "The last cigarette isn't the one you put out… it's the one you realize you no longer need." (Arabic: «السيجارة الأخيرة ليست التي تُطفئها… بل التي تدرك أنك لم تعد تحتاجها.»). Another tap closes it. The Arabic book opens the Arabic way, with its spine on the right. Each opening is counted in the visitor stats as `book-open-top` or `book-open`. Styles: `styles.css` and `ar.css`, "THE BOOK THAT OPENS"; the movement: `script.js`, part 14.

## Sound

The site makes no sound of its own. The sound switch in the bottom corner, the lighter's flick and the snap of the last cigarette were removed on 5 December 2026. (The "Follow the smoke" video still has its own soundtrack, which plays only when a visitor starts the video.)

## Reserve your copy (pop-up)

A pop-up with the **50% off** offer drops down from the top of the screen, bounces gently into place, and glows gold, with a sweep of light crossing it now and then and the cover floating on a warm halo. It closes by sliding back up (the x, "Not now", a tap outside it, or Esc).

- **By itself:** once per visitor, when they reach **the middle of the page**, so they first get to enjoy the site and its animations. Never in the first 10 seconds, while a video plays, or while someone is typing. The browser remembers it, so it does not come back by itself, and anyone who has signed up never gets it by itself.
- **From a button:** the opening screen no longer has buttons. Every other "Reserve your copy" or "Be the first to read it" button (the top bar, beside the book at the top, after "Read the first page") opens the pop-up instead of jumping to the end of the page. The sign-up section at the end of the page stays as it is.

Sign-ups from the pop-up go to the same Formspree form as the main sign-up, marked `offer: 50% off (reserve pop-up)`. Everyone gets the same 50% code, so one automatic reply covers both forms. In the visitor stats it counts as `reserve-popup-shown` (by itself), `reserve-popup-button` (from a button) and `reserve-popup-signup`. Its styles are in `styles.css`, "RESERVE YOUR COPY"; it is still called `exitOffer` in the code.

To change the discount or the price, search both pages for `50%`, `$29.9` and `$14.95` (the last question in "Before you start", the sign-up section and the pop-up), and change `offer` in `script.js`.

## Trust and ease (added 13 December 2026)

Five small additions, in both languages, made by `script.js` (part 16) with styles in `styles.css` ("TRUST AND EASE"):

- **Money-back guarantee:** a green "14-day money-back guarantee" badge under every Buy button (the main one, the one after the stories and the pop-up). It links to the refund policy, which promises exactly that. If the policy changes, change the badge's words in `script.js`.
- **What you get:** a short list under the main Buy button: the full PDF in ten chapters, reads on any device, in your inbox minutes after paying, one payment with no subscription.
- **Send your review:** after the four stories, a card asks readers who finished the book to write in. The button opens an email to support@breathagain.health. Nothing is shown on the site until real reviews come in, and only with the reader's permission.
- **Quick menu:** a round menu button in the top bar, beside "Get your copy", jumps to Inside the book, Read the first page, the calculator, Real stories, Questions and Get the book.
- **The other language:** a visitor whose phone is set to Arabic gets a small note on the English page offering the Arabic one (and a phone not in Arabic gets the English offer on the Arabic page). It appears once per visit, after scrolling past the opening, and fades after 12 seconds.

Both pages also give Google the book's price ($14.95, in stock) and the "Before you start" questions (`application/ld+json` in the `<head>`). If the price or the questions change, change them there too.

## Trying new ideas (preview)

New ideas can be tried on the real site, on a real phone, before visitors see them. They appear only when the address ends in `?preview`:

- English: <https://breathagain.health/?preview>
- Arabic: <https://breathagain.health/ar.html?preview>

For those addresses only, `script.js` also loads `preview.js` and `preview.css`; every other visitor gets the site exactly as it is. A badge in the bottom corner lists the ideas, with a link to each one, and "Leave the preview". Switching language keeps the preview on.

Nothing is being tried right now, so the badge just says "No new ideas right now".

The last round went live for everyone on 5 December 2026: the letter that lights up as you read, the recovery timeline that fills as you scroll, and the calculator totals that roll (see "Smooth scrolling and animation"). The round before went live on 4 December 2026: the opening film, the personal invitation, the recovery timeline with real dates, the smoke you can touch, and sound (each is described above; sound was removed on 5 December). Three ideas were dropped: "Meet the Master" (his whispers and a card naming him), "Days a year" in the calculator, and the picture for a WhatsApp status.

To try a new idea, add it to `IDEAS` in `preview.js` (where the badge takes you, and its name in both languages), with its code after the badge and its styles in `preview.css`. To switch it on for everyone, move it into `script.js`, `styles.css` (and `ar.css`) and the pages; to drop it, delete it from `preview.js` and `preview.css`.

## Visitor stats

The site counts visits, countries and a few moments (video plays, WhatsApp and link shares, taps on the WhatsApp and Telegram channel links, sign-ups, clicks on "Reserve your copy" and the other buttons that lead to the sign-up, language switches) with [Umami Cloud](https://cloud.umami.is), which uses no cookies. The stats are on: open <https://cloud.umami.is> and choose the website to see them. Both pages share one Website ID, so English and Arabic visits show together (the page address tells them apart). The part of an address after `#` is never sent.

`stats.js`, loaded at the end of every page, brings the same stats to the articles, pricing and policy pages, and counts taps on the buy buttons (`buy-card`, `buy-apple-pay`, `buy-google-pay`), taps on links to the free introduction (`free-introduction-click`) and finished Paddle payments (`purchase-completed`).

`stats.js` also counts book sales for Google Ads (the "Book sale" conversion). Google's tag loads only for visitors who tapped one of the Google ads (`gclid`, `gbraid` or `wbraid` in the address, remembered for 90 days), with personalised ads off; on a finished payment `baAdSale` sends Google the amount and the order number. To stop it, delete the last block of `stats.js`.

The Website ID is set in `script.js`, in `STATS_WEBSITE_ID` at the top (it is not a secret; it is visible in the page). To use another Umami website, paste its ID between those quotes and in `stats.js`. Nothing else changes. To switch the stats off, leave the quotes empty and remove the `stats.js` line from the pages.

## Page not found

`404.html` is shown by GitHub Pages for any address on the site that does not exist ("This page went up in smoke."), in English and Arabic, with a button back to each page. Its links start with `/` because it can appear at any address.

## Search engines

Both pages tell Google about each other (`hreflang`), give the book's details in a form Google reads (`application/ld+json`), and point to their own address (`canonical`). These addresses are written in full (`https://breathagain.health/...`) in `index.html`, `ar.html`, `sitemap.xml` and `robots.txt`. If the site ever moves to another address, replace that start of the address in those four files and in `CNAME`.

To get the site into Google faster, add it to [Google Search Console](https://search.google.com/search-console) as a "URL prefix" property with the site's address, verify it with the "HTML tag" method (the tag goes in the `<head>` of both pages), then submit `sitemap.xml` under **Sitemaps**.

## Own web address

The site uses its own address, `breathagain.health` (bought from Namecheap), and is still hosted free on GitHub Pages. How it is connected:

1. **Namecheap → Domain List → Manage → Advanced DNS.** Four `A` records for the bare address (`@`) point to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`, and the `CNAME` record for `www` points to `mazin88.github.io`. Namecheap's own parking `CNAME` (parkingpage.namecheap.com) and its "URL Redirect Record" are removed. The `TXT` record for email forwarding can stay.
2. **The `CNAME` file** in this repository holds the address, which tells GitHub Pages to serve the site there. (The same appears under the repository's **Settings → Pages → Custom domain**.)
3. **HTTPS:** once GitHub has checked the address (it can take up to a day), tick **Enforce HTTPS** under **Settings → Pages**, so every visit uses the padlock.
4. The site's own links (search engines, sharing) use the new address (see "Search engines"). Visits to the old `mazin88.github.io/Mazin` address forward to the new one by themselves.

## Before release

- Have a native Arabic speaker proofread `ar.html`.
- Replace the "Reserve your copy" buttons with the real sales links, and show the price.
- Switch on the automatic email that sends the 50% discount code (see above).
- Check the FAQ, the "Inside the book" questions and the four stories ("Four smokers. Four stories.") against the final book. The stories are plain text in both pages, in the `stories` section.
- Check "Read the first page" and "About the author" against the final book too (the English first page is a translation of the Arabic opening).
