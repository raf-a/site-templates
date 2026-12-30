// Keeps the dishes and pages that have every word looked for in their name or text, in the order of WordPress: words in the name first,
// then the order of the menu. Without words, all of them stay. Words in quotes are looked for together.
// Capitals and accents make no difference, as in WordPress.
customElements.define(
  "search-results",
  class extends HTMLElement {
    connectedCallback() {
      const words = new URLSearchParams(location.search).get("s")?.trim() ?? ""
      if (!words) return
      const root = this.querySelector("[data-title]")
      const put = (text) => text.replace("…", () => words)
      this.querySelector("h1").textContent = put(root.dataset.title)
      this.querySelector("input[type=search]").value = words
      document.title = `${put(root.dataset.tab)} – ${root.dataset.site}`

      const whole = words.replaceAll('"', "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
      const wanted = [...words.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").matchAll(/"([^"]+)"|[^\s",+]+/g)].map((m) => m[1] ?? m[0])
      const [list, ...others] = this.querySelectorAll("ul:not(li ul)")
      const plain = (html) => new DOMParser().parseFromString(html, "text/html").body.textContent
      const rows = [...this.querySelectorAll("ul > li")].filter((row) => row.dataset.look).map((row) => {
        const title = row.querySelector("h2").textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
        const more = [...row.querySelectorAll("[data-more]")].map((el) => plain(el.dataset.more))
        const text = [row.firstElementChild.textContent, ...more].join(" ").replace(/\s+/g, " ").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
        return { row, title, text }
      })
      const place = ({ title, text }) => {
        if (title.includes(whole)) return 0
        if (wanted.every((word) => title.includes(word))) return 1
        if (wanted.some((word) => title.includes(word))) return 2
        return text.includes(whole) ? 3 : 4
      }
      const found = rows.filter(({ text }) => wanted.every((word) => text.includes(word)))
      list.replaceChildren(...found.sort((a, b) => place(a) - place(b)).map(({ row }) => row))
      for (const other of others) other.remove()
    }
  },
)
