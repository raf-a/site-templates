// On the search page, keeps the posts and pages that have every word looked for in their title or text, in the order of WordPress:
// words in the title first, then the newest. Without words, all of them stay.
// Capitals and accents make no difference, as in WordPress.
customElements.define(
  "search-form",
  class extends HTMLElement {
    async connectedCallback() {
      const results = document.querySelector("[data-search-results]")
      const list = results?.querySelector("ul")
      if (!list) return
      const words = new URLSearchParams(location.search).get("s")?.trim() ?? ""
      const all = words.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
      const wanted = [...all.matchAll(/"([^"]+)"|[^\s",+]+/g)].map(([word, phrase]) => phrase ?? word)
      const rows = [...list.children].map((row) => ({ row, date: row.dataset.date ?? "", title: row.querySelector("h2").textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""), text: `${row.querySelector("h2").textContent} ${row.querySelector("p span").textContent}`.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "") }))
      const place = ({ title, text }) => {
        if (!words || title.includes(all)) return 0
        if (wanted.every((word) => title.includes(word))) return 1
        if (wanted.some((word) => title.includes(word))) return 2
        return text.includes(all) ? 3 : 4
      }
      const order = () => {
        rows.sort((a, b) => place(a) - place(b) || (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
        list.append(...rows.map(({ row }) => row))
      }
      if (!words) {
        order()
        return results.querySelector("[data-no-results]").remove()
      }
      this.querySelector("input").value = words
      // The words of the title come from the page, with "…" where the words looked for go.
      document.title = document.title.replace(/^.*(?= – )/, () => this.querySelector("form").dataset.tabTitle.replace("…", () => words))
      const has = (found) => wanted.every((word) => found.text.includes(word))
      await Promise.all(
        rows.map(async (found) => {
          if (has(found)) return
          found.row.hidden = true
          // The row shows the beginning of the text. The page itself has all of it.
          const answer = await fetch(found.row.querySelector("a").href).catch(() => null)
          if (!answer?.ok) return
          const page = new DOMParser().parseFromString(await answer.text(), "text/html")
          found.text = `${found.title} ${page.querySelector(".wp-block-post-content")?.textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "") ?? ""}`
          found.row.hidden = !has(found)
        }),
      )
      order()
      for (const { row } of rows) if (row.hidden) row.remove()
      const nothing = results.querySelector("[data-no-results]")
      if (list.children.length) return nothing.remove()
      list.hidden = true
      nothing.hidden = false
    }
  },
)
