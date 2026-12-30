// Keeps the posts and pages that have every word looked for in their title or text, in the order of WordPress: words in the title first,
// then the newest. A phrase in quotes counts as one word. Without words, all of them stay.
const LENGTH = 55

// Capitals and accents make no difference, as in WordPress.
customElements.define(
  "search-results",
  class extends HTMLElement {
    async connectedCallback() {
      const list = this.querySelector("ul")
      const words = new URLSearchParams(location.search).get("s")?.trim() ?? ""
      const wanted = [...words.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").matchAll(/"([^"]+)"|[^\s",+]+/g)].map((part) => part[1] ?? part[0])
      if (words) {
        for (const field of document.querySelectorAll("input[type=search]")) field.value = words
        document.title = document.title.replace(/^.*(?= – )/, () => list.dataset.title.replace("%s", () => words))
      }
      const rows = await Promise.all(
        [...list.children].map(async (row, at) => {
          const title = row.querySelector("h3").textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
          const excerpt = row.querySelector(".excerpt p")
          let text = excerpt.textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
          const has = () => wanted.every((word) => title.includes(word) || text.includes(word))
          // The row shows the beginning of a post, and nothing of a page. The page itself has all of it.
          if (!text || !has()) {
            row.hidden = true
            const answer = await fetch(row.querySelector("a").href).catch(() => null)
            const page = answer?.ok ? new DOMParser().parseFromString(await answer.text(), "text/html") : undefined
            const content = page?.querySelector(".wp-block-post-content")
            if (content) {
              const parts = [...content.querySelectorAll("h2, h3, h4, h5, h6, p, li")].map((part) => part.textContent.replace(/\s+/g, " ").trim())
              const all = parts.join(" ").split(" ")
              if (!text) excerpt.textContent = all.slice(0, LENGTH).join(" ") + (all.length > LENGTH ? " […]" : "")
              text = [...parts, ...[...content.querySelectorAll("img")].map((picture) => picture.alt)].join(" ").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
            }
            row.hidden = !has()
          }
          // A long post is cut by the format, with three dots.
          if (excerpt.textContent.length > 270) excerpt.textContent = excerpt.textContent.replace(/\s*…$/, " […]")
          return { row, at, title, text }
        }),
      )
      const all = words.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
      const place = ({ title, text }) => {
        if (!words) return 0
        if (title.includes(all)) return 0
        if (wanted.every((word) => title.includes(word))) return 1
        if (wanted.some((word) => title.includes(word))) return 2
        return text.includes(all) ? 3 : 4
      }
      rows.sort((a, b) => place(a) - place(b) || a.at - b.at)
      list.replaceChildren(...rows.filter(({ row }) => !row.hidden).map(({ row }) => row))
    }
  },
)
