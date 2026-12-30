// Counts the products of the list and puts them in the order that was chosen. The order stands in the address (?orderby=price).
const ORDERS = {
  // Nothing counts what was sold: as in a new shop, the oldest product comes first.
  popularity: () => 0,
  rating: (a, b) => b.stars - a.stars || b.reviews - a.reviews,
  date: (a, b) => (a.date < b.date ? 1 : -1),
  price: (a, b) => a.price - b.price || (a.date < b.date ? 1 : -1),
  "price-desc": (a, b) => b.price - a.price,
}

customElements.define(
  "catalog-bar",
  class extends HTMLElement {
    connectedCallback() {
      this.list = document.querySelector("[data-products]")
      this.first = [...(this.list?.children ?? [])]
      const count = this.querySelector(".woocommerce-result-count")
      const form = this.querySelector("form")
      if (!this.first.length) {
        count.remove()
        form.parentElement.remove()
        return
      }
      count.textContent = this.first.length === 1 ? count.dataset.one : count.dataset.all.replace("%", this.first.length)
      // A long list shows one page (components/list-pages/component.js).
      this.list.addEventListener("list-page", ({ detail: { from, to, total } }) => {
        if (total > to - from + 1) count.textContent = [from, to, total].reduce((text, n) => text.replace("%", n), count.dataset.some)
      })
      form.elements.orderby.addEventListener("change", ({ target }) => {
        const params = new URLSearchParams(location.search)
        if (target.value) params.set("orderby", target.value)
        else params.delete("orderby")
        params.delete("page")
        history.pushState(null, "", `${location.pathname}${params.size ? `?${params}` : ""}`)
        this.order()
      })
      form.addEventListener("submit", (event) => event.preventDefault())
      this.back = () => this.order()
      addEventListener("popstate", this.back)
      this.order()
    }
    disconnectedCallback() {
      removeEventListener("popstate", this.back)
    }
    order() {
      const by = new URLSearchParams(location.search).get("orderby") ?? ""
      const order = Object.hasOwn(ORDERS, by) ? ORDERS[by] : null
      this.querySelector("select").value = order ? by : ""
      const product = (li) => shop.products.get(li.querySelector("[data-product]").dataset.product)
      const oldest = (a, b) => (a.date < b.date ? -1 : 1)
      this.list.append(...(order ? this.first.toSorted((x, y) => order(product(x), product(y)) || oldest(product(x), product(y))) : this.first))
      this.list.dispatchEvent(new Event("list-change"))
    }
  },
)
