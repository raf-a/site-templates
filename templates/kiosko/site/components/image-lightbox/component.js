// Opens a picture in PhotoSwipe (assets/js/photoswipe.min.js, loaded by the page), with the settings of WooCommerce.
customElements.define(
  "image-lightbox",
  class extends HTMLElement {
    connectedCallback() {
      this.open = ({ detail }) => {
        const options = {
          index: 0,
          shareEl: false,
          closeOnScroll: false,
          history: false,
          hideAnimationDuration: 0,
          showAnimationDuration: 0,
          addCaptionHTMLFn: (item, caption) => {
            caption.children[0].textContent = item.title ?? ""
            return !!item.title
          },
        }
        new PhotoSwipe(this.querySelector(".pswp"), PhotoSwipeUI_Default, [detail], options).init()
      }
      addEventListener("open-lightbox", this.open)
    }
    disconnectedCallback() {
      removeEventListener("open-lightbox", this.open)
    }
  },
)
