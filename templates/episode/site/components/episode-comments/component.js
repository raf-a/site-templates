// The comments of Ghost (MIT), for a visitor who isn't signed in: the colors of the names, the order, and the invitation that every button opens.
/** The color Ghost gives a name: its letters make the hue and the lightness. */
const colorOf = (name) => {
  let sum = 0
  for (let i = 0; i < name.length; i++) sum = name.charCodeAt(i) + ((sum << 5) - sum)
  sum = Math.abs(sum)
  return `hsl(${sum % 360}, 60%, ${(sum % 20) + 28}%)`
}
const initials = (name) => {
  const parts = name.trim().split(/\s+/)
  return (parts.length > 1 ? parts[0].charAt(0) + parts.at(-1).charAt(0) : parts[0].charAt(0)).toUpperCase()
}

customElements.define(
  "episode-comments",
  class extends HTMLElement {
    connectedCallback() {
      const comments = [...this.querySelectorAll(".episode-comment")]
      const title = this.querySelector(".gh-article-comments-title")
      // The stylesheet counts. Here the number becomes text, to copy and to find.
      if (title) title.textContent = `${comments.length} ${title.textContent.trim()}`

      const year = String(new Date().getFullYear())
      for (const comment of comments) {
        const name = comment.querySelector("h4").textContent.trim()
        const avatar = comment.querySelector(".comment-avatar")
        avatar.textContent = initials(name)
        avatar.style.background = colorOf(name)
        // The year of a comment of this year goes without saying.
        const date = comment.querySelector("[data-date]")
        if (!date) continue
        date.title = date.textContent
        if (date.dataset.date.startsWith(year)) date.textContent = date.textContent.replace(new RegExp(`,? ${year}$`), "")
      }

      this.order()
      const dialog = this.querySelector("dialog")
      if (!dialog) return
      this.addEventListener("click", (event) => {
        if (event.target.closest("[data-join]")) {
          dialog.showModal()
          document.documentElement.classList.add("has-dialog-open")
        }
        if (event.target.closest(".comments-close") || event.target === dialog) dialog.close()
      })
      dialog.addEventListener("close", () => document.documentElement.classList.remove("has-dialog-open"))
    }

    order() {
      const open = this.querySelector(".comments-sort-open")
      if (!open) return
      const menu = this.querySelector(".comments-sort-menu")
      const list = this.querySelector(".comments-list")
      const threads = [...list.children]
      const show = (yes) => {
        menu.hidden = !yes
        open.setAttribute("aria-expanded", String(yes))
      }
      const date = (thread) => thread.querySelector("[data-date]")?.dataset.date ?? ""
      open.addEventListener("click", () => show(menu.hidden))
      document.addEventListener("click", (event) => {
        if (!event.target.closest?.(".comments-sort-choice")) show(false)
      })
      this.querySelector(".comments-sort").addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return
        show(false)
        open.focus()
      })
      menu.addEventListener("click", (event) => {
        const choice = event.target.closest("[data-sort]")
        if (!choice) return
        show(false)
        open.querySelector("span").textContent = choice.textContent
        const oldest = [...threads].reverse().sort((a, b) => date(a).localeCompare(date(b)))
        list.append(...(choice.dataset.sort === "oldest" ? oldest : threads))
      })
    }
  },
)
