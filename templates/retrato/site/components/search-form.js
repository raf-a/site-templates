// On the search page, keeps the books and pages that have every word looked for in their title or text, in the order of WordPress:
// words in the title first, then the newest. Words in quotes are one phrase. Without words, all of them stay.
// Capitals and accents make no difference, as in WordPress.
customElements.define(
  "search-form",
  class extends HTMLElement {
    async connectedCallback() {
      const list = document.querySelector("[data-search-results] ul")
      if (!list) return
      const words = new URLSearchParams(location.search).get("s")?.trim() ?? ""
      const wanted = [...words.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").matchAll(/"([^"]+)"|[^\s",+]+/g)].map(([word, phrase]) => phrase ?? word)
      const rows = [...list.children].map((row) => {
        const title = row.querySelector("h2").textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
        return { row, date: row.querySelector("time").dateTime, title, text: `${title} ${row.querySelector(".text")?.textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "") ?? ""}` }
      })
      const order = () => {
        const all = wanted.join(" ")
        const place = ({ title, text }) => {
          if (!all) return 0
          if (title.includes(all)) return 0
          if (wanted.every((word) => title.includes(word))) return 1
          if (wanted.some((word) => title.includes(word))) return 2
          return text.includes(all) ? 3 : 4
        }
        rows.sort((a, b) => place(a) - place(b) || (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
        list.append(...rows.map(({ row }) => row))
      }
      if (!words) return order()
      this.querySelector("input").value = words
      const start = this.querySelector("form").dataset.title
      if (start) document.title = document.title.replace(/^.*(?= – )/, () => `${start} “${words}”`)
      const has = (found) => wanted.every((word) => found.text.includes(word))
      await Promise.all(
        rows.map(async (found) => {
          if (has(found)) return
          found.row.hidden = true
          // The row shows a line of the text. The page itself has all of it.
          const answer = await fetch(found.row.querySelector("a").href).catch(() => null)
          if (!answer?.ok) return
          const page = new DOMParser().parseFromString(await answer.text(), "text/html")
          found.text = `${found.text} ${page.querySelector(".wp-block-post-content")?.textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "") ?? ""}`
          found.row.hidden = !has(found)
        }),
      )
      order()
      for (const { row } of rows) if (row.hidden) row.remove()
    }
  },
)
