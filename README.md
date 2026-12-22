<img src="https://capsule-render.vercel.app/api?type=waving&color=0:1b1917,50:8f3f22,100:d97757&height=200&section=header&text=Portfolio&fontSize=50&fontColor=faf8f3&fontAlignY=36&desc=Le%20Quy%20Nhan%20%C2%B7%20AI%20Engineer&descSize=18&descAlignY=58&animation=fadeIn" width="100%" alt="Portfolio — Le Quy Nhan, AI Engineer" />

<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=19&pause=1200&color=D97757&center=true&vCenter=true&width=600&lines=I+build+AI+that+ships.;Research+in%2C+product+out." alt="I build AI that ships." />

<br/><br/>

[![Live site](https://img.shields.io/badge/Live%20site-nhanlequy12.github.io%2FPortfolio-ad4e2c?style=for-the-badge&logo=githubpages&logoColor=white)](https://nhanlequy12.github.io/Portfolio/)
[![GitHub profile](https://img.shields.io/badge/GitHub-nhanlequy12-1b1917?style=for-the-badge&logo=github&logoColor=white)](https://github.com/nhanlequy12)

![React 19](https://img.shields.io/badge/React-19-26231f?style=flat-square&labelColor=1b1917&logo=react&logoColor=e08a6c)
![Vite 8](https://img.shields.io/badge/Vite-8-26231f?style=flat-square&labelColor=1b1917&logo=vite&logoColor=e08a6c)
![React Compiler](https://img.shields.io/badge/React%20Compiler-on-26231f?style=flat-square&labelColor=1b1917&logo=react&logoColor=e08a6c)
![No UI library](https://img.shields.io/badge/CSS-hand--written-26231f?style=flat-square&labelColor=1b1917&logo=css&logoColor=e08a6c)
![Deploy](https://img.shields.io/badge/deploy-gh--pages-26231f?style=flat-square&labelColor=1b1917&logo=githubpages&logoColor=e08a6c)

</div>

---

## ☕ About

My personal site: who I am, what I've shipped and how to reach me. It mirrors my CV, so recruiters can read it in a minute and engineers can click straight into the projects.

The whole site is plain **React 19 + Vite** with hand-written CSS. No UI kit, no CSS framework, three runtime dependencies (`react`, `react-dom`, and `three` for the television, fetched only when it is needed).

## 🧭 What's on the page

| Section | Content |
|---|---|
| **Hero** | One-line pitch, focus areas (diffusion models · RAG · LLM agents · MLOps) and a contact card |
| **About** | Who I am in two paragraphs, then a journey timeline (UIT → NVIDIA certificate → Bosch → graduation → LetranLaw). Pick a stop and its story opens underneath while the bead goat leaps onto it |
| **Projects** | Nine projects on one 3D vintage television. Channels 1–4 are work and school: AI assistant on Microsoft Teams, Virtual Try-On with diffusion, RAG & quiz platform, network anomaly detection. Channels 5–9 are my own apps: [CCNA Bits](https://nhanlequy12.github.io/CCNA_Web/), [Nihao Study](https://nhanlequy12.github.io/NihaoStudy/), [Mèo Xu](https://github.com/nhanlequy12/meowmeow), [Agent Office](https://github.com/nhanlequy12/AgeCo) and Kính Dịch |
| **Skills** | The 3D skill map next to a grouped list: languages, AI agents, AI/ML, Microsoft ecosystem, web & apps, databases, backend & MLOps, tools |
| **Contact** | Email, LinkedIn, GitHub, Facebook |
| **Rate this site** | Floating star button. Only 5 stars are accepted; anything lower gets a joke. It shows how many people gave 5 stars. Votes are a public counter on [Abacus](https://github.com/JasonLovesDoggo/abacus), one per device and network (a hash of the IP address, screen size, CPU cores and platform, so a private window does not count twice) |

## 🎨 Design

Warm editorial look: off-white paper, near-black ink and one terracotta accent, with a dark band for the Projects section.

<p>
  <img src="https://img.shields.io/badge/paper-%23faf8f3-faf8f3?style=for-the-badge&labelColor=1b1917" />
  <img src="https://img.shields.io/badge/cream-%23e9e1d1-e9e1d1?style=for-the-badge&labelColor=1b1917" />
  <img src="https://img.shields.io/badge/orange-%23d97757-d97757?style=for-the-badge&labelColor=1b1917" />
  <img src="https://img.shields.io/badge/terracotta-%23ad4e2c-ad4e2c?style=for-the-badge&labelColor=1b1917" />
  <img src="https://img.shields.io/badge/ink-%231b1917-35312c?style=for-the-badge&labelColor=1b1917" />
</p>

- **Type:** Fraunces (display) · DM Sans (body) · JetBrains Mono (labels)
- **Contrast-checked colors:** the bright orange is only used for fills, frames and dots; text uses the darker terracotta (5.1:1 on paper)
- **Accessible by default:** skip-to-content link, visible focus rings, `prefers-reduced-motion` respected
- **Light on JS:** scroll reveals and active-nav highlighting use `IntersectionObserver`, no animation library
- **Clips that wait:** project clips download and play only while the television is on screen, can be paused, and start paused with `prefers-reduced-motion`
- **Responsive:** fluid spacing with `clamp()`, tuned for phones up to wide desktops

## 🧸 Bead buddy

A small bead-art ("hạt cườm", like perler beads) version of me lives in the bottom-right corner.

<p align="center">
  <img src="docs/bead-buddy.png" width="760" alt="Bead-art portrait in four poses: smiling, winking, holding a heart, and looking down while the page scrolls" />
  <br/>
  <sub>Smiling · winking · holding a heart · looking down while you scroll</sub>
</p>

- **Where it comes from:** the profile photo was redrawn as flat cel-shaded art, then cut into a 64 × 82 bead grid. Each cell takes the colour that covers most of it, stray beads are cleaned up and a dark-brown outline goes around the silhouette.
- **Drawn in code:** the grid lives in `beadSprite.js` as rows of letters, one letter per colour. Eyes, mouth, blush and the heart are drawn on top per pose, and every bead is painted on a `<canvas>` with a lighter rim and a shine dot. No image files.
- **What it does:**
  - rises in as soon as the page loads and says hi;
  - while you scroll, its eyes follow the direction;
  - when scrolling stops it says a line about the section in view;
  - at the bottom of the page it stands on top of the footer instead of covering it;
  - click it to cycle poses (wink, smile, holding a heart) with a burst of bead hearts;
  - hover or tap opens a speech bubble with "Back to top" and "Say hi";
  - **×** tucks it away, remembered in `localStorage`, and a small heart tab brings it back.
- **Light:** frames are rendered once at 2 CSS px per bead, 1 on phones (sharp on high-DPI screens), the idle loop is a few `setTimeout` steps, and with `prefers-reduced-motion` it stays still.

## 🐐 Bead goat

I was born in the Year of the Goat, so a bead goat (same beads, same outline as the buddy) runs around on the page's text, wearing the Argentina number 10 shirt. GOAT, after all.

<p align="center">
  <img src="docs/bead-goat.png" width="760" alt="Bead-art goat in an Argentina number 10 shirt, in four poses: standing, running, jumping and grazing" />
  <br/>
  <sub>Standing · running · jumping · grazing</sub>
</p>

- **Stands on the text:** it finds the first line of headings, paragraphs, tags and buttons that are on screen and puts its hooves right on top of the letters.
- **Moves by itself:** trots along a line, leaps in an arc to a nearby one, lands with a little squash, and stops to graze now and then.
- **Follows the scroll:** it scrolls along with the line it stands on. Once that line drifts out of the middle band of the screen (above 20% or below 80% of the height), it jumps back towards the middle, scrolling down or up.
- **Drag it:** pick it up with the mouse or a finger and drop it anywhere. It falls onto the line underneath, or leaps to the nearest one, and grazes there for a while.
- **Journey:** pick a stop on the timeline and it leaps onto that name.
- **End of the page:** it hops onto the footer next to the buddy, who introduces it. Click it for a "Baa!".
- **Light:** the frames are drawn in code (`goatSprite.js`) and rendered once at 3 CSS px per bead (2 on phones). It sits in page coordinates, so standing still costs nothing while you scroll; one `requestAnimationFrame` loop runs only while it walks, jumps or falls. With `prefers-reduced-motion` it sits still at the end of the hero title.

## ✨ Bead show

A few seconds after the page opens, the hero photo turns into about 11,000 beads. They swirl through 3D, land as a galloping goat in the number 10 shirt with a football at its feet, then fly back into the photo.

- **Play with it:** click the photo or "Play with beads" to run it again, click the goat to blow it apart, press "Back to the photo" to end early.
- **How:** plain WebGL, no library (`beadEngine.js`). The solid goat is blown up from the flat sprite in `goatSprite.js`. The two shapes are built once; the vertex shader then moves every bead, so a frame is a single draw call.
- **Polite:** it stops when you scroll away, does not start if you already scrolled on, and never runs with `prefers-reduced-motion` or without WebGL. The plain photo stays in those cases.

## 📺 Television

Every project plays on a walnut television from the sixties, one channel each.

- **Controls:** click the big dial for the next channel and the small one to pause, or use the buttons and the channel list next to it. Between channels there is snow, a rolling picture and a green "CH 2". Drag the set to look at it from the side; a vertical swipe still scrolls the page.
- **How:** [three.js](https://threejs.org), with no model or texture files. `tv3dEngine.js` builds the cabinet, knobs, antenna and legs from code and paints the wood grain on a canvas. The picture is the project's clip on a curved tube, drawn by a small shader that adds scanlines and colour fringing.
- **Home-made programmes:** the four work and school projects have no footage, so each got a short animation drawn in code (`tools/tv-shows.html`) and recorded as a clip. On channel 2 the bead buddy tries on jackets.
- **Light:** three.js (~156 KB gzipped) is fetched only when you scroll near the section, and the set is drawn only while it is on screen. If it cannot load, or there is no WebGL, the plain clip is shown. With `prefers-reduced-motion` the clip starts paused and channels change without snow.

## 🌌 Skill map

The Skills section has a 3D map beside the skill list: skills on a ring, projects on a smaller ring inside. It condenses out of noise like a diffusion model, then works like a RAG lookup: pick a skill and beams travel to the projects that used it.

- **Links come from the content:** `skillMapEngine.js` looks for each skill in the project texts in `data.js`. Edit a project there and the map follows; a skill no project mentions is shown as part of its group.
- **Controls:** hover a dot for its name, click or tap to look it up, drag to turn the map, pause the tour with the button. A vertical swipe still scrolls the page.
- **Light:** a 2D canvas, no library, drawn only while it is on screen. With `prefers-reduced-motion` it is a still picture that redraws only on a click or drag.

## 🗂️ Project structure

```text
src/
├── data.js            ← single source of truth: profile, experience, projects, skills
├── App.jsx            ← page layout
├── index.css          ← design tokens + all styles
├── assets/products/   ← one muted .mp4 and .webp poster per project, named by its id in data.js
└── components/
    ├── Navbar.jsx     Hero.jsx      About.jsx
    ├── Skills.jsx     Contact.jsx   Footer.jsx
    ├── Journey.jsx    ← the timeline in About: pick a stop, the goat jumps there
    ├── Work.jsx       ← every project: channel list, programme details, the television
    ├── Rating.jsx     ← "Rate this site" button and star panel
    ├── Buddy.jsx      ← bead buddy: scroll / click behaviour, speech bubble
    ├── beadSprite.js  ← bead grid, poses and the canvas bead renderer
    ├── SkillMap.jsx   ← panel around the skill map: result text, pause button
    ├── skillMapEngine.js ← finds which project used which skill, draws the 3D map
    ├── BeadShow.jsx   ← hero photo that turns into beads: when it plays, button, clicks
    ├── beadEngine.js  ← the WebGL side: goat and football shapes, shaders, timing
    ├── Tv3d.jsx       ← the television: loads the engine late, falls back to the plain clip
    ├── tv3dEngine.js  ← the three.js side: cabinet, screen shader, knobs, dragging
    ├── tvParts.js     ← its channels (from data.js), the clip player and the wood grain
    ├── Goat.jsx       ← bead goat: walking, jumping and dragging on the page's text
    ├── goatSprite.js  ← goat frames (run cycle, jump, graze) drawn from simple shapes
    └── ui.jsx         ← shared bits (reveal-on-scroll, buttons, tags)
```

> [!TIP]
> To update the content, edit **`src/data.js`** only. Every section reads from it, so you never touch the components to add a project or change a job.

## 🚀 Run locally

```bash
npm install
npm run dev        # http://localhost:5173/Portfolio/
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run deploy` | Build, then publish `dist/` to the `gh-pages` branch |

The site is served from `/Portfolio/` (set as `base` in `vite.config.js`). If you fork it under another repo name, change that value.

---

<div align="center">

<b>Le Quy Nhan</b> · AI Engineer · Ho Chi Minh City
<br/>
<a href="mailto:nhan.lequy12@gmail.com">nhan.lequy12@gmail.com</a> · <a href="https://www.linkedin.com/in/nhanlequy/">LinkedIn</a> · <a href="https://github.com/nhanlequy12">GitHub</a>

</div>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:d97757,50:8f3f22,100:1b1917&height=110&section=footer" width="100%" alt="" />
