// Stars and buttons of the newest products.
customElements.define(
  "new-products",
  class extends HTMLElement {
    connectedCallback() {
      for (const row of this.querySelectorAll("[data-product]")) {
        const { stars, reviews } = shop.products.get(row.dataset.product)
        const rating = row.querySelector(".wc-block-grid__product-rating")
        if (reviews) {
          const label = rating.firstElementChild
          label.ariaLabel = label.dataset.label.replace("%", stars.toFixed(2))
          label.querySelector("[data-average]").textContent = stars.toFixed(2)
          label.querySelector("[data-number]").textContent = reviews
          label.firstElementChild.style.width = `${stars * 20}%`
          rating.hidden = false
        }
        row.querySelector("button").addEventListener("click", () => {
          shop.add(row.dataset.product, 1)
          scrollTo({ top: 0, behavior: "instant" })
        })
      }
    }
  },
)
