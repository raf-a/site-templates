// The number of columns on the wall, shared by the size slider and the wall.
;(() => {
  // From the settings "Wall of photographs", in the attributes of this script: from which width of the screen on, then the
  // fewest columns, the most, and how many at first.
  const { dataset } = document.currentScript
  const tiers = JSON.parse(dataset.tiers).map(([minWidth, min, max, initial]) => ({ minWidth, min, max, initial }))
  const remember = dataset.remember !== undefined && dataset.remember !== "false"
  const storageKey = "unframed-columns"
  const root = document.documentElement
  const listeners = new Set()

  const tierIndex = () => tiers.reduce((match, tier, index) => (window.innerWidth >= tier.minWidth ? index : match), 0)

  let saved = {}
  if (remember) {
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) || "{}") ?? {}
    } catch {}
  }

  let tier = tierIndex()

  const clamp = (value) => Math.min(Math.max(Math.round(value), tiers[tier].min), tiers[tier].max)

  let count = clamp(Number(saved[tier]) || tiers[tier].initial)

  // Set before the first paint, so a remembered count never shows the default first.
  root.style.setProperty("--cols", String(count))

  const getCount = () => count
  const getRange = () => tiers[tier]

  const apply = (next, options) => {
    count = next
    root.style.setProperty("--cols", String(count))
    listeners.forEach((listener) => listener({ count, ...options }))
  }

  /** Changes the count and remembers it for this screen width. False if nothing changed. */
  const setCount = (value, focus) => {
    const next = clamp(value)
    if (next === count) return false
    apply(next, { animate: true, focus })
    if (remember) {
      saved[tier] = count
      try {
        localStorage.setItem(storageKey, JSON.stringify(saved))
      } catch {}
    }
    return true
  }

  const onCountChange = (listener) => {
    listeners.add(listener)
  }

  window.addEventListener(
    "resize",
    () => {
      const next = tierIndex()
      if (next === tier) return
      tier = next
      apply(clamp(Number(saved[tier]) || tiers[tier].initial), { animate: false })
    },
    { passive: true },
  )

  window.photoColumns = { getCount, getRange, setCount, onCountChange }
})()
