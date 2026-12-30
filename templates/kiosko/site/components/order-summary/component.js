// What is ordered, beside the checkout. On a narrow screen it starts folded.
customElements.define(
  "order-summary",
  class extends HTMLElement {
    connectedCallback() {
      this.button = this.querySelector("button")
      this.panel ??= this.querySelector(".wc-block-components-panel__content")
      const fold = (open) => {
        this.button.setAttribute("aria-expanded", open)
        if (open) this.button.parentElement.after(this.panel)
        else this.panel.remove()
      }
      fold((this.closest(".checkout-size") ?? document.documentElement).clientWidth > 700)
      this.button.addEventListener("click", () => fold(!this.panel.isConnected))
      this.stop = shop.watch(() => this.draw())
      this.draw()
    }
    disconnectedCallback() {
      this.stop?.()
    }
    draw() {
      const rows = this.querySelector("template").content
      this.panel.firstElementChild.replaceChildren(
        ...shop.lines().map(({ slug, quantity, product }) => {
          const row = document.importNode(rows.querySelector(`[data-line="${CSS.escape(slug)}"]`), true)
          const total = shop.money(product.price * quantity)
          row.querySelector("[data-quantity]").textContent = quantity
          const items = row.querySelector("[data-items]")
          items.textContent = quantity === 1 ? items.dataset.one : items.dataset.many.replace("%", quantity)
          const spoken = row.querySelector("[data-spoken]")
          spoken.textContent = `${(quantity === 1 ? spoken.dataset.one : spoken.dataset.many.replace("#", quantity)).replace("%", () => product.title)} ${total}`
          row.querySelector("[data-total]").textContent = total
          return row
        }),
      )
    }
  },
)
