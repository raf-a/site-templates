// Makes the files in site/assets/js from the original's scripts. See README.md.
//   node build.mjs <folder of the original, with its node_modules>
import { readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

/** Where this folder is, for who finds only the files it makes. */
const HOME = "https://github.com/raf-a/site-templates/tree/main/templates/isle-thorne/scripts"
const here = dirname(fileURLToPath(import.meta.url))
const from = resolve(process.argv[2] ?? "")
const esbuild = createRequire(join(from, "package.json"))("esbuild")
const original = join(from, "src")
const text = (...path) => readFileSync(join(...path), "utf8")
/** The script inside an .astro file. */
const scriptOf = (file) => /<script>([\s\S]*?)<\/script>/.exec(file)[1]

/** The few constants of the original that a person now chooses. */
const REPLACED = {
  "transitions/particles.ts": [/const WORD = [^;]+;/, "import { site as chosen } from '../config/site';\nconst WORD = chosen.word;"],
  "transitions/typewriter.ts": [/const PHRASE = [^;]+;/, "import { site as chosen } from '../config/site';\nconst PHRASE = chosen.tagline.toUpperCase();"],
}

const plugin = (shared) => ({
  name: "isle-thorne",
  setup(build) {
    const own = (path) => ({ path: join(here, "src", path) })
    if (shared) {
      // The file with three.js uses the engine of the other file, not a second one.
      const share = (name) => ({ path: name, namespace: "shared" })
      build.onResolve({ filter: /^gsap$/ }, () => share("gsap"))
      build.onResolve({ filter: /\/lib\/interlude$|^\.\/helpers$/ }, () => share("interlude"))
      build.onResolve({ filter: /\/old-page$/ }, () => share("oldPage"))
      build.onResolve({ filter: /\/config\/site$/ }, () => share("site"))
      const names = { gsap: ["gsap"], site: ["site"], interlude: ["defineTransition", "panel", "farthestCorner", "sign", "prefersReducedMotion"], oldPage: ["copyPage", "keepOldPage", "oldPage", "pageBlocks", "pageColor"] }
      build.onLoad({ filter: /.*/, namespace: "shared" }, ({ path }) => ({
        contents: ["gsap", "site"].includes(path) ? `export const ${path} = window.isleThorne.${path}` : `export const { ${names[path].join(", ")} } = window.isleThorne.${path}`,
      }))
    }
    build.onResolve({ filter: /^gsap$/ }, () => own("motion.js"))
    build.onResolve({ filter: /\/interlude\.config$|\/config\/site$/ }, () => own("settings.js"))
    build.onResolve({ filter: /^\.\/registry$/ }, () => own("registry.js"))
    build.onResolve({ filter: /^@original\// }, ({ path }) => ({ path: join(original, path.slice("@original/".length)) + ".ts" }))
    build.onResolve({ filter: /^@(router|loader)$/ }, ({ path }) => ({ path, namespace: "astro" }))
    build.onLoad({ filter: /.*/, namespace: "astro" }, ({ path }) => ({
      contents: path === "@router" ? scriptOf(text(from, "node_modules/astro/components/ClientRouter.astro")) : scriptOf(text(original, "components/Loader.astro")),
      loader: "ts",
      resolveDir: from,
    }))
    build.onResolve({ filter: /^astro:transitions\/client$/ }, () => ({ path: join(from, "node_modules/astro/dist/transitions/router.js") }))
    build.onResolve({ filter: /^astro\/virtual-modules\/prefetch/ }, () => ({ path: join(from, "node_modules/astro/dist/prefetch/index.js") }))
    build.onResolve({ filter: /^virtual:astro:adapter-config\/client$/ }, () => ({ path: "adapter", namespace: "empty" }))
    build.onLoad({ filter: /.*/, namespace: "empty" }, () => ({ contents: "export const internalFetchHeaders = {}" }))
    build.onLoad({ filter: /transitions\/(particles|typewriter)\.ts$/ }, ({ path }) => {
      const [what, by] = REPLACED[path.slice(original.length + 1)]
      return { contents: text(path).replace(what, by), loader: "ts" }
    })
  },
})

const make = async (name, entry, { banner, minify = false, shared = false }) => {
  await esbuild.build({
    entryPoints: [entry],
    outfile: join(here, "../site/assets/js", name),
    absWorkingDir: from, // so that the comments in the result name files of the original
    bundle: true,
    format: "esm",
    target: "es2022",
    minify,
    minifySyntax: true,
    legalComments: "inline",
    charset: "utf8",
    nodePaths: [join(from, "node_modules")],
    loader: { ".css": "empty" }, // Lenis's few rules are in main.css
    banner: { js: `/* ${banner} Made with build.mjs in ${HOME}. Licenses: assets/js/LICENSES.txt. */` },
    define: {
      "import.meta.env.DEV": "false",
      "import.meta.env.SSR": "false",
      __PREFETCH_DISABLED__: "false",
      __PREFETCH_PREFETCH_ALL__: "true",
      __PREFETCH_DEFAULT_STRATEGY__: '"hover"',
      __EXPERIMENTAL_CLIENT_PRERENDER__: "false",
    },
    plugins: [plugin(shared)],
  })
  const file = join(here, "../site/assets/js", name)
  writeFileSync(file, readFileSync(file, "utf8").replace(/^\/\/ (?:\.\.\/)+.*?scripts\/src\//gm, "// scripts/src/"))
}
await make("page-transitions.js", join(here, "src/page-transitions.js"), { banner: "The page transitions: Interlude by Codrops, on Astro's client router. MIT." })
await make("smooth-scroll.js", join(original, "scripts/smooth-scroll.ts"), { banner: "Smooth scrolling: Lenis by darkroom.engineering, and the original's settings for it. MIT." })
await make("embla-carousel.js", join(here, "src/product-rows.js"), { banner: "Embla Carousel by David Jerleke, and its wheel gestures plugin by Felix Leupold. MIT.", minify: true })
await make("webgl-transitions.js", join(here, "src/webgl-transitions.js"), { banner: "The page transitions drawn with WebGL, by Codrops, and three.js. MIT.", minify: true, shared: true })
