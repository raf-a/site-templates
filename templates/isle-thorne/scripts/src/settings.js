// The original keeps its settings in `src/interlude.config.ts` and `src/config/site.ts`. Here a person chooses them
// in the editor (Site: "Page transition", "Loading screen"…), and the layout writes them on the layer of the transitions.
const { dataset } = document.querySelector("[data-interlude]") ?? { dataset: {} }

export const interlude = {
  defaultTransition: dataset.usual || "loading-curtain",
  minCoverTime: Number(dataset.hold) || 0,
  revealOnLoad: "intro" in dataset ? { transition: dataset.intro || dataset.usual || "loading-curtain", minCoverTime: Number(dataset.introHold) || 0 } : false,
  reducedMotion: "none",
  mediaTimeout: 1500,
}

export const site = {
  name: dataset.name ?? "",
  tagline: dataset.tagline ?? "",
  since: dataset.since ?? "",
  /** What the transition "particles" spells. */
  word: dataset.word || dataset.name || "",
}
