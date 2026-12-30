// Keeps the posts and pages that have every word looked for in their title or text, as WordPress does: "words in quotes" are
// one phrase, -word leaves out, and the shortest words don't count. Words in the title come first, then the newest. Without words, all stay.
const SMALL = new Set("about,an,are,as,at,be,by,com,for,from,how,in,is,it,of,on,or,that,the,this,to,was,what,when,where,who,will,with,www".split(","))

const parse = (all) => {
  const parts = all.match(/".*?(?:"|$)|(?:(?<=[\t ",+])|^)[^\t ",+]+/g) ?? []
  const terms = parts.map((part) => (/^".+"$/.test(part) ? part.replace(/^["']+|["']+$/g, "") : part.replace(/^["' ]+|["' ]+$/g, ""))).filter((term) => term && !/^[a-z-]$/.test(term) && !SMALL.has(term))
  const used = terms.length && terms.length < 10 ? terms : [all]
  return { several: parts.length > 1, wanted: used.filter((term) => !term.startsWith("-")), unwanted: used.filter((term) => term.startsWith("-")).map((term) => term.slice(1)) }
}

// Capitals and accents make no difference, as in WordPress.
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
      document.title = document.title.replace(/^.*(?= – )/, () => heading.dataset.tabTitle.replace("…", () => words))
      const all = words.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
      const { several, wanted, unwanted } = parse(all)
      const rows = [...list.children].map((row) => ({ row, date: row.querySelector("time").dateTime, title: row.querySelector("h2").textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""), text: `${row.querySelector("h2").textContent} ${row.querySelector(".words").textContent}`.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "") }))
      const has = ({ text }) => wanted.every((word) => text.includes(word)) && !unwanted.some((word) => text.includes(word))
      await Promise.all(
        rows.map(async (found) => {
          if (!unwanted.length && has(found)) return
          found.row.hidden = true
          // The row shows the beginning of the text. The page itself has all of it.
          const answer = await fetch(found.row.querySelector("a").href).catch(() => null)
          if (!answer?.ok) return
          const page = new DOMParser().parseFromString(await answer.text(), "text/html")
          found.text = `${found.title} ${page.querySelector(".written")?.textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "") ?? ""}`
          found.row.hidden = !has(found)
        }),
      )
      const place = ({ title, text }) => {
        const inTitle = (word) => title.includes(word)
        if (!several) return wanted.every(inTitle) ? 0 : 1
        const sentence = !unwanted.length
        if (sentence && inTitle(all)) return 0
        if (wanted.length < 7 && wanted.every(inTitle)) return 1
        if (wanted.length < 7 && wanted.some(inTitle)) return 2
        return sentence && text.includes(all) ? 3 : 4
      }
      const kept = rows.filter(({ row }) => !row.hidden).sort((a, b) => place(a) - place(b) || b.date.localeCompare(a.date))
      list.replaceChildren(...kept.map(({ row }) => row))
      if (kept.length) return
      list.parentElement.hidden = true
      this.querySelector(".nothing").hidden = false
    }
  },
)
