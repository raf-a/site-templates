// Keeps the name of a visitor who comments in this browser, when the box under the form is ticked.
const KEY = "comment-author"

customElements.define(
  "remember-author",
  class extends HTMLElement {
    connectedCallback() {
      const form = this.closest("form")
      const fields = ["author", "email", "url"].filter((name) => form.elements[name])
      try {
        const known = JSON.parse(localStorage.getItem(KEY))
        if (known) {
          for (const name of fields) form.elements[name].value = known[name] ?? ""
          form.elements.remember.checked = true
        }
        form.addEventListener("submit", () => {
          if (form.elements.remember.checked) localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(fields.map((name) => [name, form.elements[name].value]))))
          else localStorage.removeItem(KEY)
        })
      } catch {
        // This browser keeps nothing.
      }
    }
  },
)
