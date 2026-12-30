// The eye shows the password.
customElements.define(
  "login-form",
  class extends HTMLElement {
    connectedCallback() {
      const eye = this.querySelector(".show-password-input")
      eye.addEventListener("click", () => {
        const shown = eye.classList.toggle("display-password")
        eye.setAttribute("aria-pressed", shown)
        const input = this.querySelector("[name=password]")
        input.type = shown ? "text" : "password"
        input.focus()
      })
    }
  },
)
