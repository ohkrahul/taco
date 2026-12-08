# TACO Campaign: progress ledger

Source: `D:\ecco\TACO Campaign FINAL.pptx` (36 slides, 7 Dec 2026). Our campaign pitch to TACO (The Animal Care
Organization): Idea 1 "Jaanwar Kahika" and Idea 2 "Indies Got Talent" (TACO × Pedigree). Built on the TSBI Events
site's engine (deck.js, zoom.js, login, tracking), with the content made interactive instead of flat slides.

## Rulings

- **Three looks, one content source, T switches them:**
  - `/forest` (default): the deck's own forest, cream and ink.
  - `/street` (Street Indie): marigold, newsprint and stickers, a rubber-stamp chapter opener.
  - `/night` (Night Screening): black, grain, Bebas, projector beam.
  - Each slide keeps the deck's tone (`data-tone`), and the look paints it. `light` in each look's JS says which tones get the dark header.
- **Four showpieces** (user's pick, 7 Dec), all in `src/sections/slides.js`:
  - **Film** (`#film`): the 10 storyboard frames play as an animatic with the Hindi lines as subtitles, ending on the three supers. Thumbnails jump; Pause/Play; one click skips to the supers.
  - **Meet the jaanwars** (`#jaanwars`): Cat → Donkey → Monkey → Cow, one per click. Each script comes in line by line, then its supers. The tabs jump (`jump()` in deck.js).
  - **OOH** (`#ooh`): five boards show the insult; one click flips them all in turn to the billboard; any board flips on its own when clicked or tapped. Deck slides 16–21 merged into this one slide.
  - **Counters:** the meal tracker on `#drive` counts up and then keeps ticking. Entries = meals on `#drivers` counts to the deck's 10K+ target. Meme votes on `#memes` keep coming in; a heart adds yours; the leader gets the crown. The expected-outcome numbers on `#outcome` count up.
- **Demo numbers are labelled on screen** ("demo numbers", "demo voting"): the meal count (12,486), the meme votes and the sample certificate ("Meera", meal #12,487). They are not stored; votes reset on reload.
- **Slide 26's two reference pictures (SUNX, We.Dream) are other organisations' campaigns**, so they are not published. The microsite slide shows our own sample certificate with a stamp instead. Image 22 (a small TSBI mark) is unused.
- **Slide 35 (expected outcome) was one flat picture.** Only the logo and the dog are kept (cropped in extract-deck.py); the numbers are HTML and count up.
- **Copy we wrote** (not in the deck):
  - the cover chips
  - "Meet the jaanwars"
  - "The internet votes"
  - the board labels and English glosses on the Hindi and Gujarati boards
  - the tracker note
  - "At the 10K+ participants the campaign aims for"
  - the sample certificate
- **Copy fixes:**
  - "insaanono" → "insaanon"
  - "baith te" → "baithte"
  - "reh jaatien hai" → "reh jaate hain"
  - "Every helping hand count" → "counts"
  - The frame labels 7/8 repeated on deck slide 10 don't show on the site.
- **Kept as the deck has it (ask the user):**
  - The Cow's Super 1 repeats the Monkey's "Become as carefree as they are".
  - The Cow is credited "Rekha or Ila Arun".
  - "XX" engagement on the outcome slide.
- **Login is off (8 Dec, the client's call):** she didn't want a code, or the campaign line the login page shows, before the pitch ("thoda build up chahiye tha"). middleware.js now only sends /login to the deck; the logout button is gone. The deck, its celebrity photos and the news clips are open to anyone with the link. Viewer tracking needs a login, so no visits reach /admin. To lock again, restore middleware.js from 0d1c41b and put the logout button back.
- **No reveal before the pitch:** the tab title is just "TACO Campaign" (it is also the WhatsApp link preview) and the cover has no idea names.
- **Login and tracking (when on)** use the same Neon DB and SMTP as Thums Up/TSBI. Rows are `site = 'taco'`, the cookie is `taco_session`, and the site has its own `SESSION_SECRET`. The code email and the login page are in the Forest look.
- Assets come only through `scripts/extract-deck.py`, except the news clips on `#dogesh`, which come through `scripts/fetch-clips.py` (yt-dlp + ffmpeg). That script records each clip's source, cut and crop.
- **News clips (`#dogesh`, ours, 8 Dec):** four viral indie-dog videos from news uploads on YouTube (BBC News Hindi, NDTV, The Tribune, ABN Telugu). Each is cut to a 5–7 s silent loop, with the channel's graphics cropped off and its credit on screen. The captions are ours. The user asked for them and did not want to download them by hand.
- **Press cards (`#posts`, ours, 8 Dec):** three headlines on John Abraham speaking for street dogs, beside the pre-buzz phones: Republic World (June 2021, the Bezubaan shelter appeal), Outlook India (Aug 2025, his letter to the CJI), Free Press Journal (Aug 2025, thanking the court). The outlets' own headline words, set as our cards, each linking to its story. No screenshots.
- **Meme maker (`#memes`, ours, 8 Dec):** a fifth tile on the wall opens a `<dialog>`: pick one of five deck photos (insight-dog, memes 1–4 zoomed in from the bottom past their captions with `--z`), write a caption or pick one of ours, and it joins the vote as "yours". Nothing is stored; a reload clears it. The deck has four memes; the wall now has five columns.

## Log

- 7 Dec 2026: v1.
  - 20 slides in three looks, with phone scroll mode, the four showpieces, login and tracking code.
  - Reviewed on the dev server (port 5185) at 1440, 1920 and 390.
  - The lock was checked in Node: pages redirect to /login, media get a 401, `taco_session` passes.
  - Not yet built, deployed or pushed.
- 7 Dec 2026, after review:
  - **Learnings:** three indie photo prints on the right half. They are the deck's meme and Indies Got Talent photos, cropped below their captions with CSS `--ar` + `object-position: bottom`.
  - **Film:** the full voiceover script runs down the right side, one row per frame with a small frame image. The row on screen lights up; clicking a row jumps to its frame. It replaces the thumbnail strip.
  - **Summary:** the TACO × TSBI logos moved bottom-left, off the presenter bar.
- 7 Dec 2026, round 2:
  - **Cover:** a circular porthole of five photos that crossfade every 3.4 s; the paw trail walks up to it; the title takes the space the porthole leaves.
  - **Breakers:** each one fans three of its chapter's pictures (`.prints`, shared with Learnings):
    - Idea 1: two billboards and a film frame.
    - Pre-Buzz: the three post photos.
    - Idea 2: memes.
  - **Mechanism:** a picture on each step card. The tags on them are ours: #IndiesGotTalent, On the podcast, the ♥ count, Winner · 2-year supply.
  - **Summary:** a photo on each card.
  - **New slide `#quiz`** (ours, after `#certified`): "Which jaanwar are you?" Three questions plus your name fill in a certificate, which then gets stamped. Nothing is stored. The Cow's "gentle" is ours, because the deck reuses the Monkey's line.
  - **Smaller presenter bar** (the slide name is hidden). It now shows on the live site too; the engine had it on only on localhost or with `?present`.
  - **Paw prints follow the mouse.**
  - **Typing in a field is no longer a deck shortcut** (deck.js keydown).
- 7 Dec 2026, published:
  - **GitHub:** first pushed to github.com/rahultsbi/taco (private; `gh` here can't create ohkrahul repos). The user then created **github.com/ohkrahul/taco (public, the user's call: "it's just a pitch deck")**, now `origin`; the old one is remote `rahultsbi`.
  - **Vercel:** project `jaanwar`. The link to share is **https://taco-india.vercel.app** (the user wanted "taco" in it; taco.vercel.app is taken). https://jaanwar.vercel.app still works.
    - Git-connected to ohkrahul/taco: a push to `main` deploys production. (Connecting rahultsbi/taco had failed.)
    - Env vars were copied from tsbi-events' development values; TACO has its own `SESSION_SECRET`.
    - Checked live: pages redirect to /login, media get a 401, and the login API validates input.
  - **Admin:** thums-up /admin has a TACO filter (`taco: 'TACO'` in `SITES`, thums-up a65cfb7). Zoom thumbnails there show only for main/mural.
- 7 Dec 2026, login page:
  - **Left half:** four indie photos (insight-dog, drive-kids, idea-feeder, volunteer-vet) crossfade.
    - Over them, "Jaanwar kahi ka!" is struck out, and the deck's supers change with each photo.
    - middleware.js opens those four photos to visitors who aren't logged in. None show a celebrity.
  - **Colours:** the TACO logo's teal → lime → yellow on near-black ink (the user found the forest green "too green").
  - **Layout:** it sits in `.login-page`, not on body. An element injected by an extension in the user's Edge had broken the body grid.
  - **Paw prints:** the mouse trail moved to `src/paw.js` + `src/paw.css`, shared by the deck and the login page.
- 8 Dec 2026, video and memes (the user: "add some video and meme related to this pitch"):
  - **Dogesh Bhai** (`#dogesh`, new slide 16 of 22): four news clips in a 2×2 grid, credited (see Rulings).
  - **Pre-Buzz:** the press cards column to the right of the phones; on phones it follows them.
  - **Meme wall:** the meme maker. Bebas Neue now loads in main.js (it was the Night look's only), for the captions.
  - Reviewed at 1440 in all three looks, at 1920 and on a 390 phone: the maker opens, arrows don't change slide while it's open, Esc doesn't re-add, no console errors.
  - **Cover photos** change every 1.8 s with a 0.8 s fade (were 3.4 s and 1.4 s; the user found them too slow).
- 8 Dec 2026, login off: see Rulings. Cover pills (Idea 1 · Jaanwar Kahika / Idea 2 · Indies Got Talent) removed; title "TACO Campaign".
