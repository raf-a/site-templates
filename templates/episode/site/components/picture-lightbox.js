// Opens the pictures of a text and its galleries in PhotoSwipe. From lightbox.js of Ghost's shared theme assets (MIT).
const TRIGGERS = ".gh-body > figure > img, .gh-body > figure > a > img, .kg-gallery-image > img, .gh-feature-image"
// Pictures and galleries that follow each other are one series.
const isPart = (el) => el?.matches("figure:not(.kg-bookmark-card):has(img), picture-gallery")

customElements.define(
  "picture-lightbox",
  class extends HTMLElement {
    connectedCallback() {
      this.frame = this.querySelector(".pswp")
      document.addEventListener("click", (event) => {
        const image = event.target.closest?.(TRIGGERS)
        if (!image || image.closest("a") || !window.PhotoSwipe) return
        event.preventDefault()
        this.open(image)
      })
    }

    open(image) {
      const images = this.series(image)
      const items = images.map((el) => {
        const src = el.currentSrc || el.src
        return { src: el.src, msrc: src, w: Number(el.getAttribute("width")) || el.naturalWidth, h: Number(el.getAttribute("height")) || el.naturalHeight, el }
      })
      const gallery = new window.PhotoSwipe(this.frame, window.PhotoSwipeUI_Default, items, {
        bgOpacity: 0.9,
        closeOnScroll: true,
        fullscreenEl: false,
        history: false,
        index: images.indexOf(image),
        shareEl: false,
        zoomEl: false,
        getThumbBoundsFn: (index) => {
          const box = items[index].el.getBoundingClientRect()
          return { x: box.left, y: box.top + window.scrollY, w: box.width }
        },
      })
      gallery.listen("gettingData", (index, item) => {
        if (item.w > 0 && item.h > 0) return
        const picture = new Image()
        picture.onload = () => {
          item.w = picture.naturalWidth
          item.h = picture.naturalHeight
          gallery.invalidateCurrItems()
          gallery.updateSize(true)
        }
        picture.src = item.src
      })
      gallery.init()
    }

    series(image) {
      const part = image.closest(".gh-body > figure, picture-gallery")
      if (!part) return [image]
      const parts = [part]
      const step = (el, next) => el[next] ?? (el.parentElement.matches(".gh-body") ? el.parentElement[next] : null)
      for (let el = step(part, "previousElementSibling"); isPart(el); el = step(el, "previousElementSibling")) parts.unshift(el)
      for (let el = step(part, "nextElementSibling"); isPart(el); el = step(el, "nextElementSibling")) parts.push(el)
      return parts.flatMap((el) => [...el.querySelectorAll("img")])
    }
  },
)
