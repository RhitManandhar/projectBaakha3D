# Project Baakha 3D landing page plan

Last updated 6 Dec 2026. Live version: https://claude.ai/artifact/8sn5aZfEMit7jzgEmo3HDY

Build a one-page, black-and-white 3D landing page for Project Baakha around a lantern-lit storybook scene that becomes the logo, using React Three Fiber, hosted free on Cloudflare Pages or GitHub Pages on the host's free address for now. No paid software, AI tools or Blender are needed. Book sales are parked.

## Decisions at a glance

| Decision | Choice |
| --- | --- |
| Logo | Trace the PNG to SVG; shown as a thin extruded 3D logo, off-white on black |
| Opening scene | Real 3D (built in code), after Rhit's reference video (book flip, Dec 2026), inverted to the dark site and warmed to amber: a candle in an open lantern frame gutters in the wind while an open book's outlines trace in; the wind fans its pages over; "PROJECT BaAkha" and the Newa word appear on the right-hand page; the book curls into the logo's book as the text lifts into place; the fully 3D logo settles onto a dark backdrop and the lantern swings, drifting amber light and slight shadows over it; clicking the lantern swings it too |
| Tagline | "We are the STORYTELLERS" typed letter by letter in Special Elite (typewriter), Nepal Bhasa line below |
| Scroll | Logo docks in the header corner; lantern fades, amber glow stays around the docked logo, and the lantern's light stays where the flame was: text passing under it warms and casts a shadow, pictures get a warm wash |
| Pages | One long landing page with 8 sections, plus Projects and Contact |
| Fonts | Cormorant Garamond headings, Special Elite for the typed tagline, Manrope body, Noto Sans Newa for Nepal Bhasa |
| Colours | Near-black #0A0A0A, off-white #F2F2F2, greys #8A8A8A and #1C1C1C, amber light only in the 3D scene |
| YouTube | "Reading Feels Like" autoplays muted and loops, with Unmute; 5 more clips play on click |
| Socials | Instagram link; interactive Instagram, Facebook, TikTok and YouTube icons |
| Tech stack | Vite + React + React Three Fiber + drei + GSAP (ScrollTrigger) + Tailwind CSS v4; no Blender |
| Header | Logo mark plus About (What Baakha means), Stories (video grid), Projects, Contact |
| 3D models | Lantern, book and logo are 3D, modelled in code with three.js (no downloads, no Blender); Rhit approves. The 2D brush-stroke look was tried and dropped (6 Dec 2026) |
| Hosting | Code on GitHub; Cloudflare Pages or GitHub Pages chosen after first build; free host address for now, projectbaakha3d.com later |

## Business context

Project Baakha Productions tells fiction and folklore stories through books, visual and audio media. "Baakha" means story in Nepal Bhasa (Newar). Current site: https://www.projectbaakha.com/ (Wix; stays live and untouched).

- Book: Rajmati [Reimagined] by Jenisha Manandhar, sold on Amazon and Kindle ("Buy on Amazon" link, no store).
- Socials: Instagram https://www.instagram.com/projectbaakha, YouTube https://www.youtube.com/@projectbaakha, Facebook https://www.facebook.com/ProjectBaakha/, TikTok https://www.tiktok.com/@projectbaakha
- Contact email: projectbaakha@gmail.com

## Step 1: The logo

File: `public/logo/project-baakha-logo.png` (also `.avif`), 332 x 200 px, black on transparent. It is an open book with fanned pages on the left, "PROJECT BaAkha" in bold lettering, and बाखं in calligraphy above it.

1. Trace to SVG (potrace / Inkscape Trace Bitmap). The file is small, so clean the curves by hand: redraw the book as clean curves and match lettering against the original.
2. The SVG is split in code: the text paths (PROJECT, BaAkha, the Newa word; the trace merged the E into the book's outline, so it is cut out of that path) and the book's outline. The text is extruded into thin 3D lettering (small bevel); the book outline is drawn flat in white. The whole SVG, cropped to the artwork, is the docked header logo.
3. Lantern, book and logo share one lamplit, monochrome 3D style, drawn like the logo: dark charcoal page faces with white page edges and rims, a near-black iron lantern, lit only by the amber candle flame.

## Step 2: Opening scene and logo motion

Runs about 13.5 seconds on every visit and every reload, then waits for scroll.

| Time | What happens |
| --- | --- |
| 0 to 1.6 s | Darkness. A candle in a lantern frame (no glass) hanging beside the book catches, then gutters in the wind: the flame bends, dims and brightens in gusts, and finally burns bright, with a soft haze of light around it. As its light rises, the outlines of a thick, soft-covered open book on a wire-O binding trace in. It lies at the edge of a table (the table is not drawn), seen from above: the right half rests on it, the left half hangs over the edge and droops, its soft cover and pages curving down with it. "PROJECT BaAkha" and the Newa word are already printed on a page deep in the book, hidden under the pages still to turn. The lantern sways all through the pages and the turn, its light drifting over the book. |
| 1.6 to 4.8 s | The wind fans twelve pages over, slowly (about 1.1 s a page), four or five in the air at once. Each lifts slowly with its free edge curling up in the wind, falls faster once past upright with the edge trailing, and drapes over the table's edge onto the hanging pile with a small bounce. The hanging half sags a little more as pages land on it. As the last one turns, the printed page is uncovered and the flipping stops there. |
| 4.9 to 7.1 s | The book turns sideways toward the camera like a soft book read in the hand: a last gust lifts the hanging half up, its left pages and cover curl up from the rings and over at the edge, and the top left pages settle under gravity into the curled fan of the logo's book. The text lifts off slowly (about 1.9 s), faces the viewer and grows into its place. |
| 6.4 to 11.2 s | The book holds still and its left side slowly fades away part by part, in order: the front cover, the pages under the loose ones, then pages 1 to 10 one after another in the order they turned (6.4 to 8.8 s). The last two pages turned, curled on top of the left, and the whole unturned right half stay, still, for about a second, then fade together into the fully 3D logo (book outline and text) as it comes in (9.8 to 11.2 s), and the logo settles just off the backdrop. |
| 9.8 to 12.4 s | The lantern's sway eases and it slowly comes to rest; its amber light drifts over the raised logo, with glints on the bevels and slight shadows on the backdrop. |
| 11.2 to 13.7 s | "We are the STORYTELLERS" types out letter by letter under the logo, blinking cursor. The Nepal Bhasa line then fades in below in small type. |
| On scroll | Logo docks into the header corner. Lantern slowly fades into darkness; its amber glow stays as a warm halo around the docked logo. |
| Lantern click | Before it fades, click or tap swings the lantern like a pendulum, then it settles. The light swings with it, so the warm pool of light and shadows slide across the book like real physics. |

Comfort rules: the first scroll during the opening snaps to the final frame and carries straight on into the dock (no second scroll needed); a "Skip" link only jumps to the final frame; `prefers-reduced-motion` shows the final frame with a simple fade.

Scroll haze (experiment, Rhit to judge in first design): while scrolling, a faint warm amber haze washes over the page from the top or one side, with no visible light source. Keep only if text stays easy to read; otherwise limit warm light to hero and docked logo.

How it is built:

- Lantern: lathe and tube geometry (base, cap, side tubes, wire guards, bail) with a wax candle; dark iron that takes only a little of the candle's light, so it reads grey. It hangs to the right, which the turned book faces.
- Book: thick softcover on a wire-O binding: two page blocks built in code from curved sheet layers (page lines drawn on head, tail and fore-edge), a soft cover under each block, 20 loose pages (12 turn), and pairs of wire rings along the spine. Every sheet follows one curve worked out on the CPU each frame (an even bend for gravity, a curl toward the free edge for the wind, and a sag past the table's edge); the hanging half drapes as one stack, so the pile keeps its thickness. Light amber-white rims drawn in the shader, tracing in at the start and glowing with the candle light; shadows follow the real geometry.
- Backdrop: a dark surface behind the book that catches the candle's pool of light and the soft shadows (the video's paper, in the dark).
- Wind: one gust value drives the flame's lean and flicker and the page turns.
- Amber light: real point light at the flame (~#FFB347) with soft shadows, glow sprite, flicker. The flame hangs level with the book so the lit band falls across the pages.
- Logo: the whole SVG extruded with a small bevel (text, and the book outline without the E), warm off-white and a little glossy; the print on the page is the same text as a texture, there from the start. The book, text and outline form one group, posed backwards from the logo's final frame; that group docks. The finished logo settles back onto the backdrop, scaled so it does not change on screen.
- Dev aid: `?ref` overlays the logo at half strength, to line the 3D book up with it.
- Swing: damped pendulum maths in code; no physics engine.
- Book to logo: the 3D text starts exactly on the print, then arcs toward the camera. The book's parts then fade out for real (transparent materials: front cover, then the left pages in turn order), and the last two pages turned and the right half crossfade with the logo outline.
- Typing effect: one letter at a time with blinking cursor.

## Step 3: Pages and layout

| # | Section | What it shows | 3D role |
| --- | --- | --- | --- |
| 1 | Hero | Lantern scene, logo, typed tagline with Nepal Bhasa line below, scroll hint | Lantern, book and logo sequence (Step 2) |
| 2 | What Baakha means | Short paragraph: Baakha is "story" in Nepal Bhasa; Newar and world folklore | Text slides in |
| 3 | What we make | Three columns: Books, Visual (film, video), Audio (music, poems) | Columns light up in turn |
| 4 | Featured film | "Reading Feels Like, Rajmati Reimagined", autoplaying muted, looping, full width, Unmute button | Logo docked in header |
| 5 | More stories | Grid of the 5 chosen YouTube clips; click to play | None |
| 6 | Latest releases | Rajmati [Reimagined] and other covers, titles, "Buy on Amazon" link | Optional: cover tilts on hover |
| 7 | Follow us | Big "Follow @projectbaakha" link with interactive Instagram icon | None |
| 8 | Footer | Interactive Instagram, YouTube, Facebook, TikTok icons, projectbaakha@gmail.com, Terms, Privacy, copyright | Small logo mark |

Other pages (parked Dec 2026; everything stays on the single landing page for now): Projects (card per project: City Baakha, Rajmati, Quarantine, Yaad, others) and Contact (email, socials, form via a free service such as Formspree). Store parked.

Layout: thin black header with logo mark and four links (About → What Baakha means, Stories → video grid, Projects, Contact); each section about one screen on desktop, single column on phones.

Interactive social icons (black and white; react on hover, tap and keyboard focus):

| Icon | Interaction |
| --- | --- |
| Instagram | Big lens circle blinks like a camera shutter: an iris closes and reopens |
| Facebook | The "f" flips like a page turning |
| TikTok | Note wobbles and splits into offset white and grey echoes, then snaps back |
| YouTube | Play triangle nudges forward, as if pressed |

## Step 4: Fonts and theme

- Headings: Cormorant Garamond. Typed tagline: Special Elite (typewriter). Body: Manrope.
- Nepal Bhasa line in Prachalit (Newa) script with Noto Sans Newa. Devanagari source: जिपिं बाखं कनीपिं खः ("we are the story-tellers"). Newa: 𑐖𑐶𑐥𑐶𑑄 𑐧𑐵𑐏𑑄 𑐎𑐣𑐷𑐥𑐶𑑄 𑐏𑑅 (approved by Rhit).
- Background #0A0A0A, text #F2F2F2, secondary text #8A8A8A, cards/dividers #1C1C1C. No other colours; colour only via video thumbnails, book covers and the amber light.

## Step 5: YouTube and Instagram

Browsers allow autoplay only when muted (https://developer.chrome.com/blog/autoplay).

- Featured: YouTube iframe with autoplay=1, mute=1, loop=1 + playlist=<id>, controls=0, playsinline=1, `allow="autoplay"`. Unmute button over it. Play only while on screen.
- Grid: thumbnails first (lite-youtube-embed), real player on click.

| Slot | Video |
| --- | --- |
| Featured (autoplay, loop) | https://www.youtube.com/watch?v=cyR8eThEc1c (Reading Feels Like, Rajmati Reimagined) |
| Grid 1 | https://www.youtube.com/watch?v=5uAkKTPWf-M |
| Grid 2 | https://www.youtube.com/watch?v=yP9P6jIMMwQ (Little Joys of Life, Poem Adaptation) |
| Grid 3 | https://www.youtube.com/watch?v=Ftz-RH07C9w (QUARANTINE, Short Movie) |
| Grid 4 | https://www.youtube.com/watch?v=sDjZf7L-qG8 |
| Grid 5 | https://www.youtube.com/watch?v=8yGayO-Y1lA |

Show each video's own YouTube title (fetch via oEmbed at build time or hard-code).

Instagram: link only for now.

## Step 6: Tech stack

Vite + React + React Three Fiber + drei, GSAP with ScrollTrigger, optional Lenis smooth scroll, lite-youtube-embed, Tailwind CSS v4 plus one small CSS file for custom keyframes (typing cursor, shutter blink, icon flips). Builds to static files.

Performance targets: first view under 2 s on 4G, 3D assets under 2 MB, 60 fps on a mid-range phone; pause the canvas when off screen; show a still logo while 3D loads.

## Step 7: Hosting

Decide between Cloudflare Pages and GitHub Pages after the first build, once the site is measured (expected 2 to 5 MB). Lean: Cloudflare (unlimited bandwidth; GitHub Pages terms discourage business sites; per-change preview links).

1. Launch on the free address (e.g. projectbaakha.pages.dev on Cloudflare, or rhitmanandhar.github.io/projectBaakha3D on GitHub Pages; for GitHub Pages set Vite `base` accordingly).
2. Register projectbaakha3d.com later and point it at the site.
3. projectbaakha.com and Wix stay as they are.

## Roadmap

1. Logo and 3D models: trace PNG to SVG; 3D lantern, book and extruded logo built in code. Rhit approves the look. Done, approved Dec 2026.
2. Motion test: one page with the lantern, book and logo sequence, lantern swing and scroll dock, run locally (`npm run dev`); hosting stays a launch decision. Done, approved Dec 2026.
3. Content: Rhit confirms section text and release covers. Drafted in `docs/CONTENT.md`, Dec 2026; waiting on Rhit.
4. Full landing page: all eight sections, fonts and theme, phone and desktop. Done, approved Dec 2026 (content stays draft until phase 3 is confirmed).
5. Projects and Contact pages: parked (Dec 2026); for now everything stays on the single landing page.
6. Launch: speed and phone checks, pick the host, connect the free address (domain later). Store stays parked. In progress, Dec 2026: speed checked (first view 1.55 s on slow 4G with a 4x slower phone CPU, 1.3 s on typical 4G; 840 KB in all; the 3D takes over from the still logo at 2 s on typical 4G); favicon, touch icon and social preview image added; README written. Still to do: Rhit tries it on a real phone, commit and push, pick the host, make `og:image` absolute on the live address.

## Open questions

- Scroll haze: replaced (Dec 2026). The lantern's light stays after the opening where the flame was (right on desktop, top right on phones); text passing under it warms and casts a soft shadow away from the lamp, and covers and video thumbnails get a warm wash. The featured film is left untouched.
- Is there a larger logo file anywhere? Yes: projectbaakha.com's store page has a 10854 x 10854 px logo. Retracing the 3D logo from it is optional, Rhit's call.
