// What WordPress does in the browser: "Reply" moves the form under the comment. The visitor's name is kept in this browser, if they say so.
const KEY = "comment-author"

customElements.define(
  "project-comments",
  class extends HTMLElement {
    connectedCallback() {
      const marks = this.querySelectorAll(".number .one")
      if (marks.length) this.querySelector(".number").textContent = marks.length
      // The theme shows the day of a comment without its year.
      const day = new Intl.DateTimeFormat(document.documentElement.lang || "en", { month: "short", day: "numeric", timeZone: "UTC" })
      for (const time of this.querySelectorAll(".date time")) time.textContent = day.format(new Date(time.dateTime))
      const respond = this.querySelector("#respond")
      const form = respond.querySelector("form")
      const heading = respond.querySelector(".reply-to")
      const cancel = respond.querySelector(".cancel")
      const first = heading.textContent
      const home = document.createElement("div")
      home.hidden = true
      respond.before(home)

      for (const link of this.querySelectorAll(".comment-reply-link"))
        link.addEventListener("click", (event) => {
          event.preventDefault()
          form.elements.reply_to.value = link.dataset.comment
          heading.textContent = link.getAttribute("aria-label")
          cancel.hidden = false
          link.closest("li").after(respond)
          form.elements.comment.focus()
        })
      cancel.addEventListener("click", (event) => {
        event.preventDefault()
        form.elements.reply_to.value = ""
        heading.textContent = first
        cancel.hidden = true
        home.after(respond)
      })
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
