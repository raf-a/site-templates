// On the search page, keeps the writings and pages that have every word looked for in their title or text, in the order of WordPress:
// words in the title first, then the newest. Without words, all of them stay.
// The first words of a page come from the page itself, as WordPress cuts them: without what stands over or beside a large picture.
const NO_EXCERPT = ".wp-block-cover, .wp-block-media-text, .writing-list, [data-excerpt=off]"
const EXCERPT_WORDS = 55

const contentOf = async (address) => {
  const answer = await fetch(address).catch(() => null)
  if (!answer?.ok) return
  return new DOMParser().parseFromString(await answer.text(), "text/html").querySelector(".wp-block-post-content")
}

const excerptOf = (content) => {
  const copy = content.cloneNode(true)
  for (const part of copy.querySelectorAll(NO_EXCERPT)) part.remove()
  for (const end of copy.querySelectorAll("br, p, h1, h2, h3, h4, h5, h6, li, td, th, div, figcaption, blockquote")) end.after(" ")
  const words = copy.textContent.split(/\s+/).filter(Boolean)
  return words.slice(0, EXCERPT_WORDS).join(" ") + (words.length > EXCERPT_WORDS ? "…" : "")
}

customElements.define(
  "search-form",
  class extends HTMLElement {
    async connectedCallback() {
      const list = document.querySelector("[data-search-results] ul")
      if (!list) return
      const words = new URLSearchParams(location.search).get("s")?.trim() ?? ""
      const wanted = words.toLowerCase().split(/\s+/).filter(Boolean)
      const rows = [...list.children].map((row) => ({ row, date: row.querySelector("time").dateTime, title: row.querySelector("h2").textContent.toLowerCase(), text: row.textContent.toLowerCase() }))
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
      const has = (found) => wanted.every((word) => found.text.includes(word))
      if (words) {
        this.querySelector("input").value = words
        const title = this.querySelector("form").dataset.tabTitle
        if (title) document.title = document.title.replace(/^.*(?= – )/, () => title.replace("…", () => words))
      }
      await Promise.all(
        rows.map(async (found) => {
          // A writing shows the beginning of its text already. The page itself has all of it, also what its pictures show.
          const place = found.row.querySelector(".text")
          if (place.textContent && has(found)) return
          found.row.hidden = !has(found)
          const content = await contentOf(found.row.querySelector("a").href)
          if (!content) return
          if (!place.textContent) place.textContent = excerptOf(content)
          // A list of writings on a page is not the text of the page.
          for (const list of content.querySelectorAll(".writing-list")) list.remove()
          const pictures = [...content.querySelectorAll("img")].map((picture) => picture.alt)
          found.text = `${found.title} ${content.textContent} ${pictures.join(" ")}`.toLowerCase()
          found.row.hidden = !has(found)
        }),
      )
      order()
      for (const { row } of rows) if (row.hidden) row.remove()
    }
  },
)
