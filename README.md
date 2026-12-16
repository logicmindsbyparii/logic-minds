# Logic Minds by Parii — website

A scroll-driven 3D site: a robotic arm builds a website in front of you (Idea → UI Design → Development → Testing → Launch), followed by About, Services, Projects, Process, Why Logic Minds and Contact.

Built with React + Vite (JavaScript / JSX only), Three.js via React Three Fiber and Drei, GSAP + ScrollTrigger, Lenis, Framer Motion, Tailwind CSS v4 and Lucide icons. There is no backend.

## Run it

```bash
npm install
npm run dev       # local dev server (http://localhost:5173)
npm run build     # production build into dist/
npm run preview   # serve the production build
```

Node 20.19+ or 22.12+ is required (Vite 8).

## Before going live: fill in these values

Open `src/content/site.js`:

| Field | Now | What happens |
| --- | --- | --- |
| `phone` | `+91 00000 00000` (placeholder) | Hidden everywhere until it's a real number |
| `whatsapp` | `910000000000` (placeholder) | Hidden; the contact form uses email until it's set |
| `social` | URLs empty | Social links appear only once a URL is added |
| `email` | `hello@logicminds.in` | Check it is the right inbox |

The contact form validates in the browser, then opens the visitor's email app (or WhatsApp, once a number is set) with the message already written. It does **not** send anything by itself, and it tells the visitor so. To receive form submissions directly, connect a form service or a backend later.

## Where things live

```
src/
  content/        site.js, services.js, projects.js — all copy and data (edit text here)
  sections/       one file per page section (HeroSection, AboutSection, …)
  components/     Navbar, Footer, Loader, Logo, cursor, scroll progress, lazy canvas
  three/          3D scenes: the studio, robot arm, website canvas, section scenes
    textures/     UI screens drawn on canvas (website sections, code, devices, services)
  animations/     masterTimeline.js (the whole hero story), intro and reveal helpers
  hooks/          reduced motion, media queries, smooth scroll, in-view
  lib/            scroll (Lenis + GSAP), fonts, WebGL check, LMP logo paths
  styles/         global.css (palette, type, buttons), animations.css
public/
  logo/           original Logic Minds logo files (unchanged)
  work/           project screenshots
  assets/         founder photo
```

### Common edits

- **Text and services:** `src/content/services.js` and `src/content/site.js`.
- **Projects:** `src/content/projects.js`. To give a project a screenshot, put a `.jpg` in `public/work/` and set its `image` field. Projects without one show a typographic card.
- **Hero story timing:** `src/animations/masterTimeline.js`. `CHAPTERS` sets when each chapter starts and ends (0–100 across the hero's scroll length), and `CAMERA` holds the camera keyframes.
- **Colours:** `src/styles/global.css` (`@theme`) and `src/three/palette.js`. The site uses only `#EEEAE0`, `#0B1A3C`, `#2340FF`, `#0D4C7E` and `#D9D3C7`.

## Performance and accessibility

- 3D scenes below the hero only mount near the viewport and pause when off screen.
- Phones use a lighter render tier (no shadows, lower pixel ratio, fewer scene details) and a shorter hero.
- With "reduce motion" turned on, smooth scrolling and pinning are off, the hero shows the finished scene, and the build story is shown as a plain list.
- If WebGL is unavailable, a static fallback is shown instead of the 3D scene.
