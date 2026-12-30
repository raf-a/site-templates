// The full-screen menu on phones: a native dialog whose bar sits exactly over the header.
customElements.define(
  "site-menu",
  class extends HTMLElement {
    connectedCallback() {
      const menu = this.querySelector("[data-menu]")

      if (menu) {
        this.querySelector("[data-menu-open]")?.addEventListener("click", () => menu.showModal())
        menu.querySelector("[data-menu-close]")?.addEventListener("click", () => menu.close())

        menu.addEventListener("click", (event) => {
          const link = event.target.closest("a")
          if (!link || link.pathname !== location.pathname || link.protocol === "mailto:") return
          // Already on this page: closing is all there is to do.
          event.preventDefault()
          menu.close()
        })

        window.matchMedia("(min-width: 40rem)").addEventListener("change", ({ matches }) => matches && menu.close())
      }
    }
  },
)
