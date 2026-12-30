// On the search page, keeps the posts and pages that have every word looked for in their title or text, and every phrase in quotes
// as it is written. In the order of WordPress:
// words in the title first, then the newest. Without words, all of them stay.
// Capitals and accents make no difference, as in WordPress.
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
      // Curly quotes count too: a phone writes them. A quote that is never closed goes on to the end, as in WordPress.
      const plain = (text) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/g, " ")
      const wanted = [...plain(words).replace(/[“”„]/g, '"').matchAll(/"([^"]*)"?|[^\s",+]+/g)].map(([word, phrase]) => (phrase ?? word).trim()).filter(Boolean)
      const rows = [...list.children].map((row) => ({ row, date: row.querySelector("time").dateTime, title: plain(row.querySelector("h2").textContent), text: plain(`${row.textContent} ${row.dataset.text ?? ""}`) }))
      const order = () => {
        const place = ({ title, text }) => {
          if (!words) return 0
          const all = plain(words)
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
          found.text = `${found.text} ${plain(page.querySelector(".wp-block-post-content")?.textContent ?? "")}`
          found.row.hidden = !has(found)
        }),
      )
      order()
      for (const { row } of rows) if (row.hidden) row.remove()
    }
  },
)
