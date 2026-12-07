# projectBaakha3D

3D landing page for Project Baakha Productions: a candle lantern lights an open book, the wind turns its pages, and the book becomes the Project Baakha logo. Below it are the sections of the site.

The plan and its decisions are in [docs/PLAN.md](docs/PLAN.md). The page's text is in [src/content.ts](src/content.ts), reviewed in [docs/CONTENT.md](docs/CONTENT.md).

## Run

```sh
npm install
npm run dev       # http://localhost:5173
npm run build     # static site in dist/
npm run preview   # serves dist/ at http://localhost:4173
```

Open the page in Chrome or Safari. VS Code's built-in browser panel won't play the YouTube videos.

Development-only URL aids (ignored in the built site):

| URL | Effect |
| --- | --- |
| `?t=4.5` | Freeze the opening at 4.5 s |
| `?y=300` | Scroll 300 px after load |
| `?noshadow` | Turn shadows off |
| `?ref` | Overlay the logo, to line the 3D book up with it |

## Where things are

| Path | What |
| --- | --- |
| `src/Hero.tsx` | The opening timeline (GSAP) and the scroll dock into the header |
| `src/scene/` | The lantern, book and logo, built in code with three.js (React Three Fiber) |
| `src/sections/` | The landing page sections, from About to the footer |
| `src/content.ts` | All text, links and video IDs |
| `src/styles.css` | Theme (Tailwind v4), video grid, cover tilt and social icon keyframes |
| `public/` | Logo, covers, favicon and social preview image |

## Deploy

`npm run build` makes a static site in `dist/`. The host is still to be chosen: Cloudflare Pages (build command `npm run build`, output `dist`) or GitHub Pages (set `base: '/projectBaakha3D/'` in `vite.config.ts`). At launch, make `og:image` in `index.html` an absolute URL on the live address.
