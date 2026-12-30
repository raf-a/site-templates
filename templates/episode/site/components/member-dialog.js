// Sign up and sign in, as in Ghost's Portal (MIT). Links to #/portal/signup and #/portal/signin and everything with data-portal open it.
// The forms send { name, email } to the addresses in Content > Membership. Without an address they say that it failed.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

customElements.define(
  "member-dialog",
  class extends HTMLElement {
    connectedCallback() {
      this.dialog = this.querySelector("dialog")
      this.notice = this.querySelector(".gh-portal-notification")
      this.pages = [...this.querySelectorAll("[data-page]")]
      document.addEventListener("click", (event) => {
        const link = event.target.closest?.("[data-portal], a[href*='#/portal']")
        if (!link) return
        event.preventDefault()
        this.open(link.dataset.portal || link.getAttribute("href"))
      })
      this.addEventListener("click", (event) => {
        if (event.target.closest(".gh-portal-closeicon-container") || event.target.matches("[data-close]")) this.dialog.close()
      })
      this.dialog.addEventListener("close", () => {
        document.documentElement.classList.remove("has-dialog-open")
        if (location.hash.startsWith("#/portal")) history.replaceState(null, "", location.pathname + location.search)
      })
      for (const form of this.querySelectorAll("form"))
        form.addEventListener("submit", (event) => {
          event.preventDefault()
          this.send(form)
        })
      const fromAddress = () => location.hash.startsWith("#/portal") && this.open(location.hash)
      window.addEventListener("hashchange", fromAddress)
      fromAddress()
    }

    open(where) {
      this.show(where.includes("signin") ? "signin" : "signup")
      if (this.dialog.open) return this.focusFirst()
      // One dialog at a time: the invitation below the comments closes first.
      document.querySelectorAll("dialog[open]").forEach((dialog) => dialog.close())
      this.dialog.showModal()
      document.documentElement.classList.add("has-dialog-open")
      this.focusFirst()
    }

    focusFirst() {
      this.querySelector("[data-page]:not([hidden]) input")?.focus()
    }

    show(name) {
      this.notice.hidden = true
      this.querySelector(".gh-portal-popup-wrapper").scrollTop = 0
      for (const page of this.pages) page.hidden = page.dataset.page !== name
    }

    check(form) {
      let first
      for (const input of form.elements) {
        if (!input.matches("input")) continue
        const error = input.closest("section").querySelector("[data-error]")
        const text = !input.value.trim() ? error.dataset.missing : input.type === "email" && !EMAIL.test(input.value.trim()) ? error.dataset.wrong : ""
        error.textContent = text
        error.hidden = !text
        input.setAttribute("aria-invalid", String(Boolean(text)))
        if (text) first ??= input
      }
      first?.focus()
      return !first
    }

    async send(form) {
      if (!this.check(form)) return
      const button = form.querySelector("[type=submit]")
      const page = form.closest("[data-page]").dataset.page
      button.disabled = true
      this.notice.hidden = true
      try {
        const address = form.getAttribute("action")
        if (!address) throw new Error("no address")
        const answer = await fetch(address, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) })
        if (!answer.ok) throw new Error(answer.status)
        form.reset()
        this.show("sent")
        for (const text of this.querySelectorAll("[data-sent]")) text.hidden = text.dataset.sent !== page
      } catch {
        this.notice.querySelector("p").textContent = form.dataset.failed
        this.notice.hidden = false
      }
      button.disabled = false
    }
  },
)
