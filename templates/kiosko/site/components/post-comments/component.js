// Counts the comments. "Reply" moves the form under the comment, as WordPress does.
customElements.define(
  "post-comments",
  class extends HTMLElement {
    connectedCallback() {
      const title = this.querySelector(".wp-block-comments-title")
      const count = this.querySelectorAll(".comment-body").length
      const words = title?.querySelector("[data-words]")
      if (words) words.textContent = count === 1 ? title.dataset.one : title.dataset.many.replace("%", count)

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
          link.closest("li").append(respond)
          form.elements.comment.focus()
        })
      cancel.addEventListener("click", (event) => {
        event.preventDefault()
        form.elements.reply_to.value = ""
        heading.textContent = first
        cancel.hidden = true
        home.after(respond)
      })
    }
  },
)
