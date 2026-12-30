// On the search page, keeps the news and pages that have everything looked for in their title or text, in the order of WordPress:
// words in the title first, then the newest. Words in quotes belong together. Without words, all of them stay.
// Where only the button shows, it first opens the field; Escape, or going on in the page, closes it.
const EXCERPT_WORDS = 25

const contentOf = async (address) => {
  const answer = await fetch(address).catch(() => null)
  if (!answer?.ok) return
  return new DOMParser().parseFromString(await answer.text(), "text/html").querySelector(".wp-block-post-content")
}

// The first words of a page come from the page itself, as WordPress cuts them.
const excerptOf = (content) => {
  const copy = content.cloneNode(true)
  for (const end of copy.querySelectorAll("br, p, h1, h2, h3, h4, h5, h6, li, td, th, div, figcaption, blockquote")) end.after(" ")
  const words = copy.textContent.split(/\s+/).filter(Boolean)
  return words.slice(0, EXCERPT_WORDS).join(" ") + (words.length > EXCERPT_WORDS ? "…" : "")
}

// Capitals and accents make no difference: "Reykjavik" finds "Reykjavík".
const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

customElements.define(
  "search-form",
  class extends HTMLElement {
    connectedCallback() {
      const form = this.querySelector("form")
      if (form.dataset.look === "button") this.closeUntilAsked(form)
      this.showFound(form)
    }

    closeUntilAsked(form) {
      const input = form.querySelector("input")
      const button = form.querySelector("button")
      const set = (open) => {
        form.classList.toggle("is-closed", !open)
        button.setAttribute("aria-expanded", String(open))
        button.setAttribute("aria-label", open ? form.dataset.sendLabel : form.dataset.openLabel)
        button.type = open ? "submit" : "button"
        if (open) {
          button.removeAttribute("aria-controls")
          input.removeAttribute("aria-hidden")
          input.removeAttribute("tabindex")
        } else {
          button.setAttribute("aria-controls", input.id)
          input.setAttribute("aria-hidden", "true")
          input.tabIndex = -1
        }
      }
      const isOpen = () => !form.classList.contains("is-closed")
      set(false)
      button.addEventListener("click", (event) => {
        if (isOpen()) return
        event.preventDefault()
        // From now on it moves: on load, the field closes at once.
        form.classList.add("is-moving")
        set(true)
        input.focus()
      })
      form.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || !isOpen()) return
        set(false)
        button.focus()
      })
      form.addEventListener("focusout", (event) => {
        if (!form.contains(event.relatedTarget) && event.target !== document.activeElement) set(false)
      })
    }

    async showFound(form) {
      const list = document.querySelector("[data-search-results] ul")
      if (!list) return
      const words = new URLSearchParams(location.search).get("s")?.trim() ?? ""
      const wanted = [...plain(words).matchAll(/"([^"]+)"|[^\s",+]+/g)].map(([word, phrase]) => phrase ?? word)
      const rows = [...list.children].map((row) => ({ row, date: row.dataset.date, title: plain(row.querySelector("h2").textContent), text: plain(row.textContent) }))
      const place = ({ title, text }) => {
        if (!wanted.length) return 0
        const all = wanted.join(" ")
        if (title.includes(all)) return 0
        if (wanted.every((word) => title.includes(word))) return 1
        if (wanted.some((word) => title.includes(word))) return 2
        return text.includes(all) ? 3 : 4
      }
      const has = (found) => wanted.every((word) => found.text.includes(word))
      if (words) {
        form.querySelector("input").value = words
        const title = form.dataset.tabTitle
        if (title) document.title = document.title.replace(/^.*(?= – )/, () => title.replace("…", () => words))
      }
      await Promise.all(
        rows.map(async (found) => {
          // A post shows its short text already. The page itself has all of it.
          const text = found.row.querySelector(".text")
          if (text.textContent && has(found)) return
          found.row.hidden = !has(found)
          const content = await contentOf(found.row.querySelector("a").href)
          if (!content) return
          if (!text.textContent) text.textContent = excerptOf(content)
          const pictures = [...content.querySelectorAll("img")].map((picture) => picture.alt)
          found.text = plain(`${found.title} ${text.textContent} ${content.textContent} ${pictures.join(" ")}`)
          found.row.hidden = !has(found)
        }),
      )
      rows.sort((a, b) => place(a) - place(b) || (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
      list.append(...rows.map(({ row }) => row))
      for (const { row } of rows) if (row.hidden) row.remove()
      const nothing = document.querySelector("[data-search-results] .nothing")
      list.hidden = !list.children.length
      if (nothing) nothing.hidden = !list.hidden
    }
  },
)
