// Coupon, subtotal, discount and total, beside the cart and the checkout.
customElements.define(
  "cart-totals",
  class extends HTMLElement {
    connectedCallback() {
      const box = this.querySelector(".wc-block-components-totals-coupon")
      const link = box.querySelector("a")
      const content = box.querySelector("template").content.firstElementChild
      const form = content.querySelector("form")
      const input = form.querySelector("input")
      const error = content.querySelector(".wc-block-components-validation-error")
      const say = (text) => {
        error.hidden = !text
        error.firstElementChild.textContent = text
        input.parentElement.classList.toggle("has-error", !!text)
        input.setAttribute("aria-invalid", !!text)
      }
      link.addEventListener("click", (event) => {
        event.preventDefault()
        link.replaceWith(content)
        input.focus()
      })
      input.addEventListener("input", () => say(""))
      form.addEventListener("submit", (event) => {
        event.preventDefault()
        const code = input.value.trim()
        if (!code) return say(box.dataset.blank)
        const answer = shop.addCode(code)
        if (answer !== "added") {
          say(box.dataset[answer].replace("%", () => code))
          return input.focus()
        }
        dispatchEvent(new CustomEvent("coupon-notice", { detail: { code: code.toLowerCase(), what: "added" } }))
        input.value = ""
        content.replaceWith(link)
      })
      this.stop = shop.watch(() => this.draw())
      this.draw()
    }
    disconnectedCallback() {
      this.stop?.()
    }
    draw() {
      const { subtotal, discount, total } = shop.totals()
      const put = (name, amount) => (this.querySelector(`[data-sum=${name}]`).textContent = shop.money(amount))
      put("subtotal", subtotal)
      put("total", total)
      const row = this.querySelector("[data-discount]")
      const codes = shop.codes()
      row.hidden = !codes.length
      this.querySelector("[data-sum=discount]").textContent = codes.length ? shop.money(-discount) : ""
      row.querySelector("ul").replaceChildren(
        ...codes.map((code) => {
          const chip = row.querySelector("template").content.firstElementChild.cloneNode(true)
          const [shown, spoken, remove] = chip.children
          shown.textContent = code
          spoken.textContent = spoken.dataset.spoken.replace("%", () => code)
          remove.setAttribute("aria-label", remove.dataset.label.replace("%", () => code))
          remove.addEventListener("click", () => {
            shop.removeCode(code)
            dispatchEvent(new CustomEvent("coupon-notice", { detail: { code, what: "removed" } }))
          })
          return chip
        }),
      )
    }
  },
)
