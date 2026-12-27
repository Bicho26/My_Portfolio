# Sailing Through My Journey

An interactive personal portfolio. Visitors sail a small boat along the Portuguese coast, from the Algarve to Lisbon, and stop by stop discover my education, experience, projects and achievements. The same content can also be read as a plain summary page.

**Live site:** <https://bicho26.github.io/My_Portfolio/>

The idea of telling a story through a small interactive world is inspired by [Bruno Simon's portfolio](https://bruno-simon.com/). The world, the boat and the visual identity here are original.

> **Main principle:** speed and fluidity first. The content must always be readable, and every effect has to earn its cost in performance.

## Features

### Welcome screen
- Who I am in a few lines: Computer Science at Técnico, offensive security with Security Team Técnico, my first CTF and QuantumTrace, beside my portrait.
- One button, **Set sail**, and a quiet link beside it for those who would rather read. Choosing to read shows the summary at once and drops the 3D world that was loading behind.
- Shown once per visit. Enter or Escape opens the 3D voyage. Without WebGL (or with data saver) only the reading is offered.

### 3D world
- **The map is my real journey:** a stylised south-west corner of Portugal. The voyage starts in the Algarve (home port, school, repair shop and the Benagil cave), rounds Cabo de São Vicente, follows the Alentejo north (white villages, cork oaks, wheat, a Roman temple, a walled town and storks on the sea stacks) and goes up the Tagus, under the red bridge, to Lisbon (Técnico, JunctionX and Security Team Técnico).
- **The shipyard**, at the end of the Tagus, has the projects: a hull taking shape on the slipway under a gantry crane. Its card lists every project, with a button to the full Projects page.
- **One voyage, one day:** it is midday in the Algarve, golden hour along the Alentejo and dusk in Lisbon, with the windows and street lamps lit. The camera sails low and always faces the coast, so there is always something to look at.
- **The helm** is the only control: one button that sails to the next stop, and a dot for each stop of the voyage. Click any of them, or a floating label, and the boat finds its own way there around land and rocks. Round the cape takes about fifteen seconds.
- **Free sailing:** WASD or the arrow keys, or press and hold on the sea (touch or mouse) to sail towards that point. The bow slides along whatever it touches instead of running aground, and far from the coast a current brings the boat back, so the world never shows an edge.
- Reaching a stop opens its card (on the right on desktop, as a bottom sheet on mobile). Sailing away closes it. On phones, a tap folds the card down to its title, and it stays folded until it is opened again. The region's name appears when the boat enters it.
- Hills, trees and clouds with a smooth, rolling light over low-poly shapes, soft shade at the foot of houses and trees, grass and wild flowers along the shore, and leaves that move in the breeze.
- Water with waves, foam, caustics and reflections, soft shadows, gulls, buoys, fishing boats, a pod of dolphins, a ferry, turning windmills, Lisbon's yellow tram and the boat's wake.

### Light and dark mode
- A button at the top right, on every page and on the welcome screen. It starts with the device's own setting; a choice is remembered on the device and applied before the first paint, so there is no white flash.
- In 3D, dark mode brings a clear starry night to the whole coast in about a second: moonlight, brighter lighthouses, lit windows and blinking buoys. The other pages cross-fade to deep navy.

### Summary and contacts
- **Resumo / Summary:** the essentials first, for someone in a hurry: who I am, my grades on their 0 to 20 scale, the projects in short, then every chapter from the newest (cybersecurity) to the oldest.
- **Projetos / Projects:** one card per project (picture, text, tags, links), opened from the summary or the shipyard. Pictures are optional and lazy-loaded.
- **Contacto / Contact:** a banner photo under the title, then email (with a copy button), the one-page CV as a PDF download (in Portuguese or English, following the site), LinkedIn and GitHub.
- Leaving the 3D world raises the camera into the haze; coming back brings it down to the sea. Outside it, the 3D world is shut down completely, and if a visit starts on another page it is never downloaded.

### Links and sharing
- Each page has its own address, and the browser's Back button moves between them: [`#projetos`](https://bicho26.github.io/My_Portfolio/#projetos), [`#percurso`](https://bicho26.github.io/My_Portfolio/#percurso) and [`#contactos`](https://bicho26.github.io/My_Portfolio/#contactos) open straight away, without the welcome screen or the 3D world. Handy on a CV.
- Sharing the link shows a preview picture (`public/og.jpg`), my name and a short description.

### Languages and accessibility
- Portuguese and English, switched in place with a short animation. The first visit follows the browser's language; a choice made with the button is remembered on the device.
- Keyboard friendly, visible focus, labelled buttons, and touch controls on mobile.
- With `prefers-reduced-motion`, the world stands still and only redraws while the boat or camera moves.
- Without WebGL, with data saver on, or if the 3D file fails to load, the site opens on the summary.

## Performance

The 3D world is built to stay fluid on ordinary phones:

- **Light assets:** no downloaded models or image textures. Everything is low-poly geometry with vertex colours, and the few small textures (noise, caustics, the shore map) are generated in code.
- **Baked softness:** the shade around houses and trees, the meadows' colours and the smooth light on hills and leaves are worked out once, while the world is built, and stored in the corners of each shape (24 bytes each). The breeze is one line in the vertex shader.
- **Few draw calls:** everything that stands still is merged into one mesh per square of map, and the squares out of view cost nothing. The buoys share one instanced mesh, and the gulls are a single mesh. That makes about 20 to 40 draw calls per frame.
- **Nothing is painted twice:** land first, then the sea, then the clouds and the sky, which only fill the pixels that are left.
- **A cheaper sea shader** (about half of each frame): pixels lost in the haze return the sky colour at once, caustics are drawn only in shallow water, the finest ripples only near the camera, and shadow-map reads only near islands, rocks and the boat.
- **Shadows** are redrawn every frame only while something big moves. At rest they are redrawn every other frame. The reflection on the water always is: it is looked up with the matrix it was drawn with, so it stays in place.
- **Adaptive quality:** below about 42 fps, the reflection turns off first, then the shadows, and only then the render resolution drops. If fewer pixels don't help (an iPhone in Low Power Mode is capped at 30 fps), the full resolution comes back.
- **Capped resolution:** at most 1.4x pixel ratio (1.5x on phones and tablets). Antialiasing is used on computers, and on phones only if their screen is a standard one.
- **A shorter reflection:** what is lost in the haze is not drawn a second time for the water.
- **One map for everything:** the ground, the surf, collisions, the autopilot, the camera and the light all read `src/scene/layout.js`. The shoreline is measured once, on a small grid.
- **Day to dusk** only changes a few colours and lights, and only while the boat moves between regions. The lit windows and blinking buoys are a few lines in materials that already exist, so they add no draw calls.
- **Loading:** the reading pages and the welcome screen are plain HTML/CSS and appear at once. Three.js is a separate chunk, loaded afterwards. The world is built in short steps, so the page keeps answering meanwhile. Shaders are compiled before the world is shown, and the loop stops when the tab is hidden, or behind the welcome screen once the right quality is known.

## Quick start

Requires [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm install
npm run dev       # local development server
npm run build     # production build in dist/
npm run preview   # preview the production build
```

Every push to `main` builds the site and deploys it to GitHub Pages (`.github/workflows/deploy.yml`, with **Settings → Pages → Source: GitHub Actions**).

## Editing the content

- **Timeline:** [`src/data/milestones.js`](src/data/milestones.js). Each chapter has a short text for the 3D card (`summary`) and a longer one for the 2D logbook (`description`, `tags`), all as `{ pt, en }`. `short` is its name on the chart. Its place on the map, by `id`, is in [`src/scene/layout.js`](src/scene/layout.js); a new chapter without one gets a spare place. Logos go in `public/logos/`.
- **About me:** the `about` array at the end of the same file. The portrait is `profile.photo` (square WebP in `public/photos/`, 192 and 384 px).
- **Chapter photos:** an optional `photo` on a chapter (`{ small, large }`, 16:10 WebP at 640 and 1200 px) shows in the 2D logbook. Pictures load only when they come into view.
- **Projects:** [`src/data/projects.js`](src/data/projects.js). Most relevant first. `summary` is for the shipyard card in 3D, `description` for the Projects page. An optional `image` goes in `public/projects/` (WebP, about 1200 × 750 px, under 120 KB). An optional `result` (one line) and `gallery` (captures with a `caption`, 640 and 1200 px) show on the Projects page only.
- **Contacts:** [`src/data/contacts.js`](src/data/contacts.js). Leave a `url` empty to hide that entry.
- **CV:** `public/cv.pdf` (Portuguese) and `public/cv-en.pdf` (English). Their sources are `cv/cv-pt.html` and `cv/cv-en.html`: edit them, open them in Chrome and print to PDF (A4, no margins, background graphics on) over those files.
- **Grades:** [`src/data/grades.js`](src/data/grades.js), with the official sources of the national comparisons.
- **Interface texts:** [`src/i18n.js`](src/i18n.js), in Portuguese and English.

## Project structure

```text
My_Portfolio/
├── .github/workflows/deploy.yml   # build and deploy to GitHub Pages
├── public/
│   ├── icons/                     # contact icons (Outlook, LinkedIn, GitHub)
│   └── logos/                     # logos shown on the chapter cards
├── src/
│   ├── data/
│   │   ├── milestones.js          # timeline chapters and "About me"
│   │   ├── projects.js            # projects (Projects page and shipyard)
│   │   ├── grades.js              # grades and their national context
│   │   └── contacts.js            # contacts page
│   ├── scene.js                   # 3D world: camera, controls, autopilot, light, adaptive quality
│   ├── scene/
│   │   ├── layout.js              # the map: coastline, stops, channel, heights, views (no Three.js)
│   │   ├── nav.js                 # finds the autopilot's way over water
│   │   ├── country.js             # the mainland: ground, villages, bridge, Lisbon, windmills
│   │   ├── landmarks.js           # the stops: harbour, school, cave, Técnico, shipyard…
│   │   ├── props.js               # houses, trees, lighthouse, parasols
│   │   ├── build.js               # merges coloured shapes into one mesh
│   │   ├── coast.js               # puts all of it together, with stacks and rocks
│   │   ├── sea.js                 # water shader, shore map, reflections
│   │   ├── boat.js                # the sailing boat
│   │   ├── sky.js                 # sky, clouds, stars and the lights: day, gold, dusk, night
│   │   └── life.js                # buoys, wake, gulls, dolphins, fishing boats, ferry
│   ├── helm.js                    # the helm: next stop, and a dot for each one
│   ├── main.js                    # pages (3D, summary, projects, contacts), transitions, labels
│   ├── intro.js                   # welcome screen
│   ├── card.js                    # chapter and "About me" cards
│   ├── logbook.js                 # summary page
│   ├── contacts.js                # contacts page
│   ├── projects.js                # Projects page and the shipyard's card
│   ├── i18n.js                    # Portuguese / English
│   └── style.css                  # all styles, light and dark
├── cv/                            # sources of the two CV PDFs
├── index.html
├── vite.config.js                 # base path for GitHub Pages
└── package.json
```

## Technology

| Technology | Purpose |
|---|---|
| HTML + CSS | Content, cards, menus, reading pages, light and dark. System fonts only, nothing to download. |
| JavaScript (vanilla) | All interaction and application logic, without a framework. |
| [Three.js](https://threejs.org/) | The 3D world: sea, coast, boat, lights and camera. |
| [Vite](https://vite.dev/) | Development server and production build. |
| GitHub Actions + Pages | Automatic deployment on every push to `main`. |

## History

1. **Foundations:** a Vite project with a readable 2D timeline, then a 3D sea with a placeholder boat behind it.
2. **A world to explore:** a top-down world with an island per chapter, free sailing with WASD, the arrow keys or touch, and the departure harbour.
3. **Two ways to read:** a 2D logbook mode and a contacts page in a shared top menu, with animated 3D/2D transitions and the welcome screen.
4. **Real content:** real chapters, logos, links and contacts in Portuguese and English, the autopilot, and a smooth entrance into the 3D world.
5. **The new world:** the redesigned sea, coast, boat and wildlife, split into modules and tuned for speed.
6. **Night and an endless sea:** night mode on every page, the wrap-around world, and language and night buttons on the welcome screen.
7. **Polish:** a lighter sea shader, the autopilot tip, a brighter night with blinking buoys, and new welcome and "About me" texts.
8. **Projects:** the shipyard island in the south of the 3D world, and a Projects page in the 2D reading.
9. **The Portuguese coast:** the archipelago became a map of the real journey, from the Algarve to Lisbon, with a clickable chart and an autopilot that sails to any stop.
10. **One continuous voyage:** the whole coast rebuilt without gaps or edges, a low camera that always faces land, midday to dusk on the way to Lisbon, the whole 25 de Abril bridge, and a single control instead of the chart, tour and tips.

Changes are made on a branch, reviewed in a pull request, and merged into `main`, which deploys the site.
