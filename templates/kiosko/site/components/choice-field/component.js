// A list with a search: country and state. The form gives it the entries with fill().
customElements.define(
  "choice-field",
  class extends HTMLElement {
    connectedCallback() {
      if (this.input) return
      this.input = this.querySelector("[role=combobox]")
      this.list = this.querySelector("[role=listbox]")
      this.box = this.querySelector("[data-choice]")
      this.hidden_ = this.querySelector("input[type=hidden]")
      this.error = this.querySelector(".wc-block-components-validation-error")
      this.entries = []
      this.at = -1
      this.input.addEventListener("focus", () => this.open())
      this.input.addEventListener("click", () => this.open())
      this.input.addEventListener("input", () => {
        this.open(true)
        this.draw(this.input.value)
      })
      this.input.addEventListener("blur", () => this.close())
      this.input.addEventListener("keydown", (event) => {
        const rows = [...this.list.children]
        if (event.key === "Escape") return this.close()
        if (event.key === "Enter") {
          event.preventDefault()
          if (rows[this.at]) this.choose(rows[this.at].dataset.code)
          return
        }
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
        if (!step) return
        event.preventDefault()
        if (this.list.hidden) this.open()
        this.mark((this.at + step + this.list.children.length) % this.list.children.length)
      })
      // Before the field loses the focus.
      this.list.addEventListener("mousedown", (event) => {
        event.preventDefault()
        const row = event.target.closest("[role=option]")
        if (row) this.choose(row.dataset.code)
      })
    }
    get value() {
      return this.hidden_.value
    }
    fill(entries, value, label) {
      this.connectedCallback()
      this.entries = entries
      const chosen = entries.find((entry) => entry.code === value)
      this.hidden_.value = chosen?.code ?? ""
      this.input.value = chosen?.name ?? ""
      if (label) this.querySelector("label").textContent = label
      this.spoken()
      this.say("")
    }
    spoken() {
      this.input.ariaLabel = [this.entries.find((entry) => entry.code === this.value)?.name, this.querySelector("label").textContent].filter(Boolean).join(", ")
    }
    show(on) {
      this.firstElementChild.hidden = !on
    }
    say(text) {
      this.box.classList.toggle("has-error", !!text)
      this.error.hidden = !text
      this.error.firstElementChild.textContent = text
    }
    check() {
      const right = this.firstElementChild.hidden || this.required === false || !!this.value
      this.say(right ? "" : this.box.dataset.ask)
      return right
    }
    open(typed) {
      if (!this.list.hidden) return
      this.list.hidden = false
      this.input.setAttribute("aria-expanded", "true")
      if (!typed) this.input.value = ""
      this.draw(typed ? this.input.value : "")
    }
    close() {
      this.list.hidden = true
      this.list.replaceChildren()
      this.input.setAttribute("aria-expanded", "false")
      this.input.removeAttribute("aria-activedescendant")
      this.input.value = this.entries.find((entry) => entry.code === this.value)?.name ?? ""
    }
    draw(words) {
      const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
      const looked = plain(words)
      const starts = this.entries.filter((entry) => plain(entry.name).startsWith(looked))
      const has = this.entries.filter((entry) => !starts.includes(entry) && plain(entry.name).includes(looked))
      this.list.replaceChildren(
        ...[...starts, ...has].map((entry, at) => {
          const row = document.createElement("li")
          Object.assign(row, { id: `${this.list.id}-${at}`, className: "components-form-token-field__suggestion", textContent: entry.name })
          row.setAttribute("role", "option")
          row.setAttribute("aria-selected", "false")
          row.dataset.code = entry.code
          return row
        }),
      )
      this.at = -1
      if (looked && this.list.children.length) this.mark(0)
    }
    mark(at) {
      this.list.children[this.at]?.setAttribute("aria-selected", "false")
      this.at = at
      const row = this.list.children[at]
      row?.setAttribute("aria-selected", "true")
      row?.scrollIntoView({ block: "nearest" })
      if (row) this.input.setAttribute("aria-activedescendant", row.id)
    }
    choose(code) {
      this.hidden_.value = code
      this.close()
      this.spoken()
      this.say("")
      this.dispatchEvent(new Event("change", { bubbles: true }))
    }
  },
)
