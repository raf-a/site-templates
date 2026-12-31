// Price, color and size filter the products of the page in place. The choice stands in the address (?filter_color=teal&max_price=45), so it can be
// shared, and the browser's Back works.
customElements.define(
  "product-filters",
  class extends HTMLElement {
    connectedCallback() {
      this.list = document.querySelector("[data-products]")
      this.tiles = [...document.querySelectorAll("[data-products] [data-product]")].map((el) => ({ el: el.closest("li"), product: shop.products.get(el.dataset.product) }))
      this.kinds = [...this.querySelectorAll("[data-filter]")].map((el) => ({ el, kind: el.dataset.filter, title: el.querySelector("h3").textContent, boxes: [...el.querySelectorAll("input")] }))
      this.ranges = [...this.querySelectorAll("input[type=range]")]
      this.amounts = [...this.querySelectorAll(".wc-block-components-price-slider__amount")]
      this.slider = this.querySelector(".wc-block-components-price-slider")
      this.active = this.querySelector(".wc-block-active-filters")

      for (const { kind, boxes } of this.kinds)
        for (const box of boxes) box.addEventListener("change", () => this.choose(kind, boxes.filter((b) => b.checked).map((b) => b.value)))
      this.ranges.forEach((range, at) => {
        range.addEventListener("input", () => {
          // Whole dollars. An end that meets the other one pushes it along.
          const [low, high] = this.ranges
          const [min, max] = [Number(range.min), Number(range.max)]
          const value = Math.max(at ? min + 100 : min, Math.min(at ? max : max - 100, Math.round(range.value / 100) * 100))
          range.value = value
          if (at && low.value >= value) low.value = value - 100
          if (!at && high.value <= value) high.value = value + 100
          this.drawPrice()
        })
        range.addEventListener("change", () => this.choosePrice())
      })
      // Where the two ends are close, the one nearer to the pointer lies on top.
      this.ranges[0].parentElement.parentElement.addEventListener("pointermove", ({ clientX, buttons }) => {
        if (buttons) return
        const { left, right, width } = this.ranges[0].getBoundingClientRect()
        const from = getComputedStyle(this).direction === "rtl" ? right - clientX : clientX - left
        const away = this.ranges.map((range) => Math.abs(from - (width * (range.value - range.min)) / (range.max - range.min || 1)))
        this.ranges[0].style.zIndex = away[0] > away[1] ? 20 : 21
        this.ranges[1].style.zIndex = away[0] > away[1] ? 21 : 20
      })
      this.amounts.forEach((amount, at) => {
        amount.addEventListener("focus", () => amount.select())
        amount.addEventListener("keydown", (event) => event.key === "Enter" && amount.blur())
        amount.addEventListener("change", () => {
          const value = Number.parseFloat(amount.value.replace(/[^\d.]/g, "")) * 100
          const [min, max] = [Number(this.ranges[0].min), Number(this.ranges[0].max)]
          this.ranges[at].value = Number.isNaN(value) ? (at ? max : min) : value
          if (Number(this.ranges[0].value) > Number(this.ranges[1].value)) this.ranges[at].value = this.ranges[1 - at].value
          this.drawPrice()
          this.choosePrice()
        })
      })
      this.back = () => this.draw()
      addEventListener("popstate", this.back)
      this.draw()
    }

    disconnectedCallback() {
      removeEventListener("popstate", this.back)
    }

    go(params) {
      params.delete("page")
      history.pushState(null, "", `${location.pathname}${params.size ? `?${decodeURIComponent(params)}` : ""}`)
      this.draw()
    }

    choose(kind, slugs) {
      const params = new URLSearchParams(location.search)
      params.delete(`filter_${kind}`)
      params.delete(`query_type_${kind}`)
      if (slugs.length) {
        params.set(`filter_${kind}`, slugs.join(","))
        params.set(`query_type_${kind}`, "or")
      }
      this.go(params)
    }

    choosePrice() {
      const params = new URLSearchParams(location.search)
      const [low, high] = this.ranges
      params.delete("min_price")
      params.delete("max_price")
      if (low.value !== low.min) params.set("min_price", low.value / 100)
      if (high.value !== high.max) params.set("max_price", high.value / 100)
      this.go(params)
    }

    /** What the address asks for. */
    read() {
      const params = new URLSearchParams(location.search)
      const chosen = Object.fromEntries(this.kinds.map(({ kind }) => [kind, (params.get(`filter_${kind}`) ?? "").split(",").filter(Boolean)]))
      return { chosen, min: Number(params.get("min_price")) * 100 || 0, max: Number(params.get("max_price")) * 100 || Infinity }
    }

    draw() {
      const { chosen, min, max } = this.read()
      const priced = ({ price }) => price >= min && price <= max
      const has = (product) => this.kinds.every(({ kind }) => !chosen[kind].length || chosen[kind].some((slug) => product[kind].includes(slug)))
      this.list.replaceChildren(...this.tiles.filter(({ product }) => priced(product) && has(product)).map(({ el }) => el))
      this.list.dispatchEvent(new Event("list-change"))

      for (const { el, kind, boxes } of this.kinds) {
        for (const box of boxes) {
          box.checked = chosen[kind].includes(box.value)
          const count = this.tiles.filter(({ product }) => priced(product) && has(product) && product[kind].includes(box.value)).length
          const note = box.closest("label").querySelector("[data-plural-other]")
          note.children[0].textContent = count
          note.children[1].textContent = shop.form(note, count)
          note.hidden = false
        }
        this.reset(el.querySelector(".wc-block-attribute-filter__actions"), chosen[kind].length, () => this.choose(kind, []))
      }

      const prices = this.tiles.filter(({ product }) => has(product)).map(({ product }) => product.price)
      const from = Math.floor(Math.min(...prices) / 1000) * 1000
      const to = Math.ceil(Math.max(...prices) / 1000) * 1000
      if (prices.length)
        this.ranges.forEach((range, at) => {
          range.min = from
          range.max = to
          range.value = at ? Math.min(max, to) : Math.max(min, from)
        })
      this.drawPrice()
      this.reset(this.querySelector(".wc-block-components-price-slider__actions"), min || max !== Infinity, () => {
        const params = new URLSearchParams(location.search)
        params.delete("min_price")
        params.delete("max_price")
        this.go(params)
      })
      this.drawActive(chosen, min, max)
    }

    drawPrice() {
      const [low, high] = this.ranges
      const place = ({ value }) => `${Math.round((100 * (value - low.min)) / (low.max - low.min || 1))}%`
      const bar = this.querySelector(".wc-block-components-price-slider__range-input-progress")
      bar.style.setProperty("--low", place(low))
      bar.style.setProperty("--high", place(high))
      this.ranges.forEach((range, at) => {
        this.amounts[at].value = shop.money(Number(range.value))
        range.setAttribute("aria-valuetext", range.value / 100)
      })
    }

    /** The "Reset" link of a filter is there only while the filter is in use. */
    reset(place, used, act) {
      const button = place.querySelector(":scope > button")
      if (!used) return button?.remove()
      if (button) return
      const next = place.querySelector("template").content.firstElementChild.cloneNode(true)
      next.addEventListener("click", act)
      place.append(next)
    }

    drawActive(chosen, min, max) {
      const list = this.active.querySelector(".wc-block-active-filters__list")
      const { between, from, upTo } = this.active.dataset
      const make = (name) => this.active.querySelector(`template[data-${name}]`).content.firstElementChild.cloneNode(true)
      const item = (text, remove) => {
        const li = make("item")
        const button = li.querySelector("button")
        const hint = button.querySelector("[data-remove]")
        hint.textContent = hint.dataset.remove.replace("%", () => text)
        button.nextElementSibling.textContent = text
        button.addEventListener("click", remove)
        return li
      }
      const rows = []
      if (min || max !== Infinity) {
        const text = min && max !== Infinity ? between.replace("%", () => shop.money(min)).replace("%", () => shop.money(max)) : min ? from.replace("%", () => shop.money(min)) : upTo.replace("%", () => shop.money(max))
        const li = item(text, () => {
          const params = new URLSearchParams(location.search)
          params.delete("min_price")
          params.delete("max_price")
          this.go(params)
        })
        const type = make("group").firstElementChild
        type.textContent = `${this.querySelector("h3").textContent}: `
        li.prepend(type)
        rows.push(li)
      }
      for (const { kind, title, boxes } of this.kinds) {
        const on = boxes.filter((box) => chosen[kind].includes(box.value))
        if (!on.length) continue
        const group = make("group")
        group.firstElementChild.append(title, ":")
        group.lastElementChild.append(...on.map((box) => item(box.closest("label").querySelector("[data-name]").textContent, () => this.choose(kind, chosen[kind].filter((slug) => slug !== box.value)))))
        rows.push(group)
      }
      list.replaceChildren(...rows)
      this.active.hidden = !rows.length
      const clear = this.active.querySelector("[data-clear]")
      if (!rows.length || !clear) return
      clear.replaceWith(clear.content.cloneNode(true))
      this.active.querySelector(".wc-block-active-filters__clear-all").addEventListener("click", () => this.go(new URLSearchParams()))
    }
  },
)
