// On the search page, keeps the works and pages that have every word looked for in their title or text, in the order of WordPress:
// words in the title first, then the order of the list, the newest first. Without words, all of them stay.
customElements.define(
  "search-form",
  class extends HTMLElement {
    connectedCallback() {
      const list = document.querySelector("[data-search-results] ul")
      const words = new URLSearchParams(location.search).get("s")?.trim() ?? ""
      if (!list || !words) return
      this.querySelector("input").value = words
      document.title = document.title.replace(/^.*(?= – )/, () => `Search Results for “${words}”`)
      const all = words.toLowerCase()
      const wanted = all.split(/\s+/)
      const place = (title, text) => {
        if (title.includes(all)) return 0
        if (wanted.every((word) => title.includes(word))) return 1
        if (wanted.some((word) => title.includes(word))) return 2
        return text.includes(all) ? 3 : 4
      }
      const found = []
      for (const row of [...list.children]) {
        const title = row.querySelector("h2").textContent.toLowerCase()
        const text = (row.dataset.words ?? "").toLowerCase()
        if (wanted.every((word) => title.includes(word) || text.includes(word))) found.push({ row, at: place(title, text) })
        row.remove()
      }
      list.append(...found.sort((a, b) => a.at - b.at).map(({ row }) => row))
    }
  },
)
