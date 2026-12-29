// The menu on phones, opened by the header's "Menu" button.
//
// It is opened with `show()`, not `showModal()`: a modal dialog is drawn above everything, page transitions included, and
// following one of its links should play the transition over it, as from any page. So what a modal dialog does by itself is
// done here: the page behind can't be reached (`inert`), Escape closes it, and the page can't scroll behind it
// (`html:has(#menu[open])` in main.css).
customElements.define(
  "phone-menu",
  class extends HTMLElement {
    connectedCallback() {
      const menu = this.querySelector("dialog")
      // Not in the still copy of the old page that some transitions keep on screen.
      const openers = document.querySelectorAll("[data-menu-open]:not([data-interlude] *)")
      if (!menu) return
      this.gone = new AbortController()
      const { signal } = this.gone

      /** What `open()` made inert: everything in <body> but the menu and the layer of the transitions. */
      let behind = []
      /** The button that opened it, to give focus back to. */
      let opener = null
      /** Gives the page behind back. */
      this.release = () => {
        for (const el of behind) el.removeAttribute("inert")
        behind = []
      }

      const open = (button) => {
        opener = button
        behind = [...document.body.children].filter((el) => el !== this && !el.hasAttribute("data-interlude") && !el.hasAttribute("inert"))
        for (const el of behind) el.setAttribute("inert", "")
        menu.show() // focuses the first link in it, as `showModal()` does
        button.setAttribute("aria-expanded", "true")
      }
      for (const button of openers) button.addEventListener("click", () => open(button), { signal })
      menu.querySelector("[data-menu-close]")?.addEventListener("click", () => menu.close(), { signal })

      // However it closes (the button, Escape, opening the cart), the page comes back, and the header's button says so.
      menu.addEventListener(
        "close",
        () => {
          this.release()
          for (const button of openers) button.setAttribute("aria-expanded", "false")
          // Focus back on the "Menu" button, unless something else has it (the cart, opened from here).
          const focused = document.activeElement
          if (!focused || focused === document.body || menu.contains(focused)) opener?.focus()
        },
        { signal },
      )
      document.addEventListener("keydown", (event) => event.key === "Escape" && menu.open && menu.close(), { signal })
      // The menu only exists on phones: close it if the window grows past them.
      matchMedia("(width >= 64rem)").addEventListener("change", (event) => event.matches && menu.close(), { signal })
    }
    disconnectedCallback() {
      // Left by one of its links: "close" comes too late to be heard, and what stays from page to page would remain inert.
      this.release?.()
      this.gone?.abort()
    }
  },
)
