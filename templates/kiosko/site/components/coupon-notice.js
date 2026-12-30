// The small notice at the bottom of the window when a coupon goes in or out. It goes away by itself after ten seconds.
customElements.define(
  "coupon-notice",
  class extends HTMLElement {
    connectedCallback() {
      const list = this.firstElementChild
      this.show = ({ detail: { code, what } }) => {
        const notice = document.importNode(list.querySelector("template").content, true).firstElementChild
        notice.querySelector(".wc-block-components-notice-banner__content").textContent = list.dataset[what].replace("%", () => code)
        const close = () => notice.remove()
        notice.querySelector("button").addEventListener("click", close)
        setTimeout(close, 10000)
        list.querySelector(":scope > .wc-block-components-notice-snackbar")?.remove()
        list.append(notice)
      }
      addEventListener("coupon-notice", this.show)
    }
    disconnectedCallback() {
      removeEventListener("coupon-notice", this.show)
    }
  },
)
