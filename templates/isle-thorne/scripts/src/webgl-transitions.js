// The transitions drawn with WebGL, and three.js. Loaded only when one of them is about to play.
// Each is set up when it is first asked for, as preparing its shaders takes a moment.
const all = {
  channel: () => import("@original/transitions/channel"),
  dissolve: () => import("@original/transitions/dissolve"),
  dither: () => import("@original/transitions/dither"),
  ink: () => import("@original/transitions/ink"),
  particles: () => import("@original/transitions/particles"),
  spiral: () => import("@original/transitions/spiral"),
  velvet: () => import("@original/transitions/velvet"),
}
export const load = (name) => all[name]()
