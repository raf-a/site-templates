// A row of photos: endless, and dragged by mouse, finger or trackpad, with momentum. Built on Embla Carousel
// (assets/js/embla-carousel.js), with its plugin for two-finger swipes on trackpads.
//
// Without scripts the row scrolls sideways natively (`scroll-row`). Once it starts here it gets `data-ready`, which hands the
// scrolling over to Embla.
const OPTIONS = {
  loop: true, // endless: after the last photo comes the first again
  dragFree: true, // a throw glides on and stays where it lands. `false` snaps a photo to that edge instead
  align: "start", // where the first photo sits: on the edge the text starts at
  duration: 30, // how long a glide takes to settle: higher is slower (Embla's default: 25)
}
const REDUCED_DURATION = 15 // with reduced motion: a shorter glide

customElements.define(
  "product-row",
  class extends HTMLElement {
    connectedCallback() {
      this.gone = new AbortController()
      if (window.EmblaCarousel) this.start()
      else addEventListener("embla-ready", () => this.start(), { once: true, signal: this.gone.signal })
    }
    start() {
      const viewport = this.querySelector("[data-carousel]")
      if (!viewport) return
      const { EmblaCarousel } = window
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
      // The row may have been scrolled natively before this ran: start from the first photo.
      viewport.scrollLeft = 0
      viewport.setAttribute("data-ready", "")
      this.row = EmblaCarousel(viewport, { ...OPTIONS, direction: getComputedStyle(viewport).direction, ...(reduced && { duration: REDUCED_DURATION }) }, [EmblaCarousel.WheelGesturesPlugin()])
    }
    disconnectedCallback() {
      this.gone?.abort()
      this.row?.destroy()
    }
  },
)
