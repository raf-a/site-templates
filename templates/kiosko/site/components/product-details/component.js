// The tabs under a product. Without scripts all three texts stand below each other.
customElements.define(
  "product-details",
  class extends HTMLElement {
    connectedCallback() {
      this.tabs = [...this.querySelectorAll("[role=tab]")]
      this.panels = this.tabs.map((tab) => this.querySelector(tab.hash))
      const count = this.querySelector("[data-count]")
      count.textContent = ` (${shop.products.get(count.dataset.product).reviews})`
      this.tabs.forEach((tab, at) => {
        tab.setAttribute("aria-controls", this.panels[at].id)
        tab.addEventListener("click", (event) => {
          event.preventDefault()
          this.show(at)
        })
        tab.addEventListener("keydown", (event) => {
          const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key] * (getComputedStyle(this).direction === "rtl" ? -1 : 1)
          if (!step) return
          const next = (at + step + this.tabs.length) % this.tabs.length
          this.show(next)
          this.tabs[next].focus()
        })
      })
      this.link = (event) => event.target.closest?.(".woocommerce-review-link") && this.show(this.tabs.length - 1)
      document.addEventListener("click", this.link)
      this.show(location.hash.startsWith("#review") ? this.tabs.length - 1 : Math.max(0, this.tabs.findIndex((tab) => tab.hash === location.hash)))
    }
    disconnectedCallback() {
      document.removeEventListener("click", this.link)
    }
    show(at) {
      this.tabs.forEach((tab, n) => {
        tab.parentElement.classList.toggle("active", n === at)
        tab.setAttribute("aria-selected", n === at)
        this.panels[n].hidden = n !== at
      })
    }
  },
)
