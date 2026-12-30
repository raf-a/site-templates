// Takes away what the styles hide: products that share nothing with this one, a second tile of the same, and those after the fifth.
customElements.define(
  "related-products",
  class extends HTMLElement {
    connectedCallback() {
      for (const tile of this.querySelectorAll(".product-tile ~ .product-tile")) tile.remove()
      const rows = [...this.querySelectorAll("li")]
      const empty = rows.filter((row) => !row.querySelector(".product-tile"))
      for (const row of empty) row.remove()
      const kept = rows.filter((row) => !empty.includes(row))
      for (const row of kept.slice(5)) row.remove()
      this.hidden = !kept.length
    }
  },
)
