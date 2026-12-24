# Gonçalo Bicho · Portfolio

My portfolio is a voyage. Scrolling the page sails a small boat along the Portuguese coast, from dawn in the Algarve, where I grew up, to night in Lisbon, where I study. Each stop is a chapter of my journey, and the projects come at the end.

**Live site:** <https://bicho26.github.io/My_Portfolio/> · [English](https://bicho26.github.io/My_Portfolio/en.html)

> **Main principle:** speed and fluidity first. The content must always be readable, and every effect has to earn its cost.

## The idea

- **One page, one gesture.** There are no modes, maps or controls to learn: you scroll. The menu has the projects, the contact and the other language.
- **The world follows the text.** Each scene holds still while its text is read. The sailing happens between one scene and the next, and scrolling back turns the boat around.
- **The page works without the world.** The text is static HTML in Portuguese (`index.html`) and English (`en.html`). Without WebGL, with data saver on or without JavaScript, a still picture of the first scene takes its place.
- With `prefers-reduced-motion`, the scenes change without the trip and the water stands still.

## Performance

- **The text comes first.** HTML, styles, two small fonts and a picture of the first scene are all it takes to show the page. The 3D world is a separate file, loaded afterwards.
- **No models and no image textures in 3D.** Every house, cliff and bridge cable is geometry generated in code, inside a Web Worker, so the page keeps answering while the coast is built.
- **Few draw calls.** The coast is cut into slices, each one a single mesh. Slices lost in the haze are not drawn.
- **No visible edges.** The sky, the haze and the water share the same colour function, so the world fades out instead of ending.
- **Work only when needed.** Shadows are redrawn less often than the picture. With the page at rest, the world runs at half the frames. Behind the projects, or in a hidden tab, it stops.
- **Adaptive quality.** Frame time is measured while scrolling. If the device struggles, the resolution goes down first, and then the reflection is turned off.

## Quick start

Requires [Node.js](https://nodejs.org/) 20.19 or newer.

```bash
npm install
npm run dev       # local development server
npm run build     # production build in dist/
npm run preview   # preview the production build
```

Every push to `main` builds the site and deploys it to GitHub Pages (`.github/workflows/deploy.yml`, with **Settings → Pages → Source: GitHub Actions**).

## Editing the content

- **Texts, links and grades:** all in [`src/content/site.js`](src/content/site.js), each one as `[Portuguese, English]`.
- **A new chapter:** add it to `journey` in the same file, and its scene (`SHOTS`: boat, camera and light) at the same place of the list in [`src/world/route.js`](src/world/route.js).
- **Pictures:** logos in `public/logos/`, project captures in `public/projects/` (WebP, 640 and 1200 px wide).
- **CV:** `public/cv.pdf` and `public/cv-en.pdf`. Their sources are in `cv/`: edit them, open them in Chrome and print to PDF (A4, no margins, background graphics on) over those files.
- **After changing the first scene**, replace the still pictures `public/poster-wide.webp` and `public/poster-tall.webp`, and `public/og.jpg`, the picture shown when the link is shared.

## Project structure

```text
├── index.html, en.html     # the two pages, filled in at build time
├── vite.config.js          # base path, and the plugin that writes the pages
├── cv/                     # sources of the two CV PDFs
├── public/                 # fonts, logos, photos, captures, CVs
└── src/
    ├── content/site.js     # everything the page says
    ├── page.js             # turns the content into HTML
    ├── main.js             # turns the scroll into a place on the route
    ├── style.css
    └── world/
        ├── index.js        # camera, light, drawing loop, adaptive quality
        ├── route.js        # the map, and the shot of each scene
        ├── coast.js        # the whole coast (runs in worker.js)
        ├── landmarks.js    # school, repair shop, Técnico, stage, castle…
        ├── props.js        # houses, trees, lamps
        ├── build.js        # the small geometry kit they are made with
        ├── sky.js          # sky, haze, clouds, stars, lights
        ├── sea.js          # water, foam and reflection
        ├── boat.js
        └── life.js         # wake and gulls
```

## Technology

[Three.js](https://threejs.org/), plain JavaScript, HTML and CSS, built with [Vite](https://vite.dev/) and deployed by GitHub Actions. The typeface is [Funnel](https://fonts.google.com/specimen/Funnel+Display), under the SIL Open Font License.
