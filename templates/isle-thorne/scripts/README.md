# The scripts in `site/assets/js`

The site needs nothing from this folder. It holds what the four files in `site/assets/js` were made from, for whoever wants to change them.

| File | What it is | Loaded |
| --- | --- | --- |
| `page-transitions.js` | [Interlude](https://github.com/codrops/interlude) with its 15 plain transitions and the loading screen, on the client router of [Astro](https://astro.build/). Not minified. | On every page |
| `webgl-transitions.js` | The 7 transitions drawn with WebGL, with [three.js](https://threejs.org/) | Only when one of them is chosen |
| `smooth-scroll.js` | [Lenis](https://lenis.dev/), with the original's settings. Not minified. | On every page |
| `embla-carousel.js` | [Embla Carousel](https://www.embla-carousel.com/) and its wheel gestures plugin | On pages with product rows |

The other scripts are short and belong to a component: `site/components/*.js`.

## Make them again

1. Get the original, `https://github.com/codrops/isle-thorne-collective`, and run `npm install` in it.
2. Run `node build.mjs <folder of the original>`.

`build.mjs` bundles the original's own files with the esbuild that Astro brings. It changes four things:

- **The engine.** The original animates with GSAP, whose license is not an open one. `src/motion.js` takes its place: a small engine written for this template, with the part of GSAP's interface that the transitions use.
- **The settings.** `src/settings.js` reads them from the page (`components/transition-layer.html`), where the original has `interlude.config.ts`. So a person chooses them in the site's settings.
- **The words** of the transitions Particles and Typewriter come from the site's settings too.
- **The split.** `src/registry.js` loads the WebGL transitions only when they are used.

Licenses: `site/assets/js/LICENSES.txt`.
