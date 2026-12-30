// On the search page, keeps the posts and pages that have every word looked for in their title or text, in the order of WordPress:
// words in the title first, then the newest. Without words, all of them stay.
// Capitals and accents make no difference, as in WordPress.
customElements.define(
  "search-form",
  class extends HTMLElement {
    async connectedCallback() {
      const list = document.querySelector("[data-search-results] ul")
      if (!list) return
      const words = new URLSearchParams(location.search).get("s")?.trim() ?? ""
      const wanted = [...words.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").matchAll(/"([^"]+)"|[^\s",+]+/g)].map(([word, phrase]) => phrase ?? word)
      const rows = [...list.children].map((row) => ({ row, date: row.querySelector("time").dateTime, title: row.querySelector("h2").textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""), text: row.textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "") }))
      const order = () => {
        const place = ({ title, text }) => {
          if (!words) return 0
          const all = words.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
          if (title.includes(all)) return 0
          if (wanted.every((word) => title.includes(word))) return 1
          if (wanted.some((word) => title.includes(word))) return 2
          return text.includes(all) ? 3 : 4
        }
        rows.sort((a, b) => place(a) - place(b) || (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
        list.append(...rows.map(({ row }) => row))
      }
      const heading = document.querySelector("main h1")
      if (!words) return order()
      // The words of both come from the page. "%" is the place of what was looked for.
      const { found: line, tabTitle } = this.querySelector("form").dataset
      if (line) heading.textContent = line.replace("%", () => words)
      this.querySelector("input").value = words
      if (tabTitle) document.title = document.title.replace(/^.*(?= – )/, () => tabTitle.replace("%", () => words))
      const has = (found) => wanted.every((word) => found.text.includes(word))
      await Promise.all(
        rows.map(async (found) => {
          if (has(found)) return
          found.row.hidden = true
          // The row shows the beginning of the text. The page itself has all of it, also what its pictures show.
          const answer = await fetch(found.row.querySelector("a").href).catch(() => null)
          if (!answer?.ok) return
          const page = new DOMParser().parseFromString(await answer.text(), "text/html")
          const content = page.querySelector(".wp-block-post-content")
          // A list of posts on a page is not the text of the page.
          for (const list of content?.querySelectorAll(".wp-block-post-template") ?? []) list.remove()
          const pictures = [...(content?.querySelectorAll("img") ?? [])].map((picture) => picture.alt)
          found.text = `${found.title} ${content?.textContent ?? ""} ${pictures.join(" ")}`.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
          found.row.hidden = !has(found)
        }),
      )
      order()
      for (const { row } of rows) if (row.hidden) row.remove()
    }
  },
)
