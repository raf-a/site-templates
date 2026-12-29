// On the search page: keeps the posts that have every word looked for in their title or text, and says what was looked for.
customElements.define(
  "search-form",
  class extends HTMLElement {
    async connectedCallback() {
      const results = document.querySelector("[data-search-results]")
      const words = new URLSearchParams(location.search).get("s")?.trim()
      if (!results || !words) return
      this.querySelector("input").value = words
      const heading = results.querySelector(".title")
      heading.textContent = `${heading.textContent} for: “${words}”`
      document.title = document.title.replace(/^.*?(?= – )/, () => `Search Results for “${words}”`)
      const wanted = words.toLowerCase().split(/\s+/)
      const has = (text) => wanted.every((word) => text.toLowerCase().includes(word))
      await Promise.all(
        [...results.querySelectorAll("li")].map(async (row) => {
          const title = row.querySelector("h2").textContent
          const excerpt = row.querySelector(".excerpt span").textContent
          if (has(`${title} ${excerpt}`)) return
          row.hidden = true
          // The row shows the beginning of the text. The page of the post has all of it.
          const answer = await fetch(row.querySelector("a").href).catch(() => null)
          if (!answer?.ok) return
          const page = new DOMParser().parseFromString(await answer.text(), "text/html")
          row.hidden = !has(`${title} ${excerpt} ${page.querySelector(".wp-block-post-content")?.textContent ?? ""}`)
        }),
      )
      for (const row of results.querySelectorAll("li[hidden]")) row.remove()
    }
  },
)
