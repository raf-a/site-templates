// A small animation engine, written for this template. It stands in for GSAP, which the original uses:
// GSAP's own license is not an open one, so its files are not passed on here.
// It knows only what the page transitions ask for, under the same names (`gsap.to`, `fromTo`, `timeline`…),
// so their code is the original's, unchanged. Durations, positions and eases mean the same.

// --- Eases: 0 to 1 in, 0 to 1 out ---

const curve = (into) => ({
  in: into,
  out: (p) => 1 - into(1 - p),
  inOut: (p) => (p < 0.5 ? into(p * 2) / 2 : 1 - into((1 - p) * 2) / 2),
})
const CURVES = {
  power1: curve((p) => p ** 2),
  power2: curve((p) => p ** 3),
  power3: curve((p) => p ** 4),
  power4: curve((p) => p ** 5),
  // Bent a little at its start, so that it begins at exactly 0.
  expo: curve((p) => 2 ** (10 * (p - 1)) * p + p ** 6 * (1 - p)),
}
const easeOf = (ease = "power1.out") => {
  if (typeof ease === "function") return ease
  const steps = /^steps\((\d+)\)$/.exec(ease)
  if (steps) return (p) => Math.min(1, Math.floor((Number(steps[1]) + 1) * p) / Number(steps[1]))
  const [name, way = "out"] = ease.split(".")
  return CURVES[name]?.[way] ?? ((p) => p) // "none"
}

// --- The clock: one frame loop for everything ---

const running = new Set()
const listeners = new Set()
let frame = 0
let last = 0
/** Time that was lost to a busy page (the swap of a page): animations wait for it instead of jumping. */
let lost = 0
const LAG = 500 // ms between two frames that count as a hiccup…
const LAG_AS = 33 // …which then counts as this long
const clock = () => (performance.now() - lost) / 1000

const tick = () => {
  const now = performance.now()
  if (now - last > LAG) lost += now - last - LAG_AS
  last = now
  frame = requestAnimationFrame(tick)
  const time = clock()
  for (const animation of [...running]) animation.advance(time)
  for (const listener of [...listeners]) listener()
  if (!running.size && !listeners.size) {
    cancelAnimationFrame(frame)
    frame = 0
  }
}
const wake = () => {
  if (frame) return
  last = performance.now()
  frame = requestAnimationFrame(tick)
}

// --- What can be animated on an element ---

const TRANSFORMS = { x: 0, y: 0, xPercent: 0, yPercent: 0, scale: 1, scaleX: 1, scaleY: 1, rotation: 0 }
const poses = new WeakMap()
/** Where an element is moved to, as numbers. Read from its style the first time. */
const poseOf = (el) => {
  let pose = poses.get(el)
  if (!pose) {
    pose = { ...TRANSFORMS }
    const now = getComputedStyle(el).transform
    if (now && now !== "none") {
      const m = new DOMMatrixReadOnly(now)
      Object.assign(pose, { x: m.e, y: m.f, scaleX: Math.hypot(m.a, m.b), scaleY: Math.hypot(m.c, m.d), rotation: (Math.atan2(m.b, m.a) * 180) / Math.PI })
    }
    poses.set(el, pose)
  }
  return pose
}
const move = (el) => {
  const { x, y, xPercent, yPercent, scale, scaleX, scaleY, rotation } = poses.get(el)
  const parts = []
  if (xPercent || yPercent) parts.push(`translate(${xPercent}%, ${yPercent}%)`)
  parts.push(`translate(${x}px, ${y}px)`)
  if (rotation) parts.push(`rotate(${rotation}deg)`)
  if (scale * scaleX !== 1 || scale * scaleY !== 1) parts.push(`scale(${scale * scaleX}, ${scale * scaleY})`)
  el.style.transform = parts.join(" ")
}

const isElement = (target) => target instanceof Element
const read = (target, key) => {
  if (!isElement(target)) return target[key]
  if (key in TRANSFORMS) return poseOf(target)[key]
  const style = getComputedStyle(target)
  return key.startsWith("--") ? style.getPropertyValue(key) : style[key]
}
const write = (target, key, value) => {
  if (!isElement(target)) target[key] = value
  else if (key in TRANSFORMS) {
    poseOf(target)[key] = value
    move(target)
  } else if (key.startsWith("--")) target.style.setProperty(key, value)
  else target.style[key] = key === "borderRadius" && typeof value === "number" ? `${value}px` : value
}

const NUMBER = /-?\d*\.?\d+(?:e-?\d+)?/g
/** From one value to another: numbers, or texts with the same numbers in them (`inset(100% 0% 0% 0%)`). */
const between = (from, to) => {
  if (typeof to === "number") {
    const start = parseFloat(from) || 0
    return (p) => start + (to - start) * p
  }
  const starts = String(from).match(NUMBER) ?? []
  const ends = String(to).match(NUMBER) ?? []
  if (starts.length !== ends.length) return () => to
  const words = String(to).split(NUMBER)
  return (p) => words.map((word, i) => (i < ends.length ? word + (Number(starts[i]) + (ends[i] - starts[i]) * p) : word)).join("")
}

// --- Animations ---

const SETTINGS = new Set(["duration", "delay", "ease", "stagger", "repeat", "yoyo", "onUpdate", "onComplete", "clearProps", "defaults"])
const listOf = (targets) => (targets == null ? [] : isElement(targets) || !(Symbol.iterator in Object(targets)) ? [targets] : [...targets])

class Animation {
  done = false
  waiting = []
  constructor(vars) {
    this.vars = vars
    this.delay = vars.delay ?? 0
  }
  /** Runs by itself, from now. The steps of a timeline are run by the timeline instead. */
  play() {
    // While the loop runs, the time is that of its last frame. The time now would count a hiccup against this animation too:
    // the next frame takes that time off the clock, and it would stand still for as long.
    this.began = frame ? (last - lost) / 1000 : clock()
    running.add(this)
    wake()
    return this
  }
  advance(now) {
    this.elapsed = now - this.began
    if (this.elapsed >= this.delay) this.seek(this.elapsed - this.delay)
  }
  /** Seconds into it, without its delay. */
  time() {
    return Math.min(Math.max((this.elapsed ?? 0) - this.delay, 0), this.length)
  }
  finish() {
    if (this.done) return
    this.done = true
    running.delete(this)
    this.vars.onComplete?.()
    for (const settled of this.waiting) settled()
  }
  kill() {
    running.delete(this)
    return this
  }
  /** `await animation`: waits for its end. One that is stopped never ends. */
  then(resolve, reject) {
    return new Promise((settled) => {
      if (this.done) settled()
      else this.waiting.push(settled)
    }).then(() => resolve?.(), reject)
  }
}

class Tween extends Animation {
  constructor(targets, vars, from) {
    super(vars)
    const { stagger = 0 } = vars
    const each = typeof stagger === "number" ? stagger : stagger.each
    const list = listOf(targets)
    this.duration = vars.duration ?? 0.5
    this.ease = easeOf(vars.ease)
    this.items = list.map((target, i) => ({ target, wait: each * (stagger.from === "end" ? list.length - 1 - i : i) }))
    const once = this.duration + Math.max(0, ...this.items.map((item) => item.wait))
    this.length = vars.repeat === -1 ? Infinity : once * ((vars.repeat ?? 0) + 1)
    this.from = from
    // What it starts from is there at once, before the first frame.
    if (from) for (const { target } of this.items) for (const key in from) if (!SETTINGS.has(key)) this.apply(target, key, between(from[key], vars[key] ?? from[key])(0))
  }
  apply(target, key, value) {
    write(target, key, value)
  }
  /** The start and end of everything it changes, read when it first runs. */
  prepare(item) {
    item.changes = Object.keys(this.vars)
      .filter((key) => !SETTINGS.has(key))
      .map((key) => [key, between(this.from && key in this.from ? this.from[key] : read(item.target, key), this.vars[key])])
  }
  seek(time) {
    if (this.done) return
    const ended = time >= this.length
    for (const item of this.items) {
      if (time < item.wait) continue
      if (!item.changes) this.prepare(item)
      let local = Math.min(time, this.length) - item.wait
      if (this.vars.repeat) {
        // The last turn has an end: without this it would jump back to its start there.
        const turn = Math.min(Math.floor(local / this.duration), this.vars.repeat < 0 ? Infinity : this.vars.repeat)
        local -= turn * this.duration
        if (this.vars.yoyo && turn % 2) local = this.duration - local
      }
      const p = this.duration ? Math.min(local / this.duration, 1) : 1
      const eased = this.ease(p)
      for (const [key, at] of item.changes) this.apply(item.target, key, at(eased))
    }
    this.vars.onUpdate?.()
    if (!ended) return
    // Hands the page back to its own CSS.
    for (const name of this.vars.clearProps?.split(",") ?? []) {
      for (const { target } of this.items) {
        target.style.removeProperty(name.trim())
        if (name.trim() === "transform") poses.delete(target)
      }
    }
    this.finish()
  }
  release(targets) {
    this.items = this.items.filter((item) => !targets.has(item.target))
  }
}

class Timeline extends Animation {
  steps = []
  length = 0
  #put(step, at = this.length) {
    this.steps.push({ step, at })
    this.length = Math.max(this.length, at + (step.delay ?? 0) + (step.length ?? 0))
    return this
  }
  to(targets, vars, at) {
    return this.#put(new Tween(targets, { ...this.vars.defaults, ...vars }), at)
  }
  fromTo(targets, from, to, at) {
    return this.#put(new Tween(targets, { ...this.vars.defaults, ...to }, from), at)
  }
  set(targets, vars, at) {
    return this.#put(new Tween(targets, { ...vars, duration: 0 }), at)
  }
  add(call, at) {
    return this.#put({ call }, at)
  }
  seek(time) {
    if (this.done) return
    for (const entry of this.steps) {
      const { step, at } = entry
      const local = time - at - (step.delay ?? 0)
      if (local < 0 || entry.over) continue
      if (step.call) {
        entry.over = true
        step.call()
      } else {
        step.seek(local)
        entry.over = step.done
      }
    }
    if (time >= this.length) this.finish()
  }
  release(targets) {
    for (const { step } of this.steps) step.release?.(targets)
  }
}

export const gsap = {
  core: { Animation, Tween, Timeline },
  to: (targets, vars) => new Tween(targets, vars).play(),
  fromTo: (targets, from, to) => new Tween(targets, to, from).play(),
  set: (targets, vars) => new Tween(targets, { ...vars, duration: 0 }).seek(0),
  timeline: (vars = {}) => new Timeline(vars).play(),
  killTweensOf(targets) {
    const all = new Set(listOf(targets))
    for (const animation of running) animation.release(all)
  },
  ticker: {
    add(listener) {
      listeners.add(listener)
      wake()
    },
    remove: (listener) => listeners.delete(listener),
  },
}
