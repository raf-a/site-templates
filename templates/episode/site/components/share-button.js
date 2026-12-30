// The share dialog of Ghost's Portal (MIT). It opens at #/share.
const ADDRESSES = {
  twitter: (url, title) => `https://twitter.com/intent/tweet?${new URLSearchParams({ url, text: title })}`,
  linkedin: (url, title) => `https://www.linkedin.com/shareArticle?${new URLSearchParams({ mini: "true", url, title })}`,
  email: (url, title) => `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${title}\n\n${url}`)}`,
  facebook: (url) => `https://www.facebook.com/sharer/sharer.php?${new URLSearchParams({ u: url })}`,
  threads: (url, title) => `https://www.threads.net/intent/post?${new URLSearchParams({ text: `${title} ${url}` })}`,
  bluesky: (url, title) => `https://bsky.app/intent/compose?${new URLSearchParams({ text: `${title} ${url}` })}`,
}

customElements.define(
  "share-button",
  class extends HTMLElement {
    connectedCallback() {
      const dialog = this.querySelector("dialog")
      const more = this.querySelector(".more")
      const menu = this.querySelector(".gh-portal-share-more-menu")
      const copy = this.querySelector(".copy")
      const url = location.origin + location.pathname
      const title = this.querySelector(".gh-portal-share-preview-title").textContent.trim()
      for (const link of this.querySelectorAll("[data-share]")) link.href = ADDRESSES[link.dataset.share](url, title)

      const showMenu = (yes) => {
        menu.hidden = !yes
        more.setAttribute("aria-expanded", String(yes))
      }
      const open = () => {
        if (dialog.open) return
        dialog.showModal()
        document.documentElement.classList.add("has-dialog-open")
        this.querySelector(".gh-portal-popup-container").focus()
      }
      this.querySelector(".gh-button-share").addEventListener("click", (event) => {
        event.preventDefault()
        open()
      })
      // While the menu is open, Escape and a click beside it close the menu only.
      dialog.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || event.isComposing || menu.hidden) return
        event.preventDefault()
        if (menu.contains(document.activeElement)) more.focus()
        showMenu(false)
      })
      dialog.addEventListener("cancel", (event) => {
        if (menu.hidden) return
        event.preventDefault()
        showMenu(false)
      })
      dialog.addEventListener(
        "click",
        (event) => {
          if (menu.hidden || event.target.closest(".gh-portal-share-more")) return
          event.preventDefault()
          event.stopPropagation()
          showMenu(false)
        },
        true,
      )
      dialog.addEventListener("click", (event) => {
        if (event.target.closest(".more")) return showMenu(menu.hidden)
        if (event.target.closest(".gh-portal-closeicon-container") || event.target.matches("[data-close]")) return dialog.close()
        showMenu(false)
      })
      dialog.addEventListener("close", () => {
        showMenu(false)
        document.documentElement.classList.remove("has-dialog-open")
        if (location.hash === "#/share") history.replaceState(null, "", location.pathname + location.search)
      })
      copy.addEventListener("click", async () => {
        const label = copy.querySelector(".gh-portal-share-label")
        const before = label.textContent
        try {
          await navigator.clipboard.writeText(url)
        } catch {
          return
        }
        if (before === copy.dataset.copied) return
        label.textContent = copy.dataset.copied
        setTimeout(() => (label.textContent = before), 2000)
      })
      const fromAddress = () => location.hash === "#/share" && open()
      window.addEventListener("hashchange", fromAddress)
      fromAddress()
    }
  },
)
