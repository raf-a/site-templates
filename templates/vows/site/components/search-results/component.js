// Keeps the posts that have every word looked for in their title or text, and says what was looked for.
// The two sentences come from the page: "…" stands for the words.
// Capitals and accents make no difference, as in WordPress.
customElements.define(
  "search-results",
  class extends HTMLElement {
    connectedCallback() {
      const words = new URLSearchParams(location.search).get("s")?.trim()
      if (!words) return
      const sentences = this.querySelector(".search-results").dataset
      const say = (sentence) => sentence.replace("…", () => words)
      this.querySelector("input").value = words
      this.querySelector(".title").textContent = say(sentences.headingWithWords)
      document.title = document.title.replace(/^.*?(?= – )/, () => say(sentences.tabWithWords))
      const plain = (text) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[“”„«»]/g, '"').replace(/\s+/g, " ")
      // As WordPress: what stands in quotes is one phrase, the rest is cut at spaces, commas and plus signs.
      const wanted = [...plain(words).matchAll(/"([^"]*)(?:"|$)|[^\s",+]+/g)].map((found) => (found[1] ?? found[0]).trim()).filter(Boolean)
      // The whole text of each post, in the order of the rows.
      const texts = [...this.querySelector("template").content.children]
      this.querySelectorAll(".post-list li").forEach((row, i) => {
        const text = plain(["h2", ".excerpt span"].map((part) => row.querySelector(part).textContent).concat(texts[i].textContent).join(" \n "))
        if (!wanted.every((word) => text.includes(word))) row.remove()
      })
    }
  },
)
