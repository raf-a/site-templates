// The full-screen viewer for every photograph on the page. They sit side by side in a scroll-snapping track, so a swipe
// follows the finger. Each one has its own address (/#photo-name), and Back closes the viewer.
customElements.define(
  "photo-viewer",
  class extends HTMLElement {
    connectedCallback() {
      const dialog = this.querySelector("[data-viewer]")
      // The wall moves tiles into columns, so the order comes from the index.
      const tiles = [...document.querySelectorAll("[data-photo]")].sort(
        (a, b) => Number(a.dataset.index) - Number(b.dataset.index),
      )

      if (dialog && tiles.length) {
        const find = (name) => dialog.querySelector(`[data-viewer-${name}]`)
        const track = find("track")
        const ground = find("ground")
        const caption = find("caption")
        const counter = find("count")
        const root = document.documentElement
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
        const flight = { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }

        let index = 0
        // Where the track is heading: ahead of `index` while a step is still scrolling.
        let target = 0
        let stepping = false
        let closing = false

        const thumbs = tiles.map((tile) => tile.querySelector("img"))
        const slides = tiles.map((tile, at) => {
          const slide = document.createElement("div")
          const image = new Image()
          slide.className = "viewer-slide"
          slide.style.setProperty("--ratio", tile.style.getPropertyValue("--ratio"))
          image.alt = thumbs[at].alt
          image.draggable = false
          image.style.background = tile.style.background
          slide.append(image)
          track.append(slide)
          return { image, loaded: false }
        })

        /** Starts on the wall's own copy, then swaps in the large one once it is decoded. */
        const load = (at) => {
          const slide = slides[at]
          if (!slide || slide.loaded) return
          slide.loaded = true
          const { image } = slide
          const thumb = thumbs[at]
          if (thumb.complete && thumb.currentSrc) image.src = thumb.currentSrc

          const large = new Image()
          large.sizes = `${Math.ceil(image.offsetWidth) || window.innerWidth}px`
          large.srcset = thumb.getAttribute("srcset") ?? ""
          large.src = tiles[at].href
          large
            .decode()
            .then(() => (image.src = large.currentSrc))
            .catch(() => (slide.loaded = false))
        }

        const show = (at) => {
          index = at
          caption.textContent = tiles[at].dataset.caption ?? ""
          counter.textContent = `${at + 1} / ${tiles.length}`
          slides.forEach(({ image }, n) => {
            image.parentElement.inert = n !== at
          })
          ;[at, at + 1, at - 1].forEach(load)
          if (dialog.open) {
            history.replaceState(history.state, "", `#${tiles[at].dataset.photo}`)
          }
        }

        /** 1, or -1 where the photographs run from right to left. */
        const turn = () => (getComputedStyle(track).direction === "rtl" ? -1 : 1)

        const jump = (at, smooth) => {
          target = at
          stepping = smooth && !reduced.matches
          track.scrollTo({
            left: at * track.clientWidth * turn(),
            behavior: stepping ? "smooth" : "instant",
          })
        }

        const step = (by) => {
          const next = target + by
          const wrapped = (next + tiles.length) % tiles.length
          jump(wrapped, next === wrapped)
        }

        /** Moves a copy of the photograph between its place on the wall and the viewer. */
        const fly = async (at, from, to) => {
          const copy = new Image()
          copy.className = "viewer-flyer"
          copy.src = slides[at].image.currentSrc || slides[at].image.src
          copy.style.background = tiles[at].style.background
          copy.style.cssText += `left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px`
          dialog.append(copy)
          dialog.classList.add("is-flying")
          tiles[at].style.visibility = "hidden"
          const transform = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`
          await copy.animate([{ transform }, { transform: "none" }], flight).finished.catch(() => undefined)
          dialog.classList.remove("is-flying")
          tiles[at].style.visibility = ""
          copy.remove()
        }

        const open = (at, { push = true, animate = true } = {}) => {
          if (push) {
            // The wall may move while the viewer is open; Back must not scroll it away again.
            history.scrollRestoration = "manual"
            history.pushState({ viewer: true }, "", `#${tiles[at].dataset.photo}`)
          }
          root.classList.add("has-viewer")
          dialog.showModal()
          jump(at, false)
          show(at)
          if (!animate || reduced.matches) return
          ground.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" })
          fly(at, tiles[at].getBoundingClientRect(), slides[at].image.getBoundingClientRect())
        }

        const finish = () => {
          dialog.close()
          root.classList.remove("has-viewer")
          ground.style.opacity = ""
          slides[index].image.style.transform = ""
          tiles[index].style.visibility = ""
          tiles[index].focus({ preventScroll: true })
          history.scrollRestoration = "auto"
          closing = false
        }

        const close = async () => {
          if (closing || !dialog.open) return
          closing = true
          const tile = tiles[index]
          tile.classList.add("is-in", "is-still")
          tile.scrollIntoView({ block: "nearest", behavior: "instant" })
          if (!reduced.matches) {
            const from = slides[index].image.getBoundingClientRect()
            ground.animate([{ opacity: ground.style.opacity || 1 }, { opacity: 0 }], {
              duration: 300,
              easing: "ease-out",
              fill: "forwards",
            })
            await fly(index, from, tile.getBoundingClientRect())
            ground.getAnimations().forEach((animation) => animation.cancel())
          }
          finish()
        }

        /** Leaves through the history entry the viewer added, if it added one. */
        const leave = () => {
          if (closing) return
          if (history.state?.viewer) {
            history.back()
          } else {
            history.replaceState(null, "", location.pathname + location.search)
            close()
          }
        }

        const fromHash = () => tiles.findIndex(({ dataset }) => dataset.photo === decodeURIComponent(location.hash.slice(1)))

        window.addEventListener("popstate", () => {
          const at = fromHash()
          if (at < 0) close()
          else if (dialog.open) jump(at, false)
          else open(at, { push: false })
        })

        document.addEventListener("click", (event) => {
          if (event.defaultPrevented || event.button !== 0) return
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          const tile = event.target?.closest("[data-photo]")
          if (!tile || dialog.open) return
          event.preventDefault()
          open(tiles.indexOf(tile))
        })

        let queued = false
        track.addEventListener(
          "scroll",
          () => {
            if (queued || !dialog.open) return
            queued = true
            window.requestAnimationFrame(() => {
              queued = false
              const at = Math.round(Math.abs(track.scrollLeft) / track.clientWidth)
              if (Math.abs(Math.abs(track.scrollLeft) - target * track.clientWidth) < 2) stepping = false
              if (!stepping) target = at
              if (at !== index && tiles[at]) show(at)
            })
          },
          { passive: true },
        )
        track.addEventListener("touchstart", () => (stepping = false), { passive: true })
        window.addEventListener("resize", () => dialog.open && jump(index, false))

        dialog
          .querySelectorAll("[data-viewer-step]")
          .forEach((button) => button.addEventListener("click", () => step(Number(button.dataset.viewerStep))))
        find("close").addEventListener("click", leave)
        dialog.addEventListener("cancel", (event) => {
          event.preventDefault()
          leave()
        })
        // Chrome closes a dialog on a second Escape without asking.
        dialog.addEventListener("close", () => {
          if (root.classList.contains("has-viewer")) finish()
        })
        dialog.addEventListener("keydown", (event) => {
          const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
          if (!by) return
          event.preventDefault()
          step(by * turn())
        })

        /* With a mouse, each half of the stage steps that way. */
        const side = (event) => (event.clientX < window.innerWidth / 2 ? -1 : 1)
        if (window.matchMedia("(hover: hover)").matches) {
          track.addEventListener("pointermove", (event) => {
            track.style.cursor = side(event) < 0 ? "w-resize" : "e-resize"
          })
          track.addEventListener("click", (event) => step(side(event) * turn()))
        }

        /* Dragging down on a touch screen lets go of the photograph. */
        let drag

        track.addEventListener("pointerdown", (event) => {
          const zoomed = (window.visualViewport?.scale ?? 1) > 1.01
          drag =
            event.pointerType === "touch" && event.isPrimary && !zoomed && !closing
              ? { x: event.clientX, y: event.clientY, time: event.timeStamp, active: false }
              : undefined
        })
        track.addEventListener("pointermove", (event) => {
          if (!drag || !event.isPrimary) return
          const x = event.clientX - drag.x
          const y = event.clientY - drag.y
          if (!drag.active) {
            if (y < 8 || y < Math.abs(x)) return
            drag.active = true
            dialog.classList.add("is-dragging")
            track.setPointerCapture(event.pointerId)
            tiles[index].style.visibility = "hidden"
          }
          const pull = Math.max(y, 0) / window.innerHeight
          slides[index].image.style.transform = `translate(${x}px, ${Math.max(y, 0)}px) scale(${1 - pull * 0.4})`
          ground.style.opacity = String(Math.max(1 - pull * 1.6, 0.2))
        })
        const release = (event) => {
          if (!drag?.active) return (drag = undefined)
          dialog.classList.remove("is-dragging")
          const y = event.clientY - drag.y
          const speed = y / Math.max(event.timeStamp - drag.time, 1)
          drag = undefined
          if (event.type === "pointerup" && (y > 110 || (y > 30 && speed > 0.5))) return leave()

          const { image } = slides[index]
          image.animate([{ transform: image.style.transform }, { transform: "none" }], flight)
          image.style.transform = ""
          ground.style.opacity = ""
          tiles[index].style.visibility = ""
        }
        track.addEventListener("pointerup", release)
        track.addEventListener("pointercancel", release)

        const linked = fromHash()
        if (linked >= 0) open(linked, { push: false, animate: false })
      }
    }
  },
)
