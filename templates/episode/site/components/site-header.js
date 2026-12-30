// The menu on a phone, and the "More" menu for the items that don't fit beside the logo. From main.js and dropdown.js of Ghost's shared theme assets (MIT).
const DOTS =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M21.333 16c0-1.473 1.194-2.667 2.667-2.667v0c1.473 0 2.667 1.194 2.667 2.667v0c0 1.473-1.194 2.667-2.667 2.667v0c-1.473 0-2.667-1.194-2.667-2.667v0zM13.333 16c0-1.473 1.194-2.667 2.667-2.667v0c1.473 0 2.667 1.194 2.667 2.667v0c0 1.473-1.194 2.667-2.667 2.667v0c-1.473 0-2.667-1.194-2.667-2.667v0zM5.333 16c0-1.473 1.194-2.667 2.667-2.667v0c1.473 0 2.667 1.194 2.667 2.667v0c0 1.473-1.194 2.667-2.667 2.667v0c-1.473 0-2.667-1.194-2.667-2.667v0z"></path></svg>'

customElements.define(
  "site-header",
  class extends HTMLElement {
    connectedCallback() {
      this.head = this.querySelector(".gh-head")
      this.phone = matchMedia("(max-width: 767px)")
      this.phoneMenu()
      this.moreMenu()
    }

    phoneMenu() {
      const { head, phone } = this
      const root = document.documentElement
      const burger = head.querySelector(".gh-burger")
      let scroll = 0
      const close = () => {
        if (!head.classList.contains("is-head-open")) return
        head.classList.remove("is-head-open")
        burger.setAttribute("aria-expanded", "false")
        root.classList.remove("gh-navigation-open")
        root.style.removeProperty("--gh-navigation-scroll-top")
        window.scrollTo({ top: scroll, behavior: "instant" })
      }
      burger.addEventListener("click", () => {
        if (head.classList.contains("is-head-open")) return close()
        if (!phone.matches) return
        scroll = window.scrollY
        root.style.setProperty("--gh-navigation-scroll-top", `${-scroll}px`)
        root.classList.add("gh-navigation-open")
        head.classList.add("is-head-open")
        burger.setAttribute("aria-expanded", "true")
      })
      phone.addEventListener("change", () => {
        if (!phone.matches) close()
      })
      // The search and the dialogs open above the page, not above the open menu.
      head.addEventListener("click", (event) => {
        if (event.target.closest("a, [data-ghost-search]")) close()
      })
      head.addEventListener("keydown", (event) => {
        if (!head.classList.contains("is-head-open")) return
        if (event.key === "Escape") {
          close()
          burger.focus()
        }
        if (event.key !== "Tab") return
        const all = [...head.querySelectorAll("a, button")].filter((el) => el.checkVisibility())
        const [from, to] = event.shiftKey ? [all[0], all.at(-1)] : [all.at(-1), all[0]]
        if (document.activeElement === from) {
          event.preventDefault()
          to.focus()
        }
      })
    }

    moreMenu() {
      const { head, phone } = this
      const menu = head.querySelector(".gh-head-menu")
      const nav = menu.querySelector(".nav")
      const items = [...nav.children]
      if (phone.matches) items.forEach((item, index) => (item.style.transitionDelay = `${0.03 * (index + 1)}s`))

      const arrange = () => {
        nav.replaceChildren(...items)
        head.classList.remove("is-dropdown-open", "is-dropdown-mega")
        if (phone.matches) return
        const rest = []
        while (nav.offsetWidth + 64 > menu.offsetWidth && nav.lastElementChild) {
          rest.unshift(nav.lastElementChild)
          nav.lastElementChild.remove()
        }
        if (!rest.length) return
        const more = document.createElement("li")
        more.className = "nav-more"
        const toggle = document.createElement("button")
        toggle.type = "button"
        toggle.className = "nav-more-toggle gh-icon-btn"
        toggle.setAttribute("aria-label", head.dataset.more)
        toggle.setAttribute("aria-expanded", "false")
        toggle.innerHTML = DOTS
        const list = document.createElement("ul")
        list.className = "gh-dropdown"
        if (rest.length >= 10) {
          head.classList.add("is-dropdown-mega")
          list.style.gridTemplateRows = `repeat(${Math.ceil(rest.length / 2)}, 1fr)`
        }
        list.append(...rest)
        more.append(toggle, list)
        nav.append(more)
      }
      const open = (yes) => {
        head.classList.toggle("is-dropdown-open", yes)
        nav.querySelector(".nav-more-toggle")?.setAttribute("aria-expanded", String(yes))
      }
      window.addEventListener("click", (event) => open(!head.classList.contains("is-dropdown-open") && Boolean(event.target.closest?.(".nav-more"))))
      window.addEventListener("keydown", (event) => {
        if (event.key === "Escape") open(false)
      })

      // The widths are right once the logo and the font are there.
      head.classList.add("is-dropdown-waiting")
      const logo = head.querySelector(".gh-head-logo img")
      const ready = logo && !logo.complete ? new Promise((done) => ["load", "error"].forEach((name) => logo.addEventListener(name, done, { once: true }))) : Promise.resolve()
      ready.then(() => {
        arrange()
        head.classList.remove("is-dropdown-waiting")
        document.fonts?.ready.then(arrange)
      })
      window.addEventListener("resize", () => setTimeout(arrange, 1))
    }
  },
)
