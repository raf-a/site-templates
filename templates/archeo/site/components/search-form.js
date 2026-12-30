// On the search page, keeps the writings and pages that have every word looked for in their title or text, in the order of WordPress:
// words in the title first, then the newest. Without words, all of them stay.
// The first words of a page come from the page itself, as WordPress cuts them: without what stands over or beside a large picture.
const NO_EXCERPT = ".wp-block-cover, .wp-block-media-text, .writing-list, [data-excerpt=off]"
const EXCERPT_WORDS = 55

// Capitals, accents and the shape of quotation marks make no difference: "Desire" finds "Désiré".
const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").replace(/[“”]/g, '"').replace(/[‘’]/g, "'").toLowerCase()

// What is looked for, as WordPress reads it: "words in quotes" are one phrase, -word leaves out, and the shortest words don't count.
const SMALL = new Set("about,an,are,as,at,be,by,com,for,from,how,in,is,it,of,on,or,that,the,this,to,was,what,when,where,who,will,with,www".split(","))
const parse = (all) => {
  const parts = all.match(/".*?(?:"|$)|(?:(?<=[\t ",+])|^)[^\t ",+]+/g) ?? []
  const terms = parts.map((part) => (/^".+"$/.test(part) ? part.replace(/^["']+|["']+$/g, "") : part.replace(/^["' ]+|["' ]+$/g, ""))).filter((term) => term && !/^[a-z-]$/.test(term) && !SMALL.has(term))
  const used = terms.length && terms.length < 10 ? terms : [all]
  return { several: parts.length > 1, wanted: used.filter((term) => !term.startsWith("-")), unwanted: used.filter((term) => term.startsWith("-")).map((term) => term.slice(1)) }
}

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
      const all = plain(words)
      const { several, wanted, unwanted } = parse(all)
      const rows = [...list.children].map((row) => {
        const title = plain(row.querySelector("h2").textContent)
        return { row, title, date: row.querySelector("time").dateTime, text: `${title} ${plain(row.querySelector(".text").textContent)}` }
      })
      const place = ({ title, text }) => {
        const inTitle = (word) => title.includes(word)
        if (!words) return 0
        if (!several) return wanted.every(inTitle) ? 0 : 1
        const sentence = !unwanted.length
        if (sentence && inTitle(all)) return 0
        if (wanted.length < 7 && wanted.every(inTitle)) return 1
        if (wanted.length < 7 && wanted.some(inTitle)) return 2
        return sentence && text.includes(all) ? 3 : 4
      }
      const order = () => {
        rows.sort((a, b) => place(a) - place(b) || b.date.localeCompare(a.date))
        list.append(...rows.map(({ row }) => row))
      }
      const has = ({ text }) => !words || (wanted.every((word) => text.includes(word)) && !unwanted.some((word) => text.includes(word)))
      if (words) {
        this.querySelector("input").value = words
        const title = this.querySelector("form").dataset.tabTitle
        if (title) document.title = document.title.replace(/^.*(?= – )/, () => title.replace("…", () => words))
      }
      await Promise.all(
        rows.map(async (found) => {
          // A writing shows the beginning of its text already. The page itself has all of it, also what its pictures show.
          const start = found.row.querySelector(".text")
          if (start.textContent && !unwanted.length && has(found)) return
          found.row.hidden = !has(found)
          const content = await contentOf(found.row.querySelector("a").href)
          if (!content) return
          if (!start.textContent) start.textContent = excerptOf(content)
          // A list of writings on a page is not the text of the page.
          for (const list of content.querySelectorAll(".writing-list")) list.remove()
          const pictures = [...content.querySelectorAll("img")].map((picture) => picture.alt)
          found.text = plain(`${found.title} ${content.textContent} ${pictures.join(" ")}`)
          found.row.hidden = !has(found)
        }),
      )
      order()
      for (const { row } of rows) if (row.hidden) row.remove()
    }
  },
)
