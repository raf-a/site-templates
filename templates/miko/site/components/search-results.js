// Keeps the posts and pages that have every word looked for in their title or text, in the order of WordPress:
// words in the title first, then the newest. Without words, all of them stay.
customElements.define(
  "search-results",
  class extends HTMLElement {
    async connectedCallback() {
      const words = new URLSearchParams(location.search).get("s")?.trim()
      if (!words) return
      const list = this.querySelector("ul")
      const heading = this.querySelector("h1")
      this.querySelector("input").value = words
      heading.textContent = `${heading.dataset.withWords} “${words}”`
      document.title = document.title.replace(/^.*(?= – )/, (title) => `${title} for “${words}”`)
      const all = words.toLowerCase()
      const wanted = all.split(/\s+/)
      const rows = [...list.children].map((row) => ({ row, date: row.querySelector("time").dateTime, title: row.querySelector("h2").textContent.toLowerCase(), text: `${row.querySelector("h2").textContent} ${row.querySelector(".words").textContent}`.toLowerCase() }))
      const has = ({ text }) => wanted.every((word) => text.includes(word))
      await Promise.all(
        rows.map(async (found) => {
          if (has(found)) return
          found.row.hidden = true
          // The row shows the beginning of the text. The page itself has all of it.
          const answer = await fetch(found.row.querySelector("a").href).catch(() => null)
          if (!answer?.ok) return
          const page = new DOMParser().parseFromString(await answer.text(), "text/html")
          found.text = `${found.title} ${page.querySelector(".written")?.textContent.toLowerCase() ?? ""}`
          found.row.hidden = !has(found)
        }),
      )
      const place = ({ title, text }) => {
        if (title.includes(all)) return 0
        if (wanted.every((word) => title.includes(word))) return 1
        if (wanted.some((word) => title.includes(word))) return 2
        return text.includes(all) ? 3 : 4
      }
      const kept = rows.filter(({ row }) => !row.hidden).sort((a, b) => place(a) - place(b) || b.date.localeCompare(a.date))
      list.replaceChildren(...kept.map(({ row }) => row))
      if (kept.length) return
      list.parentElement.hidden = true
      this.querySelector(".nothing").hidden = false
    }
  },
)
