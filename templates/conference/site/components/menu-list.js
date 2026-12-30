// The submenus of the WordPress navigation block, without its interactivity library: open under the pointer, or with the small button.
customElements.define(
  "menu-list",
  class extends HTMLElement {
    connectedCallback() {
      for (const item of this.querySelectorAll(".items > li")) {
        const toggle = item.querySelector(".toggle")
        if (!toggle) continue
        const open = { click: false, hover: false }
        const set = (how, value) => {
          open[how] = value
          toggle.setAttribute("aria-expanded", String(open.click || open.hover))
        }
        // In the open menu of a phone, every submenu shows.
        const inOverlay = () => item.closest(".is-menu-open") !== null
        item.addEventListener("pointerenter", () => inOverlay() || set("hover", true))
        item.addEventListener("pointerleave", () => set("hover", false))
        toggle.addEventListener("click", () => {
          toggle.focus()
          if (open.click) {
            set("hover", false)
            set("click", false)
          } else set("click", true)
        })
        item.addEventListener("keydown", (event) => {
          if (!open.click || event.key !== "Escape") return
          event.stopPropagation()
          const inside = item.contains(document.activeElement)
          set("click", false)
          if (inside && !open.hover) toggle.focus()
        })
        item.addEventListener("focusout", (event) => {
          if (event.relatedTarget === null || !item.contains(event.relatedTarget)) set("click", false)
        })
      }
    }
  },
)
