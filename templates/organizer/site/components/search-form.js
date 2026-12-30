// On the search page, keeps the works and pages that have every word and every "phrase in quotes" looked for in their title or text, in the order of WordPress:
// words in the title first, then the order of the list, the newest first. Without words, all of them stay.
// Capitals and accents make no difference, as in WordPress.
customElements.define(
  "search-form",
  class extends HTMLElement {
    connectedCallback() {
      const list = document.querySelector("[data-search-results] ul")
      const words = new URLSearchParams(location.search).get("s")?.trim() ?? ""
      if (!list || !words) return
      this.querySelector("input").value = words
      // The title of the tab comes from the page. Its "…" stands for the words.
      const title = this.querySelector("form").dataset.resultsTitle
      if (title) document.title = document.title.replace(/^.*(?= – )/, () => title.replace("…", () => words))
      const all = words.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
      // As WordPress cuts them: a phrase in quotes is one, and a quote left open runs to the end.
      const cut = (all.match(/".*?("|$)|((?<=[\t ",+])|^)[^\t ",+]+/g) ?? []).map((term) => term.replace(/^["\s]+|["\s]+$/g, "")).filter(Boolean)
      const wanted = cut.length ? cut : [all]
      const place = (title, text) => {
        if (title.includes(all)) return 0
        if (wanted.every((word) => title.includes(word))) return 1
        if (wanted.some((word) => title.includes(word))) return 2
        return text.includes(all) ? 3 : 4
      }
      const found = []
      for (const row of [...list.children]) {
        const title = row.querySelector("h2").textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
        const text = (row.dataset.words ?? "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
        if (wanted.every((word) => title.includes(word) || text.includes(word))) found.push({ row, at: place(title, text) })
        row.remove()
      }
      list.append(...found.sort((a, b) => a.at - b.at).map(({ row }) => row))
    }
  },
)
