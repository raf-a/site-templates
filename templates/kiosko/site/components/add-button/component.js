// "Add to cart" under a product: puts one in the cart, says how many are in it, and shows the link to the cart.
customElements.define(
  "add-button",
  class extends HTMLElement {
    connectedCallback() {
      const button = this.querySelector("button")
      const text = button.querySelector("span")
      const first = text.textContent
      const { product, added } = button.dataset
      const words = () => {
        const count = shop.count(product)
        return count ? added.replace("%", count) : first
      }
      text.textContent = words()
      const swap = () => {
        if (text.textContent === words()) return
        text.classList.add("is-leaving")
        const enter = () => {
          text.textContent = words()
          text.classList.replace("is-leaving", "is-coming")
          text.addEventListener("animationend", () => text.classList.remove("is-coming"), { once: true })
        }
        // Without animations there is no end to wait for.
        if (text.getAnimations().length) text.addEventListener("animationend", enter, { once: true })
        else enter()
      }
      button.addEventListener("click", () => {
        shop.add(product, 1)
        this.querySelector("[data-view]").hidden = false
      })
      this.stop = shop.watch(swap)
    }
    disconnectedCallback() {
      this.stop?.()
    }
  },
)
