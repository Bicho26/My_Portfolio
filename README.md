# Sailing Through My Journey

An interactive personal portfolio where visitors sail across a 3D sea and discover my professional experience, academic milestones, projects, and achievements along a timeline.

The interaction is inspired by the playful, immersive approach of [Bruno Simon's portfolio](https://bruno-simon.com/), but the visual identity and experience will be original: a boat, an ocean, and a route through my journey.

> **Main principle:** build a small, working portfolio first. Add 3D effects gradually, without making the content difficult to read or the project unnecessarily complex.

## Quick start

Requires [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm install
npm run dev       # local development server
npm run build     # production build in dist/
npm run preview   # preview the production build
```

The 2D timeline loads first; the 3D world (`src/scene.js`, Three.js: a top-down sea, one island per milestone and a boat that sails between them) loads afterwards as a separate file, so it never delays the content. After the welcome screen, every visit opens in 3D. A menu at the top switches to a 2D reading mode, a logbook with every chapter on one page, which shuts the 3D world down completely (the choice lasts for the visit). Without WebGL, or with data saver on, the page stays 2D. With `prefers-reduced-motion`, the scene is drawn once, without animation.

Edit your networks and contacts (the "Contactos" page) in [`src/data/contacts.js`](src/data/contacts.js). Leave a `url` empty to hide that entry.

Edit the timeline content in [`src/data/milestones.js`](src/data/milestones.js). The current entries are examples to replace with real milestones.

Every push to `main` builds the site and deploys it to GitHub Pages (`.github/workflows/deploy.yml`). The site will be served at <https://bicho26.github.io/My_Portfolio/> once Pages is enabled with **Settings → Pages → Source: GitHub Actions**.

## 1. The experience

- A full-screen ocean scene with a boat moving along a route.
- A chronological timeline represented by points along that route.
- Each point opens a readable card with its date, title, category, description, and relevant links.
- Categories can include **Education**, **Academic Achievement**, **Professional Experience**, **Projects**, and **Other Achievements**.
- Visitors can move through the timeline using simple controls: previous/next buttons, keyboard arrows, and scrolling where appropriate.
- The interface remains usable on mobile and offers a normal 2D timeline as a fallback if 3D is unavailable or too slow.

The boat should guide the visitor through the story, not get in the way of the information. A visitor should be able to understand the portfolio without needing to play a game.

## 2. Recommended technology

Keep the first version deliberately small:

| Technology | Purpose | Why |
|---|---|---|
| **HTML** | Page structure and accessible content | The portfolio content should work outside the 3D scene. |
| **CSS** | Layout, cards, controls, responsive design | Enough for a clean, professional interface without a UI framework. |
| **JavaScript (vanilla)** | Interactions and application logic | A good way to learn the fundamentals before adding abstractions. |
| **Three.js** | Boat, sea, lighting, camera, and 3D animation | Provides the 3D scene in the browser. |
| **Vite** | Local development and production builds | Simple setup and a straightforward deployment workflow. |
| **Git + GitHub** | Version control and project hosting | Track changes and publish the source code. |

**Do not start with React, TypeScript, a physics engine, a backend, or realistic water simulation.** None is required for the first version. Add a tool only when a specific limitation justifies it.

Useful documentation:

- [Three.js manual](https://threejs.org/manual/)
- [Three.js installation](https://threejs.org/manual/#en/installation)
- [Vite guide](https://vite.dev/guide/)
- [Vite deployment guide](https://vite.dev/guide/static-deploy.html)
- [Bruno Simon's portfolio](https://bruno-simon.com/)
- [Bruno Simon's public source repository](https://github.com/brunosimon/folio-2025)

## 3. Initial project structure

Start with this small structure. Split files further only when they become difficult to manage.

```text
My_Portfolio/
├── .github/workflows/
│   └── deploy.yml        # Builds and deploys to GitHub Pages
├── public/
│   └── models/
│       └── .gitkeep          # Add a boat model here later, if needed
├── src/
│   ├── data/
│   │   └── milestones.js     # Portfolio content and timeline order
│   ├── main.js               # Entry point; starts the application
│   ├── scene.js              # Three.js scene, sea, boat, camera, animation
│   ├── timeline.js           # Active milestone, controls, and content cards
│   └── style.css             # Layout, visual design, and responsive styles
├── index.html
├── vite.config.js        # base path for GitHub Pages
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

### What belongs in each file?

- **`index.html`** — page metadata, the main heading, the canvas container, accessible controls, and the information panel.
- **`main.js`** — imports the scene and timeline code and connects them. Avoid putting all the code here.
- **`scene.js`** — creates the Three.js scene, renderer, camera, lights, simple ocean surface, and placeholder boat; also handles animation and resizing.
- **`timeline.js`** — selects milestones, responds to controls, moves the boat to the selected point, and updates the HTML information card.
- **`data/milestones.js`** — stores portfolio content separately from the display and animation logic.
- **`style.css`** — handles the visual interface, card transitions, mobile layout, and focus states.
- **`public/models/`** — optional 3D files added later. The first boat can be made from basic Three.js shapes, so the project does not depend on a downloaded model.

## 4. Recommended implementation pipeline

Implement one phase at a time. The completion criteria below help avoid spending weeks on 3D effects before the portfolio is useful.

### Phase 0 — Plan the story and interface

1. List the experiences and achievements worth showing.
2. Put them in chronological order and choose a category for each.
3. Write short descriptions. Prefer concrete outcomes, skills, links, and dates over long paragraphs.
4. Sketch the main screen on paper: boat/ocean, route, milestone points, information card, and navigation controls.
5. Decide which content should be public. Do not add private contact details or confidential work information.

**Done when:** the timeline content and a rough screen layout are ready, even without any 3D.

### Phase 1 — Create a normal website first

Create the project using Vite's vanilla JavaScript template:

```bash
npm create vite@latest sailing-portfolio -- --template vanilla
cd sailing-portfolio
npm install
npm install three
npm run dev
```

Build a simple HTML/CSS version of the portfolio before introducing Three.js. Show the timeline as ordinary cards or a line with milestone points. Add previous/next controls and make sure each entry can be read on a phone.

**Done when:** the timeline works, looks acceptable on desktop and mobile, and the information is readable without the 3D scene.

### Phase 2 — Add the basic 3D scene

1. Create a Three.js `Scene`, `PerspectiveCamera`, and `WebGLRenderer`.
2. Put the renderer's canvas behind the HTML interface.
3. Add a light and a large blue plane to represent the sea.
4. Build a simple placeholder boat from basic geometries. Do not spend time on a detailed model yet.
5. Add a render/animation loop and handle window resizing.

Keep the scene deliberately simple: a blue surface, a horizon, a boat, and a camera are enough to prove the idea.

**Done when:** the page renders a boat on the sea, resizes correctly, and has no recurring errors in the browser console.

### Phase 3 — Connect the boat to the timeline

1. Give each milestone a normalised `progress` value from `0` to `1`.
2. Define a simple route through the scene using a few points. The first route can be mostly straight; it does not need advanced pathfinding.
3. Convert the selected milestone's progress into a position along the route.
4. Move the boat smoothly to that position and rotate it to face the direction of travel.
5. Keep the camera in a stable position or let it follow the boat gently.
6. Connect the controls: previous/next buttons, keyboard arrows, and scroll input if it feels natural.

For the first version, **move between timeline stops rather than implementing free steering or boat physics**. This is much easier to control and makes the portfolio's purpose clear.

**Done when:** selecting a milestone moves the boat to the correct part of the route and updates the active timeline point.

### Phase 4 — Add milestone cards and interactions

Each milestone should open an HTML card containing:

- Date or date range
- Title and organisation
- Category
- Short description
- Relevant skills, result, project, or achievement
- Optional links to a project, certificate, or organisation

Store this information in `src/data/milestones.js`; do not hard-code a separate card for every milestone. Create one reusable card and update it when the selected milestone changes. Keep the card in HTML/CSS rather than rendering the text inside the 3D scene: HTML is easier to read, select, adapt to mobile, and make accessible.

**Done when:** every milestone opens the correct information and every link works.

### Phase 5 — Add visual polish gradually

Only after the previous phases work, improve the scene in this order:

1. Gentle boat bobbing and subtle sea movement.
2. A curved route, buoys, islands, or small landmarks to distinguish sections.
3. Better lighting, fog, sky, and restrained transitions.
4. A custom boat model, if a placeholder no longer meets the design.
5. Optional sound or extra interactions, always with a way to disable them.

A convincing atmosphere does not require physically accurate waves. Prioritise smooth performance, readability, and a consistent visual style over effects.

**Done when:** the extra effects improve the experience without making text harder to read or navigation less predictable.

### Phase 6 — Accessibility, mobile, and performance

- Make all important actions possible without a mouse.
- Give buttons clear labels and visible keyboard focus.
- Respect `prefers-reduced-motion` and offer a way to pause or reduce movement.
- Provide touch-friendly controls on mobile; do not rely on hover.
- Keep a readable 2D timeline/fallback for small screens or weak devices.
- Cap the renderer's pixel ratio instead of blindly rendering at the device's full resolution.
- Check that resizing, changing milestones, and returning to the page do not create duplicate animation loops or event listeners.
- Compress 3D models and textures, and avoid adding large assets without a clear purpose.

**Done when:** the portfolio can be navigated on desktop and mobile, remains readable, and performs acceptably on a mid-range device.

### Phase 7 — Build and publish

Run a production build before publishing:

```bash
npm run build
npm run preview
```

You can deploy the static site with GitHub Pages, Vercel, or Netlify. If you choose GitHub Pages for a repository published at `https://<username>.github.io/<repository>/`, configure Vite's `base` setting to `'/<repository>/'` and use GitHub Actions to build and deploy the `dist` folder. Follow the [official Vite deployment guide](https://vite.dev/guide/static-deploy.html) for the current instructions.

**Done when:** the public URL works, all assets load from the deployed path, and the production build has been checked on desktop and mobile.

## 5. Timeline data format

Keep the content in one editable array. For example:

```js
// src/data/milestones.js
export const milestones = [
  {
    id: 'first-milestone',
    date: '2026',
    category: 'education',
    title: 'Started a new academic chapter',
    organisation: 'University or institution',
    description: 'A short explanation of this milestone and why it matters.',
    highlights: ['Relevant skill', 'Concrete achievement'],
    links: [],
    progress: 0
  },
  {
    id: 'first-project',
    date: '2026',
    category: 'project',
    title: 'Built my first project',
    organisation: 'Personal project',
    description: 'What the project does and what I learned by building it.',
    highlights: ['JavaScript', 'Problem solving'],
    links: [
      { label: 'Source code', url: 'https://github.com/username/project' }
    ],
    progress: 0.5
  }
];
```

Replace the example values with real information. Keep `progress` between `0` and `1`, in chronological order, and adjust the values to distribute stops along the route. The scene code should decide where a given progress value sits in 3D; the data file should contain the story, not Three.js objects.

Suggested category values: `education`, `academic-achievement`, `experience`, `project`, and `other`. Use the same values consistently so the interface can style each category predictably.

## 6. Git and development workflow

Use small, focused changes so it is easy to understand what broke if something stops working.

1. Keep `main` in a working state.
2. Create a branch for each feature, for example `feat/basic-timeline`, `feat/three-scene`, or `feat/boat-movement`.
3. Make one coherent change at a time and test it locally.
4. Commit with a clear message, such as `feat: add milestone cards` or `fix: handle renderer resize`.
5. Merge the feature into `main` after it works.

At the end of every phase, check the relevant **Done when** criteria before moving on. If a feature is taking too long, reduce its scope rather than adding more libraries.

## 7. Initial checklist

- [x] Create the Vite vanilla JavaScript project.
- [x] Add Three.js and confirm the starter page runs.
- [ ] Create a first list of real milestones.
- [x] Build a readable 2D timeline and milestone card.
- [ ] Commit and push the starter project to GitHub.
- [x] Add the sea and placeholder boat.
- [x] Connect timeline navigation to boat movement.
- [ ] Test mobile layout and keyboard controls.
- [ ] Deploy a first public version before adding advanced effects.

## 8. Scope rules

To keep this project achievable while learning:

- **MVP first:** a readable timeline, a boat, a sea, and working navigation.
- **No realism requirement:** fake waves and a simple route are completely acceptable.
- **No unnecessary backend:** portfolio entries can live in a JavaScript file.
- **No complex physics at the start:** the boat follows a route between milestones.
- **Content first:** a strong achievement description is more valuable than another visual effect.
- **Build in public:** keep commits small and consider adding screenshots or short development notes as the project evolves.

The goal is not to reproduce Bruno Simon's portfolio. It is to use the same broad idea of an interactive world to tell a personal story in a way that is memorable, professional, and still maintainable by a first-year Computer Engineering student.
