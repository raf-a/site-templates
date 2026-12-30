// The form of a product: puts it in the cart and says so above the product.
customElements.define(
  "add-to-cart",
  class extends HTMLElement {
    connectedCallback() {
      const form = this.querySelector("form")
      form.addEventListener("submit", (event) => {
        event.preventDefault()
        const quantity = Number(form.elements.quantity.value)
        shop.add(form.dataset.product, quantity)
        const place = document.querySelector("[data-notices]")
        const notice = place.querySelector("template").content.cloneNode(true)
        const text = notice.querySelector("[data-text]")
        text.textContent = (quantity === 1 ? text.dataset.one : text.dataset.many).replace("#", quantity).replace("%", () => form.dataset.title)
        place.querySelector(".woocommerce-notices-wrapper")?.remove()
        place.append(notice)
        scrollTo({ top: 0, behavior: "instant" })
      })
    }
  },
)
