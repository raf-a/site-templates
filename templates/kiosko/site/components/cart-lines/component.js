// The rows of the cart, in the drawer and on the cart page. Each product of the shop has its row in the template; a row in the table is a copy.
customElements.define(
  "cart-lines",
  class extends HTMLElement {
    connectedCallback() {
      this.stop = shop.watch(() => this.draw())
      this.draw()
    }
    disconnectedCallback() {
      this.stop?.()
    }
    row(slug) {
      const row = document.importNode(this.querySelector("template").content.querySelector(`[data-line="${CSS.escape(slug)}"]`), true)
      const { title } = shop.products.get(slug)
      for (const el of row.querySelectorAll("[aria-label]")) el.ariaLabel = el.ariaLabel.replace("%", () => title)
      const input = row.querySelector("input")
      const [minus, plus] = row.querySelectorAll(".wc-block-components-quantity-selector__button")
      const say = (what, value) => {
        const status = this.querySelector("[role=status]")
        status.textContent = status.dataset[what].replace("%", () => value)
      }
      const set = (value) => {
        const before = shop.count(slug)
        const now = Math.min(9999, Math.max(1, Math.round(value) || 1))
        if (now === before) return
        shop.set(slug, now)
        say(now > before ? "more" : "less", now)
      }
      input.addEventListener("change", () => {
        set(Number(input.value))
        this.draw()
      })
      minus.addEventListener("click", () => set(Number(input.value) - 1))
      plus.addEventListener("click", () => set(Number(input.value) + 1))
      row.querySelector(".wc-block-cart-item__remove-link").addEventListener("click", () => {
        say("gone", title)
        shop.set(slug, 0)
        this.querySelector("table").focus({ preventScroll: true })
      })
      return row
    }
    draw() {
      const body = this.querySelector("tbody")
      const old = new Map([...body.children].map((row) => [row.dataset.line, row]))
      for (const { slug, quantity, product } of shop.lines()) {
        const row = old.get(slug) ?? body.appendChild(this.row(slug))
        old.delete(slug)
        row.querySelector("input").value = quantity
        row.querySelector(".wc-block-components-quantity-selector__button--minus").disabled = quantity <= 1
        row.querySelector("[data-total]").textContent = shop.money(product.price * quantity)
        const more = row.querySelector("[data-more]")
        if (!more) continue
        row.querySelector("[data-save]").textContent = shop.money(product.regular - product.price)
        row.querySelector("[data-save-all]").textContent = shop.money((product.regular - product.price) * quantity)
        more.hidden = quantity < 2
      }
      for (const row of old.values()) row.remove()
    }
  },
)
