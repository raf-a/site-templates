// The transitions, by name. In place of the original's `src/lib/interlude/registry.ts`, which lists the files of a folder while
// the site is built: the plain ones are in this file, and those drawn with WebGL come with three.js, in a file of their own.
import carousel from "@original/transitions/carousel"
import circle from "@original/transitions/circle"
import columns from "@original/transitions/columns"
import corner from "@original/transitions/corner"
import cube from "@original/transitions/cube"
import curtain from "@original/transitions/curtain"
import frame from "@original/transitions/frame"
import loadingCurtain from "@original/transitions/loading-curtain"
import peel from "@original/transitions/peel"
import slices from "@original/transitions/slices"
import slideOver from "@original/transitions/slide-over"
import stack from "@original/transitions/stack"
import tear from "@original/transitions/tear"
import typewriter from "@original/transitions/typewriter"
import wipe from "@original/transitions/wipe"
import { gsap } from "gsap"
import * as interlude from "@original/lib/interlude/index"
import * as oldPage from "@original/lib/interlude/old-page"
import { site } from "./settings.js"

export const NONE = "none"

const plain = new Map([carousel, circle, columns, corner, cube, curtain, frame, loadingCurtain, peel, slices, slideOver, stack, tear, typewriter, wipe].map((t) => [t.name, t]))
const webgl = new Set(["channel", "dissolve", "dither", "ink", "particles", "spiral", "velvet"])
/** The file with the WebGL transitions: a link in the head of the page, as only links there follow a file's published name. */
const file = document.querySelector('link[rel="webgl-transitions"]')?.href
// What the two files share.
window.isleThorne = { gsap, interlude, oldPage, site }

const loaded = new Map()
const warned = new Set()

export const hasTransition = (name) => plain.has(name) || webgl.has(name)

/** Loads a transition by name. `undefined` if there's none, or if it fails to load. */
export function loadTransition(name) {
  if (plain.has(name)) return Promise.resolve(plain.get(name))
  if (loaded.has(name)) return loaded.get(name)
  if (!webgl.has(name) || !file) {
    if (name !== NONE && !warned.has(name)) {
      warned.add(name)
      console.warn(`[interlude] There is no transition named "${name}".`)
    }
    return Promise.resolve(undefined)
  }
  const pending = import(file)
    .then(({ load }) => load(name))
    .then((module) => module.default)
    .catch((error) => {
      console.error(`[interlude] Couldn't load the "${name}" transition.`, error)
      loaded.delete(name) // let a later navigation try again
      return undefined
    })
  loaded.set(name, pending)
  return pending
}
