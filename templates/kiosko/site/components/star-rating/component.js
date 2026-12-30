// The average and the number of the reviews of a product.
customElements.define(
  "star-rating",
  class extends HTMLElement {
    connectedCallback() {
      const box = this.firstElementChild
      const { stars, reviews } = shop.products.get(box.dataset.product)
      if (!reviews) return
      const row = box.querySelector("[role=img]")
      row.ariaLabel = row.dataset.label.replace("%", stars.toFixed(2))
      row.querySelector("[data-average]").textContent = stars.toFixed(2)
      row.querySelector("[data-number]").textContent = reviews
      row.firstElementChild.style.width = `${stars * 20}%`
      const link = box.querySelector("a")
      link.textContent = (reviews === 1 ? link.dataset.one : link.dataset.many).replace("%", reviews)
      box.hidden = false
    }
  },
)
