// Shows the list page after page, with the address WordPress uses: ?query-page=2. Without this script all posts show.
customElements.define(
  "post-list",
  class extends HTMLElement {
    connectedCallback() {
      const list = this.querySelector(".post-list")
      const posts = [...list.querySelectorAll(":scope > ul > li")]
      const size = Math.max(1, Number(list.dataset.perPage) || posts.length)
      const last = Math.max(1, Math.ceil(posts.length / size))
      const asked = Math.trunc(Number(new URLSearchParams(location.search).get("query-page"))) || 1
      const now = Math.min(Math.max(asked, 1), last)
      posts.forEach((post, at) => {
        if (Math.floor(at / size) + 1 !== now) post.remove()
      })
      // WordPress 6.0 ends a text that goes on with […]. The format cuts it with three dots.
      for (const text of list.querySelectorAll(".excerpt p")) if (text.textContent.length > 270) text.textContent = text.textContent.replace(/\s*…$/, " […]")
      const point = (link, page) => {
        if (page < 1 || page > last) link.remove()
        link.href = page === 1 ? location.pathname : `${location.pathname}?query-page=${page}`
      }
      point(list.querySelector("a.previous"), now - 1)
      point(list.querySelector("a.next"), now + 1)
      if (last === 1) list.querySelector("nav").remove()
    }
  },
)
