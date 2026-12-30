// "Reply" leads to the form, which then says whom the answer is for. WordPress 6.0 loads the page again for that. The visitor's name is kept in this browser, if they say so.
const KEY = "comment-author"

customElements.define(
  "post-comments",
  class extends HTMLElement {
    connectedCallback() {
      const several = this.querySelector(".several")
      if (several) several.textContent = this.querySelectorAll("li").length
      const respond = this.querySelector("#respond")
      const form = respond.querySelector("form")
      const answer = respond.querySelector(".answer")
      const whom = respond.querySelector(".whom")
      const cancel = respond.querySelector(".cancel")
      const answering = (comment, name) => {
        form.elements.reply_to.value = comment
        whom.href = `#comment-${comment}`
        whom.textContent = name
        answer.hidden = cancel.hidden = !comment
      }
      // The links lead to #respond: the browser goes to the form by itself.
      for (const link of this.querySelectorAll(".comment-reply-link")) link.addEventListener("click", () => answering(link.dataset.comment, link.dataset.name))
      cancel.addEventListener("click", () => answering("", ""))
      form.addEventListener("keydown", (event) => {
        if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
          event.preventDefault()
          form.requestSubmit()
        }
      })

      const fields = ["author", "email", "url"]
      try {
        const known = JSON.parse(localStorage.getItem(KEY))
        if (known) {
          for (const name of fields) form.elements[name].value = known[name] ?? ""
          form.elements.remember.checked = true
        }
        form.addEventListener("submit", () => {
          if (form.elements.remember.checked) localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(fields.map((name) => [name, form.elements[name].value]))))
          else localStorage.removeItem(KEY)
        })
      } catch {
        // This browser keeps nothing.
      }
    }
  },
)
