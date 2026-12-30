// The newsletter form, opened by the button in the footer. It posts to the address of your email service (Site: "Newsletter"),
// in a new tab. Without an address it says so and sends nothing.
customElements.define(
  "newsletter-dialog",
  class extends HTMLElement {
    connectedCallback() {
      const dialog = this.querySelector("dialog")
      const form = this.querySelector("[data-newsletter-form]")
      const status = this.querySelector("[data-newsletter-status]")
      const openers = document.querySelectorAll("[data-newsletter-open]:not([data-interlude] *)")
      if (!dialog || !form || !status) return
      this.gone = new AbortController()
      const { signal } = this.gone

      for (const button of openers) {
        button.addEventListener(
          "click",
          () => {
            dialog.showModal()
            button.setAttribute("aria-expanded", "true")
          },
          { signal },
        )
      }
      dialog.addEventListener(
        "close",
        () => {
          status.textContent = ""
          for (const button of openers) button.setAttribute("aria-expanded", "false")
        },
        { signal },
      )
      // A click outside closes it. The backdrop reports clicks as clicks on the dialog itself: so check where it was.
      dialog.addEventListener(
        "click",
        (event) => {
          if (event.target !== dialog) return
          const box = dialog.getBoundingClientRect()
          const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom
          if (!inside) dialog.close()
        },
        { signal },
      )
      form.addEventListener(
        "submit",
        (event) => {
          if (!form.getAttribute("action")) {
            event.preventDefault()
            status.textContent = status.dataset.note ?? ""
            return
          }
          // Sent (in a new tab): thank them here too.
          status.textContent = status.dataset.thanks
          form.reset()
        },
        { signal },
      )
    }
    disconnectedCallback() {
      this.gone?.abort()
    }
  },
)
