# The Last Cigarette

Website for the book **The Last Cigarette** (Arabic: **السيجارة الأخيرة**), a book about breaking free from nicotine.

The site is in two languages. It is a plain static site (HTML, CSS and JavaScript), so there is nothing to install or build.

- **English:** `index.html`
- **Arabic (right to left):** `ar.html`

Each page links to the other from a small button in the top corner of the opening screen (top right in English, top left in Arabic) and from the footer. Switching language keeps your place: the other page opens at the part you were reading (both pages use the same section names, such as `#cost` or `#faq`).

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
| `preview.js`, `preview.css` | New ideas being tried out. They load only for addresses ending in `?preview` (see "Trying new ideas" below) |
| `assets/master.webp` | The Master (the crowned brain), cut from the cover, for the "Meet the Master" idea (preview only for now) |
| `assets/opening-wide-en.mp4`, `assets/opening-tall-en.mp4`, `assets/opening-wide-ar.mp4`, `assets/opening-tall-ar.mp4` | The opening film (preview only for now): a hand takes the book, opens it, and its first words write themselves on the page. "wide" is for computers and phones held sideways, "tall" for phones held upright. The Arabic films are mirrored, so the book opens the Arabic way, with the Arabic cover and spine, and the Arabic title page and introduction inside. 11 to 12 seconds and about 1.3 MB each, no sound |
| `assets/opening-…-start.webp`, `assets/opening-…-end.webp` | The first and last picture of each opening film. The first is shown while the film loads; the last (the open book with its words) when the film is skipped, when "reduce motion" is on, or when the phone will not start a film by itself |
| `assets/journey-en.mp4`, `assets/journey-ar.mp4` | "Follow the smoke": a vertical video of about 20 seconds, right after "Can you break the chain?" (English on `index.html`, Arabic on `ar.html`) |
| `assets/journey-poster.webp` | Still image shown before "Follow the smoke" plays (the same for both languages). It loads only when the video comes near the screen; `journey-poster.jpg` is its full-size original |
| `assets/chain/f00.webp` … `f87.webp`, `assets/chain/broken.webp` | "Can you break the chain?": the 88 frames of the chain cracking and snapping, and the still picture of the broken chain (see "Can you break the chain?" below) |
| `assets/share-en.jpg`, `assets/share-ar.jpg` | Picture shown when a page is shared on social media or in a chat app (`og:image`) |
| `assets/fonts/` | The site's fonts (Montserrat, Lora, Cairo, Amiri), kept here instead of loading them from Google Fonts. Each is split by alphabet, so a visitor downloads only the parts a page uses. Their licence (SIL Open Font License) is in `assets/fonts/LICENSE-OFL.txt` |
| `assets/paper-grain.webp` | The faint paper texture behind the whole site: a small square (128 px) that repeats |
| `assets/formspree-ajax-1.1.5.js` | A copy of Formspree's sign-up library (`@formspree/ajax` 1.1.5, MIT licence), so the forms do not depend on another server |
| `favicon.ico`, `assets/favicon.svg`, `assets/apple-touch-icon.png`, `assets/icon-192.png`, `assets/icon-512.png`, `site.webmanifest` | The site's icon in the browser tab, on an iPhone home screen and on Android |
| `404.html` | The "page not found" page (in both languages) that GitHub Pages shows for a wrong address |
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

## Email sign-up and the 29% discount

The sign-up form at the bottom of both pages is connected to Formspree (form `mbgozngw`) through the `@formspree/ajax` library (a copy is kept in `assets/`, see above). Each sign-up also records the page language (`en` or `ar`).

The book is not out yet, so the page tells people they are on the list and will get a 29% discount code by email on launch day. Until then, any automatic reply should say only that ("You're on the list. Your code is coming on launch day"), not send a code. On launch day, the code goes out in one of these:

- **Formspree:** export the sign-ups (Formspree → the form → Submissions → Export) and email the code to everyone on the list; then change the form's automatic reply to send the code to new sign-ups.
- **An email service** (MailerLite or Mailchimp): import the list, send the launch email, and set a welcome email for each new subscriber.

## The "Follow the smoke" video

The man from the cover smokes, the camera follows the smoke into his lungs (a dark tar cave where the Master waits), a ball of light becomes a book, and the cave turns into a sunny forest. It ends on the real cover with "Order the book now. Change your life forever." and a short voice line.

- The story part (15 seconds, no words) was made with Higgsfield (Seedance 2.5), from the cover's characters.
- The end card, the voice line (ElevenLabs, through Higgsfield) and the sound mix were added afterwards for each language. The music under the end card comes from the soundtrack of an earlier trailer, which has since been removed from the site.
- The files in `assets/` are smaller copies for the website. The full-quality versions for social media are kept outside this repository.

To add another video like this, copy the `journey` section in both pages, give its `figure` a new `id`, and change `data-src` and `data-poster`. Any `.player` with a `data-src` works without changes to `script.js`. A link with `data-play-video="<that id>"` scrolls to it and plays it (no link uses this at the moment).

## "Can you break the chain?"

Right after the book closes, the section asks "Can you break the chain?" (Arabic: «هل تستطيع كسر السلسلة؟»), and the visitor breaks it by scrolling:

1. The top of the section holds still for nearly four screens of scrolling. Cracks spread slowly through a real rusty bronze chain while the first two sentences come and go ("I smoked for 13 years. I know that trap from the inside." and "Read it at your own pace…").
2. A link snaps, and the picture freezes on that moment, with the sparks in the air, for a little while. There is no flash and the section stays dark. At the same moment the question above it splits apart like the chain, and the answer takes its place: "Yes, you can!" (Arabic: «نعم، تستطيع!»).
3. Then the page simply scrolls on: the broken chain moves up and away, and the last two sentences come up one at a time, each with room of its own ("I won't make you a promise. But I'm sure of one thing…" and "That's why I wrote this book… — Mazin"). They fade in like the rest of the site's text.

How it is made:

- **The chain** is a short clip made with Higgsfield (Seedance 2.5) from a still picture of the chain, cut into 88 frames: `assets/chain/f00.webp` to `f87.webp`, every frame of the clip from the start to the moment the sparks fly, about 1.6 MB together. They load, and are decoded ahead of time, only when a visitor gets near the section. `script.js` (`drawChain`) draws the frame that matches the scroll position on a canvas. Frame 84 is the last one before the link breaks (`CRACKED`), and the picture freezes on frame 87 (`LAST`).
- **Why it moves like a video:** the chain glides after the scroll (`chainTick` in `script.js`, about a seventh of a second behind it), so the steps of a mouse wheel become smooth motion, and between two frames the next one is blended in. The break itself (frames 84 to 87) is a clean cut. Measured with a mouse wheel on a computer, the chain now moves at most one frame per screen refresh, where before it jumped up to six frames at once.
- **The question and the answer** are the section's heading (`.chain-kicker`), in capitals, 40px on computers and about 21px on phones. The question is in the chain's rusty bronze (a metal gradient on `.chain-half`), and an ember glow (`.chain-heat`) builds behind it as the cracks grow. When the link snaps, its two halves (`.chain-half`) move apart and fade, and "Yes, you can!" (`.chain-yes`) comes in their place in the hot orange-gold of the sparks (`drawChain` in `script.js`; opacity and transform only). Without motion, the answer shows under the question. To change the words, edit the `chain-half` and `chain-yes` texts in both pages.
- **The speed** comes from the height of the part that holds still: `.chain-live .chain-track` in `styles.css` is `470vh` tall, so it holds still for 370vh of scrolling (its height minus one screen). A bigger number makes it slower, a smaller one faster; the timings below are parts of that scroll, so they stretch with it.
- **The sentences** are in both pages (section `chainScene`). The first two are in `.chain-pin`; when each comes in and goes is set in `lineTimes` in `script.js`, as parts of that scroll (0 = start, 1 = end). The last two are in `.chain-after`, as ordinary text after it.
- **"Reduce motion" (or no JavaScript):** visitors see a still picture of the broken chain (`assets/chain/broken.webp`) with the four sentences one under the other.

## "Read the first page" and "About the author"

- **Read the first page** shows the opening of the book's introduction, set like a printed page (the Arabic page uses the Amiri book font). It ends with the start of the next paragraph fading out, "Want the rest?" and a red "Reserve your copy" button that leads to the sign-up. The opening screen has two buttons: the red "Reserve your copy" (with "29% off at launch" under it) and "Read the first page", which leads here. If the opening of the book changes, update the text in both pages (section `first-page`).
- **About the author** is told in the author's own words, from chapter 1. On purpose, it shows no name (the heading is just "About the author") and gives no year for the last cigarette. It also shows no count of years smoke-free.

## "Know someone who smokes?"

The section after the channels card (just before the FAQ) has two buttons. **Send on WhatsApp** opens WhatsApp with a short ready-made message and the page's address. **Share the link** opens the phone's share menu; on a computer without one it copies the link.

- The message is in the section's `data-share-text` (one per language). The page address is added by `script.js` from the address the visitor is on, so it keeps working if the site moves to its own web address.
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

- Animate only `opacity` and `transform` while the page scrolls. A `filter: blur()` that changes on every scroll step, or a `backdrop-filter`, makes scrolling stutter, especially on iPhones.
- The words "Your journey starts now. Are you ready?" come in by themselves once the message is on screen (CSS transitions in `styles.css`, started by `script.js`); scrolling only decides when, not how fast. Each word keeps its own layer (`will-change`), so the big text is not redrawn the moment the words finish, which used to make it stutter, and the message holds only briefly (`.ready` is 125vh tall).
- The smoke and gold-dust canvases are rebuilt only when the window really changes size, not each time a phone or iPad slides its toolbars in or out while scrolling.
- The smoke and the gold dust hold still while the page is being scrolled and start again a moment after it stops (`scrollingUntil` in `script.js`); otherwise they are drawn 30 times a second, which looks the same for slow smoke at half the work. The smoke thinning out as you scroll is done by fading the two canvases (`opacity`), not by redrawing them. The gold dust is drawn at one pixel per screen point (soft glitter looks the same). On a slowed-down phone test this took the opening from about 47 to 60 frames a second while scrolling.
- Never animate a `filter` (such as `drop-shadow`) on something that keeps moving: the browser repaints it every frame. The burn hole's breathing glow is a soft halo that fades in and out (`opacity`) instead.
- The blurred glow of the burnt corner is its own layer, so its flicker never redraws the blur; the crawling embers and sparks are on a small layer of their own too.
- The other effects play once, when their part of the page comes on screen (`script.js` adds `.in`; the CSS is in the "MOTION" part of `styles.css`):
  - the line under the top bar burns down like a cigarette as you read, and goes out at the end;
  - the recovery timeline draws itself, step by step;
  - the numbers in the stories and the calculator's totals count up;
  - the calculator's slider has a big round red handle, and a red ring pulses out from it until the visitor first moves it;
  - questions and FAQ items come in one after another;
  - a gold brush stroke sweeps under the red words of each heading;
  - the last page ("Ready to break the chain?" and the sign-up form) is a banner: a picture of a broken cigarette beside an open book with a red ribbon (`assets/last-page-*.webp`, 960/1280/1672 wide) runs across the full width, its top fading into the page, with the heading and the form on the empty paper in its middle. On tablets and phones (900px and narrower) the picture is a strip with the heading on it, and the rest follows below it.
  - a hand-drawn red arrow points at the video ("20 seconds that could change your life"): it fades in, nudges gently toward the video, and fades away when the video plays. It sits beside the video on wider screens and above it on phones.
  - right after "Are you ready?", an open book closes as you scroll and ends on its front cover, with a "Be the first to read it" button. The section holds still while it closes (`drawBook` in `script.js`). The inside of the cover is a red endpaper and the page under it is a title page; the Arabic book opens the other way, like a real Arabic book;
  - just after the book, a real chain cracks and snaps as you scroll, and the picture freezes on the sparks (see "Can you break the chain?" above; `drawChain` in `script.js`);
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

- **Phones held sideways** (screens 520px tall or less, in `styles.css` and `ar.css` under "SHORT SCREENS"): the opening is smaller so its buttons stay on the first screen, and the closing book and the chain sit beside their text instead of shrinking under it.
- **Tablets** (900px and narrower): the recovery timeline runs as a vertical list (five columns were too tight), and the author's two numbers sit side by side.
- **Small phones** (400px and narrower): smaller small labels and buttons, so nothing runs off the screen; a long button label wraps; a long amount in the calculator moves to its own line instead of breaking in the middle of the number.

## Cost calculator

Visitors set how many cigarettes they smoke a day, the price of a pack and how many are in a pack; the totals per month, per year and over ten years follow at once. The price boxes understand Arabic digits (٠١٢٣) and Persian digits (۰۱۲۳), and a comma or "٫" as the decimal mark (so 1,5 and ١٫٥ both mean 1.5). The starting price is a rough typical price for the visitor's country, guessed from their browser's language.

## Exit offer (pop-up)

A pop-up offers **50% off** to visitors who seem about to leave without signing up:

- **On a computer**, it appears when the mouse leaves the window through the top (towards the tabs or the close button).
- **On a phone or iPad**, it appears on a fast scroll back up after the visitor has read at least a third of the page.
- It never appears in the first 12 seconds, while a video plays, or while someone is typing, and it appears **only once per visitor** (the browser remembers it). Anyone who has already signed up never sees it.
- A tap on a link that jumps to another part of the page (such as "Get 29% off") is not counted as leaving.

Sign-ups from the pop-up go to the same Formspree form as the 29% sign-up, marked `offer: 50% off (exit pop-up)`. Formspree's automatic reply sends the same email to everyone, so either send these people the 50% code yourself, or create a second Formspree form with its own automatic reply and put its ID in `script.js` (`formId` in the `#exitForm` part).

To change the discount (for example to 70%), change the number in the pop-up's text in both pages (the heading, the line under it, the button and the thank-you message) and in `offer` in `script.js`.

## Trying new ideas (preview)

New ideas can be tried on the real site, on a real phone, before visitors see them. They appear only when the address ends in `?preview`:

- English: <https://breathagain.health/?preview>
- Arabic: <https://breathagain.health/ar.html?preview>

For those addresses only, `script.js` also loads `preview.js` and `preview.css`; every other visitor gets the site exactly as it is. A badge in the bottom corner lists the ideas, with a link to each one, and "Leave the preview". Switching language keeps the preview on.

The ideas being tried now:

1. **A personal invitation.** In "Know someone who smokes?", a box for the first name of the person you are sending it to. The link then carries the name (`#for=Ahmed`), and whoever opens it is greeted at the top: "Ahmed, someone who cares about you sent you this." Only letters are kept (at most 30), the name is shown as plain text, and it is taken out of the address at once, so it is not passed on and the stats never see it.
2. **Your recovery, with real dates.** The timeline counts from the minute the page is open ("Tonight, 10:11 PM", "3 December 2036") and shows the money kept by each date, from the calculator.
3. **Smoke you can touch.** The smoke at the opening parts and swirls around a finger or the mouse, then closes again over two seconds. (The swirl itself is drawn by the smoke in `script.js`; without a touch it looks exactly as before.)
4. **Meet the Master.** Three of his whispers ("You deserve a break.", "Coffee won't taste right without it.", "One can't hurt.") appear between the sections as you scroll and burn away; then, before "What is the Master costing you?", a card names him.
5. **Days a year** with a cigarette in your hand, under the calculator (about 5 minutes a cigarette: 20 a day is 25 days a year).
6. **Sound**, off until the switch in the corner is turned on: a soft crackle at the opening, a snap when the cigarette breaks, a clink when the chain snaps. The sounds are made in the browser (no sound files). On an iPhone they are silent while the phone is on silent.
7. **A picture for a WhatsApp status.** Made on the phone (1080 x 1920, about 300 KB) from the two sentences of the snap, the cover and the site's address; the phone's share menu sends it (WhatsApp, then "My status"). On a computer it downloads.
8. **The opening film.** The first screen becomes a short film, 11 to 12 seconds and silent: the book floats, a hand takes it and opens it, and its first words write themselves on the page. Once the key sentence is written, the title and the buttons come in around the book (at once if the visitor scrolls). While it plays, only a thin burning line (how far along it is) and "Skip" sit on it, and the preview badge stays out of the way. At the end it holds on the open book, with "Watch again". Phones held upright get the tall film, computers the wide one (it switches if the phone is turned). On the Arabic page the film is mirrored, so the book opens the Arabic way, with the Arabic cover, spine and pages. With "reduce motion" on, or when a phone saving power will not start a film by itself, the page opens on the open book with its words, and a button plays the film. Off screen, the film pauses.

To switch an idea on for everyone, its part of `preview.js` and `preview.css` moves into `script.js`, `styles.css` and the pages. To drop one, delete its part of `preview.js`.

## Visitor stats

The site counts visits, countries and a few moments (video plays, WhatsApp and link shares, taps on the WhatsApp and Telegram channel links, sign-ups, clicks on "Reserve your copy" and the other buttons that lead to the sign-up, language switches) with [Umami Cloud](https://cloud.umami.is), which uses no cookies. The stats are on: open <https://cloud.umami.is> and choose the website to see them. Both pages share one Website ID, so English and Arabic visits show together (the page address tells them apart). The part of an address after `#` is never sent.

The Website ID is set in `script.js`, in `STATS_WEBSITE_ID` at the top (it is not a secret; it is visible in the page). To use another Umami website, paste its ID between those quotes. Nothing else changes. To switch the stats off, leave the quotes empty.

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
- Switch on the automatic email that sends the 29% discount code (see above).
- Check the FAQ, the "Inside the book" questions and the four stories ("Four smokers. Four stories.") against the final book. The stories are plain text in both pages, in the `stories` section.
- Check "Read the first page" and "About the author" against the final book too (the English first page is a translation of the Arabic opening).
