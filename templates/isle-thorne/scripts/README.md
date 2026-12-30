# The scripts in `site/assets/js`

The site needs nothing from this folder. It holds what the four files in `site/assets/js` were made from, for whoever wants to change them.

| File | What it is | Loaded |
| --- | --- | --- |
| `page-transitions.js` | [Interlude](https://github.com/codrops/interlude) with its 15 plain transitions and the loading screen, on the client router of [Astro](https://astro.build/). Not minified. | On every page |
| `webgl-transitions.js` | The 7 transitions drawn with WebGL, with [three.js](https://threejs.org/) | Only when one of them is chosen |
| `smooth-scroll.js` | [Lenis](https://lenis.dev/), with the original's settings. Not minified. | On every page |
| `embla-carousel.js` | [Embla Carousel](https://www.embla-carousel.com/) and its wheel gestures plugin | On pages with product rows |

The other scripts are short and belong to a component: `site/components/*/component.js`.

## Make them again

1. Get the original at the commit these files were made from, and install exactly what its `package-lock.json` names:

   ```sh
   git clone https://github.com/codrops/isle-thorne-collective
   cd isle-thorne-collective
   git checkout 0d859ac0f3f69e8051e22873ba1eeb328f95c736
   npm ci
   ```

2. In this folder, run `node build.mjs <folder of the original>`. Without changes, the four files come out the same to the byte.

| Made with | Version |
| --- | --- |
| Node.js | 22.24.0 |
| Astro | 7.3.5 |
| esbuild, which Astro brings | 0.28.2 |
| Lenis | 1.3.26 |
| Embla Carousel | 8.6.0 |
| Embla Carousel Wheel Gestures | 8.1.0 |
| three.js | 0.186.1 |

Another version of Astro may not work: `build.mjs` reads files from inside it (`dist/transitions/router.js`, `dist/prefetch/index.js` and the script in `components/ClientRouter.astro`), which can change with any release.

`build.mjs` bundles the original's own files with the esbuild that Astro brings. It changes four things:

- **The engine.** The original animates with GSAP, whose license is not an open one. `src/motion.js` takes its place: a small engine written for this template, with the part of GSAP's interface that the transitions use.
- **The settings.** `src/settings.js` reads them from the page (`components/transition-layer/component.html`), where the original has `interlude.config.ts`. So a person chooses them in the site's settings.
- **The words** of the transitions Particles and Typewriter come from the site's settings too.
- **The split.** `src/registry.js` loads the WebGL transitions only when they are used.

Licenses: `site/assets/js/LICENSES.txt`.
