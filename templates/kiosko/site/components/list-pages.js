// Shows one page of the list before it. The page stands in the address (?page=2). What filters, sorts or searches the list puts all its entries
// back and says "list-change"; the answer "list-page" tells which ones show.
customElements.define(
  "list-pages",
  class extends HTMLElement {
    connectedCallback() {
      const start = () => {
        this.list = this.previousElementSibling
        // A search that found nothing has no list.
        if (this.list?.localName !== "ul") return
        this.list.addEventListener("list-change", () => this.draw())
        this.draw()
      }
      // After the scripts that sort and search.
      if (performance.getEntriesByType("navigation")[0]?.domContentLoadedEventStart) start()
      else addEventListener("DOMContentLoaded", start, { once: true })
    }

    draw() {
      const nav = this.firstElementChild
      const rows = [...this.list.children]
      const size = Number(nav.dataset.size)
      const last = Math.ceil(rows.length / size) || 1
      const now = Math.min(last, Math.max(1, Math.trunc(new URLSearchParams(location.search).get("page")) || 1))
      const from = (now - 1) * size
      const shown = rows.slice(from, from + size)
      if (last > 1) this.list.replaceChildren(...shown)
      this.list.dispatchEvent(new CustomEvent("list-page", { detail: { from: from + 1, to: from + shown.length, total: rows.length } }))

      const templates = [...nav.querySelectorAll("template")]
      const make = (name) => nav.querySelector(`template[data-${name}]`)?.content.firstElementChild.cloneNode(true)
      const lead = (a, page) => {
        const params = new URLSearchParams(location.search)
        if (page > 1) params.set("page", page)
        else params.delete("page")
        a.href = `${location.pathname}${params.size ? `?${params}` : ""}`
        return a
      }
      const numbers = make("numbers")
      let before = 0
      for (let page = 1; numbers && page <= last; page++) {
        if (page > 1 && page < last && Math.abs(page - now) > 2) continue
        if (page - before > 1) numbers.append(Object.assign(document.createElement("span"), { className: "page-numbers dots", textContent: "…" }), " ")
        const number = page === now ? document.createElement("span") : lead(document.createElement("a"), page)
        Object.assign(number, { className: page === now ? "page-numbers current" : "page-numbers", textContent: page })
        if (page === now) number.setAttribute("aria-current", "page")
        numbers.append(number, " ")
        before = page
      }
      const parts = [now > 1 && lead(make("previous"), now - 1), numbers, now < last && lead(make("next"), now + 1)]
      nav.replaceChildren(...parts.filter(Boolean), ...templates)
      nav.hidden = last < 2
    }
  },
)
