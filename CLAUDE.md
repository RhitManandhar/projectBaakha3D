# projectBaakha3D

3D landing page for Project Baakha Productions, a Nepali (Newar) storytelling house making books, films and audio from fiction and folklore. The full, agreed plan is in `docs/PLAN.md`: read it before starting any work, and treat its decisions as settled unless Rhit changes them.

## Stack

- Vite + React (TypeScript) + React Three Fiber + @react-three/drei
- GSAP with ScrollTrigger for scroll-driven motion; Lenis optional
- Tailwind CSS v4 for layout; one small CSS file for custom keyframes
- lite-youtube-embed for the video grid
- Static build only (no server). Host decided later: Cloudflare Pages or GitHub Pages.

## Assets

- `public/logo/project-baakha-logo.png` (and `.avif`): the only logo source, 332 x 200 px, black on transparent. Needs tracing to SVG (`public/logo/project-baakha-logo.svg`).

## Rules

- Black and white only (#0A0A0A, #F2F2F2, #8A8A8A, #1C1C1C). The single exception is the lantern's amber light (~#FFB347).
- Fonts: Cormorant Garamond (headings), Special Elite (typed tagline), Manrope (body), Noto Sans Newa (Nepal Bhasa line).
- Lantern, book and logo are 3D, built in code with three.js, in one lamplit monochrome style drawn like the logo (dark page faces, light amber-white edges, a dark backdrop); the only colour is the amber candle light. The opening follows Rhit's reference video (`book flip (online-video-cutter.com).mp4`), inverted to dark and warmed to amber, and ends on the exact logo in 3D. (The 2D brush-stroke look was rejected.)
- Respect `prefers-reduced-motion`: show the final frame of the opening.
- Keep 3D assets under 2 MB; pause rendering when the hero is off screen.
- Book store is out of scope for now.

## Run

- `npm run dev` serves the landing page at `/`.
- Dev-only URL aids: `?t=4.5` freezes the opening at 4.5 s; `?y=300` scrolls 300 px after load; `?noshadow` turns shadows off; `?ref` overlays the logo to line the 3D book up with it.

## Status and next step

Roadmap phases 1 and 2 are done and approved by Rhit (Dec 2026): traced logo (`public/logo/project-baakha-logo.svg`), the candle lantern, book and logo in `src/scene/` (`Lantern.tsx`, `Book.tsx`, `Composition.tsx`, `logo.ts`), and the opening timeline and scroll dock in `src/Hero.tsx`. Phase 3 (content) is drafted and waiting on Rhit's corrections in `docs/CONTENT.md`; `src/content.ts` is what the page builds from, and release covers are in `public/covers/`. Phase 4 (full landing page) is done and approved by Rhit (Dec 2026): the sections are in `src/sections/` (About, Make, Featured, Stories, Releases, Follow, Footer, SocialIcons; `motion.ts` has the scroll reveal and `asset()` path helper), and their CSS (video grid, cover tilt, social icon keyframes) is in `src/styles.css`. Phase 5 (separate Projects and Contact pages) is parked: everything stays on the single landing page, and the nav's Projects link goes to `#releases`, Contact to the footer (`#contact`). After the opening, the lantern's light stays where the flame was (`src/LampLight.tsx`, placed by `lampOnScreen()` in `src/scene/layout.ts`): a glow under the page, a warm multiply wash over it (the featured film sits above it, `data-film`), and shadows cast away from the lamp by text and covers. Built Dec 2026, awaiting Rhit's review. Phase 6 (launch) is in progress: speed checked, favicon (`public/favicon.svg`, `apple-touch-icon.png`) and social preview (`public/og.jpg`, tags in `index.html`) added, README written. Still to do: Rhit's phase 3 answers, a real-phone check, commit and push, pick the host, then make `og:image` absolute on the live address. Open the page in Chrome or Safari: VS Code's browser panel won't play YouTube.
