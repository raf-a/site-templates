// The number at the cart icon, and the drawer it opens.
const OVERLAY = "wc-block-components-drawer__screen-overlay"

customElements.define(
  "mini-cart",
  class extends HTMLElement {
    connectedCallback() {
      this.button = this.querySelector(".wc-block-mini-cart__button")
      this.overlay = this.querySelector("[data-drawer]")
      this.drawer = this.overlay.firstElementChild
      this.contents = this.overlay.querySelector(".wp-block-woocommerce-mini-cart-contents")
      this.empty = this.overlay.querySelector("[data-empty]")
      this.button.addEventListener("click", () => this.open())
      this.overlay.querySelector(".wc-block-components-drawer__close").addEventListener("click", () => this.close())
      this.overlay.addEventListener("click", (event) => event.target === this.overlay && this.close())
      this.overlay.addEventListener("keydown", (event) => {
        if (event.key === "Escape") this.close()
        if (event.key !== "Tab") return
        const all = [...this.drawer.querySelectorAll("a[href]:not([tabindex='-1']), button:not([disabled]), input")]
        const [from, to] = event.shiftKey ? [all[0], all.at(-1)] : [all.at(-1), all[0]]
        if (document.activeElement !== from && document.activeElement !== this.drawer) return
        if (document.activeElement === this.drawer && !event.shiftKey) return
        event.preventDefault()
        to.focus()
      })
      this.stop = shop.watch(() => this.draw())
      this.draw()
    }
    disconnectedCallback() {
      this.stop?.()
    }
    get shown() {
      return !this.drawer.inert
    }
    open() {
      this.drawer.inert = false
      this.draw()
      document.body.classList.add("drawer-open")
      this.overlay.classList.remove(`${OVERLAY}--is-hidden`, `${OVERLAY}--with-slide-out`)
      this.overlay.classList.add(`${OVERLAY}--with-slide-in`)
      this.drawer.focus({ preventScroll: true })
    }
    close() {
      if (!this.shown) return
      this.drawer.inert = true
      document.body.classList.remove("drawer-open")
      this.overlay.classList.remove(`${OVERLAY}--with-slide-in`)
      this.overlay.classList.add(`${OVERLAY}--with-slide-out`, `${OVERLAY}--is-hidden`)
      this.button.focus({ preventScroll: true })
    }
    draw() {
      const count = shop.count()
      const { one, many } = this.button.dataset
      this.button.ariaLabel = count === 1 ? one : many.replace("%", count)
      this.querySelector(".wc-block-mini-cart__badge").textContent = count || ""
      if (count) this.empty.remove()
      else this.contents.prepend(this.empty)
      if (!this.shown) return
      const shopping = this.empty.querySelector("template")
      if (shopping) shopping.replaceWith(shopping.content.cloneNode(true))
      let filled = this.contents.querySelector(".wp-block-woocommerce-filled-mini-cart-contents-block")
      if (count && !filled) {
        this.contents.append(document.importNode(this.contents.querySelector("[data-filled]").content, true))
        filled = this.contents.lastElementChild
      }
      if (!count) filled?.remove()
      if (!count) return
      const words = filled.querySelector("[data-count]")
      words.textContent = count === 1 ? words.dataset.one : words.dataset.many.replace("%", count)
      filled.querySelector("[data-subtotal]").textContent = shop.money(shop.totals().subtotal)
    }
  },
)
