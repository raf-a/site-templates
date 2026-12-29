// The header leaves when the page scrolls down and comes back when it scrolls up.
customElements.define(
  "site-header",
  class extends HTMLElement {
    connectedCallback() {
      const header = this.querySelector(".site-header")

      if (header) {
        let ticking = false
        let lastY = window.scrollY

        const update = () => {
          const y = window.scrollY
          const past = y > header.offsetHeight

          if (y <= 8) {
            header.classList.remove("is-pinned", "is-hidden")
          } else if (y < lastY && past) {
            if (!header.classList.contains("is-pinned")) {
              // Land hidden first, so the bar slides in rather than popping.
              header.classList.add("is-pinned", "is-hidden")
              void header.getBoundingClientRect()
            }
            header.classList.remove("is-hidden")
          } else if (y > lastY && past && !header.querySelector(":focus-visible, :active")) {
            header.classList.add("is-hidden")
          }

          lastY = y
          ticking = false
        }

        update()

        window.addEventListener(
          "scroll",
          () => {
            if (ticking) return
            ticking = true
            window.requestAnimationFrame(update)
          },
          { passive: true },
        )
      }
    }
  },
)
