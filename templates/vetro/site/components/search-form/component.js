// On the search page, keeps the projects and pages that have every word looked for in their title or text, in the order of WordPress:
// words in the title first, then the newest. Words in quotes are looked for together. Without words, all of them stay.
// Capitals and accents make no difference, as in WordPress.
customElements.define(
  "search-form",
  class extends HTMLElement {
    async connectedCallback() {
      const results = this.closest(".search-results")
      if (!results) return
      const list = results.querySelector("ul")
      const words = new URLSearchParams(location.search).get("s")?.trim() ?? ""
      const all = words.replaceAll('"', "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
      const wanted = [...words.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").matchAll(/"([^"]+)"|[^\s",+]+/g)].map((found) => found[1] ?? found[0])
      const rows = [...list.children].map((row) => ({ row, date: row.dataset.date, title: row.querySelector("h2").textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""), text: "" }))
      const place = ({ title, text }) => {
        if (!wanted.length || title.includes(all)) return 0
        if (wanted.every((word) => title.includes(word))) return 1
        if (wanted.some((word) => title.includes(word))) return 2
        return text.includes(all) ? 3 : 4
      }
      const order = () => {
        rows.sort((a, b) => place(a) - place(b) || (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
        list.append(...rows.map(({ row }) => row))
      }
      if (!wanted.length) return order()
      this.querySelector("input").value = words
      // The words around them come from the page, with "…" where the words looked for go.
      const heading = results.querySelector("h1")
      heading.textContent = heading.dataset.withWords.replace("…", () => words)
      document.title = document.title.replace(/^.*(?= – )/, () => this.querySelector("form").dataset.tabTitle.replace("…", () => words))
      for (const { row } of rows) row.hidden = true
      await Promise.all(
        rows.map(async (found) => {
          // A row shows no text. The page itself has it.
          const answer = await fetch(found.row.querySelector("a").href).catch(() => null)
          const page = answer?.ok ? new DOMParser().parseFromString(await answer.text(), "text/html") : undefined
          found.text = [found.title, ...[...(page?.querySelectorAll(".wp-block-post-content, .excerpt") ?? [])].map((part) => part.textContent)].join(" ").replace(/\s+/g, " ").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
          found.row.hidden = !wanted.every((word) => found.text.includes(word))
        }),
      )
      order()
      for (const { row } of rows) if (row.hidden) row.remove()
      if (list.children.length) return
      list.hidden = true
      results.querySelector(".nothing").hidden = false
    }
  },
)
