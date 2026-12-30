// The number of reviews in the heading, and stars in place of the list "Rate…".
customElements.define(
  "product-reviews",
  class extends HTMLElement {
    connectedCallback() {
      const title = this.querySelector("h2")
      const words = title.querySelector("[data-heading]")
      const reviews = this.querySelectorAll(".review").length
      if (words) words.textContent = (reviews === 1 ? words.dataset.one : words.dataset.many).replace("%", reviews)

      const form = this.querySelector("form")
      const select = form.elements.rating
      const template = this.querySelector(".comment-form-rating template")
      if (template) template.replaceWith(template.content.cloneNode(true))
      select.style.display = "none"
      select.required = false
      const row = this.querySelector(".stars")
      row.addEventListener("click", (event) => {
        event.preventDefault()
        const star = event.target.closest("a")
        if (!star) return
        select.value = star.textContent
        for (const a of row.querySelectorAll("a")) a.classList.toggle("active", a === star)
        row.classList.add("selected")
      })
      form.addEventListener("submit", (event) => {
        if (select.value) return
        event.preventDefault()
        alert(select.dataset.ask)
      })
    }
  },
)
