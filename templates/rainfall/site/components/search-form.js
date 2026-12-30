// On the search page, keeps the posts and pages that have every word looked for in their title or text, in the order of WordPress:
// words in the title first, then the newest. Without words, all of them stay.
customElements.define(
  "search-form",
  class extends HTMLElement {
    async connectedCallback() {
      const list = document.querySelector("[data-search-results] .list > ul")
      if (!list) return
      const words = new URLSearchParams(location.search).get("s")?.trim() ?? ""
      this.querySelector("input").value = words
      // The page has two of these fields: the first one does the search.
      if (document.querySelector("search-form") !== this) return
      const wanted = words.toLowerCase().split(/\s+/).filter(Boolean)
      const rows = [...list.children].map((row) => ({ row, date: row.querySelector("time").dateTime, title: row.querySelector("h2").textContent.toLowerCase(), text: `${row.textContent} ${row.dataset.text ?? ""}`.toLowerCase() }))
      const order = () => {
        const place = ({ title, text }) => {
          if (!words) return 0
          const all = words.toLowerCase()
          if (title.includes(all)) return 0
          if (wanted.every((word) => title.includes(word))) return 1
          if (wanted.some((word) => title.includes(word))) return 2
          return text.includes(all) ? 3 : 4
        }
        rows.sort((a, b) => place(a) - place(b) || (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
        list.append(...rows.map(({ row }) => row))
      }
      if (!words) return order()
      // The page has the words of the heading and of the tab, with "…" where the words looked for go.
      const band = document.querySelector("[data-search]")
      const { foundTitle, tabTitle } = band.dataset
      if (foundTitle) band.querySelector("h1").textContent = foundTitle.replace("…", () => words)
      if (tabTitle) document.title = document.title.replace(/^.*(?= – )/, () => tabTitle.replace("…", () => words))
      const has = (found) => wanted.every((word) => found.text.includes(word))
      await Promise.all(
        rows.map(async (found) => {
          if (has(found)) return
          found.row.hidden = true
          // The row shows the beginning of the text. The page itself has all of it.
          const answer = await fetch(found.row.querySelector("a").href).catch(() => null)
          if (!answer?.ok) return
          const page = new DOMParser().parseFromString(await answer.text(), "text/html")
          found.text = `${found.text} ${page.querySelector(".wp-block-post-content")?.textContent.toLowerCase() ?? ""}`
          found.row.hidden = !has(found)
        }),
      )
      order()
      for (const { row } of rows) if (row.hidden) row.remove()
    }
  },
)
