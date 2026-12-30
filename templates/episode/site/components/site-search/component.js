// The search of Ghost (MIT), without its server: topics and authors stand in the page, the episodes are read from the page that lists them.
// Everything with data-ghost-search opens it, and so do ⌘K, Ctrl K and #/search.
const EPISODES = "/episodes/"
const FIRST = 10
/** Words as Ghost finds them: punctuation divides. */
const split = (text) => text.toLowerCase().split(/[^\p{L}\p{N}’']+/u).filter(Boolean)
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const el = (tag, className, ...children) => {
  const node = document.createElement(tag)
  if (className) node.className = className
  node.append(...children)
  return node
}

customElements.define(
  "site-search",
  class extends HTMLElement {
    connectedCallback() {
      this.dialog = this.querySelector("dialog")
      this.input = this.querySelector("input")
      this.results = this.querySelector(".search-results")
      this.clear = this.querySelector(".search-clear")
      this.found = [...this.querySelectorAll("[data-kind]")].map((item) => ({ ...item.dataset }))

      document.addEventListener("click", (event) => {
        if (!event.target.closest?.("[data-ghost-search], a[href='#/search']")) return
        event.preventDefault()
        this.open()
      })
      document.addEventListener("keydown", (event) => {
        if (event.key?.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return
        event.preventDefault()
        this.open()
      })
      const fromAddress = () => /^#\/search\/?$/.test(location.hash) && this.open()
      window.addEventListener("hashchange", fromAddress)
      fromAddress()

      this.dialog.addEventListener("close", () => {
        document.documentElement.classList.remove("has-dialog-open")
        if (location.hash.startsWith("#/search")) history.replaceState(null, "", location.pathname + location.search)
        this.input.value = ""
        this.show()
      })
      this.dialog.addEventListener("click", (event) => {
        if (event.target.closest(".search-cancel") || event.target.matches(".search-shade, .search-dialog")) this.dialog.close()
      })
      this.clear.addEventListener("click", () => {
        this.input.value = ""
        this.show()
        this.input.focus()
      })
      this.input.addEventListener("input", () => this.show())
      this.input.addEventListener("keydown", (event) => {
        const links = this.links()
        const at = links.findIndex((link) => link.ariaSelected === "true")
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault()
          const next = links[at + (event.key === "ArrowDown" ? 1 : -1)]
          if (!next) return
          this.select(next)
          next.scrollIntoView({ block: "nearest" })
        }
        if (event.key === "Enter") links[at]?.click()
      })
    }

    open() {
      if (this.dialog.open) return
      this.dialog.showModal()
      document.documentElement.classList.add("has-dialog-open")
      this.input.focus()
      this.loading ??= this.load()
    }

    async load() {
      try {
        const page = new DOMParser().parseFromString(await (await fetch(EPISODES)).text(), "text/html")
        const text = (item, name) => item.querySelector(name)?.textContent.trim() ?? ""
        for (const item of page.querySelectorAll(".gh-list-item-inner")) this.found.push({ kind: "episodes", title: text(item, ".gh-list-item-title"), text: text(item, ".gh-list-item-excerpt"), url: item.getAttribute("href") })
        if (this.input.value) this.show()
      } catch {
        this.loading = undefined
      }
    }

    links() {
      return [...this.results.querySelectorAll("a")]
    }

    select(link) {
      for (const other of this.links()) other.ariaSelected = String(other === link)
      if (link) this.input.setAttribute("aria-activedescendant", link.id)
      else this.input.removeAttribute("aria-activedescendant")
    }

    /** The text with the words that start like one of the search in bold. */
    marked(text, words) {
      const pattern = new RegExp(words.map((word) => `^${escape(word)}|\\s${escape(word)}`).join("|"), "gi")
      const out = []
      let last = 0
      for (const match of text.matchAll(pattern)) {
        if (match.index > last) out.push(text.slice(last, match.index))
        out.push(el("mark", "", match[0]))
        last = match.index + match[0].length
      }
      out.push(text.slice(last))
      return out
    }

    show(all = false) {
      const { dialog, input, results } = this
      // As in Ghost: for the bold marks only spaces divide what was typed, so "tea," also marks the comma.
      const words = input.value.trim().split(/\s+/).filter(Boolean)
      const wanted = split(input.value)
      const search = this.querySelector(".search-icon svg")
      search.toggleAttribute("hidden", Boolean(input.value))
      search.style.display = input.value ? "none" : ""
      this.clear.hidden = !input.value
      dialog.classList.toggle("has-words", Boolean(input.value))
      results.hidden = !words.length
      input.setAttribute("aria-expanded", String(Boolean(words.length)))
      results.replaceChildren()
      this.select()
      if (!words.length) return

      const place = (text = "") => {
        const parts = split(text)
        const at = wanted.map((word) => parts.findIndex((part) => part.startsWith(word)))
        return !at.length || at.includes(-1) ? Infinity : at[0]
      }
      // A title counts more than a text, and a word at the start more than one at the end.
      const hits = this.found
        .map((item) => ({ item, title: place(item.title), text: place(`${item.title} ${item.text ?? ""}`) }))
        .filter((hit) => Number.isFinite(hit.text))
        .sort((a, b) => (Number.isFinite(b.title) || 0) - (Number.isFinite(a.title) || 0) || (Number.isFinite(a.title) ? a.title - b.title : a.text - b.text))
      let id = 0
      for (const kind of ["authors", "topics", "episodes"]) {
        const items = hits.filter((hit) => hit.item.kind === kind).map((hit) => hit.item)
        if (!items.length) continue
        const cut = kind === "episodes" && !all ? items.slice(0, FIRST) : items
        const group = el("div", "search-group", el("div", "", dialog.dataset[kind]))
        group.role = "group"
        group.ariaLabel = dialog.dataset[kind]
        for (const item of cut) group.append(this.link(item, words, `search-result-${id++}`))
        if (cut.length < items.length) {
          const more = el("button", "search-more", dialog.dataset.more)
          more.type = "button"
          more.addEventListener("click", () => this.show(true))
          group.append(more)
        }
        results.append(group)
      }
      if (!id) {
        const none = el("p", "", dialog.dataset.none)
        none.role = "status"
        return results.append(none)
      }
      this.select(this.links()[0])
    }

    link(item, words, id) {
      const link = el("a", `is-${item.kind.replace(/s$/, "")}`)
      link.id = id
      link.href = item.url
      link.role = "option"
      link.tabIndex = -1
      link.addEventListener("mouseenter", () => this.select(link))
      link.addEventListener("click", () => this.dialog.close())
      if (item.kind === "episodes") {
        let text = item.text
        const first = new RegExp(words.map((word) => `^${escape(word)}|\\s${escape(word)}`).join("|"), "i").exec(text)
        if (first && first.index > 50) text = `...${text.slice(first.index - 20)}`
        link.append(el("strong", "", ...this.marked(item.title, words)))
        if (text) link.append(el("p", "", ...this.marked(text, words)))
        return link
      }
      if (item.kind === "topics") link.append(el("i", "", "#"))
      else if (item.picture) {
        const picture = el("img")
        picture.src = item.picture
        picture.alt = ""
        link.append(picture)
      } else link.append(el("i", "", item.title.charAt(0)))
      link.append(el("strong", "", item.title))
      return link
    }
  },
)
