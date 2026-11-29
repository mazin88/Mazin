# The Last Cigarette

Website for the book **The Last Cigarette** (Arabic: **السيجارة الأخيرة**), a book about breaking free from nicotine.

The site is in two languages. It is a plain static site (HTML, CSS and JavaScript), so there is nothing to install or build.

- **English:** `index.html`
- **Arabic (right to left):** `ar.html`

## Files

| File | What it is |
| --- | --- |
| `index.html` | English page |
| `ar.html` | Arabic page |
| `styles.css` | Colours, fonts and layout, shared by both pages |
| `ar.css` | Arabic font and right-to-left changes (loaded only on `ar.html`) |
| `script.js` | Smoke and gold-dust animation, scroll effects, video player, cost calculator, sign-up form. Works for both languages |
| `assets/cover-en.jpg`, `assets/cover-ar.jpg` | The book cover in each language. Replace these files when the final covers are ready |
| `assets/journey-en.mp4`, `assets/journey-ar.mp4` | "Follow the smoke": a vertical video of about 20 seconds, the first section after the opening (English on `index.html`, Arabic on `ar.html`). The hero's "Watch the video" button plays it |
| `assets/journey-poster.jpg` | Still image shown before "Follow the smoke" plays (the same for both languages) |
| `assets/share-en.jpg`, `assets/share-ar.jpg` | Picture shown when a page is shared on social media or in a chat app (`og:image`) |

## Putting the site online (GitHub Pages, free)

1. Open <https://github.com/mazin88/Mazin> and tap **Settings**. On a phone, use the browser's "Desktop site" option if you don't see it.
2. In the left menu, choose **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Set **Branch** to `claude/sharp-dijkstra-1gd1ph` (or `main` once it is merged there) and the folder to `/ (root)`. Tap **Save**.
5. Wait one or two minutes. The site will be at:
   - English: **https://mazin88.github.io/Mazin/**
   - Arabic: **https://mazin88.github.io/Mazin/ar.html**

To view the site without hosting, download the repository as a ZIP, unzip it and open `index.html` in a browser. Clicking `index.html` inside GitHub only shows the code.

## Email sign-up and the 29% discount

The sign-up form at the bottom of both pages is connected to Formspree (form `mbgozngw`) through the `@formspree/ajax` library, loaded in each page. Each sign-up also records the page language (`en` or `ar`).

The page tells people to check their inbox for a 29% discount code. The email that sends it is set up outside this site, in one of these:

- **Formspree:** turn on the form's automatic reply and paste in the discount email.
- **An email service** (MailerLite or Mailchimp): create a welcome email that goes to each new subscriber.

## The "Follow the smoke" video

The man from the cover smokes, the camera follows the smoke into his lungs (a dark tar cave where the Master waits), a ball of light becomes a book, and the cave turns into a sunny forest. It ends on the real cover with "Order the book now. Change your life forever." and a short voice line.

- The story part (15 seconds, no words) was made with Higgsfield (Seedance 2.5), from the cover's characters.
- The end card, the voice line (ElevenLabs, through Higgsfield) and the sound mix were added afterwards for each language. The music under the end card comes from the soundtrack of an earlier trailer, which has since been removed from the site.
- The files in `assets/` are smaller copies for the website. The full-quality versions for social media are kept outside this repository.

To add another video like this, copy the `journey` section in both pages, give its `figure` a new `id`, and change `data-src` and `poster`. Any `.player` with a `data-src` works without changes to `script.js`. A link with `data-play-video="<that id>"` scrolls to it and plays it.

## Smooth scrolling

The opening is built to scroll smoothly on phones. Keep it that way when changing it:

- Animate only `opacity` and `transform` while the page scrolls. A `filter: blur()` that changes on every scroll step, or a `backdrop-filter`, makes scrolling stutter, especially on iPhones.
- The words "Your journey starts now. Are you ready?" come in by themselves once the message is on screen (CSS transitions in `styles.css`, started by `script.js`); scrolling only decides when, not how fast.
- The blurred glow of the burnt corner is its own layer, so its flicker never redraws the blur.

## Before release

- Have a native Arabic speaker proofread `ar.html`.
- Replace the "Get the book" buttons with the real sales links.
- Switch on the automatic email that sends the 29% discount code (see above).
- Check the FAQ, the "Inside the book" questions and the four stories ("Four smokers. Four stories.") against the final book. The stories are plain text in both pages, in the `stories` section.
