// The checkout. Fields and their names follow the country. Nothing is sent before every required field is filled. The order goes to the address in the
// site's data; without one the form says that the shop takes no orders.
const ORDER = "first_name last_name address_1 address_2 country city state postcode phone"

customElements.define(
  "checkout-form",
  class extends HTMLElement {
    async connectedCallback() {
      // An empty cart has nothing to pay.
      if (!shop.count()) return location.replace("/cart/")
      this.stop = shop.watch(() => shop.count() || location.replace("/cart/"))
      await customElements.whenDefined("choice-field")
      this.form = this.querySelector("form")
      const base = this.firstElementChild.dataset
      this.countries = new Map(
        [...this.querySelector("template[data-countries]").content.querySelectorAll("li")].map((li) => [li.dataset.code, { ...li.dataset, ...Object.fromEntries(["stateOptional", "noState", "cityOptional", "postcodeOptional", "noPostcode"].map((flag) => [flag, flag in li.dataset])), states: [...li.children].map((s) => ({ code: s.value, name: s.textContent })) }]),
      )
      this.first = Object.fromEntries(["city", "state_text", "postcode"].map((name) => [name, this.box(name).querySelector("label").textContent]))
      this.country = this.querySelector("[data-choice=country]").closest("choice-field")
      this.state = this.querySelector("[data-choice=state]").closest("choice-field")
      this.boxes = new Map([...this.querySelector("choice-field").parentElement.children].map((el) => [el.dataset.name ?? el.querySelector("[data-choice]").dataset.choice, el]))
      this.country.fill([...this.countries.values()], base.country)
      this.country.addEventListener("change", () => this.follow(""))
      this.follow(base.state)

      const place = this.querySelector("template[data-note]")
      const note = place.content.firstElementChild
      this.form.elements.with_note.addEventListener("change", ({ target }) => (target.checked ? place.after(note) : note.remove()))
      this.form.addEventListener("input", ({ target }) => {
        const box = target.closest("[data-field]")
        if (box?.classList.contains("has-error") && this.right(target)) this.say(box, "")
      })
      this.form.addEventListener("focusout", ({ target }) => {
        const box = target.closest("[data-field]")
        if (box && target.value && !this.right(target)) this.say(box, box.dataset.error.replace("%", this.name(target)))
      })
      this.form.addEventListener("submit", (event) => {
        if (!this.check()) return event.preventDefault()
        if (this.form.getAttribute("action")) return this.pack()
        event.preventDefault()
        const template = this.querySelector("template[data-closed]")
        this.querySelector(".wc-block-checkout__actions > .wc-block-components-notices")?.remove()
        template.after(template.content.cloneNode(true))
      })
    }
    disconnectedCallback() {
      this.stop?.()
    }
    box(name) {
      return this.form.elements[name].closest("[data-field]")
    }
    name(input) {
      return input.closest("[data-field]").querySelector("label").textContent.toLowerCase()
    }
    /** Which fields this country has, and what they are called there. */
    follow(state) {
      const base = this.firstElementChild.dataset
      const c = this.countries.get(this.country.value)
      const set = (name, label, optional, gone) => {
        const box = this.box(name)
        const input = box.querySelector("input")
        const words = `${label ?? this.first[name]}${optional ? ` ${base.optional}` : ""}`
        box.querySelector("label").textContent = words
        input.ariaLabel = words
        input.required = !optional && !gone
        box.hidden = !!gone
        if (box.classList.contains("has-error")) this.say(box, "")
      }
      set("city", c.city, c.cityOptional, false)
      set("postcode", c.postcode, c.postcodeOptional, c.noPostcode)
      set("state_text", c.state, c.stateOptional, c.noState || c.states.length)
      const fields = this.boxes.get("country").parentElement
      for (const name of (c.order ?? ORDER).split(" ")) fields.append(...(name === "state" ? [this.boxes.get("state"), this.boxes.get("state_text")] : [this.boxes.get(name)]))
      this.state.show(c.states.length > 0 && !c.noState)
      this.state.required = !c.stateOptional
      this.state.fill(c.states, state, c.state ?? this.first.state_text)
    }
    right(input) {
      const value = input.value.trim()
      if (!value) return !input.required
      return input.name !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    }
    say(box, text) {
      box.classList.toggle("has-error", !!text)
      box.querySelector("input").setAttribute("aria-invalid", !!text)
      const error = box.querySelector(".wc-block-components-validation-error")
      error.hidden = !text
      error.firstElementChild.textContent = text
    }
    check() {
      const wrong = [...this.form.querySelectorAll("[data-field]:not([hidden])")].filter((box) => {
        const input = box.querySelector("input")
        const right = this.right(input)
        this.say(box, right ? "" : box.dataset.error.replace("%", this.name(input)))
        return !right
      })
      const places = [this.country, this.state].filter((field) => !field.check())
      if (!wrong.length && !places.length) return true
      // The first of them comes to the top, unless it is in view already.
      const first = this.form.querySelector(".has-error input:not([type=hidden])")
      const { bottom } = first.getBoundingClientRect()
      if (bottom < 0 || bottom > innerHeight) first.scrollIntoView()
      first.focus()
      return false
    }
    /** What is ordered goes with the form. */
    pack() {
      const input = this.form.elements.cart ?? this.form.appendChild(Object.assign(document.createElement("input"), { type: "hidden", name: "cart" }))
      input.value = JSON.stringify({ lines: shop.lines().map(({ slug, quantity }) => ({ product: slug, quantity })), coupons: shop.codes() })
    }
  },
)
