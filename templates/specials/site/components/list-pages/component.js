// Shows one page of the list before it. The page stands in the address (?page=2).
customElements.define(
  "list-pages",
  class extends HTMLElement {
    connectedCallback() {
      // After the script of the search, which takes rows out of the list.
      if (performance.getEntriesByType("navigation")[0]?.domContentLoadedEventStart) this.draw()
      else addEventListener("DOMContentLoaded", () => this.draw(), { once: true })
    }

    draw() {
      const nav = this.querySelector("nav")
      const rows = [...this.previousElementSibling.querySelectorAll("li[data-look]")]
      const size = Number(nav.dataset.size)
      const last = size > 0 ? Math.ceil(rows.length / size) : 1
      if (last < 2) return
      const now = Math.min(last, Math.max(1, Math.trunc(new URLSearchParams(location.search).get("page")) || 1))
      rows.forEach((row, i) => Math.floor(i / size) === now - 1 || row.remove())
      if (now > 1 && nav.dataset.title) {
        const end = document.title.length - ` – ${nav.dataset.site}`.length
        document.title = `${document.title.slice(0, end)} – ${nav.dataset.title.replace("%", now)}${document.title.slice(end)}`
      }

      const lead = (a, page) => {
        const params = new URLSearchParams(location.search)
        if (page > 1) params.set("page", page)
        else params.delete("page")
        a.href = `${location.pathname}${params.size ? `?${params}` : ""}`
        return a
      }
      const make = (name) => nav.querySelector(`template[data-${name}]`).content.firstElementChild.cloneNode(true)
      const numbers = Object.assign(document.createElement("div"), { className: "wp-block-query-pagination-numbers" })
      let before = 0
      for (let page = 1; page <= last; page++) {
        if (page > 1 && page < last && Math.abs(page - now) > 2) continue
        if (page - before > 1) numbers.append(Object.assign(document.createElement("span"), { className: "page-numbers dots", textContent: "…" }), " ")
        const number = page === now ? document.createElement("span") : lead(document.createElement("a"), page)
        Object.assign(number, { className: page === now ? "page-numbers current" : "page-numbers", textContent: page })
        if (page === now) number.setAttribute("aria-current", "page")
        numbers.append(number, " ")
        before = page
      }
      const parts = [now > 1 && lead(make("previous"), now - 1), numbers, now < last && lead(make("next"), now + 1)]
      nav.replaceChildren(...parts.filter(Boolean))
      nav.hidden = false
    }
  },
)
