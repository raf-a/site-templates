// The empty cart stands in the page; what is in the cart comes in its place. On a phone the button stays at the bottom until its own place is in view.
customElements.define(
  "shopping-cart",
  class extends HTMLElement {
    connectedCallback() {
      this.stop = shop.watch(() => this.draw())
      this.draw()
    }
    disconnectedCallback() {
      this.stop?.()
      this.watch?.disconnect()
    }
    draw() {
      const filled = shop.count() > 0
      this.empty ??= this.querySelector("[data-empty]")
      if (filled) this.empty.remove()
      else if (!this.empty.isConnected) this.firstElementChild.append(this.empty)
      const now = this.querySelector(".cart-size")
      if (!filled) {
        this.watch?.disconnect()
        now?.remove()
        this.querySelector(".wc-block-cart__sticky")?.remove()
        return
      }
      if (now) return
      this.firstElementChild.append(document.importNode(this.querySelector("template[data-filled]").content, true))
      const sticky = this.querySelector(".wc-block-cart__sticky")
      this.watch = new IntersectionObserver(([entry]) => {
        sticky.hidden = entry.isIntersecting || entry.boundingClientRect.top < 0
      })
      this.watch.observe(this.querySelector(".wc-block-cart__submit"))
    }
  },
)
