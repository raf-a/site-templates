// Ghost's toggle card (MIT): closed when the page opens, and open without scripts.
customElements.define(
  "episode-transcript",
  class extends HTMLElement {
    connectedCallback() {
      const card = this.querySelector(".kg-toggle-card")
      const button = card.querySelector("button")
      const text = card.querySelector(".kg-toggle-content")
      const set = (state) => {
        card.dataset.kgToggleState = state
        button.setAttribute("aria-expanded", String(state === "open"))
        text.inert = state !== "open"
      }
      set("close")
      // The first closing is not a movement: read the closed layout, then allow transitions.
      card.getBoundingClientRect()
      card.dataset.ready = ""
      card.querySelector(".kg-toggle-heading").addEventListener("click", () => set(card.dataset.kgToggleState === "close" ? "open" : "close"))
    }
  },
)
