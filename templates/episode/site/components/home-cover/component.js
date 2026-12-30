// On a wide screen the cover and the podcast apps below it fill the window: the cover needs to know how high they are.
customElements.define(
  "home-cover",
  class extends HTMLElement {
    connectedCallback() {
      const cover = this.querySelector(".has-background-image")
      const apps = document.querySelector(".gh-podcast-service-list")
      if (!cover || !apps) return
      new ResizeObserver(() => cover.style.setProperty("--services-height", `${apps.offsetHeight}px`)).observe(apps)
    }
  },
)
