// A product's photos: from 1024px, the slideshow's buttons, small pictures and arrow keys. It wraps around at both ends.
// Without scripts, the first photo shows and the small pictures are plain pictures.
customElements.define(
  "product-gallery",
  class extends HTMLElement {
    connectedCallback() {
      const gallery = this.querySelector("[data-gallery]")
      const row = this.querySelector("[data-gallery-thumbs]")
      if (!gallery || !row || this.ready) return
      this.ready = true

      const slides = [...gallery.querySelectorAll("[data-gallery-slide]")]
      const steps = [...gallery.querySelectorAll("[data-gallery-step]")]
      const thumbs = [...row.querySelectorAll("button")]
      const status = gallery.querySelector("[data-gallery-status]")
      const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)")
      const say = (text, index) => text.replace("%", index + 1).replace("$", slides.length)
      const rtl = () => getComputedStyle(this).direction === "rtl"
      let current = 0

      /** Shows photo `index`, wrapping around at both ends. */
      const show = (index) => {
        current = (index + slides.length) % slides.length
        slides.forEach((slide, i) => slide.toggleAttribute("data-current", i === current))
        thumbs.forEach((thumb, i) => {
          if (i === current) thumb.setAttribute("aria-current", "true")
          else thumb.removeAttribute("aria-current")
        })
        status.textContent = say(status.dataset.galleryStatus, current)
        revealThumb(thumbs[current])
      }
      /** Scrolls the row just enough for the current small picture to be in full view. */
      const revealThumb = (thumb) => {
        const box = thumb.getBoundingClientRect()
        const view = row.getBoundingClientRect()
        // The row runs to the screen's edge, past its 12px padding at the end.
        const end = parseFloat(getComputedStyle(row).paddingInlineEnd)
        const left = view.left + (rtl() ? end : 0)
        const right = view.right - (rtl() ? 0 : end)
        const offset = box.left < left ? box.left - left : Math.max(0, box.right - right)
        if (offset) row.scrollBy({ left: offset, behavior: reducedMotion.matches ? "auto" : "smooth" })
      }

      for (const step of steps) {
        step.hidden = false
        step.addEventListener("click", () => show(current + Number(step.dataset.galleryStep)))
      }
      thumbs.forEach((thumb, i) => {
        thumb.disabled = false
        thumb.setAttribute("aria-label", say(row.dataset.galleryThumbs, i))
        thumb.addEventListener("click", () => show(i))
      })

      // ← and →, while focus is on the big photo's halves or the small pictures.
      // On the small pictures, focus follows the photo showing.
      const onKey = (event) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
        if (!step) return
        event.preventDefault()
        show(current + (rtl() ? -step : step))
        if (row.contains(document.activeElement)) thumbs[current].focus({ preventScroll: true })
      }
      gallery.addEventListener("keydown", onKey)
      row.addEventListener("keydown", onKey)
    }
  },
)
