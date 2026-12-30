// The full-screen menu: a native dialog, opened by its button's own command where the browser knows it.
customElements.define(
  "site-header",
  class extends HTMLElement {
    connectedCallback() {
      const menu = this.querySelector("#mobile-nav")
      if (!menu) return
      if (!("command" in HTMLButtonElement.prototype)) {
        this.querySelectorAll('[commandfor="mobile-nav"]').forEach((button) => {
          button.addEventListener("click", () => (button.getAttribute("command") === "close" ? menu.close() : menu.showModal()))
        })
      }
      menu.addEventListener("click", (event) => {
        if (event.target.closest("a")) menu.close()
      })
      matchMedia("(min-width: 48rem)").addEventListener("change", (event) => event.matches && menu.close())
    }
  },
)
