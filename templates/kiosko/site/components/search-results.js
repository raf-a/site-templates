// Keeps the entries that have every word looked for, in the order of WordPress: the words in the title first, then the newest.
// The address names the words: /search/?s=word. A phrase in "quotes" is looked for as one.
// Capitals and accents make no difference, as in WordPress.
customElements.define(
  "search-results",
  class extends HTMLElement {
    connectedCallback() {
      const words = new URLSearchParams(location.search).get("s")?.trim() ?? ""
      const plain = words.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
      const wanted = [...plain.matchAll(/"([^"]+)"|([^\s",+]+)/g)].map((m) => m[1] ?? m[2])
      const list = this.querySelector("[data-results] ul")
      const rows = [...list.children].map((row) => {
        const full = row.querySelector("template[data-full]")?.content
        const title = row.querySelector("h2, h3").textContent.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
        // What a text says also counts the pictures in it.
        const text = `${title} ${full?.textContent ?? ""} ${[...(full?.querySelectorAll("img") ?? [])].map((img) => img.alt).join(" ")}`.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/g, " ")
        return { row, title, text, date: row.dataset.date }
      })
      const place = ({ title, text }) => {
        if (!wanted.length || title.includes(plain)) return 0
        if (wanted.every((word) => title.includes(word))) return 1
        if (wanted.some((word) => title.includes(word))) return 2
        return text.includes(plain) ? 3 : 4
      }
      const found = rows.filter(({ text }) => wanted.every((word) => text.includes(word)))
      found.sort((a, b) => place(a) - place(b) || (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
      list.replaceChildren(...found.map(({ row }) => row))
      if (!found.length) list.replaceWith(document.importNode(this.querySelector("template[data-none]").content, true))

      for (const heading of this.querySelectorAll("[data-heading]")) heading.textContent = heading.textContent.replace("%", () => words)
      for (const input of this.querySelectorAll("input[type=search]")) input.value = words
      const page = document.title.slice(document.title.lastIndexOf(" – "))
      document.title = this.querySelector("[data-title]").dataset.title.replace("%", () => words) + page
    }
  },
)
