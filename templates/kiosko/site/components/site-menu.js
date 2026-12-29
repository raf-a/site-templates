// The overlay menu of the WordPress navigation block, without its interactivity library.
const FOCUSABLE = 'a[href], button:not([disabled]):not([aria-hidden]), [tabindex]:not([tabindex^="-"])'

customElements.define(
  "site-menu",
  class extends HTMLElement {
    connectedCallback() {
      const open = this.querySelector(".wp-block-navigation__responsive-container-open")
      const overlay = this.querySelector(".wp-block-navigation__responsive-container")
      const dialog = this.querySelector(".wp-block-navigation__responsive-dialog")
      open.addEventListener("click", () => {
        overlay.classList.add("is-menu-open", "has-modal-open")
        document.documentElement.classList.add("has-modal-open")
        dialog.setAttribute("role", "dialog")
        dialog.setAttribute("aria-modal", "true")
        dialog.setAttribute("aria-label", dialog.dataset.label)
        dialog.querySelector("a[href]")?.focus()
      })
      const close = () => {
        if (!overlay.classList.contains("is-menu-open")) return
        const inside = overlay.contains(document.activeElement)
        overlay.classList.remove("is-menu-open", "has-modal-open")
        document.documentElement.classList.remove("has-modal-open")
        for (const name of ["role", "aria-modal", "aria-label"]) dialog.removeAttribute(name)
        if (inside) open.focus()
      }
      this.querySelector(".wp-block-navigation__responsive-container-close").addEventListener("click", close)
      overlay.addEventListener("focusout", (event) => {
        if (event.relatedTarget === null) close()
      })
      overlay.addEventListener("keydown", (event) => {
        // On a wide screen the links are a plain row, and the keyboard goes on to the page.
        if (!overlay.classList.contains("is-menu-open")) return
        if (event.key === "Escape") {
          event.stopPropagation()
          close()
          return
        }
        if (event.key !== "Tab") return
        const all = [...overlay.querySelectorAll(FOCUSABLE)]
        const [from, to] = event.shiftKey ? [all[0], all.at(-1)] : [all.at(-1), all[0]]
        if (document.activeElement === from) {
          event.preventDefault()
          to.focus()
        }
      })
    }
  },
)
